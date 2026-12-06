"use client";

import { useEffect, useState } from "react";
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
  Check,
  LocateFixed,
  Wheat,
} from "lucide-react";
import { toast } from "sonner";
import TopographicBackground from "@/components/layout/TopographicBackground";
import Navbar from "@/components/Navbar";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import type { BusinessTypeValue } from "@/lib/auth";
import { lookupIndianPincode } from "@/lib/pincode-lookup";
import { reverseGeocode } from "@/lib/pincode-service";

type AuthRoleTab = "FARMER" | "BUYER_DEALER";
type AuthMode = "login" | "register";
type QuickRolePill = "FARMER" | "MANDI_ARHTIYA" | "MILL_OWNER";

const PHONE_REGEX = /^[6-9]\d{9}$/;

const BUSINESS_TYPES: { value: BusinessTypeValue; en: string; hi: string }[] = [
  { value: "MANDI_ARHTIYA", en: "Mandi Arhtiya", hi: "मंडी आढ़तिया" },
  { value: "MILL_OWNER", en: "Flour or Rice Mill", hi: "आटा या चावल मिल" },
  { value: "GOLA_TRADER", en: "Gola Grain Trader", hi: "गोला अनाज व्यापारी" },
  { value: "CORPORATE", en: "Corporate Buyer", hi: "कॉर्पोरेट खरीदार" },
];

export default function AuthPage() {
  const router = useRouter();
  const { lang } = useLanguage();
  const { setUser } = useAuth();
  const isHi = lang === "hi";

  const [roleTab, setRoleTab] = useState<AuthRoleTab>("FARMER");
  const [mode, setMode] = useState<AuthMode>("login");

  const [identifier, setIdentifier] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Pan-India smart address fields (initialized empty, never hardcoded)
  const [pincode, setPincode] = useState("");
  const [district, setDistrict] = useState("");
  const [stateName, setStateName] = useState("");
  const [postOffices, setPostOffices] = useState<string[]>([]);
  const [village, setVillage] = useState("");
  const [lookingUpPin, setLookingUpPin] = useState(false);
  const [detectingGps, setDetectingGps] = useState(false);

  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] =
    useState<BusinessTypeValue>("MANDI_ARHTIYA");
  const [contactPerson, setContactPerson] = useState("");
  const [address, setAddress] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeQuickPill: QuickRolePill =
    roleTab === "FARMER"
      ? "FARMER"
      : businessType === "MILL_OWNER"
        ? "MILL_OWNER"
        : "MANDI_ARHTIYA";

  const handleSelectQuickPill = (pill: QuickRolePill) => {
    setError(null);
    if (pill === "FARMER") {
      setRoleTab("FARMER");
    } else {
      setRoleTab("BUYER_DEALER");
      setBusinessType(pill);
    }
  };

  useEffect(() => {
    const cleaned = pincode.replace(/\D/g, "");
    if (cleaned.length !== 6) {
      setPostOffices([]);
      return;
    }

    let cancelled = false;
    setLookingUpPin(true);
    lookupIndianPincode(cleaned)
      .then((res) => {
        if (cancelled) return;
        if (res) {
          setStateName(res.state);
          setDistrict(res.district);
          setPostOffices(res.postOffices);
          if (res.postOffices.length > 0) {
            setVillage(res.postOffices[0]);
          }
        } else {
          setPostOffices([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLookingUpPin(false);
      });

    return () => {
      cancelled = true;
    };
  }, [pincode]);

  const handleGpsAutoFill = async () => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      toast.info(
        isHi
          ? "ब्राउज़र में स्थान सेवा उपलब्ध नहीं है।"
          : "GPS geolocation is unavailable in this browser."
      );
      return;
    }

    setDetectingGps(true);
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 8000,
          maximumAge: 30000,
        });
      });

      const rev = await reverseGeocode(
        pos.coords.latitude,
        pos.coords.longitude
      );

      if (rev.postcode && rev.postcode.length === 6) {
        setPincode(rev.postcode);
        const postal = await lookupIndianPincode(rev.postcode);
        if (postal) {
          setStateName(postal.state);
          setDistrict(postal.district);
          setPostOffices(postal.postOffices);
          if (postal.postOffices.length > 0) {
            setVillage(postal.postOffices[0]);
          }
        } else {
          if (rev.state) setStateName(rev.state);
          if (rev.district) setDistrict(rev.district);
        }
        toast.success(
          isHi
            ? `पता स्वतः भर गया (${rev.postcode})`
            : `Location auto-filled (${rev.postcode})`
        );
      } else {
        if (rev.state) setStateName(rev.state);
        if (rev.district) setDistrict(rev.district);
        toast.success(
          isHi
            ? "जिला और राज्य स्वतः भर दिए गए। कृपया 6-अंकीय पिनकोड जांचें।"
            : "District and state detected. Please verify 6-digit pincode."
        );
      }
    } catch {
      toast.error(
        isHi
          ? "स्थान अनुमति नहीं मिली। कृपया पिनकोड स्वयं दर्ज करें।"
          : "Location permission denied. Please enter your 6-digit pincode."
      );
    } finally {
      setDetectingGps(false);
    }
  };

  const handlePhoneChange = (rawValue: string) => {
    const digitsOnly = rawValue.replace(/\D/g, "").slice(0, 10);
    setPhone(digitsOnly);
  };

  const handlePincodeChange = (rawValue: string) => {
    const digitsOnly = rawValue.replace(/\D/g, "").slice(0, 6);
    setPincode(digitsOnly);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "register" && !PHONE_REGEX.test(phone)) {
      setError(
        isHi
          ? "कृपया 6 से 9 से शुरू होने वाला मान्य 10-अंकीय भारतीय मोबाइल नंबर दर्ज करें।"
          : "Please enter a valid 10-digit Indian mobile number starting with 6–9."
      );
      return;
    }

    if (mode === "register" && pincode.length !== 6) {
      setError(
        isHi
          ? "कृपया मान्य 6-अंकीय पिनकोड दर्ज करें।"
          : "Please enter a valid 6-digit Indian pincode."
      );
      return;
    }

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
          setError(json.error || (isHi ? "लॉगिन विफल रहा।" : "Login failed."));
          return;
        }
        if (json.redirect === "/admin" || json.role === "ADMIN") {
          toast.success(isHi ? "सत्र सत्यापित हो गया!" : "Session verified.");
          router.push(json.redirect || "/admin");
          router.refresh();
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
                state: stateName,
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
                state: stateName,
                pincode,
                village,
              };

        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) {
          setError(
            json.error ||
              (isHi ? "पंजीकरण विफल रहा।" : "Registration failed.")
          );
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
    <div className="relative min-h-screen w-full bg-[#FBF9F4] text-[#1C271E]">
      <TopographicBackground />
      <Navbar />

      <main className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-4 pt-28 pb-16 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="mb-5 inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-[#5C665D] transition-colors hover:text-[#4D7055]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {isHi ? "मुख्य पृष्ठ पर लौटें" : "Back to Marketplace"}
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="animate-landing mx-auto grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl border border-[#E8E2D5] bg-white shadow-lg md:grid-cols-12"
        >
          {/* Left Column (5 Cols - Brand & Trust) */}
          <div className="flex flex-col justify-between border-b border-[#E8E2D5] bg-[#F7F4EC] p-8 md:col-span-5 md:border-r md:border-b-0">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E8E2D5] bg-white text-[#4D7055] shadow-sm">
                  <Sprout className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-editorial text-lg font-bold text-[#1C271E]">
                    KisanMart
                  </p>
                  <p className="text-[11px] font-medium text-[#5C665D]">
                    {isHi ? "शुद्ध मुनाफा नेटवर्क" : "Net Profit Network"}
                  </p>
                </div>
              </div>

              <h1 className="font-editorial mt-8 text-3xl leading-tight font-bold tracking-tight text-[#1C271E]">
                {isHi
                  ? "सीधे खेत से मंडी मुनाफा विश्लेषण।"
                  : "Direct Farm-Gate Intelligence."}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#5C665D]">
                {isHi
                  ? "भारत भर के किसानों, मंडी आढ़तियों और सत्यापित मिल मालिकों के लिए एक भरोसेमंद मंच।"
                  : "Trusted agricultural pricing, live freight calculations, and verified procurement across India."}
              </p>

              <ul className="mt-7 flex flex-col gap-3.5 text-sm font-medium text-[#1C271E]">
                <li className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EAF1EC] text-[#2D5A3A]">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>
                    {isHi ? "कोई बिचौलिया नहीं" : "Zero Middlemen"}
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EAF1EC] text-[#2D5A3A]">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>
                    {isHi ? "लाइव भाड़ा कटौती" : "Live Freight Deductions"}
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EAF1EC] text-[#2D5A3A]">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>
                    {isHi ? "सत्यापित गोला व्यापारी" : "Verified Golas"}
                  </span>
                </li>
              </ul>
            </div>

            {/* Quick Role Switcher Pills */}
            <div className="mt-10 border-t border-[#E8E2D5] pt-6">
              <p className="mb-3 text-[11px] font-bold tracking-wider text-[#5C665D] uppercase">
                {isHi ? "त्वरित भूमिका चुनें" : "Quick Role Switcher"}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectQuickPill("FARMER")}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-300 ${
                    activeQuickPill === "FARMER"
                      ? "border-[#4D7055] bg-[#4D7055] text-white shadow-sm"
                      : "border-[#E8E2D5] bg-white text-[#5C665D] hover:border-[#4D7055] hover:text-[#1C271E]"
                  }`}
                >
                  <Tractor className="h-3.5 w-3.5" />
                  {isHi ? "किसान" : "Farmer"}
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectQuickPill("MANDI_ARHTIYA")}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-300 ${
                    activeQuickPill === "MANDI_ARHTIYA"
                      ? "border-[#4D7055] bg-[#4D7055] text-white shadow-sm"
                      : "border-[#E8E2D5] bg-white text-[#5C665D] hover:border-[#4D7055] hover:text-[#1C271E]"
                  }`}
                >
                  <Building2 className="h-3.5 w-3.5" />
                  {isHi ? "मंडी व्यापारी" : "Mandi Trader"}
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectQuickPill("MILL_OWNER")}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-300 ${
                    activeQuickPill === "MILL_OWNER"
                      ? "border-[#4D7055] bg-[#4D7055] text-white shadow-sm"
                      : "border-[#E8E2D5] bg-white text-[#5C665D] hover:border-[#4D7055] hover:text-[#1C271E]"
                  }`}
                >
                  <Wheat className="h-3.5 w-3.5" />
                  {isHi ? "फ्लोर मिल" : "Flour Mill"}
                </button>
              </div>
            </div>
          </div>

          {/* Right Column (7 Cols - Auth Form) */}
          <div className="p-8 sm:p-10 md:col-span-7">
            {/* Sign In vs Register Tab Switcher */}
            <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[#E8E2D5] bg-[#F5F1E8] p-1.5">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                }}
                className={`rounded-xl py-2.5 text-xs font-semibold transition-all duration-300 sm:text-sm ${
                  mode === "login"
                    ? "bg-white text-[#1C271E] shadow-sm"
                    : "text-[#5C665D] hover:text-[#1C271E]"
                }`}
              >
                {isHi ? "साइन इन" : "Sign In"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError(null);
                }}
                className={`rounded-xl py-2.5 text-xs font-semibold transition-all duration-300 sm:text-sm ${
                  mode === "register"
                    ? "bg-white text-[#1C271E] shadow-sm"
                    : "text-[#5C665D] hover:text-[#1C271E]"
                }`}
              >
                {isHi ? "पंजीकरण करें" : "Register"}
              </button>
            </div>

            <div className="mt-6">
              <h2 className="font-editorial text-xl font-bold text-[#1C271E] sm:text-2xl">
                {mode === "login"
                  ? isHi
                    ? "अपने खाते में साइन इन करें"
                    : "Welcome back to KisanMart"
                  : roleTab === "FARMER"
                    ? isHi
                      ? "किसान खाता बनाएं"
                      : "Create Your Farmer Account"
                    : isHi
                      ? "व्यापारी एवं मिल पंजीकरण"
                      : "Register Mandi or Mill Account"}
              </h2>
              <p className="mt-1 text-xs text-[#5C665D]">
                {mode === "login"
                  ? isHi
                    ? "अपना पंजीकृत मोबाइल नंबर या ईमेल और पासवर्ड दर्ज करें।"
                    : "Enter your registered mobile number or email and password."
                  : isHi
                    ? "पूरे भारत में किसी भी पिनकोड से तुरंत पंजीकरण करें।"
                    : "Register cleanly using any 6-digit Indian pincode or GPS."}
              </p>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-[#B85343]/30 bg-[#FDF3F1] px-3.5 py-2.5 text-xs font-medium text-[#B85343]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
              {mode === "login" ? (
                <>
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#5C665D]">
                      <Phone className="h-3.5 w-3.5 text-[#4D7055]" />
                      {isHi ? "मोबाइल नंबर या ईमेल" : "Mobile Number or Email"}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={
                        isHi
                          ? "9876543210 या ईमेल दर्ज करें"
                          : "e.g. 9876543210 or email@example.com"
                      }
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#1C271E] placeholder-[#7D887E] outline-none transition-all duration-300 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#5C665D]">
                      <Lock className="h-3.5 w-3.5 text-[#4D7055]" />
                      {isHi ? "पासवर्ड" : "Password"}
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#1C271E] placeholder-[#7D887E] outline-none transition-all duration-300 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
                    />
                  </div>
                </>
              ) : (
                <>
                  {roleTab === "FARMER" ? (
                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#5C665D]">
                        <User className="h-3.5 w-3.5 text-[#4D7055]" />
                        {isHi ? "किसान का पूरा नाम" : "Farmer Full Name"}
                      </label>
                      <input
                        type="text"
                        required
                        placeholder={isHi ? "उदा. रमेश यादव" : "e.g. Ramesh Yadav"}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#1C271E] outline-none transition-all duration-300 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
                      />
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#5C665D]">
                            <Building2 className="h-3.5 w-3.5 text-[#4D7055]" />
                            {isHi ? "फर्म या मिल का नाम" : "Business or Mill Name"}
                          </label>
                          <input
                            type="text"
                            required
                            placeholder={
                              isHi ? "उदा. काशी फ्लोर मिल्स" : "e.g. Kashi Roller Mills"
                            }
                            value={businessName}
                            onChange={(e) => setBusinessName(e.target.value)}
                            className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#1C271E] outline-none transition-all duration-300 focus:border-[#4D7055]"
                          />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-[#5C665D]">
                            {isHi ? "व्यवसाय का प्रकार" : "Business Type"}
                          </label>
                          <select
                            value={businessType}
                            onChange={(e) =>
                              setBusinessType(e.target.value as BusinessTypeValue)
                            }
                            className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3 py-2.5 text-xs font-medium text-[#1C271E] outline-none transition-all duration-300 focus:border-[#4D7055]"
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
                          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#5C665D]">
                            <User className="h-3.5 w-3.5 text-[#4D7055]" />
                            {isHi ? "संपर्क व्यक्ति" : "Contact Person"}
                          </label>
                          <input
                            type="text"
                            required
                            placeholder={
                              isHi ? "उदा. राजेश्वर अग्रवाल" : "e.g. Rajeshwar Agarwal"
                            }
                            value={contactPerson}
                            onChange={(e) => setContactPerson(e.target.value)}
                            className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#1C271E] outline-none transition-all duration-300 focus:border-[#4D7055]"
                          />
                        </div>
                        <div>
                          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#5C665D]">
                            <Mail className="h-3.5 w-3.5 text-[#4D7055]" />
                            {isHi ? "ईमेल" : "Email"}
                          </label>
                          <input
                            type="email"
                            placeholder="buyer@mill.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#1C271E] outline-none transition-all duration-300 focus:border-[#4D7055]"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {/* Locked +91 Phone Input & Password */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#5C665D]">
                        <Phone className="h-3.5 w-3.5 text-[#4D7055]" />
                        {isHi ? "मोबाइल नंबर" : "Mobile Number"}
                      </label>
                      <div className="flex overflow-hidden rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] focus-within:border-[#4D7055] focus-within:ring-2 focus-within:ring-[#4D7055]/30">
                        <span className="inline-flex shrink-0 items-center border-r border-[#E8E2D5] bg-[#F3EFE6] px-3 text-xs font-bold text-[#1C271E] select-none">
                          +91
                        </span>
                        <input
                          type="tel"
                          inputMode="numeric"
                          required
                          maxLength={10}
                          pattern="[6-9][0-9]{9}"
                          placeholder="9876543210"
                          value={phone}
                          onChange={(e) => handlePhoneChange(e.target.value)}
                          className="w-full bg-transparent px-3 py-2.5 text-sm text-[#1C271E] tabular-nums outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#5C665D]">
                        <Lock className="h-3.5 w-3.5 text-[#4D7055]" />
                        {isHi ? "पासवर्ड" : "Password"}
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        placeholder={
                          isHi ? "कम से कम 6 अक्षर" : "Minimum 6 characters"
                        }
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#1C271E] outline-none transition-all duration-300 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
                      />
                    </div>
                  </div>

                  {/* Smart Address Fill Section */}
                  <div className="rounded-2xl border border-[#E8E2D5] bg-[#FBF9F4] p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1C271E]">
                        <MapPin className="h-3.5 w-3.5 text-[#4D7055]" />
                        {isHi ? "स्थान एवं पिनकोड विवरण" : "Location & Pincode"}
                      </span>

                      <button
                        type="button"
                        onClick={handleGpsAutoFill}
                        disabled={detectingGps}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#4D7055]/30 bg-[#EAF1EC] px-3 py-1.5 text-[11px] font-semibold text-[#2D5A3A] transition-all duration-300 hover:bg-[#dce8df] active:scale-[0.97] disabled:opacity-60"
                      >
                        {detectingGps ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <LocateFixed className="h-3.5 w-3.5" />
                        )}
                        {isHi ? "स्थान पहचानें" : "Auto-Fill with GPS"}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#5C665D]">
                          {isHi ? "पिनकोड" : "Pincode"}
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            inputMode="numeric"
                            required
                            maxLength={6}
                            placeholder="221001"
                            value={pincode}
                            onChange={(e) => handlePincodeChange(e.target.value)}
                            className="w-full rounded-xl border border-[#E8E2D5] bg-white px-3 py-2 text-xs font-semibold text-[#1C271E] tabular-nums outline-none transition-all focus:border-[#4D7055]"
                          />
                          {lookingUpPin && (
                            <Loader2 className="absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 animate-spin text-[#4D7055]" />
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#5C665D]">
                          {isHi ? "गांव या डाकघर" : "Village or Post Office"}
                        </label>
                        {postOffices.length > 0 ? (
                          <select
                            value={village}
                            onChange={(e) => setVillage(e.target.value)}
                            className="w-full rounded-xl border border-[#E8E2D5] bg-white px-3 py-2 text-xs font-medium text-[#1C271E] outline-none transition-all focus:border-[#4D7055]"
                          >
                            {postOffices.map((po) => (
                              <option key={po} value={po}>
                                {po}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            placeholder={
                              isHi ? "पिनकोड से स्वतः भरेगा" : "Select via 6-digit pincode"
                            }
                            value={village}
                            onChange={(e) => setVillage(e.target.value)}
                            className="w-full rounded-xl border border-[#E8E2D5] bg-white px-3 py-2 text-xs text-[#1C271E] outline-none transition-all focus:border-[#4D7055]"
                          />
                        )}
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#5C665D]">
                          {isHi ? "जिला" : "District"}
                        </label>
                        <input
                          type="text"
                          required
                          placeholder={
                            isHi ? "उदा. रोहतास" : "e.g. Rohtas"
                          }
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                          className="w-full rounded-xl border border-[#E8E2D5] bg-white px-3 py-2 text-xs font-semibold text-[#1C271E] outline-none transition-all focus:border-[#4D7055]"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#5C665D]">
                          {isHi ? "राज्य" : "State"}
                        </label>
                        <input
                          type="text"
                          required
                          placeholder={
                            isHi ? "उदा. बिहार" : "e.g. Bihar"
                          }
                          value={stateName}
                          onChange={(e) => setStateName(e.target.value)}
                          className="w-full rounded-xl border border-[#E8E2D5] bg-white px-3 py-2 text-xs font-semibold text-[#1C271E] outline-none transition-all focus:border-[#4D7055]"
                        />
                      </div>
                    </div>

                    {roleTab === "BUYER_DEALER" && (
                      <div className="mt-3">
                        <label className="mb-1 block text-[11px] font-semibold text-[#5C665D]">
                          {isHi ? "मंडी या गोदाम पता" : "Business Address"}
                        </label>
                        <input
                          type="text"
                          required
                          placeholder={
                            isHi
                              ? "गोला मंडी रोड, वाराणसी"
                              : "Gola Mandi Road, Varanasi"
                          }
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          className="w-full rounded-xl border border-[#E8E2D5] bg-white px-3 py-2 text-xs text-[#1C271E] outline-none transition-all focus:border-[#4D7055]"
                        />
                      </div>
                    )}
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#4D7055] py-3 text-sm font-semibold text-white transition-all duration-500 hover:bg-[#3E5C46] active:scale-[0.97] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {isHi ? "कृपया प्रतीक्षा करें..." : "Please wait..."}
                  </>
                ) : mode === "login" ? (
                  isHi ? (
                    "साइन इन करें"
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
          </div>
        </motion.div>
      </main>
    </div>
  );
}
