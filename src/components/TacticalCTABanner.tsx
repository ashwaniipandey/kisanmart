"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function TacticalCTABanner() {
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  return (
    <section className="relative z-10 mx-auto w-full max-w-[1536px] px-4 pb-16 sm:px-8 lg:px-12 lg:pb-24">
      <div className="flex flex-col justify-between gap-8 rounded-3xl bg-gradient-to-r from-lime-400 via-emerald-400 to-teal-400 p-8 text-slate-950 shadow-[0_24px_70px_rgba(16,185,129,0.28)] sm:p-12 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-widest text-slate-900/75">
            {isHi
              ? "KisanMart • सच्चा मुनाफा नेटवर्क"
              : "KisanMart • Net Profit Network"}
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            {isHi
              ? "अपनी फसल का सही भाव पाने के लिए तैयार हैं?"
              : "Ready to get true in-hand profits before your tractor leaves the farm?"}
          </h2>
          <p className="mt-2.5 text-sm font-medium text-slate-900/85 sm:text-base">
            {isHi
              ? "आज ही जुड़ें — 30 सेकंड में अपनी उपज लिस्ट करें या सत्यापित खरीदारों से सीधे बात करें।"
              : "Join farmers, Mandi Arhtiyas, and verified flour mills across Eastern UP & Bihar."}
          </p>
        </div>

        <Link
          href="/auth"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-slate-950 px-7 py-4 text-sm font-bold text-white shadow-xl transition-transform duration-200 hover:scale-[1.03] hover:bg-slate-900 sm:text-base"
        >
          <span>लॉगिन करें / Login to Portal</span>
          <ArrowUpRight className="h-5 w-5 text-lime-400" />
        </Link>
      </div>
    </section>
  );
}
