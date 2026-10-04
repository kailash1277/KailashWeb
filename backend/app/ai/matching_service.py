from datetime import datetime, date
from typing import List, Dict, Any, Optional
from app.ai.blood_compatibility import (
    normalize_blood_group,
    is_theoretically_compatible,
    get_exact_match,
    MINIMUM_DONATION_INTERVAL_DAYS,
    CLINICAL_DISCLAIMER
)

class RuleBasedMatchingService:
    """
    Deterministic AI-assisted coordination engine.
    Calculates a COORDINATION MATCH SCORE (0-100) based on multi-factor heuristics.
    Never guarantees medical compatibility.
    """

    def __init__(self):
        self.engine_version = "1.0-deterministic"

    def calculate_match(
        self,
        request: Any,
        donor: Any,
        donor_responses_history: Optional[List[Any]] = None
    ) -> Optional[Dict[str, Any]]:
        """
        Evaluates a single donor against a blood request.
        Returns match dict if compatible and available, otherwise None.
        """
        # Step 1: Donor Availability check
        if not donor.is_available:
            return None

        # Step 2: Blood Type Compatibility check
        req_blood = normalize_blood_group(request.blood_group, request.rh_factor)
        donor_blood = normalize_blood_group(donor.blood_group, donor.rh_factor)

        if not is_theoretically_compatible(donor_blood, req_blood):
            return None

        # Base score components
        score = 0
        match_factors = []

        # Factor 1: Blood Group Specificity (Up to 35 points)
        if get_exact_match(donor_blood, req_blood):
            score += 35
            match_factors.append(f"Exact blood group match ({donor_blood})")
        else:
            score += 25
            match_factors.append(f"Theoretically compatible blood group ({donor_blood} for {req_blood})")

        # Factor 2: Active Availability Status (20 points)
        score += 20
        match_factors.append("Donor actively marked as AVAILABLE")

        # Factor 3: Service Area / Proximity (Up to 25 points)
        req_city = (request.city or "").strip().lower()
        donor_city = (donor.city or "").strip().lower()
        req_area = (request.area or "").strip().lower()
        donor_area = (donor.area or "").strip().lower()

        if req_city and donor_city and req_city == donor_city:
            if req_area and donor_area and req_area == donor_area:
                score += 25
                match_factors.append(f"Immediate service area match ({donor.area}, {donor.city})")
            else:
                score += 18
                match_factors.append(f"Same city zone ({donor.city})")
        else:
            score += 5
            match_factors.append(f"Adjacent regional area ({donor.city})")

        # Factor 4: Donation Timing Information (Up to 15 points)
        if donor.last_donation_date:
            try:
                # Try parsing date formats
                for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%m/%d/%Y"):
                    try:
                        last_date = datetime.strptime(donor.last_donation_date.strip(), fmt).date()
                        break
                    except ValueError:
                        last_date = None

                if last_date:
                    days_since = (date.today() - last_date).days
                    if days_since >= MINIMUM_DONATION_INTERVAL_DAYS:
                        score += 15
                        match_factors.append(f"Donation interval satisfied ({days_since} days since last donation)")
                    else:
                        # Below minimum recommended interval, reduce score
                        score -= 20
                        match_factors.append(f"Recent donation reported ({days_since} days ago; verification recommended)")
                else:
                    score += 10
                    match_factors.append("Donation timing information reported")
            except Exception:
                score += 8
                match_factors.append("Donation history on record")
        else:
            # First-time or unrecorded donor
            score += 10
            match_factors.append("First-time registered community donor")

        # Factor 5: Request Urgency Weighting (Up to 5 points bonus)
        urgency = (request.urgency or "").upper()
        if urgency == "CRITICAL":
            score += 5
            match_factors.append("Prioritized for CRITICAL emergency blood request")
        elif urgency == "HIGH":
            score += 3
            match_factors.append("Prioritized for HIGH urgency blood request")

        # Factor 6: Response History / Reliability
        if donor_responses_history:
            interested_count = sum(1 for r in donor_responses_history if r.status == "INTERESTED")
            if interested_count > 0:
                score += 5
                match_factors.append("Proven community responsiveness record")

        # Cap score between 10 and 99 (never 100% to reflect coordination nature, not clinical guarantee)
        final_score = max(15, min(score, 98))

        return {
            "donor_id": donor.id,
            "donor_code": f"DONOR-{donor.id:04d}",
            "full_name": donor.full_name,
            "blood_group": donor_blood,
            "city": donor.city,
            "area": donor.area,
            "is_available": donor.is_available,
            "last_donation_date": donor.last_donation_date,
            "coordination_score": final_score,
            "match_factors": match_factors,
            "engine_version": self.engine_version,
            "disclaimer": CLINICAL_DISCLAIMER
        }

    def rank_matches_for_request(
        self,
        request: Any,
        donors: List[Any],
        all_responses: Optional[List[Any]] = None
    ) -> List[Dict[str, Any]]:
        """
        Ranks all candidate donors for a given blood request by coordination score.
        """
        matches = []
        for donor in donors:
            donor_resp = [r for r in all_responses if r.donor_id == donor.id] if all_responses else []
            match_result = self.calculate_match(request, donor, donor_resp)
            if match_result:
                matches.append(match_result)

        # Sort descending by coordination score
        matches.sort(key=lambda x: x["coordination_score"], reverse=True)
        return matches
