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
  IndianRupee,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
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
    await logout();
    toast.success("Admin logged out.");
    router.push("/admin/login");
  };

  const handleToggleVerify = async (dealer: AdminDealerRow) => {
    const nextVerified = !dealer.verified;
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
    <div className="min-h-screen bg-[#020617] px-4 py-8 text-slate-100 sm:px-8">
      <div className="mx-auto w-full max-w-7xl 2xl:max-w-[1440px]">
        {/* Top Executive Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-amber-500/30 bg-slate-950/90 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-500/40 bg-amber-500/15 text-amber-400">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-white sm:text-2xl">
                  KisanMart Moderation & Admin Console
                </h1>
                <span className="rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-300">
                  Restricted
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-400">
                Signed in as {adminName} ({adminEmail ?? "ADMIN"})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={loadAdminData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:border-emerald-500/40 hover:text-emerald-300"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-xs font-semibold text-rose-300 transition-colors hover:bg-rose-500 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Top KPI Metrics */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Total Registered Farmers</span>
              <Users className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-2 font-mono text-3xl font-bold text-white">
              {stats.totalFarmers}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Verified Golas & Mills</span>
              <Store className="h-4 w-4 text-teal-400" />
            </div>
            <p className="mt-2 font-mono text-3xl font-bold text-emerald-400">
              {stats.verifiedTraders}
              <span className="ml-1.5 text-sm font-normal text-slate-500">
                / {stats.registeredTraders}
              </span>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Active Crop Volume</span>
              <Wheat className="h-4 w-4 text-emerald-300" />
            </div>
            <p className="mt-2 font-mono text-3xl font-bold text-white">
              {stats.activeCropVolumeQtl}{" "}
              <span className="text-sm font-normal text-slate-400">Qtl</span>
            </p>
          </div>

          <div className="rounded-2xl border border-amber-500/35 bg-amber-950/20 p-5">
            <div className="flex items-center justify-between text-xs text-amber-300">
              <span>Pending Trader Verifications</span>
              <AlertTriangle className="h-4 w-4 text-amber-400" />
            </div>
            <p className="mt-2 font-mono text-3xl font-bold text-amber-300">
              {stats.pendingVerifications}
            </p>
          </div>
        </div>

        {/* Moderation Tabs */}
        <div className="mt-8 flex flex-wrap gap-2 rounded-2xl border border-slate-800 bg-slate-950/90 p-2">
          <button
            type="button"
            onClick={() => setActiveTab("dealers")}
            className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-all sm:text-sm ${
              activeTab === "dealers"
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                : "text-slate-400 hover:text-white border border-transparent"
            }`}
          >
            व्यापारी सत्यापन (Trader Verification)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("listings")}
            className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-all sm:text-sm ${
              activeTab === "listings"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                : "text-slate-400 hover:text-white border border-transparent"
            }`}
          >
            फसल लिस्टिंग मॉडरेशन (Listing Moderation)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("rates")}
            className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-all sm:text-sm ${
              activeTab === "rates"
                ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                : "text-slate-400 hover:text-white border border-transparent"
            }`}
          >
            खरीद भाव मॉडरेशन (Dealer Rates)
          </button>
        </div>

        {/* Tab Content */}
        <div className="mt-6 rounded-3xl border border-slate-800 bg-slate-950/85 p-5 sm:p-6">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm text-emerald-300">
              <Loader2 className="h-5 w-5 animate-spin" />
              Loading moderation records...
            </div>
          ) : activeTab === "dealers" ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="pb-3 pr-4">Business Name</th>
                    <th className="pb-3 pr-4">Type</th>
                    <th className="pb-3 pr-4">Contact</th>
                    <th className="pb-3 pr-4">District / Pin</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {dealers.map((dealer) => (
                    <tr key={dealer.id} className="hover:bg-slate-900/40">
                      <td className="py-3.5 pr-4 font-semibold text-white">
                        {dealer.businessName || dealer.name}
                      </td>
                      <td className="py-3.5 pr-4 text-slate-300">
                        {dealer.businessType || "GOLA_TRADER"}
                      </td>
                      <td className="py-3.5 pr-4 font-mono text-slate-300">
                        {dealer.phone}
                      </td>
                      <td className="py-3.5 pr-4 text-slate-400">
                        {dealer.district || "—"} ({dealer.pincode || "—"})
                      </td>
                      <td className="py-3.5 pr-4">
                        {dealer.verified ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                            <BadgeCheck className="h-3 w-3" />
                            Verified
                          </span>
                        ) : (
                          <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-300">
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleVerify(dealer)}
                          className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                            dealer.verified
                              ? "border border-rose-500/40 bg-rose-500/15 text-rose-300 hover:bg-rose-500 hover:text-white"
                              : "border border-emerald-500/40 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500 hover:text-slate-950"
                          }`}
                        >
                          {dealer.verified
                            ? "Revoke"
                            : "Verify Trader / सत्यापन करें"}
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
                  <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="pb-3 pr-4">Crop & Photo</th>
                    <th className="pb-3 pr-4">Farmer & Phone</th>
                    <th className="pb-3 pr-4">Location</th>
                    <th className="pb-3 pr-4">Price / Qty</th>
                    <th className="pb-3 text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {listings.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-900/40">
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          {item.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.imageUrl}
                              alt={item.cropName}
                              className="h-10 w-10 rounded-lg border border-slate-700 object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-emerald-400">
                              <Wheat className="h-4 w-4" />
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-white">
                              {item.cropName}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {item.variety || item.status}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4">
                        <p className="font-medium text-slate-200">
                          {item.farmerName}
                        </p>
                        <p className="font-mono text-[11px] text-slate-400">
                          {item.farmerPhone}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4 text-slate-400">
                        {item.village}, {item.district}
                      </td>
                      <td className="py-3.5 pr-4 font-mono">
                        <span className="inline-flex items-center font-bold text-emerald-400">
                          <IndianRupee className="h-3 w-3" />
                          {formatINR(item.expectedPrice)}/Qtl
                        </span>
                        <p className="text-[11px] text-slate-400">
                          {item.quantityQuintal} Qtl
                        </p>
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete("listing", item.id)}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500 hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete Listing / हटाएं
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
                  <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="pb-3 pr-4">Dealer / Business</th>
                    <th className="pb-3 pr-4">Commodity</th>
                    <th className="pb-3 pr-4">Buying Rate</th>
                    <th className="pb-3 pr-4">Min Lot / Terms</th>
                    <th className="pb-3 text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {rates.map((rate) => (
                    <tr key={rate.id} className="hover:bg-slate-900/40">
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-white">
                          {rate.buyer.businessName || rate.buyer.name}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {rate.buyer.district || "—"}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4 font-semibold text-emerald-300">
                        {rate.commodity.name} ({rate.commodity.hindiName})
                      </td>
                      <td className="py-3.5 pr-4 font-mono font-bold text-white">
                        ₹{formatINR(rate.buyingPrice)}/Qtl
                      </td>
                      <td className="py-3.5 pr-4 text-slate-400">
                        {rate.minQuantityQtl} Qtl • {rate.paymentTerms}
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete("procurement", rate.id)}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500 hover:text-white"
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
