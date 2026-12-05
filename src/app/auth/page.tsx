"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Sprout,
  Tractor,
  Building2,
  Phone,
  Lock,
  MapPin,
  User,
  Loader2,
  ArrowLeft,
  Mail,
} from "lucide-react";
import { toast } from "sonner";
import HorizonCanvas from "@/components/HorizonCanvas";
import Navbar from "@/components/Navbar";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { SUPPORTED_DISTRICTS } from "@/lib/mandi-data";
import type { BusinessTypeValue } from "@/lib/auth";

type AuthRoleTab = "FARMER" | "BUYER_DEALER";
type AuthMode = "login" | "register";

const BUSINESS_TYPES: { value: BusinessTypeValue; en: string; hi: string }[] = [
  { value: "MANDI_ARHTIYA", en: "Mandi Arhtiya", hi: "मंडी आढ़तिया" },
  { value: "MILL_OWNER", en: "Flour / Rice Mill", hi: "फ्लोर / राइस मिल" },
  { value: "GOLA_TRADER", en: "Gola / Grain Trader", hi: "गोला / अनाज व्यापारी" },
  { value: "CORPORATE", en: "Corporate / FPO", hi: "कॉर्पोरेट / FPO" },
];

export default function AuthPage() {
  const router = useRouter();
  const { lang } = useLanguage();
  const { setUser } = useAuth();

  const [roleTab, setRoleTab] = useState<AuthRoleTab>("FARMER");
  const [mode, setMode] = useState<AuthMode>("login");

  // Shared fields
  const [identifier, setIdentifier] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pincode, setPincode] = useState("");
  const [district, setDistrict] = useState("Varanasi");

  // Farmer fields
  const [name, setName] = useState("");
  const [village, setVillage] = useState("");

  // Buyer/Dealer fields
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] =
    useState<BusinessTypeValue>("GOLA_TRADER");
  const [contactPerson, setContactPerson] = useState("");
  const [address, setAddress] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isHi = lang === "hi";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (mode === "login") {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ identifier, password }),
        });
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Login failed.");
          return;
        }
        setUser(json.user);
        toast.success(
          isHi
            ? `स्वागत है, ${json.user.businessName || json.user.name}!`
            : `Welcome back, ${json.user.businessName || json.user.name}!`
        );
        router.push("/");
      } else {
        const payload =
          roleTab === "FARMER"
            ? {
                role: "FARMER",
                name,
                phone,
                email: email || undefined,
                password,
                district,
                pincode,
                village,
              }
            : {
                role: "BUYER_DEALER",
                businessName,
                businessType,
                contactPerson,
                name: contactPerson,
                phone,
                email: email || undefined,
                password,
                address,
                district,
                pincode,
              };

        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Registration failed.");
          return;
        }
        setUser(json.user);
        toast.success(
          isHi
            ? "खाता सफलतापूर्वक बन गया!"
            : "Account registered successfully!"
        );
        router.push("/");
      }
    } catch {
      setError(
        isHi
          ? "नेटवर्क त्रुटि। कृपया पुनः प्रयास करें।"
          : "Network error. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#020617] text-slate-100">
      <HorizonCanvas />
      <Navbar />

      <main className="relative z-10 mx-auto flex min-h-screen max-w-xl flex-col justify-center px-4 pt-28 pb-16 sm:px-6">
        <Link
          href="/"
          className="mb-5 inline-flex w-fit items-center gap-1.5 text-xs font-medium text-slate-400 transition-colors hover:text-emerald-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {isHi ? "मुख्य पृष्ठ पर लौटें" : "Back to Marketplace"}
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="rounded-3xl border border-emerald-500/25 bg-slate-950/85 p-6 backdrop-blur-2xl shadow-[0_24px_80px_rgba(0,0,0,0.8),0_0_40px_rgba(16,185,129,0.12)] sm:p-8"
        >
          {/* Header */}
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-400">
              <Sprout className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white sm:text-2xl">
                {mode === "login"
                  ? isHi
                    ? "KisanMart में लॉगिन करें"
                    : "Sign in to KisanMart"
                  : isHi
                    ? "नया KisanMart खाता बनाएं"
                    : "Create KisanMart Account"}
              </h1>
              <p className="text-xs text-slate-400">
                {isHi
                  ? "किसान और सत्यापित व्यापारी/आढ़तिया पोर्टल"
                  : "Unified portal for Farmers & Verified Mandi/Mill Buyers"}
              </p>
            </div>
          </div>

          {/* Role Tabs */}
          <div className="mt-6 grid grid-cols-2 gap-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-1.5">
            <button
              type="button"
              onClick={() => {
                setRoleTab("FARMER");
                setError(null);
              }}
              className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all ${
                roleTab === "FARMER"
                  ? "border border-emerald-400/50 bg-emerald-500/20 text-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.2)]"
                  : "border border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <Tractor className="h-4 w-4 shrink-0" />
              <span>किसान खाता (Farmer)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRoleTab("BUYER_DEALER");
                setError(null);
              }}
              className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all ${
                roleTab === "BUYER_DEALER"
                  ? "border border-teal-400/50 bg-teal-500/20 text-teal-300 shadow-[0_0_16px_rgba(20,184,166,0.2)]"
                  : "border border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <Building2 className="h-4 w-4 shrink-0" />
              <span>व्यापारी / आढ़तिया (Mandi/Mill/Gola)</span>
            </button>
          </div>

          {/* Mode Toggle: Login vs Register */}
          <div className="mt-4 flex items-center justify-center gap-4 text-xs">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`border-b-2 pb-1 font-semibold transition-colors ${
                mode === "login"
                  ? "border-emerald-400 text-emerald-300"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              {isHi ? "लॉगिन (Login)" : "Login"}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={`border-b-2 pb-1 font-semibold transition-colors ${
                mode === "register"
                  ? "border-emerald-400 text-emerald-300"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              {isHi ? "नया पंजीकरण (Register)" : "Register"}
            </button>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
            {mode === "login" ? (
              <>
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300">
                    <Phone className="h-3.5 w-3.5 text-emerald-400" />
                    {isHi ? "मोबाइल नंबर या ईमेल" : "Mobile Number or Email"}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 9876543210 or email@example.com"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-400"
                  />
                </div>
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300">
                    <Lock className="h-3.5 w-3.5 text-emerald-400" />
                    {isHi ? "पासवर्ड" : "Password"}
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-400"
                  />
                </div>
              </>
            ) : roleTab === "FARMER" ? (
              <>
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300">
                    <User className="h-3.5 w-3.5 text-emerald-400" />
                    {isHi ? "किसान का पूरा नाम" : "Full Name"}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Yadav"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-400"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300">
                      <Phone className="h-3.5 w-3.5 text-emerald-400" />
                      {isHi ? "मोबाइल नंबर" : "Mobile Number"}
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="10-digit mobile"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2.5 font-mono text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300">
                      <Lock className="h-3.5 w-3.5 text-emerald-400" />
                      {isHi ? "पासवर्ड (न्यूनतम 6 अक्षर)" : "Password (min 6 chars)"}
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      {isHi ? "जिला" : "District"}
                    </label>
                    <select
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2.5 text-xs font-medium text-white outline-none focus:border-emerald-400"
                    >
                      {SUPPORTED_DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      {isHi ? "पिनकोड" : "Pincode"}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      placeholder="221001"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2.5 font-mono text-xs text-white placeholder-slate-500 outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      {isHi ? "गांव (वैकल्पिक)" : "Village (Optional)"}
                    </label>
                    <input
                      type="text"
                      placeholder="Chandanpur"
                      value={village}
                      onChange={(e) => setVillage(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300">
                      <Building2 className="h-3.5 w-3.5 text-teal-400" />
                      {isHi ? "फर्म / मिल का नाम" : "Business / Mill Name"}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Kashi Roller Mills"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      {isHi ? "व्यवसाय का प्रकार" : "Business Type"}
                    </label>
                    <select
                      value={businessType}
                      onChange={(e) =>
                        setBusinessType(e.target.value as BusinessTypeValue)
                      }
                      className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2.5 text-xs font-medium text-white outline-none focus:border-emerald-400"
                    >
                      {BUSINESS_TYPES.map((bt) => (
                        <option key={bt.value} value={bt.value}>
                          {isHi ? bt.hi : bt.en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300">
                      <User className="h-3.5 w-3.5 text-teal-400" />
                      {isHi ? "संपर्क व्यक्ति" : "Contact Person"}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rajeshwar Agarwal"
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300">
                      <Mail className="h-3.5 w-3.5 text-teal-400" />
                      {isHi ? "ईमेल (वैकल्पिक)" : "Email (Optional)"}
                    </label>
                    <input
                      type="email"
                      placeholder="buyer@mill.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300">
                      <Phone className="h-3.5 w-3.5 text-teal-400" />
                      {isHi ? "मोबाइल नंबर" : "Mobile Number"}
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="10-digit mobile"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2.5 font-mono text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300">
                      <Lock className="h-3.5 w-3.5 text-teal-400" />
                      {isHi ? "पासवर्ड" : "Password"}
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300">
                      <MapPin className="h-3.5 w-3.5 text-teal-400" />
                      {isHi ? "मंडी / गोदाम पता" : "Business Address"}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Gola Mandi Road, Varanasi"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      {isHi ? "पिनकोड" : "Pincode"}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      placeholder="221005"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2.5 font-mono text-xs text-white placeholder-slate-500 outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(16,185,129,0.4)] transition-all hover:brightness-110 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {isHi ? "कृपया प्रतीक्षा करें..." : "Please wait..."}
                </>
              ) : mode === "login" ? (
                isHi ? (
                  "लॉगिन करें"
                ) : (
                  "Sign In"
                )
              ) : isHi ? (
                "खाता बनाएं"
              ) : (
                "Create Account"
              )}
            </button>
          </form>
        </motion.div>
      </main>
    </div>
  );
}
