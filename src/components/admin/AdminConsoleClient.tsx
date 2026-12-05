"use client";

import { useCallback, useEffect, useState } from "react";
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
} from "lucide-react";
import { toast } from "sonner";
import TopographicBackground from "@/components/layout/TopographicBackground";
import { useAuth } from "@/context/AuthContext";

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
}

interface AdminDealerRow {
  id: string;
  name: string;
  businessName: string | null;
  businessType: string | null;
  phone: string;
  email: string | null;
  district: string | null;
  pincode: string | null;
  verified: boolean;
}

interface AdminListingRow {
  id: string;
  farmerName: string;
  farmerPhone: string;
  cropName: string;
  variety: string | null;
  quantityQuintal: number;
  expectedPrice: number;
  imageUrl: string | null;
  village: string;
  district: string;
  status: string;
}

interface AdminProcurementRow {
  id: string;
  buyingPrice: number;
  minQuantityQtl: number;
  paymentTerms: string;
  commodity: { name: string; hindiName: string };
  buyer: {
    id: string;
    name: string;
    businessName: string | null;
    district: string | null;
  };
}

type AdminTab = "dealers" | "listings" | "rates";

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN").format(Math.round(value));
}

export default function AdminConsoleClient({
  adminName,
  adminEmail,
}: AdminConsoleClientProps) {
  const router = useRouter();
  const { logout } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>("dealers");
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<AdminStats>({
    totalFarmers: 0,
    registeredTraders: 0,
    verifiedTraders: 0,
    pendingVerifications: 0,
    totalListedCrops: 0,
    activeCropVolumeQtl: 0,
    activeProcurementVolumeQtl: 0,
  });
  const [dealers, setDealers] = useState<AdminDealerRow[]>([]);
  const [listings, setListings] = useState<AdminListingRow[]>([]);
  const [rates, setRates] = useState<AdminProcurementRow[]>([]);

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
        setStats(json.stats);
        setDealers(json.dealers ?? []);
        setListings(json.listings ?? []);
        setRates(json.procurementRates ?? []);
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

  const handleToggleVerify = async (dealer: AdminDealerRow) => {
    const nextVerified = !dealer.verified;
    setDealers((prev) =>
      prev.map((d) =>
        d.id === dealer.id ? { ...d, verified: nextVerified } : d
      )
    );

    try {
      const res = await fetch("/api/admin/actions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dealerId: dealer.id, verified: nextVerified }),
      });

      if (!res.ok) throw new Error("Failed");

      toast.success(
        nextVerified
          ? `Verified ${dealer.businessName || dealer.name}!`
          : `Revoked verification for ${dealer.businessName || dealer.name}.`
      );
      await loadAdminData();
    } catch {
      toast.error("Could not update dealer verification.");
      await loadAdminData();
    }
  };

  const handleDelete = async (
    targetType: "listing" | "procurement",
    id: string
  ) => {
    try {
      const res = await fetch(
        `/api/admin/actions?type=${targetType}&id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("Failed");

      toast.success(
        targetType === "listing"
          ? "Crop listing deleted by moderator."
          : "Dealer procurement bid deleted."
      );
      await loadAdminData();
    } catch {
      toast.error("Failed to remove record.");
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#FBF9F4] px-6 py-8 text-[#1C271E] lg:px-12">
      <TopographicBackground />
      <div className="relative z-10 mx-auto w-full max-w-[1536px]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#E8E2D5] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDF6EC] text-[#C08436]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-editorial text-xl font-bold text-[#1C271E] sm:text-2xl">
                  KisanMart Moderation &amp; Admin Console
                </h1>
                <span className="rounded-full bg-[#FDF3F1] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#B85343] uppercase">
                  Restricted
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#5C665D]">
                Signed in as {adminName} ({adminEmail ?? "ADMIN"})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={loadAdminData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E2D5] bg-[#F5F1E8] px-3.5 py-2 text-xs font-semibold text-[#1C271E] hover:bg-[#ECE6D8]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#B85343] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Top KPI Metrics */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#E8E2D5] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-[#5C665D]">
              <span>Total Registered Farmers</span>
              <Users className="h-4 w-4 text-[#4D7055]" />
            </div>
            <p className="mt-2 text-3xl font-bold text-[#1C271E] tabular-nums">
              {stats.totalFarmers}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E8E2D5] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-[#5C665D]">
              <span>Verified Golas &amp; Mills</span>
              <Store className="h-4 w-4 text-[#4D7055]" />
            </div>
            <p className="mt-2 text-3xl font-bold text-[#2D5A3A] tabular-nums">
              {stats.verifiedTraders}
              <span className="ml-1.5 text-sm font-normal text-[#7D887E]">
                / {stats.registeredTraders}
              </span>
            </p>
          </div>

          <div className="rounded-2xl border border-[#E8E2D5] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-[#5C665D]">
              <span>Active Crop Volume</span>
              <Wheat className="h-4 w-4 text-[#4D7055]" />
            </div>
            <p className="mt-2 text-3xl font-bold text-[#1C271E] tabular-nums">
              {stats.activeCropVolumeQtl}{" "}
              <span className="text-sm font-normal text-[#7D887E]">Qtl</span>
            </p>
          </div>

          <div className="rounded-2xl border border-[#C08436]/35 bg-[#FDF6EC] p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-[#9A6623]">
              <span>Pending Trader Verifications</span>
              <AlertTriangle className="h-4 w-4 text-[#C08436]" />
            </div>
            <p className="mt-2 text-3xl font-bold text-[#9A6623] tabular-nums">
              {stats.pendingVerifications}
            </p>
          </div>
        </div>

        {/* Moderation Tabs */}
        <div className="mt-8 flex flex-wrap gap-2 rounded-2xl border border-[#E8E2D5] bg-white p-2 shadow-sm">
          <button
            type="button"
            onClick={() => setActiveTab("dealers")}
            className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-500 sm:text-sm ${
              activeTab === "dealers"
                ? "bg-[#4D7055] text-white"
                : "text-[#5C665D] hover:bg-[#F5F1E8] hover:text-[#1C271E]"
            }`}
          >
            Trader Verification
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("listings")}
            className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-500 sm:text-sm ${
              activeTab === "listings"
                ? "bg-[#4D7055] text-white"
                : "text-[#5C665D] hover:bg-[#F5F1E8] hover:text-[#1C271E]"
            }`}
          >
            Listing Moderation
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("rates")}
            className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-500 sm:text-sm ${
              activeTab === "rates"
                ? "bg-[#4D7055] text-white"
                : "text-[#5C665D] hover:bg-[#F5F1E8] hover:text-[#1C271E]"
            }`}
          >
            Dealer Rates
          </button>
        </div>

        {/* Tab Content */}
        <div className="mt-6 rounded-3xl border border-[#E8E2D5] bg-white p-5 shadow-sm sm:p-6">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm text-[#4D7055]">
              <Loader2 className="h-5 w-5 animate-spin" />
              Loading moderation records...
            </div>
          ) : activeTab === "dealers" ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#ECE7DC] text-[11px] tracking-wider text-[#7D887E] uppercase">
                    <th className="pr-4 pb-3">Business Name</th>
                    <th className="pr-4 pb-3">Type</th>
                    <th className="pr-4 pb-3">Contact</th>
                    <th className="pr-4 pb-3">District / Pin</th>
                    <th className="pr-4 pb-3">Status</th>
                    <th className="pb-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE7DC]">
                  {dealers.map((dealer) => (
                    <tr key={dealer.id} className="hover:bg-[#FAFAF7]">
                      <td className="py-3.5 pr-4 font-bold text-[#1C271E]">
                        {dealer.businessName || dealer.name}
                      </td>
                      <td className="py-3.5 pr-4 text-[#5C665D]">
                        {dealer.businessType || "GOLA_TRADER"}
                      </td>
                      <td className="py-3.5 pr-4 text-[#5C665D] tabular-nums">
                        {dealer.phone}
                      </td>
                      <td className="py-3.5 pr-4 text-[#5C665D]">
                        {dealer.district || "—"} ({dealer.pincode || "—"})
                      </td>
                      <td className="py-3.5 pr-4">
                        {dealer.verified ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF1EC] px-2.5 py-0.5 text-[10px] font-bold text-[#2D5A3A]">
                            <BadgeCheck className="h-3 w-3" />
                            Verified
                          </span>
                        ) : (
                          <span className="rounded-full bg-[#FDF6EC] px-2.5 py-0.5 text-[10px] font-bold text-[#9A6623]">
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleVerify(dealer)}
                          className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all duration-500 ${
                            dealer.verified
                              ? "bg-[#FDF3F1] text-[#B85343] hover:bg-[#B85343] hover:text-white"
                              : "bg-[#4D7055] text-white hover:bg-[#3E5C46]"
                          }`}
                        >
                          {dealer.verified
                            ? "Revoke"
                            : "Verify Trader"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : activeTab === "listings" ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#ECE7DC] text-[11px] tracking-wider text-[#7D887E] uppercase">
                    <th className="pr-4 pb-3">Crop &amp; Photo</th>
                    <th className="pr-4 pb-3">Farmer &amp; Phone</th>
                    <th className="pr-4 pb-3">Location</th>
                    <th className="pr-4 pb-3">Price / Qty</th>
                    <th className="pb-3 text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE7DC]">
                  {listings.map((item) => (
                    <tr key={item.id} className="hover:bg-[#FAFAF7]">
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          {item.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.imageUrl}
                              alt={item.cropName}
                              className="h-10 w-10 rounded-lg border border-[#E8E2D5] object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EAF1EC] text-[#4D7055]">
                              <Wheat className="h-4 w-4" />
                            </div>
                          )}
                          <div>
                            <p className="font-bold text-[#1C271E]">
                              {item.cropName}
                            </p>
                            <p className="text-[11px] text-[#7D887E]">
                              {item.variety || item.status}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-[#1C271E]">
                          {item.farmerName}
                        </p>
                        <p className="text-[11px] text-[#5C665D] tabular-nums">
                          {item.farmerPhone}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4 text-[#5C665D]">
                        {item.village}, {item.district}
                      </td>
                      <td className="py-3.5 pr-4 tabular-nums">
                        <span className="font-bold text-[#2D5A3A]">
                          ₹{formatINR(item.expectedPrice)}/Qtl
                        </span>
                        <p className="text-[11px] text-[#7D887E]">
                          {item.quantityQuintal} Qtl
                        </p>
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete("listing", item.id)}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#B85343] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete Listing
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#ECE7DC] text-[11px] tracking-wider text-[#7D887E] uppercase">
                    <th className="pr-4 pb-3">Dealer / Business</th>
                    <th className="pr-4 pb-3">Commodity</th>
                    <th className="pr-4 pb-3">Buying Rate</th>
                    <th className="pr-4 pb-3">Min Lot / Terms</th>
                    <th className="pb-3 text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE7DC]">
                  {rates.map((rate) => (
                    <tr key={rate.id} className="hover:bg-[#FAFAF7]">
                      <td className="py-3.5 pr-4">
                        <p className="font-bold text-[#1C271E]">
                          {rate.buyer.businessName || rate.buyer.name}
                        </p>
                        <p className="text-[11px] text-[#7D887E]">
                          {rate.buyer.district || "—"}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4 font-semibold text-[#2D5A3A]">
                        {rate.commodity.name} ({rate.commodity.hindiName})
                      </td>
                      <td className="py-3.5 pr-4 font-bold text-[#1C271E] tabular-nums">
                        ₹{formatINR(rate.buyingPrice)}/Qtl
                      </td>
                      <td className="py-3.5 pr-4 text-[#5C665D]">
                        {rate.minQuantityQtl} Qtl • {rate.paymentTerms}
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete("procurement", rate.id)}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#B85343] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
