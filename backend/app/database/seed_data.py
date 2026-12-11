import os
from datetime import datetime, timedelta
from sqlalchemy import func, text
from sqlalchemy.orm import Session
from app.models.models import (
    User, DonorProfile, HospitalProfile, BloodRequest, DonorResponse,
    DonationHistory, ContactRequest, Notification, AuditLog,
    UserRole, VerificationStatus, UrgencyLevel, RequestStatus, NotificationType
)
from app.auth.security import hash_password, verify_password
from app.config import get_admin_email, get_admin_password, is_production


def enforce_admin_db_constraints(db: Session, admin_email: str) -> None:
    """
    Enforces single-administrator rules directly at the database level:
    1. Partial unique index allowing at most one row with role = 'ADMIN'.
    2. Database triggers/constraints rejecting any ADMIN row whose email != admin_email.
    """
    dialect = db.bind.dialect.name if db.bind else ""

    db.execute(text(
        "CREATE UNIQUE INDEX IF NOT EXISTS uq_single_admin_role ON users (role) WHERE role = 'ADMIN'"
    ))

    if dialect == "sqlite":
        safe_email = admin_email.replace("'", "''")
        db.execute(text("DROP TRIGGER IF EXISTS enforce_single_admin_insert"))
        db.execute(text(f"""
            CREATE TRIGGER enforce_single_admin_insert
            BEFORE INSERT ON users
            WHEN NEW.role = 'ADMIN' OR lower(trim(NEW.email)) = lower('{safe_email}')
            BEGIN
                SELECT CASE
                    WHEN NEW.role = 'ADMIN' AND lower(trim(NEW.email)) != lower('{safe_email}')
                    THEN RAISE(ABORT, 'Only the configured single administrator email is permitted')
                END;
                SELECT CASE
                    WHEN NEW.role != 'ADMIN' AND lower(trim(NEW.email)) = lower('{safe_email}')
                    THEN RAISE(ABORT, 'Administrator email cannot hold a non-ADMIN role')
                END;
                SELECT CASE
                    WHEN NEW.role = 'ADMIN' AND EXISTS (SELECT 1 FROM users WHERE role = 'ADMIN')
                    THEN RAISE(ABORT, 'Only one administrator account is permitted')
                END;
            END;
        """))

        db.execute(text("DROP TRIGGER IF EXISTS enforce_single_admin_update"))
        db.execute(text(f"""
            CREATE TRIGGER enforce_single_admin_update
            BEFORE UPDATE ON users
            WHEN NEW.role = 'ADMIN' OR lower(trim(NEW.email)) = lower('{safe_email}')
            BEGIN
                SELECT CASE
                    WHEN NEW.role = 'ADMIN' AND lower(trim(NEW.email)) != lower('{safe_email}')
                    THEN RAISE(ABORT, 'Only the configured single administrator email is permitted')
                END;
                SELECT CASE
                    WHEN NEW.role != 'ADMIN' AND lower(trim(NEW.email)) = lower('{safe_email}')
                    THEN RAISE(ABORT, 'Administrator email cannot hold a non-ADMIN role')
                END;
                SELECT CASE
                    WHEN NEW.role = 'ADMIN' AND EXISTS (SELECT 1 FROM users WHERE role = 'ADMIN' AND id != NEW.id)
                    THEN RAISE(ABORT, 'Only one administrator account is permitted')
                END;
            END;
        """))
    elif dialect == "postgresql":
        safe_email = admin_email.replace("'", "''")
        db.execute(text(f"""
            DO $$
            BEGIN
                IF NOT EXISTS (
                    SELECT 1 FROM pg_constraint WHERE conname = 'chk_single_admin_email'
                ) THEN
                    ALTER TABLE users
                    ADD CONSTRAINT chk_single_admin_email
                    CHECK (
                        (role <> 'ADMIN' AND lower(trim(email)) <> lower('{safe_email}'))
                        OR (role = 'ADMIN' AND lower(trim(email)) = lower('{safe_email}'))
                    );
                END IF;
            END $$;
        """))

    db.commit()


def ensure_single_admin(db: Session):
    """
    Idempotently enforces that ONLY the single configured administrator account exists,
    removes any unauthorized admin accounts, syncs ADMIN_PASSWORD when configured in env,
    and installs database-level single-admin constraints.
    """
    admin_email = get_admin_email()
    admin_password = get_admin_password()

    # Temporarily remove SQLite triggers if present while cleaning legacy mismatched rows
    if db.bind and db.bind.dialect.name == "sqlite":
        db.execute(text("DROP TRIGGER IF EXISTS enforce_single_admin_insert"))
        db.execute(text("DROP TRIGGER IF EXISTS enforce_single_admin_update"))
        db.commit()

    # Remove any unauthorized admin accounts
    other_admins = (
        db.query(User)
        .filter(User.role == UserRole.ADMIN.value, func.lower(User.email) != admin_email)
        .all()
    )
    for other in other_admins:
        db.delete(other)
    db.flush()

    admin_user = db.query(User).filter(func.lower(User.email) == admin_email).first()
    if admin_user:
        if admin_user.donor_profile:
            db.delete(admin_user.donor_profile)
        if admin_user.hospital_profile:
            db.delete(admin_user.hospital_profile)
        db.flush()

        admin_user.email = admin_email
        admin_user.role = UserRole.ADMIN.value
        admin_user.is_active = True

        if admin_password is not None:
            if not verify_password(admin_password, admin_user.hashed_password):
                admin_user.hashed_password = hash_password(admin_password)
        db.commit()
    else:
        if admin_password is not None:
            admin_user = User(
                email=admin_email,
                hashed_password=hash_password(admin_password),
                role=UserRole.ADMIN.value,
                is_active=True
            )
            db.add(admin_user)
            db.commit()
        else:
            print("[ADMIN INIT] WARNING: ADMIN_PASSWORD is not set; single administrator account was not created.")

    enforce_admin_db_constraints(db, admin_email)
    return db.query(User).filter(func.lower(User.email) == admin_email).first()


def seed_demo_data(db: Session):
    """
    Idempotently initializes the single authorized administrator and, on a fresh
    development database (when SEED_DEMO_DATA=true), seeds demo donor/hospital data
    without creating any demo administrator account.
    """
    admin_user = ensure_single_admin(db)

    # Preserve existing database records (donors, hospitals, blood requests, audit logs)
    existing_non_admin = db.query(User).filter(User.role != UserRole.ADMIN.value).first()
    if existing_non_admin:
        return

    default_seed = "false" if is_production() else "true"
    if os.getenv("SEED_DEMO_DATA", default_seed).strip().lower() != "true":
        return

    print("[DEMO SEED] Seeding OORUM BLOOD demo donor & hospital dataset (no demo admin)...")

    # 2. Hospital Accounts
    # Hospital 1: Example City Hospital (VERIFIED)
    hosp1_user = User(
        email="demo.hospital@oorumblood.local",
        hashed_password=hash_password("DemoHosp123!"),
        role=UserRole.HOSPITAL.value,
        is_active=True
    )
    db.add(hosp1_user)
    db.flush()

    hosp1 = HospitalProfile(
        user_id=hosp1_user.id,
        hospital_name="Example City Hospital",
        facility_type="Multi-Specialty Hospital",
        official_email="demo.hospital@oorumblood.local",
        phone="+91 44 2836 1000",
        address="42 Greams Road, Thousand Lights",
        city="Chennai",
        license_number="TN-MED-CHN-2024-8891",
        contact_person="Dr. Sundar Raman, MD (Transfusion)",
        verification_status=VerificationStatus.VERIFIED.value
    )
    db.add(hosp1)
    db.flush()

    # Hospital 2: Example Care Clinic (PENDING VERIFICATION)
    hosp2_user = User(
        email="careclinic@oorumblood.local",
        hashed_password=hash_password("DemoClinic123!"),
        role=UserRole.HOSPITAL.value,
        is_active=True
    )
    db.add(hosp2_user)
    db.flush()

    hosp2 = HospitalProfile(
        user_id=hosp2_user.id,
        hospital_name="Example Care Clinic",
        facility_type="Community Clinic & Day Surgery",
        official_email="careclinic@oorumblood.local",
        phone="+91 44 2499 4432",
        address="15 Gandhi Nagar 2nd Main, Adyar",
        city="Chennai",
        license_number="TN-MED-CHN-2025-4102",
        contact_person="Dr. Priya Venkatesh",
        verification_status=VerificationStatus.PENDING.value
    )
    db.add(hosp2)
    db.flush()

    # 3. Donor Accounts
    # Donor 001: O+ Available, Chennai
    donor1_user = User(
        email="demo.donor@oorumblood.local",
        hashed_password=hash_password("DemoDonor123!"),
        role=UserRole.DONOR.value,
        is_active=True
    )
    db.add(donor1_user)
    db.flush()

    donor1 = DonorProfile(
        user_id=donor1_user.id,
        full_name="Karthik Subramanian (Donor 001)",
        mobile_number="+91 98401 23456",
        date_of_birth="1994-06-15",
        gender="Male",
        blood_group="O",
        rh_factor="+",
        city="Chennai",
        area="Thousand Lights",
        last_donation_date=(datetime.utcnow() - timedelta(days=120)).strftime("%Y-%m-%d"),
        is_available=True,
        consent_contact=True
    )
    db.add(donor1)
    db.flush()

    # Donor 002: A+ Available, Chennai
    donor2_user = User(
        email="ananya.a@oorumblood.local",
        hashed_password=hash_password("DemoDonor123!"),
        role=UserRole.DONOR.value,
        is_active=True
    )
    db.add(donor2_user)
    db.flush()

    donor2 = DonorProfile(
        user_id=donor2_user.id,
        full_name="Ananya Natarajan (Donor 002)",
        mobile_number="+91 98402 34567",
        date_of_birth="1998-03-22",
        gender="Female",
        blood_group="A",
        rh_factor="+",
        city="Chennai",
        area="Mylapore",
        last_donation_date=(datetime.utcnow() - timedelta(days=150)).strftime("%Y-%m-%d"),
        is_available=True,
        consent_contact=True
    )
    db.add(donor2)
    db.flush()

    # Donor 003: B+ Unavailable, Vellore
    donor3_user = User(
        email="vikram.b@oorumblood.local",
        hashed_password=hash_password("DemoDonor123!"),
        role=UserRole.DONOR.value,
        is_active=True
    )
    db.add(donor3_user)
    db.flush()

    donor3 = DonorProfile(
        user_id=donor3_user.id,
        full_name="Vikram Raghavan (Donor 003)",
        mobile_number="+91 98403 45678",
        date_of_birth="1991-11-09",
        gender="Male",
        blood_group="B",
        rh_factor="+",
        city="Vellore",
        area="Katpadi",
        last_donation_date=(datetime.utcnow() - timedelta(days=45)).strftime("%Y-%m-%d"),
        is_available=False,
        consent_contact=True
    )
    db.add(donor3)
    db.flush()

    # Additional Donor 004: Universal Donor O-, Available, Chennai
    donor4_user = User(
        email="meera.o@oorumblood.local",
        hashed_password=hash_password("DemoDonor123!"),
        role=UserRole.DONOR.value,
        is_active=True
    )
    db.add(donor4_user)
    db.flush()

    donor4 = DonorProfile(
        user_id=donor4_user.id,
        full_name="Meera Krishnan (Donor 004 - Universal)",
        mobile_number="+91 98404 56789",
        date_of_birth="1996-08-10",
        gender="Female",
        blood_group="O",
        rh_factor="-",
        city="Chennai",
        area="Adyar",
        last_donation_date=(datetime.utcnow() - timedelta(days=180)).strftime("%Y-%m-%d"),
        is_available=True,
        consent_contact=True
    )
    db.add(donor4)
    db.flush()

    # 4. Blood Requests
    # Request 1: BR-1001, O+, 2 units, HIGH, OPEN
    req1 = BloodRequest(
        request_code="BR-1001",
        hospital_id=hosp1.id,
        blood_group="O",
        rh_factor="+",
        units_required=2,
        urgency=UrgencyLevel.HIGH.value,
        required_by="Within 12 Hours",
        department="Emergency Trauma Care",
        contact_person="Nurse Supervisor Rajesh",
        contact_phone="+91 44 2836 1020",
        city="Chennai",
        area="Thousand Lights",
        notes="Urgent requirement for scheduled cardiac vascular replacement procedure.",
        status=RequestStatus.OPEN.value
    )
    db.add(req1)
    db.flush()

    # Request 2: BR-1002, A+, 1 unit, NORMAL, MATCHING
    req2 = BloodRequest(
        request_code="BR-1002",
        hospital_id=hosp1.id,
        blood_group="A",
        rh_factor="+",
        units_required=1,
        urgency=UrgencyLevel.NORMAL.value,
        required_by="Tomorrow 10:00 AM",
        department="General Surgery",
        contact_person="Dr. Deepa K",
        contact_phone="+91 44 2836 1035",
        city="Chennai",
        area="Thousand Lights",
        notes="Elective orthopaedic stabilization surgery support units.",
        status=RequestStatus.MATCHING.value
    )
    db.add(req2)
    db.flush()

    # 5. Donation History for Demo Donor 001
    dh1 = DonationHistory(
        donor_id=donor1.id,
        facility_name="Example City Hospital",
        blood_group="O+",
        units=1,
        donation_date="2025-11-14",
        status="COMPLETED"
    )
    dh2 = DonationHistory(
        donor_id=donor1.id,
        facility_name="Chennai Central Blood Center",
        blood_group="O+",
        units=1,
        donation_date="2025-06-20",
        status="COMPLETED"
    )
    db.add_all([dh1, dh2])

    # 6. Notifications
    notif1 = Notification(
        user_id=donor1_user.id,
        title="Welcome to OORUM BLOOD",
        message="Your voluntary donor profile is active in Chennai. You are currently marked AVAILABLE.",
        type=NotificationType.SYSTEM.value,
        read=True
    )
    notif2 = Notification(
        user_id=donor1_user.id,
        title="High Priority Blood Need in Thousand Lights",
        message="Example City Hospital has posted an urgent request for O+ blood. Your profile is a strong coordination match.",
        type=NotificationType.POTENTIAL_MATCH.value,
        read=False,
        link=f"/donor/requests/{req1.id}"
    )
    notif3 = Notification(
        user_id=hosp1_user.id,
        title="Request BR-1001 Active",
        message="AI matching identified 2 potential donors in the Chennai service area.",
        type=NotificationType.REQUEST_CREATED.value,
        read=True,
        link=f"/hospital/requests/{req1.id}"
    )
    db.add_all([notif1, notif2, notif3])

    # 7. Audit Logs
    audit1 = AuditLog(
        user_id=admin_user.id if admin_user else None,
        user_email=admin_user.email if admin_user else "SYSTEM",
        action="SYSTEM_INITIALIZED",
        entity_type="SYSTEM",
        details="Platform database initialized with demo dataset."
    )
    audit2 = AuditLog(
        user_id=hosp1_user.id,
        user_email=hosp1_user.email,
        action="REQUEST_CREATED",
        entity_type="BLOOD_REQUEST",
        entity_id="BR-1001",
        details="Hospital posted high urgency blood request for 2 units of O+."
    )
    db.add_all([audit1, audit2])

    db.commit()
    print("[DEMO SEED] Seeded successfully! Demo accounts ready.")
