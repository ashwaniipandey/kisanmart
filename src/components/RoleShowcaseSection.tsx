"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Tractor,
  Store,
  Building2,
  CheckCircle2,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface RoleShowcaseSectionProps {
  onSellCropClick?: () => void;
}

export default function RoleShowcaseSection({
  onSellCropClick,
}: RoleShowcaseSectionProps) {
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  return (
    <section className="relative z-10 mx-auto w-full max-w-[1536px] px-4 py-16 sm:px-8 lg:px-12 lg:py-24">
      {/* Header */}
      <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            {isHi ? "हर कृषि हितधारक के लिए" : "Built for Every Agri-Stakeholder"}
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {isHi ? "एक प्लेटफ़ॉर्म, " : "Three Dedicated Portals, "}
            <span className="bg-gradient-to-r from-lime-300 via-emerald-400 to-teal-300 bg-clip-text text-transparent">
              {isHi ? "तीन शक्तिशाली पोर्टल" : "One Unified Agri-Grid"}
            </span>
          </h2>
        </div>
        <p className="max-w-md text-sm text-slate-400">
          {isHi
            ? "चाहे आप किसान हों, मंडी आढ़तिया हों या कॉर्पोरेट मिल—हर भूमिका के लिए सटीक टूल।"
            : "Purpose-built workflows for Farmers, Mandi Arhtiyas & Golas, and National Corporate Buyers."}
        </p>
      </div>

      {/* 3-Card Bento Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Card 1: Farmer / किसान (Emerald-tinted obsidian) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          onClick={onSellCropClick}
          className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-b from-slate-900/90 to-emerald-950/40 p-7 backdrop-blur-xl transition-all duration-300 ease-out hover:-translate-y-2 hover:border-emerald-400/50 hover:shadow-[0_20px_40px_-15px_rgba(16,185,129,0.18)]"
        >
          <span className="absolute top-4 right-4 h-2.5 w-2.5 rounded-full bg-lime-400/70 ring-4 ring-lime-400/15" />
          <div>
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/35 bg-emerald-500/15 text-lime-300 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
              <Tractor className="h-6 w-6" />
            </div>
            <h3 className="mt-5 text-2xl font-bold text-white">
              {isHi ? "किसान (Farmer)" : "Farmer / किसान"}
            </h3>
            <p className="mt-2 text-sm text-slate-300">
              {isHi
                ? "बिना किसी बिचौलिये के अपनी फसल का सच्चा मुनाफा पाएं।"
                : "Know your exact pocket payout after freight before your tractor leaves."}
            </p>

            <ul className="mt-6 flex flex-col gap-3 text-sm text-slate-200">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-lime-400" />
                <span>{isHi ? "30 सेकंड में फसल लिस्ट करें" : "List harvest in 30s"}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-lime-400" />
                <span>{isHi ? "मंडी भाड़ा व मुनाफा तुलना" : "Compare mandi freight"}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-lime-400" />
                <span>{isHi ? "खरीदार से सीधी कॉल व व्हाट्सएप" : "Direct buyer call"}</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSellCropClick?.();
            }}
            className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-lime-400 to-emerald-400 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition-all duration-300 group-hover:brightness-110"
          >
            <span>{isHi ? "फसल बेचें" : "Sell Harvest Now"}</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </motion.div>

        {/* Card 2: Mandi Arhtiya & Gola Trader (Teal-tinted obsidian) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border border-teal-500/20 bg-gradient-to-b from-slate-900/90 to-teal-950/40 p-7 backdrop-blur-xl transition-all duration-300 ease-out hover:-translate-y-2 hover:border-emerald-400/50 hover:shadow-[0_20px_40px_-15px_rgba(16,185,129,0.18)]"
        >
          <span className="absolute top-4 right-4 h-2.5 w-2.5 rounded-full bg-teal-400/70 ring-4 ring-teal-400/15" />
          <div>
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-teal-400/35 bg-teal-500/15 text-teal-300 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
              <Store className="h-6 w-6" />
            </div>
            <h3 className="mt-5 text-2xl font-bold text-white">
              {isHi
                ? "मंडी आढ़तिया एवं गोला व्यापारी"
                : "Mandi Arhtiya & Gola Trader"}
            </h3>
            <p className="mt-2 text-sm text-slate-300">
              {isHi
                ? "सीधे अपने जिले के किसानों से गुणवत्तापूर्ण अनाज खरीदें।"
                : "Source verified farm-gate lots directly from UP/Bihar farmers."}
            </p>

            <ul className="mt-6 flex flex-col gap-3 text-sm text-slate-200">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-400" />
                <span>
                  {isHi ? "दैनिक खरीद भाव प्रकाशित करें" : "Publish daily procurement rate"}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-400" />
                <span>{isHi ? "थोक लॉट सीधे खरीदें" : "Procure bulk lots"}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-400" />
                <span>{isHi ? "सत्यापित व्यापारी बैज" : "Verified badge"}</span>
              </li>
            </ul>
          </div>

          <Link
            href="/dealer/dashboard"
            className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-teal-400/40 bg-teal-500/20 py-3 text-sm font-bold text-teal-200 transition-all duration-300 group-hover:bg-teal-400 group-hover:text-slate-950"
          >
            <span>{isHi ? "व्यापारी पोर्टल खोलें" : "Open Dealer Portal"}</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </motion.div>

        {/* Card 3: Mills & B2B Corporates (Amber-tinted obsidian) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, delay: 0.16 }}
          className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border border-amber-500/20 bg-gradient-to-b from-slate-900/90 to-amber-950/30 p-7 backdrop-blur-xl transition-all duration-300 ease-out hover:-translate-y-2 hover:border-emerald-400/50 hover:shadow-[0_20px_40px_-15px_rgba(16,185,129,0.18)]"
        >
          <span className="absolute top-4 right-4 h-2.5 w-2.5 rounded-full bg-amber-400/70 ring-4 ring-amber-400/15" />
          <div>
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/35 bg-amber-500/15 text-amber-300 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
              <Building2 className="h-6 w-6" />
            </div>
            <h3 className="mt-5 text-2xl font-bold text-white">
              {isHi
                ? "फ्लोर मिल्स एवं B2B कंपनियां"
                : "Mills & B2B Corporates"}
            </h3>
            <p className="mt-2 text-sm text-slate-300">
              {isHi
                ? "10-वर्षीय मंडी रुझानों और पोर्ट निर्यात दरों के साथ स्मार्ट खरीद।"
                : "Benchmark national procurement against 10-year mandi telemetry."}
            </p>

            <ul className="mt-6 flex flex-col gap-3 text-sm text-slate-200">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-400" />
                <span>{isHi ? "थोक सप्लाई ऑर्डर" : "Bulk supply orders"}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  {isHi
                    ? "UP/बिहार मंडी रुझान ट्रैक करें"
                    : "Track UP/Bihar mandi trends"}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-400" />
                <span>{isHi ? "एक्स-वेयरहाउस डिलीवरी" : "Ex-warehouse delivery"}</span>
              </li>
            </ul>
          </div>

          <Link
            href="/market-trends"
            className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-400/40 bg-amber-500/20 py-3 text-sm font-bold text-amber-200 transition-all duration-300 group-hover:bg-amber-400 group-hover:text-slate-950"
          >
            <span>{isHi ? "B2B मार्केट इंडेक्स देखें" : "Explore B2B Index"}</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
