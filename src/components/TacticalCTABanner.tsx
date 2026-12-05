"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function TacticalCTABanner() {
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  return (
    <section className="relative z-10 mx-auto w-full max-w-[1536px] px-4 pb-16 sm:px-8 lg:px-12 lg:pb-24">
      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-emerald-900/80 via-slate-900/95 to-slate-900 p-8 shadow-[0_0_50px_-10px_rgba(16,185,129,0.25)] sm:p-12">
        {/* Subtle decorative radar glow mesh */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-emerald-500/15 via-transparent to-transparent"
        />

        <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-widest text-emerald-300">
              {isHi
                ? "KisanMart • सच्चा मुनाफा नेटवर्क"
                : "KisanMart • Net Profit Network"}
            </p>
            <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              {isHi ? (
                <>
                  अपनी फसल का{" "}
                  <span className="bg-gradient-to-r from-emerald-300 to-lime-300 bg-clip-text text-transparent">
                    सही भाव पाने
                  </span>{" "}
                  के लिए तैयार हैं?
                </>
              ) : (
                <>
                  Ready to get{" "}
                  <span className="bg-gradient-to-r from-emerald-300 to-lime-300 bg-clip-text text-transparent">
                    true in-hand profits
                  </span>{" "}
                  before your tractor leaves the farm?
                </>
              )}
            </h2>
            <p className="mt-3 text-sm font-medium text-slate-300 sm:text-base">
              {isHi
                ? "आज ही जुड़ें — 30 सेकंड में अपनी उपज लिस्ट करें या सत्यापित खरीदारों से सीधे बात करें।"
                : "Join farmers, Mandi Arhtiyas, and verified flour mills across Eastern UP & Bihar."}
            </p>
          </div>

          <Link
            href="/auth"
            className="flex shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-lime-400 to-emerald-400 px-7 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 hover:shadow-emerald-500/40 active:scale-95 sm:text-base"
          >
            <span>लॉगिन करें / Login to Portal</span>
            <ArrowUpRight className="h-5 w-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
