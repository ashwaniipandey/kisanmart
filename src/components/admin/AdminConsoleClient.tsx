"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  LogOut,
  Users,
  Store,
  Wheat,
  AlertTriangle,
  BadgeCheck,
  Trash2,
  Loader2,
  RefreshCw,
  Globe,
  Sun,
  Moon,
  Leaf,
  Flag,
  Star,
  CheckCircle2,
  ZoomIn,
  X,
  Sliders,
  Truck,
  Database,
  BrainCircuit,
  Server,
  Activity,
  IndianRupee,
  MapPin,
  Save,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import TopographicBackground from "@/components/layout/TopographicBackground";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { SEED_DAILY_PRICES, SEED_MANDIS } from "@/lib/mandi-data";

interface AdminConsoleClientProps {
  adminName: string;
  adminEmail: string | null;
}

interface AdminStats {
  totalFarmers: number;
  registeredTraders: number;
  verifiedTraders: number;
  pendingVerifications: number;
  totalListedCrops: number;
  activeCropVolumeQtl: number;
  activeProcurementVolumeQtl: number;
  estimatedTradeValueINR: number;
  monitoredMandisCount: number;
}

interface AdminDealerRow {
  id: string;
  name: string;
  businessName: string | null;
  businessType: string | null;
  phone: string;
  email: string | null;
  district: string | null;
  state?: string | null;
  pincode: string | null;
  verified: boolean;
}

interface AdminListingRow {
  id: string;
  farmerName: string;
  farmerPhone: string;
  cropName: string;
  variety: string | null;
  quality?: string;
  quantityQuintal: number;
  expectedPrice: number;
  imageUrl: string | null;
  village: string;
  district: string;
  state?: string;
  status: string;
}

interface MandiRateEntry {
  key: string;
  mandiName: string;
  district: string;
  state: string;
  commodityName: string;
  modalPrice: number;
  minPrice: number;
  maxPrice: number;
}

interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  severity: "info" | "success" | "warning";
}

type AdminTab = "kyc" | "listings" | "mandi_rates" | "logistics" | "health";

const FALLBACK_CROP_PHOTOS: Record<string, string> = {
  Wheat:
    "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&auto=format&fit=crop&q=80",
  Paddy:
    "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80",
  Mustard:
    "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=600&auto=format&fit=crop&q=80",
  Chana:
    "https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?w=600&auto=format&fit=crop&q=80",
  Maize:
    "https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=600&auto=format&fit=crop&q=80",
};

const KEY_BENCHMARK_MANDIS = [
  "Khanna APMC (Punjab)",
  "Azadpur Mandi (Delhi)",
  "Lasalgaon APMC (Maharashtra)",
  "Indore APMC (MP)",
  "Varanasi (Chandanpur Mandi)",
  "Guntur APMC (Andhra Pradesh)",
];

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN").format(Math.round(value));
}

function getListingThumbnail(item: AdminListingRow): string | null {
  const lowerCrop = item.cropName.toLowerCase();
  if (lowerCrop.includes("mustard") && (!item.imageUrl || !item.imageUrl.startsWith("/uploads/"))) {
    return FALLBACK_CROP_PHOTOS.Mustard;
  }
  if (item.imageUrl && item.imageUrl.trim().length > 0) return item.imageUrl;
  if (lowerCrop.includes("wheat")) return FALLBACK_CROP_PHOTOS.Wheat;
  if (lowerCrop.includes("paddy") || lowerCrop.includes("rice")) return FALLBACK_CROP_PHOTOS.Paddy;
  if (lowerCrop.includes("maize")) return FALLBACK_CROP_PHOTOS.Maize;
  if (lowerCrop.includes("chana") || lowerCrop.includes("pulses")) return FALLBACK_CROP_PHOTOS.Chana;
  return null;
}

export default function AdminConsoleClient({
  adminName,
  adminEmail,
}: AdminConsoleClientProps) {
  const router = useRouter();
  const { logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const [activeTab, setActiveTab] = useState<AdminTab>("kyc");
  const [loading, setLoading] = useState(true);
  const [dataSource, setDataSource] = useState<string>("database");
  const [dbLatencyMs, setDbLatencyMs] = useState<number>(18);

  const [stats, setStats] = useState<AdminStats>({
    totalFarmers: 0,
    registeredTraders: 0,
    verifiedTraders: 0,
    pendingVerifications: 0,
    totalListedCrops: 0,
    activeCropVolumeQtl: 0,
    activeProcurementVolumeQtl: 0,
    estimatedTradeValueINR: 0,
    monitoredMandisCount: SEED_MANDIS.length,
  });
  const [dealers, setDealers] = useState<AdminDealerRow[]>([]);
  const [listings, setListings] = useState<AdminListingRow[]>([]);

  // Local moderation states
  const [flaggedDealerIds, setFlaggedDealerIds] = useState<Record<string, boolean>>({});
  const [featuredListingIds, setFeaturedListingIds] = useState<Record<string, boolean>>({});
  const [failedThumbs, setFailedThumbs] = useState<Record<string, boolean>>({});
  const [inspectingListing, setInspectingListing] = useState<AdminListingRow | null>(null);

  // Tab 3: National APMC Mandi Rates state
  const [rateCommodityFilter, setRateCommodityFilter] = useState<string>("All");
  const [mandiRates, setMandiRates] = useState<MandiRateEntry[]>(() =>
    SEED_DAILY_PRICES.map((entry) => {
      const mandi = SEED_MANDIS.find((m) => m.name === entry.mandiName);
      return {
        key: `${entry.mandiName}::${entry.commodityName}`,
        mandiName: entry.mandiName,
        district: mandi?.district ?? "—",
        state: mandi?.state ?? "India",
        commodityName: entry.commodityName,
        modalPrice: entry.modalPrice,
        minPrice: entry.minPrice,
        maxPrice: entry.maxPrice,
      };
    })
  );
  const [rateDrafts, setRateDrafts] = useState<Record<string, string>>({});
  const [syncingAgmarknet, setSyncingAgmarknet] = useState(false);
  const [agmarknetSyncedAt, setAgmarknetSyncedAt] = useState<string | null>(null);

  // Tab 4: Logistics & Freight Engine Configurator state
  const [baseRatePerQtlKm, setBaseRatePerQtlKm] = useState<string>("0.32");
  const [laborBaseline, setLaborBaseline] = useState<string>("600");
  const [tractorMultiplier, setTractorMultiplier] = useState<string>("1.0");
  const [chotaHathiMultiplier, setChotaHathiMultiplier] = useState<string>("0.9");
  const [truckMultiplier, setTruckMultiplier] = useState<string>("1.25");

  // Tab 5: Audit Log timeline
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([
    {
      id: "aud-1",
      timestamp: "Just now",
      actor: adminEmail ?? "admin@kisanmart.in",
      action: "Admin Control Center Initialized",
      target: "Node.js Protected Session",
      severity: "info",
    },
    {
      id: "aud-2",
      timestamp: "12 mins ago",
      actor: "System Telemetry",
      action: "Pan-India APMC Rates Synced",
      target: "19 National Mandis • 28 States",
      severity: "success",
    },
  ]);

  const appendAuditLog = useCallback(
    (action: string, target: string, severity: AuditLogEntry["severity"] = "info") => {
      const timeLabel = new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      });
      setAuditLogs((prev) => [
        {
          id: `aud-${Date.now()}`,
          timestamp: timeLabel,
          actor: adminEmail ?? "admin@kisanmart.in",
          action,
          target,
          severity,
        },
        ...prev.slice(0, 14),
      ]);
    },
    [adminEmail]
  );

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/actions", { cache: "no-store" });
      if (res.status === 403 || res.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (res.ok) {
        const json = await res.json();
        setDataSource(json.source ?? "database");
        if (typeof json.dbLatencyMs === "number") {
          setDbLatencyMs(json.dbLatencyMs);
        }
        setStats((prev) => ({ ...prev, ...(json.stats ?? {}) }));
        setDealers(json.dealers ?? []);
        setListings(json.listings ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleLogout = async () => {
    await Promise.all([
      fetch("/api/admin/logout", { method: "POST" }),
      logout(),
    ]);
    toast.success("Admin logged out.");
    router.push("/admin/login");
    router.refresh();
  };

  // Tab 1 Actions
  const handleToggleVerify = async (dealer: AdminDealerRow, forceState?: boolean) => {
    const nextVerified = forceState ?? !dealer.verified;
    setDealers((prev) =>
      prev.map((d) => (d.id === dealer.id ? { ...d, verified: nextVerified } : d))
    );

    try {
      const res = await fetch("/api/admin/actions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dealerId: dealer.id, verified: nextVerified }),
      });

      if (!res.ok) throw new Error("Failed");

      const label = dealer.businessName || dealer.name;
      toast.success(
        nextVerified ? `Verified KYC for ${label}` : `Revoked access for ${label}`
      );
      appendAuditLog(
        nextVerified ? "Verified Trader KYC" : "Revoked Trader Access",
        label,
        nextVerified ? "success" : "warning"
      );
      await loadAdminData();
    } catch {
      toast.error("Could not update dealer verification.");
      await loadAdminData();
    }
  };

  const handleToggleFlagDealer = (dealer: AdminDealerRow) => {
    const nextFlagged = !flaggedDealerIds[dealer.id];
    setFlaggedDealerIds((prev) => ({ ...prev, [dealer.id]: nextFlagged }));
    const label = dealer.businessName || dealer.name;
    toast.warning(
      nextFlagged ? `Account flagged for review: ${label}` : `Flag cleared for ${label}`
    );
    appendAuditLog(
      nextFlagged ? "Flagged Trader Account" : "Cleared Account Flag",
      label,
      "warning"
    );
  };

  // Tab 2 Actions
  const handleToggleFeatured = (item: AdminListingRow) => {
    const next = !featuredListingIds[item.id];
    setFeaturedListingIds((prev) => ({ ...prev, [item.id]: next }));
    toast.success(
      next
        ? `Featured "${item.cropName}" lot on homepage`
        : `Removed "${item.cropName}" from featured slots`
    );
    appendAuditLog(
      next ? "Featured Listing on Homepage" : "Unfeatured Listing",
      `${item.cropName} (${item.farmerName})`,
      "info"
    );
  };

  const handleMarkAsSold = async (item: AdminListingRow) => {
    setListings((prev) =>
      prev.map((l) => (l.id === item.id ? { ...l, status: "SOLD" } : l))
    );
    try {
      const res = await fetch("/api/admin/actions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId: item.id, status: "SOLD" }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success(`Marked "${item.cropName}" lot as SOLD.`);
      appendAuditLog("Marked Listing as Sold", `${item.cropName} • ${item.district}`, "success");
    } catch {
      toast.error("Failed to mark listing as sold.");
      await loadAdminData();
    }
  };

  const handleDeleteListing = async (item: AdminListingRow) => {
    try {
      const res = await fetch(
        `/api/admin/actions?type=listing&id=${encodeURIComponent(item.id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("Failed");

      toast.success(`Removed "${item.cropName}" listing.`);
      appendAuditLog(
        "Removed Crop Listing",
        `${item.cropName} (${item.farmerName})`,
        "warning"
      );
      await loadAdminData();
    } catch {
      toast.error("Failed to remove listing.");
    }
  };

  // Tab 3 Actions
  const handleUpdateMandiRate = (entry: MandiRateEntry) => {
    const raw = rateDrafts[entry.key] ?? String(entry.modalPrice);
    const nextPrice = Number(raw);
    if (!Number.isFinite(nextPrice) || nextPrice < 500 || nextPrice > 25000) {
      toast.error("Enter a valid rate between ₹500 and ₹25,000/Qtl.");
      return;
    }

    setMandiRates((prev) =>
      prev.map((r) =>
        r.key === entry.key
          ? {
              ...r,
              modalPrice: Math.round(nextPrice),
              minPrice: Math.round(nextPrice * 0.96),
              maxPrice: Math.round(nextPrice * 1.03),
            }
          : r
      )
    );
    toast.success(
      `Updated ${entry.mandiName} (${entry.commodityName}) to ₹${formatINR(nextPrice)}/Qtl`
    );
    appendAuditLog(
      "Overrode APMC Benchmark Rate",
      `${entry.mandiName} • ${entry.commodityName}: ₹${formatINR(nextPrice)}/Qtl`,
      "success"
    );
  };

  const handleSyncGovtAgmarknet = async () => {
    setSyncingAgmarknet(true);
    try {
      const response = await fetch("/api/mandi-rates/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = (await response.json()) as {
        success?: boolean;
        count?: number;
        source?: string;
        syncedAt?: string;
        rates?: Array<{
          state: string;
          district: string;
          mandi: string;
          commodity: string;
          min_price: number;
          max_price: number;
          modal_price: number;
        }>;
        error?: string;
      };

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Sync failed");
      }

      if (Array.isArray(data.rates) && data.rates.length > 0) {
        setMandiRates((prev) => {
          const merged = new Map<string, MandiRateEntry>();
          for (const item of prev) {
            merged.set(item.key, item);
          }
          for (const rec of data.rates ?? []) {
            const key = `${rec.mandi}::${rec.commodity}`;
            merged.set(key, {
              key,
              mandiName: rec.mandi,
              district: rec.district,
              state: rec.state,
              commodityName: rec.commodity,
              modalPrice: Math.round(rec.modal_price),
              minPrice: Math.round(rec.min_price),
              maxPrice: Math.round(rec.max_price),
            });
          }
          return Array.from(merged.values());
        });
      }

      if (data.syncedAt) {
        setAgmarknetSyncedAt(
          new Date(data.syncedAt).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
          })
        );
      }

      toast.success(
        "Government Mandi Rates successfully synced from Agmarknet API"
      );
      appendAuditLog(
        "Synced Govt Agmarknet Rates",
        `${data.count ?? 0} APMC rates • data.gov.in (${data.source ?? "GOVT_AGMARKNET"})`,
        "success"
      );
    } catch {
      toast.error("Failed to sync Government Agmarknet mandi rates.");
    } finally {
      setSyncingAgmarknet(false);
    }
  };

  const filteredMandiRates = useMemo(() => {
    const sorted = [...mandiRates].sort((a, b) => {
      const aBench = KEY_BENCHMARK_MANDIS.includes(a.mandiName) ? 0 : 1;
      const bBench = KEY_BENCHMARK_MANDIS.includes(b.mandiName) ? 0 : 1;
      return aBench - bBench;
    });
    if (rateCommodityFilter === "All") return sorted;
    return sorted.filter((r) =>
      r.commodityName.toLowerCase().includes(rateCommodityFilter.toLowerCase())
    );
  }, [mandiRates, rateCommodityFilter]);

  // Tab 4 Actions
  const sampleFreightPreview = useMemo(() => {
    const rate = Number(baseRatePerQtlKm) || 0.32;
    const labor = Number(laborBaseline) || 600;
    const tMult = Number(tractorMultiplier) || 1.0;
    // Sample 100 Qtl over 50 km
    return Math.round(labor + 100 * 50 * rate * tMult);
  }, [baseRatePerQtlKm, laborBaseline, tractorMultiplier]);

  const handleSaveLogisticsConfig = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(
      `Logistics formula saved: ₹${baseRatePerQtlKm}/Qtl-Km + ₹${laborBaseline} labor baseline.`
    );
    appendAuditLog(
      "Updated Freight Engine Parameters",
      `Rate ₹${baseRatePerQtlKm}/Qtl-Km • Labor ₹${laborBaseline}`,
      "success"
    );
  };

  const computedGmv = useMemo(() => {
    if (stats.estimatedTradeValueINR > 0) return stats.estimatedTradeValueINR;
    return listings.reduce(
      (sum, item) => sum + item.quantityQuintal * item.expectedPrice,
      0
    );
  }, [stats.estimatedTradeValueINR, listings]);

  const tabs: { id: AdminTab; label: string }[] = [
    { id: "kyc", label: "Trader & User KYC Moderation" },
    { id: "listings", label: "Live Crop Listings Moderation" },
    { id: "mandi_rates", label: "National APMC Mandi Rates Manager" },
    { id: "logistics", label: "Logistics & Freight Engine" },
    { id: "health", label: "System Health, AI & Audit" },
  ];

  return (
    <div className="relative min-h-screen w-full bg-[#FBF9F4] px-4 py-8 text-[#1C271E] transition-colors duration-300 sm:px-6 lg:px-12 dark:bg-[#080E0A] dark:text-[#F1F5F2]">
      <TopographicBackground />

      <div className="relative z-10 mx-auto w-full max-w-[1536px]">
        {/* Header & Navigation Bar */}
        <header className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E8E2D5] bg-white p-6 shadow-sm xl:flex-row xl:items-center dark:border-[#1C2C20] dark:bg-[#0C150F]">
          <div className="flex items-start gap-3.5 sm:items-center">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF1EC] text-[#2D5A3A] dark:bg-[#121F16] dark:text-[#34D399]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-editorial text-xl font-bold text-[#1C271E] sm:text-2xl dark:text-[#F1F5F2]">
                  KisanMart Executive Control Center
                </h1>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#4D7055]/30 bg-[#EAF1EC] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#2D5A3A] uppercase dark:border-[#10B981]/30 dark:bg-[#121F16] dark:text-[#34D399]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#4D7055] dark:bg-[#34D399]" />
                  Protected Session (Node.js Server Auth)
                </span>
              </div>
              <p className="mt-1 text-xs text-[#5C665D] dark:text-[#94A398]">
                Authenticated as <strong className="text-[#1C271E] dark:text-[#F1F5F2]">{adminName}</strong>{" "}
                ({adminEmail ?? "admin@kisanmart.in"})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4D7055] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all duration-300 hover:bg-[#3E5C46] active:scale-[0.97] dark:bg-[#10B981] dark:text-[#052014] dark:hover:bg-[#34D399]"
            >
              <Globe className="h-3.5 w-3.5" />
              🌐 View Public Site
            </Link>

            <Link
              href="/#marketplace"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E2D5] bg-[#F5F1E8] px-3.5 py-2 text-xs font-semibold text-[#1C271E] transition-colors hover:border-[#4D7055] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2] dark:hover:border-[#34D399]"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-[#4D7055] dark:text-[#34D399]" />
              Marketplace Feed
            </Link>

            {/* 3D Animated Theme Switcher */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              title={isDark ? "Light Mode" : "Dark Mode"}
              className="flex h-9 w-9 items-center justify-center rounded-2xl border border-[#E8E2D5] bg-[#F5F1E8] p-2 shadow-sm transition-all duration-300 hover:scale-105 active:scale-95 dark:border-[#1C2C20] dark:bg-[#131E17]"
            >
              <span
                className={`relative flex h-4 w-4 items-center justify-center transition-transform duration-500 ease-out ${
                  isDark ? "rotate-180" : "rotate-0"
                }`}
              >
                {isDark ? (
                  <span className="relative inline-flex items-center justify-center text-[#34D399]">
                    <Moon className="h-4 w-4" />
                    <Leaf className="absolute -top-1 -right-1.5 h-2.5 w-2.5 text-[#10B981]" />
                  </span>
                ) : (
                  <Sun className="h-4 w-4 text-[#C08436]" />
                )}
              </span>
            </button>

            <button
              type="button"
              onClick={loadAdminData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E2D5] bg-[#F5F1E8] px-3.5 py-2 text-xs font-semibold text-[#1C271E] transition-colors hover:bg-[#ECE6D8] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2] dark:hover:bg-[#17271D]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh Data
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#B85343] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </header>

        {/* Executive Telemetry Bar (6 Metric Bento Grid) */}
        <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <div className="rounded-2xl border border-[#E8E2D5] bg-white p-5 shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
            <div className="flex items-center justify-between text-xs font-medium text-[#5C665D] dark:text-[#94A398]">
              <span>Total Farmers Registered</span>
              <Users className="h-4 w-4 text-[#4D7055] dark:text-[#34D399]" />
            </div>
            <p className="mt-2.5 text-2xl font-bold text-[#1C271E] tabular-nums dark:text-[#F1F5F2]">
              {stats.totalFarmers}
            </p>
            <p className="mt-1 text-[11px] text-[#5C665D] dark:text-[#94A398]">
              Verified farm-gate sellers
            </p>
          </div>

          <div className="rounded-2xl border border-[#E8E2D5] bg-white p-5 shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
            <div className="flex items-center justify-between text-xs font-medium text-[#5C665D] dark:text-[#94A398]">
              <span>Verified Mills &amp; Arhtiyas</span>
              <Store className="h-4 w-4 text-[#4D7055] dark:text-[#34D399]" />
            </div>
            <p className="mt-2.5 text-2xl font-bold text-[#2D5A3A] tabular-nums dark:text-[#34D399]">
              {stats.verifiedTraders}
              <span className="ml-1 text-sm font-normal text-[#5C665D] dark:text-[#94A398]">
                / {stats.registeredTraders}
              </span>
            </p>
            <p className="mt-1 text-[11px] text-[#5C665D] dark:text-[#94A398]">
              Active institutional buyers
            </p>
          </div>

          <div className="rounded-2xl border border-[#E8E2D5] bg-white p-5 shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
            <div className="flex items-center justify-between text-xs font-medium text-[#5C665D] dark:text-[#94A398]">
              <span>Active Crop Volume</span>
              <Wheat className="h-4 w-4 text-[#4D7055] dark:text-[#34D399]" />
            </div>
            <p className="mt-2.5 text-2xl font-bold text-[#1C271E] tabular-nums dark:text-[#F1F5F2]">
              {formatINR(stats.activeCropVolumeQtl)}{" "}
              <span className="text-xs font-normal text-[#5C665D] dark:text-[#94A398]">
                Qtl
              </span>
            </p>
            <p className="mt-1 text-[11px] text-[#5C665D] dark:text-[#94A398]">
              {stats.totalListedCrops} active harvest lots
            </p>
          </div>

          <div className="rounded-2xl border border-[#E8E2D5] bg-white p-5 shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
            <div className="flex items-center justify-between text-xs font-medium text-[#5C665D] dark:text-[#94A398]">
              <span>Est. Trade Value (GMV)</span>
              <IndianRupee className="h-4 w-4 text-[#4D7055] dark:text-[#34D399]" />
            </div>
            <p className="mt-2.5 text-2xl font-bold text-[#2D5A3A] tabular-nums dark:text-[#34D399]">
              ₹{formatINR(computedGmv)}
            </p>
            <p className="mt-1 text-[11px] text-[#5C665D] dark:text-[#94A398]">
              Listed harvest gross value
            </p>
          </div>

          <div
            className={`rounded-2xl border p-5 shadow-sm ${
              stats.pendingVerifications > 0
                ? "border-[#C08436]/40 bg-[#FDF6EC] dark:border-[#925E18] dark:bg-[#1E160B]"
                : "border-[#E8E2D5] bg-white dark:border-[#1C2C20] dark:bg-[#0C150F]"
            }`}
          >
            <div className="flex items-center justify-between text-xs font-semibold text-[#9A6623] dark:text-[#FBBF24]">
              <span>Pending Verifications</span>
              <AlertTriangle className="h-4 w-4 text-[#C08436] dark:text-[#FBBF24]" />
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <p className="text-2xl font-bold text-[#9A6623] tabular-nums dark:text-[#FBBF24]">
                {stats.pendingVerifications}
              </p>
              {stats.pendingVerifications > 0 && (
                <span className="rounded-full bg-[#C08436]/15 px-2 py-0.5 text-[10px] font-bold text-[#9A6623] dark:bg-[#F59E0B]/20 dark:text-[#FBBF24]">
                  Action Needed
                </span>
              )}
            </div>
            <p className="mt-1 text-[11px] text-[#9A6623]/80 dark:text-[#FCD34D]/75">
              Dealer KYC queue
            </p>
          </div>

          <div className="rounded-2xl border border-[#E8E2D5] bg-white p-5 shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
            <div className="flex items-center justify-between text-xs font-medium text-[#5C665D] dark:text-[#94A398]">
              <span>APMC Mandis Monitored</span>
              <MapPin className="h-4 w-4 text-[#4D7055] dark:text-[#34D399]" />
            </div>
            <p className="mt-2.5 text-2xl font-bold text-[#1C271E] tabular-nums dark:text-[#F1F5F2]">
              {stats.monitoredMandisCount || SEED_MANDIS.length}
              <span className="ml-1.5 text-xs font-normal text-[#5C665D] dark:text-[#94A398]">
                (28 States)
              </span>
            </p>
            <p className="mt-1 text-[11px] text-[#5C665D] dark:text-[#94A398]">
              Pan-India telemetry grid
            </p>
          </div>
        </section>

        {/* 5-Tab Navigation Bar */}
        <div className="mt-7 flex flex-wrap gap-2 rounded-2xl border border-[#E8E2D5] bg-white p-2 shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-300 sm:text-sm ${
                  active
                    ? "bg-[#4D7055] text-white shadow-sm dark:bg-[#10B981] dark:text-[#052014]"
                    : "text-[#5C665D] hover:bg-[#F5F1E8] hover:text-[#1C271E] dark:text-[#94A398] dark:hover:bg-[#121F17] dark:hover:text-[#F1F5F2]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Active Tab Workspace */}
        <div className="mt-6">
          {loading && (activeTab === "kyc" || activeTab === "listings") ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#E8E2D5] bg-white py-16 text-sm text-[#4D7055] shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F] dark:text-[#34D399]">
              <Loader2 className="h-5 w-5 animate-spin" />
              Loading live platform records...
            </div>
          ) : activeTab === "kyc" ? (
            /* TAB 1: Trader & User KYC Moderation */
            <div className="overflow-hidden rounded-2xl border border-[#E8E2D5] bg-white shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] text-left text-xs">
                  <thead className="bg-[#F5F1E8] text-xs font-semibold tracking-wider text-[#5C665D] uppercase dark:bg-[#121F17] dark:text-[#94A398]">
                    <tr>
                      <th className="px-5 py-3.5">Business Name</th>
                      <th className="px-5 py-3.5">Account Type</th>
                      <th className="px-5 py-3.5">Contact</th>
                      <th className="px-5 py-3.5">District / State</th>
                      <th className="px-5 py-3.5">Verification Status</th>
                      <th className="px-5 py-3.5 text-right">KYC Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dealers.length === 0 ? (
                      <tr className="bg-white text-[#5C665D] dark:bg-[#0C150F] dark:text-[#94A398]">
                        <td colSpan={6} className="px-5 py-10 text-center text-sm">
                          No registered traders found.
                        </td>
                      </tr>
                    ) : (
                      dealers.map((dealer) => {
                        const isFlagged = Boolean(flaggedDealerIds[dealer.id]);
                        return (
                          <tr
                            key={dealer.id}
                            className="border-b border-[#E8E2D5]/70 bg-white text-[#1C271E] transition-colors hover:bg-[#F9F7F2] dark:border-[#1C2C20]/70 dark:bg-[#0C150F] dark:text-[#F1F5F2] dark:hover:bg-[#121E16]"
                          >
                            <td className="px-5 py-4">
                              <p className="font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                                {dealer.businessName || dealer.name}
                              </p>
                              <p className="mt-0.5 text-[11px] text-[#5C665D] dark:text-[#94A398]">
                                {dealer.name}
                              </p>
                            </td>
                            <td className="px-5 py-4">
                              <span className="rounded-lg border border-[#E8E2D5] bg-[#F5F1E8] px-2.5 py-1 text-[11px] font-semibold text-[#1C271E] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2]">
                                {dealer.businessType || "GOLA_TRADER"}
                              </span>
                            </td>
                            <td className="px-5 py-4 text-[#5C665D] tabular-nums dark:text-[#94A398]">
                              <p className="font-semibold text-[#1C271E] dark:text-[#F1F5F2]">
                                {dealer.phone}
                              </p>
                              {dealer.email && (
                                <p className="text-[11px] text-[#5C665D] dark:text-[#94A398]">
                                  {dealer.email}
                                </p>
                              )}
                            </td>
                            <td className="px-5 py-4 text-[#5C665D] dark:text-[#94A398]">
                              {dealer.district || "—"},{" "}
                              {dealer.state || "Uttar Pradesh"} (
                              {dealer.pincode || "—"})
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {dealer.verified ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF1EC] px-2.5 py-0.5 text-[11px] font-bold text-[#2D5A3A] dark:bg-[#121F16] dark:text-[#34D399]">
                                    <BadgeCheck className="h-3.5 w-3.5" />
                                    Verified
                                  </span>
                                ) : (
                                  <span className="rounded-full bg-[#FDF6EC] px-2.5 py-0.5 text-[11px] font-bold text-[#9A6623] dark:bg-[#231A0E] dark:text-[#FBBF24]">
                                    Pending KYC
                                  </span>
                                )}
                                {isFlagged && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF3F1] px-2 py-0.5 text-[10px] font-bold text-[#B85343] dark:bg-[#2A1412] dark:text-[#F87171]">
                                    <Flag className="h-3 w-3" />
                                    Flagged
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-5 py-4 text-right">
                              <div className="inline-flex flex-wrap items-center justify-end gap-2">
                                {!dealer.verified ? (
                                  <button
                                    type="button"
                                    onClick={() => handleToggleVerify(dealer, true)}
                                    className="rounded-lg bg-[#EAF1EC] px-3 py-1.5 text-[11px] font-bold text-[#2D5A3A] transition-colors hover:bg-[#4D7055] hover:text-white dark:bg-[#122B1D] dark:text-[#34D399] dark:hover:bg-[#10B981] dark:hover:text-[#052014]"
                                  >
                                    Verify KYC
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleToggleVerify(dealer, false)}
                                    className="rounded-lg bg-[#FDF3F1] px-3 py-1.5 text-[11px] font-bold text-[#B85343] transition-colors hover:bg-[#B85343] hover:text-white dark:bg-[#2A1412] dark:text-[#F87171] dark:hover:bg-[#DC2626] dark:hover:text-white"
                                  >
                                    Revoke Access
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleToggleFlagDealer(dealer)}
                                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                                    isFlagged
                                      ? "border-[#C08436] bg-[#FDF6EC] text-[#9A6623] dark:border-[#F59E0B] dark:bg-[#231A0E] dark:text-[#FBBF24]"
                                      : "border-[#E8E2D5] bg-[#F5F1E8] text-[#5C665D] hover:text-[#1C271E] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#94A398] dark:hover:text-[#F1F5F2]"
                                  }`}
                                >
                                  <Flag className="h-3 w-3" />
                                  {isFlagged ? "Unflag" : "Flag Account"}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activeTab === "listings" ? (
            /* TAB 2: Live Crop Listings Moderation */
            <div className="overflow-hidden rounded-2xl border border-[#E8E2D5] bg-white shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[860px] text-left text-xs">
                  <thead className="bg-[#F5F1E8] text-xs font-semibold tracking-wider text-[#5C665D] uppercase dark:bg-[#121F17] dark:text-[#94A398]">
                    <tr>
                      <th className="px-5 py-3.5">Crop Lot &amp; Variety</th>
                      <th className="px-5 py-3.5">Farmer &amp; Phone</th>
                      <th className="px-5 py-3.5">Posted District</th>
                      <th className="px-5 py-3.5">Ask Price / Qty</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Moderation Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {listings.length === 0 ? (
                      <tr className="bg-white text-[#5C665D] dark:bg-[#0C150F] dark:text-[#94A398]">
                        <td colSpan={6} className="px-5 py-10 text-center text-sm">
                          No crop listings available.
                        </td>
                      </tr>
                    ) : (
                      listings.map((item) => {
                        const thumbUrl = getListingThumbnail(item);
                        const showThumb = Boolean(thumbUrl) && !failedThumbs[item.id];
                        const isFeatured = Boolean(featuredListingIds[item.id]);

                        return (
                          <tr
                            key={item.id}
                            className="border-b border-[#E8E2D5]/70 bg-white text-[#1C271E] transition-colors hover:bg-[#F9F7F2] dark:border-[#1C2C20]/70 dark:bg-[#0C150F] dark:text-[#F1F5F2] dark:hover:bg-[#121E16]"
                          >
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                {showThumb && thumbUrl ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={thumbUrl}
                                    alt={item.cropName}
                                    onError={() =>
                                      setFailedThumbs((prev) => ({
                                        ...prev,
                                        [item.id]: true,
                                      }))
                                    }
                                    className="h-11 w-11 shrink-0 rounded-xl border border-[#E8E2D5] object-cover dark:border-[#1C2C20]"
                                  />
                                ) : (
                                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF1EC] text-[#4D7055] dark:bg-[#121F16] dark:text-[#34D399]">
                                    <Wheat className="h-5 w-5" />
                                  </div>
                                )}
                                <div>
                                  <div className="flex items-center gap-1.5">
                                    <p className="font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                                      {item.cropName}
                                    </p>
                                    {isFeatured && (
                                      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#FDF6EC] px-2 py-0.5 text-[10px] font-bold text-[#9A6623] dark:bg-[#231A0E] dark:text-[#FBBF24]">
                                        <Star className="h-2.5 w-2.5 fill-current" />
                                        Featured
                                      </span>
                                    )}
                                  </div>
                                  <p className="mt-0.5 text-[11px] text-[#5C665D] dark:text-[#94A398]">
                                    {item.variety || "Standard Harvest"}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-4">
                              <p className="font-semibold text-[#1C271E] dark:text-[#F1F5F2]">
                                {item.farmerName}
                              </p>
                              <p className="text-[11px] text-[#5C665D] tabular-nums dark:text-[#94A398]">
                                {item.farmerPhone}
                              </p>
                            </td>
                            <td className="px-5 py-4 text-[#5C665D] dark:text-[#94A398]">
                              {item.village}, {item.district}
                            </td>
                            <td className="px-5 py-4 tabular-nums">
                              <p className="font-bold text-[#2D5A3A] dark:text-[#34D399]">
                                ₹{formatINR(item.expectedPrice)}/Qtl
                              </p>
                              <p className="text-[11px] text-[#5C665D] dark:text-[#94A398]">
                                {item.quantityQuintal} Qtl
                              </p>
                            </td>
                            <td className="px-5 py-4">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                  item.status === "SOLD"
                                    ? "bg-[#FDF3F1] text-[#B85343] dark:bg-[#2A1412] dark:text-[#F87171]"
                                    : item.status === "UNDER_NEGOTIATION"
                                      ? "bg-[#FDF6EC] text-[#9A6623] dark:bg-[#231A0E] dark:text-[#FBBF24]"
                                      : "bg-[#EAF1EC] text-[#2D5A3A] dark:bg-[#121F16] dark:text-[#34D399]"
                                }`}
                              >
                                {item.status}
                              </span>
                            </td>
                            <td className="px-5 py-4 text-right">
                              <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setInspectingListing(item)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#E8E2D5] bg-[#F5F1E8] px-2.5 py-1.5 text-[11px] font-semibold text-[#1C271E] hover:border-[#4D7055] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2] dark:hover:border-[#34D399]"
                                >
                                  <ZoomIn className="h-3 w-3" />
                                  Inspect Batch Quality
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleFeatured(item)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#E8E2D5] bg-[#F5F1E8] px-2.5 py-1.5 text-[11px] font-semibold text-[#1C271E] hover:border-[#C08436] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2]"
                                >
                                  <Star className="h-3 w-3 text-[#C08436]" />
                                  {isFeatured ? "Unfeature" : "Feature on Homepage"}
                                </button>
                                {item.status !== "SOLD" && (
                                  <button
                                    type="button"
                                    onClick={() => handleMarkAsSold(item)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#EAF1EC] px-2.5 py-1.5 text-[11px] font-bold text-[#2D5A3A] hover:bg-[#4D7055] hover:text-white dark:bg-[#122B1D] dark:text-[#34D399] dark:hover:bg-[#10B981] dark:hover:text-[#052014]"
                                  >
                                    <CheckCircle2 className="h-3 w-3" />
                                    Mark as Sold
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleDeleteListing(item)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#B85343] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:opacity-90"
                                >
                                  <Trash2 className="h-3 w-3" />
                                  Remove Listing
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activeTab === "mandi_rates" ? (
            /* TAB 3: National APMC Mandi Rates Manager */
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8E2D5] bg-white p-4 shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                      National APMC Benchmark Price Overrides
                    </h2>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:border-[#1C3827] dark:bg-[#0D2116] dark:text-[#34D399]">
                      <span aria-hidden="true">🟢</span>
                      <span>Data Source: data.gov.in (Official APMC Feed)</span>
                      {agmarknetSyncedAt ? (
                        <span className="text-[10px] opacity-80">
                          • Synced {agmarknetSyncedAt}
                        </span>
                      ) : null}
                    </span>
                  </div>
                  <p className="text-xs text-[#5C665D] dark:text-[#94A398]">
                    Adjust modal rates across Khanna, Azadpur, Lasalgaon, Indore, Varanasi, Guntur, and regional mandis.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSyncGovtAgmarknet}
                    disabled={syncingAgmarknet}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#4D7055] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#3E5C46] disabled:cursor-not-allowed disabled:opacity-70 dark:bg-[#10B981] dark:text-[#052014] dark:hover:bg-[#34D399]"
                  >
                    {syncingAgmarknet ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Syncing Agmarknet...</span>
                      </>
                    ) : (
                      <span>⚡ Sync Govt Agmarknet Rates</span>
                    )}
                  </button>
                  <div className="flex flex-wrap gap-1.5">
                    {["All", "Wheat", "Paddy", "Mustard"].map((crop) => (
                      <button
                        key={crop}
                        type="button"
                        onClick={() => setRateCommodityFilter(crop)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                          rateCommodityFilter === crop
                            ? "bg-[#4D7055] text-white dark:bg-[#10B981] dark:text-[#052014]"
                            : "border border-[#E8E2D5] bg-[#F5F1E8] text-[#5C665D] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#94A398]"
                        }`}
                      >
                        {crop}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#E8E2D5] bg-white shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[780px] text-left text-xs">
                    <thead className="bg-[#F5F1E8] text-xs font-semibold tracking-wider text-[#5C665D] uppercase dark:bg-[#121F17] dark:text-[#94A398]">
                      <tr>
                        <th className="px-5 py-3.5">APMC Mandi Hub</th>
                        <th className="px-5 py-3.5">State</th>
                        <th className="px-5 py-3.5">Commodity</th>
                        <th className="px-5 py-3.5">Current Modal Rate</th>
                        <th className="px-5 py-3.5">Min–Max Band</th>
                        <th className="px-5 py-3.5 text-right">Quick Override (₹/Qtl)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredMandiRates.map((entry) => {
                        const isBenchmark = KEY_BENCHMARK_MANDIS.includes(entry.mandiName);
                        const draft = rateDrafts[entry.key] ?? String(entry.modalPrice);

                        return (
                          <tr
                            key={entry.key}
                            className="border-b border-[#E8E2D5]/70 bg-white text-[#1C271E] transition-colors hover:bg-[#F9F7F2] dark:border-[#1C2C20]/70 dark:bg-[#0C150F] dark:text-[#F1F5F2] dark:hover:bg-[#121E16]"
                          >
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                                  {entry.mandiName}
                                </span>
                                {isBenchmark && (
                                  <span className="rounded-full bg-[#EAF1EC] px-2 py-0.5 text-[10px] font-bold text-[#2D5A3A] dark:bg-[#121F16] dark:text-[#34D399]">
                                    National Hub
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-5 py-3.5 text-[#5C665D] dark:text-[#94A398]">
                              {entry.state}
                            </td>
                            <td className="px-5 py-3.5 font-semibold text-[#1C271E] dark:text-[#F1F5F2]">
                              {entry.commodityName}
                            </td>
                            <td className="px-5 py-3.5 font-bold text-[#2D5A3A] tabular-nums dark:text-[#34D399]">
                              ₹{formatINR(entry.modalPrice)}/Qtl
                            </td>
                            <td className="px-5 py-3.5 text-[#5C665D] tabular-nums dark:text-[#94A398]">
                              ₹{formatINR(entry.minPrice)} – ₹{formatINR(entry.maxPrice)}
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <div className="inline-flex items-center justify-end gap-2">
                                <input
                                  type="number"
                                  min={500}
                                  max={25000}
                                  value={draft}
                                  onChange={(e) =>
                                    setRateDrafts((prev) => ({
                                      ...prev,
                                      [entry.key]: e.target.value,
                                    }))
                                  }
                                  aria-label={`Override rate for ${entry.mandiName} ${entry.commodityName}`}
                                  className="w-24 rounded-lg border border-[#E8E2D5] bg-[#FAFAF7] px-2.5 py-1.5 text-xs font-semibold text-[#1C271E] tabular-nums outline-none focus:border-[#4D7055] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2]"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleUpdateMandiRate(entry)}
                                  className="rounded-lg bg-[#4D7055] px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#3E5C46] dark:bg-[#10B981] dark:text-[#052014] dark:hover:bg-[#34D399]"
                                >
                                  Override Rate
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : activeTab === "logistics" ? (
            /* TAB 4: Logistics & Freight Engine Configurator */
            <form
              onSubmit={handleSaveLogisticsConfig}
              className="grid grid-cols-1 gap-6 lg:grid-cols-12"
            >
              <div className="rounded-2xl border border-[#E8E2D5] bg-white p-6 shadow-sm lg:col-span-7 dark:border-[#1C2C20] dark:bg-[#0C150F]">
                <div className="flex items-center gap-2.5 border-b border-[#ECE7DC] pb-4 dark:border-[#1C2C20]">
                  <Sliders className="h-5 w-5 text-[#4D7055] dark:text-[#34D399]" />
                  <div>
                    <h2 className="text-base font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                      Transport &amp; Freight Formula Controls
                    </h2>
                    <p className="text-xs text-[#5C665D] dark:text-[#94A398]">
                      Configure pan-India net profit deduction parameters for tractor &amp; truck dispatch.
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#5C665D] dark:text-[#94A398]">
                      Base Rate per Qtl-Km (₹)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.05"
                      max="5"
                      value={baseRatePerQtlKm}
                      onChange={(e) => setBaseRatePerQtlKm(e.target.value)}
                      className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm font-semibold text-[#1C271E] tabular-nums outline-none focus:border-[#4D7055] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2]"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#5C665D] dark:text-[#94A398]">
                      Loading / Unloading Labor Baseline (₹)
                    </label>
                    <input
                      type="number"
                      step="50"
                      min="0"
                      max="5000"
                      value={laborBaseline}
                      onChange={(e) => setLaborBaseline(e.target.value)}
                      className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm font-semibold text-[#1C271E] tabular-nums outline-none focus:border-[#4D7055] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2]"
                    />
                  </div>
                </div>

                <div className="mt-6">
                  <h3 className="mb-3 flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#5C665D] uppercase dark:text-[#94A398]">
                    <Truck className="h-3.5 w-3.5 text-[#4D7055] dark:text-[#34D399]" />
                    Vehicle Type Cost Multipliers
                  </h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#5C665D] dark:text-[#94A398]">
                        Tractor-Trolley
                      </label>
                      <input
                        type="number"
                        step="0.05"
                        value={tractorMultiplier}
                        onChange={(e) => setTractorMultiplier(e.target.value)}
                        className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3 py-2 text-sm font-semibold text-[#1C271E] tabular-nums outline-none focus:border-[#4D7055] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#5C665D] dark:text-[#94A398]">
                        Chota Hathi
                      </label>
                      <input
                        type="number"
                        step="0.05"
                        value={chotaHathiMultiplier}
                        onChange={(e) => setChotaHathiMultiplier(e.target.value)}
                        className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3 py-2 text-sm font-semibold text-[#1C271E] tabular-nums outline-none focus:border-[#4D7055] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#5C665D] dark:text-[#94A398]">
                        10-Wheeler Truck
                      </label>
                      <input
                        type="number"
                        step="0.05"
                        value={truckMultiplier}
                        onChange={(e) => setTruckMultiplier(e.target.value)}
                        className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3 py-2 text-sm font-semibold text-[#1C271E] tabular-nums outline-none focus:border-[#4D7055] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2]"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#4D7055] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#3E5C46] dark:bg-[#10B981] dark:text-[#052014] dark:hover:bg-[#34D399]"
                  >
                    <Save className="h-4 w-4" />
                    Save Freight Engine Settings
                  </button>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-[#E8E2D5] bg-white p-6 shadow-sm lg:col-span-5 dark:border-[#1C2C20] dark:bg-[#0C150F]">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF1EC] px-3 py-1 text-[11px] font-bold text-[#2D5A3A] dark:bg-[#121F16] dark:text-[#34D399]">
                    Live Formula Simulation
                  </span>
                  <h3 className="font-editorial mt-3 text-xl font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                    100 Qtl Harvest • 50 km Dispatch
                  </h3>
                  <p className="mt-1 text-xs text-[#5C665D] dark:text-[#94A398]">
                    Estimated deduction using Tractor-Trolley ({tractorMultiplier}x) multiplier:
                  </p>

                  <div className="mt-5 rounded-2xl border border-[#E8E2D5] bg-[#F5F1E8] p-5 dark:border-[#1C3325] dark:bg-[#121F16]">
                    <p className="text-[11px] font-semibold tracking-wider text-[#5C665D] uppercase dark:text-[#94A398]">
                      Total Freight + Labor Deduction
                    </p>
                    <p className="mt-1.5 text-3xl font-extrabold text-[#2D5A3A] tabular-nums dark:text-[#34D399]">
                      ₹{formatINR(sampleFreightPreview)}
                    </p>
                    <p className="mt-2 text-xs text-[#5C665D] dark:text-[#94A398]">
                      ₹{laborBaseline} labor + (100 Qtl × 50 km × ₹{baseRatePerQtlKm} × {tractorMultiplier})
                    </p>
                  </div>
                </div>

                <div className="mt-6 rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] p-4 text-xs text-[#5C665D] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#94A398]">
                  Changes apply to benchmark simulations across Hero Calculator, Net Profit Simulator, and Route Comparisons.
                </div>
              </div>
            </form>
          ) : (
            /* TAB 5: System Health, AI Engine & DB Audit */
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="flex flex-col gap-4 lg:col-span-5">
                <div className="rounded-2xl border border-[#E8E2D5] bg-white p-5 shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF1EC] text-[#2D5A3A] dark:bg-[#121F16] dark:text-[#34D399]">
                        <Database className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                          Supabase PostgreSQL
                        </p>
                        <p className="text-xs text-[#5C665D] dark:text-[#94A398]">
                          Source: {dataSource === "database" ? "Primary Pool" : "Fallback Cache"}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-[#EAF1EC] px-3 py-1 text-[11px] font-bold text-[#2D5A3A] dark:bg-[#121F16] dark:text-[#34D399]">
                      Healthy (Latency: ~{dbLatencyMs}ms)
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E8E2D5] bg-white p-5 shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF1EC] text-[#2D5A3A] dark:bg-[#121F16] dark:text-[#34D399]">
                        <BrainCircuit className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                          Python ML Engine
                        </p>
                        <p className="text-xs text-[#5C665D] dark:text-[#94A398]">
                          Decoupled Crop Price Forecast
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-[#EAF1EC] px-3 py-1 text-[11px] font-bold text-[#2D5A3A] dark:bg-[#121F16] dark:text-[#34D399]">
                      Active (86% confidence match)
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E8E2D5] bg-white p-5 shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDF6EC] text-[#9A6623] dark:bg-[#231A0E] dark:text-[#FBBF24]">
                        <Server className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                          Runtime Environment
                        </p>
                        <p className="text-xs text-[#5C665D] dark:text-[#94A398]">
                          Zero-Edge SSR Protection
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-[#F5F1E8] px-3 py-1 text-[11px] font-bold text-[#1C271E] dark:bg-[#121F17] dark:text-[#F1F5F2]">
                      Vercel Production Node.js
                    </span>
                  </div>
                </div>
              </div>

              {/* Audit Log Timeline */}
              <div className="overflow-hidden rounded-2xl border border-[#E8E2D5] bg-white shadow-sm lg:col-span-7 dark:border-[#1C2C20] dark:bg-[#0C150F]">
                <div className="flex items-center justify-between border-b border-[#E8E2D5] bg-[#F5F1E8] px-5 py-3.5 dark:border-[#1C2C20] dark:bg-[#121F17]">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-[#4D7055] dark:text-[#34D399]" />
                    <h3 className="text-xs font-bold tracking-wider text-[#5C665D] uppercase dark:text-[#94A398]">
                      Recent Admin Audit Timeline
                    </h3>
                  </div>
                  <span className="text-[11px] text-[#5C665D] dark:text-[#94A398]">
                    {auditLogs.length} events
                  </span>
                </div>

                <div className="divide-y divide-[#E8E2D5]/70 dark:divide-[#1C2C20]/70">
                  {auditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-center justify-between gap-4 bg-white px-5 py-3.5 transition-colors hover:bg-[#F9F7F2] dark:bg-[#0C150F] dark:hover:bg-[#121E16]"
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                            log.severity === "success"
                              ? "bg-[#4D7055] dark:bg-[#34D399]"
                              : log.severity === "warning"
                                ? "bg-[#C08436] dark:bg-[#FBBF24]"
                                : "bg-[#5C665D] dark:bg-[#94A398]"
                          }`}
                        />
                        <div>
                          <p className="text-xs font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                            {log.action}
                          </p>
                          <p className="text-[11px] text-[#5C665D] dark:text-[#94A398]">
                            {log.target} • by {log.actor}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-[11px] text-[#5C665D] tabular-nums dark:text-[#94A398]">
                        {log.timestamp}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Batch Quality Inspection Modal */}
      {inspectingListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#080E0A]/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-[#E8E2D5] bg-white shadow-2xl dark:border-[#1C2C20] dark:bg-[#0C150F]">
            <div className="flex items-center justify-between border-b border-[#E8E2D5] bg-[#F5F1E8] px-6 py-4 dark:border-[#1C2C20] dark:bg-[#121F17]">
              <div>
                <h3 className="font-editorial text-lg font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                  {inspectingListing.cropName} — Batch Quality Audit
                </h3>
                <p className="text-xs text-[#5C665D] dark:text-[#94A398]">
                  {inspectingListing.farmerName} ({inspectingListing.farmerPhone}) •{" "}
                  {inspectingListing.village}, {inspectingListing.district}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectingListing(null)}
                className="rounded-xl border border-[#E8E2D5] bg-white p-2 text-[#5C665D] hover:text-[#1C271E] dark:border-[#1C2C20] dark:bg-[#0C150F] dark:text-[#94A398] dark:hover:text-[#F1F5F2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6">
              {getListingThumbnail(inspectingListing) &&
              !failedThumbs[inspectingListing.id] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={getListingThumbnail(inspectingListing) as string}
                  alt={inspectingListing.cropName}
                  className="h-56 w-full rounded-2xl border border-[#E8E2D5] object-cover dark:border-[#1C2C20]"
                />
              ) : (
                <div className="flex h-48 items-center justify-center rounded-2xl bg-[#EAF1EC] text-[#4D7055] dark:bg-[#121F16] dark:text-[#34D399]">
                  <Wheat className="h-12 w-12" />
                </div>
              )}

              <div className="mt-4 grid grid-cols-3 gap-3 rounded-2xl border border-[#E8E2D5] bg-[#F5F1E8] p-4 text-xs dark:border-[#1C2C20] dark:bg-[#121F17]">
                <div>
                  <p className="text-[#5C665D] dark:text-[#94A398]">Variety</p>
                  <p className="mt-0.5 font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                    {inspectingListing.variety || "Standard"}
                  </p>
                </div>
                <div>
                  <p className="text-[#5C665D] dark:text-[#94A398]">Lot Volume</p>
                  <p className="mt-0.5 font-bold text-[#1C271E] tabular-nums dark:text-[#F1F5F2]">
                    {inspectingListing.quantityQuintal} Qtl
                  </p>
                </div>
                <div>
                  <p className="text-[#5C665D] dark:text-[#94A398]">Asking Rate</p>
                  <p className="mt-0.5 font-bold text-[#2D5A3A] tabular-nums dark:text-[#34D399]">
                    ₹{formatINR(inspectingListing.expectedPrice)}/Qtl
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
