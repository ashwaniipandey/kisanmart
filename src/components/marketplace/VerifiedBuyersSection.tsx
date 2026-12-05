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
      className="relative z-10 mx-auto w-full max-w-7xl 2xl:max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
    >
      {/* Header */}
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-500/30 bg-teal-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-teal-300">
          {t.buyers.badge}
        </span>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {t.buyers.titleStart}{" "}
          <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
            {t.buyers.titleHighlight}
          </span>
        </h2>
        <p className="mt-2 text-sm text-slate-400 sm:text-base">
          {t.buyers.subtitle}
        </p>
      </div>

      {loading ? (
        <div className="mt-10 flex items-center justify-center gap-2 py-12 text-sm text-teal-300">
          <Loader2 className="h-5 w-5 animate-spin" />
          {t.buyers.loading}
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {buyers.map((buyer, idx) => (
            <motion.div
              key={buyer.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.25) }}
              className="flex flex-col justify-between rounded-3xl border border-slate-800/90 bg-slate-950/75 p-5 backdrop-blur-xl transition-all duration-300 hover:border-teal-500/40 hover:shadow-[0_0_32px_rgba(20,184,166,0.12)]"
            >
              <div>
                {/* Top Row: Buyer Type & Rating */}
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900 px-3 py-1 text-[11px] font-semibold text-slate-300">
                    <Building2 className="h-3.5 w-3.5 text-teal-400" />
                    {buyer.buyerType}
                  </span>

                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      {t.buyers.verified}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-amber-300">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {buyer.rating.toFixed(1)}
                    </span>
                  </div>
                </div>

                {/* Company & Contact */}
                <h3 className="mt-4 text-lg font-bold text-white">
                  {buyer.companyName}
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  {t.buyers.contact}{" "}
                  <span className="font-medium text-slate-200">
                    {buyer.contactPerson}
                  </span>
                </p>

                {/* Location */}
                <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                  <span>
                    {buyer.district}, {buyer.state}
                  </span>
                </div>

                {/* Target Crops */}
                <div className="mt-4">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                    {t.buyers.activelyBuying}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {buyer.targetCrops.map((crop) => (
                      <span
                        key={crop}
                        className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300"
                      >
                        {crop}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-slate-800/80 pt-4">
                <a
                  href={`tel:${buyer.phone}`}
                  onClick={() => toast.info(t.toasts.calling)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-teal-500/40 hover:text-teal-300"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {t.buyers.callBuyer}
                </a>
                <a
                  href={buildBuyerWhatsAppUrl(buyer)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => toast.success(t.toasts.whatsapp)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border border-emerald-500/40 px-3 py-2.5 text-xs font-semibold text-emerald-300 transition-all hover:from-emerald-500 hover:to-teal-500 hover:text-slate-950"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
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
