"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  Building2,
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
    <div className="mx-auto w-full max-w-[1536px] px-6 pb-16 lg:px-12">
      {/* Header & Filter */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0EBE1] px-3.5 py-1 text-xs font-semibold text-[#4A574C]">
            {isHi ? "सीधी खरीद दरें" : "Direct Mill & Gola Procurement"}
          </span>
          <h2 className="font-editorial mt-3 text-3xl font-bold tracking-tight text-[#1C271E] sm:text-4xl">
            {isHi ? "व्यापारी " : "Live "}
            <span className="text-[#4D7055]">
              {isHi ? "खरीद भाव" : "Dealer Procurement Rates"}
            </span>
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#5C665D] sm:text-base">
            {isHi
              ? "सत्यापित मिल मालिकों और गोला व्यापारियों द्वारा घोषित आज के लाइव खरीद भाव।"
              : "Live buying bids published by verified Mandi Arhtiyas, Flour Mills, and Gola Traders."}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[#E8E2D5] bg-white p-1.5">
          {["All", "Wheat", "Paddy", "Mustard", "Pulses"].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCommodityFilter(c)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all duration-500 ${
                commodityFilter === c
                  ? "bg-[#4D7055] text-white"
                  : "text-[#5C665D] hover:bg-[#F5F1E8] hover:text-[#1C271E]"
              }`}
            >
              {c === "All" ? (isHi ? "सभी" : "All") : c}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="mt-10 flex items-center justify-center gap-2 py-14 text-sm text-[#4D7055]">
          <Loader2 className="h-5 w-5 animate-spin" />
          {isHi ? "खरीद भाव लोड हो रहे हैं..." : "Loading live dealer rates..."}
        </div>
      ) : rates.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-[#E8E2D5] bg-white p-10 text-center text-sm text-[#5C665D]">
          {isHi
            ? "इस फसल के लिए अभी कोई सक्रिय खरीद भाव उपलब्ध नहीं है।"
            : "No active procurement bids found for this commodity."}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
                initial={{ opacity: 0, y: 24, scale: 0.99 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.65,
                  delay: Math.min(idx * 0.08, 0.32),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="animate-landing flex flex-col justify-between rounded-2xl border border-[#E8E2D5] bg-white p-5 shadow-[0_4px_20px_-2px_rgba(45,55,45,0.04)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:shadow-[0_12px_30px_-4px_rgba(45,55,45,0.08)]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F1E8] px-2.5 py-1 text-[11px] font-semibold text-[#5C665D]">
                      <Building2 className="h-3.5 w-3.5 text-[#4D7055]" />
                      {BUSINESS_LABELS[rate.buyer.businessType ?? "GOLA_TRADER"] ??
                        "Gola Trader"}
                    </span>

                    {rate.buyer.verified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF1EC] px-2.5 py-0.5 text-[11px] font-bold text-[#2D5A3A]">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        {isHi ? "सत्यापित" : "Verified"}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 text-lg font-bold text-[#1C271E]">
                    {rate.buyer.businessName || rate.buyer.name}
                  </h3>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-[#5C665D]">
                    <MapPin className="h-3.5 w-3.5 text-[#4D7055]" />
                    {rate.buyer.district || "Varanasi"} •{" "}
                    <span className="font-semibold text-[#1C271E] tabular-nums">
                      {distanceKm} km {isHi ? "दूर" : "away"}
                    </span>
                  </p>

                  <div className="mt-4 flex items-center justify-between rounded-xl bg-[#F7F4EC] p-3.5">
                    <div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#4D7055]">
                        <Wheat className="h-3.5 w-3.5" />
                        {isHi ? rate.commodity.hindiName : rate.commodity.name}
                      </span>
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-[#5C665D]">
                        <Package className="h-3 w-3 text-[#C08436]" />
                        Min {rate.minQuantityQtl} Qtl
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] tracking-wider text-[#7D887E] uppercase">
                        {isHi ? "खरीद भाव" : "Buying Rate"}
                      </p>
                      <p className="text-xl font-bold text-[#2D5A3A] tabular-nums">
                        ₹{formatINR(rate.buyingPrice)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#5C665D]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#4D7055]" />
                    {isHi ? "भुगतान:" : "Payment:"} {rate.paymentTerms}
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[#ECE7DC] pt-4">
                  <a
                    href={`tel:${rate.buyer.phone}`}
                    onClick={() =>
                      toast.info(isHi ? "डायलर खुल रहा है..." : "Opening dialer...")
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#4D7055] px-3 py-2.5 text-xs font-semibold text-white transition-all duration-500 hover:bg-[#3E5C46] active:scale-[0.97]"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {isHi ? "कॉल करें" : "Call Trader"}
                  </a>
                  <a
                    href={buildRateWhatsAppUrl(rate)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      toast.success(
                        isHi ? "व्हाट्सएप खुल रहा है..." : "Opening WhatsApp..."
                      )
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DCD6C8] bg-white px-3 py-2.5 text-xs font-semibold text-[#1C271E] transition-all duration-500 hover:bg-[#F5F1E8] active:scale-[0.97]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#4D7055]" />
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
