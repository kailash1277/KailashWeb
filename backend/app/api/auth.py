import re
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, DonorProfile, HospitalProfile, UserRole, VerificationStatus, NotificationType
from app.schemas.schemas import (
    DonorRegisterRequest,
    HospitalRegisterRequest,
    LoginRequest,
    ChangePasswordRequest,
    ResetPasswordRequest,
    TokenResponse
)
from app.auth.security import hash_password, verify_password, create_access_token
from app.auth.dependencies import get_current_user
from app.services.audit_service import log_audit_event, create_in_app_notification

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

@router.post("/donor/register", response_model=TokenResponse)
def register_donor(data: DonorRegisterRequest, db: Session = Depends(get_db)):
    # Check if user already exists
    existing = db.query(User).filter(User.email == data.email.lower()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists"
        )

    # Create user
    user = User(
        email=data.email.lower(),
        hashed_password=hash_password(data.password),
        role=UserRole.DONOR.value,
        is_active=True
    )
    db.add(user)
    db.flush()

    # Create donor profile
    donor = DonorProfile(
        user_id=user.id,
        full_name=data.full_name.strip(),
        mobile_number=data.mobile_number.strip(),
        date_of_birth=data.date_of_birth,
        gender=data.gender,
        blood_group=data.blood_group.strip().upper(),
        rh_factor=data.rh_factor.strip(),
        city=data.city.strip(),
        area=data.area.strip(),
        last_donation_date=data.last_donation_date,
        is_available=data.is_available,
        consent_contact=data.consent_contact
    )
    db.add(donor)
    db.commit()
    db.refresh(user)
    db.refresh(donor)

    # Create welcome notification
    create_in_app_notification(
        db=db,
        user_id=user.id,
        title="Welcome to OORUM BLOOD",
        message="Thank you for joining as a voluntary blood donor. Your willingness can become someone's hope.",
        notification_type=NotificationType.SYSTEM.value
    )

    log_audit_event(
        db=db,
        action="DONOR_REGISTERED",
        entity_type="USER",
        entity_id=str(user.id),
        user_id=user.id,
        user_email=user.email,
        details=f"New donor profile registered with blood group {donor.blood_group}{donor.rh_factor}"
    )

    token = create_access_token({"sub": str(user.id), "role": user.role, "email": user.email})
    return TokenResponse(
        access_token=token,
        user_id=user.id,
        email=user.email,
        role=user.role,
        profile={
            "id": donor.id,
            "full_name": donor.full_name,
            "blood_group": f"{donor.blood_group}{donor.rh_factor}",
            "city": donor.city,
            "area": donor.area,
            "is_available": donor.is_available
        }
    )

@router.post("/donor/login", response_model=TokenResponse)
def login_donor(data: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email.lower()).first()
    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    if user.role != UserRole.DONOR.value:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This login is for Donors. Please use the Hospital or Admin portal."
        )

    donor = db.query(DonorProfile).filter(DonorProfile.user_id == user.id).first()
    token = create_access_token({"sub": str(user.id), "role": user.role, "email": user.email})

    return TokenResponse(
        access_token=token,
        user_id=user.id,
        email=user.email,
        role=user.role,
        profile={
            "id": donor.id if donor else None,
            "full_name": donor.full_name if donor else "Donor",
            "blood_group": f"{donor.blood_group}{donor.rh_factor}" if donor else "Unknown",
            "city": donor.city if donor else "",
            "area": donor.area if donor else "",
            "is_available": donor.is_available if donor else False
        }
    )

@router.post("/hospital/register", response_model=TokenResponse)
def register_hospital(data: HospitalRegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == data.official_email.lower()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists"
        )

    user = User(
        email=data.official_email.lower(),
        hashed_password=hash_password(data.password),
        role=UserRole.HOSPITAL.value,
        is_active=True
    )
    db.add(user)
    db.flush()

    hospital = HospitalProfile(
        user_id=user.id,
        hospital_name=data.hospital_name.strip(),
        facility_type=data.facility_type,
        official_email=data.official_email.lower(),
        phone=data.phone.strip(),
        address=data.address.strip(),
        city=data.city.strip(),
        license_number=data.license_number.strip(),
        contact_person=data.contact_person.strip(),
        verification_status=VerificationStatus.PENDING.value
    )
    db.add(hospital)
    db.commit()
    db.refresh(user)
    db.refresh(hospital)

    create_in_app_notification(
        db=db,
        user_id=user.id,
        title="Facility Registration Received",
        message="Your healthcare facility registration is under administrative verification. You may explore the portal while verification is completed.",
        notification_type=NotificationType.VERIFICATION.value
    )

    log_audit_event(
        db=db,
        action="HOSPITAL_REGISTERED",
        entity_type="HOSPITAL",
        entity_id=str(hospital.id),
        user_id=user.id,
        user_email=user.email,
        details=f"Hospital '{hospital.hospital_name}' registered with license '{hospital.license_number}'. Status: PENDING"
    )

    token = create_access_token({"sub": str(user.id), "role": user.role, "email": user.email})
    return TokenResponse(
        access_token=token,
        user_id=user.id,
        email=user.email,
        role=user.role,
        profile={
            "id": hospital.id,
            "hospital_name": hospital.hospital_name,
            "facility_type": hospital.facility_type,
            "city": hospital.city,
            "verification_status": hospital.verification_status
        }
    )

@router.post("/hospital/login", response_model=TokenResponse)
def login_hospital(data: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email.lower()).first()
    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    if user.role != UserRole.HOSPITAL.value:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This login is for Healthcare Facilities. Please use the Donor or Admin portal."
        )

    hospital = db.query(HospitalProfile).filter(HospitalProfile.user_id == user.id).first()
    token = create_access_token({"sub": str(user.id), "role": user.role, "email": user.email})

    return TokenResponse(
        access_token=token,
        user_id=user.id,
        email=user.email,
        role=user.role,
        profile={
            "id": hospital.id if hospital else None,
            "hospital_name": hospital.hospital_name if hospital else "Hospital",
            "facility_type": hospital.facility_type if hospital else "Hospital",
            "city": hospital.city if hospital else "",
            "verification_status": hospital.verification_status if hospital else "PENDING"
        }
    )

@router.post("/admin/login", response_model=TokenResponse)
def login_admin(data: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email.strip().lower()).first()
    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator account is inactive"
        )
    if user.role != UserRole.ADMIN.value:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access restricted to authorized platform administrators"
        )

    token = create_access_token({"sub": str(user.id), "role": user.role, "email": user.email})
    return TokenResponse(
        access_token=token,
        user_id=user.id,
        email=user.email,
        role=user.role,
        profile={"admin": True, "email": user.email}
    )

@router.get("/me")
def get_current_user_profile(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile_data = {}
    if user.role == UserRole.DONOR.value:
        donor = db.query(DonorProfile).filter(DonorProfile.user_id == user.id).first()
        if donor:
            profile_data = {
                "id": donor.id,
                "full_name": donor.full_name,
                "blood_group": f"{donor.blood_group}{donor.rh_factor}",
                "city": donor.city,
                "area": donor.area,
                "is_available": donor.is_available,
                "last_donation_date": donor.last_donation_date
            }
    elif user.role == UserRole.HOSPITAL.value:
        hospital = db.query(HospitalProfile).filter(HospitalProfile.user_id == user.id).first()
        if hospital:
            profile_data = {
                "id": hospital.id,
                "hospital_name": hospital.hospital_name,
                "facility_type": hospital.facility_type,
                "city": hospital.city,
                "verification_status": hospital.verification_status
            }
    elif user.role == UserRole.ADMIN.value:
        profile_data = {"admin": True, "email": user.email}

    return {
        "user_id": user.id,
        "email": user.email,
        "role": user.role,
        "profile": profile_data
    }


def _normalize_identifier(value: str, digits_only: bool = False) -> str:
    cleaned = value.strip()
    if digits_only:
        digits = re.sub(r"\D", "", cleaned)
        if digits:
            return digits
    return cleaned.lower()


@router.post("/change-password")
def change_password(
    data: ChangePasswordRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not verify_password(data.current_password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect"
        )
    if data.current_password == data.new_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be different from your current password"
        )

    user.hashed_password = hash_password(data.new_password)
    db.commit()

    log_audit_event(
        db=db,
        action="PASSWORD_CHANGED",
        entity_type="USER",
        entity_id=str(user.id),
        user_id=user.id,
        user_email=user.email,
        details=f"Password updated by {user.role} user"
    )

    return {"success": True, "message": "Password updated successfully."}


@router.post("/reset-password")
def reset_password(data: ResetPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email.strip().lower()).first()
    if not user or not user.is_active or user.role != data.role:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Account details could not be verified"
        )

    verified = False
    if data.role == UserRole.DONOR.value:
        donor = db.query(DonorProfile).filter(DonorProfile.user_id == user.id).first()
        if donor:
            verified = (
                _normalize_identifier(donor.mobile_number, digits_only=True)
                == _normalize_identifier(data.verification_value, digits_only=True)
            )
    elif data.role == UserRole.HOSPITAL.value:
        hospital = db.query(HospitalProfile).filter(HospitalProfile.user_id == user.id).first()
        if hospital:
            verified = (
                _normalize_identifier(hospital.license_number)
                == _normalize_identifier(data.verification_value)
            )

    if not verified:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Account details could not be verified"
        )

    user.hashed_password = hash_password(data.new_password)
    db.commit()

    log_audit_event(
        db=db,
        action="PASSWORD_RESET",
        entity_type="USER",
        entity_id=str(user.id),
        user_id=user.id,
        user_email=user.email,
        details=f"Password reset for {user.role} account"
    )

    return {"success": True, "message": "New password created successfully. You can now sign in."}
