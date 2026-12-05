"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Calculator,
  ChevronDown,
  ChevronUp,
  Truck,
  Award,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  SEED_DAILY_PRICES,
  SEED_MANDIS,
  getDistanceKmForMandi,
} from "@/lib/mandi-data";

type CalcCommodity = "Wheat" | "Paddy" | "Mustard";
type VehicleType = "tractor" | "chota_hathi" | "heavy_tractor";
type FreightBasis = "per_qtl_km" | "flat_trip";

const VEHICLES: {
  id: VehicleType;
  label: string;
  rateMultiplier: number;
  baseTripKmRate: number;
}[] = [
  {
    id: "tractor",
    label: "Tractor-Trolley",
    rateMultiplier: 1.0,
    baseTripKmRate: 28,
  },
  {
    id: "chota_hathi",
    label: "Chota Hathi",
    rateMultiplier: 0.9,
    baseTripKmRate: 22,
  },
  {
    id: "heavy_tractor",
    label: "Heavy Tractor",
    rateMultiplier: 1.15,
    baseTripKmRate: 36,
  },
];

function formatINR(val: number) {
  return new Intl.NumberFormat("en-IN").format(Math.round(val));
}

export default function NetProfitCalculator() {
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  const [commodity, setCommodity] = useState<CalcCommodity>("Wheat");
  const [quantityQtl, setQuantityQtl] = useState<number>(60);
  const [distanceOffsetKm, setDistanceOffsetKm] = useState<number>(25);
  const [vehicle, setVehicle] = useState<VehicleType>("tractor");
  const [freightBasis, setFreightBasis] =
    useState<FreightBasis>("per_qtl_km");
  const [loadingFee, setLoadingFee] = useState<number>(600);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const selectedVehicle =
    VEHICLES.find((v) => v.id === vehicle) ?? VEHICLES[0];

  const rankedMandis = useMemo(() => {
    const prices = SEED_DAILY_PRICES.filter(
      (p) => p.commodityName === commodity
    );

    const rows = prices.map((p) => {
      const mandi = SEED_MANDIS.find((m) => m.name === p.mandiName)!;
      const baseDist = getDistanceKmForMandi(mandi, "Varanasi");
      const effectiveDist = Math.max(
        5,
        Math.round(baseDist + (distanceOffsetKm - 25) * 0.5)
      );

      const grossRevenue = Math.round(quantityQtl * p.modalPrice);
      const transportOnly =
        freightBasis === "per_qtl_km"
          ? Math.round(
              effectiveDist *
                2.0 *
                (quantityQtl / 10) *
                selectedVehicle.rateMultiplier
            )
          : Math.round(effectiveDist * selectedVehicle.baseTripKmRate);
      const totalDeductions = loadingFee + transportOnly;
      const netInHand = grossRevenue - totalDeductions;

      return {
        name: mandi.name,
        district: mandi.district,
        distanceKm: effectiveDist,
        modalPrice: p.modalPrice,
        grossRevenue,
        transportOnly,
        loadingFee,
        totalDeductions,
        netInHand,
      };
    });

    return rows.sort((a, b) => b.netInHand - a.netInHand);
  }, [
    commodity,
    quantityQtl,
    distanceOffsetKm,
    freightBasis,
    loadingFee,
    selectedVehicle,
  ]);

  const topMandi = rankedMandis[0];
  const secondaryMandis = rankedMandis.slice(1);

  return (
    <section
      id="profit-calculator"
      className="relative z-10 mx-auto w-full max-w-[1536px] px-6 py-14 lg:px-12 lg:py-20"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.99 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl border border-[#E8E2D5] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(45,55,45,0.04),0_2px_6px_-1px_rgba(45,55,45,0.02)] sm:p-10"
      >
        {/* Header */}
        <div className="mb-8 border-b border-[#ECE7DC] pb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0EBE1] px-3.5 py-1 text-xs font-semibold text-[#4A574C]">
            <Calculator className="h-3.5 w-3.5 text-[#4D7055]" />
            {isHi ? "सच्चा मुनाफा कैलकुलेटर" : "Net In-Hand Profit & Freight Simulator"}
          </span>
          <h2 className="font-editorial mt-3 text-3xl font-bold text-[#1C271E] sm:text-4xl">
            {isHi
              ? "वाहन, दूरी और लदाई खर्च के अनुसार "
              : "Simulate Freight, Vehicle & "}
            <span className="text-[#4D7055]">
              {isHi ? "शुद्ध लाभ तुलना" : "Net Mandi Realization"}
            </span>
          </h2>
        </div>

        {/* 2-Column 6/6 Split */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column (6 Cols - Input Form) */}
          <div className="flex flex-col gap-5 rounded-2xl border border-[#ECE7DC] bg-[#FAFAF7] p-6 lg:col-span-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#5C665D]">
                  {isHi ? "फसल चुनें" : "Commodity"}
                </label>
                <select
                  value={commodity}
                  onChange={(e) =>
                    setCommodity(e.target.value as CalcCommodity)
                  }
                  className="w-full rounded-xl border border-[#E8E2D5] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#1C271E] outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
                >
                  <option value="Wheat">{isHi ? "गेहूं" : "Wheat"}</option>
                  <option value="Paddy">{isHi ? "धान" : "Paddy"}</option>
                  <option value="Mustard">{isHi ? "सरसों" : "Mustard"}</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#5C665D]">
                  {isHi ? "लदाई / उतराई शुल्क (₹)" : "Loading / Unloading Fee (₹)"}
                </label>
                <input
                  type="number"
                  min={0}
                  max={5000}
                  step={50}
                  value={loadingFee}
                  onChange={(e) => setLoadingFee(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-[#E8E2D5] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#1C271E] tabular-nums outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
                />
              </div>
            </div>

            {/* Harvest Quantity Slider */}
            <div>
              <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                <span className="text-[#5C665D]">
                  {isHi ? "फसल की मात्रा" : "Harvest Quantity"}
                </span>
                <span className="text-[#1C271E] tabular-nums">
                  {quantityQtl} Quintals
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={300}
                step={5}
                value={quantityQtl}
                onChange={(e) => setQuantityQtl(Number(e.target.value))}
                className="w-full accent-[#4D7055]"
              />
            </div>

            {/* Distance Slider */}
            <div>
              <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                <span className="text-[#5C665D]">
                  {isHi ? "अतिरिक्त दूरी समायोजन" : "Route Distance Baseline"}
                </span>
                <span className="text-[#1C271E] tabular-nums">
                  {distanceOffsetKm} km
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={150}
                step={5}
                value={distanceOffsetKm}
                onChange={(e) => setDistanceOffsetKm(Number(e.target.value))}
                className="w-full accent-[#4D7055]"
              />
            </div>

            {/* Transport Vehicle Selector */}
            <div>
              <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#5C665D]">
                <Truck className="h-3.5 w-3.5 text-[#4D7055]" />
                {isHi ? "परिवहन वाहन चुनें" : "Transport Vehicle"}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {VEHICLES.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVehicle(v.id)}
                    className={`rounded-xl px-2.5 py-2.5 text-xs font-semibold transition-all duration-500 active:scale-[0.97] ${
                      vehicle === v.id
                        ? "bg-[#4D7055] text-white shadow-sm"
                        : "border border-[#E8E2D5] bg-[#F5F1E8] text-[#5C665D] hover:text-[#1C271E]"
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Freight Basis Toggle */}
            <div className="flex items-center justify-between rounded-xl border border-[#E8E2D5] bg-white px-4 py-3">
              <span className="text-xs font-semibold text-[#5C665D]">
                {isHi ? "भाड़ा गणना आधार" : "Freight Basis"}
              </span>
              <div className="inline-flex rounded-lg bg-[#F5F1E8] p-1">
                <button
                  type="button"
                  onClick={() => setFreightBasis("per_qtl_km")}
                  className={`rounded-md px-3 py-1 text-xs font-semibold transition-all duration-500 ${
                    freightBasis === "per_qtl_km"
                      ? "bg-[#4D7055] text-white"
                      : "text-[#5C665D]"
                  }`}
                >
                  Per Qtl-Km
                </button>
                <button
                  type="button"
                  onClick={() => setFreightBasis("flat_trip")}
                  className={`rounded-md px-3 py-1 text-xs font-semibold transition-all duration-500 ${
                    freightBasis === "flat_trip"
                      ? "bg-[#4D7055] text-white"
                      : "text-[#5C665D]"
                  }`}
                >
                  Flat Trip
                </button>
              </div>
            </div>
          </div>

          {/* Right Column (6 Cols - Ranked Results) */}
          <div className="flex flex-col gap-4 lg:col-span-6">
            {topMandi && (
              <div className="rounded-2xl border border-[#4D7055]/35 bg-[#EAF1EC]/55 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4D7055] px-3 py-1 text-[11px] font-bold tracking-wider text-white uppercase">
                    <Award className="h-3.5 w-3.5" />
                    #1 NET PROFIT
                  </span>
                  <span className="text-xs font-medium text-[#5C665D] tabular-nums">
                    {topMandi.distanceKm} km • ₹{formatINR(topMandi.modalPrice)}/Qtl
                  </span>
                </div>

                <h3 className="font-editorial mt-3 text-xl font-bold text-[#1C271E]">
                  {topMandi.name}
                </h3>

                <p className="mt-2 text-3xl font-extrabold text-[#2D5A3A] tabular-nums sm:text-4xl">
                  ₹{formatINR(topMandi.netInHand)}
                  <span className="ml-2 text-xs font-medium text-[#5C665D]">
                    {isHi ? "हाथ में शुद्ध लाभ" : "Net In-Hand Payout"}
                  </span>
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#D7E4DA] pt-3 text-xs">
                  <div>
                    <p className="text-[#7D887E]">Gross</p>
                    <p className="font-semibold text-[#1C271E] tabular-nums">
                      ₹{formatINR(topMandi.grossRevenue)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#7D887E]">Freight</p>
                    <p className="font-semibold text-[#B85343] tabular-nums">
                      -₹{formatINR(topMandi.transportOnly)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#7D887E]">Loading</p>
                    <p className="font-semibold text-[#B85343] tabular-nums">
                      -₹{formatINR(topMandi.loadingFee)}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Expandable Secondary & Tertiary Mandis */}
            <div className="flex flex-col gap-2.5">
              {secondaryMandis.map((mandi, idx) => {
                const isOpen = expandedId === mandi.name;
                return (
                  <div
                    key={mandi.name}
                    className="rounded-2xl border border-[#E8E2D5] bg-[#FAFAF7] transition-all duration-500"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isOpen ? null : mandi.name)
                      }
                      className="flex w-full items-center justify-between px-4 py-3.5 text-left"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#1C271E]">
                          #{idx + 2} {mandi.name}
                        </p>
                        <p className="text-xs text-[#7D887E] tabular-nums">
                          {mandi.distanceKm} km • ₹{formatINR(mandi.modalPrice)}/Qtl
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-base font-bold text-[#1C271E] tabular-nums">
                          ₹{formatINR(mandi.netInHand)}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4 text-[#5C665D]" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-[#5C665D]" />
                        )}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="grid grid-cols-3 gap-2 border-t border-[#ECE7DC] px-4 py-3 text-xs">
                        <div>
                          <p className="text-[#7D887E]">Gross Revenue</p>
                          <p className="font-semibold text-[#1C271E] tabular-nums">
                            ₹{formatINR(mandi.grossRevenue)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[#7D887E]">Transport Cost</p>
                          <p className="font-semibold text-[#B85343] tabular-nums">
                            -₹{formatINR(mandi.transportOnly)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[#7D887E]">Loading Fee</p>
                          <p className="font-semibold text-[#B85343] tabular-nums">
                            -₹{formatINR(mandi.loadingFee)}
                          </p>
                        </div>
                      </div>
                    )}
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
