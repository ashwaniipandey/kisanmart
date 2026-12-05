"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Clock,
  IndianRupee,
  Loader2,
  Package,
  PlusCircle,
  ShieldAlert,
  Store,
  Trash2,
  Check,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import HorizonCanvas from "@/components/HorizonCanvas";
import Navbar from "@/components/Navbar";
import type { SessionPayload } from "@/lib/auth";
import type { ProcurementRateDTO } from "@/lib/procurement-data";

interface DealerDashboardClientProps {
  session: SessionPayload;
}

const COMMODITIES = [
  { name: "Wheat", hindi: "गेहूं" },
  { name: "Paddy", hindi: "धान" },
  { name: "Mustard", hindi: "सरसों" },
  { name: "Maize", hindi: "मक्का" },
  { name: "Pulses", hindi: "दाल" },
];

const PAYMENT_TERMS = [
  "Cash on spot",
  "Same day RTGS",
  "48h Cheque",
];

const VALIDITY_HOURS = [
  { hours: 12, label: "12 Hours" },
  { hours: 24, label: "24 Hours" },
  { hours: 48, label: "48 Hours" },
  { hours: 72, label: "72 Hours" },
];

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN").format(Math.round(value));
}

export default function DealerDashboardClient({
  session,
}: DealerDashboardClientProps) {
  const [rates, setRates] = useState<ProcurementRateDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [commodityName, setCommodityName] = useState("Wheat");
  const [buyingPrice, setBuyingPrice] = useState("2540");
  const [minQuantityQtl, setMinQuantityQtl] = useState("25");
  const [paymentTerms, setPaymentTerms] = useState("Same day RTGS");
  const [validHours, setValidHours] = useState(24);

  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  const loadRates = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/procurement?buyerId=${encodeURIComponent(session.userId)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const json = await res.json();
        setRates(json.rates ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [session.userId]);

  useEffect(() => {
    loadRates();
  }, [loadRates]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(buyingPrice);
    const minQty = Number(minQuantityQtl);

    if (!Number.isFinite(price) || price <= 0) {
      toast.error("Please enter a valid buying price.");
      return;
    }
    if (!Number.isFinite(minQty) || minQty <= 0) {
      toast.error("Please enter a valid minimum quantity.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/procurement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          commodityName,
          buyingPrice: price,
          minQuantityQtl: minQty,
          paymentTerms,
          validHours,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Could not publish buying rate.");
        return;
      }

      toast.success(`Published live rate for ${commodityName}!`);
      await loadRates();
    } catch {
      toast.error("Network error while publishing rate.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickUpdate = async (rate: ProcurementRateDTO) => {
    const newPrice = Number(priceDrafts[rate.id] ?? rate.buyingPrice);
    if (!Number.isFinite(newPrice) || newPrice <= 0) {
      toast.error("Enter a valid price.");
      return;
    }

    try {
      const res = await fetch("/api/procurement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          commodityName: rate.commodity.name,
          buyingPrice: newPrice,
          minQuantityQtl: rate.minQuantityQtl,
          paymentTerms: rate.paymentTerms,
          validHours: 24,
        }),
      });
      if (!res.ok) {
        toast.error("Could not update rate.");
        return;
      }
      toast.success(`Updated ${rate.commodity.name} rate to ₹${formatINR(newPrice)}/Qtl`);
      await loadRates();
    } catch {
      toast.error("Network error updating rate.");
    }
  };

  const handleDelete = async (id: string) => {
    const previous = rates;
    setRates((prev) => prev.filter((r) => r.id !== id));

    try {
      const res = await fetch(`/api/procurement/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        throw new Error("Delete failed");
      }
      toast.success("Procurement bid removed.");
    } catch {
      setRates(previous);
      toast.error("Could not remove procurement bid.");
    }
  };

  const totalVolumeNeeded = rates.reduce(
    (sum, r) => sum + r.minQuantityQtl,
    0
  );

  return (
    <div className="relative min-h-screen bg-[#020617] text-slate-100">
      <HorizonCanvas />
      <Navbar />

      <main className="relative z-10 mx-auto w-full max-w-7xl 2xl:max-w-[1440px] px-4 pt-28 pb-20 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="mb-5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-emerald-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Marketplace
        </Link>

        {/* Header & Stat Cards */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-emerald-300">
              <Store className="h-3.5 w-3.5" />
              Mandi Dealer & Gola Portal
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-white">
              {session.businessName || session.name}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Publish daily buying rates directly to nearby farmers.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-5 backdrop-blur-xl">
            <p className="text-xs font-medium text-slate-400">Active Listings</p>
            <p className="mt-2 font-mono text-3xl font-bold text-white">
              {rates.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-5 backdrop-blur-xl">
            <p className="text-xs font-medium text-slate-400">
              Total Buying Volume Needed
            </p>
            <p className="mt-2 flex items-center gap-2 font-mono text-3xl font-bold text-emerald-400">
              <Package className="h-6 w-6 text-teal-400" />
              {totalVolumeNeeded} Qtl
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-5 backdrop-blur-xl">
            <p className="text-xs font-medium text-slate-400">
              Trader Verification Status
            </p>
            <div className="mt-2.5">
              {session.verified ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
                  <BadgeCheck className="h-4 w-4" />
                  Verified Trader
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300">
                  <ShieldAlert className="h-4 w-4" />
                  Verification Pending
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Publish Form + Active Bids */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Publish Rate Card */}
          <div className="rounded-3xl border border-emerald-500/25 bg-slate-950/85 p-6 backdrop-blur-xl lg:col-span-5">
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <PlusCircle className="h-5 w-5 text-emerald-400" />
              Publish Daily Buying Rate
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Farmers in your district see your rate immediately.
            </p>

            <form onSubmit={handlePublish} className="mt-5 flex flex-col gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Commodity
                </label>
                <select
                  value={commodityName}
                  onChange={(e) => setCommodityName(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-sm font-semibold text-white outline-none focus:border-emerald-400"
                >
                  {COMMODITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name} ({c.hindi})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Buying Price (₹/Qtl)
                  </label>
                  <input
                    type="number"
                    min={100}
                    required
                    value={buyingPrice}
                    onChange={(e) => setBuyingPrice(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 font-mono text-sm text-white outline-none focus:border-emerald-400"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Min Lot (Quintals)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={minQuantityQtl}
                    onChange={(e) => setMinQuantityQtl(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 font-mono text-sm text-white outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Payment Terms
                  </label>
                  <select
                    value={paymentTerms}
                    onChange={(e) => setPaymentTerms(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5 text-xs font-semibold text-white outline-none focus:border-emerald-400"
                  >
                    {PAYMENT_TERMS.map((term) => (
                      <option key={term} value={term}>
                        {term}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Valid For
                  </label>
                  <select
                    value={validHours}
                    onChange={(e) => setValidHours(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5 text-xs font-semibold text-white outline-none focus:border-emerald-400"
                  >
                    {VALIDITY_HOURS.map((v) => (
                      <option key={v.hours} value={v.hours}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(16,185,129,0.4)] transition-all hover:brightness-110 disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Publishing...
                  </>
                ) : (
                  "Publish Buying Rate"
                )}
              </button>
            </form>
          </div>

          {/* Active Procurement Bids List */}
          <div className="rounded-3xl border border-slate-800 bg-slate-950/85 p-6 backdrop-blur-xl lg:col-span-7">
            <h2 className="text-lg font-bold text-white">
              Active Procurement Bids
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Update spot prices or remove fulfilled bids in one click.
            </p>

            {loading ? (
              <div className="flex items-center justify-center gap-2 py-12 text-xs text-emerald-300">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading your active bids...
              </div>
            ) : rates.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/50 p-8 text-center text-xs text-slate-400">
                No active procurement bids yet. Use the form on the left to
                publish your first rate.
              </div>
            ) : (
              <div className="mt-5 flex flex-col gap-3">
                {rates.map((rate) => {
                  const draft =
                    priceDrafts[rate.id] ?? String(rate.buyingPrice);
                  return (
                    <div
                      key={rate.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                            {rate.commodity.name} ({rate.commodity.hindiName})
                          </span>
                          <span className="rounded-full border border-slate-700 bg-slate-950 px-2.5 py-0.5 text-[11px] font-medium text-teal-300">
                            {rate.paymentTerms}
                          </span>
                        </div>
                        <p className="mt-2 flex items-center gap-3 text-xs text-slate-400">
                          <span className="inline-flex items-center font-mono font-bold text-white">
                            <IndianRupee className="h-3.5 w-3.5 text-emerald-400" />
                            {formatINR(rate.buyingPrice)}/Qtl
                          </span>
                          <span>• Min {rate.minQuantityQtl} Qtl</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Valid till{" "}
                            {new Date(rate.validUntil).toLocaleDateString(
                              "en-IN",
                              { day: "numeric", month: "short" }
                            )}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={100}
                          value={draft}
                          onChange={(e) =>
                            setPriceDrafts((prev) => ({
                              ...prev,
                              [rate.id]: e.target.value,
                            }))
                          }
                          className="w-24 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-white outline-none focus:border-emerald-400"
                        />
                        <button
                          type="button"
                          onClick={() => handleQuickUpdate(rate)}
                          className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Update
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(rate.id)}
                          aria-label="Delete rate"
                          className="inline-flex items-center justify-center rounded-xl border border-rose-500/40 bg-rose-500/15 p-2 text-rose-300 hover:bg-rose-500 hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
