"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Clock,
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
import TopographicBackground from "@/components/layout/TopographicBackground";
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

const PAYMENT_TERMS = ["Cash on spot", "Same day RTGS", "48h Cheque"];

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
      toast.success(
        `Updated ${rate.commodity.name} rate to ₹${formatINR(newPrice)}/Qtl`
      );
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
    <div className="relative min-h-screen w-full bg-[#FBF9F4] text-[#1C271E]">
      <TopographicBackground />
      <Navbar />

      <main className="relative z-10 mx-auto w-full max-w-[1536px] px-6 pt-28 pb-20 lg:px-12">
        <Link
          href="/"
          className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C665D] hover:text-[#4D7055]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Marketplace
        </Link>

        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0EBE1] px-3.5 py-1 text-xs font-semibold text-[#4A574C]">
            <Store className="h-3.5 w-3.5 text-[#4D7055]" />
            Mandi Dealer &amp; Gola Portal
          </span>
          <h1 className="font-editorial mt-3 text-3xl font-bold tracking-tight text-[#1C271E]">
            {session.businessName || session.name}
          </h1>
          <p className="mt-1 text-sm text-[#5C665D]">
            Publish daily buying rates directly to nearby farmers.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E8E2D5] bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-[#5C665D]">Active Listings</p>
            <p className="mt-2 text-3xl font-bold text-[#1C271E] tabular-nums">
              {rates.length}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E8E2D5] bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-[#5C665D]">
              Total Buying Volume Needed
            </p>
            <p className="mt-2 flex items-center gap-2 text-3xl font-bold text-[#2D5A3A] tabular-nums">
              <Package className="h-6 w-6 text-[#4D7055]" />
              {totalVolumeNeeded} Qtl
            </p>
          </div>

          <div className="rounded-2xl border border-[#E8E2D5] bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-[#5C665D]">
              Trader Verification Status
            </p>
            <div className="mt-2.5">
              {session.verified ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF1EC] px-3 py-1 text-xs font-bold text-[#2D5A3A]">
                  <BadgeCheck className="h-4 w-4" />
                  Verified Trader
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF6EC] px-3 py-1 text-xs font-bold text-[#9A6623]">
                  <ShieldAlert className="h-4 w-4" />
                  Verification Pending
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#E8E2D5] bg-white p-6 shadow-sm lg:col-span-5">
            <h2 className="font-editorial flex items-center gap-2 text-lg font-bold text-[#1C271E]">
              <PlusCircle className="h-5 w-5 text-[#4D7055]" />
              Publish Daily Buying Rate
            </h2>
            <p className="mt-1 text-xs text-[#5C665D]">
              Farmers in your district see your rate immediately.
            </p>

            <form onSubmit={handlePublish} className="mt-5 flex flex-col gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#5C665D]">
                  Commodity
                </label>
                <select
                  value={commodityName}
                  onChange={(e) => setCommodityName(e.target.value)}
                  className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm font-semibold text-[#1C271E] outline-none transition-all duration-500 focus:border-[#4D7055]"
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
                  <label className="mb-1.5 block text-xs font-semibold text-[#5C665D]">
                    Buying Price (₹/Qtl)
                  </label>
                  <input
                    type="number"
                    min={100}
                    required
                    value={buyingPrice}
                    onChange={(e) => setBuyingPrice(e.target.value)}
                    className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm font-semibold text-[#1C271E] tabular-nums outline-none transition-all duration-500 focus:border-[#4D7055]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#5C665D]">
                    Min Lot (Quintals)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={minQuantityQtl}
                    onChange={(e) => setMinQuantityQtl(e.target.value)}
                    className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm font-semibold text-[#1C271E] tabular-nums outline-none transition-all duration-500 focus:border-[#4D7055]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#5C665D]">
                    Payment Terms
                  </label>
                  <select
                    value={paymentTerms}
                    onChange={(e) => setPaymentTerms(e.target.value)}
                    className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3 py-2.5 text-xs font-semibold text-[#1C271E] outline-none"
                  >
                    {PAYMENT_TERMS.map((term) => (
                      <option key={term} value={term}>
                        {term}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#5C665D]">
                    Valid For
                  </label>
                  <select
                    value={validHours}
                    onChange={(e) => setValidHours(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3 py-2.5 text-xs font-semibold text-[#1C271E] outline-none"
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
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#4D7055] py-3 text-sm font-semibold text-white transition-all duration-500 hover:bg-[#3E5C46] active:scale-[0.97] disabled:opacity-60"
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

          <div className="rounded-3xl border border-[#E8E2D5] bg-white p-6 shadow-sm lg:col-span-7">
            <h2 className="font-editorial text-lg font-bold text-[#1C271E]">
              Active Procurement Bids
            </h2>
            <p className="mt-1 text-xs text-[#5C665D]">
              Update spot prices or remove fulfilled bids in one click.
            </p>

            {loading ? (
              <div className="flex items-center justify-center gap-2 py-12 text-xs text-[#4D7055]">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading your active bids...
              </div>
            ) : rates.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-[#ECE7DC] bg-[#FAFAF7] p-8 text-center text-xs text-[#5C665D]">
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
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-[#ECE7DC] bg-[#FAFAF7] p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-[#EAF1EC] px-2.5 py-0.5 text-xs font-bold text-[#2D5A3A]">
                            {rate.commodity.name} ({rate.commodity.hindiName})
                          </span>
                          <span className="rounded-full bg-[#F5F1E8] px-2.5 py-0.5 text-[11px] font-medium text-[#5C665D]">
                            {rate.paymentTerms}
                          </span>
                        </div>
                        <p className="mt-2 flex items-center gap-3 text-xs text-[#5C665D]">
                          <span className="font-bold text-[#1C271E] tabular-nums">
                            ₹{formatINR(rate.buyingPrice)}/Qtl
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
                          className="w-24 rounded-xl border border-[#E8E2D5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1C271E] tabular-nums outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleQuickUpdate(rate)}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#4D7055] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#3E5C46]"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Update
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(rate.id)}
                          aria-label="Delete rate"
                          className="inline-flex items-center justify-center rounded-xl bg-[#B85343] p-2 text-white hover:opacity-90"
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
