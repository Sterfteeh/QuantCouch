from fastapi import APIRouter

from app.schemas import CoachExplainRequest, CoachExplainResponse
from app.services.coach_service import explain_with_coach


router = APIRouter()


@router.post("/coach/explain", response_model=CoachExplainResponse)
def explain(request: CoachExplainRequest) -> CoachExplainResponse:
    return explain_with_coach(request)
