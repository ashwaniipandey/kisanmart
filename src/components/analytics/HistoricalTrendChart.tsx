"use client";

import { useMemo, useState } from "react";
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
  IndianRupee,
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
    <section className="rounded-3xl border border-emerald-500/25 bg-slate-950/85 p-5 backdrop-blur-2xl shadow-[0_24px_80px_rgba(0,0,0,0.8),0_0_40px_rgba(16,185,129,0.1)] sm:p-8">
      {/* Top Header & Controls */}
      <div className="flex flex-col justify-between gap-5 border-b border-slate-800/80 pb-6 lg:flex-row lg:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-emerald-300">
            <TrendingUp className="h-3.5 w-3.5" />
            10-Year Market Telemetry (2016–2026)
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Historical Price Trends &{" "}
            <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
              MSP Comparison
            </span>
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Compare long-term APMC modal realization against official Government
            MSP and identify peak seasonal selling windows.
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="inline-flex rounded-2xl border border-slate-800 bg-slate-900/90 p-1">
          <button
            type="button"
            onClick={() => setViewMode("annual")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
              viewMode === "annual"
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                : "text-slate-400 hover:text-slate-200 border border-transparent"
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Annual Growth Trend
          </button>
          <button
            type="button"
            onClick={() => setViewMode("seasonal")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
              viewMode === "seasonal"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                : "text-slate-400 hover:text-slate-200 border border-transparent"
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
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                selectedCrop === crop
                  ? "border border-emerald-400/60 bg-emerald-500/20 text-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.2)]"
                  : "border border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200"
              }`}
            >
              {crop} ({HISTORICAL_CROP_DATA[crop].hindiName})
            </button>
          ))}
        </div>

        {viewMode === "annual" && (
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 p-1">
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
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  scope === opt.value
                    ? "bg-teal-500/25 text-teal-300 border border-teal-500/40"
                    : "text-slate-400 hover:text-slate-200 border border-transparent"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Metrics Bar */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/65 p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            10-Year CAGR ({selectedCrop})
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-emerald-400">
            +{series.cagr10Yr}%{" "}
            <span className="text-xs font-normal text-slate-400">/ year</span>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/65 p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            2026 Modal vs Govt MSP (₹{formatINR(latestAnnual.mspPrice)})
          </p>
          <p className="mt-1.5 flex items-center gap-1 font-mono text-2xl font-bold text-amber-300">
            <IndianRupee className="h-4 w-4" />
            {mspDiff >= 0 ? `+${formatINR(mspDiff)}` : formatINR(mspDiff)}
            <span className="ml-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-300">
              {Number(mspDeltaPct) >= 0 ? `+${mspDeltaPct}%` : `${mspDeltaPct}%`}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/30 p-4">
          <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-emerald-300">
            <Award className="h-3.5 w-3.5" />
            Historical Peak Window
          </p>
          <p className="mt-1.5 text-lg font-bold text-white">
            {series.peakMonth}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-300">
            {series.peakReason}
          </p>
        </div>
      </div>

      {/* Recharts Area Chart */}
      <div className="mt-6 h-[340px] w-full rounded-2xl border border-slate-800/80 bg-[#020617]/90 p-3 sm:h-[380px] sm:p-5">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 12, right: 16, left: 0, bottom: 4 }}
          >
            <defs>
              <linearGradient id="modalGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="mspGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(148,163,184,0.12)"
            />
            <XAxis
              dataKey={viewMode === "annual" ? "year" : "month"}
              stroke="#94a3b8"
              fontSize={12}
              tickLine={false}
            />
            <YAxis
              stroke="#94a3b8"
              fontSize={12}
              tickLine={false}
              tickFormatter={(v) => `₹${v}`}
              domain={["auto", "auto"]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(2, 6, 23, 0.95)",
                border: "1px solid rgba(16, 185, 129, 0.35)",
                borderRadius: "14px",
                color: "#f8fafc",
                fontSize: "12px",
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
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#modalGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="mspPrice"
                  name="Govt MSP Reference (₹/Qtl)"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  fillOpacity={1}
                  fill="url(#mspGrad)"
                />
              </>
            ) : (
              <Area
                type="monotone"
                dataKey="avgPrice"
                name="Seasonal Monthly Avg Price (₹/Qtl)"
                stroke="#10b981"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#modalGrad)"
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
