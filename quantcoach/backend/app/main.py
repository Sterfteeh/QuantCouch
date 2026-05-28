import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import analyze, backtest_lab, coach, factor_lab, health, oos_lab, sensitivity_lab


def _parse_cors_origins() -> list[str]:
    raw_origins = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000",
    )
    return [origin.strip() for origin in raw_origins.split(",") if origin.strip()]


app = FastAPI(
    title="QuantCoach Backend",
    description="Structured quant interview training API for the QuantCoach MVP.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_parse_cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api", tags=["health"])
app.include_router(analyze.router, prefix="/api", tags=["analyze"])
app.include_router(factor_lab.router, prefix="/api", tags=["factor-lab"])
app.include_router(backtest_lab.router, prefix="/api", tags=["backtest-lab"])
app.include_router(sensitivity_lab.router, prefix="/api", tags=["sensitivity-lab"])
app.include_router(oos_lab.router, prefix="/api", tags=["oos-lab"])
app.include_router(coach.router, prefix="/api", tags=["coach"])
