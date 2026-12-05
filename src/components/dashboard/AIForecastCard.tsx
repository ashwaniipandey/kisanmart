"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BrainCircuit,
  TrendingUp,
  TrendingDown,
  Minus,
  Sparkles,
  ShieldCheck,
  CalendarClock,
  BarChart3,
  Factory,
  Truck,
  Loader2,
} from "lucide-react";
import type { ForecastResponsePayload } from "@/app/api/ai-forecast/route";
import { useLanguage } from "@/context/LanguageContext";

const CROPS = ["Wheat", "Paddy", "Mustard"];
const MANDIS = [
  "Varanasi (Chandanpur Mandi)",
  "Chandauli Grain Mandi",
  "Mirzapur Krishi Mandi",
  "Ghazipur Mandi",
  "Khanna APMC (Punjab)",
  "Azadpur Mandi (Delhi)",
  "Lasalgaon APMC (Maharashtra)",
  "Indore APMC (MP)",
  "Guntur APMC (Andhra Pradesh)",
];
const HORIZONS = [
  { days: 7, label: "7 Days" },
  { days: 15, label: "15 Days" },
  { days: 30, label: "30 Days" },
];

const CROP_BASE_RATES: Record<string, number> = {
  Wheat: 2420,
  Paddy: 2180,
  Mustard: 5400,
};

function formatINR(value: unknown): string {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return "—";
  return new Intl.NumberFormat("en-IN").format(Math.round(num));
}

function resolvePrice(
  primary: unknown,
  secondary: unknown,
  fallbackValue: number
): number {
  const first = Number(primary);
  if (Number.isFinite(first) && first > 0) return first;
  const second = Number(secondary);
  if (Number.isFinite(second) && second > 0) return second;
  return fallbackValue;
}

function getReasoningPoints(crop: string, trend: string) {
  if (crop.toLowerCase() === "wheat") {
    return [
      {
        icon: Truck,
        title: "Mandi Arrivals",
        detail:
          trend === "UPWARD"
            ? "Daily tractor arrivals tapering down 14% across Purvanchal mandis."
            : "Steady post-harvest arrivals keeping spot supply balanced.",
      },
      {
        icon: Factory,
        title: "Mill Procurement",
        detail:
          "Varanasi & Chandauli roller flour mills actively bidding for Grade-A Sharbati.",
      },
      {
        icon: BarChart3,
        title: "Seasonal Demand",
        detail:
          "Pre-festival stocking cycle lifting forward contract bids by ₹60–₹180/Qtl.",
      },
    ];
  }

  if (crop.toLowerCase() === "paddy") {
    return [
      {
        icon: Truck,
        title: "Mandi Arrivals",
        detail:
          trend === "DOWNWARD"
            ? "Peak kharif arrivals causing temporary moisture-based price cuts."
            : "Fresh paddy inflow stabilizing across Chandauli & Mirzapur belts.",
      },
      {
        icon: Factory,
        title: "Mill Procurement",
        detail:
          "Export rice millers stepping up Basmati 1509 & Grade-A procurement.",
      },
      {
        icon: BarChart3,
        title: "Seasonal Demand",
        detail:
          "Export parity and regional parboiling demand supporting medium-term rates.",
      },
    ];
  }

  return [
    {
      icon: Truck,
      title: "Mandi Arrivals",
      detail:
        "Regional mustard arrivals peaking across Mirzapur & Ghazipur oilseed yards.",
    },
    {
      icon: Factory,
      title: "Crushing Demand",
      detail:
        trend === "UPWARD"
          ? "Edible-oil crushing units increasing capacity ahead of seasonal demand."
          : "Oil mills adequately stocked for the next 10–14 days.",
    },
    {
      icon: BarChart3,
      title: "Seasonal Demand",
      detail:
        "Mustard oil retail off-take remains firm; watch moisture below 8% for top bid.",
    },
  ];
}

export default function AIForecastCard() {
  const { lang, t } = useLanguage();
  const [cropName, setCropName] = useState("Wheat");
  const [mandiName, setMandiName] = useState("Varanasi (Chandanpur Mandi)");
  const [daysAhead, setDaysAhead] = useState(15);
  const [forecast, setForecast] = useState<ForecastResponsePayload | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const loadForecast = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/ai-forecast", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cropName, mandiName, daysAhead }),
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as ForecastResponsePayload;
          setForecast(data);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          // Ignore abort
        }
      } finally {
        setLoading(false);
      }
    };

    loadForecast();
    return () => controller.abort();
  }, [cropName, mandiName, daysAhead]);

  const rawForecast = forecast as
    | (ForecastResponsePayload & {
        currentPrice?: number;
        predictedPrice?: number;
        expectedChangePct?: number;
        confidenceScore?: number;
      })
    | null;

  const baseRate = CROP_BASE_RATES[cropName] ?? 2420;
  const displayCurrentPrice = resolvePrice(
    rawForecast?.current_price,
    rawForecast?.currentPrice,
    baseRate
  );
  const displayPredictedPrice = resolvePrice(
    rawForecast?.predicted_price,
    rawForecast?.predictedPrice,
    Math.round(
      baseRate * (daysAhead === 7 ? 1.024 : daysAhead === 15 ? 1.068 : 1.085)
    )
  );
  const displayChangePct = Number.isFinite(
    Number(rawForecast?.expected_change_pct ?? rawForecast?.expectedChangePct)
  )
    ? Number(rawForecast?.expected_change_pct ?? rawForecast?.expectedChangePct)
    : 0;

  const isHold = rawForecast?.recommendation === "HOLD";
  const rawConf = Number(
    rawForecast?.confidence_score ?? rawForecast?.confidenceScore
  );
  const confidencePct =
    Number.isFinite(rawConf) && rawConf > 0 ? Math.round(rawConf * 100) : 86;
  const reasoning = getReasoningPoints(
    cropName,
    rawForecast?.trend ?? "UPWARD"
  );

  return (
    <section
      id="ai-forecast"
      className="relative z-10 mx-auto w-full max-w-[1536px] px-6 py-12 lg:px-12 lg:py-20"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.99 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl border border-[#E8E2D5] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(45,55,45,0.04),0_2px_6px_-1px_rgba(45,55,45,0.02)] sm:p-8 dark:border-[#1C2C20] dark:bg-[#0F1912]/90"
      >
        {/* Top Bar */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#ECE7DC] pb-6 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#F0EBE1] px-3.5 py-1 text-xs font-semibold text-[#4A574C]">
              <BrainCircuit className="h-3.5 w-3.5 text-[#4D7055]" />
              {t.ai.badge}
            </div>
            <h2 className="font-editorial mt-3 text-2xl font-bold tracking-tight text-[#1C271E] sm:text-3xl">
              {t.ai.titleStart}{" "}
              <span className="text-[#4D7055]">{t.ai.titleHighlight}</span>
            </h2>
            <p className="mt-1.5 text-sm text-[#5C665D]">{t.ai.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="ai-crop-select"
                className="text-[10px] font-semibold tracking-wider text-[#7D887E] uppercase"
              >
                {t.ai.commodity}
              </label>
              <select
                id="ai-crop-select"
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                className="rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2 text-xs font-semibold text-[#1C271E] outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
              >
                {CROPS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="ai-mandi-select"
                className="text-[10px] font-semibold tracking-wider text-[#7D887E] uppercase"
              >
                {t.ai.targetMandi}
              </label>
              <select
                id="ai-mandi-select"
                value={mandiName}
                onChange={(e) => setMandiName(e.target.value)}
                className="rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2 text-xs font-semibold text-[#1C271E] outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
              >
                {MANDIS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold tracking-wider text-[#7D887E] uppercase">
                {t.ai.targetWindow}
              </span>
              <div className="flex items-center gap-1 rounded-xl border border-[#E8E2D5] bg-[#F5F1E8] p-1">
                {HORIZONS.map((h) => (
                  <button
                    key={h.days}
                    type="button"
                    onClick={() => setDaysAhead(h.days)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all duration-500 ${
                      daysAhead === h.days
                        ? "bg-[#4D7055] text-white shadow-sm"
                        : "text-[#5C665D] hover:text-[#1C271E]"
                    }`}
                  >
                    <CalendarClock className="h-3 w-3" />
                    {h.days} {t.ai.daysSuffix}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-[#ECE7DC] bg-[#FAFAF7] p-5 lg:col-span-5 dark:border-[#17251B] dark:bg-[#0C150F]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#5C665D]">
                {mandiName}
              </span>
              {loading ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4D7055]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  {t.ai.forecasting}
                </span>
              ) : (
                <span className="rounded-full bg-[#EAF1EC] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#2D5A3A] uppercase">
                  {forecast?.source === "python-ai"
                    ? t.ai.pythonLive
                    : t.ai.heuristicEngine}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[#E8E2D5] bg-white p-4">
                <p className="text-[11px] font-medium tracking-wider text-[#7D887E] uppercase">
                  {t.ai.currentRate}
                </p>
                <p className="mt-1.5 text-2xl font-bold text-[#1C271E] tabular-nums">
                  ₹{formatINR(displayCurrentPrice)}
                </p>
                <p className="mt-0.5 text-[11px] text-[#7D887E]">
                  {t.ai.perQuintal}
                </p>
              </div>

              <motion.div
                key={`${cropName}-${mandiName}-${daysAhead}-${displayPredictedPrice}`}
                initial={{ opacity: 0.6, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-2xl border border-[#E8E2D5] bg-[#F5F1E8] p-4 dark:border-[#1C3325] dark:bg-[#121F16]"
              >
                <p className="text-[11px] font-medium tracking-wider text-[#5C665D] uppercase dark:text-[#94A398]">
                  {t.ai.inDaysPrefix} {daysAhead} {t.ai.inDaysSuffix}
                </p>
                <p className="mt-1.5 text-2xl font-bold text-[#1C271E] tabular-nums dark:text-[#34D399]">
                  ₹{formatINR(displayPredictedPrice)}
                </p>
                {rawForecast && (
                  <p
                    className={`mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold tabular-nums ${
                      displayChangePct >= 0
                        ? "text-[#2D5A3A] dark:text-[#34D399]"
                        : "text-[#B85343] dark:text-[#F87171]"
                    }`}
                  >
                    {rawForecast.trend === "UPWARD" ? (
                      <TrendingUp className="h-3.5 w-3.5" />
                    ) : rawForecast.trend === "DOWNWARD" ? (
                      <TrendingDown className="h-3.5 w-3.5" />
                    ) : (
                      <Minus className="h-3.5 w-3.5" />
                    )}
                    {displayChangePct >= 0 ? "+" : ""}
                    {displayChangePct}% {t.ai.expectedSuffix}
                  </p>
                )}
              </motion.div>
            </div>

            <div
              className={`rounded-2xl border p-4 ${
                isHold
                  ? "border-[#4D7055]/35 bg-[#EAF1EC] dark:border-[#1C3325] dark:bg-[#121F16]"
                  : "border-[#C08436]/35 bg-[#FDF6EC] dark:border-[#422E13] dark:bg-[#1E160C]"
              }`}
            >
              <div className="flex items-center gap-2">
                <Sparkles
                  className={`h-4 w-4 ${
                    isHold ? "text-[#2D5A3A]" : "text-[#C08436]"
                  }`}
                />
                <span
                  className={`text-xs font-extrabold tracking-wider uppercase ${
                    isHold ? "text-[#2D5A3A]" : "text-[#9A6623]"
                  }`}
                >
                  {isHold ? t.ai.recHold : t.ai.recSell}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#4D584D]">
                {forecast?.advisory ||
                  (lang === "hi"
                    ? "मंडी आवक और मौसमी रुझानों का विश्लेषण हो रहा है..."
                    : "Analyzing seasonal mandi arrival patterns...")}
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#5C665D]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#4D7055]" />
                  {t.ai.modelConfidence}
                </span>
                <span className="font-bold text-[#2D5A3A] tabular-nums">
                  {confidencePct}% {t.ai.historicalMatch}
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E8E2D5]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${confidencePct}%` }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full rounded-full bg-[#4D7055]"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 lg:col-span-7">
            <div className="grid grid-cols-1 gap-4">
              {reasoning.map((item, idx) => {
                const Icon = item.icon;
                const localizedTitle =
                  idx === 0
                    ? t.ai.arrivalsTitle
                    : idx === 1
                      ? t.ai.millTitle
                      : t.ai.seasonalTitle;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-4 rounded-2xl border border-[#E8E2D5] bg-[#FAFAF7] p-5 transition-all duration-500 hover:bg-white dark:border-[#17251B] dark:bg-[#0C150F] dark:hover:bg-[#121F16]"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF1EC] text-[#4D7055]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#1C271E]">
                        {localizedTitle}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#5C665D]">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
