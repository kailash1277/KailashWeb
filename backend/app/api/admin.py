from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import (
    User, HospitalProfile, DonorProfile, BloodRequest, DonorResponse,
    ContactRequest, AuditLog, VerificationStatus, NotificationType
)
from app.schemas.schemas import (
    HospitalProfileOut, AdminVerificationRequest, AuditLogOut
)
from app.auth.dependencies import require_admin
from app.services.audit_service import log_audit_event, create_in_app_notification

router = APIRouter(prefix="/api/admin", tags=["Admin"])

@router.get("/stats")
def get_admin_stats(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    total_donors = db.query(DonorProfile).count()
    available_donors = db.query(DonorProfile).filter(DonorProfile.is_available == True).count()
    total_hospitals = db.query(HospitalProfile).count()
    verified_hospitals = db.query(HospitalProfile).filter(HospitalProfile.verification_status == VerificationStatus.VERIFIED.value).count()
    pending_hospitals = db.query(HospitalProfile).filter(HospitalProfile.verification_status == VerificationStatus.PENDING.value).count()
    total_requests = db.query(BloodRequest).count()
    active_requests = db.query(BloodRequest).filter(BloodRequest.status.in_(["OPEN", "MATCHING", "RESPONSES_RECEIVED", "COORDINATING"])).count()
    fulfilled_requests = db.query(BloodRequest).filter(BloodRequest.status == "FULFILLED").count()
    responses_count = db.query(DonorResponse).count()

    return {
        "total_donors": total_donors,
        "available_donors": available_donors,
        "total_hospitals": total_hospitals,
        "verified_hospitals": verified_hospitals,
        "pending_hospitals": pending_hospitals,
        "total_requests": total_requests,
        "active_requests": active_requests,
        "fulfilled_requests": fulfilled_requests,
        "responses_recorded": responses_count
    }

@router.get("/hospitals", response_model=List[HospitalProfileOut])
def list_hospitals(
    status_filter: Optional[str] = None,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    query = db.query(HospitalProfile)
    if status_filter:
        query = query.filter(HospitalProfile.verification_status == status_filter.upper())
    return query.order_by(HospitalProfile.created_at.desc()).all()

@router.post("/hospitals/{hospital_id}/verify")
def verify_hospital(
    hospital_id: int,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    hosp = db.query(HospitalProfile).filter(HospitalProfile.id == hospital_id).first()
    if not hosp:
        raise HTTPException(status_code=404, detail="Healthcare facility not found")

    hosp.verification_status = VerificationStatus.VERIFIED.value
    hosp.rejection_reason = None
    db.commit()

    create_in_app_notification(
        db=db,
        user_id=hosp.user_id,
        title="Facility Verification Approved",
        message="Your healthcare facility account has been verified by the OORUM BLOOD administration. Full coordination features are now active.",
        notification_type=NotificationType.VERIFICATION.value
    )

    log_audit_event(
        db=db,
        action="HOSPITAL_VERIFIED",
        entity_type="HOSPITAL",
        entity_id=str(hosp.id),
        user_id=admin.id,
        user_email=admin.email,
        details=f"Admin verified facility '{hosp.hospital_name}' (License: {hosp.license_number})"
    )

    return {"success": True, "message": f"{hosp.hospital_name} has been verified.", "status": hosp.verification_status}

@router.post("/hospitals/{hospital_id}/reject")
def reject_hospital(
    hospital_id: int,
    data: AdminVerificationRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    hosp = db.query(HospitalProfile).filter(HospitalProfile.id == hospital_id).first()
    if not hosp:
        raise HTTPException(status_code=404, detail="Healthcare facility not found")

    hosp.verification_status = VerificationStatus.REJECTED.value
    hosp.rejection_reason = data.reason or "License verification documentation could not be confirmed."
    db.commit()

    create_in_app_notification(
        db=db,
        user_id=hosp.user_id,
        title="Facility Verification Update",
        message=f"Verification status: REJECTED. Reason: {hosp.rejection_reason}. Please contact support or update registration details.",
        notification_type=NotificationType.VERIFICATION.value
    )

    log_audit_event(
        db=db,
        action="HOSPITAL_REJECTED",
        entity_type="HOSPITAL",
        entity_id=str(hosp.id),
        user_id=admin.id,
        user_email=admin.email,
        details=f"Admin rejected facility '{hosp.hospital_name}'. Reason: {hosp.rejection_reason}"
    )

    return {"success": True, "message": f"{hosp.hospital_name} registration rejected.", "status": hosp.verification_status}

@router.get("/donors")
def list_donors(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    donors = db.query(DonorProfile).order_by(DonorProfile.created_at.desc()).all()
    results = []
    for d in donors:
        user = db.query(User).filter(User.id == d.user_id).first()
        results.append({
            "id": d.id,
            "user_id": d.user_id,
            "email": user.email if user else "",
            "full_name": d.full_name,
            "blood_group": f"{d.blood_group}{d.rh_factor}",
            "city": d.city,
            "area": d.area,
            "is_available": d.is_available,
            "last_donation_date": d.last_donation_date,
            "is_active": user.is_active if user else False,
            "created_at": d.created_at
        })
    return results

@router.get("/requests")
def list_all_requests(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    requests = db.query(BloodRequest).order_by(BloodRequest.created_at.desc()).all()
    results = []
    for r in requests:
        hosp = db.query(HospitalProfile).filter(HospitalProfile.id == r.hospital_id).first() if r.hospital_id else None
        results.append({
            "id": r.id,
            "request_code": r.request_code,
            "hospital_name": hosp.hospital_name if hosp else (r.hospital_name or "Facility"),
            "hospital_city": hosp.city if hosp else "",
            "blood_group": f"{r.blood_group}{r.rh_factor}",
            "units_required": r.units_required,
            "urgency": r.urgency,
            "required_by": r.required_by,
            "city": r.city,
            "area": r.area,
            "status": r.status,
            "created_at": r.created_at
        })
    return results

@router.get("/audit", response_model=List[AuditLogOut])
def get_audit_trail(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    logs = db.query(AuditLog).order_by(AuditLog.timestamp.desc()).limit(100).all()
    return logs
