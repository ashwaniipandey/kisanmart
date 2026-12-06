"use client";

import { useEffect, useRef, useState } from "react";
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
  Sun,
  Moon,
  Leaf,
  Bell,
} from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import LiveMarketTicker from "@/components/LiveMarketTicker";
import NotificationDrawer, {
  INITIAL_NOTIFICATIONS,
  type NotificationItem,
} from "@/components/NotificationDrawer";

interface NavbarProps {
  onSellCropClick?: () => void;
}

type NavSectionId =
  | "live-mandis"
  | "ai-forecast"
  | "marketplace"
  | "market-trends";

export default function Navbar({ onSellCropClick }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const { user, loading: authLoading, logout } = useAuth();
  const unreadCount = user ? notifications.filter((n) => !n.read).length : 0;
  const pathname = usePathname();
  const { lang, setLang, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const [activeNav, setActiveNav] = useState<NavSectionId>(
    pathname === "/market-trends" ? "market-trends" : "live-mandis"
  );
  const scrollLockUntilRef = useRef<number>(0);

  const navLinks: {
    id: NavSectionId;
    label: string;
    href: string;
    targetId?: string;
  }[] = [
    {
      id: "live-mandis",
      label: t.nav.liveMandis,
      href: "/#live-mandis",
      targetId: "live-mandis",
    },
    {
      id: "ai-forecast",
      label: t.nav.aiForecast,
      href: "/#ai-forecast",
      targetId: "ai-forecast",
    },
    {
      id: "marketplace",
      label: t.nav.marketplace,
      href: "/#marketplace",
      targetId: "marketplace",
    },
    {
      id: "market-trends",
      label: lang === "hi" ? "बाज़ार मूल्य रुझान" : "Market Trends",
      href: "/market-trends",
    },
  ];

  useEffect(() => {
    if (pathname === "/market-trends") {
      setActiveNav("market-trends");
      return;
    }

    const syncFromHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (hash === "ai-forecast") {
        setActiveNav("ai-forecast");
      } else if (hash === "marketplace") {
        setActiveNav("marketplace");
      } else if (hash === "live-mandis" || hash === "hero") {
        setActiveNav("live-mandis");
      } else if (pathname === "/") {
        setActiveNav("live-mandis");
      }
    };

    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [pathname]);

  useEffect(() => {
    if (pathname !== "/") return;

    const sectionIds: Exclude<NavSectionId, "market-trends">[] = [
      "live-mandis",
      "ai-forecast",
      "marketplace",
    ];

    const updateActiveByScroll = () => {
      if (Date.now() < scrollLockUntilRef.current) return;

      const offset = 160;
      let current: NavSectionId = "live-mandis";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= offset) {
          current = id;
        }
      }
      setActiveNav(current);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < scrollLockUntilRef.current) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              Math.abs(a.boundingClientRect.top) -
              Math.abs(b.boundingClientRect.top)
          );
        if (visible.length > 0) {
          const id = visible[0].target.id as NavSectionId;
          if (sectionIds.includes(id as Exclude<NavSectionId, "market-trends">)) {
            setActiveNav(id);
          }
        }
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0, 0.15, 0.4] }
    );

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    window.addEventListener("scroll", updateActiveByScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateActiveByScroll);
    };
  }, [pathname]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    link: (typeof navLinks)[number]
  ) => {
    setMobileOpen(false);
    if (link.targetId && pathname === "/") {
      e.preventDefault();
      scrollLockUntilRef.current = Date.now() + 750;
      setActiveNav(link.id);
      window.history.pushState(null, "", link.href);
      document
        .getElementById(link.targetId)
        ?.scrollIntoView({ behavior: "smooth" });
    } else if (link.id === "market-trends") {
      setActiveNav("market-trends");
    }
  };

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
    <>
      <motion.header
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 right-0 left-0 z-50 border-b border-[#E8E2D5] bg-[#FBF9F4]/90 backdrop-blur-md transition-colors duration-300 dark:border-[#1C2C20] dark:bg-[#080E0A]/90"
      >
        <LiveMarketTicker />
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
            const isActive = activeNav === link.id;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={(e) => handleNavClick(e, link)}
                className={`border-b-2 py-1.5 text-sm transition-colors duration-300 ${
                  isActive
                    ? "border-[#4D7055] font-semibold text-[#4D7055] dark:border-[#34D399] dark:text-[#34D399]"
                    : "border-transparent font-medium text-[#5C665D] hover:text-[#1C271E] dark:text-[#94A398] dark:hover:text-[#F1F5F2]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Desktop Controls */}
        <div className="hidden items-center gap-2.5 md:flex">
          {/* Notification Bell */}
          <button
            type="button"
            onClick={() => setNotifOpen(true)}
            aria-label={lang === "hi" ? "सूचनाएं" : "Open Notifications"}
            className="relative flex h-10 w-10 items-center justify-center rounded-2xl border border-[#E8E2D5] bg-[#F5F1E8] text-[#1C271E] shadow-sm transition-all duration-300 hover:scale-105 hover:border-[#4D7055] active:scale-95 dark:border-[#1C2C20] dark:bg-[#131E17] dark:text-[#F1F5F2] dark:hover:border-[#34D399]"
          >
            <Bell className="h-4 w-4 text-[#4D7055] dark:text-[#34D399]" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C08436] px-1 text-[10px] font-bold text-white shadow-sm">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C08436] opacity-50" />
                <span className="relative">{unreadCount}</span>
              </span>
            )}
          </button>

          {/* 3D Animated Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            title={isDark ? "Light Mode" : "Dark Mode"}
            className="relative flex h-10 w-10 items-center justify-center rounded-2xl border border-[#E8E2D5] bg-[#F5F1E8] p-2.5 shadow-sm transition-all duration-300 hover:scale-105 active:scale-95 dark:border-[#1C2C20] dark:bg-[#131E17]"
          >
            <span
              className={`relative flex h-5 w-5 items-center justify-center transition-transform duration-500 ease-out ${
                isDark ? "rotate-180" : "rotate-0"
              }`}
            >
              {isDark ? (
                <span className="relative inline-flex items-center justify-center text-[#34D399] drop-shadow-[0_0_8px_rgba(52,211,153,0.6)]">
                  <Moon className="h-4 w-4" />
                  <Leaf className="absolute -top-1 -right-1.5 h-2.5 w-2.5 text-[#10B981]" />
                </span>
              ) : (
                <Sun className="h-4 w-4 text-[#C08436]" />
              )}
            </span>
          </button>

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
                <Link
                  href="/profile"
                  className="inline-flex items-center gap-2 rounded-lg transition-opacity hover:opacity-80"
                  title={lang === "hi" ? "प्रोफ़ाइल खोलें" : "Open Profile Hub"}
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EAF1EC] text-[10px] font-bold text-[#2D5A3A]">
                    {(user.businessName || user.name || "KM")
                      .slice(0, 2)
                      .toUpperCase()}
                  </span>
                  <span className="max-w-[110px] truncate text-xs font-semibold text-[#1C271E]">
                    {user.businessName || user.name}
                  </span>
                  <span className="rounded-md bg-[#EAF1EC] px-1.5 py-0.5 text-[10px] font-bold text-[#2D5A3A]">
                    {roleBadgeLabel}
                  </span>
                </Link>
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
            onClick={() => setNotifOpen(true)}
            aria-label={lang === "hi" ? "सूचनाएं" : "Open Notifications"}
            className="relative flex h-9 w-9 items-center justify-center rounded-2xl border border-[#E8E2D5] bg-[#F5F1E8] text-[#1C271E] shadow-sm transition-all duration-300 hover:scale-105 active:scale-95 dark:border-[#1C2C20] dark:bg-[#131E17]"
          >
            <Bell className="h-4 w-4 text-[#4D7055] dark:text-[#34D399]" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C08436] px-1 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className="flex h-9 w-9 items-center justify-center rounded-2xl border border-[#E8E2D5] bg-[#F5F1E8] p-2 shadow-sm transition-all duration-300 hover:scale-105 active:scale-95 dark:border-[#1C2C20] dark:bg-[#131E17]"
          >
            <span
              className={`inline-flex items-center justify-center transition-transform duration-500 ease-out ${
                isDark ? "rotate-180 text-[#34D399]" : "rotate-0 text-[#C08436]"
              }`}
            >
              {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </span>
          </button>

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
            {navLinks.map((link) => {
              const isActive = activeNav === link.id;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link)}
                  className={`rounded-xl px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? "bg-[#EAF1EC] font-semibold text-[#4D7055] dark:bg-[#121F16] dark:text-[#34D399]"
                      : "font-medium text-[#5C665D] hover:bg-[#F3EFE6] hover:text-[#1C271E] dark:text-[#94A398] dark:hover:bg-[#131E17] dark:hover:text-[#F1F5F2]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            {user ? (
              <div className="mt-1 flex items-center justify-between rounded-xl border border-[#E8E2D5] bg-white px-3 py-2.5">
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2"
                >
                  <UserCheck className="h-4 w-4 text-[#4D7055]" />
                  <span className="text-xs font-semibold text-[#1C271E]">
                    {user.businessName || user.name}
                  </span>
                  <span className="rounded bg-[#EAF1EC] px-1.5 py-0.5 text-[10px] font-bold text-[#2D5A3A]">
                    {roleBadgeLabel}
                  </span>
                </Link>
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

      <NotificationDrawer
        isOpen={notifOpen}
        onClose={() => setNotifOpen(false)}
        notifications={notifications}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        onMarkRead={(id) =>
          setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n))
          )
        }
        onDismiss={(id) =>
          setNotifications((prev) => prev.filter((n) => n.id !== id))
        }
      />
    </>
  );
}
