"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Building2,
  MapPin,
  Package,
  Droplets,
  Truck,
  ArrowRight,
  X,
  CheckCircle2,
  Phone,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/context/LanguageContext";
import {
  CORPORATE_B2B_INDEX,
  type CorporateBuyerEntry,
} from "@/lib/historical-price-data";

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN").format(Math.round(value));
}

export default function CorporatePriceIndex() {
  const { lang } = useLanguage();
  const isHi = lang === "hi";
  const [inquiryTarget, setInquiryTarget] =
    useState<CorporateBuyerEntry | null>(null);
  const [supplierName, setSupplierName] = useState("");
  const [supplierPhone, setSupplierPhone] = useState("");
  const [offerQty, setOfferQty] = useState("250");
  const [dispatchDistrict, setDispatchDistrict] = useState("Varanasi");

  const featuredCorporates = CORPORATE_B2B_INDEX.slice(0, 3);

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
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0EBE1] px-3.5 py-1 text-xs font-semibold text-[#4A574C]">
          National B2B Demand Index
        </span>
        <h2 className="font-editorial mt-3 text-2xl font-bold tracking-tight text-[#1C271E] sm:text-3xl">
          Corporate &amp; Institutional{" "}
          <span className="text-[#4D7055]">Bulk Procurement Rates</span>
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm text-[#5C665D]">
          Compare local Eastern UP mandi benchmarks against national corporate
          buyers and FPO aggregation hubs.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {featuredCorporates.map((buyer, idx) => {
          const premium = buyer.buyingRate - buyer.localMandiBenchmark;

          return (
            <motion.div
              key={buyer.id}
              initial={{ opacity: 0, y: 24, scale: 0.99 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.65,
                delay: idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="flex flex-col justify-between rounded-2xl border border-[#E8E2D5] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(45,55,45,0.04)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:shadow-[0_12px_30px_-4px_rgba(45,55,45,0.08)]"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F1E8] px-3 py-1 text-xs font-semibold text-[#1C271E]">
                    <Building2 className="h-3.5 w-3.5 text-[#4D7055]" />
                    {buyer.commodity}
                  </span>
                  <span className="rounded-full bg-[#EAF1EC] px-2.5 py-0.5 text-[11px] font-bold text-[#2D5A3A] tabular-nums">
                    +₹{formatINR(premium)}/Qtl vs local
                  </span>
                </div>

                <h3 className="font-editorial mt-4 text-xl font-bold text-[#1C271E]">
                  {buyer.companyName}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#5C665D]">
                  <MapPin className="h-3.5 w-3.5 text-[#4D7055]" />
                  {buyer.location}
                </p>

                <div className="mt-4 rounded-xl bg-[#F7F4EC] p-4">
                  <p className="text-[10px] font-semibold tracking-wider text-[#7D887E] uppercase">
                    Buying Price
                  </p>
                  <p className="mt-1 text-2xl font-bold text-[#2D5A3A] tabular-nums">
                    ₹{formatINR(buyer.buyingRate)}
                    <span className="ml-1 text-xs font-normal text-[#5C665D]">
                      / Qtl
                    </span>
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-[#5C665D]">
                  <div className="flex items-center gap-1.5">
                    <Package className="h-3.5 w-3.5 text-[#4D7055]" />
                    <span>Min: {buyer.minOrderQty}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Droplets className="h-3.5 w-3.5 text-[#C08436]" />
                    <span>Moist: {buyer.maxMoisturePct}%</span>
                  </div>
                  <div className="col-span-2 flex items-center gap-1.5">
                    <Truck className="h-3.5 w-3.5 text-[#4D7055]" />
                    <span>Delivery: {buyer.deliveryTerms}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setInquiryTarget(buyer)}
                className="mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#4D7055] py-3 text-xs font-semibold text-white transition-all duration-500 hover:bg-[#3E5C46] active:scale-[0.97]"
              >
                <span>{isHi ? "संपर्क करें" : "Inquire"}</span>
                <ArrowRight className="h-4 w-4" />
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
              className="fixed inset-0 bg-[#1C271E]/35 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative z-10 w-full max-w-md rounded-3xl border border-[#E8E2D5] bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between border-b border-[#ECE7DC] pb-4">
                <div>
                  <span className="text-[11px] font-bold tracking-wider text-[#4D7055] uppercase">
                    B2B Supply Inquiry
                  </span>
                  <h3 className="font-editorial mt-1 text-lg font-bold text-[#1C271E]">
                    {inquiryTarget.companyName}
                  </h3>
                  <p className="text-xs text-[#5C665D]">
                    {inquiryTarget.commodity} • ₹
                    {formatINR(inquiryTarget.buyingRate)}/Qtl (
                    {inquiryTarget.deliveryTerms})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setInquiryTarget(null)}
                  className="rounded-xl border border-[#E8E2D5] bg-[#F5F1E8] p-2 text-[#5C665D] hover:text-[#1C271E]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form
                onSubmit={handleInquirySubmit}
                className="mt-5 flex flex-col gap-4"
              >
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#5C665D]">
                    <User className="h-3.5 w-3.5 text-[#4D7055]" />
                    FPO / Trader / Farmer Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Purvanchal Kisan FPO"
                    value={supplierName}
                    onChange={(e) => setSupplierName(e.target.value)}
                    className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#1C271E] outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#5C665D]">
                      <Phone className="h-3.5 w-3.5 text-[#4D7055]" />
                      Contact Phone
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="9839112233"
                      value={supplierPhone}
                      onChange={(e) => setSupplierPhone(e.target.value)}
                      className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#1C271E] tabular-nums outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#5C665D]">
                      Supply Qty (Qtl)
                    </label>
                    <input
                      type="number"
                      min={10}
                      required
                      value={offerQty}
                      onChange={(e) => setOfferQty(e.target.value)}
                      className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#1C271E] tabular-nums outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#5C665D]">
                    Dispatch District
                  </label>
                  <input
                    type="text"
                    required
                    value={dispatchDistrict}
                    onChange={(e) => setDispatchDistrict(e.target.value)}
                    className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#1C271E] outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
                  />
                </div>

                <button
                  type="submit"
                  className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#4D7055] py-3 text-sm font-semibold text-white transition-all duration-500 hover:bg-[#3E5C46] active:scale-[0.97]"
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
