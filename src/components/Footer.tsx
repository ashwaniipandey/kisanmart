"use client";

import Link from "next/link";
import { Sprout, BadgeCheck, ShieldCheck, MapPin } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

const COVERAGE_DISTRICTS = [
  "Varanasi",
  "Chandauli",
  "Mirzapur",
  "Ghazipur",
  "Jaunpur",
  "Buxar",
];

export default function Footer() {
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  return (
    <footer className="relative z-10 border-t border-emerald-500/20 bg-slate-950/85 backdrop-blur-xl">
      <div className="mx-auto w-full max-w-[1536px] px-4 py-14 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Col 1: Brand & Trust */}
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/35 bg-emerald-500/15 text-emerald-400 shadow-[0_0_16px_rgba(16,185,129,0.25)]">
                <Sprout className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold text-white">
                Kisan<span className="text-emerald-400">Mart</span>
              </span>
            </Link>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              Smart Agriculture Marketplace &amp; Net Profit Intelligence
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
              <BadgeCheck className="h-3.5 w-3.5" />
              Verified APMC &amp; Gola Network
            </div>
          </div>

          {/* Col 2: Platform Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              {isHi ? "प्लेटफ़ॉर्म लिंक" : "Platform Links"}
            </h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-xs text-slate-400">
              <li>
                <Link href="/#live-mandis" className="hover:text-emerald-300">
                  Live Mandis
                </Link>
              </li>
              <li>
                <Link href="/#live-mandis" className="hover:text-emerald-300">
                  Net Profit Calculator
                </Link>
              </li>
              <li>
                <Link href="/#marketplace" className="hover:text-emerald-300">
                  Crop Listings
                </Link>
              </li>
              <li>
                <Link href="/#ai-forecast" className="hover:text-emerald-300">
                  AI Forecast
                </Link>
              </li>
              <li>
                <Link href="/market-trends" className="hover:text-emerald-300">
                  Market Trends (2016–2026)
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Role Portals */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              {isHi ? "भूमिका पोर्टल" : "Role Portals"}
            </h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-xs text-slate-400">
              <li>
                <Link href="/auth" className="hover:text-emerald-300">
                  किसान पोर्टल (Farmer Portal)
                </Link>
              </li>
              <li>
                <Link
                  href="/dealer/dashboard"
                  className="hover:text-emerald-300"
                >
                  व्यापारी डैशबोर्ड (Dealer Dashboard)
                </Link>
              </li>
              <li>
                <Link href="/market-trends" className="hover:text-emerald-300">
                  B2B कॉर्पोरेट इंडेक्स (Corporate Index)
                </Link>
              </li>
              <li className="text-slate-500">
                गोपनीय एडमिन (Restricted RBAC)
              </li>
            </ul>
          </div>

          {/* Col 4: Market Coverage */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              {isHi ? "बाज़ार कवरेज" : "Market Coverage"}
            </h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {COVERAGE_DISTRICTS.map((dist) => (
                <span
                  key={dist}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1 text-[11px] font-medium text-slate-300"
                >
                  <MapPin className="h-3 w-3 text-emerald-400" />
                  {dist}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© 2026 KisanMart. Built for smarter agricultural decisions.</p>
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-md border border-slate-800 bg-slate-900/70 px-2.5 py-1 text-[11px] text-slate-400">
              MIT License Attribution
            </span>
            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Server-Enforced RBAC
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
