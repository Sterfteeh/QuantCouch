from fastapi import APIRouter, File, Form, UploadFile

from app.services.factor_lab_service import analyze_factor_lab_csv

router = APIRouter()


@router.post("/factor-lab/analyze")
async def analyze_factor_lab(
    file: UploadFile = File(...),
    factor_name: str = Form("momentum_1d"),
    momentum_window: int = Form(1),
    forward_horizon: int = Form(1),
):
    csv_bytes = await file.read()
    return analyze_factor_lab_csv(
        csv_bytes=csv_bytes,
        factor_name=factor_name,
        momentum_window=momentum_window,
        forward_horizon=forward_horizon,
    )
