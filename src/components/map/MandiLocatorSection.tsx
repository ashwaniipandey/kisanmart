"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  MapPin,
  LocateFixed,
  Search,
  BadgeCheck,
  Phone,
  MessageCircle,
  Loader2,
  Navigation,
} from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/context/LanguageContext";
import type { SupportedDistrict } from "@/lib/mandi-data";
import {
  PINCODE_COORDS,
  REGIONAL_HUBS,
  detectBrowserLocation,
  estimateRoadDistanceKm,
  resolvePincodeOrPlace,
  type GeoPoint,
} from "@/lib/geo-utils";
import type { HubWithDistance } from "@/components/map/NearbyMandiMap";

const NearbyMandiMap = dynamic(
  () => import("@/components/map/NearbyMandiMap"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[420px] w-full items-center justify-center rounded-2xl border border-slate-800 bg-slate-950/80 text-xs text-emerald-300 sm:h-[460px]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading interactive dark map...
      </div>
    ),
  }
);

type RadiusFilter = 5 | 15 | 50 | "ALL";

const RADIUS_OPTIONS: { value: RadiusFilter; label: string }[] = [
  { value: 5, label: "5 km" },
  { value: 15, label: "15 km" },
  { value: 50, label: "50 km" },
  { value: "ALL", label: "All" },
];

interface MandiLocatorSectionProps {
  onDistrictDetected?: (district: SupportedDistrict) => void;
}

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN").format(Math.round(value));
}

export default function MandiLocatorSection({
  onDistrictDetected,
}: MandiLocatorSectionProps) {
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  const [farmerLocation, setFarmerLocation] = useState<GeoPoint>(
    PINCODE_COORDS["221001"]
  );
  const [pincodeQuery, setPincodeQuery] = useState("");
  const [radius, setRadius] = useState<RadiusFilter>("ALL");
  const [detecting, setDetecting] = useState(false);

  const hubsWithDistances: HubWithDistance[] = useMemo(() => {
    return REGIONAL_HUBS.map((hub) => ({
      ...hub,
      distanceKm: estimateRoadDistanceKm(
        farmerLocation.lat,
        farmerLocation.lng,
        hub.lat,
        hub.lng
      ),
    })).sort((a, b) => a.distanceKm - b.distanceKm);
  }, [farmerLocation]);

  const filteredHubs = useMemo(() => {
    if (radius === "ALL") return hubsWithDistances;
    return hubsWithDistances.filter((h) => h.distanceKm <= radius);
  }, [hubsWithDistances, radius]);

  const handleDetectLocation = async () => {
    setDetecting(true);
    try {
      const { point, usedFallback } = await detectBrowserLocation();
      setFarmerLocation(point);
      onDistrictDetected?.(point.district);
      if (usedFallback) {
        toast.info(
          isHi
            ? `GPS अनुमति नहीं मिली — ${point.district} केंद्र से दूरी दिखाई जा रही है।`
            : `Location permission unavailable — centered on ${point.district}.`
        );
      } else {
        toast.success(
          isHi
            ? `लोकेशन मिल गई: ${point.label}`
            : `Location detected: ${point.label}`
        );
      }
    } finally {
      setDetecting(false);
    }
  };

  const handlePincodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pincodeQuery.trim()) return;
    const resolved = resolvePincodeOrPlace(pincodeQuery);
    setFarmerLocation(resolved);
    onDistrictDetected?.(resolved.district);
    toast.success(
      isHi
        ? `नज़दीकी मंडी और गोला अपडेट किए गए: ${resolved.label}`
        : `Updated nearest hubs & Net Calculator for ${resolved.label}`
    );
  };

  return (
    <section
      id="locator"
      className="relative z-10 mx-auto w-full max-w-7xl 2xl:max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
    >
      <div className="rounded-3xl border border-emerald-500/25 bg-slate-950/80 p-5 backdrop-blur-2xl shadow-[0_24px_80px_rgba(0,0,0,0.75),0_0_40px_rgba(16,185,129,0.1)] sm:p-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-6 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-emerald-300">
              <Navigation className="h-3.5 w-3.5" />
              {isHi ? "लाइव मंडी और गोला मैप" : "Mandi & Gola Locator"}
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {isHi ? "नज़दीकी " : "Locate Nearby "}
              <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
                {isHi
                  ? "APMC मंडियां और सत्यापित गोला हब"
                  : "APMC Mandis & Verified Gola Hubs"}
              </span>
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              {isHi
                ? "अपना पिनकोड या GPS लोकेशन डालें — नज़दीकी खरीदार और सही रोड दूरी तुरंत देखें।"
                : "Detect GPS or enter your Pincode/Village to find exact road distances and update the Net Realization engine."}
            </p>
          </div>

          {/* Radius Filter Chips */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-1.5">
            {RADIUS_OPTIONS.map((opt) => (
              <button
                key={String(opt.value)}
                type="button"
                onClick={() => setRadius(opt.value)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                  radius === opt.value
                    ? "border border-emerald-400/50 bg-emerald-500/20 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.2)]"
                    : "border border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Location Input Bar */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={handleDetectLocation}
            disabled={detecting}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl border border-sky-400/40 bg-sky-500/15 px-4 py-2.5 text-xs font-semibold text-sky-300 transition-all hover:bg-sky-500/25 disabled:opacity-60"
          >
            {detecting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LocateFixed className="h-4 w-4" />
            )}
            {isHi ? "मेरी लोकेशन खोजें" : "Detect My Location"}
          </button>

          <form
            onSubmit={handlePincodeSubmit}
            className="flex flex-1 items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={pincodeQuery}
                onChange={(e) => setPincodeQuery(e.target.value)}
                placeholder={
                  isHi
                    ? "पिनकोड या गांव दर्ज करें (जैसे 221001, Chandauli, Buxar)..."
                    : "Enter Pincode / Village (e.g. 221001, Chandauli, Buxar)..."
                }
                className="w-full rounded-2xl border border-slate-800 bg-slate-900/90 py-2.5 pr-4 pl-10 text-xs text-white placeholder-slate-500 outline-none focus:border-emerald-400 sm:text-sm"
              />
            </div>
            <button
              type="submit"
              className="shrink-0 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2.5 text-xs font-bold text-slate-950 transition-all hover:brightness-110 sm:text-sm"
            >
              {isHi ? "खोजें" : "Find"}
            </button>
          </form>
        </div>

        {/* Map Legend */}
        <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-sky-400 ring-2 ring-sky-400/30" />
            {isHi ? "आपकी लोकेशन" : `Your Location (${farmerLocation.label})`}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-emerald-500" />
            {isHi ? "सत्यापित गोला / मिल" : "Verified Gola / Trader Hub"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-amber-500" />
            {isHi ? "APMC मंडी" : "APMC Mandi"}
          </span>
        </div>

        {/* Map + Nearest Hubs Sidebar */}
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <NearbyMandiMap
              farmerLocation={farmerLocation}
              hubs={filteredHubs}
            />
          </div>

          <div className="flex max-h-[460px] flex-col gap-3 overflow-y-auto pr-1 lg:col-span-4">
            {filteredHubs.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 text-center text-xs text-slate-400">
                {isHi
                  ? "इस दायरे में कोई मंडी या गोला नहीं मिला। दायरा बढ़ाएं।"
                  : "No Mandis or Golas found within this radius. Expand filter to 50 km or All."}
              </div>
            ) : (
              filteredHubs.map((hub) => (
                <div
                  key={hub.id}
                  className="rounded-2xl border border-slate-800/90 bg-slate-900/65 p-3.5 transition-colors hover:border-emerald-500/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        hub.hubType === "VERIFIED_GOLA"
                          ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                          : "border border-amber-500/40 bg-amber-500/15 text-amber-300"
                      }`}
                    >
                      <BadgeCheck className="h-3 w-3" />
                      {hub.hubType === "VERIFIED_GOLA"
                        ? isHi
                          ? "सत्यापित गोला"
                          : "Verified Gola"
                        : "APMC Mandi"}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-slate-200">
                      <MapPin className="h-3 w-3 text-emerald-400" />
                      {hub.distanceKm} km
                    </span>
                  </div>

                  <h3 className="mt-2 text-sm font-bold text-white">
                    {hub.name}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {hub.topCrop}:{" "}
                    <span className="font-mono font-bold text-emerald-400">
                      ₹{formatINR(hub.topRate)}/Qtl
                    </span>
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <a
                      href={`tel:${hub.phone}`}
                      onClick={() =>
                        toast.info(
                          isHi ? "डायलर खुल रहा है..." : "Opening dialer..."
                        )
                      }
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-950/70 py-1.5 text-[11px] font-semibold text-slate-200 hover:border-emerald-500/40 hover:text-emerald-300"
                    >
                      <Phone className="h-3 w-3" />
                      {isHi ? "कॉल" : "Call"}
                    </a>
                    <a
                      href={`https://wa.me/${hub.phone.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        toast.success(
                          isHi ? "व्हाट्सएप खुल रहा है..." : "Opening WhatsApp..."
                        )
                      }
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/15 py-1.5 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950"
                    >
                      <MessageCircle className="h-3 w-3" />
                      WhatsApp
                    </a>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
