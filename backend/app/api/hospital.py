from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import (
    HospitalProfile, BloodRequest, DonorProfile, DonorResponse,
    ContactRequest, NotificationType, RequestStatus, ContactStatus
)
from app.schemas.schemas import (
    BloodRequestCreate, BloodRequestUpdate, BloodRequestOut,
    AIMatchOut, HospitalProfileOut
)
from app.auth.dependencies import require_hospital
from app.services.audit_service import log_audit_event, create_in_app_notification
from app.ai.ai_service import AIServiceFactory
from app.ai.blood_compatibility import CLINICAL_DISCLAIMER

router = APIRouter(prefix="/api/hospital", tags=["Hospital"])

@router.get("/profile", response_model=HospitalProfileOut)
def get_hospital_profile(hospital: HospitalProfile = Depends(require_hospital)):
    return hospital

@router.get("/stats")
def get_hospital_stats(
    hospital: HospitalProfile = Depends(require_hospital),
    db: Session = Depends(get_db)
):
    requests = db.query(BloodRequest).filter(BloodRequest.hospital_id == hospital.id).all()
    active_count = sum(1 for r in requests if r.status in [RequestStatus.OPEN.value, RequestStatus.MATCHING.value, RequestStatus.RESPONSES_RECEIVED.value, RequestStatus.COORDINATING.value])
    completed_count = sum(1 for r in requests if r.status == RequestStatus.FULFILLED.value)

    req_ids = [r.id for r in requests]
    responses_count = db.query(DonorResponse).filter(DonorResponse.request_id.in_(req_ids)).count() if req_ids else 0
    
    # Calculate potential matches across all active requests
    ai_service = AIServiceFactory.get_service()
    donors = db.query(DonorProfile).filter(DonorProfile.is_available == True).all()
    all_responses = db.query(DonorResponse).all()
    
    total_potential_matches = 0
    for req in requests:
        if req.status in [RequestStatus.OPEN.value, RequestStatus.MATCHING.value]:
            matches = ai_service.match_donors(req, donors, all_responses)
            total_potential_matches += len(matches)

    return {
        "active_requests": active_count,
        "potential_matches": total_potential_matches,
        "responses_received": responses_count,
        "completed_requests": completed_count,
        "verification_status": hospital.verification_status
    }

@router.post("/requests")
def create_blood_request(
    data: BloodRequestCreate,
    hospital: HospitalProfile = Depends(require_hospital),
    db: Session = Depends(get_db)
):
    # Generate unique request code e.g. BR-1001
    last_req = db.query(BloodRequest).order_by(BloodRequest.id.desc()).first()
    next_num = 1001 if not last_req else last_req.id + 1001
    request_code = f"BR-{next_num}"

    req = BloodRequest(
        request_code=request_code,
        hospital_id=hospital.id,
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
        action="BLOOD_REQUEST_CREATED",
        entity_type="BLOOD_REQUEST",
        entity_id=str(req.id),
        user_id=hospital.user_id,
        details=f"Created request {req.request_code} for {req.blood_group}{req.rh_factor} ({req.units_required} units) with {req.urgency} urgency"
    )

    # Immediately run AI matching to notify top compatible donors
    ai_service = AIServiceFactory.get_service()
    available_donors = db.query(DonorProfile).filter(DonorProfile.is_available == True).all()
    matches = ai_service.match_donors(req, available_donors)

    # Notify top matches (capped at 5 to avoid alert fatigue)
    for m in matches[:5]:
        target_donor = db.query(DonorProfile).filter(DonorProfile.id == m["donor_id"]).first()
        if target_donor:
            create_in_app_notification(
                db=db,
                user_id=target_donor.user_id,
                title=f"Potential Blood Donation Need ({req.blood_group}{req.rh_factor})",
                message=f"A healthcare facility in {req.city} has requested {req.blood_group}{req.rh_factor} blood ({req.urgency} urgency). Your profile was identified as a potential coordination match.",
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

@router.get("/requests")
def get_hospital_requests(
    hospital: HospitalProfile = Depends(require_hospital),
    db: Session = Depends(get_db),
    status_filter: Optional[str] = None
):
    query = db.query(BloodRequest).filter(BloodRequest.hospital_id == hospital.id)
    if status_filter:
        query = query.filter(BloodRequest.status == status_filter)
    
    requests = query.order_by(BloodRequest.created_at.desc()).all()
    results = []

    ai_service = AIServiceFactory.get_service()
    available_donors = db.query(DonorProfile).filter(DonorProfile.is_available == True).all()

    for r in requests:
        responses_count = db.query(DonorResponse).filter(DonorResponse.request_id == r.id).count()
        interested_count = db.query(DonorResponse).filter(
            DonorResponse.request_id == r.id,
            DonorResponse.status == "INTERESTED"
        ).count()

        matches = ai_service.match_donors(r, available_donors)

        results.append({
            "id": r.id,
            "request_code": r.request_code,
            "hospital_id": r.hospital_id,
            "hospital_name": hospital.hospital_name,
            "blood_group": r.blood_group,
            "rh_factor": r.rh_factor,
            "units_required": r.units_required,
            "urgency": r.urgency,
            "required_by": r.required_by,
            "department": r.department,
            "contact_person": r.contact_person,
            "contact_phone": r.contact_phone,
            "city": r.city,
            "area": r.area,
            "notes": r.notes,
            "status": r.status,
            "created_at": r.created_at,
            "updated_at": r.updated_at,
            "potential_matches_count": len(matches),
            "responses_count": responses_count,
            "interested_count": interested_count
        })

    return results

@router.get("/requests/{request_id}")
def get_hospital_request_detail(
    request_id: int,
    hospital: HospitalProfile = Depends(require_hospital),
    db: Session = Depends(get_db)
):
    r = db.query(BloodRequest).filter(
        BloodRequest.id == request_id,
        BloodRequest.hospital_id == hospital.id
    ).first()
    if not r:
        raise HTTPException(status_code=404, detail="Blood request not found")

    responses = db.query(DonorResponse).filter(DonorResponse.request_id == r.id).all()
    responses_detail = []
    for resp in responses:
        d = db.query(DonorProfile).filter(DonorProfile.id == resp.donor_id).first()
        contact = db.query(ContactRequest).filter(
            ContactRequest.request_id == r.id,
            ContactRequest.donor_id == resp.donor_id
        ).first()

        responses_detail.append({
            "response_id": resp.id,
            "donor_id": resp.donor_id,
            "donor_code": f"DONOR-{resp.donor_id:04d}",
            "blood_group": f"{d.blood_group}{d.rh_factor}" if d else "N/A",
            "city": d.city if d else "",
            "area": d.area if d else "",
            "status": resp.status,
            "created_at": resp.created_at,
            "contact_status": contact.status if contact else None,
            "donor_phone": d.mobile_number if contact and contact.status == ContactStatus.APPROVED.value else None
        })

    return {
        "id": r.id,
        "request_code": r.request_code,
        "hospital_id": r.hospital_id,
        "hospital_name": hospital.hospital_name,
        "blood_group": r.blood_group,
        "rh_factor": r.rh_factor,
        "units_required": r.units_required,
        "urgency": r.urgency,
        "required_by": r.required_by,
        "department": r.department,
        "contact_person": r.contact_person,
        "contact_phone": r.contact_phone,
        "city": r.city,
        "area": r.area,
        "notes": r.notes,
        "status": r.status,
        "created_at": r.created_at,
        "updated_at": r.updated_at,
        "responses": responses_detail
    }

@router.get("/requests/{request_id}/matches", response_model=List[AIMatchOut])
def get_request_matches(
    request_id: int,
    hospital: HospitalProfile = Depends(require_hospital),
    db: Session = Depends(get_db)
):
    r = db.query(BloodRequest).filter(
        BloodRequest.id == request_id,
        BloodRequest.hospital_id == hospital.id
    ).first()
    if not r:
        raise HTTPException(status_code=404, detail="Blood request not found")

    ai_service = AIServiceFactory.get_service()
    donors = db.query(DonorProfile).filter(DonorProfile.is_available == True).all()
    all_responses = db.query(DonorResponse).all()

    matches = ai_service.match_donors(r, donors, all_responses)

    results = []
    for m in matches:
        contact = db.query(ContactRequest).filter(
            ContactRequest.request_id == r.id,
            ContactRequest.donor_id == m["donor_id"]
        ).first()

        donor_obj = db.query(DonorProfile).filter(DonorProfile.id == m["donor_id"]).first()
        contact_phone = None
        contact_status = contact.status if contact else None

        # Privacy rule: Reveal phone ONLY if donor explicitly APPROVED
        if contact and contact.status == ContactStatus.APPROVED.value and donor_obj:
            contact_phone = donor_obj.mobile_number

        results.append(AIMatchOut(
            donor_id=m["donor_id"],
            donor_code=m["donor_code"],
            full_name=m["full_name"],
            blood_group=m["blood_group"],
            city=m["city"],
            area=m["area"],
            is_available=m["is_available"],
            last_donation_date=m["last_donation_date"],
            coordination_score=m["coordination_score"],
            match_factors=m["match_factors"],
            engine_version=m["engine_version"],
            disclaimer=m["disclaimer"],
            contact_status=contact_status,
            contact_phone=contact_phone
        ))

    return results

@router.post("/requests/{request_id}/contact/{donor_id}")
def request_donor_contact(
    request_id: int,
    donor_id: int,
    hospital: HospitalProfile = Depends(require_hospital),
    db: Session = Depends(get_db)
):
    r = db.query(BloodRequest).filter(
        BloodRequest.id == request_id,
        BloodRequest.hospital_id == hospital.id
    ).first()
    if not r:
        raise HTTPException(status_code=404, detail="Blood request not found")

    donor = db.query(DonorProfile).filter(DonorProfile.id == donor_id).first()
    if not donor:
        raise HTTPException(status_code=404, detail="Donor not found")

    existing = db.query(ContactRequest).filter(
        ContactRequest.request_id == r.id,
        ContactRequest.donor_id == donor.id
    ).first()

    if existing:
        return {
            "success": True,
            "message": f"Contact request is currently {existing.status}.",
            "status": existing.status
        }

    cr = ContactRequest(
        request_id=r.id,
        hospital_id=hospital.id,
        donor_id=donor.id,
        status=ContactStatus.REQUESTED.value
    )
    db.add(cr)
    db.commit()

    # Send privacy notification to donor
    create_in_app_notification(
        db=db,
        user_id=donor.user_id,
        title=f"Contact Request from {hospital.hospital_name}",
        message=f"{hospital.hospital_name} has requested to contact you regarding Blood Request #{r.request_code}. Please review and approve or decline contact.",
        notification_type=NotificationType.CONTACT_REQUEST.value,
        link="/donor/requests"
    )

    log_audit_event(
        db=db,
        action="CONTACT_REQUEST_INITIATED",
        entity_type="CONTACT_REQUEST",
        entity_id=str(cr.id),
        user_id=hospital.user_id,
        details=f"Hospital {hospital.hospital_name} requested contact with donor {donor.id} for request {r.request_code}"
    )

    return {
        "success": True,
        "message": f"Contact authorization request sent to Donor #{donor.id:04d}. Direct phone access requires donor consent.",
        "status": ContactStatus.REQUESTED.value
    }

@router.post("/requests/{request_id}/close")
def close_blood_request(
    request_id: int,
    hospital: HospitalProfile = Depends(require_hospital),
    db: Session = Depends(get_db)
):
    r = db.query(BloodRequest).filter(
        BloodRequest.id == request_id,
        BloodRequest.hospital_id == hospital.id
    ).first()
    if not r:
        raise HTTPException(status_code=404, detail="Blood request not found")

    r.status = RequestStatus.FULFILLED.value
    db.commit()

    log_audit_event(
        db=db,
        action="BLOOD_REQUEST_FULFILLED",
        entity_type="BLOOD_REQUEST",
        entity_id=str(r.id),
        user_id=hospital.user_id,
        details=f"Hospital {hospital.hospital_name} closed and fulfilled request {r.request_code}"
    )

    return {"success": True, "message": f"Blood Request #{r.request_code} marked as FULFILLED and closed.", "status": r.status}

@router.put("/requests/{request_id}/status")
def update_request_status(
    request_id: int,
    status_data: BloodRequestUpdate,
    hospital: HospitalProfile = Depends(require_hospital),
    db: Session = Depends(get_db)
):
    r = db.query(BloodRequest).filter(
        BloodRequest.id == request_id,
        BloodRequest.hospital_id == hospital.id
    ).first()
    if not r:
        raise HTTPException(status_code=404, detail="Blood request not found")

    if status_data.status:
        r.status = status_data.status
    if status_data.urgency:
        r.urgency = status_data.urgency
    if status_data.units_required:
        r.units_required = status_data.units_required
    if status_data.notes:
        r.notes = status_data.notes

    db.commit()
    db.refresh(r)
    return {"success": True, "status": r.status, "message": "Request status updated successfully."}
