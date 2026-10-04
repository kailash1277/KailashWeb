from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import (
    DonorProfile, BloodRequest, DonorResponse, ContactRequest,
    DonationHistory, HospitalProfile, NotificationType, RequestStatus, ContactStatus
)
from app.schemas.schemas import (
    DonorProfileOut, DonorProfileUpdate, DonorAvailabilityUpdate,
    DonorRespondRequest, BloodRequestOut, DonationHistoryOut, ContactDecisionRequest,
    BloodRequestCreate
)
from app.auth.dependencies import require_donor
from app.services.audit_service import log_audit_event, create_in_app_notification
from app.ai.blood_compatibility import is_theoretically_compatible, normalize_blood_group

router = APIRouter(prefix="/api/donor", tags=["Donor"])

@router.get("/profile", response_model=DonorProfileOut)
def get_donor_profile(donor: DonorProfile = Depends(require_donor)):
    return donor

@router.put("/profile", response_model=DonorProfileOut)
def update_donor_profile(
    data: DonorProfileUpdate,
    donor: DonorProfile = Depends(require_donor),
    db: Session = Depends(get_db)
):
    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(donor, field, value)
    
    db.commit()
    db.refresh(donor)

    log_audit_event(
        db=db,
        action="DONOR_PROFILE_UPDATED",
        entity_type="DONOR_PROFILE",
        entity_id=str(donor.id),
        user_id=donor.user_id,
        details="Donor updated profile information"
    )
    return donor

@router.get("/availability")
def get_donor_availability(donor: DonorProfile = Depends(require_donor)):
    return {
        "is_available": donor.is_available,
        "message": (
            "You may receive relevant blood donation requests."
            if donor.is_available
            else "You won't receive new donation coordination requests while unavailable."
        )
    }

@router.put("/availability")
def update_donor_availability(
    data: DonorAvailabilityUpdate,
    donor: DonorProfile = Depends(require_donor),
    db: Session = Depends(get_db)
):
    donor.is_available = data.is_available
    db.commit()
    db.refresh(donor)

    msg = (
        "Your availability is set to AVAILABLE. You may receive relevant blood donation requests."
        if donor.is_available
        else "Your availability is set to UNAVAILABLE. You won't receive new coordination requests."
    )

    create_in_app_notification(
        db=db,
        user_id=donor.user_id,
        title="Availability Status Updated",
        message=msg,
        notification_type=NotificationType.SYSTEM.value
    )

    log_audit_event(
        db=db,
        action="DONOR_AVAILABILITY_CHANGED",
        entity_type="DONOR_PROFILE",
        entity_id=str(donor.id),
        user_id=donor.user_id,
        details=f"Availability changed to {donor.is_available}"
    )

    return {"is_available": donor.is_available, "message": msg}

@router.get("/requests")
def get_donor_requests(
    donor: DonorProfile = Depends(require_donor),
    db: Session = Depends(get_db),
    urgency: Optional[str] = None,
    city: Optional[str] = None,
    compatible_only: bool = True
):
    query = db.query(BloodRequest).filter(BloodRequest.status.in_([RequestStatus.OPEN.value, RequestStatus.MATCHING.value, RequestStatus.RESPONSES_RECEIVED.value]))
    
    if urgency:
        query = query.filter(BloodRequest.urgency == urgency.upper())
    if city:
        query = query.filter(BloodRequest.city == city)

    all_requests = query.order_by(BloodRequest.created_at.desc()).all()
    donor_blood = normalize_blood_group(donor.blood_group, donor.rh_factor)

    results = []
    for req in all_requests:
        req_blood = normalize_blood_group(req.blood_group, req.rh_factor)
        # Check compatibility if filtered
        if compatible_only and not is_theoretically_compatible(donor_blood, req_blood):
            continue

        # Get hospital name
        hosp = db.query(HospitalProfile).filter(HospitalProfile.id == req.hospital_id).first() if req.hospital_id else None
        hosp_name = hosp.hospital_name if hosp else (req.hospital_name or "Community / Family Emergency")

        # Check if donor responded
        resp = db.query(DonorResponse).filter(
            DonorResponse.request_id == req.id,
            DonorResponse.donor_id == donor.id
        ).first()

        # Check contact request status
        contact = db.query(ContactRequest).filter(
            ContactRequest.request_id == req.id,
            ContactRequest.donor_id == donor.id
        ).first()

        results.append({
            "id": req.id,
            "request_code": req.request_code,
            "hospital_id": req.hospital_id,
            "hospital_name": hosp_name,
            "blood_group": req.blood_group,
            "rh_factor": req.rh_factor,
            "units_required": req.units_required,
            "urgency": req.urgency,
            "required_by": req.required_by,
            "department": req.department,
            "contact_person": req.contact_person,
            "city": req.city,
            "area": req.area,
            "notes": req.notes,
            "status": req.status,
            "created_at": req.created_at,
            "updated_at": req.updated_at,
            "my_response": resp.status if resp else None,
            "contact_status": contact.status if contact else None,
            "contact_request_id": contact.id if contact else None
        })

    return results

@router.get("/requests/{request_id}")
def get_donor_request_detail(
    request_id: int,
    donor: DonorProfile = Depends(require_donor),
    db: Session = Depends(get_db)
):
    req = db.query(BloodRequest).filter(BloodRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Blood request not found")

    hosp = db.query(HospitalProfile).filter(HospitalProfile.id == req.hospital_id).first() if req.hospital_id else None
    hosp_name = hosp.hospital_name if hosp else (req.hospital_name or "Community / Family Emergency")

    resp = db.query(DonorResponse).filter(
        DonorResponse.request_id == req.id,
        DonorResponse.donor_id == donor.id
    ).first()

    contact = db.query(ContactRequest).filter(
        ContactRequest.request_id == req.id,
        ContactRequest.donor_id == donor.id
    ).first()

    return {
        "id": req.id,
        "request_code": req.request_code,
        "hospital_id": req.hospital_id,
        "hospital_name": hosp_name,
        "blood_group": req.blood_group,
        "rh_factor": req.rh_factor,
        "units_required": req.units_required,
        "urgency": req.urgency,
        "required_by": req.required_by,
        "department": req.department,
        "city": req.city,
        "area": req.area,
        "notes": req.notes,
        "status": req.status,
        "created_at": req.created_at,
        "updated_at": req.updated_at,
        "my_response": resp.status if resp else None,
        "contact_status": contact.status if contact else None,
        "contact_request_id": contact.id if contact else None
    }

@router.post("/requests")
def create_donor_blood_request(
    data: BloodRequestCreate,
    donor: DonorProfile = Depends(require_donor),
    db: Session = Depends(get_db)
):
    last_req = db.query(BloodRequest).order_by(BloodRequest.id.desc()).first()
    next_num = 1001 if not last_req else last_req.id + 1001
    request_code = f"BR-{next_num}"

    req = BloodRequest(
        request_code=request_code,
        hospital_id=None,
        requester_donor_id=donor.id,
        hospital_name=data.hospital_name or "Emergency Medical Care",
        blood_group=data.blood_group.strip().upper(),
        rh_factor=data.rh_factor.strip(),
        units_required=data.units_required,
        urgency=data.urgency,
        required_by=data.required_by,
        department=data.department,
        contact_person=data.contact_person,
        contact_phone=data.contact_phone,
        city=data.city,
        area=data.area,
        notes=data.notes,
        status=RequestStatus.MATCHING.value
    )
    db.add(req)
    db.commit()
    db.refresh(req)

    log_audit_event(
        db=db,
        action="DONOR_BLOOD_REQUEST_CREATED",
        entity_type="BLOOD_REQUEST",
        entity_id=str(req.id),
        user_id=donor.user_id,
        details=f"Donor {donor.id} posted community blood request {req.request_code} for {req.blood_group}{req.rh_factor}"
    )

    from app.ai.ai_service import AIServiceFactory
    ai_service = AIServiceFactory.get_service()
    available_donors = db.query(DonorProfile).filter(DonorProfile.is_available == True, DonorProfile.id != donor.id).all()
    matches = ai_service.match_donors(req, available_donors)

    for m in matches[:5]:
        target_donor = db.query(DonorProfile).filter(DonorProfile.id == m["donor_id"]).first()
        if target_donor:
            create_in_app_notification(
                db=db,
                user_id=target_donor.user_id,
                title=f"Community Blood Need ({req.blood_group}{req.rh_factor})",
                message=f"A community member in {req.city} has requested {req.blood_group}{req.rh_factor} blood for a patient at {req.hospital_name}.",
                notification_type=NotificationType.POTENTIAL_MATCH.value,
                link=f"/donor/requests/{req.id}"
            )

    return {
        "success": True,
        "request_id": req.id,
        "request_code": req.request_code,
        "status": req.status,
        "matches_count": len(matches)
    }

@router.post("/requests/{request_id}/respond")
def respond_to_request(
    request_id: int,
    data: DonorRespondRequest,
    donor: DonorProfile = Depends(require_donor),
    db: Session = Depends(get_db)
):
    req = db.query(BloodRequest).filter(BloodRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Blood request not found")

    existing_resp = db.query(DonorResponse).filter(
        DonorResponse.request_id == req.id,
        DonorResponse.donor_id == donor.id
    ).first()

    if existing_resp:
        existing_resp.status = data.status
    else:
        new_resp = DonorResponse(
            request_id=req.id,
            donor_id=donor.id,
            status=data.status
        )
        db.add(new_resp)

    # Update blood request status if responses received
    if data.status == "INTERESTED" and req.status == RequestStatus.OPEN.value:
        req.status = RequestStatus.RESPONSES_RECEIVED.value

    db.commit()

    # Notify hospital
    hosp = db.query(HospitalProfile).filter(HospitalProfile.id == req.hospital_id).first()
    if hosp:
        action_text = "expressed willingness to assist with" if data.status == "INTERESTED" else "declined"
        create_in_app_notification(
            db=db,
            user_id=hosp.user_id,
            title="Donor Response Received",
            message=f"A potential donor ({donor.blood_group}{donor.rh_factor}) has {action_text} request #{req.request_code}.",
            notification_type=NotificationType.DONOR_RESPONSE.value,
            link=f"/hospital/requests/{req.id}"
        )

    # Notify donor confirmation
    create_in_app_notification(
        db=db,
        user_id=donor.user_id,
        title="Response Submitted",
        message=f"Your response ({data.status}) for Blood Request #{req.request_code} has been transmitted to {hosp.hospital_name if hosp else 'the healthcare facility'}.",
        notification_type=NotificationType.SYSTEM.value
    )

    log_audit_event(
        db=db,
        action=f"DONOR_RESPONSE_{data.status}",
        entity_type="BLOOD_REQUEST",
        entity_id=str(req.id),
        user_id=donor.user_id,
        details=f"Donor response {data.status} for request {req.request_code}"
    )

    return {
        "success": True,
        "message": "Your response has been sent to the healthcare facility.",
        "status": data.status
    }

@router.get("/contact-requests")
def get_donor_contact_requests(
    donor: DonorProfile = Depends(require_donor),
    db: Session = Depends(get_db)
):
    requests = db.query(ContactRequest).filter(ContactRequest.donor_id == donor.id).order_by(ContactRequest.created_at.desc()).all()
    results = []
    for cr in requests:
        hosp = db.query(HospitalProfile).filter(HospitalProfile.id == cr.hospital_id).first()
        req = db.query(BloodRequest).filter(BloodRequest.id == cr.request_id).first()
        results.append({
            "id": cr.id,
            "request_id": cr.request_id,
            "request_code": req.request_code if req else "N/A",
            "hospital_name": hosp.hospital_name if hosp else "Healthcare Facility",
            "hospital_city": hosp.city if hosp else "",
            "hospital_phone": hosp.phone if hosp else "",
            "blood_group": f"{req.blood_group}{req.rh_factor}" if req else "",
            "urgency": req.urgency if req else "NORMAL",
            "status": cr.status,
            "created_at": cr.created_at
        })
    return results

@router.post("/contact-requests/{contact_id}/decision")
def decide_contact_request(
    contact_id: int,
    data: ContactDecisionRequest,
    donor: DonorProfile = Depends(require_donor),
    db: Session = Depends(get_db)
):
    cr = db.query(ContactRequest).filter(
        ContactRequest.id == contact_id,
        ContactRequest.donor_id == donor.id
    ).first()
    if not cr:
        raise HTTPException(status_code=404, detail="Contact request not found")

    cr.status = data.status
    db.commit()

    hosp = db.query(HospitalProfile).filter(HospitalProfile.id == cr.hospital_id).first()
    req = db.query(BloodRequest).filter(BloodRequest.id == cr.request_id).first()

    if data.status == "APPROVED":
        # Hospital can now see contact info
        if hosp:
            create_in_app_notification(
                db=db,
                user_id=hosp.user_id,
                title="Donor Approved Contact",
                message=f"Donor for Blood Request #{req.request_code if req else ''} has consented to share contact details. You may now coordinate directly.",
                notification_type=NotificationType.CONTACT_APPROVED.value,
                link=f"/hospital/requests/{cr.request_id}"
            )
        if req and req.status in [RequestStatus.OPEN.value, RequestStatus.RESPONSES_RECEIVED.value]:
            req.status = RequestStatus.COORDINATING.value
            db.commit()
    else:
        if hosp:
            create_in_app_notification(
                db=db,
                user_id=hosp.user_id,
                title="Contact Request Declined",
                message=f"Donor declined contact request for Blood Request #{req.request_code if req else ''}.",
                notification_type=NotificationType.SYSTEM.value
            )

    log_audit_event(
        db=db,
        action=f"CONTACT_REQUEST_{data.status}",
        entity_type="CONTACT_REQUEST",
        entity_id=str(cr.id),
        user_id=donor.user_id,
        details=f"Donor {donor.id} decided {data.status} for hospital {cr.hospital_id}"
    )

    return {
        "success": True,
        "status": cr.status,
        "message": f"You have {data.status.lower()} the contact request from {hosp.hospital_name if hosp else 'the hospital'}."
    }

@router.get("/history", response_model=List[DonationHistoryOut])
def get_donor_history(
    donor: DonorProfile = Depends(require_donor),
    db: Session = Depends(get_db)
):
    records = db.query(DonationHistory).filter(
        DonationHistory.donor_id == donor.id
    ).order_by(DonationHistory.donation_date.desc()).all()
    return records

@router.get("/impact")
def get_donor_impact(
    donor: DonorProfile = Depends(require_donor),
    db: Session = Depends(get_db)
):
    responses_count = db.query(DonorResponse).filter(DonorResponse.donor_id == donor.id).count()
    donations_count = db.query(DonationHistory).filter(DonationHistory.donor_id == donor.id).count()
    approved_contacts = db.query(ContactRequest).filter(
        ContactRequest.donor_id == donor.id,
        ContactRequest.status == ContactStatus.APPROVED.value
    ).count()

    # Community participation score (calculated transparently without misleading claims)
    participation_score = (responses_count * 15) + (donations_count * 50) + (approved_contacts * 25)

    return {
        "requests_responded_to": responses_count,
        "donation_records": donations_count,
        "approved_coordinations": approved_contacts,
        "participation_score": participation_score,
        "badge": "Active Community Donor" if participation_score >= 50 else "Community Contributor",
        "disclaimer": "Participation score reflects community responsiveness and voluntary engagement."
    }
