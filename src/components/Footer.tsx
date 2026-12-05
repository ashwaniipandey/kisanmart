"use client";

import { Sprout } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="relative z-10 border-t border-slate-800/80 bg-slate-950/60 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl 2xl:max-w-[1440px] flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/15 text-emerald-400">
            <Sprout className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold text-white">
            Kisan<span className="text-emerald-400">Mart</span>
          </span>
          <span className="text-xs text-slate-500">• {t.footer.tagline}</span>
        </div>

        <p className="text-center text-xs text-slate-500">
          © {new Date().getFullYear()} {t.footer.copyright}
        </p>
      </div>
    </footer>
  );
}
