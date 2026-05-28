from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.services.oos_lab_service import analyze_oos_lab_csv


router = APIRouter()


@router.post("/oos-lab/analyze")
async def analyze_oos_lab(
    file: UploadFile = File(...),
    train_ratio: float = Form(0.6),
    momentum_windows: str = Form("1,2,3"),
    group_count: int = Form(3),
    transaction_cost: float = Form(0.001),
    forward_horizon: int = Form(1),
):
    csv_bytes = await file.read()
    if not csv_bytes:
        raise HTTPException(status_code=400, detail="CSV file is empty.")

    try:
        return analyze_oos_lab_csv(
            csv_bytes=csv_bytes,
            train_ratio=train_ratio,
            momentum_windows=momentum_windows,
            group_count=group_count,
            transaction_cost=transaction_cost,
            forward_horizon=forward_horizon,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
