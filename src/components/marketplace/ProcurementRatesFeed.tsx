"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  Building2,
  IndianRupee,
  Loader2,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  ShieldCheck,
  Wheat,
} from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/context/LanguageContext";
import type { SupportedDistrict } from "@/lib/mandi-data";
import {
  PINCODE_COORDS,
  estimateRoadDistanceKm,
  resolvePincodeOrPlace,
} from "@/lib/geo-utils";
import type { ProcurementRateDTO } from "@/lib/procurement-data";

interface ProcurementRatesFeedProps {
  farmerDistrict: SupportedDistrict;
}

const BUSINESS_LABELS: Record<string, string> = {
  MILL_OWNER: "Flour / Rice Mill",
  GOLA_TRADER: "Gola / Grain Trader",
  MANDI_ARHTIYA: "Mandi Arhtiya",
  CORPORATE: "Corporate Buyer",
};

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN").format(Math.round(value));
}

function buildRateWhatsAppUrl(rate: ProcurementRateDTO) {
  const digits = rate.buyer.phone.replace(/\D/g, "");
  const name = rate.buyer.businessName || rate.buyer.name;
  const message = `Namaste ${name}, I saw your live buying rate of ₹${formatINR(rate.buyingPrice)}/Qtl for ${rate.commodity.name} (${rate.paymentTerms}) on KisanMart. I want to supply my harvest.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export default function ProcurementRatesFeed({
  farmerDistrict,
}: ProcurementRatesFeedProps) {
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  const [rates, setRates] = useState<ProcurementRateDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [commodityFilter, setCommodityFilter] = useState("All");

  useEffect(() => {
    const loadRates = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (commodityFilter !== "All") {
          params.set("commodity", commodityFilter);
        }
        const res = await fetch(`/api/procurement?${params.toString()}`);
        if (res.ok) {
          const json = await res.json();
          setRates(json.rates ?? []);
        }
      } finally {
        setLoading(false);
      }
    };
    loadRates();
  }, [commodityFilter]);

  const farmerOrigin = resolvePincodeOrPlace(farmerDistrict);

  return (
    <div className="mx-auto w-full max-w-7xl 2xl:max-w-[1440px] px-4 pb-16 sm:px-6 lg:px-8">
      {/* Header & Filter */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-500/30 bg-teal-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-teal-300">
            {isHi ? "सीधी खरीद दरें" : "Direct Mill & Gola Procurement"}
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {isHi ? "व्यापारी " : "Live "}
            <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
              {isHi ? "खरीद भाव (Gola / Mill Rates)" : "Dealer Procurement Rates"}
            </span>
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-400 sm:text-base">
            {isHi
              ? "सत्यापित मिल मालिकों और गोला व्यापारियों द्वारा घोषित आज के लाइव खरीद भाव।"
              : "Live buying bids published by verified Mandi Arhtiyas, Flour Mills, and Gola Traders."}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-800 bg-slate-950/80 p-1.5">
          {["All", "Wheat", "Paddy", "Mustard", "Pulses"].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCommodityFilter(c)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                commodityFilter === c
                  ? "border border-emerald-400/50 bg-emerald-500/20 text-emerald-300"
                  : "border border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              {c === "All" ? (isHi ? "सभी" : "All") : c}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="mt-10 flex items-center justify-center gap-2 py-14 text-sm text-emerald-300">
          <Loader2 className="h-5 w-5 animate-spin" />
          {isHi ? "खरीद भाव लोड हो रहे हैं..." : "Loading live dealer rates..."}
        </div>
      ) : rates.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-slate-800 bg-slate-950/60 p-10 text-center text-sm text-slate-400">
          {isHi
            ? "इस फसल के लिए अभी कोई सक्रिय खरीद भाव उपलब्ध नहीं है।"
            : "No active procurement bids found for this commodity."}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {rates.map((rate, idx) => {
            const buyerGeo =
              (rate.buyer.pincode && PINCODE_COORDS[rate.buyer.pincode]) ||
              resolvePincodeOrPlace(rate.buyer.district || "Varanasi");
            const distanceKm = estimateRoadDistanceKm(
              farmerOrigin.lat,
              farmerOrigin.lng,
              buyerGeo.lat,
              buyerGeo.lng
            );

            return (
              <motion.div
                key={rate.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.06, 0.25) }}
                className="flex flex-col justify-between rounded-3xl border border-emerald-500/25 bg-slate-950/80 p-5 backdrop-blur-xl transition-all hover:border-emerald-400/50 hover:shadow-[0_0_32px_rgba(16,185,129,0.14)]"
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-teal-300">
                      <Building2 className="h-3.5 w-3.5" />
                      {BUSINESS_LABELS[rate.buyer.businessType ?? "GOLA_TRADER"] ??
                        "Gola Trader"}
                    </span>

                    {rate.buyer.verified && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        {isHi ? "सत्यापित" : "Verified"}
                      </span>
                    )}
                  </div>

                  {/* Business Name */}
                  <h3 className="mt-4 text-lg font-bold text-white">
                    {rate.buyer.businessName || rate.buyer.name}
                  </h3>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                    <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                    {rate.buyer.district || "Varanasi"} •{" "}
                    <span className="font-mono font-semibold text-slate-200">
                      {distanceKm} km {isHi ? "दूर" : "from you"}
                    </span>
                  </p>

                  {/* Price & Commodity Highlight */}
                  <div className="mt-4 flex items-center justify-between rounded-2xl border border-emerald-500/30 bg-emerald-950/35 p-3.5">
                    <div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
                        <Wheat className="h-3.5 w-3.5" />
                        {rate.commodity.name} ({rate.commodity.hindiName})
                      </span>
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
                        <Package className="h-3 w-3 text-teal-400" />
                        Min {rate.minQuantityQtl} Qtl
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-wider text-slate-400">
                        {isHi ? "खरीद भाव" : "Buying Rate"}
                      </p>
                      <p className="flex items-center justify-end font-mono text-xl font-bold text-emerald-400">
                        <IndianRupee className="h-4 w-4" />
                        {formatINR(rate.buyingPrice)}
                      </p>
                    </div>
                  </div>

                  {/* Payment Terms */}
                  <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-teal-300">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {isHi ? "भुगतान:" : "Payment:"} {rate.paymentTerms}
                  </div>
                </div>

                {/* CTAs */}
                <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-slate-800/80 pt-4">
                  <a
                    href={`tel:${rate.buyer.phone}`}
                    onClick={() => toast.info(isHi ? "डायलर खुल रहा है..." : "Opening dialer...")}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:border-emerald-500/40 hover:text-emerald-300"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {isHi ? "कॉल करें" : "Call Trader"}
                  </a>
                  <a
                    href={buildRateWhatsAppUrl(rate)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => toast.success(isHi ? "व्हाट्सएप खुल रहा है..." : "Opening WhatsApp...")}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/20 px-3 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
