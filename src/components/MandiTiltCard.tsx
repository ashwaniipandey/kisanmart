"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  MapPin,
  Truck,
  TrendingUp,
  Award,
  AlertTriangle,
  IndianRupee,
  Wheat,
  Loader2,
  SlidersHorizontal,
  Fuel,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  SUPPORTED_DISTRICTS,
  type SupportedDistrict,
} from "@/lib/mandi-data";

type CropOption = "Wheat" | "Paddy" | "Mustard";
type DistrictOption = SupportedDistrict;

interface MandiResult {
  mandiId: string;
  mandiName: string;
  district: string;
  state: string;
  distanceKm: number;
  modalPrice: number;
  grossRevenue: number;
  baseLoadingCharge: number;
  variableTransportCost: number;
  transportCost: number;
  netProfit: number;
  isBest: boolean;
  prediction?: {
    predictedPrice: number;
    trend: "UPWARD" | "DOWNWARD" | "STABLE";
    confidenceScore: number;
    advisoryText: string;
  };
}

interface CalculateResponse {
  source: "database" | "fallback";
  crop: { name: string; hindiName: string };
  quantityQtl: number;
  userDistrict: string;
  summary: {
    bestMandiName: string | null;
    bestNetProfit: number;
    highestGrossMandiName: string | null;
    netGainVsHighestGross: number;
  };
  results: MandiResult[];
}

const CROP_OPTIONS: { id: CropOption; label: string; hindi: string }[] = [
  { id: "Wheat", label: "Wheat", hindi: "गेहूं" },
  { id: "Paddy", label: "Paddy", hindi: "धान" },
  { id: "Mustard", label: "Mustard", hindi: "सरसों" },
];

const DISTRICT_OPTIONS = SUPPORTED_DISTRICTS;

const QUICK_QUANTITIES = [20, 50, 100, 200];

function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN").format(Math.round(amount));
}

export interface MandiTiltCardProps {
  selectedDistrict?: DistrictOption;
  onDistrictChange?: (district: DistrictOption) => void;
}

export default function MandiTiltCard({
  selectedDistrict,
  onDistrictChange,
}: MandiTiltCardProps = {}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { lang, t } = useLanguage();

  const [selectedCrop, setSelectedCrop] = useState<CropOption>("Wheat");
  const [quantityInput, setQuantityInput] = useState<string>("50");
  const [internalDistrict, setInternalDistrict] =
    useState<DistrictOption>("Varanasi");
  const userDistrict = selectedDistrict ?? internalDistrict;
  const setUserDistrict = (dist: DistrictOption) => {
    setInternalDistrict(dist);
    onDistrictChange?.(dist);
  };
  const [dieselPeak, setDieselPeak] = useState<boolean>(false);
  const [data, setData] = useState<CalculateResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const springConfig = { stiffness: 220, damping: 24, mass: 0.6 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothY, [0, 1], [6, -6]);
  const rotateY = useTransform(smoothX, [0, 1], [-6, 6]);

  const spotlightX = useTransform(smoothX, [0, 1], ["0%", "100%"]);
  const spotlightY = useTransform(smoothY, [0, 1], ["0%", "100%"]);
  const spotlightBackground = useMotionTemplate`radial-gradient(480px circle at ${spotlightX} ${spotlightY}, rgba(16, 185, 129, 0.16), transparent 70%)`;

  useEffect(() => {
    const parsedQty = Number(quantityInput);
    if (!Number.isFinite(parsedQty) || parsedQty <= 0) {
      setError("Enter a valid quantity (1 – 10,000 Qtl)");
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/calculate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            cropName: selectedCrop,
            quantityQtl: parsedQty,
            userDistrict,
            dieselMultiplier: dieselPeak ? 1.2 : 1.0,
          }),
          signal: controller.signal,
        });

        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Failed to calculate mandi profit.");
          return;
        }
        setData(json as CalculateResponse);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Unable to reach calculation engine.");
        }
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [selectedCrop, quantityInput, userDistrict, dieselPeak]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const results = data?.results ?? [];
  const bestMandi = results[0];
  const highestGrossMandi =
    results.length > 0
      ? [...results].sort((a, b) => b.grossRevenue - a.grossRevenue)[0]
      : null;

  return (
    <div id="live-mandis" className="relative mx-auto w-full max-w-xl lg:ml-auto [perspective:1200px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-br from-emerald-500/20 via-teal-500/10 to-cyan-500/10 blur-2xl"
      />

      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-3xl border border-emerald-500/25 bg-slate-950/85 p-5 backdrop-blur-2xl shadow-[0_24px_80px_rgba(0,0,0,0.75),0_0_40px_rgba(16,185,129,0.12)] sm:p-6"
      >
        <motion.div
          aria-hidden="true"
          style={{ background: spotlightBackground }}
          className="pointer-events-none absolute inset-0 z-0"
        />

        <div className="relative z-10 flex flex-col gap-4 [transform:translateZ(20px)]">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3.5">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  {t.calc.title}
                </p>
                <p className="text-[11px] text-slate-400">
                  {t.calc.subtitle}
                </p>
              </div>
            </div>

            {loading ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                <Loader2 className="h-3 w-3 animate-spin" />
                {t.calc.calculating}
              </span>
            ) : (
              <span className="rounded-full border border-slate-700/80 bg-slate-900/80 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-teal-300">
                {data?.source === "database" ? t.calc.dbLive : t.calc.seedEngine}
              </span>
            )}
          </div>

          {/* Interactive Controls: Crop, Quantity & District */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-3 sm:grid-cols-12">
            {/* Crop Pills + Diesel Multiplier Toggle */}
            <div className="sm:col-span-12 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {CROP_OPTIONS.map((crop) => {
                  const active = selectedCrop === crop.id;
                  return (
                    <button
                      key={crop.id}
                      type="button"
                      onClick={() => setSelectedCrop(crop.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                        active
                          ? "border border-emerald-400/50 bg-emerald-500/20 text-emerald-300 shadow-[0_0_14px_rgba(16,185,129,0.25)]"
                          : "border border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                      }`}
                    >
                      <Wheat className="h-3.5 w-3.5" />
                      {lang === "hi" ? crop.hindi : crop.label}
                      <span className="text-[10px] opacity-75">
                        ({lang === "hi" ? crop.label : crop.hindi})
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setDieselPeak((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition-all ${
                  dieselPeak
                    ? "border-amber-400/50 bg-amber-500/20 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.2)]"
                    : "border-slate-800 bg-slate-950/70 text-slate-400 hover:text-slate-200"
                }`}
              >
                <Fuel className="h-3.5 w-3.5" />
                {dieselPeak
                  ? lang === "hi"
                    ? "डीजल: 1.2x (तेज़ी)"
                    : "Diesel: 1.2x Peak"
                  : lang === "hi"
                    ? "डीजल: 1.0x (सामान्य)"
                    : "Diesel: 1.0x Std"}
              </button>
            </div>

            {/* Quantity Input */}
            <div className="sm:col-span-7 flex flex-col gap-1.5">
              <label
                htmlFor="quantity-qtl"
                className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400"
              >
                <SlidersHorizontal className="h-3 w-3 text-emerald-400" />
                {t.calc.qtyLabel}
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="quantity-qtl"
                  type="number"
                  min={1}
                  max={10000}
                  value={quantityInput}
                  onChange={(e) => setQuantityInput(e.target.value)}
                  className="w-24 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 font-mono text-sm font-semibold text-white outline-none transition-colors focus:border-emerald-400"
                />
                <div className="flex flex-wrap gap-1">
                  {QUICK_QUANTITIES.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setQuantityInput(String(q))}
                      className={`rounded-lg px-2 py-1 font-mono text-[11px] transition-colors ${
                        Number(quantityInput) === q
                          ? "bg-teal-500/25 text-teal-300 border border-teal-500/40"
                          : "bg-slate-950/80 text-slate-400 border border-slate-800 hover:text-slate-200"
                      }`}
                    >
                      {q}Q
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Origin District */}
            <div className="sm:col-span-5 flex flex-col gap-1.5">
              <label
                htmlFor="origin-district"
                className="text-[11px] font-medium text-slate-400"
              >
                {t.calc.districtLabel}
              </label>
              <select
                id="origin-district"
                value={userDistrict}
                onChange={(e) => setUserDistrict(e.target.value as DistrictOption)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-white outline-none transition-colors focus:border-emerald-400"
              >
                {DISTRICT_OPTIONS.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 px-3.5 py-2 text-xs text-rose-200">
              {error}
            </div>
          )}

          {/* Mandi Results List */}
          <div className="flex max-h-[340px] flex-col gap-2.5 overflow-y-auto pr-1">
            {results.map((mandi, index) => (
              <div
                key={mandi.mandiId}
                className={`relative rounded-2xl border p-3.5 transition-all duration-300 ${
                  mandi.isBest
                    ? "border-emerald-400/50 bg-gradient-to-r from-emerald-950/75 via-slate-900/90 to-teal-950/50 shadow-[0_0_24px_rgba(16,185,129,0.16)]"
                    : "border-slate-800/90 bg-slate-900/55 hover:border-slate-700"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-xl border ${
                        mandi.isBest
                          ? "border-emerald-400/40 bg-emerald-500/20 text-emerald-300"
                          : "border-slate-800 bg-slate-950/80 text-slate-400"
                      }`}
                    >
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h3 className="text-sm font-semibold text-white">
                          {mandi.mandiName}
                        </h3>
                        {mandi.isBest ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
                            <Award className="h-3 w-3" />
                            {t.calc.bestNetBadge}
                          </span>
                        ) : (
                          <span className="rounded-full border border-slate-700/80 bg-slate-800/70 px-2 py-0.5 text-[10px] font-medium text-slate-400">
                            {t.calc.rankPrefix}{index + 1}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {mandi.distanceKm} {t.calc.kmAway} • {t.calc.modalLabel} ₹{formatINR(mandi.modalPrice)}/Qtl
                      </p>
                    </div>
                  </div>

                  {/* Net In-Hand Profit */}
                  <div className="text-right">
                    <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                      {t.calc.netInHand}
                    </p>
                    <p
                      className={`flex items-center justify-end font-mono text-base font-bold sm:text-lg ${
                        mandi.isBest ? "text-emerald-400" : "text-slate-200"
                      }`}
                    >
                      <IndianRupee className="h-4 w-4" />
                      {formatINR(mandi.netProfit)}
                    </p>
                  </div>
                </div>

                {/* Breakdown Bar */}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/70 pt-2 text-[11px]">
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <TrendingUp className="h-3.5 w-3.5 text-teal-400" />
                    <span>{t.calc.grossLabel}: ₹{formatINR(mandi.grossRevenue)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-medium text-rose-400/90">
                    <Truck className="h-3.5 w-3.5" />
                    <span>
                      {t.calc.freightLabel}: -₹{formatINR(mandi.transportCost)} (₹
                      {mandi.baseLoadingCharge} + ₹{formatINR(mandi.variableTransportCost)})
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Dynamic Pocket Profit Reveal Footer */}
          {bestMandi && highestGrossMandi && (
            <div
              id="profit-engine"
              className="flex items-start gap-2.5 rounded-2xl border border-teal-500/25 bg-teal-950/30 p-3 text-xs text-teal-100/90"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <p className="leading-relaxed">
                <span className="font-semibold text-emerald-300">
                  {t.calc.insightTitle}{" "}
                </span>
                {bestMandi.mandiName !== highestGrossMandi.mandiName ? (
                  <>
                    {highestGrossMandi.mandiName} shows the highest gross revenue (₹
                    {formatINR(highestGrossMandi.grossRevenue)}), but{" "}
                    {highestGrossMandi.distanceKm} km freight deducts ₹
                    {formatINR(highestGrossMandi.transportCost)}.{" "}
                    <span className="font-semibold text-white">
                      {bestMandi.mandiName}
                    </span>{" "}
                    nets{" "}
                    <span className="font-semibold text-emerald-300">
                      ₹{formatINR(bestMandi.netProfit - highestGrossMandi.netProfit)}{" "}
                      more
                    </span>{" "}
                    in your pocket!
                  </>
                ) : (
                  <>
                    <span className="font-semibold text-white">
                      {bestMandi.mandiName}
                    </span>{" "}
                    leads both gross & net realization at{" "}
                    <span className="font-semibold text-emerald-300">
                      ₹{formatINR(bestMandi.netProfit)}
                    </span>{" "}
                    after deducting ₹{formatINR(bestMandi.transportCost)} transport.
                  </>
                )}
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
