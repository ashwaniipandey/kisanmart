"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Tractor,
  Store,
  Building2,
  CheckCircle2,
  ArrowUpRight,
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
    <section className="relative z-10 mx-auto w-full max-w-[1536px] px-6 py-16 lg:px-12 lg:py-24">
      <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center rounded-full bg-[#F0EBE1] px-3.5 py-1 text-xs font-semibold text-[#4A574C]">
            {isHi ? "हर कृषि हितधारक के लिए" : "Built for Every Agri-Stakeholder"}
          </span>
          <h2 className="font-editorial mt-3 text-3xl font-bold tracking-tight text-[#1C271E] sm:text-4xl">
            {isHi ? "एक प्लेटफ़ॉर्म, " : "Three Dedicated Portals, "}
            <span className="text-[#4D7055]">
              {isHi ? "तीन शक्तिशाली पोर्टल" : "One Unified Agri-Grid"}
            </span>
          </h2>
        </div>
        <p className="max-w-md text-sm text-[#5C665D]">
          {isHi
            ? "चाहे आप किसान हों, मंडी आढ़तिया हों या कॉर्पोरेट मिल—हर भूमिका के लिए सटीक टूल।"
            : "Purpose-built workflows for Farmers, Mandi Arhtiyas & Golas, and National Corporate Buyers."}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Card 1: Farmer */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.99 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          onClick={onSellCropClick}
          className="animate-landing group flex cursor-pointer flex-col justify-between rounded-3xl border border-[#E8E2D5] bg-white p-8 shadow-sm transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-2 hover:border-[#4D7055] hover:shadow-[0_20px_40px_-15px_rgba(77,112,85,0.2)]"
        >
          <div>
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF1EC] text-[#4D7055] transition-transform duration-500 group-hover:scale-105">
              <Tractor className="h-6 w-6" />
            </div>
            <h3 className="font-editorial mt-5 text-2xl font-bold text-[#1C271E]">
              {isHi ? "किसान" : "Farmer"}
            </h3>
            <p className="mt-2 text-sm text-[#5C665D]">
              {isHi
                ? "बिना किसी बिचौलिये के अपनी फसल का सच्चा मुनाफा पाएं।"
                : "Know your exact pocket payout after freight before your tractor leaves."}
            </p>

            <ul className="mt-6 flex flex-col gap-3 text-sm text-[#1C271E]">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4D7055]" />
                <span>
                  {isHi ? "30 सेकंड में फसल लिस्ट करें" : "List harvest in 30s"}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4D7055]" />
                <span>
                  {isHi ? "मंडी भाड़ा व मुनाफा तुलना" : "Compare mandi freight"}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4D7055]" />
                <span>
                  {isHi ? "खरीदार से सीधी कॉल व व्हाट्सएप" : "Direct buyer call"}
                </span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSellCropClick?.();
            }}
            className="mt-8 flex w-full items-center justify-between rounded-xl border border-[#E8E2D5] bg-[#FBF9F4] px-6 py-3 text-sm font-medium text-[#1C271E] transition-all duration-500 group-hover:border-[#4D7055] group-hover:bg-[#4D7055] group-hover:text-white active:scale-[0.97]"
          >
            <span>{isHi ? "फसल बेचें" : "Sell Harvest Now"}</span>
            <ArrowUpRight className="h-4 w-4 text-[#4D7055] transition-all duration-500 group-hover:translate-x-1.5 group-hover:text-white" />
          </button>
        </motion.div>

        {/* Card 2: Mandi Arhtiya & Gola Trader */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.99 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{
            duration: 0.65,
            delay: 0.08,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="animate-landing group flex flex-col justify-between rounded-3xl border border-[#E8E2D5] bg-white p-8 shadow-sm transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-2 hover:border-[#4D7055] hover:shadow-[0_20px_40px_-15px_rgba(77,112,85,0.2)]"
        >
          <div>
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF1EC] text-[#2D5A3A] transition-transform duration-500 group-hover:scale-105">
              <Store className="h-6 w-6" />
            </div>
            <h3 className="font-editorial mt-5 text-2xl font-bold text-[#1C271E]">
              {isHi
                ? "मंडी व्यापारी एवं आढ़तिया"
                : "Mandi Arhtiya & Gola Trader"}
            </h3>
            <p className="mt-2 text-sm text-[#5C665D]">
              {isHi
                ? "सीधे अपने जिले के किसानों से गुणवत्तापूर्ण अनाज खरीदें।"
                : "Source verified farm-gate lots directly from Indian farmers."}
            </p>

            <ul className="mt-6 flex flex-col gap-3 text-sm text-[#1C271E]">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4D7055]" />
                <span>
                  {isHi
                    ? "दैनिक खरीद भाव प्रकाशित करें"
                    : "Publish daily procurement rate"}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4D7055]" />
                <span>
                  {isHi ? "थोक लॉट सीधे खरीदें" : "Procure bulk lots"}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4D7055]" />
                <span>{isHi ? "सत्यापित व्यापारी बैज" : "Verified badge"}</span>
              </li>
            </ul>
          </div>

          <Link
            href="/dealer/dashboard"
            className="mt-8 flex w-full items-center justify-between rounded-xl border border-[#E8E2D5] bg-[#FBF9F4] px-6 py-3 text-sm font-medium text-[#1C271E] transition-all duration-500 group-hover:border-[#4D7055] group-hover:bg-[#4D7055] group-hover:text-white active:scale-[0.97]"
          >
            <span>
              {isHi ? "व्यापारी पोर्टल खोलें" : "Open Dealer Portal"}
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#4D7055] transition-all duration-500 group-hover:translate-x-1.5 group-hover:text-white" />
          </Link>
        </motion.div>

        {/* Card 3: Mills & B2B Corporates */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.99 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{
            duration: 0.65,
            delay: 0.16,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="animate-landing group flex flex-col justify-between rounded-3xl border border-[#E8E2D5] bg-white p-8 shadow-sm transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-2 hover:border-[#4D7055] hover:shadow-[0_20px_40px_-15px_rgba(77,112,85,0.2)]"
        >
          <div>
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDF6EC] text-[#C08436] transition-transform duration-500 group-hover:scale-105">
              <Building2 className="h-6 w-6" />
            </div>
            <h3 className="font-editorial mt-5 text-2xl font-bold text-[#1C271E]">
              {isHi
                ? "फ्लोर मिल्स एवं कॉर्पोरेट खरीदार"
                : "Mills & B2B Corporates"}
            </h3>
            <p className="mt-2 text-sm text-[#5C665D]">
              {isHi
                ? "10-वर्षीय मंडी रुझानों और पोर्ट निर्यात दरों के साथ स्मार्ट खरीद।"
                : "Benchmark national procurement against 10-year mandi telemetry."}
            </p>

            <ul className="mt-6 flex flex-col gap-3 text-sm text-[#1C271E]">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C08436]" />
                <span>{isHi ? "थोक सप्लाई ऑर्डर" : "Bulk supply orders"}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C08436]" />
                <span>
                  {isHi
                    ? "मंडी मूल्य रुझान ट्रैक करें"
                    : "Track regional mandi trends"}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C08436]" />
                <span>
                  {isHi ? "एक्स-वेयरहाउस डिलीवरी" : "Ex-warehouse delivery"}
                </span>
              </li>
            </ul>
          </div>

          <Link
            href="/market-trends"
            className="mt-8 flex w-full items-center justify-between rounded-xl border border-[#E8E2D5] bg-[#FBF9F4] px-6 py-3 text-sm font-medium text-[#1C271E] transition-all duration-500 group-hover:border-[#4D7055] group-hover:bg-[#4D7055] group-hover:text-white active:scale-[0.97]"
          >
            <span>
              {isHi ? "बाज़ार मूल्य सूचकांक देखें" : "Explore B2B Index"}
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#4D7055] transition-all duration-500 group-hover:translate-x-1.5 group-hover:text-white" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
