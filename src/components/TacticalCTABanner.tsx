"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function TacticalCTABanner() {
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  return (
    <section className="relative z-10 mx-auto w-full max-w-[1536px] px-6 pb-16 lg:px-12 lg:pb-24">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.99 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="animate-landing flex flex-col justify-between gap-8 rounded-3xl border border-[#DCD6C8] bg-gradient-to-r from-[#ECE6D8] via-[#F5F1E8] to-[#EAE4D6] p-8 shadow-sm sm:p-12 lg:flex-row lg:items-center dark:border-[#1C3323] dark:from-[#0C1710] dark:via-[#0F1D14] dark:to-[#0A130E] dark:shadow-none"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-widest text-[#2D5A3A] uppercase">
            {isHi
              ? "किसानमार्ट • शुद्ध मुनाफा नेटवर्क"
              : "KisanMart • Net Profit Network"}
          </p>
          <h2 className="font-editorial mt-2.5 text-2xl font-bold tracking-tight text-[#1C271E] sm:text-4xl">
            {isHi
              ? "अपनी फसल का सही भाव पाने के लिए तैयार हैं?"
              : "Ready to get true in-hand profits before your tractor leaves the farm?"}
          </h2>
          <p className="mt-3 text-sm text-[#5C665D] sm:text-base">
            {isHi
              ? "आज ही जुड़ें — 30 सेकंड में अपनी उपज लिस्ट करें या सत्यापित खरीदारों से सीधे बात करें।"
              : "Join farmers, Mandi Arhtiyas, and verified flour mills across Eastern UP & Bihar."}
          </p>
        </div>

        <Link
          href="/auth"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#4D7055] px-7 py-4 text-sm font-semibold text-white shadow-sm transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-[#3E5C46] active:scale-[0.97] sm:text-base"
        >
          <span>{isHi ? "पोर्टल पर लॉगिन करें" : "Login to Portal"}</span>
          <ArrowUpRight className="h-5 w-5" />
        </Link>
      </motion.div>
    </section>
  );
}
