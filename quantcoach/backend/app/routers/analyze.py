from fastapi import APIRouter

from app.schemas import AnalyzeRequest, AnalyzeResponse
from app.services.analyzer import analyze_problem


router = APIRouter()


@router.post("/analyze", response_model=AnalyzeResponse)
def analyze_quant_problem(payload: AnalyzeRequest) -> AnalyzeResponse:
    return analyze_problem(payload)
