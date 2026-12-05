"use client";

import { motion } from "framer-motion";
import { Wheat, Calculator, Wallet, ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

const stepMeta = [
  { number: "01", icon: Wheat },
  { number: "02", icon: Calculator },
  { number: "03", icon: Wallet },
];

export default function HowItWorksSection() {
  const { t } = useLanguage();

  return (
    <section
      id="how-it-works"
      className="relative z-10 mx-auto w-full max-w-[1536px] px-6 py-16 lg:px-12 lg:py-24"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.99 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto max-w-2xl text-center"
      >
        <span className="inline-flex items-center rounded-full bg-[#F0EBE1] px-4 py-1 text-xs font-semibold text-[#4A574C]">
          {t.howItWorks.badge}
        </span>
        <h2 className="font-editorial mt-4 text-3xl font-bold tracking-tight text-[#1C271E] sm:text-4xl">
          {t.howItWorks.titleStart}{" "}
          <span className="text-[#4D7055]">{t.howItWorks.titleHighlight}</span>{" "}
          {t.howItWorks.titleEnd}
        </h2>
        <p className="mt-3 text-base text-[#5C665D]">
          {t.howItWorks.subtitle}
        </p>
      </motion.div>

      <div className="relative mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
        {stepMeta.map((meta, idx) => {
          const Icon = meta.icon;
          const localizedStep = t.howItWorks.steps[idx];
          return (
            <motion.div
              key={meta.number}
              initial={{ opacity: 0, y: 24, scale: 0.99 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.65,
                delay: idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="group flex flex-col justify-between rounded-2xl border border-[#E8E2D5] bg-white p-7 shadow-[0_4px_20px_-2px_rgba(45,55,45,0.04)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:shadow-[0_12px_30px_-4px_rgba(45,55,45,0.08)]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF1EC] text-[#4D7055]">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="font-editorial text-3xl font-bold text-[#E8E2D5]">
                    {meta.number}
                  </span>
                </div>

                <h3 className="mt-6 text-xl font-bold text-[#1C271E]">
                  {localizedStep.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#5C665D]">
                  {localizedStep.description}
                </p>
              </div>

              <div className="mt-6 flex items-center gap-1.5 text-xs font-semibold text-[#4D7055]">
                <span>
                  {t.howItWorks.stepLabel} {idx + 1} {t.howItWorks.of3}
                </span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-1" />
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
