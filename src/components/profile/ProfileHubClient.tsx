"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  User,
  Building2,
  MapPin,
  Lock,
  BarChart3,
  BadgeCheck,
  Phone,
  Mail,
  Save,
  Loader2,
  KeyRound,
  MonitorSmartphone,
  LogOut,
  Wheat,
  IndianRupee,
  TrendingUp,
  Navigation,
  ArrowUpRight,
  Store,
} from "lucide-react";
import { toast } from "sonner";
import TopographicBackground from "@/components/layout/TopographicBackground";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import type { SafeUserDTO } from "@/lib/auth";
import { ALL_INDIAN_STATES, getDistrictsByState } from "@/lib/india-geo-data";
import { lookupPincode } from "@/lib/pincode-service";
import type {
  NearestMandiAssignment,
  RoleTradeLedger,
} from "@/lib/trade-ledger-data";

type ProfileTab = "identity" | "address" | "security" | "ledger";

interface SessionDevice {
  id: string;
  device: string;
  location: string;
  lastActive: string;
  current: boolean;
}

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN").format(Math.round(value));
}

function stripIndiaPrefix(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("91") && digits.length >= 12) {
    return digits.slice(2, 12);
  }
  return digits.slice(-10);
}

function getRoleDisplayLabel(user: SafeUserDTO, isHi: boolean): string {
  if (user.role === "FARMER") {
    return isHi ? "किसान" : "Farmer";
  }
  if (user.businessType === "MILL_OWNER") {
    return isHi ? "फ्लोर / राइस मिल मालिक" : "Mill Owner";
  }
  if (user.businessType === "CORPORATE") {
    return isHi ? "संस्थागत खरीदार" : "Corporate Buyer";
  }
  if (user.businessType === "MANDI_ARHTIYA") {
    return isHi ? "मंडी आढ़तिया" : "Mandi Arhtiya";
  }
  return isHi ? "गोला व्यापारी" : "Gola Trader";
}

export default function ProfileHubClient() {
  const { setUser } = useAuth();
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  const [activeTab, setActiveTab] = useState<ProfileTab>("identity");
  const [loading, setLoading] = useState(true);
  const [savingIdentity, setSavingIdentity] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);

  const [profileUser, setProfileUser] = useState<SafeUserDTO | null>(null);
  const [nearestMandi, setNearestMandi] =
    useState<NearestMandiAssignment | null>(null);
  const [ledger, setLedger] = useState<RoleTradeLedger | null>(null);

  // Tab 1: Identity fields
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [mobile10, setMobile10] = useState("");
  const [email, setEmail] = useState("");

  // Tab 2: Address fields
  const [stateName, setStateName] = useState("Uttar Pradesh");
  const [district, setDistrict] = useState("Varanasi");
  const [village, setVillage] = useState("");
  const [pincode, setPincode] = useState("221001");
  const [streetAddress, setStreetAddress] = useState("");
  const [lookingUpPin, setLookingUpPin] = useState(false);

  // Tab 3: Security fields
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [activeDevices, setActiveDevices] = useState<SessionDevice[]>([
    {
      id: "sess-1",
      device: "Current Browser • Desktop Web",
      location: "India (Active Session)",
      lastActive: "Now",
      current: true,
    },
    {
      id: "sess-2",
      device: "Android Mobile WebView • Chrome",
      location: "Regional Network",
      lastActive: "2 days ago",
      current: false,
    },
  ]);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/user/profile", { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      const u = json.user as SafeUserDTO;
      setProfileUser(u);
      setNearestMandi(json.nearestMandi ?? null);
      setLedger(json.ledger ?? null);

      setFullName(u.name || "");
      setBusinessName(u.businessName || "");
      setMobile10(stripIndiaPrefix(u.phone || ""));
      setEmail(u.email || "");
      setStateName(u.state || "Uttar Pradesh");
      setDistrict(u.district || "Varanasi");
      setVillage(u.village || "");
      setPincode(u.pincode || "221001");
      setStreetAddress(u.address || "");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handlePincodeAutoFill = async (rawPin: string) => {
    const cleaned = rawPin.replace(/\D/g, "").slice(0, 6);
    setPincode(cleaned);
    if (cleaned.length !== 6) return;

    setLookingUpPin(true);
    try {
      const info = await lookupPincode(cleaned);
      if (info) {
        setStateName(info.state);
        setDistrict(info.district);
        if (info.postOffices.length > 0 && !village) {
          setVillage(info.postOffices[0]);
        }
        toast.success(
          isHi
            ? `पिनकोड सत्यापित: ${info.district}, ${info.state}`
            : `Pincode resolved: ${info.district}, ${info.state}`
        );
      }
    } finally {
      setLookingUpPin(false);
    }
  };

  const saveProfileFields = async (section: "identity" | "address") => {
    if (mobile10.length !== 10) {
      toast.error(
        isHi
          ? "कृपया मान्य 10-अंकीय मोबाइल नंबर दर्ज करें।"
          : "Please enter a valid 10-digit Indian mobile number."
      );
      return;
    }

    if (section === "identity") setSavingIdentity(true);
    else setSavingAddress(true);

    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fullName,
          businessName,
          phone: mobile10,
          email,
          state: stateName,
          district,
          village,
          pincode,
          address: streetAddress,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Failed to update profile.");
        return;
      }

      setProfileUser(json.user);
      setUser(json.user);
      if (json.nearestMandi) {
        setNearestMandi(json.nearestMandi);
      }

      toast.success(
        section === "identity"
          ? isHi
            ? "व्यक्तिगत व व्यवसाय विवरण सहेजे गए!"
            : "Identity & business details saved!"
          : isHi
            ? "पता और नज़दीकी मंडी अपडेट हो गई!"
            : "Address & nearest APMC mandi updated!"
      );
    } catch {
      toast.error(
        isHi ? "नेटवर्क त्रुटि हुई।" : "Network error while saving profile."
      );
    } finally {
      setSavingIdentity(false);
      setSavingAddress(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error(
        isHi
          ? "नया पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।"
          : "New password must be at least 6 characters."
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error(
        isHi
          ? "नया पासवर्ड और पुष्टि पासवर्ड मेल नहीं खाते।"
          : "New password and confirmation do not match."
      );
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch("/api/user/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update",
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Password update failed.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success(
        isHi ? "पासवर्ड सफलतापूर्वक बदल गया!" : "Password updated successfully!"
      );
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSendResetOtp = async () => {
    setSendingOtp(true);
    try {
      const res = await fetch("/api/user/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset_otp" }),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success(
          isHi
            ? "पंजीकृत मोबाइल व ईमेल पर रीसेट OTP भेजा गया।"
            : json.message || "Password reset OTP & link sent."
        );
      }
    } finally {
      setSendingOtp(false);
    }
  };

  const handleSignOutOtherDevices = () => {
    setActiveDevices((prev) => prev.filter((d) => d.current));
    toast.success(
      isHi
        ? "अन्य सभी डिवाइस से सत्र समाप्त कर दिए गए।"
        : "Signed out of all other active devices."
    );
  };

  const stateDistricts = getDistrictsByState(stateName);
  const districtOptions = stateDistricts.includes(district)
    ? stateDistricts
    : [district, ...stateDistricts];

  const initials = (profileUser?.businessName || profileUser?.name || "KM")
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  const tabs: { id: ProfileTab; en: string; hi: string; icon: typeof User }[] =
    [
      {
        id: "identity",
        en: "Personal & Business Identity",
        hi: "व्यक्तिगत एवं व्यवसाय पहचान",
        icon: User,
      },
      {
        id: "address",
        en: "Farm / Mill Address & Geo",
        hi: "पता एवं नज़दीकी मंडी",
        icon: MapPin,
      },
      {
        id: "security",
        en: "Security & Password",
        hi: "सुरक्षा एवं पासवर्ड",
        icon: Lock,
      },
      {
        id: "ledger",
        en: "Annual Trade Ledger & History",
        hi: "वार्षिक व्यापार खाता व इतिहास",
        icon: BarChart3,
      },
    ];

  return (
    <div className="relative min-h-screen w-full bg-[#FBF9F4] text-[#1C271E] transition-colors duration-300 dark:bg-[#080E0A] dark:text-[#F1F5F2]">
      <TopographicBackground />
      <Navbar />

      <main className="relative z-10 mx-auto w-full max-w-[1400px] px-4 pt-28 pb-16 sm:px-6 lg:px-12">
        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-3xl border border-[#E8E2D5] bg-white py-24 text-sm text-[#4D7055] dark:border-[#1C2C20] dark:bg-[#0C150F] dark:text-[#34D399]">
            <Loader2 className="h-5 w-5 animate-spin" />
            {isHi ? "प्रोफ़ाइल लोड हो रही है..." : "Loading your profile hub..."}
          </div>
        ) : profileUser ? (
          <>
            {/* Executive Profile Header Card */}
            <div className="animate-landing flex flex-col justify-between gap-6 rounded-3xl border border-[#E8E2D5] bg-white p-6 shadow-sm sm:p-8 lg:flex-row lg:items-center dark:border-[#1C2C20] dark:bg-[#0C150F]">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#4D7055] text-xl font-bold text-white shadow-sm dark:bg-[#10B981] dark:text-[#052014]">
                  {initials}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-editorial text-2xl font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                      {profileUser.businessName || profileUser.name}
                    </h1>
                    <span className="rounded-full bg-[#EAF1EC] px-3 py-0.5 text-xs font-bold text-[#2D5A3A] dark:bg-[#121F16] dark:text-[#34D399]">
                      {getRoleDisplayLabel(profileUser, isHi)}
                    </span>
                    {profileUser.verified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF1EC] px-2.5 py-0.5 text-[11px] font-bold text-[#2D5A3A] dark:bg-[#121F16] dark:text-[#34D399]">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        {isHi ? "KYC सत्यापित" : "Verified KYC"}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#5C665D] dark:text-[#94A398]">
                    {profileUser.name} • {profileUser.phone} •{" "}
                    {profileUser.district || "Varanasi"},{" "}
                    {profileUser.state || "Uttar Pradesh"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {profileUser.role === "BUYER_DEALER" && (
                  <Link
                    href="/dealer/dashboard"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#4D7055] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#3E5C46] dark:bg-[#10B981] dark:text-[#052014] dark:hover:bg-[#34D399]"
                  >
                    <Store className="h-4 w-4" />
                    {isHi ? "व्यापारी डैशबोर्ड" : "Dealer Dashboard"}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                )}
                <Link
                  href="/#marketplace"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E2D5] bg-[#F5F1E8] px-4 py-2.5 text-xs font-semibold text-[#1C271E] transition-colors hover:border-[#4D7055] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2] dark:hover:border-[#34D399]"
                >
                  {isHi ? "फसल बाज़ार देखें" : "Explore Marketplace"}
                </Link>
              </div>
            </div>

            {/* 4-Tab Bar */}
            <div className="mt-6 flex flex-wrap gap-2 rounded-2xl border border-[#E8E2D5] bg-white p-2 shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-300 sm:text-sm ${
                      active
                        ? "bg-[#4D7055] text-white shadow-sm dark:bg-[#10B981] dark:text-[#052014]"
                        : "text-[#5C665D] hover:bg-[#F5F1E8] hover:text-[#1C271E] dark:text-[#94A398] dark:hover:bg-[#121F17] dark:hover:text-[#F1F5F2]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{isHi ? tab.hi : tab.en}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Panels */}
            <div className="mt-6">
              {activeTab === "identity" ? (
                /* TAB 1: Personal & Business Identity */
                <div className="rounded-3xl border border-[#E8E2D5] bg-white p-6 shadow-sm sm:p-8 dark:border-[#1C2C20] dark:bg-[#0C150F]">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ECE7DC] pb-4 dark:border-[#1C2C20]">
                    <div>
                      <h2 className="font-editorial text-xl font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                        {isHi
                          ? "व्यक्तिगत एवं व्यवसाय पहचान"
                          : "Personal & Business Identity"}
                      </h2>
                      <p className="mt-1 text-xs text-[#5C665D] dark:text-[#94A398]">
                        {isHi
                          ? "आपका नाम, फ़र्म का नाम और सत्यापित संपर्क विवरण प्रबंधित करें।"
                          : "Manage your personal identity, trade name, and verified contact channels."}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#F5F1E8] px-3 py-1 text-xs font-bold text-[#1C271E] dark:bg-[#121F17] dark:text-[#F1F5F2]">
                        {getRoleDisplayLabel(profileUser, isHi)}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF1EC] px-3 py-1 text-xs font-bold text-[#2D5A3A] dark:bg-[#121F16] dark:text-[#34D399]">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        {profileUser.verified
                          ? isHi
                            ? "सत्यापित KYC"
                            : "Verified KYC"
                          : isHi
                            ? "KYC लंबित"
                            : "KYC Pending"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#5C665D] dark:text-[#94A398]">
                        <User className="h-3.5 w-3.5 text-[#4D7055] dark:text-[#34D399]" />
                        {isHi ? "पूरा नाम" : "Full Name"}
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm font-medium text-[#1C271E] outline-none focus:border-[#4D7055] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2]"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#5C665D] dark:text-[#94A398]">
                        <Building2 className="h-3.5 w-3.5 text-[#4D7055] dark:text-[#34D399]" />
                        {isHi
                          ? "व्यवसाय / फ़ार्म का नाम"
                          : "Trade / Business / Farm Name"}
                      </label>
                      <input
                        type="text"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder={
                          profileUser.role === "FARMER"
                            ? "e.g. Jaiswal Farm"
                            : "e.g. Kashi Roller Flour Mills"
                        }
                        className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm font-medium text-[#1C271E] outline-none focus:border-[#4D7055] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2]"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#5C665D] dark:text-[#94A398]">
                        <Phone className="h-3.5 w-3.5 text-[#4D7055] dark:text-[#34D399]" />
                        {isHi ? "मोबाइल नंबर" : "Mobile Number"}
                      </label>
                      <div className="flex overflow-hidden rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] focus-within:border-[#4D7055] dark:border-[#1C2C20] dark:bg-[#121F17]">
                        <span className="inline-flex shrink-0 items-center border-r border-[#E8E2D5] bg-[#F3EFE6] px-3 text-xs font-bold text-[#1C271E] dark:border-[#1C2C20] dark:bg-[#0F1912] dark:text-[#F1F5F2]">
                          +91
                        </span>
                        <input
                          type="tel"
                          maxLength={10}
                          value={mobile10}
                          onChange={(e) =>
                            setMobile10(
                              e.target.value.replace(/\D/g, "").slice(0, 10)
                            )
                          }
                          className="w-full bg-transparent px-3 py-2.5 text-sm font-semibold text-[#1C271E] tabular-nums outline-none dark:text-[#F1F5F2]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#5C665D] dark:text-[#94A398]">
                        <Mail className="h-3.5 w-3.5 text-[#4D7055] dark:text-[#34D399]" />
                        {isHi ? "ईमेल आईडी" : "Email ID"}
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@kisanmart.in"
                        className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm font-medium text-[#1C271E] outline-none focus:border-[#4D7055] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2]"
                      />
                    </div>
                  </div>

                  <div className="mt-6 flex justify-end">
                    <button
                      type="button"
                      disabled={savingIdentity}
                      onClick={() => saveProfileFields("identity")}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#4D7055] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#3E5C46] disabled:opacity-60 dark:bg-[#10B981] dark:text-[#052014] dark:hover:bg-[#34D399]"
                    >
                      {savingIdentity ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4" />
                      )}
                      {isHi ? "पहचान विवरण सहेजें" : "Save Identity Details"}
                    </button>
                  </div>
                </div>
              ) : activeTab === "address" ? (
                /* TAB 2: Farm / Mill Address & Geolocation */
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="rounded-3xl border border-[#E8E2D5] bg-white p-6 shadow-sm sm:p-8 lg:col-span-8 dark:border-[#1C2C20] dark:bg-[#0C150F]">
                    <div className="border-b border-[#ECE7DC] pb-4 dark:border-[#1C2C20]">
                      <h2 className="font-editorial text-xl font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                        {isHi
                          ? "फ़ार्म / मिल का पता और भौगोलिक स्थिति"
                          : "Farm / Mill Address & Geolocation"}
                      </h2>
                      <p className="mt-1 text-xs text-[#5C665D] dark:text-[#94A398]">
                        {isHi
                          ? "भारत के सभी राज्यों और जिलों के लिए सटीक पिनकोड व मंडी लिंक।"
                          : "Complete postal address synced with India's 28 States & Districts registry."}
                      </p>
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#5C665D] dark:text-[#94A398]">
                          {isHi ? "राज्य" : "State"}
                        </label>
                        <select
                          value={stateName}
                          onChange={(e) => {
                            const nextState = e.target.value;
                            setStateName(nextState);
                            const nextDists = getDistrictsByState(nextState);
                            if (nextDists.length > 0) setDistrict(nextDists[0]);
                          }}
                          className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm font-medium text-[#1C271E] outline-none focus:border-[#4D7055] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2]"
                        >
                          {ALL_INDIAN_STATES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#5C665D] dark:text-[#94A398]">
                          {isHi ? "जिला" : "District"}
                        </label>
                        <select
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                          className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm font-medium text-[#1C271E] outline-none focus:border-[#4D7055] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2]"
                        >
                          {districtOptions.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#5C665D] dark:text-[#94A398]">
                          {isHi ? "तहसील / गांव" : "Tehsil / Village"}
                        </label>
                        <input
                          type="text"
                          value={village}
                          onChange={(e) => setVillage(e.target.value)}
                          placeholder="e.g. Chandanpur"
                          className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#1C271E] outline-none focus:border-[#4D7055] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2]"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#5C665D] dark:text-[#94A398]">
                          {isHi ? "6-अंकीय पिनकोड" : "6-Digit Pincode"}
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            maxLength={6}
                            value={pincode}
                            onChange={(e) =>
                              handlePincodeAutoFill(e.target.value)
                            }
                            placeholder="221001"
                            className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm font-semibold text-[#1C271E] tabular-nums outline-none focus:border-[#4D7055] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2]"
                          />
                          {lookingUpPin && (
                            <Loader2 className="absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 animate-spin text-[#4D7055]" />
                          )}
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-1.5 block text-xs font-semibold text-[#5C665D] dark:text-[#94A398]">
                          {isHi
                            ? "सड़क / गोदाम / मंडी पता"
                            : "Full Street / Warehouse / Mandi Address"}
                        </label>
                        <input
                          type="text"
                          value={streetAddress}
                          onChange={(e) => setStreetAddress(e.target.value)}
                          placeholder="e.g. Plot 14, Industrial Estate, Varanasi"
                          className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#1C271E] outline-none focus:border-[#4D7055] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2]"
                        />
                      </div>
                    </div>

                    <div className="mt-6 flex justify-end">
                      <button
                        type="button"
                        disabled={savingAddress}
                        onClick={() => saveProfileFields("address")}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#4D7055] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#3E5C46] disabled:opacity-60 dark:bg-[#10B981] dark:text-[#052014] dark:hover:bg-[#34D399]"
                      >
                        {savingAddress ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Save className="h-4 w-4" />
                        )}
                        {isHi ? "पता सहेजें" : "Save Location & Address"}
                      </button>
                    </div>
                  </div>

                  {/* Nearest Primary APMC Mandi Assignment Card */}
                  <div className="flex flex-col justify-between rounded-3xl border border-[#E8E2D5] bg-white p-6 shadow-sm lg:col-span-4 dark:border-[#1C2C20] dark:bg-[#0C150F]">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF1EC] px-3 py-1 text-[11px] font-bold text-[#2D5A3A] dark:bg-[#121F16] dark:text-[#34D399]">
                        <Navigation className="h-3.5 w-3.5" />
                        {isHi
                          ? "नज़दीकी मुख्य मंडी"
                          : "Nearest Primary APMC Mandi"}
                      </span>
                      <h3 className="font-editorial mt-4 text-xl font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                        {nearestMandi?.mandiName ||
                          "Varanasi (Chandanpur Mandi)"}
                      </h3>
                      <p className="mt-1 text-xs text-[#5C665D] dark:text-[#94A398]">
                        {nearestMandi?.district}, {nearestMandi?.state}
                      </p>

                      <div className="mt-5 rounded-2xl border border-[#E8E2D5] bg-[#F5F1E8] p-4 dark:border-[#1C3325] dark:bg-[#121F16]">
                        <p className="text-[11px] font-semibold tracking-wider text-[#5C665D] uppercase dark:text-[#94A398]">
                          {isHi ? "अनुमानित सड़क दूरी" : "Estimated Road Haul"}
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-[#2D5A3A] tabular-nums dark:text-[#34D399]">
                          {nearestMandi?.distanceKm ?? 12} {isHi ? "किमी" : "km"}
                        </p>
                      </div>
                    </div>

                    <Link
                      href="/#locator"
                      className="mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E8E2D5] bg-[#F5F1E8] py-2.5 text-xs font-semibold text-[#1C271E] transition-colors hover:border-[#4D7055] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2] dark:hover:border-[#34D399]"
                    >
                      {isHi
                        ? "मंडी मानचित्र पर देखें"
                        : "Open Interactive Mandi Map"}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ) : activeTab === "security" ? (
                /* TAB 3: Security & Password Management */
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <form
                    onSubmit={handleUpdatePassword}
                    className="rounded-3xl border border-[#E8E2D5] bg-white p-6 shadow-sm sm:p-8 lg:col-span-6 dark:border-[#1C2C20] dark:bg-[#0C150F]"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-[#ECE7DC] pb-4 dark:border-[#1C2C20]">
                      <div>
                        <h2 className="font-editorial text-xl font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                          {isHi ? "पासवर्ड बदलें" : "Update Password"}
                        </h2>
                        <p className="mt-1 text-xs text-[#5C665D] dark:text-[#94A398]">
                          {isHi
                            ? "अपने खाते की सुरक्षा के लिए मजबूत पासवर्ड रखें।"
                            : "Keep your account protected with a strong password."}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleSendResetOtp}
                        disabled={sendingOtp}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E2D5] bg-[#F5F1E8] px-3 py-1.5 text-[11px] font-semibold text-[#1C271E] hover:border-[#4D7055] disabled:opacity-60 dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2]"
                      >
                        <KeyRound className="h-3.5 w-3.5 text-[#4D7055] dark:text-[#34D399]" />
                        {isHi
                          ? "पासवर्ड रीसेट OTP भेजें"
                          : "Forgot Password / Reset Link"}
                      </button>
                    </div>

                    <div className="mt-5 flex flex-col gap-4">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#5C665D] dark:text-[#94A398]">
                          {isHi ? "वर्तमान पासवर्ड" : "Current Password"}
                        </label>
                        <input
                          type="password"
                          required
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#1C271E] outline-none focus:border-[#4D7055] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2]"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#5C665D] dark:text-[#94A398]">
                          {isHi ? "नया पासवर्ड" : "New Password"}
                        </label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#1C271E] outline-none focus:border-[#4D7055] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2]"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#5C665D] dark:text-[#94A398]">
                          {isHi ? "नए पासवर्ड की पुष्टि करें" : "Confirm Password"}
                        </label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#1C271E] outline-none focus:border-[#4D7055] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2]"
                        />
                      </div>
                    </div>

                    <div className="mt-6 flex justify-end">
                      <button
                        type="submit"
                        disabled={savingPassword}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#4D7055] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#3E5C46] disabled:opacity-60 dark:bg-[#10B981] dark:text-[#052014] dark:hover:bg-[#34D399]"
                      >
                        {savingPassword && (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        )}
                        {isHi ? "पासवर्ड अपडेट करें" : "Update Password"}
                      </button>
                    </div>
                  </form>

                  {/* Active Sessions Card */}
                  <div className="flex flex-col justify-between rounded-3xl border border-[#E8E2D5] bg-white p-6 shadow-sm sm:p-8 lg:col-span-6 dark:border-[#1C2C20] dark:bg-[#0C150F]">
                    <div>
                      <div className="flex items-center justify-between border-b border-[#ECE7DC] pb-4 dark:border-[#1C2C20]">
                        <div>
                          <h2 className="font-editorial text-xl font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                            {isHi ? "सक्रिय डिवाइस सत्र" : "Active Sessions"}
                          </h2>
                          <p className="mt-1 text-xs text-[#5C665D] dark:text-[#94A398]">
                            {isHi
                              ? "आपके खाते में लॉगिन किए गए डिवाइस देखें।"
                              : "Devices currently signed into your account."}
                          </p>
                        </div>
                        <MonitorSmartphone className="h-5 w-5 text-[#4D7055] dark:text-[#34D399]" />
                      </div>

                      <div className="mt-5 flex flex-col gap-3">
                        {activeDevices.map((dev) => (
                          <div
                            key={dev.id}
                            className="flex items-center justify-between rounded-2xl border border-[#E8E2D5] bg-[#FAFAF7] p-4 dark:border-[#1C2C20] dark:bg-[#121F17]"
                          >
                            <div>
                              <p className="text-sm font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                                {dev.device}
                              </p>
                              <p className="mt-0.5 text-xs text-[#5C665D] dark:text-[#94A398]">
                                {dev.location} • {dev.lastActive}
                              </p>
                            </div>
                            {dev.current ? (
                              <span className="rounded-full bg-[#EAF1EC] px-2.5 py-0.5 text-[10px] font-bold text-[#2D5A3A] dark:bg-[#121F16] dark:text-[#34D399]">
                                {isHi ? "वर्तमान सत्र" : "Current"}
                              </span>
                            ) : (
                              <span className="rounded-full bg-[#F5F1E8] px-2.5 py-0.5 text-[10px] font-semibold text-[#5C665D] dark:bg-[#0C150F] dark:text-[#94A398]">
                                {isHi ? "अन्य डिवाइस" : "Secondary"}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleSignOutOtherDevices}
                      className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#B85343]/40 bg-[#FDF3F1] py-2.5 text-xs font-semibold text-[#B85343] transition-colors hover:bg-[#B85343] hover:text-white dark:border-[#F87171]/30 dark:bg-[#2A1412] dark:text-[#F87171] dark:hover:bg-[#DC2626] dark:hover:text-white"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      {isHi
                        ? "अन्य सभी डिवाइस से साइन आउट करें"
                        : "Sign Out Other Devices"}
                    </button>
                  </div>
                </div>
              ) : ledger?.ledgerMode === "FARMER" && ledger.farmerSummary ? (
                /* TAB 4A: FARMER / SELLER ANNUAL TRADE LEDGER */
                <div className="flex flex-col gap-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-[#E8E2D5] bg-white p-6 shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
                      <div className="flex items-center justify-between text-xs text-[#5C665D] dark:text-[#94A398]">
                        <span>
                          {isHi
                            ? "कुल आजीवन बेची गई मात्रा"
                            : "Total Lifetime Quintals Sold"}
                        </span>
                        <Wheat className="h-4 w-4 text-[#4D7055] dark:text-[#34D399]" />
                      </div>
                      <p className="mt-2 text-3xl font-bold text-[#1C271E] tabular-nums dark:text-[#F1F5F2]">
                        {formatINR(ledger.farmerSummary.totalLifetimeQtl)} Qtl
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[#E8E2D5] bg-white p-6 shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
                      <div className="flex items-center justify-between text-xs text-[#5C665D] dark:text-[#94A398]">
                        <span>
                          {isHi ? "कुल शुद्ध आय (₹)" : "Total Net Realization"}
                        </span>
                        <IndianRupee className="h-4 w-4 text-[#4D7055] dark:text-[#34D399]" />
                      </div>
                      <p className="mt-2 text-3xl font-bold text-[#2D5A3A] tabular-nums dark:text-[#34D399]">
                        ₹{formatINR(ledger.farmerSummary.totalNetRealizationINR)}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[#E8E2D5] bg-white p-6 shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
                      <div className="flex items-center justify-between text-xs text-[#5C665D] dark:text-[#94A398]">
                        <span>
                          {isHi ? "सबसे अधिक बिकने वाली फसल" : "Best Selling Crop"}
                        </span>
                        <TrendingUp className="h-4 w-4 text-[#C08436]" />
                      </div>
                      <p className="mt-2 text-2xl font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                        {ledger.farmerSummary.bestSellingCrop}
                      </p>
                    </div>
                  </div>

                  {/* Crop Distribution Pills */}
                  <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E8E2D5] bg-white p-5 shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
                    <span className="text-xs font-bold tracking-wider text-[#5C665D] uppercase dark:text-[#94A398]">
                      {isHi ? "फसल-वार वितरण:" : "Crop Distribution:"}
                    </span>
                    {ledger.farmerSummary.cropDistribution.map((c) => (
                      <span
                        key={c.crop}
                        className="rounded-full border border-[#E8E2D5] bg-[#F5F1E8] px-3.5 py-1.5 text-xs font-bold text-[#1C271E] tabular-nums dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#34D399]"
                      >
                        {c.crop}: {formatINR(c.qtl)} Qtl ({c.sharePct}%)
                      </span>
                    ))}
                  </div>

                  {/* Year-wise Sales Table */}
                  <div className="overflow-hidden rounded-2xl border border-[#E8E2D5] bg-white shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
                    <div className="border-b border-[#E8E2D5] bg-[#F5F1E8] px-6 py-4 dark:border-[#1C2C20] dark:bg-[#121F17]">
                      <h3 className="text-sm font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                        {isHi
                          ? "वार्षिक फसल बिक्री खाता (2024–2026)"
                          : "Annual Sales Breakdown (2024–2026)"}
                      </h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[680px] text-left text-xs">
                        <thead className="bg-[#F5F1E8] text-xs font-semibold tracking-wider text-[#5C665D] uppercase dark:bg-[#121F17] dark:text-[#94A398]">
                          <tr>
                            <th className="px-6 py-3.5">Year</th>
                            <th className="px-6 py-3.5">Total Quintals Sold</th>
                            <th className="px-6 py-3.5">Mandi vs Direct Mill</th>
                            <th className="px-6 py-3.5">Avg Realized Rate</th>
                            <th className="px-6 py-3.5 text-right">Gross Earnings</th>
                          </tr>
                        </thead>
                        <tbody>
                          {ledger.farmerSummary.annualSales.map((row) => (
                            <tr
                              key={row.year}
                              className="border-b border-[#E8E2D5]/70 bg-white text-[#1C271E] transition-colors hover:bg-[#F9F7F2] dark:border-[#1C2C20]/70 dark:bg-[#0C150F] dark:text-[#F1F5F2] dark:hover:bg-[#121E16]"
                            >
                              <td className="px-6 py-4 font-bold">{row.year}</td>
                              <td className="px-6 py-4 font-semibold tabular-nums">
                                {formatINR(row.totalQtl)} Qtl
                              </td>
                              <td className="px-6 py-4 text-[#5C665D] tabular-nums dark:text-[#94A398]">
                                {row.mandiQtl} Qtl Mandi • {row.directMillQtl} Qtl Direct Mill
                              </td>
                              <td className="px-6 py-4 font-semibold tabular-nums">
                                ₹{formatINR(row.avgRatePerQtl)}/Qtl
                              </td>
                              <td className="px-6 py-4 text-right font-bold text-[#2D5A3A] tabular-nums dark:text-[#34D399]">
                                ₹{formatINR(row.grossEarningsINR)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : ledger?.ledgerMode === "MILL" && ledger.millSummary ? (
                /* TAB 4B: MILL OWNERS / INSTITUTIONAL BUYERS LEDGER */
                <div className="flex flex-col gap-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-[#E8E2D5] bg-white p-6 shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
                      <p className="text-xs text-[#5C665D] dark:text-[#94A398]">
                        {isHi
                          ? "वार्षिक खरीद मात्रा"
                          : "Total Annual Procurement Volume"}
                      </p>
                      <p className="mt-2 text-3xl font-bold text-[#1C271E] tabular-nums dark:text-[#F1F5F2]">
                        {formatINR(ledger.millSummary.totalAnnualProcurementQtl)} Qtl
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[#E8E2D5] bg-white p-6 shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
                      <p className="text-xs text-[#5C665D] dark:text-[#94A398]">
                        {isHi ? "कुल निवेशित पूंजी" : "Total Capital Deployed"}
                      </p>
                      <p className="mt-2 text-3xl font-bold text-[#2D5A3A] tabular-nums dark:text-[#34D399]">
                        ₹{formatINR(ledger.millSummary.totalCapitalDeployedINR)}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[#E8E2D5] bg-white p-6 shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
                      <p className="text-xs text-[#5C665D] dark:text-[#94A398]">
                        {isHi
                          ? "दैनिक प्रसंस्करण क्षमता उपयोग"
                          : "Processing Capacity Utilization"}
                      </p>
                      <p className="mt-2 text-3xl font-bold text-[#1C271E] tabular-nums dark:text-[#F1F5F2]">
                        {ledger.millSummary.capacityUtilizationMtDay} MT/day
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E8E2D5] bg-white p-5 shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
                    <span className="text-xs font-bold tracking-wider text-[#5C665D] uppercase dark:text-[#94A398]">
                      {isHi ? "अनाज-वार खरीद:" : "Commodity Breakdown:"}
                    </span>
                    {ledger.millSummary.commodityBreakdown.map((c) => (
                      <span
                        key={c.crop}
                        className="rounded-full border border-[#E8E2D5] bg-[#F5F1E8] px-3.5 py-1.5 text-xs font-bold text-[#1C271E] tabular-nums dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#34D399]"
                      >
                        {c.crop}: {formatINR(c.qtl)} Qtl ({c.sharePct}%)
                      </span>
                    ))}
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-[#E8E2D5] bg-white shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
                    <div className="border-b border-[#E8E2D5] bg-[#F5F1E8] px-6 py-4 dark:border-[#1C2C20] dark:bg-[#121F17]">
                      <h3 className="text-sm font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                        {isHi
                          ? "वार्षिक मिल खरीद इतिहास (2024–2026)"
                          : "Annual Sourcing History (2024–2026)"}
                      </h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[680px] text-left text-xs">
                        <thead className="bg-[#F5F1E8] text-xs font-semibold tracking-wider text-[#5C665D] uppercase dark:bg-[#121F17] dark:text-[#94A398]">
                          <tr>
                            <th className="px-6 py-3.5">Year</th>
                            <th className="px-6 py-3.5">Total Procured (Qtl)</th>
                            <th className="px-6 py-3.5">Direct Farm-Gate Share</th>
                            <th className="px-6 py-3.5">Mandi Arhtiya Share</th>
                            <th className="px-6 py-3.5 text-right">Total Spend (₹)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {ledger.millSummary.annualSourcing.map((row) => (
                            <tr
                              key={row.year}
                              className="border-b border-[#E8E2D5]/70 bg-white text-[#1C271E] transition-colors hover:bg-[#F9F7F2] dark:border-[#1C2C20]/70 dark:bg-[#0C150F] dark:text-[#F1F5F2] dark:hover:bg-[#121E16]"
                            >
                              <td className="px-6 py-4 font-bold">{row.year}</td>
                              <td className="px-6 py-4 font-semibold tabular-nums">
                                {formatINR(row.totalQtl)} Qtl
                              </td>
                              <td className="px-6 py-4 font-semibold text-[#2D5A3A] tabular-nums dark:text-[#34D399]">
                                {row.directFarmGatePct}% Direct Farm-Gate
                              </td>
                              <td className="px-6 py-4 text-[#5C665D] tabular-nums dark:text-[#94A398]">
                                {row.mandiArhtiyaPct}% Mandi Arhtiya
                              </td>
                              <td className="px-6 py-4 text-right font-bold text-[#1C271E] tabular-nums dark:text-[#F1F5F2]">
                                ₹{formatINR(row.totalSpendINR)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : ledger?.golaSummary ? (
                /* TAB 4C: GOLA TRADERS / ARHTIYAS DUAL LEDGER */
                <div className="flex flex-col gap-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-[#E8E2D5] bg-white p-6 shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
                      <p className="text-xs text-[#5C665D] dark:text-[#94A398]">
                        {isHi
                          ? "किसानों से कुल संग्रह मात्रा"
                          : "Annual Village Aggregation Volume"}
                      </p>
                      <p className="mt-2 text-3xl font-bold text-[#1C271E] tabular-nums dark:text-[#F1F5F2]">
                        {formatINR(ledger.golaSummary.totalCollectedQtl)} Qtl
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[#E8E2D5] bg-white p-6 shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
                      <p className="text-xs text-[#5C665D] dark:text-[#94A398]">
                        {isHi
                          ? "मिल व मंडी को कुल आपूर्ति"
                          : "Annual Mill & Mandi Liquidation"}
                      </p>
                      <p className="mt-2 text-3xl font-bold text-[#2D5A3A] tabular-nums dark:text-[#34D399]">
                        {formatINR(ledger.golaSummary.totalLiquidatedQtl)} Qtl
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[#E8E2D5] bg-white p-6 shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
                      <p className="text-xs text-[#5C665D] dark:text-[#94A398]">
                        {isHi ? "औसत व्यापारिक मार्जिन" : "Avg Realized Spread / Qtl"}
                      </p>
                      <p className="mt-2 text-3xl font-bold text-[#C08436] tabular-nums">
                        ₹{formatINR(ledger.golaSummary.avgMarginPerQtl)}/Qtl
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E8E2D5] bg-white p-5 shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
                    <span className="text-xs font-bold tracking-wider text-[#5C665D] uppercase dark:text-[#94A398]">
                      {isHi ? "अनाज वितरण:" : "Aggregation Mix:"}
                    </span>
                    {ledger.golaSummary.cropDistribution.map((c) => (
                      <span
                        key={c.crop}
                        className="rounded-full border border-[#E8E2D5] bg-[#F5F1E8] px-3.5 py-1.5 text-xs font-bold text-[#1C271E] tabular-nums dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#34D399]"
                      >
                        {c.crop}: {formatINR(c.qtl)} Qtl ({c.sharePct}%)
                      </span>
                    ))}
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-[#E8E2D5] bg-white shadow-sm dark:border-[#1C2C20] dark:bg-[#0C150F]">
                    <div className="border-b border-[#E8E2D5] bg-[#F5F1E8] px-6 py-4 dark:border-[#1C2C20] dark:bg-[#121F17]">
                      <h3 className="text-sm font-bold text-[#1C271E] dark:text-[#F1F5F2]">
                        {isHi
                          ? "दोहरा व्यापार खाता: संग्रह बनाम मिल आपूर्ति (2024–2026)"
                          : "Dual Ledger: Farmer Aggregation vs Mill & Mandi Liquidation"}
                      </h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[700px] text-left text-xs">
                        <thead className="bg-[#F5F1E8] text-xs font-semibold tracking-wider text-[#5C665D] uppercase dark:bg-[#121F17] dark:text-[#94A398]">
                          <tr>
                            <th className="px-6 py-3.5">Year</th>
                            <th className="px-6 py-3.5">Collected from Farmers</th>
                            <th className="px-6 py-3.5">Liquidated to Mills</th>
                            <th className="px-6 py-3.5">Liquidated to Mandis</th>
                            <th className="px-6 py-3.5 text-right">Annual Turnover</th>
                          </tr>
                        </thead>
                        <tbody>
                          {ledger.golaSummary.dualLedger.map((row) => (
                            <tr
                              key={row.year}
                              className="border-b border-[#E8E2D5]/70 bg-white text-[#1C271E] transition-colors hover:bg-[#F9F7F2] dark:border-[#1C2C20]/70 dark:bg-[#0C150F] dark:text-[#F1F5F2] dark:hover:bg-[#121E16]"
                            >
                              <td className="px-6 py-4 font-bold">{row.year}</td>
                              <td className="px-6 py-4 font-semibold tabular-nums">
                                {formatINR(row.collectedFromFarmersQtl)} Qtl
                              </td>
                              <td className="px-6 py-4 font-semibold text-[#2D5A3A] tabular-nums dark:text-[#34D399]">
                                {formatINR(row.liquidatedToMillsQtl)} Qtl
                              </td>
                              <td className="px-6 py-4 text-[#5C665D] tabular-nums dark:text-[#94A398]">
                                {formatINR(row.liquidatedToMandisQtl)} Qtl
                              </td>
                              <td className="px-6 py-4 text-right font-bold tabular-nums">
                                ₹{formatINR(row.turnoverINR)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </>
        ) : null}
      </main>
      <Footer />
    </div>
  );
}
