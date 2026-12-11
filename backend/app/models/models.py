import enum
from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Boolean, DateTime, ForeignKey, Text, Enum, Index, text, event
)
from sqlalchemy.orm import relationship
from app.database.session import Base
from app.config import AUTHORIZED_ADMIN_EMAIL

class UserRole(str, enum.Enum):
    DONOR = "DONOR"
    HOSPITAL = "HOSPITAL"
    ADMIN = "ADMIN"

class VerificationStatus(str, enum.Enum):
    PENDING = "PENDING"
    VERIFIED = "VERIFIED"
    REJECTED = "REJECTED"

class UrgencyLevel(str, enum.Enum):
    CRITICAL = "CRITICAL"
    HIGH = "HIGH"
    NORMAL = "NORMAL"

class RequestStatus(str, enum.Enum):
    OPEN = "OPEN"
    MATCHING = "MATCHING"
    RESPONSES_RECEIVED = "RESPONSES_RECEIVED"
    COORDINATING = "COORDINATING"
    FULFILLED = "FULFILLED"
    CANCELLED = "CANCELLED"
    EXPIRED = "EXPIRED"

class DonorResponseStatus(str, enum.Enum):
    INTERESTED = "INTERESTED"
    DECLINED = "DECLINED"

class ContactStatus(str, enum.Enum):
    REQUESTED = "REQUESTED"
    APPROVED = "APPROVED"
    DECLINED = "DECLINED"

class NotificationType(str, enum.Enum):
    REQUEST_CREATED = "REQUEST_CREATED"
    POTENTIAL_MATCH = "POTENTIAL_MATCH"
    DONOR_RESPONSE = "DONOR_RESPONSE"
    CONTACT_REQUEST = "CONTACT_REQUEST"
    CONTACT_APPROVED = "CONTACT_APPROVED"
    REQUEST_STATUS = "REQUEST_STATUS"
    VERIFICATION = "VERIFICATION"
    SYSTEM = "SYSTEM"

class User(Base):
    __tablename__ = "users"
    __table_args__ = (
        Index(
            "uq_single_admin_role",
            "role",
            unique=True,
            sqlite_where=text("role = 'ADMIN'"),
            postgresql_where=text("role = 'ADMIN'"),
        ),
    )

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(50), nullable=False)  # DONOR, HOSPITAL, ADMIN
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    donor_profile = relationship("DonorProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    hospital_profile = relationship("HospitalProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")

class DonorProfile(Base):
    __tablename__ = "donor_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    full_name = Column(String(255), nullable=False)
    mobile_number = Column(String(50), nullable=False)
    date_of_birth = Column(String(20), nullable=True)
    gender = Column(String(20), nullable=True)
    blood_group = Column(String(10), nullable=False)  # e.g., 'O', 'A', 'B', 'AB'
    rh_factor = Column(String(5), nullable=False, default="+")  # '+' or '-'
    city = Column(String(100), nullable=False, default="Chennai")
    area = Column(String(100), nullable=False)
    last_donation_date = Column(String(50), nullable=True)
    is_available = Column(Boolean, default=True)
    consent_contact = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="donor_profile")
    responses = relationship("DonorResponse", back_populates="donor", cascade="all, delete-orphan")
    donation_history = relationship("DonationHistory", back_populates="donor", cascade="all, delete-orphan")
    contact_requests = relationship("ContactRequest", back_populates="donor", cascade="all, delete-orphan")

class HospitalProfile(Base):
    __tablename__ = "hospital_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    hospital_name = Column(String(255), nullable=False)
    facility_type = Column(String(100), default="Hospital")  # Hospital, Clinic, Trauma Center, Blood Bank
    official_email = Column(String(255), nullable=False)
    phone = Column(String(50), nullable=False)
    address = Column(String(500), nullable=False)
    city = Column(String(100), nullable=False, default="Chennai")
    license_number = Column(String(100), nullable=False)
    contact_person = Column(String(255), nullable=False)
    verification_status = Column(String(50), default=VerificationStatus.PENDING.value)
    rejection_reason = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="hospital_profile")
    blood_requests = relationship("BloodRequest", back_populates="hospital", cascade="all, delete-orphan")

class BloodRequest(Base):
    __tablename__ = "blood_requests"

    id = Column(Integer, primary_key=True, index=True)
    request_code = Column(String(50), unique=True, index=True, nullable=False)  # e.g., 'BR-1001'
    hospital_id = Column(Integer, ForeignKey("hospital_profiles.id"), nullable=True)
    requester_donor_id = Column(Integer, ForeignKey("donor_profiles.id"), nullable=True)
    hospital_name = Column(String(255), nullable=True)
    blood_group = Column(String(10), nullable=False)
    rh_factor = Column(String(5), nullable=False, default="+")
    units_required = Column(Integer, nullable=False, default=1)
    urgency = Column(String(20), default=UrgencyLevel.HIGH.value)
    required_by = Column(String(100), nullable=False)
    department = Column(String(100), nullable=False, default="General Medicine")
    contact_person = Column(String(255), nullable=False)
    contact_phone = Column(String(50), nullable=False)
    city = Column(String(100), nullable=False, default="Chennai")
    area = Column(String(100), nullable=False)
    notes = Column(Text, nullable=True)
    status = Column(String(50), default=RequestStatus.OPEN.value)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    hospital = relationship("HospitalProfile", back_populates="blood_requests")
    requester_donor = relationship("DonorProfile", foreign_keys=[requester_donor_id])
    responses = relationship("DonorResponse", back_populates="blood_request", cascade="all, delete-orphan")
    contact_requests = relationship("ContactRequest", back_populates="blood_request", cascade="all, delete-orphan")

class DonorResponse(Base):
    __tablename__ = "donor_responses"

    id = Column(Integer, primary_key=True, index=True)
    request_id = Column(Integer, ForeignKey("blood_requests.id"), nullable=False)
    donor_id = Column(Integer, ForeignKey("donor_profiles.id"), nullable=False)
    status = Column(String(50), nullable=False)  # INTERESTED, DECLINED
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    blood_request = relationship("BloodRequest", back_populates="responses")
    donor = relationship("DonorProfile", back_populates="responses")

class ContactRequest(Base):
    __tablename__ = "contact_requests"

    id = Column(Integer, primary_key=True, index=True)
    request_id = Column(Integer, ForeignKey("blood_requests.id"), nullable=False)
    hospital_id = Column(Integer, ForeignKey("hospital_profiles.id"), nullable=False)
    donor_id = Column(Integer, ForeignKey("donor_profiles.id"), nullable=False)
    status = Column(String(50), default=ContactStatus.REQUESTED.value)  # REQUESTED, APPROVED, DECLINED
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    blood_request = relationship("BloodRequest", back_populates="contact_requests")
    donor = relationship("DonorProfile", back_populates="contact_requests")

class DonationHistory(Base):
    __tablename__ = "donation_history"

    id = Column(Integer, primary_key=True, index=True)
    donor_id = Column(Integer, ForeignKey("donor_profiles.id"), nullable=False)
    facility_name = Column(String(255), nullable=False)
    blood_group = Column(String(10), nullable=False)
    units = Column(Integer, default=1)
    donation_date = Column(String(50), nullable=False)
    status = Column(String(50), default="COMPLETED")
    created_at = Column(DateTime, default=datetime.utcnow)

    donor = relationship("DonorProfile", back_populates="donation_history")

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(50), default=NotificationType.SYSTEM.value)
    read = Column(Boolean, default=False)
    link = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="notifications")

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=True)
    user_email = Column(String(255), nullable=True)
    action = Column(String(100), nullable=False)
    entity_type = Column(String(100), nullable=False)
    entity_id = Column(String(100), nullable=True)
    details = Column(Text, nullable=True)
    ip_address = Column(String(100), nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)


@event.listens_for(User, "before_insert")
@event.listens_for(User, "before_update")
def _enforce_single_admin_orm_rules(mapper, connection, target):
    if target.email:
        target.email = target.email.strip().lower()
    if target.role == UserRole.ADMIN.value:
        if target.email != AUTHORIZED_ADMIN_EMAIL:
            raise ValueError(
                f"Unauthorized administrator email '{target.email}'. Only '{AUTHORIZED_ADMIN_EMAIL}' is permitted."
            )
    elif target.email == AUTHORIZED_ADMIN_EMAIL:
        raise ValueError(
            f"The authorized administrator email '{AUTHORIZED_ADMIN_EMAIL}' cannot be assigned a non-ADMIN role."
        )
