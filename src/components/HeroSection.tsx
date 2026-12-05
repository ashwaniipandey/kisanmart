"use client";

import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import MandiTiltCard from "./MandiTiltCard";
import { useLanguage } from "@/context/LanguageContext";
import type { SupportedDistrict } from "@/lib/mandi-data";

interface HeroSectionProps {
  onSellCropClick?: () => void;
  selectedDistrict?: SupportedDistrict;
  onDistrictChange?: (district: SupportedDistrict) => void;
  userCoords?: { lat: number; lng: number } | null;
  onSelectMandi?: (mandiName: string) => void;
}

export default function HeroSection({
  onSellCropClick,
  selectedDistrict,
  onDistrictChange,
  userCoords,
  onSelectMandi,
}: HeroSectionProps) {
  const { lang, t } = useLanguage();

  const trustItems = [
    t.hero.trust1,
    lang === "hi" ? "भाड़ा व टोल समायोजित" : "Transport & Toll Adjusted",
    t.hero.trust3,
  ];

  return (
    <section className="animate-landing relative z-10 mx-auto grid w-full max-w-[1536px] grid-cols-1 items-center gap-12 px-6 pt-28 pb-12 lg:grid-cols-12 lg:px-12 lg:pt-32 lg:pb-20">
      {/* Left Side (7 Cols) */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-start text-left lg:col-span-7"
      >
        {/* Pre-title pill */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-[#F0EBE1] px-4 py-1.5 text-sm font-medium text-[#4A574C]">
          <Check className="h-3.5 w-3.5 text-[#4D7055]" />
          <span>{t.hero.badge}</span>
        </div>

        {/* Headline */}
        <h1 className="font-editorial text-5xl leading-[1.1] font-bold tracking-tight text-[#1C271E] lg:text-7xl">
          {t.hero.headlinePart1}
          <br />
          <span className="text-[#4D7055]">{t.hero.headlinePart2}</span>{" "}
          <span className="block text-3xl font-semibold text-[#5C665D] sm:text-4xl lg:mt-2 lg:text-5xl">
            {t.hero.headlinePart3}
          </span>
        </h1>

        {/* Subtext */}
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#5C665D]">
          {t.hero.subheadline}{" "}
          <span className="font-semibold text-[#1C271E]">
            {t.hero.subheadlineHighlight}
          </span>{" "}
          {t.hero.subheadlineEnd}
        </p>

        {/* CTA Group */}
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <a
            href="#live-mandis"
            className="group inline-flex items-center gap-2 rounded-xl bg-[#4D7055] px-7 py-3.5 text-sm font-medium text-white shadow-sm transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-[#3E5C46] active:scale-[0.97]"
          >
            <span>{t.hero.ctaCompare}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
          </a>

          <button
            type="button"
            onClick={onSellCropClick}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DCD6C8] bg-white px-6 py-3.5 text-sm font-medium text-[#1C271E] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-[#F5F1E8] active:scale-[0.97]"
          >
            {t.hero.ctaSell}
          </button>
        </div>

        {/* Trust Checklist */}
        <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-[#ECE7DC] pt-6">
          {trustItems.map((label) => (
            <div
              key={label}
              className="flex items-center gap-2 text-sm font-medium text-[#5C665D]"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#EAF1EC] text-[#2D5A3A]">
                <Check className="h-3 w-3" />
              </span>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Right Side (5 Cols - Live Net Realization Engine Card) */}
      <div className="w-full lg:col-span-5">
        <MandiTiltCard
          selectedDistrict={selectedDistrict}
          onDistrictChange={onDistrictChange}
          userCoords={userCoords}
          onSelectMandi={onSelectMandi}
        />
      </div>
    </section>
  );
}
