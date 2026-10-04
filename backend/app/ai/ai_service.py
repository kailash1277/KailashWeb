from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional
from app.ai.matching_service import RuleBasedMatchingService

class BaseAIService(ABC):
    """Abstract interface for AI and Coordination Services in OORUM BLOOD."""

    @abstractmethod
    def match_donors(
        self,
        request: Any,
        donors: List[Any],
        responses: Optional[List[Any]] = None
    ) -> List[Dict[str, Any]]:
        pass

    @abstractmethod
    def generate_explanation(self, match_result: Dict[str, Any]) -> str:
        pass

class RuleBasedAIService(BaseAIService):
    """Production-ready deterministic implementation of AI coordination."""

    def __init__(self):
        self.matcher = RuleBasedMatchingService()

    def match_donors(
        self,
        request: Any,
        donors: List[Any],
        responses: Optional[List[Any]] = None
    ) -> List[Dict[str, Any]]:
        return self.matcher.rank_matches_for_request(request, donors, responses)

    def generate_explanation(self, match_result: Dict[str, Any]) -> str:
        factors = match_result.get("match_factors", [])
        score = match_result.get("coordination_score", 0)
        summary = f"Coordination Score: {score}/100 based on: " + "; ".join(factors) + "."
        return summary

class AIServiceFactory:
    """Factory to decouple provider implementation from application logic."""
    _instance: Optional[BaseAIService] = None

    @classmethod
    def get_service(cls) -> BaseAIService:
        if cls._instance is None:
            # Deterministic rule-based service runs without external API keys
            cls._instance = RuleBasedAIService()
        return cls._instance
