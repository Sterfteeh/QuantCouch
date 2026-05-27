from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.services.backtest_lab_service import analyze_backtest_lab_csv


router = APIRouter()


@router.post("/backtest-lab/analyze")
async def analyze_backtest_lab(
    file: UploadFile = File(...),
    factor_name: str = Form("momentum_1d"),
    momentum_window: int = Form(1),
    forward_horizon: int = Form(1),
    group_count: int = Form(3),
    transaction_cost: float = Form(0.001),
):
    csv_bytes = await file.read()
    if not csv_bytes:
        raise HTTPException(status_code=400, detail="CSV file is empty.")

    try:
        return analyze_backtest_lab_csv(
            csv_bytes=csv_bytes,
            factor_name=factor_name,
            momentum_window=momentum_window,
            forward_horizon=forward_horizon,
            group_count=group_count,
            transaction_cost=transaction_cost,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
