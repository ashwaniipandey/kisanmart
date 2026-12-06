"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  CheckCheck,
  X,
  ArrowUpRight,
  Handshake,
  Landmark,
  LogIn,
} from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";

export type NotificationCategory = "deal" | "scheme";

export interface NotificationItem {
  id: string;
  category: NotificationCategory;
  emoji: string;
  titleEn: string;
  titleHi: string;
  timeEn: string;
  timeHi: string;
  ctaEn: string;
  ctaHi: string;
  href: string;
  read: boolean;
}

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    category: "deal",
    emoji: "👁️",
    titleEn:
      "Kashi Annapurna Roller Flour Mills viewed your 50 Qtl Sharbati Wheat lot (14 mins ago).",
    titleHi:
      "काशी अन्नपूर्णा रोलर फ्लोर मिल्स ने आपका 50 क्विंटल शरबती गेहूं लॉट देखा (14 मिनट पहले)।",
    timeEn: "14 mins ago",
    timeHi: "14 मिनट पहले",
    ctaEn: "View Lot",
    ctaHi: "लॉट देखें",
    href: "/#marketplace",
    read: false,
  },
  {
    id: "notif-2",
    category: "deal",
    emoji: "💬",
    titleEn:
      "Vindhya Gola & Grain Traders submitted a counter bid of ₹2,540/Qtl for your lot.",
    titleHi:
      "विंध्य गोला एंड ग्रेन ट्रेडर्स ने आपके लॉट के लिए ₹2,540/क्विंटल का काउंटर ऑफर दिया।",
    timeEn: "32 mins ago",
    timeHi: "32 मिनट पहले",
    ctaEn: "View Offer",
    ctaHi: "ऑफर देखें",
    href: "/#marketplace",
    read: false,
  },
  {
    id: "notif-3",
    category: "deal",
    emoji: "🤝",
    titleEn:
      "Your listing '120 Qtl Paddy Grade-A' received an inquiry from Ghazipur Arhtiya.",
    titleHi:
      "आपकी लिस्टिंग '120 क्विंटल ग्रेड-A धान' पर गाज़ीपुर आढ़तिया से पूछताछ आई है।",
    timeEn: "1 hr ago",
    timeHi: "1 घंटे पहले",
    ctaEn: "Open Details",
    ctaHi: "विवरण खोलें",
    href: "/#marketplace",
    read: false,
  },
  {
    id: "notif-4",
    category: "scheme",
    emoji: "🏛️",
    titleEn:
      "UP Agriculture Dept: Subsidized DAP fertilizer quota released for Varanasi & Mirzapur.",
    titleHi:
      "यूपी कृषि विभाग: वाराणसी और मिर्जापुर के लिए सब्सिडी वाला DAP खाद कोटा जारी।",
    timeEn: "3 hrs ago",
    timeHi: "3 घंटे पहले",
    ctaEn: "Open Details",
    ctaHi: "विवरण खोलें",
    href: "/#locator",
    read: true,
  },
];

type DrawerTab = "all" | "deal" | "scheme";

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onMarkRead: (id: string) => void;
  onDismiss: (id: string) => void;
}

export default function NotificationDrawer({
  isOpen,
  onClose,
  notifications,
  onMarkAllRead,
  onMarkRead,
  onDismiss,
}: NotificationDrawerProps) {
  const router = useRouter();
  const { lang } = useLanguage();
  const { user } = useAuth();
  const isHi = lang === "hi";
  const [activeTab, setActiveTab] = useState<DrawerTab>("all");

  const filtered = useMemo(() => {
    if (!user) {
      return activeTab === "scheme"
        ? notifications.filter((n) => n.category === "scheme")
        : [];
    }
    if (activeTab === "all") return notifications;
    return notifications.filter((n) => n.category === activeTab);
  }, [notifications, activeTab, user]);

  const unreadCount = user ? notifications.filter((n) => !n.read).length : 0;

  const handleActionClick = (item: NotificationItem) => {
    onMarkRead(item.id);
    onClose();
    if (item.href.startsWith("/#")) {
      const targetId = item.href.replace("/#", "");
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      } else {
        router.push(item.href);
      }
    } else {
      router.push(item.href);
    }
    toast.info(isHi ? item.ctaHi : item.ctaEn);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[70] flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#080E0A]/45 backdrop-blur-sm"
          />

          {/* Slide-over Panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Notification Center"
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#E8E2D5] bg-[#FBF9F4] text-[#1C271E] shadow-2xl dark:border-[#1C2C20] dark:bg-[#080E0A] dark:text-[#F1F5F2]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E8E2D5] bg-white px-5 py-4 dark:border-[#1C2C20] dark:bg-[#0C150F]">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF1EC] text-[#4D7055] dark:bg-[#121F16] dark:text-[#34D399]">
                  <Bell className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-editorial text-base font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                    {isHi ? "सूचना केंद्र" : "Notification Center"}
                  </h2>
                  <p className="text-[11px] text-[#5C665D] dark:text-[#94A398]">
                    {!user
                      ? isHi
                        ? "सौदे की सूचनाओं के लिए साइन इन करें"
                        : "Sign in required for deal alerts"
                      : unreadCount > 0
                        ? isHi
                          ? `${unreadCount} अपठित सूचनाएं`
                          : `${unreadCount} unread updates`
                        : isHi
                          ? "सभी सूचनाएं पढ़ी जा चुकी हैं"
                          : "All caught up"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E8E2D5] bg-[#F5F1E8] px-2.5 py-1.5 text-[11px] font-semibold text-[#1C271E] transition-colors hover:border-[#4D7055] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2] dark:hover:border-[#34D399]"
                  >
                    <CheckCheck className="h-3.5 w-3.5 text-[#4D7055] dark:text-[#34D399]" />
                    {isHi ? "सभी पढ़ें" : "Mark All as Read"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close notifications"
                  className="rounded-xl border border-[#E8E2D5] bg-[#F5F1E8] p-2 text-[#5C665D] hover:text-[#1C271E] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#94A398] dark:hover:text-[#F1F5F2]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* 3 Tabs */}
            <div className="grid grid-cols-3 gap-1.5 border-b border-[#E8E2D5] bg-[#F5F1E8] p-2 dark:border-[#1C2C20] dark:bg-[#0F1912]">
              <button
                type="button"
                onClick={() => setActiveTab("all")}
                className={`rounded-xl py-2 text-xs font-semibold transition-all ${
                  activeTab === "all"
                    ? "bg-white text-[#1C271E] shadow-sm dark:bg-[#132219] dark:text-[#34D399]"
                    : "text-[#5C665D] hover:text-[#1C271E] dark:text-[#94A398] dark:hover:text-[#F1F5F2]"
                }`}
              >
                {isHi ? "सभी" : "All"}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("deal")}
                className={`inline-flex items-center justify-center gap-1 rounded-xl py-2 text-xs font-semibold transition-all ${
                  activeTab === "deal"
                    ? "bg-white text-[#1C271E] shadow-sm dark:bg-[#132219] dark:text-[#34D399]"
                    : "text-[#5C665D] hover:text-[#1C271E] dark:text-[#94A398] dark:hover:text-[#F1F5F2]"
                }`}
              >
                <Handshake className="h-3.5 w-3.5" />
                {isHi ? "सौदे" : "Deal Activity"}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("scheme")}
                className={`inline-flex items-center justify-center gap-1 rounded-xl py-2 text-xs font-semibold transition-all ${
                  activeTab === "scheme"
                    ? "bg-white text-[#1C271E] shadow-sm dark:bg-[#132219] dark:text-[#34D399]"
                    : "text-[#5C665D] hover:text-[#1C271E] dark:text-[#94A398] dark:hover:text-[#F1F5F2]"
                }`}
              >
                <Landmark className="h-3.5 w-3.5" />
                {isHi ? "सरकारी योजनाएं" : "Govt Schemes"}
              </button>
            </div>

            {/* Notification List */}
            <div className="custom-scrollbar flex-1 space-y-3 overflow-y-auto p-4">
              {!user && activeTab !== "scheme" ? (
                <div className="flex flex-col items-center rounded-2xl border border-[#E8E2D5] bg-white p-7 text-center shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF1EC] text-lg dark:bg-[#121F16]">
                    🔐
                  </div>
                  <h3 className="font-editorial mt-4 text-base font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                    {isHi ? "🔐 साइन इन आवश्यक है" : "🔐 Sign In Required"}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#5C665D] dark:text-[#94A398]">
                    {isHi
                      ? "किसने आपकी फसल देखी, लाइव काउंटर बोली और व्यक्तिगत मंडी अलर्ट देखने के लिए अपने किसान या व्यापारी खाते में साइन इन करें।"
                      : "Sign in to your farmer or trader account to track who viewed your crop lots, view live counter bids, and receive personalized mandi alerts."}
                  </p>
                  <Link
                    href="/auth"
                    onClick={onClose}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#4D7055] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#3E5C46] dark:bg-[#10B981] dark:text-[#052014] dark:hover:bg-[#34D399]"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    {isHi ? "साइन इन करें" : "Sign In"}
                  </Link>
                </div>
              ) : filtered.length === 0 ? (
                <div className="rounded-2xl border border-[#E8E2D5] bg-white p-8 text-center text-xs text-[#5C665D] dark:border-[#1C2C20] dark:bg-[#0C150F] dark:text-[#94A398]">
                  {isHi
                    ? "इस श्रेणी में कोई सूचना नहीं है।"
                    : "No notifications in this category."}
                </div>
              ) : (
                filtered.map((item) => (
                  <div
                    key={item.id}
                    className={`relative rounded-2xl border p-4 transition-all ${
                      item.read
                        ? "border-[#E8E2D5] bg-white/80 dark:border-[#1C2C20] dark:bg-[#0C150F]/80"
                        : "border-[#4D7055]/45 bg-white shadow-sm dark:border-[#10B981]/40 dark:bg-[#101C14]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <span className="mt-0.5 text-base">{item.emoji}</span>
                        <div>
                          <p className="text-xs leading-relaxed font-semibold text-[#1C271E] dark:text-[#F1F5F2]">
                            {isHi ? item.titleHi : item.titleEn}
                          </p>
                          <p className="mt-1 text-[10px] text-[#5C665D] dark:text-[#94A398]">
                            {isHi ? item.timeHi : item.timeEn}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onDismiss(item.id)}
                        aria-label="Dismiss notification"
                        className="shrink-0 rounded-lg p-1 text-[#7D887E] transition-colors hover:bg-[#F5F1E8] hover:text-[#B85343] dark:hover:bg-[#131E17]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-[#ECE7DC] pt-2.5 dark:border-[#1C2C20]">
                      {!item.read ? (
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#4D7055] dark:text-[#34D399]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#4D7055] dark:bg-[#34D399]" />
                          {isHi ? "नया अपडेट" : "Unread"}
                        </span>
                      ) : (
                        <span className="text-[10px] text-[#7D887E]">
                          {isHi ? "पठित" : "Read"}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => handleActionClick(item)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#EAF1EC] px-3 py-1 text-[11px] font-bold text-[#2D5A3A] transition-colors hover:bg-[#4D7055] hover:text-white dark:bg-[#122B1D] dark:text-[#34D399] dark:hover:bg-[#10B981] dark:hover:text-[#052014]"
                      >
                        {isHi ? item.ctaHi : item.ctaEn}
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
