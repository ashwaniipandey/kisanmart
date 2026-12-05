"use client";

import { motion } from "framer-motion";
import { Wheat, Calculator, Wallet, ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

const stepMeta = [
  {
    number: "01",
    icon: Wheat,
    accent: "from-emerald-400 to-teal-400",
    glow: "group-hover:shadow-[0_0_32px_rgba(16,185,129,0.2)]",
  },
  {
    number: "02",
    icon: Calculator,
    accent: "from-teal-400 to-cyan-400",
    glow: "group-hover:shadow-[0_0_32px_rgba(20,184,166,0.2)]",
  },
  {
    number: "03",
    icon: Wallet,
    accent: "from-emerald-300 to-emerald-500",
    glow: "group-hover:shadow-[0_0_32px_rgba(52,211,153,0.24)]",
  },
];

export default function HowItWorksSection() {
  const { t } = useLanguage();

  return (
    <section
      id="how-it-works"
      className="relative z-10 mx-auto w-full max-w-7xl 2xl:max-w-[1440px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6 }}
        className="mx-auto max-w-2xl text-center"
      >
        <span className="inline-flex items-center rounded-full border border-teal-500/30 bg-teal-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-teal-300">
          {t.howItWorks.badge}
        </span>
        <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {t.howItWorks.titleStart}{" "}
          <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
            {t.howItWorks.titleHighlight}
          </span>{" "}
          {t.howItWorks.titleEnd}
        </h2>
        <p className="mt-3 text-base text-slate-400">
          {t.howItWorks.subtitle}
        </p>
      </motion.div>

      {/* 3-Step Cards */}
      <div className="relative mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-16 right-[16%] left-[16%] hidden h-px bg-gradient-to-r from-emerald-500/10 via-teal-400/45 to-emerald-500/10 md:block"
        />

        {stepMeta.map((meta, idx) => {
          const Icon = meta.icon;
          const localizedStep = t.howItWorks.steps[idx];
          return (
            <motion.div
              key={meta.number}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: idx * 0.12 }}
              whileHover={{ y: -6 }}
              className={`group relative flex flex-col justify-between rounded-3xl border border-slate-800/90 bg-slate-950/75 p-7 backdrop-blur-xl transition-all duration-300 hover:border-emerald-500/40 ${meta.glow}`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="relative flex h-13 w-13 items-center justify-center rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/20 to-teal-500/5 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.18)] transition-transform duration-300 group-hover:scale-105">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span
                    className={`bg-gradient-to-r ${meta.accent} bg-clip-text font-mono text-3xl font-extrabold text-transparent opacity-80`}
                  >
                    {meta.number}
                  </span>
                </div>

                <h3 className="mt-6 text-xl font-bold text-white">
                  {localizedStep.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  {localizedStep.description}
                </p>
              </div>

              <div className="mt-6 flex items-center gap-1.5 text-xs font-semibold text-emerald-400/90 opacity-80 transition-opacity group-hover:opacity-100">
                <span>
                  {t.howItWorks.stepLabel} {idx + 1} {t.howItWorks.of3}
                </span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
