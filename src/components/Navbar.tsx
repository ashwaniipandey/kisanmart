"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Sprout, Menu, X, Plus, Languages } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface NavbarProps {
  onSellCropClick?: () => void;
}

export default function Navbar({ onSellCropClick }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();

  const navLinks = [
    { label: t.nav.liveMandis, href: "#live-mandis" },
    { label: t.nav.aiForecast, href: "#ai-forecast" },
    { label: t.nav.marketplace, href: "#marketplace" },
    { label: t.nav.buyers, href: "#buyers" },
  ];

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-4 left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-6xl -translate-x-1/2"
    >
      <nav className="relative rounded-2xl border border-emerald-500/20 bg-slate-950/65 px-4 py-3 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.55),0_0_25px_rgba(16,185,129,0.08)] sm:px-6">
        <div className="flex items-center justify-between gap-3">
          {/* Brand */}
          <a href="#" className="group flex items-center gap-2.5">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/30 bg-gradient-to-br from-emerald-500/25 to-teal-500/10 shadow-[0_0_16px_rgba(16,185,129,0.3)] transition-transform duration-300 group-hover:scale-105">
              <Sprout className="h-5 w-5 text-emerald-400" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight text-white">
                Kisan<span className="text-emerald-400">Mart</span>
              </span>
              <span className="hidden text-[10px] font-medium uppercase tracking-widest text-teal-400/80 sm:block">
                {t.brandTagline}
              </span>
            </div>
          </a>

          {/* Desktop Links */}
          <div className="hidden items-center gap-6 lg:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-slate-300 transition-colors hover:text-emerald-300"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Desktop Actions + Language Toggle */}
          <div className="hidden items-center gap-2.5 md:flex">
            {/* [English | हिंदी] Toggle */}
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center rounded-xl border border-slate-800 bg-slate-900/90 p-1"
            >
              <Languages className="ml-1.5 mr-1 h-3.5 w-3.5 text-emerald-400" />
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`rounded-lg px-2 py-1 text-xs font-semibold transition-all ${
                  lang === "en"
                    ? "bg-emerald-500/25 text-emerald-300 border border-emerald-500/40"
                    : "text-slate-400 hover:text-slate-200 border border-transparent"
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang("hi")}
                className={`rounded-lg px-2 py-1 text-xs font-semibold transition-all ${
                  lang === "hi"
                    ? "bg-emerald-500/25 text-emerald-300 border border-emerald-500/40"
                    : "text-slate-400 hover:text-slate-200 border border-transparent"
                }`}
              >
                हिंदी
              </button>
            </div>

            <button
              type="button"
              onClick={onSellCropClick}
              className="group inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_28px_rgba(20,184,166,0.6)]"
            >
              <Plus className="h-4 w-4" />
              {t.nav.sellCrop}
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => setLang(lang === "en" ? "hi" : "en")}
              className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-semibold text-emerald-300"
            >
              <Languages className="h-3.5 w-3.5" />
              {lang === "en" ? "हिंदी" : "EN"}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/70 text-slate-300 transition-colors hover:border-emerald-500/40 hover:text-emerald-300"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="mt-3 flex flex-col gap-2 border-t border-slate-800/80 pt-3 md:hidden">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-emerald-500/10 hover:text-emerald-300"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onSellCropClick?.();
              }}
              className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2.5 text-sm font-semibold text-slate-950"
            >
              <Plus className="h-4 w-4" />
              {t.nav.sellCrop}
            </button>
          </div>
        )}
      </nav>
    </motion.header>
  );
}
