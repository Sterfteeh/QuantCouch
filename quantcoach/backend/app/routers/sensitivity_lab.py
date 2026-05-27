from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.services.sensitivity_lab_service import analyze_sensitivity_lab_csv


router = APIRouter()


@router.post("/sensitivity-lab/analyze")
async def analyze_sensitivity_lab(
    file: UploadFile = File(...),
    momentum_windows: str = Form("1,2,3"),
    group_counts: str = Form("2,3,5"),
    transaction_costs: str = Form("0,0.001,0.003"),
    forward_horizon: int = Form(1),
):
    csv_bytes = await file.read()
    if not csv_bytes:
        raise HTTPException(status_code=400, detail="CSV file is empty.")

    try:
        return analyze_sensitivity_lab_csv(
            csv_bytes=csv_bytes,
            momentum_windows=momentum_windows,
            group_counts=group_counts,
            transaction_costs=transaction_costs,
            forward_horizon=forward_horizon,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
