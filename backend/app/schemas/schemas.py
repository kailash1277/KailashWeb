from datetime import datetime
from typing import Optional, List, Any
from pydantic import BaseModel, Field

# --- Auth Schemas ---
class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: int
    email: str
    role: str
    profile: Optional[dict] = None

class LoginRequest(BaseModel):
    email: str
    password: str


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=6)


class ResetPasswordRequest(BaseModel):
    role: str = Field(..., pattern="^(DONOR|HOSPITAL)$")
    email: str
    verification_value: str
    new_password: str = Field(..., min_length=6)

# --- Donor Schemas ---
class DonorRegisterRequest(BaseModel):
    email: str
    password: str
    full_name: str
    mobile_number: str
    date_of_birth: Optional[str] = None
    gender: Optional[str] = None
    blood_group: str
    rh_factor: str = "+"
    city: str = "Chennai"
    area: str
    last_donation_date: Optional[str] = None
    is_available: bool = True
    consent_contact: bool = True

class DonorProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    mobile_number: Optional[str] = None
    date_of_birth: Optional[str] = None
    gender: Optional[str] = None
    blood_group: Optional[str] = None
    rh_factor: Optional[str] = None
    city: Optional[str] = None
    area: Optional[str] = None
    last_donation_date: Optional[str] = None
    is_available: Optional[bool] = None

class DonorAvailabilityUpdate(BaseModel):
    is_available: bool

class DonorRespondRequest(BaseModel):
    status: str = Field(..., pattern="^(INTERESTED|DECLINED)$")

# --- Hospital Schemas ---
class HospitalRegisterRequest(BaseModel):
    hospital_name: str
    facility_type: str = "Hospital"
    official_email: str
    phone: str
    address: str
    city: str = "Chennai"
    license_number: str
    contact_person: str
    password: str

class BloodRequestCreate(BaseModel):
    hospital_name: Optional[str] = None
    blood_group: str
    rh_factor: str = "+"
    units_required: int = Field(gt=0, default=1)
    urgency: str = Field(default="HIGH", pattern="^(CRITICAL|HIGH|NORMAL)$")
    required_by: str
    department: str = "General Medicine"
    contact_person: str
    contact_phone: str
    city: str = "Chennai"
    area: str
    notes: Optional[str] = None

class BloodRequestUpdate(BaseModel):
    status: Optional[str] = None
    units_required: Optional[int] = None
    urgency: Optional[str] = None
    required_by: Optional[str] = None
    notes: Optional[str] = None

# --- Contact Workflow ---
class ContactDecisionRequest(BaseModel):
    status: str = Field(..., pattern="^(APPROVED|DECLINED)$")

# --- Admin Schemas ---
class AdminVerificationRequest(BaseModel):
    status: str = Field(..., pattern="^(VERIFIED|REJECTED)$")
    reason: Optional[str] = None

# --- Output Schemas ---
class DonorProfileOut(BaseModel):
    id: int
    user_id: int
    full_name: str
    mobile_number: Optional[str] = None  # Privacy-preserved
    blood_group: str
    rh_factor: str
    city: str
    area: str
    last_donation_date: Optional[str] = None
    is_available: bool
    consent_contact: bool
    created_at: datetime

    class Config:
        from_attributes = True

class HospitalProfileOut(BaseModel):
    id: int
    user_id: int
    hospital_name: str
    facility_type: str
    official_email: str
    phone: str
    address: str
    city: str
    license_number: str
    contact_person: str
    verification_status: str
    rejection_reason: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class BloodRequestOut(BaseModel):
    id: int
    request_code: str
    hospital_id: Optional[int] = None
    hospital_name: Optional[str] = None
    blood_group: str
    rh_factor: str
    units_required: int
    urgency: str
    required_by: str
    department: str
    contact_person: str
    contact_phone: str
    city: str
    area: str
    notes: Optional[str] = None
    status: str
    created_at: datetime
    updated_at: datetime
    my_response: Optional[str] = None
    contact_status: Optional[str] = None

    class Config:
        from_attributes = True

class AIMatchOut(BaseModel):
    donor_id: int
    donor_code: str
    full_name: str
    blood_group: str
    city: str
    area: str
    is_available: bool
    last_donation_date: Optional[str] = None
    coordination_score: int
    match_factors: List[str]
    engine_version: str
    disclaimer: str
    contact_status: Optional[str] = None  # None, REQUESTED, APPROVED, DECLINED
    contact_phone: Optional[str] = None  # Only exposed if contact_status == APPROVED

class NotificationOut(BaseModel):
    id: int
    user_id: int
    title: str
    message: str
    type: str
    read: bool
    link: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class DonationHistoryOut(BaseModel):
    id: int
    facility_name: str
    blood_group: str
    units: int
    donation_date: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

class AuditLogOut(BaseModel):
    id: int
    user_id: Optional[int] = None
    user_email: Optional[str] = None
    action: str
    entity_type: str
    entity_id: Optional[str] = None
    details: Optional[str] = None
    timestamp: datetime

    class Config:
        from_attributes = True
