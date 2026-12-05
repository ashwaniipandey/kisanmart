"use client";

import Link from "next/link";
import { Sprout, BadgeCheck, MapPin, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

const COVERAGE_DISTRICTS = [
  "Varanasi",
  "Chandauli",
  "Mirzapur",
  "Ghazipur",
  "Buxar",
];

export default function Footer() {
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  return (
    <footer className="relative z-10 border-t border-[#E8E2D5] bg-[#F4EFE6] text-[#5C665D]">
      <div className="mx-auto w-full max-w-[1536px] px-6 py-14 lg:px-12">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Col 1: Brand & Trust */}
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E8E2D5] bg-white text-[#4D7055]">
                <Sprout className="h-5 w-5" />
              </div>
              <span className="font-editorial text-lg font-bold text-[#1C271E]">
                KisanMart
              </span>
            </Link>
            <p className="mt-3 text-xs leading-relaxed text-[#5C665D]">
              {isHi
                ? "स्मार्ट कृषि बाज़ार एवं शुद्ध मुनाफा इंटेलिजेंस"
                : "Smart Agriculture Marketplace & Net Profit Intelligence"}
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#EAF1EC] px-3 py-1 text-[11px] font-semibold text-[#2D5A3A]">
              <BadgeCheck className="h-3.5 w-3.5" />
              {isHi
                ? "सत्यापित कृषि मंडी एवं गोला नेटवर्क"
                : "Verified APMC & Gola Network"}
            </div>
          </div>

          {/* Col 2: Platform Tools */}
          <div>
            <h3 className="text-xs font-bold tracking-wider text-[#1C271E] uppercase">
              {isHi ? "प्लेटफ़ॉर्म उपकरण" : "Platform Tools"}
            </h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-xs text-[#5C665D]">
              <li>
                <Link href="/#live-mandis" className="hover:text-[#4D7055]">
                  {isHi ? "लाइव मंडी भाव" : "Live Mandis"}
                </Link>
              </li>
              <li>
                <Link
                  href="/#profit-calculator"
                  className="hover:text-[#4D7055]"
                >
                  {isHi ? "शुद्ध मुनाफा कैलकुलेटर" : "Net Profit Calculator"}
                </Link>
              </li>
              <li>
                <Link href="/#marketplace" className="hover:text-[#4D7055]">
                  {isHi ? "फसल बाज़ार" : "Crop Listings"}
                </Link>
              </li>
              <li>
                <Link href="/#ai-forecast" className="hover:text-[#4D7055]">
                  {isHi ? "स्मार्ट भाव पूर्वानुमान" : "AI Forecast"}
                </Link>
              </li>
              <li>
                <Link href="/market-trends" className="hover:text-[#4D7055]">
                  {isHi
                    ? "बाज़ार रुझान (2016–2026)"
                    : "Market Trends (2016–2026)"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Role Portals */}
          <div>
            <h3 className="text-xs font-bold tracking-wider text-[#1C271E] uppercase">
              {isHi ? "भूमिका पोर्टल" : "Role Portals"}
            </h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-xs text-[#5C665D]">
              <li>
                <Link href="/auth" className="hover:text-[#4D7055]">
                  {isHi ? "किसान पोर्टल" : "Farmer Portal"}
                </Link>
              </li>
              <li>
                <Link
                  href="/dealer/dashboard"
                  className="hover:text-[#4D7055]"
                >
                  {isHi ? "व्यापारी डैशबोर्ड" : "Dealer Dashboard"}
                </Link>
              </li>
              <li>
                <Link href="/market-trends" className="hover:text-[#4D7055]">
                  {isHi ? "थोक कॉर्पोरेट सूचकांक" : "B2B Corporate Index"}
                </Link>
              </li>
              <li className="text-[#7D887E]">
                {isHi ? "गोपनीय एडमिन कंसोल" : "Restricted Admin Access"}
              </li>
            </ul>
          </div>

          {/* Col 4: Regional Coverage */}
          <div>
            <h3 className="text-xs font-bold tracking-wider text-[#1C271E] uppercase">
              {isHi ? "क्षेत्रीय कवरेज" : "Regional Coverage"}
            </h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {COVERAGE_DISTRICTS.map((dist) => (
                <span
                  key={dist}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E8E2D5] bg-white px-2.5 py-1 text-[11px] font-medium text-[#1C271E]"
                >
                  <MapPin className="h-3 w-3 text-[#4D7055]" />
                  {dist}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#E8E2D5] pt-6 text-xs text-[#7D887E] sm:flex-row">
          <p>
            © 2026 KisanMart •{" "}
            {isHi
              ? "स्मार्ट कृषि नेटवर्क • बेहतर कृषि निर्णयों के लिए निर्मित"
              : "Smart Agriculture Network • Built for smarter agricultural decisions"}
          </p>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF1EC] px-2.5 py-1 text-[11px] font-semibold text-[#2D5A3A]">
            <ShieldCheck className="h-3.5 w-3.5" />
            {isHi ? "सत्यापित सुरक्षित नेटवर्क" : "Server-Enforced RBAC"}
          </span>
        </div>
      </div>
    </footer>
  );
}
