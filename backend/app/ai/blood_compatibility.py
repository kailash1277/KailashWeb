"""
OORUM BLOOD - Centralized Blood Coordination Compatibility Rules
IMPORTANT CLINICAL DISCLAIMER:
The rules defined here represent standard theoretical red blood cell (RBC) donor-recipient
matrices used strictly for AI-assisted community coordination and donor outreach prioritization.
This system is NOT a medical device, laboratory test, or clinical crossmatching tool.
The platform NEVER guarantees transfusion compatibility or clinical donor eligibility.
Final donor screening, blood testing, laboratory crossmatching, and transfusion authorization
MUST be conducted by qualified healthcare professionals according to established medical standards.
"""

# Red Blood Cell (RBC) Theoretical Compatibility Matrix
# Maps Recipient Blood Group (key) -> List of eligible Donor Blood Groups (values)
RBC_COMPATIBILITY_MATRIX = {
    "O-": ["O-"],
    "O+": ["O-", "O+"],
    "A-": ["O-", "A-"],
    "A+": ["O-", "O+", "A-", "A+"],
    "B-": ["O-", "B-"],
    "B+": ["O-", "O+", "B-", "B+"],
    "AB-": ["O-", "A-", "B-", "AB-"],
    "AB+": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
}

# Universal Donor / Universal Recipient References
UNIVERSAL_RBC_DONOR = "O-"
UNIVERSAL_RBC_RECIPIENT = "AB+"

# Minimum recommended interval between whole blood donations (in days)
MINIMUM_DONATION_INTERVAL_DAYS = 90

# Standard disclaimer text required across all AI match surfaces
CLINICAL_DISCLAIMER = (
    "AI-assisted coordination only. Final medical eligibility, laboratory crossmatching, "
    "and transfusion safety must be confirmed by qualified healthcare professionals."
)

def normalize_blood_group(blood_group: str, rh_factor: str = "") -> str:
    """Combines and normalizes blood group and Rh factor e.g. ('O', '+') -> 'O+'"""
    bg = blood_group.strip().upper()
    if rh_factor:
        rh = rh_factor.strip()
        if rh not in ["+", "-"]:
            rh = "+" if "POS" in rh.upper() else "-"
        if not bg.endswith("+") and not bg.endswith("-"):
            bg = f"{bg}{rh}"
    return bg

def is_theoretically_compatible(donor_blood_type: str, recipient_blood_type: str) -> bool:
    """
    Checks if a donor's blood type is theoretically compatible with recipient's blood requirement.
    Uses RBC_COMPATIBILITY_MATRIX.
    """
    d_type = donor_blood_type.strip().upper()
    r_type = recipient_blood_type.strip().upper()
    
    compatible_donors = RBC_COMPATIBILITY_MATRIX.get(r_type, [])
    return d_type in compatible_donors

def get_exact_match(donor_blood_type: str, recipient_blood_type: str) -> bool:
    """Checks for identical blood group match (e.g. O+ to O+)"""
    return donor_blood_type.strip().upper() == recipient_blood_type.strip().upper()
