"use client";

import { motion } from "framer-motion";
import {
  BadgeCheck,
  Building2,
  MapPin,
  Phone,
  MessageCircle,
  Star,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/context/LanguageContext";
import type { BuyerDirectoryDTO } from "@/lib/marketplace-data";

interface VerifiedBuyersSectionProps {
  buyers: BuyerDirectoryDTO[];
  loading: boolean;
}

function buildBuyerWhatsAppUrl(buyer: BuyerDirectoryDTO) {
  const digits = buyer.phone.replace(/\D/g, "");
  const message = `Namaste ${buyer.contactPerson} (${buyer.companyName}), I found your verified buyer profile on KisanMart and would like to discuss selling my harvest (${buyer.targetCrops.join(", ")}).`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export default function VerifiedBuyersSection({
  buyers,
  loading,
}: VerifiedBuyersSectionProps) {
  const { t } = useLanguage();

  return (
    <section
      id="buyers"
      className="relative z-10 mx-auto w-full max-w-[1536px] px-6 py-16 lg:px-12 lg:py-24"
    >
      {/* Header */}
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0EBE1] px-3.5 py-1 text-xs font-semibold text-[#4A574C]">
          {t.buyers.badge}
        </span>
        <h2 className="font-editorial mt-3 text-3xl font-bold tracking-tight text-[#1C271E] sm:text-4xl">
          {t.buyers.titleStart}{" "}
          <span className="text-[#4D7055]">{t.buyers.titleHighlight}</span>
        </h2>
        <p className="mt-2 text-sm text-[#5C665D] sm:text-base">
          {t.buyers.subtitle}
        </p>
      </div>

      {loading ? (
        <div className="mt-10 flex items-center justify-center gap-2 py-12 text-sm text-[#4D7055]">
          <Loader2 className="h-5 w-5 animate-spin" />
          {t.buyers.loading}
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {buyers.map((buyer, idx) => (
            <motion.div
              key={buyer.id}
              initial={{ opacity: 0, y: 24, scale: 0.99 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.65,
                delay: Math.min(idx * 0.08, 0.32),
                ease: [0.16, 1, 0.3, 1],
              }}
              className="flex flex-col justify-between rounded-2xl border border-[#E8E2D5] bg-white p-5 shadow-[0_4px_20px_-2px_rgba(45,55,45,0.04)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:shadow-[0_12px_30px_-4px_rgba(45,55,45,0.08)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F1E8] px-3 py-1 text-[11px] font-semibold text-[#5C665D]">
                    <Building2 className="h-3.5 w-3.5 text-[#4D7055]" />
                    {buyer.buyerType}
                  </span>

                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF1EC] px-2.5 py-0.5 text-[11px] font-bold text-[#2D5A3A]">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      {t.buyers.verified}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#C08436] tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-[#C08436] text-[#C08436]" />
                      {buyer.rating.toFixed(1)}
                    </span>
                  </div>
                </div>

                <h3 className="mt-4 text-lg font-bold text-[#1C271E]">
                  {buyer.companyName}
                </h3>
                <p className="mt-1 text-xs text-[#5C665D]">
                  {t.buyers.contact}{" "}
                  <span className="font-semibold text-[#1C271E]">
                    {buyer.contactPerson}
                  </span>
                </p>

                <div className="mt-3 flex items-center gap-1.5 text-xs text-[#5C665D]">
                  <MapPin className="h-3.5 w-3.5 text-[#4D7055]" />
                  <span>
                    {buyer.district}, {buyer.state}
                  </span>
                </div>

                <div className="mt-4">
                  <p className="text-[10px] font-medium tracking-wider text-[#7D887E] uppercase">
                    {t.buyers.activelyBuying}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {buyer.targetCrops.map((crop) => (
                      <span
                        key={crop}
                        className="rounded-lg bg-[#EAF1EC] px-2.5 py-1 text-[11px] font-semibold text-[#2D5A3A]"
                      >
                        {crop}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[#ECE7DC] pt-4">
                <a
                  href={`tel:${buyer.phone}`}
                  onClick={() => toast.info(t.toasts.calling)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#4D7055] px-3 py-2.5 text-xs font-semibold text-white transition-all duration-500 hover:bg-[#3E5C46] active:scale-[0.97]"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {t.buyers.callBuyer}
                </a>
                <a
                  href={buildBuyerWhatsAppUrl(buyer)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => toast.success(t.toasts.whatsapp)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DCD6C8] bg-white px-3 py-2.5 text-xs font-semibold text-[#1C271E] transition-all duration-500 hover:bg-[#F5F1E8] active:scale-[0.97]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#4D7055]" />
                  {t.buyers.connect}
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}
