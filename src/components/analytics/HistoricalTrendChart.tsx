"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  TrendingUp,
  CalendarRange,
  Award,
  BarChart3,
} from "lucide-react";
import {
  HISTORICAL_CROP_DATA,
  type TrendCrop,
} from "@/lib/historical-price-data";

const CROPS: TrendCrop[] = ["Wheat", "Paddy", "Mustard", "Maize", "Chana"];
type TimelineScope = 3 | 5 | 10;
type ViewMode = "annual" | "seasonal";

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN").format(Math.round(value));
}

export default function HistoricalTrendChart() {
  const [selectedCrop, setSelectedCrop] = useState<TrendCrop>("Wheat");
  const [scope, setScope] = useState<TimelineScope>(10);
  const [viewMode, setViewMode] = useState<ViewMode>("annual");

  const series = HISTORICAL_CROP_DATA[selectedCrop];

  const chartData: Array<Record<string, string | number>> = useMemo(() => {
    if (viewMode === "seasonal") {
      return series.seasonal.map((s) => ({ ...s }));
    }
    const slice =
      scope === 3
        ? series.annual.slice(-4)
        : scope === 5
          ? series.annual.slice(-6)
          : series.annual;
    return slice.map((a) => ({ ...a }));
  }, [series, scope, viewMode]);

  const latestAnnual = series.annual[series.annual.length - 1];
  const mspDiff = latestAnnual.modalPrice - latestAnnual.mspPrice;
  const mspDeltaPct = ((mspDiff / latestAnnual.mspPrice) * 100).toFixed(1);

  return (
    <motion.section
      initial={{ opacity: 0, y: 24, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-3xl border border-[#E8E2D5] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(45,55,45,0.04)] sm:p-8"
    >
      {/* Top Header & Controls */}
      <div className="flex flex-col justify-between gap-5 border-b border-[#ECE7DC] pb-6 lg:flex-row lg:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0EBE1] px-3.5 py-1 text-xs font-semibold text-[#4A574C]">
            <TrendingUp className="h-3.5 w-3.5 text-[#4D7055]" />
            10-Year Market Telemetry (2016–2026)
          </span>
          <h1 className="font-editorial mt-3 text-2xl font-bold tracking-tight text-[#1C271E] sm:text-4xl">
            Historical Price Trends &{" "}
            <span className="text-[#4D7055]">MSP Comparison</span>
          </h1>
          <p className="mt-1.5 text-sm text-[#5C665D]">
            Compare long-term APMC modal realization against official Government
            MSP and identify peak seasonal selling windows.
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="inline-flex rounded-2xl border border-[#E8E2D5] bg-[#F5F1E8] p-1">
          <button
            type="button"
            onClick={() => setViewMode("annual")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-500 ${
              viewMode === "annual"
                ? "bg-[#4D7055] text-white shadow-sm"
                : "text-[#5C665D] hover:text-[#1C271E]"
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Annual Growth Trend
          </button>
          <button
            type="button"
            onClick={() => setViewMode("seasonal")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-500 ${
              viewMode === "seasonal"
                ? "bg-[#4D7055] text-white shadow-sm"
                : "text-[#5C665D] hover:text-[#1C271E]"
            }`}
          >
            <CalendarRange className="h-3.5 w-3.5" />
            Seasonal Month-by-Month Peak
          </button>
        </div>
      </div>

      {/* Crop & Timeline Selectors */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {CROPS.map((crop) => (
            <button
              key={crop}
              type="button"
              onClick={() => setSelectedCrop(crop)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-500 ${
                selectedCrop === crop
                  ? "bg-[#4D7055] text-white shadow-sm"
                  : "border border-[#E8E2D5] bg-[#F5F1E8] text-[#5C665D] hover:text-[#1C271E]"
              }`}
            >
              {crop} ({HISTORICAL_CROP_DATA[crop].hindiName})
            </button>
          ))}
        </div>

        {viewMode === "annual" && (
          <div className="flex items-center gap-1.5 rounded-xl border border-[#E8E2D5] bg-[#F5F1E8] p-1">
            {(
              [
                { value: 3, label: "Last 3 Years" },
                { value: 5, label: "5 Years" },
                { value: 10, label: "10 Years (2016–2026)" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setScope(opt.value)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all duration-500 ${
                  scope === opt.value
                    ? "bg-white text-[#1C271E] shadow-sm"
                    : "text-[#5C665D] hover:text-[#1C271E]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Chart + KPI Summary Split */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recharts Area Chart (8 cols) */}
        <div className="h-[340px] w-full rounded-2xl border border-[#ECE7DC] bg-[#FAFAF7] p-3 sm:h-[380px] sm:p-5 lg:col-span-8">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 12, right: 16, left: 0, bottom: 4 }}
            >
              <defs>
                <linearGradient id="sageGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4D7055" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#4D7055" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="ochreGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C08436" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#C08436" stopOpacity={0.01} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#E8E2D5"
              />
              <XAxis
                dataKey={viewMode === "annual" ? "year" : "month"}
                stroke="#7D887E"
                fontSize={12}
                tickLine={false}
              />
              <YAxis
                stroke="#7D887E"
                fontSize={12}
                tickLine={false}
                tickFormatter={(v) => `₹${v}`}
                domain={["auto", "auto"]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #E8E2D5",
                  borderRadius: "14px",
                  color: "#1C271E",
                  fontSize: "12px",
                  boxShadow: "0 8px 24px rgba(45,55,45,0.08)",
                }}
                formatter={(value, name) => [
                  `₹${formatINR(Number(value ?? 0))}/Qtl`,
                  String(name ?? ""),
                ]}
              />
              <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />

              {viewMode === "annual" ? (
                <>
                  <Area
                    type="monotone"
                    dataKey="modalPrice"
                    name="Market Modal Price (₹/Qtl)"
                    stroke="#4D7055"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#sageGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="mspPrice"
                    name="Govt MSP Reference (₹/Qtl)"
                    stroke="#C08436"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    fillOpacity={1}
                    fill="url(#ochreGrad)"
                  />
                </>
              ) : (
                <Area
                  type="monotone"
                  dataKey="avgPrice"
                  name="Seasonal Monthly Avg Price (₹/Qtl)"
                  stroke="#4D7055"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#sageGrad)"
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* KPI Summary Cards on Right (4 cols) */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-4">
          <div className="rounded-2xl border border-[#E8E2D5] bg-[#FAFAF7] p-5">
            <p className="text-[11px] font-semibold tracking-wider text-[#7D887E] uppercase">
              10-Yr CAGR ({selectedCrop})
            </p>
            <p className="mt-1.5 text-3xl font-bold text-[#2D5A3A] tabular-nums">
              +{series.cagr10Yr}%{" "}
              <span className="text-xs font-medium text-[#5C665D]">/ year</span>
            </p>
          </div>

          <div className="rounded-2xl border border-[#E8E2D5] bg-[#FAFAF7] p-5">
            <p className="text-[11px] font-semibold tracking-wider text-[#7D887E] uppercase">
              Current Market Premium vs MSP (₹{formatINR(latestAnnual.mspPrice)})
            </p>
            <p className="mt-1.5 flex items-center gap-2 text-2xl font-bold text-[#C08436] tabular-nums">
              {mspDiff >= 0 ? `+₹${formatINR(mspDiff)}` : `-₹${formatINR(Math.abs(mspDiff))}`}/Qtl
              <span className="rounded-full bg-[#EAF1EC] px-2.5 py-0.5 text-xs font-bold text-[#2D5A3A]">
                {Number(mspDeltaPct) >= 0 ? `+${mspDeltaPct}%` : `${mspDeltaPct}%`}
              </span>
            </p>
          </div>

          <div className="rounded-2xl border border-[#4D7055]/30 bg-[#EAF1EC]/70 p-5">
            <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#2D5A3A] uppercase">
              <Award className="h-3.5 w-3.5" />
              Peak Season
            </p>
            <p className="mt-1.5 text-lg font-bold text-[#1C271E]">
              {series.peakMonth}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#4D584D]">
              {series.peakReason}
            </p>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
