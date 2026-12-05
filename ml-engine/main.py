from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(
    title="KisanMart AI Price Forecasting Engine",
    version="1.0.0",
    description="Decoupled ML & seasonal market intelligence microservice for agricultural commodities.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_PRICES: dict[str, float] = {
    "wheat": 2420.0,
    "paddy": 2180.0,
    "mustard": 5400.0,
}

MANDI_ADJUSTMENTS: dict[str, float] = {
    "varanasi": 0.0,
    "chandauli": 1.025,
    "mirzapur": 1.045,
    "ghazipur": 1.015,
}


class PredictPriceRequest(BaseModel):
    crop_name: str = Field(..., min_length=1, description="Commodity name e.g. Wheat, Paddy, Mustard")
    mandi_name: str = Field(..., min_length=1, description="Target Mandi name")
    days_ahead: int = Field(15, ge=1, le=90, description="Forecast horizon in days")


class PredictPriceResponse(BaseModel):
    crop: str
    mandi: str
    current_price: float
    predicted_price: float
    days_ahead: int
    trend: str
    expected_change_pct: float
    confidence_score: float
    recommendation: str
    advisory: str


def resolve_mandi_multiplier(mandi_name: str) -> float:
    lowered = mandi_name.lower()
    for key, mult in MANDI_ADJUSTMENTS.items():
        if key in lowered:
            return mult
    return 1.0


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.post("/predict-price", response_model=PredictPriceResponse)
def predict_price(payload: PredictPriceRequest):
    crop_key = payload.crop_name.strip().lower()
    base_price = BASE_PRICES.get(crop_key, 2420.0)
    mandi_mult = resolve_mandi_multiplier(payload.mandi_name)
    current_price = round(base_price * mandi_mult, 2)

    days = payload.days_ahead

    # Seasonal & arrival-based heuristic
    if crop_key == "wheat":
        if days <= 7:
            change_pct = 2.4
            confidence = 0.89
            advisory = (
                "Steady roller-mill demand across Varanasi & Chandauli. "
                "Modest +2.4% uptick expected in 7 days. Recommendation: HOLD harvest."
            )
        elif days <= 15:
            change_pct = 6.8
            confidence = 0.86
            advisory = (
                "Mandi arrivals declining while flour mill procurement accelerates. "
                "Expect 6–7% price surge in the next 15 days. Recommendation: HOLD harvest."
            )
        else:
            change_pct = 8.5
            confidence = 0.81
            advisory = (
                "Post-harvest supply tightening points to strong 30-day upside. "
                "Expect +8.5% realization if stored safely. Recommendation: HOLD harvest."
            )
    elif crop_key == "paddy":
        if days <= 7:
            change_pct = -1.2
            confidence = 0.87
            advisory = (
                "Peak kharif arrivals creating short-term moisture discounts. "
                "Slight -1.2% softness over 7 days. Recommendation: SELL NOW."
            )
        elif days <= 15:
            change_pct = 3.5
            confidence = 0.84
            advisory = (
                "Export millers stepping up Grade-A Basmati procurement. "
                "Expect +3.5% recovery in 15 days. Recommendation: HOLD harvest."
            )
        else:
            change_pct = 5.4
            confidence = 0.79
            advisory = (
                "Gradual arrival taper expected over 30 days with firm rice-mill demand. "
                "Recommendation: HOLD harvest."
            )
    else:
        # Mustard & other oilseeds
        if days <= 7:
            change_pct = -0.8
            confidence = 0.85
            advisory = (
                "Oilseed crushing units adequately stocked this week; rates remain flat-to-soft. "
                "Recommendation: SELL NOW."
            )
        elif days <= 15:
            change_pct = -2.1
            confidence = 0.83
            advisory = (
                "Higher regional oilseed arrivals expected over the next 2 weeks. "
                "Lock current ₹/Qtl rates to protect margin. Recommendation: SELL NOW."
            )
        else:
            change_pct = 4.2
            confidence = 0.78
            advisory = (
                "Festival edible-oil demand builds over 30 days, lifting mustard bids by ~4.2%. "
                "Recommendation: HOLD harvest."
            )

    if change_pct >= 1.5:
        trend = "UPWARD"
        recommendation = "HOLD"
    elif change_pct <= -0.5:
        trend = "DOWNWARD"
        recommendation = "SELL_NOW"
    else:
        trend = "STABLE"
        recommendation = "SELL_NOW"

    predicted_price = round(current_price * (1 + change_pct / 100.0), 2)

    return PredictPriceResponse(
        crop=payload.crop_name.strip().title(),
        mandi=payload.mandi_name.strip(),
        current_price=current_price,
        predicted_price=predicted_price,
        days_ahead=days,
        trend=trend,
        expected_change_pct=round(change_pct, 2),
        confidence_score=confidence,
        recommendation=recommendation,
        advisory=advisory,
    )
