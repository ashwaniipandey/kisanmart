"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Sprout,
  Menu,
  X,
  Plus,
  Languages,
  LogIn,
  LogOut,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";

interface NavbarProps {
  onSellCropClick?: () => void;
}

export default function Navbar({ onSellCropClick }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { lang, setLang, t } = useLanguage();
  const { user, loading: authLoading, logout } = useAuth();

  const navLinks = [
    { label: t.nav.liveMandis, href: "/#live-mandis", match: "/" },
    { label: t.nav.aiForecast, href: "/#ai-forecast", match: "#ai" },
    { label: t.nav.marketplace, href: "/#marketplace", match: "#mkt" },
    {
      label: lang === "hi" ? "बाज़ार मूल्य रुझान" : "Market Trends",
      href: "/market-trends",
      match: "/market-trends",
    },
  ];

  const handleLogout = async () => {
    await logout();
    toast.success(lang === "hi" ? "लॉगआउट सफल रहा" : "Logged out successfully");
  };

  const roleBadgeLabel =
    user?.role === "BUYER_DEALER"
      ? lang === "hi"
        ? "व्यापारी"
        : "Buyer"
      : lang === "hi"
        ? "किसान"
        : "Farmer";

  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 right-0 left-0 z-50 border-b border-[#E8E2D5] bg-[#FBF9F4]/90 backdrop-blur-md"
    >
      <nav className="mx-auto flex w-full max-w-[1536px] items-center justify-between gap-4 px-6 py-3.5 lg:px-12">
        {/* Brand */}
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E8E2D5] bg-[#EAF1EC] text-[#4D7055] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105">
            <Sprout className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-editorial text-lg font-bold tracking-tight text-[#1C271E]">
              KisanMart
            </span>
            <span className="hidden text-[10px] font-medium tracking-wider text-[#5C665D] uppercase sm:block">
              {t.brandTagline}
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) => {
            const isActive =
              link.match === "/market-trends"
                ? pathname === "/market-trends"
                : link.match === "/" && pathname === "/";
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative py-1.5 text-sm font-medium transition-colors duration-500 ${
                  isActive
                    ? "text-[#4D7055] font-semibold"
                    : "text-[#5C665D] hover:text-[#1C271E]"
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-[#4D7055]" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Desktop Controls */}
        <div className="hidden items-center gap-2.5 md:flex">
          {/* Language Toggle Pill */}
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center rounded-full border border-[#E8E2D5] bg-[#F5F1E8] p-1"
          >
            <Languages className="mr-1 ml-1.5 h-3.5 w-3.5 text-[#4D7055]" />
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-all duration-500 ${
                lang === "en"
                  ? "bg-white text-[#1C271E] shadow-sm"
                  : "text-[#5C665D] hover:text-[#1C271E]"
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang("hi")}
              className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-all duration-500 ${
                lang === "hi"
                  ? "bg-white text-[#1C271E] shadow-sm"
                  : "text-[#5C665D] hover:text-[#1C271E]"
              }`}
            >
              हिंदी
            </button>
          </div>

          {!authLoading &&
            (user ? (
              <div className="inline-flex items-center gap-2 rounded-xl border border-[#E8E2D5] bg-white px-3 py-1.5 shadow-sm">
                <UserCheck className="h-3.5 w-3.5 text-[#4D7055]" />
                <span className="max-w-[110px] truncate text-xs font-semibold text-[#1C271E]">
                  {user.businessName || user.name}
                </span>
                <span className="rounded-md bg-[#EAF1EC] px-1.5 py-0.5 text-[10px] font-bold text-[#2D5A3A]">
                  {roleBadgeLabel}
                </span>
                {user.role === "BUYER_DEALER" && (
                  <Link
                    href="/dealer/dashboard"
                    className="rounded-md border border-[#E8E2D5] bg-[#F5F1E8] px-2 py-0.5 text-[10px] font-bold text-[#4D7055] hover:bg-[#EAF1EC]"
                  >
                    {lang === "hi" ? "डैशबोर्ड" : "Portal"}
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Logout"
                  title={lang === "hi" ? "लॉगआउट" : "Logout"}
                  className="ml-0.5 rounded-lg p-1 text-[#7D887E] transition-colors hover:bg-[#F5F1E8] hover:text-[#B85343]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <Link
                href="/auth"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E2D5] bg-white px-3.5 py-2 text-xs font-semibold text-[#4D7055] transition-all duration-500 hover:bg-[#F5F1E8] active:scale-[0.97]"
              >
                <LogIn className="h-3.5 w-3.5" />
                {lang === "hi" ? "लॉगिन" : "Sign In"}
              </Link>
            ))}

          {onSellCropClick && (
            <button
              type="button"
              onClick={onSellCropClick}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4D7055] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-[#3E5C46] active:scale-[0.97]"
            >
              <Plus className="h-4 w-4" />
              {lang === "hi" ? "फसल बेचें" : "Sell My Crop"}
            </button>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "hi" : "en")}
            className="inline-flex items-center gap-1 rounded-full border border-[#E8E2D5] bg-[#F5F1E8] px-2.5 py-1.5 text-xs font-semibold text-[#4D7055]"
          >
            <Languages className="h-3.5 w-3.5" />
            {lang === "en" ? "हिंदी" : "EN"}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E8E2D5] bg-white text-[#1C271E] transition-colors hover:bg-[#F5F1E8]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E8E2D5] bg-[#FBF9F4] px-6 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium text-[#5C665D] transition-colors hover:bg-[#F3EFE6] hover:text-[#1C271E]"
              >
                {link.label}
              </Link>
            ))}

            {user ? (
              <div className="mt-1 flex items-center justify-between rounded-xl border border-[#E8E2D5] bg-white px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-[#4D7055]" />
                  <span className="text-xs font-semibold text-[#1C271E]">
                    {user.businessName || user.name}
                  </span>
                  <span className="rounded bg-[#EAF1EC] px-1.5 py-0.5 text-[10px] font-bold text-[#2D5A3A]">
                    {roleBadgeLabel}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#B85343]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  {lang === "hi" ? "लॉगआउट" : "Logout"}
                </button>
              </div>
            ) : (
              <Link
                href="/auth"
                onClick={() => setMobileOpen(false)}
                className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E8E2D5] bg-white px-4 py-2.5 text-sm font-semibold text-[#4D7055]"
              >
                <LogIn className="h-4 w-4" />
                {lang === "hi" ? "लॉगिन" : "Sign In"}
              </Link>
            )}

            {onSellCropClick && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onSellCropClick();
                }}
                className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#4D7055] px-4 py-2.5 text-sm font-semibold text-white"
              >
                <Plus className="h-4 w-4" />
                {lang === "hi" ? "फसल बेचें" : "Sell My Crop"}
              </button>
            )}
          </div>
        </div>
      )}
    </motion.header>
  );
}
