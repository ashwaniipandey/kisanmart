"use client";

import { motion } from "framer-motion";
import { ArrowRight, Sparkles, ShieldCheck, Gauge, Route } from "lucide-react";
import MandiTiltCard from "./MandiTiltCard";
import { useLanguage } from "@/context/LanguageContext";
import type { SupportedDistrict } from "@/lib/mandi-data";

interface HeroSectionProps {
  onSellCropClick?: () => void;
  selectedDistrict?: SupportedDistrict;
  onDistrictChange?: (district: SupportedDistrict) => void;
}

export default function HeroSection({
  onSellCropClick,
  selectedDistrict,
  onDistrictChange,
}: HeroSectionProps) {
  const { t } = useLanguage();

  const highlights = [
    { icon: Gauge, label: t.hero.trust1 },
    { icon: Route, label: t.hero.trust2 },
    { icon: ShieldCheck, label: t.hero.trust3 },
  ];

  return (
    <section className="relative z-10 mx-auto w-full max-w-[1536px] px-4 pt-28 pb-12 sm:px-8 lg:px-12 lg:pt-36 lg:pb-20">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-14">
        {/* Left Column: Headline & CTA */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-start text-left lg:col-span-7"
        >
          {/* Pill Badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-medium text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.15)] backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span>{t.hero.badge}</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl font-extrabold tracking-tight leading-tight text-white sm:text-5xl lg:text-6xl">
            {t.hero.headlinePart1}{" "}
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              {t.hero.headlinePart2}
            </span>{" "}
            {t.hero.headlinePart3}
          </h1>

          {/* Subheadline */}
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-300 sm:text-xl">
            {t.hero.subheadline}{" "}
            <span className="font-semibold text-emerald-300">
              {t.hero.subheadlineHighlight}
            </span>{" "}
            {t.hero.subheadlineEnd}
          </p>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#live-mandis"
              className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_28px_rgba(16,185,129,0.45)] transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_0_38px_rgba(20,184,166,0.65)]"
            >
              {t.hero.ctaCompare}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            <button
              type="button"
              onClick={onSellCropClick}
              className="inline-flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-6 py-3.5 text-sm font-semibold text-emerald-300 backdrop-blur-md transition-all duration-300 hover:border-emerald-400 hover:bg-emerald-500/20"
            >
              {t.hero.ctaSell}
            </button>
          </div>

          {/* 3-Stat Trust Strip with Borders */}
          <div className="mt-10 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center gap-2.5 rounded-2xl border border-slate-800/90 bg-slate-950/65 px-3.5 py-3 text-xs font-medium text-slate-200 backdrop-blur-md"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="leading-snug">{item.label}</span>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Right Column: 3D Mouse-Tracking Tilt Card */}
        <div className="w-full lg:col-span-5">
          <MandiTiltCard
            selectedDistrict={selectedDistrict}
            onDistrictChange={onDistrictChange}
          />
        </div>
      </div>
    </section>
  );
}
