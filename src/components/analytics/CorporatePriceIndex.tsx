"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Building2,
  MapPin,
  IndianRupee,
  Package,
  Droplets,
  Truck,
  ArrowUpRight,
  X,
  CheckCircle2,
  Phone,
  User,
} from "lucide-react";
import { toast } from "sonner";
import {
  CORPORATE_B2B_INDEX,
  type CorporateBuyerEntry,
} from "@/lib/historical-price-data";

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN").format(Math.round(value));
}

export default function CorporatePriceIndex() {
  const [inquiryTarget, setInquiryTarget] =
    useState<CorporateBuyerEntry | null>(null);
  const [supplierName, setSupplierName] = useState("");
  const [supplierPhone, setSupplierPhone] = useState("");
  const [offerQty, setOfferQty] = useState("250");
  const [dispatchDistrict, setDispatchDistrict] = useState("Varanasi");

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryTarget) return;
    toast.success(
      `B2B supply inquiry sent to ${inquiryTarget.companyName} for ${offerQty} Qtl!`
    );
    setSupplierName("");
    setSupplierPhone("");
    setInquiryTarget(null);
  };

  return (
    <section className="mt-12">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-500/30 bg-teal-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-teal-300">
          National B2B Demand Index
        </span>
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Corporate & Export Port{" "}
          <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
            Bulk Procurement Rates
          </span>
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
          Compare local Eastern UP mandi benchmarks against national corporate
          buyers, port exporters, and FPO aggregation hubs.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {CORPORATE_B2B_INDEX.map((buyer, idx) => {
          const premium = buyer.buyingRate - buyer.localMandiBenchmark;

          return (
            <motion.div
              key={buyer.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: Math.min(idx * 0.06, 0.25) }}
              className="flex flex-col justify-between rounded-3xl border border-slate-800/90 bg-slate-950/80 p-5 backdrop-blur-xl transition-all hover:border-emerald-500/40 hover:shadow-[0_0_32px_rgba(16,185,129,0.14)]"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                    <Building2 className="h-3.5 w-3.5" />
                    {buyer.commodity}
                  </span>
                  <span className="rounded-full border border-teal-500/35 bg-teal-500/15 px-2.5 py-0.5 text-[11px] font-bold text-teal-300">
                    +₹{formatINR(premium)}/Qtl vs local mandi
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-bold text-white">
                  {buyer.companyName}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                  {buyer.location}
                </p>

                <div className="mt-4 rounded-2xl border border-emerald-500/25 bg-emerald-950/30 p-3.5">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                    Live Corporate Buying Rate
                  </p>
                  <p className="mt-1 flex items-center font-mono text-2xl font-bold text-emerald-400">
                    <IndianRupee className="h-4 w-4" />
                    {formatINR(buyer.buyingRate)}
                    <span className="ml-1 text-xs font-normal text-slate-400">
                      /Qtl
                    </span>
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <Package className="h-3.5 w-3.5 text-teal-400" />
                    <span>Min: {buyer.minOrderQty}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Droplets className="h-3.5 w-3.5 text-sky-400" />
                    <span>Max Moist: {buyer.maxMoisturePct}%</span>
                  </div>
                  <div className="col-span-2 flex items-center gap-1.5 text-slate-400">
                    <Truck className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Delivery: {buyer.deliveryTerms}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setInquiryTarget(buyer)}
                className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border border-emerald-500/40 py-2.5 text-xs font-bold text-emerald-300 transition-all hover:from-emerald-500 hover:to-teal-500 hover:text-slate-950"
              >
                B2B Supply Inquiry
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* B2B Supply Inquiry Modal */}
      <AnimatePresence>
        {inquiryTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setInquiryTarget(null)}
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="relative z-10 w-full max-w-md rounded-3xl border border-emerald-500/30 bg-slate-950 p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between border-b border-slate-800 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    B2B Supply Inquiry
                  </span>
                  <h3 className="mt-1 text-lg font-bold text-white">
                    {inquiryTarget.companyName}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {inquiryTarget.commodity} • ₹
                    {formatINR(inquiryTarget.buyingRate)}/Qtl (
                    {inquiryTarget.deliveryTerms})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setInquiryTarget(null)}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-2 text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form
                onSubmit={handleInquirySubmit}
                className="mt-5 flex flex-col gap-4"
              >
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300">
                    <User className="h-3.5 w-3.5 text-emerald-400" />
                    FPO / Trader / Farmer Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Purvanchal Kisan FPO"
                    value={supplierName}
                    onChange={(e) => setSupplierName(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300">
                      <Phone className="h-3.5 w-3.5 text-emerald-400" />
                      Contact Phone
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="9839112233"
                      value={supplierPhone}
                      onChange={(e) => setSupplierPhone(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 font-mono text-sm text-white outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      Supply Qty (Qtl)
                    </label>
                    <input
                      type="number"
                      min={10}
                      required
                      value={offerQty}
                      onChange={(e) => setOfferQty(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 font-mono text-sm text-white outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Dispatch District
                  </label>
                  <input
                    type="text"
                    required
                    value={dispatchDistrict}
                    onChange={(e) => setDispatchDistrict(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                  />
                </div>

                <button
                  type="submit"
                  className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 text-sm font-bold text-slate-950 hover:brightness-110"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Submit B2B Dispatch Offer
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
