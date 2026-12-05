"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  Lightbulb,
  Loader2,
  SlidersHorizontal,
  Fuel,
  Search,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  ALL_INDIAN_STATES,
  getCoordinatesForDistrict,
  getDistrictsByState,
} from "@/lib/india-geo-data";
import { geocodeAddress, lookupPincode } from "@/lib/pincode-service";

type CropOption = "Wheat" | "Paddy" | "Mustard";
type DistrictOption = string;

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
}

interface CalculateResponse {
  source: "database" | "fallback";
  crop: { name: string; hindiName: string };
  quantityQtl: number;
  userDistrict: string;
  results: MandiResult[];
}

const CROP_OPTIONS: { id: CropOption; label: string; hindi: string }[] = [
  { id: "Wheat", label: "Wheat", hindi: "गेहूं" },
  { id: "Paddy", label: "Paddy", hindi: "धान" },
  { id: "Mustard", label: "Mustard", hindi: "सरसों" },
];

const QUICK_QUANTITIES = [20, 50, 100, 200];

function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN").format(Math.round(amount));
}

function AnimatedRupeeCounter({ value }: { value: number }) {
  const [displayValue, setDisplayValue] = useState(value);
  const currentRef = useRef(value);

  useEffect(() => {
    const startVal = currentRef.current;
    const targetVal = value;
    if (Math.round(startVal) === Math.round(targetVal)) {
      currentRef.current = targetVal;
      setDisplayValue(targetVal);
      return;
    }

    const duration = 380;
    const startTime = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = startVal + (targetVal - startVal) * eased;
      currentRef.current = next;
      setDisplayValue(next);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        currentRef.current = targetVal;
        setDisplayValue(targetVal);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  return <>₹{formatINR(displayValue)}</>;
}

export interface MandiTiltCardProps {
  selectedDistrict?: string;
  onDistrictChange?: (district: string) => void;
  userCoords?: { lat: number; lng: number } | null;
  onSelectMandi?: (mandiName: string) => void;
}

export default function MandiTiltCard({
  selectedDistrict,
  onDistrictChange,
  userCoords,
  onSelectMandi,
}: MandiTiltCardProps = {}) {
  const { lang, t } = useLanguage();

  const [selectedCrop, setSelectedCrop] = useState<CropOption>("Wheat");
  const [quantityInput, setQuantityInput] = useState<string>("50");
  const [selectedState, setSelectedState] = useState<string>("Uttar Pradesh");
  const [internalDistrict, setInternalDistrict] =
    useState<DistrictOption>("Varanasi");
  const userDistrict = selectedDistrict ?? internalDistrict;
  const setUserDistrict = (dist: DistrictOption) => {
    setInternalDistrict(dist);
    onDistrictChange?.(dist);
  };
  const [pincodeInput, setPincodeInput] = useState<string>("");
  const [pincodeLoading, setPincodeLoading] = useState<boolean>(false);
  const [localCoords, setLocalCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [dieselPeak, setDieselPeak] = useState<boolean>(false);
  const [data, setData] = useState<CalculateResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const effectiveCoords =
    userCoords ?? localCoords ?? getCoordinatesForDistrict(userDistrict);
  const effLat = effectiveCoords?.lat ?? null;
  const effLng = effectiveCoords?.lng ?? null;

  const stateDistricts = getDistrictsByState(selectedState);
  const districtOptions = stateDistricts.includes(userDistrict)
    ? stateDistricts
    : [userDistrict, ...stateDistricts];

  const handleStateChange = async (nextState: string) => {
    setSelectedState(nextState);
    const nextDistricts = getDistrictsByState(nextState);
    const nextDist = nextDistricts[0] || nextState;
    setUserDistrict(nextDist);
    const knownCoords = getCoordinatesForDistrict(nextDist);
    if (knownCoords) {
      setLocalCoords(knownCoords);
    } else {
      const geo = await geocodeAddress(`${nextDist}, ${nextState}`);
      if (geo) setLocalCoords({ lat: geo.lat, lng: geo.lng });
    }
  };

  const handleDistrictSelect = async (nextDist: string) => {
    setUserDistrict(nextDist);
    const knownCoords = getCoordinatesForDistrict(nextDist);
    if (knownCoords) {
      setLocalCoords(knownCoords);
    } else {
      const geo = await geocodeAddress(`${nextDist}, ${selectedState}`);
      if (geo) setLocalCoords({ lat: geo.lat, lng: geo.lng });
    }
  };

  useEffect(() => {
    const cleaned = pincodeInput.replace(/\D/g, "");
    if (cleaned.length !== 6) return;

    let cancelled = false;
    setPincodeLoading(true);
    Promise.all([lookupPincode(cleaned), geocodeAddress(cleaned)])
      .then(([postal, geo]) => {
        if (cancelled) return;
        if (postal) {
          setSelectedState(postal.state);
          setInternalDistrict(postal.district);
          onDistrictChange?.(postal.district);
        }
        if (geo) {
          setLocalCoords({ lat: geo.lat, lng: geo.lng });
        } else if (postal) {
          const fallbackCoords = getCoordinatesForDistrict(postal.district);
          if (fallbackCoords) setLocalCoords(fallbackCoords);
        }
      })
      .finally(() => {
        if (!cancelled) setPincodeLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [pincodeInput, onDistrictChange]);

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
            userCoords:
              effLat !== null && effLng !== null
                ? { lat: effLat, lng: effLng }
                : undefined,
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
  }, [selectedCrop, quantityInput, userDistrict, effLat, effLng, dieselPeak]);

  const results = data?.results ?? [];
  const topMandis = results.slice(0, 3);
  const bestMandi = topMandis[0];
  const highestGrossMandi =
    results.length > 0
      ? [...results].sort((a, b) => b.grossRevenue - a.grossRevenue)[0]
      : null;

  return (
    <motion.div
      id="live-mandis"
      initial={{ opacity: 0, y: 24, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
      className="animate-landing flex w-full flex-col gap-5 rounded-3xl border border-[#E8E2D5] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(45,55,45,0.04),0_2px_6px_-1px_rgba(45,55,45,0.02)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:shadow-[0_12px_30px_-4px_rgba(45,55,45,0.08),0_4px_12px_-2px_rgba(45,55,45,0.04)] sm:p-8"
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ECE7DC] pb-4">
        <div>
          <h2 className="font-editorial text-lg font-bold text-[#1C271E]">
            {t.calc.title}
          </h2>
          <p className="mt-0.5 text-xs text-[#5C665D]">{t.calc.subtitle}</p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF1EC] px-3 py-1 text-xs font-semibold text-[#2D5A3A]">
          {loading ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin" />
              {t.calc.calculating}
            </>
          ) : (
            <>
              <span className="h-2 w-2 rounded-full bg-[#4D7055]" />
              {lang === "hi" ? "रियल-टाइम लाइव" : "Real-Time Live"}
            </>
          )}
        </span>
      </div>

      {/* Commodity Pills + Diesel Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {CROP_OPTIONS.map((crop) => {
            const active = selectedCrop === crop.id;
            return (
              <button
                key={crop.id}
                type="button"
                onClick={() => setSelectedCrop(crop.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-500 active:scale-[0.97] ${
                  active
                    ? "bg-[#4D7055] text-white shadow-sm"
                    : "border border-[#E8E2D5] bg-[#F5F1E8] text-[#5C665D] hover:text-[#1C271E]"
                }`}
              >
                {lang === "hi" ? crop.hindi : crop.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setDieselPeak((prev) => !prev)}
          className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition-all duration-500 ${
            dieselPeak
              ? "border-[#C08436] bg-[#FDF6EC] text-[#9A6623]"
              : "border-[#E8E2D5] bg-[#F5F1E8] text-[#5C665D] hover:text-[#1C271E]"
          }`}
        >
          <Fuel className="h-3.5 w-3.5" />
          {dieselPeak
            ? lang === "hi"
              ? "1.2x डीज़ल"
              : "1.2x Diesel"
            : lang === "hi"
              ? "1.0x मानक"
              : "1.0x Std"}
        </button>
      </div>

      {/* Quantity Stepper Chips + Pan-India State/District/Pincode */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#ECE7DC] bg-[#FAFAF7] p-3.5">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="quantity-qtl"
            className="flex items-center gap-1.5 text-[11px] font-medium text-[#5C665D]"
          >
            <SlidersHorizontal className="h-3 w-3 text-[#4D7055]" />
            {t.calc.qtyLabel}
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              id="quantity-qtl"
              type="number"
              min={1}
              max={10000}
              value={quantityInput}
              onChange={(e) => setQuantityInput(e.target.value)}
              className="w-20 rounded-xl border border-[#E8E2D5] bg-white px-2.5 py-1.5 text-sm font-semibold text-[#1C271E] tabular-nums outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
            />
            {QUICK_QUANTITIES.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setQuantityInput(String(q))}
                className={`rounded-xl px-2.5 py-1.5 text-[11px] font-semibold tabular-nums transition-all duration-500 ${
                  Number(quantityInput) === q
                    ? "bg-[#4D7055] text-white"
                    : "border border-[#E8E2D5] bg-[#F5F1E8] text-[#5C665D] hover:text-[#1C271E]"
                }`}
              >
                {q} {lang === "hi" ? "क्विंटल" : "Qtl"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 border-t border-[#ECE7DC] pt-3 sm:grid-cols-12">
          <div className="flex flex-col gap-1 sm:col-span-5">
            <label
              htmlFor="origin-state"
              className="text-[11px] font-medium text-[#5C665D]"
            >
              {lang === "hi" ? "राज्य" : "State"}
            </label>
            <select
              id="origin-state"
              value={selectedState}
              onChange={(e) => handleStateChange(e.target.value)}
              className="rounded-xl border border-[#E8E2D5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1C271E] outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
            >
              {ALL_INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1 sm:col-span-4">
            <label
              htmlFor="origin-district"
              className="text-[11px] font-medium text-[#5C665D]"
            >
              {t.calc.districtLabel}
            </label>
            <select
              id="origin-district"
              value={userDistrict}
              onChange={(e) => handleDistrictSelect(e.target.value)}
              className="rounded-xl border border-[#E8E2D5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1C271E] outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
            >
              {districtOptions.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1 sm:col-span-3">
            <label
              htmlFor="origin-pincode"
              className="text-[11px] font-medium text-[#5C665D]"
            >
              {lang === "hi" ? "पिनकोड" : "Pincode"}
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3 w-3 -translate-y-1/2 text-[#7D887E]" />
              <input
                id="origin-pincode"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="141401"
                value={pincodeInput}
                onChange={(e) =>
                  setPincodeInput(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                className="w-full rounded-xl border border-[#E8E2D5] bg-white py-1.5 pr-6 pl-7 text-xs font-semibold text-[#1C271E] tabular-nums placeholder-[#7D887E] outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
              />
              {pincodeLoading && (
                <Loader2 className="absolute top-1/2 right-2 h-3 w-3 -translate-y-1/2 animate-spin text-[#4D7055]" />
              )}
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-[#B85343]/30 bg-[#FDF3F1] px-3.5 py-2 text-xs font-medium text-[#B85343]">
          {error}
        </div>
      )}

      {/* 3 Nested Mandi Result Cards */}
      <div className="flex flex-col gap-2.5">
        {topMandis.map((mandi, index) => {
          const gross = Math.max(mandi.grossRevenue, 1);
          const netPct = Math.max(0, Math.min(100, (mandi.netProfit / gross) * 100));
          const freightPct = Math.max(
            0,
            Math.min(100 - netPct, (mandi.variableTransportCost / gross) * 100)
          );
          const loadingPct = Math.max(0, 100 - netPct - freightPct);
          const isRankOne = index === 0 || mandi.isBest;

          return (
            <div
              key={mandi.mandiId}
              role="button"
              tabIndex={0}
              onClick={() => onSelectMandi?.(mandi.mandiName)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectMandi?.(mandi.mandiName);
                }
              }}
              className={`group animate-landing cursor-pointer rounded-2xl border p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#4D7055] hover:shadow-md active:scale-[0.98] ${
                mandi.isBest
                  ? "border-[#4D7055]/45 bg-[#F7FAF7]"
                  : "border-[#ECE7DC] bg-[#FAFAF7]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
                      mandi.isBest
                        ? "bg-[#EAF1EC] text-[#2D5A3A]"
                        : "bg-[#F3EFE6] text-[#5C665D] group-hover:bg-[#EAF1EC] group-hover:text-[#4D7055]"
                    }`}
                  >
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-[#1C271E]">
                        {mandi.mandiName}
                      </h3>
                      {mandi.isBest ? (
                        <span className="rounded-full bg-[#EAF1EC] px-2.5 py-0.5 text-[10px] font-bold text-[#2D5A3A]">
                          #1 {lang === "hi" ? "सर्वोत्तम भाव" : "Best Net"}
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#F3EFE6] px-2 py-0.5 text-[10px] font-medium text-[#7D887E]">
                          #{index + 1}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#7D887E]">
                      {mandi.distanceKm} {lang === "hi" ? "किमी" : "km"} • ₹
                      {formatINR(mandi.modalPrice)}/
                      {lang === "hi" ? "क्विंटल" : "Qtl"}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-[10px] font-medium tracking-wider text-[#7D887E] uppercase">
                    {t.calc.netInHand}
                  </p>
                  <p
                    className={`text-lg font-bold tabular-nums ${
                      mandi.isBest ? "text-[#2D5A3A]" : "text-[#1C271E]"
                    }`}
                  >
                    <AnimatedRupeeCounter value={mandi.netProfit} />
                  </p>
                </div>
              </div>

              {/* 3-Segment Cost-Split Visual Bar on Rank #1 */}
              {isRankOne && (
                <div className="mt-3 space-y-1.5">
                  <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#ECE7DC]">
                    <div
                      style={{ width: `${netPct}%` }}
                      className="h-full bg-[#4D7055] transition-all duration-500"
                      title={
                        lang === "hi"
                          ? `शुद्ध भुगतान (${netPct.toFixed(1)}%)`
                          : `Net Payout (${netPct.toFixed(1)}%)`
                      }
                    />
                    <div
                      style={{ width: `${freightPct}%` }}
                      className="h-full bg-[#C08436] transition-all duration-500"
                      title={
                        lang === "hi"
                          ? `भाड़ा व डीजल (${freightPct.toFixed(1)}%)`
                          : `Freight & Fuel (${freightPct.toFixed(1)}%)`
                      }
                    />
                    <div
                      style={{ width: `${loadingPct}%` }}
                      className="h-full bg-[#8A968D] transition-all duration-500"
                      title={
                        lang === "hi"
                          ? `मंडी व लदाई शुल्क (${loadingPct.toFixed(1)}%)`
                          : `Mandi Fees & Loading (${loadingPct.toFixed(1)}%)`
                      }
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#5C665D]">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-[#4D7055]" />
                      {lang === "hi" ? "शुद्ध लाभ" : "Net Payout"}{" "}
                      <strong className="text-[#1C271E] tabular-nums">
                        {netPct.toFixed(1)}%
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-[#C08436]" />
                      {lang === "hi" ? "भाड़ा व ईंधन" : "Freight & Fuel"}{" "}
                      <strong className="text-[#1C271E] tabular-nums">
                        {freightPct.toFixed(1)}%
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-[#8A968D]" />
                      {lang === "hi" ? "लदाई शुल्क" : "Mandi Fees & Loading"}{" "}
                      <strong className="text-[#1C271E] tabular-nums">
                        {loadingPct.toFixed(1)}%
                      </strong>
                    </span>
                  </div>
                </div>
              )}

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#ECE7DC] pt-2 text-[11px]">
                <span className="text-[#5C665D] tabular-nums">
                  {t.calc.grossLabel}: ₹{formatINR(mandi.grossRevenue)}
                </span>
                <div className="flex items-center gap-3">
                  <span className="font-medium text-[#B85343] tabular-nums">
                    {t.calc.freightLabel}: -₹{formatINR(mandi.transportCost)}
                  </span>
                  <span className="font-semibold text-[#4D7055] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    {lang === "hi"
                      ? "नक्शे पर मार्ग देखें →"
                      : "View Route on Map →"}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Insight Callout */}
      {bestMandi && highestGrossMandi && (
        <div className="flex items-start gap-3 rounded-2xl bg-[#F4EFE6] p-4 text-xs text-[#4D584D] sm:text-sm">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#C08436]" />
          <p className="leading-relaxed">
            <span className="font-semibold text-[#1C271E]">
              {t.calc.insightTitle}{" "}
            </span>
            {bestMandi.mandiName !== highestGrossMandi.mandiName ? (
              lang === "hi" ? (
                <>
                  {highestGrossMandi.mandiName} में कुल भाव (₹
                  {formatINR(highestGrossMandi.grossRevenue)}) अधिक है, लेकिन भाड़ा ₹
                  {formatINR(highestGrossMandi.transportCost)} कट जाता है।{" "}
                  <span className="font-semibold text-[#2D5A3A]">
                    {bestMandi.mandiName}
                  </span>{" "}
                  में आपको ₹
                  {formatINR(bestMandi.netProfit - highestGrossMandi.netProfit)}{" "}
                  अधिक शुद्ध बचत मिलती है।
                </>
              ) : (
                <>
                  {highestGrossMandi.mandiName} shows higher gross (₹
                  {formatINR(highestGrossMandi.grossRevenue)}), but freight cuts ₹
                  {formatINR(highestGrossMandi.transportCost)}.{" "}
                  <span className="font-semibold text-[#2D5A3A]">
                    {bestMandi.mandiName}
                  </span>{" "}
                  nets ₹
                  {formatINR(bestMandi.netProfit - highestGrossMandi.netProfit)}{" "}
                  more in-hand.
                </>
              )
            ) : lang === "hi" ? (
              <>
                <span className="font-semibold text-[#2D5A3A]">
                  {bestMandi.mandiName}
                </span>{" "}
                ₹{formatINR(bestMandi.transportCost)} भाड़ा काटने के बाद ₹
                {formatINR(bestMandi.netProfit)} शुद्ध भुगतान के साथ सबसे आगे है।
              </>
            ) : (
              <>
                <span className="font-semibold text-[#2D5A3A]">
                  {bestMandi.mandiName}
                </span>{" "}
                leads with ₹{formatINR(bestMandi.netProfit)} net payout after
                deducting ₹{formatINR(bestMandi.transportCost)} freight.
              </>
            )}
          </p>
        </div>
      )}
    </motion.div>
  );
}
