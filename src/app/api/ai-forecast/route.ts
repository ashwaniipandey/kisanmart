import { NextResponse } from "next/server";

interface ForecastRequestBody {
  cropName: string;
  mandiName: string;
  daysAhead: number;
}

export interface ForecastResponsePayload {
  source: "python-ai" | "fallback";
  crop: string;
  mandi: string;
  current_price: number;
  predicted_price: number;
  days_ahead: number;
  trend: "UPWARD" | "DOWNWARD" | "STABLE";
  expected_change_pct: number;
  confidence_score: number;
  recommendation: "HOLD" | "SELL_NOW";
  advisory: string;
}

const BASE_PRICES: Record<string, number> = {
  wheat: 2420,
  paddy: 2180,
  mustard: 5400,
};

const MANDI_ADJUSTMENTS: Record<string, number> = {
  varanasi: 1.0,
  chandauli: 1.025,
  mirzapur: 1.045,
  ghazipur: 1.015,
  khanna: 1.03,
  azadpur: 1.06,
  lasalgaon: 1.075,
  indore: 1.085,
  guntur: 1.07,
};

function computeFallbackForecast(
  cropName: string,
  mandiName: string,
  daysAhead: number
): ForecastResponsePayload {
  const cropKey = cropName.trim().toLowerCase();
  const basePrice = BASE_PRICES[cropKey] ?? 2420;
  const mandiKey = Object.keys(MANDI_ADJUSTMENTS).find((k) =>
    mandiName.toLowerCase().includes(k)
  );
  const currentPrice = Math.round(
    basePrice * (mandiKey ? MANDI_ADJUSTMENTS[mandiKey] : 1.0)
  );

  let changePct = 2.4;
  let confidence = 0.86;
  let advisory = "";

  if (cropKey === "wheat") {
    if (daysAhead <= 7) {
      changePct = 2.4;
      confidence = 0.89;
      advisory =
        "Steady roller-mill demand across Varanasi & Chandauli. Modest +2.4% uptick expected in 7 days. Recommendation: HOLD harvest.";
    } else if (daysAhead <= 15) {
      changePct = 6.8;
      confidence = 0.86;
      advisory =
        "Mandi arrivals declining while flour mill procurement accelerates. Expect 6–7% price surge in next 15 days. Recommendation: HOLD harvest.";
    } else {
      changePct = 8.5;
      confidence = 0.81;
      advisory =
        "Post-harvest supply tightening points to strong 30-day upside (+8.5%). Recommendation: HOLD harvest.";
    }
  } else if (cropKey === "paddy") {
    if (daysAhead <= 7) {
      changePct = -1.2;
      confidence = 0.87;
      advisory =
        "Peak kharif arrivals creating short-term moisture discounts (-1.2%). Recommendation: SELL NOW.";
    } else if (daysAhead <= 15) {
      changePct = 3.5;
      confidence = 0.84;
      advisory =
        "Export millers stepping up Grade-A Basmati procurement (+3.5% in 15 days). Recommendation: HOLD harvest.";
    } else {
      changePct = 5.4;
      confidence = 0.79;
      advisory =
        "Gradual arrival taper expected over 30 days with firm rice-mill demand. Recommendation: HOLD harvest.";
    }
  } else {
    if (daysAhead <= 7) {
      changePct = -0.8;
      confidence = 0.85;
      advisory =
        "Oilseed crushing units adequately stocked this week; rates remain flat-to-soft. Recommendation: SELL NOW.";
    } else if (daysAhead <= 15) {
      changePct = -2.1;
      confidence = 0.83;
      advisory =
        "Higher regional oilseed arrivals expected over the next 2 weeks. Lock current rates to protect margin. Recommendation: SELL NOW.";
    } else {
      changePct = 4.2;
      confidence = 0.78;
      advisory =
        "Festival edible-oil demand builds over 30 days, lifting mustard bids by ~4.2%. Recommendation: HOLD harvest.";
    }
  }

  const trend: "UPWARD" | "DOWNWARD" | "STABLE" =
    changePct >= 1.5 ? "UPWARD" : changePct <= -0.5 ? "DOWNWARD" : "STABLE";
  const recommendation: "HOLD" | "SELL_NOW" =
    changePct >= 1.5 ? "HOLD" : "SELL_NOW";
  const predictedPrice = Math.round(currentPrice * (1 + changePct / 100));

  return {
    source: "fallback",
    crop: cropName.trim(),
    mandi: mandiName.trim(),
    current_price: currentPrice,
    predicted_price: predictedPrice,
    days_ahead: daysAhead,
    trend,
    expected_change_pct: changePct,
    confidence_score: confidence,
    recommendation,
    advisory,
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<ForecastRequestBody>;
    const cropName =
      typeof body.cropName === "string" && body.cropName.trim()
        ? body.cropName.trim()
        : "Wheat";
    const mandiName =
      typeof body.mandiName === "string" && body.mandiName.trim()
        ? body.mandiName.trim()
        : "Varanasi (Chandanpur Mandi)";
    const daysAheadRaw = Number(body.daysAhead);
    const daysAhead =
      Number.isFinite(daysAheadRaw) && daysAheadRaw >= 1 && daysAheadRaw <= 90
        ? Math.round(daysAheadRaw)
        : 15;

    const rawBaseUrl =
      process.env.ML_ENGINE_URL ||
      process.env.AI_SERVICE_URL ||
      "http://127.0.0.1:8000";
    const normalizedBase = rawBaseUrl.replace(/\/+$/, "");
    const aiServiceUrl = normalizedBase.endsWith("/predict-price")
      ? normalizedBase
      : `${normalizedBase}/predict-price`;

    try {
      const response = await fetch(aiServiceUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crop_name: cropName,
          mandi_name: mandiName,
          days_ahead: daysAhead,
        }),
        signal: AbortSignal.timeout(2500),
      });

      if (response.ok) {
        const data = (await response.json()) as Record<string, unknown>;
        const fallback = computeFallbackForecast(cropName, mandiName, daysAhead);

        const rawCurrent = Number(data.current_price ?? data.currentPrice);
        const rawPredicted = Number(data.predicted_price ?? data.predictedPrice);
        const rawChangePct = Number(
          data.expected_change_pct ?? data.expectedChangePct
        );
        const rawConfidence = Number(
          data.confidence_score ?? data.confidenceScore
        );

        const currentPrice =
          Number.isFinite(rawCurrent) && rawCurrent > 0
            ? rawCurrent
            : fallback.current_price;
        const predictedPrice =
          Number.isFinite(rawPredicted) && rawPredicted > 0
            ? rawPredicted
            : fallback.predicted_price;

        return NextResponse.json({
          source: "python-ai",
          crop:
            typeof data.crop === "string" && data.crop.trim()
              ? data.crop
              : fallback.crop,
          mandi:
            typeof data.mandi === "string" && data.mandi.trim()
              ? data.mandi
              : fallback.mandi,
          current_price: currentPrice,
          predicted_price: predictedPrice,
          days_ahead: Number.isFinite(Number(data.days_ahead ?? data.daysAhead))
            ? Number(data.days_ahead ?? data.daysAhead)
            : daysAhead,
          trend:
            data.trend === "UPWARD" ||
            data.trend === "DOWNWARD" ||
            data.trend === "STABLE"
              ? data.trend
              : fallback.trend,
          expected_change_pct: Number.isFinite(rawChangePct)
            ? rawChangePct
            : fallback.expected_change_pct,
          confidence_score:
            Number.isFinite(rawConfidence) && rawConfidence > 0
              ? rawConfidence
              : fallback.confidence_score,
          recommendation:
            data.recommendation === "HOLD" || data.recommendation === "SELL_NOW"
              ? data.recommendation
              : fallback.recommendation,
          advisory:
            typeof data.advisory === "string" && data.advisory.trim()
              ? data.advisory
              : fallback.advisory,
        } satisfies ForecastResponsePayload);
      }
    } catch {
      // Python FastAPI service offline or unreachable; use resilient fallback
    }

    const fallback = computeFallbackForecast(cropName, mandiName, daysAhead);
    return NextResponse.json(fallback);
  } catch {
    return NextResponse.json(
      { error: "Invalid forecast request payload." },
      { status: 400 }
    );
  }
}
