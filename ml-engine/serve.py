"""FastAPI inference server for KisanMart Mandi Price Forecasting Engine."""

from __future__ import annotations

import math
from contextlib import asynccontextmanager
from datetime import datetime, timedelta
from pathlib import Path
from typing import Any, Literal

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "mandi_forecast_pipeline.joblib"

FEATURE_COLUMNS = [
    "commodity",
    "mandi",
    "day_of_year",
    "month",
    "day_of_week",
    "rolling_mean_7",
    "rolling_mean_14",
    "rolling_std_7",
    "lag_1",
    "lag_7",
    "lag_14",
    "momentum_7_pct",
    "momentum_14_pct",
    "mean_reversion_14_pct",
    "volatility_pct",
]

COMMODITY_ALIASES: dict[str, str] = {
    "wheat": "Wheat (Sharbati)",
    "sharbati": "Wheat (Sharbati)",
    "dara": "Wheat (Dara)",
    "paddy": "Paddy (Grade-A)",
    "rice": "Paddy (Grade-A)",
    "mustard": "Mustard (Black)",
    "maize": "Maize",
    "corn": "Maize",
    "potato": "Potato",
}

MANDI_ALIASES: dict[str, str] = {
    "varanasi": "Varanasi (Chandanpur)",
    "chandanpur": "Varanasi (Chandanpur)",
    "chandauli": "Chandauli",
    "mirzapur": "Mirzapur",
    "ghazipur": "Ghazipur",
    "khanna": "Khanna (Punjab)",
    "lasalgaon": "Lasalgaon (Maharashtra)",
    "azadpur": "Azadpur (Delhi)",
    "delhi": "Azadpur (Delhi)",
}


class PredictRequest(BaseModel):
    commodity: str = Field(..., min_length=1, description="Commodity name, e.g. Wheat or Wheat (Sharbati)")
    mandi: str = Field(..., min_length=1, description="Target Mandi name, e.g. Varanasi")
    current_price: float = Field(..., gt=0, description="Current modal mandi price in ₹/Qtl")
    days_ahead: int = Field(7, ge=1, le=90, description="Forecast horizon in days")


class ForecastDay(BaseModel):
    day: int
    predicted_price: int
    lower_bound: int
    upper_bound: int


class PredictResponse(BaseModel):
    commodity: str
    mandi: str
    forecast: list[ForecastDay]
    trend: Literal["BULLISH", "BEARISH", "STABLE"]
    confidence_score: float
    recommendation: str


class LegacyPredictPriceRequest(BaseModel):
    crop_name: str = Field(..., min_length=1)
    mandi_name: str = Field(..., min_length=1)
    days_ahead: int = Field(15, ge=1, le=90)


class LegacyPredictPriceResponse(BaseModel):
    crop: str
    mandi: str
    current_price: float
    predicted_price: float
    days_ahead: int
    trend: Literal["UPWARD", "DOWNWARD", "STABLE"]
    expected_change_pct: float
    confidence_score: float
    recommendation: Literal["HOLD", "SELL_NOW"]
    advisory: str


@asynccontextmanager
async def lifespan(_app: FastAPI):
    if MODEL_PATH.exists():
        get_model_bundle()
    yield


app = FastAPI(
    title="KisanMart Mandi Price Forecasting Engine",
    version="2.0.0",
    description="Scikit-learn time-series ML forecasting API for Pan-India agricultural mandis.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_MODEL_BUNDLE: dict[str, Any] | None = None


def get_model_bundle() -> dict[str, Any]:
    global _MODEL_BUNDLE
    if _MODEL_BUNDLE is None:
        if not MODEL_PATH.exists():
            raise HTTPException(
                status_code=503,
                detail=(
                    f"Trained model artifact not found at {MODEL_PATH}. "
                    "Run `python ml-engine/generate_data.py` and `python ml-engine/train.py` first."
                ),
            )
        _MODEL_BUNDLE = joblib.load(MODEL_PATH)
    return _MODEL_BUNDLE


def resolve_canonical_name(raw_value: str, known_values: list[str], aliases: dict[str, str]) -> str:
    cleaned = raw_value.strip()
    lowered = cleaned.lower()

    for val in known_values:
        if val.lower() == lowered:
            return val

    for alias, target in aliases.items():
        if alias in lowered and target in known_values:
            return target

    for val in known_values:
        if lowered in val.lower() or val.lower().split(" ")[0] in lowered:
            return val

    return known_values[0] if known_values else cleaned


def run_recursive_forecast(
    bundle: dict[str, Any],
    canonical_commodity: str,
    canonical_mandi: str,
    current_price: float,
    days_ahead: int,
) -> tuple[list[ForecastDay], float, str, float, str]:
    pipeline = bundle["pipeline"]
    series_history: dict[tuple[str, str], dict[str, Any]] = bundle["series_history"]
    global_residual_std = float(bundle.get("global_residual_std", 22.0))

    meta = series_history.get((canonical_commodity, canonical_mandi))
    if meta is None:
        # Fallback to first series of matching commodity
        for (c_key, _), candidate in series_history.items():
            if c_key == canonical_commodity:
                meta = candidate
                break

    if meta is not None:
        raw_history = [float(p) for p in meta["recent_prices"]]
        raw_latest = float(meta["latest_price"])
        residual_std = float(meta.get("residual_std", global_residual_std))
    else:
        raw_history = [float(current_price)] * 21
        raw_latest = float(current_price)
        residual_std = global_residual_std

    # Anchor recent trajectory to caller's current spot price smoothly
    price_scale = current_price / raw_latest if raw_latest > 0 else 1.0
    price_buffer = [p * price_scale for p in raw_history]

    residual_std_scaled = max(
        residual_std * (current_price / max(raw_latest, 1.0)),
        current_price * 0.008,
    )
    start_date = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)
    prediction_mode = bundle.get("prediction_mode", "price")
    feature_cols = bundle.get("feature_columns", FEATURE_COLUMNS)

    forecast_days: list[ForecastDay] = []

    for step in range(1, days_ahead + 1):
        target_date = start_date + timedelta(days=step)
        lag_1 = price_buffer[-1]
        lag_7 = price_buffer[-7]
        lag_14 = price_buffer[-14]
        last_7 = price_buffer[-7:]
        last_14 = price_buffer[-14:]

        mean_7 = float(np.mean(last_7))
        mean_14 = float(np.mean(last_14))
        std_7 = float(np.std(last_7, ddof=1))

        row = pd.DataFrame(
            [
                {
                    "commodity": canonical_commodity,
                    "mandi": canonical_mandi,
                    "day_of_year": target_date.timetuple().tm_yday,
                    "month": target_date.month,
                    "day_of_week": target_date.weekday(),
                    "rolling_mean_7": mean_7,
                    "rolling_mean_14": mean_14,
                    "rolling_std_7": std_7,
                    "lag_1": lag_1,
                    "lag_7": lag_7,
                    "lag_14": lag_14,
                    "momentum_7_pct": (lag_1 - lag_7) / max(lag_7, 1.0),
                    "momentum_14_pct": (lag_1 - lag_14) / max(lag_14, 1.0),
                    "mean_reversion_14_pct": (lag_1 - mean_14) / max(mean_14, 1.0),
                    "volatility_pct": std_7 / max(mean_7, 1.0),
                }
            ],
            columns=feature_cols,
        )

        raw_pred = float(pipeline.predict(row)[0])
        if prediction_mode == "return":
            predicted_val = lag_1 * (1.0 + raw_pred)
        else:
            predicted_val = raw_pred

        price_buffer.append(predicted_val)

        # Expanding confidence band with sqrt(horizon)
        margin = max(12.0, residual_std_scaled * math.sqrt(step) * 1.15)
        pred_int = int(round(predicted_val))
        lower_int = max(100, int(round(predicted_val - margin)))
        upper_int = int(round(predicted_val + margin))

        forecast_days.append(
            ForecastDay(
                day=step,
                predicted_price=pred_int,
                lower_bound=lower_int,
                upper_bound=upper_int,
            )
        )

    final_price = float(forecast_days[-1].predicted_price)
    pct_change = ((final_price - current_price) / current_price) * 100.0

    if pct_change >= 0.6:
        trend: Literal["BULLISH", "BEARISH", "STABLE"] = "BULLISH"
        hold_window = f"{max(3, days_ahead - 2)}-{days_ahead} days" if days_ahead >= 5 else f"{days_ahead} days"
        recommendation = (
            f"Hold stock for {hold_window}. Local demand surge and tightening arrivals expected "
            f"(+{pct_change:.1f}% projected upside)."
        )
    elif pct_change <= -0.6:
        trend = "BEARISH"
        recommendation = (
            f"Sell stock immediately to lock ₹{int(round(current_price))}/Qtl rates. "
            f"Rising mandi arrivals may soften prices by {abs(pct_change):.1f}%."
        )
    else:
        trend = "STABLE"
        recommendation = (
            f"Prices are trading in a narrow band ({pct_change:+.1f}%). "
            "Sell graded lots steadily or wait for regional mill bids."
        )

    metrics = bundle.get("metrics", {})
    base_accuracy = 1.0 - float(metrics.get("mape", 2.0)) / 100.0
    horizon_penalty = 0.004 * max(0, days_ahead - 1)
    confidence = round(max(0.70, min(0.94, base_accuracy - 0.08 - horizon_penalty)), 2)

    return forecast_days, round(pct_change, 2), trend, confidence, recommendation


@app.get("/health")
def health_check() -> dict[str, Any]:
    loaded = MODEL_PATH.exists()
    metrics = get_model_bundle().get("metrics", {}) if loaded else {}
    return {
        "status": "healthy",
        "model_loaded": loaded,
        "metrics": metrics,
    }


@app.post("/predict", response_model=PredictResponse)
def predict(payload: PredictRequest) -> PredictResponse:
    bundle = get_model_bundle()
    known_commodities: list[str] = bundle.get("commodities", [])
    known_mandis: list[str] = bundle.get("mandis", [])

    canonical_commodity = resolve_canonical_name(
        payload.commodity, known_commodities, COMMODITY_ALIASES
    )
    canonical_mandi = resolve_canonical_name(
        payload.mandi, known_mandis, MANDI_ALIASES
    )

    forecast_days, _, trend, confidence, recommendation = run_recursive_forecast(
        bundle=bundle,
        canonical_commodity=canonical_commodity,
        canonical_mandi=canonical_mandi,
        current_price=payload.current_price,
        days_ahead=payload.days_ahead,
    )

    return PredictResponse(
        commodity=payload.commodity.strip(),
        mandi=payload.mandi.strip(),
        forecast=forecast_days,
        trend=trend,
        confidence_score=confidence,
        recommendation=recommendation,
    )


@app.post("/predict-price", response_model=LegacyPredictPriceResponse)
def predict_price_compat(payload: LegacyPredictPriceRequest) -> LegacyPredictPriceResponse:
    """Backward-compatible endpoint for Next.js /api/ai-forecast integration."""
    bundle = get_model_bundle()
    known_commodities: list[str] = bundle.get("commodities", [])
    known_mandis: list[str] = bundle.get("mandis", [])

    canonical_commodity = resolve_canonical_name(
        payload.crop_name, known_commodities, COMMODITY_ALIASES
    )
    canonical_mandi = resolve_canonical_name(
        payload.mandi_name, known_mandis, MANDI_ALIASES
    )

    meta = bundle["series_history"].get((canonical_commodity, canonical_mandi))
    current_price = float(meta["latest_price"]) if meta else 2450.0

    forecast_days, pct_change, ml_trend, confidence, advisory = run_recursive_forecast(
        bundle=bundle,
        canonical_commodity=canonical_commodity,
        canonical_mandi=canonical_mandi,
        current_price=current_price,
        days_ahead=payload.days_ahead,
    )

    legacy_trend: Literal["UPWARD", "DOWNWARD", "STABLE"] = (
        "UPWARD" if ml_trend == "BULLISH" else "DOWNWARD" if ml_trend == "BEARISH" else "STABLE"
    )
    legacy_rec: Literal["HOLD", "SELL_NOW"] = "HOLD" if ml_trend == "BULLISH" else "SELL_NOW"

    return LegacyPredictPriceResponse(
        crop=payload.crop_name.strip().title(),
        mandi=payload.mandi_name.strip(),
        current_price=round(current_price, 2),
        predicted_price=float(forecast_days[-1].predicted_price),
        days_ahead=payload.days_ahead,
        trend=legacy_trend,
        expected_change_pct=pct_change,
        confidence_score=confidence,
        recommendation=legacy_rec,
        advisory=advisory,
    )


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("serve:app", host="0.0.0.0", port=8000, reload=False)
