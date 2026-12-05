"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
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
  findNearestDistrict,
  resolvePincodeOrPlace,
  type GeoPoint,
} from "@/lib/geo-utils";
import {
  calculateHaversine,
  geocodeAddress,
  lookupPincode,
  reverseGeocode,
} from "@/lib/pincode-service";
import type { HubWithDistance } from "@/components/map/NearbyMandiMap";

const NearbyMandiMap = dynamic(
  () => import("@/components/map/NearbyMandiMap"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[420px] w-full items-center justify-center rounded-2xl border border-[#E8E2D5] bg-[#F3EFE6] text-xs text-[#4D7055] sm:h-[460px]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading interactive map...
      </div>
    ),
  }
);

type RadiusFilter = 5 | 15 | 50 | "ALL";

interface MandiLocatorSectionProps {
  onDistrictDetected?: (district: SupportedDistrict) => void;
  onCoordsDetected?: (coords: { lat: number; lng: number } | null) => void;
  focusedMandiName?: string | null;
  focusNonce?: number;
}

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN").format(Math.round(value));
}

export default function MandiLocatorSection({
  onDistrictDetected,
  onCoordsDetected,
  focusedMandiName,
  focusNonce = 0,
}: MandiLocatorSectionProps) {
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  const [farmerLocation, setFarmerLocation] = useState<GeoPoint>(
    PINCODE_COORDS["221001"]
  );
  const [locationTitle, setLocationTitle] = useState<string>(
    PINCODE_COORDS["221001"].label
  );
  const [pincodeQuery, setPincodeQuery] = useState("");
  const [radius, setRadius] = useState<RadiusFilter>("ALL");
  const [detecting, setDetecting] = useState(false);
  const [searching, setSearching] = useState(false);
  const [activeHubName, setActiveHubName] = useState<string | null>(
    focusedMandiName ?? null
  );
  const [hoveredHubId, setHoveredHubId] = useState<string | null>(null);
  const [localFocusNonce, setLocalFocusNonce] = useState(0);

  useEffect(() => {
    if (focusedMandiName) {
      setActiveHubName(focusedMandiName);
      setRadius("ALL");
    }
  }, [focusedMandiName, focusNonce]);

  const radiusOptions: { value: RadiusFilter; label: string }[] = [
    { value: 5, label: isHi ? "5 किमी" : "5 km" },
    { value: 15, label: isHi ? "15 किमी" : "15 km" },
    { value: 50, label: isHi ? "50 किमी" : "50 km" },
    { value: "ALL", label: isHi ? "सभी" : "All" },
  ];

  const hubsWithDistances: HubWithDistance[] = useMemo(() => {
    return REGIONAL_HUBS.map((hub) => {
      const haversineKm = calculateHaversine(
        farmerLocation.lat,
        farmerLocation.lng,
        hub.lat,
        hub.lng
      );
      return {
        ...hub,
        distanceKm: Math.max(2, Math.round(haversineKm * 1.2)),
      };
    }).sort((a, b) => a.distanceKm - b.distanceKm);
  }, [farmerLocation]);

  const filteredHubs = useMemo(() => {
    if (radius === "ALL") return hubsWithDistances;
    return hubsWithDistances.filter((h) => h.distanceKm <= radius);
  }, [hubsWithDistances, radius]);

  const handleDetectLocation = async () => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      toast.info(
        isHi
          ? "ब्राउज़र में GPS उपलब्ध नहीं है।"
          : "GPS geolocation is unavailable in this browser."
      );
      return;
    }

    setDetecting(true);
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 8000,
          maximumAge: 30000,
        });
      });

      const lat = Number(pos.coords.latitude.toFixed(5));
      const lng = Number(pos.coords.longitude.toFixed(5));
      const rev = await reverseGeocode(lat, lng);
      const nearestSupported = findNearestDistrict(lat, lng);
      const displayDistrict = rev.district || nearestSupported;
      const pinSuffix = rev.postcode ? ` (${rev.postcode})` : "";
      const label = `${displayDistrict}${pinSuffix}`;

      const nextPoint: GeoPoint = {
        lat,
        lng,
        label,
        district: nearestSupported,
      };

      setFarmerLocation(nextPoint);
      setLocationTitle(label);
      onDistrictDetected?.(nearestSupported);
      onCoordsDetected?.({ lat, lng });

      toast.success(
        isHi
          ? `लोकेशन मिल गई: ${label} — मंडी भाड़ा अपडेट किया गया`
          : `Location detected: ${label} — freight deductions updated`
      );
    } catch {
      const fallback = PINCODE_COORDS["221001"];
      setFarmerLocation(fallback);
      setLocationTitle(fallback.label);
      onDistrictDetected?.(fallback.district);
      onCoordsDetected?.({ lat: fallback.lat, lng: fallback.lng });
      toast.info(
        isHi
          ? `GPS अनुमति नहीं मिली — ${fallback.district} केंद्र से दूरी दिखाई जा रही है।`
          : `Location permission unavailable — centered on ${fallback.district}.`
      );
    } finally {
      setDetecting(false);
    }
  };

  const handlePincodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = pincodeQuery.trim();
    if (!q) return;

    setSearching(true);
    try {
      const digits = q.replace(/\D/g, "");
      const isPincode = /^\d{6}$/.test(q) || digits.length === 6;

      const [geo, postal] = await Promise.all([
        geocodeAddress(q),
        isPincode ? lookupPincode(digits) : Promise.resolve(null),
      ]);

      if (geo) {
        const nearestSupported = findNearestDistrict(geo.lat, geo.lng);
        const label = postal
          ? `${postal.district}, ${postal.state} (${digits})`
          : geo.displayName.split(",").slice(0, 2).join(", ");
        const nextPoint: GeoPoint = {
          lat: geo.lat,
          lng: geo.lng,
          label,
          district: nearestSupported,
        };
        setFarmerLocation(nextPoint);
        setLocationTitle(label);
        onDistrictDetected?.(nearestSupported);
        onCoordsDetected?.({ lat: geo.lat, lng: geo.lng });

        // Ensure pan-India searches reveal ranked hubs rather than showing an empty sidebar
        const minDistance = Math.min(
          ...REGIONAL_HUBS.map((h) =>
            Math.round(calculateHaversine(geo.lat, geo.lng, h.lat, h.lng) * 1.2)
          )
        );
        if (radius !== "ALL" && minDistance > radius) {
          setRadius("ALL");
        }

        toast.success(
          isHi
            ? `लोकेशन अपडेट: ${label} — मंडी दूरी व भाड़ा अपडेट किया गया`
            : `Updated map & freight deductions for ${label}`
        );
      } else {
        const resolved = resolvePincodeOrPlace(q);
        setFarmerLocation(resolved);
        setLocationTitle(resolved.label);
        onDistrictDetected?.(resolved.district);
        onCoordsDetected?.({ lat: resolved.lat, lng: resolved.lng });
        toast.success(
          isHi
            ? `नज़दीकी मंडी और गोला अपडेट किए गए: ${resolved.label}`
            : `Updated nearest hubs & Net Calculator for ${resolved.label}`
        );
      }
    } finally {
      setSearching(false);
    }
  };

  return (
    <section
      id="locator"
      className="relative z-10 mx-auto w-full max-w-[1536px] px-6 py-16 lg:px-12 lg:py-24"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.99 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="animate-landing rounded-3xl border border-[#E8E2D5] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(45,55,45,0.04)] sm:p-8"
      >
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#ECE7DC] pb-6 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0EBE1] px-3.5 py-1 text-xs font-semibold text-[#4A574C]">
              <Navigation className="h-3.5 w-3.5 text-[#4D7055]" />
              {isHi ? "लाइव मंडी और गोला मानचित्र" : "Mandi & Gola Locator"}
            </span>
            <h2 className="font-editorial mt-3 text-2xl font-bold tracking-tight text-[#1C271E] sm:text-3xl">
              {isHi ? "नज़दीकी " : "Locate Nearby "}
              <span className="text-[#4D7055]">
                {isHi
                  ? "सरकारी मंडियां और सत्यापित गोला केंद्र"
                  : "APMC Mandis & Verified Gola Hubs"}
              </span>
            </h2>
            <p className="mt-1.5 text-sm text-[#5C665D]">
              {isHi
                ? "भारत का कोई भी 6-अंकीय पिनकोड, गांव या लोकेशन दर्ज करें — वास्तविक रोड दूरी व भाड़ा तुरंत अपडेट होगा।"
                : "Detect GPS or enter any 6-digit Indian Pincode or village to pan the map and recalculate live freight deductions."}
            </p>
          </div>

          {/* Radius Filter Chips */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#E8E2D5] bg-[#F5F1E8] p-1.5">
            {radiusOptions.map((opt) => (
              <button
                key={String(opt.value)}
                type="button"
                onClick={() => setRadius(opt.value)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all duration-500 ${
                  radius === opt.value
                    ? "bg-[#4D7055] text-white shadow-sm"
                    : "text-[#5C665D] hover:text-[#1C271E]"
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
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#E8E2D5] bg-[#EAF1EC] px-4 py-2.5 text-xs font-semibold text-[#2D5A3A] transition-all duration-500 hover:bg-[#dce8df] active:scale-[0.97] disabled:opacity-60"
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
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7D887E]" />
              <input
                type="text"
                value={pincodeQuery}
                onChange={(e) => setPincodeQuery(e.target.value)}
                placeholder={
                  isHi
                    ? "कोई भी भारतीय पिनकोड या गांव दर्ज करें (जैसे 221001, 302001, चंदौली)..."
                    : "Enter any Indian Pincode or village (e.g. 221001, 302001, Chandauli)..."
                }
                className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] py-2.5 pr-4 pl-10 text-xs text-[#1C271E] placeholder-[#7D887E] outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30 sm:text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#4D7055] px-5 py-2.5 text-xs font-semibold text-white transition-all duration-500 hover:bg-[#3E5C46] active:scale-[0.97] disabled:opacity-60 sm:text-sm"
            >
              {searching && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {isHi ? "खोजें" : "Find"}
            </button>
          </form>
        </div>

        {/* Map Legend */}
        <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-[#5C665D]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#1C271E] ring-2 ring-[#4D7055]/30" />
            {isHi
              ? `आपकी लोकेशन (${locationTitle})`
              : `Your Location (${locationTitle})`}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#4D7055]" />
            {isHi ? "सत्यापित गोला और मिल" : "Verified Gola / Trader Hub"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#C08436]" />
            {isHi ? "सरकारी कृषि मंडी" : "APMC Mandi"}
          </span>
        </div>

        {/* Map + Nearest Hubs Sidebar */}
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <NearbyMandiMap
              farmerLocation={farmerLocation}
              hubs={filteredHubs}
              focusedMandiName={activeHubName}
              focusNonce={focusNonce + localFocusNonce}
              hoveredHubId={hoveredHubId}
              radiusFilter={radius}
            />
          </div>

          <div className="flex max-h-[460px] flex-col gap-3 overflow-y-auto pr-1 lg:col-span-4">
            {filteredHubs.length === 0 ? (
              <div className="rounded-2xl border border-[#E8E2D5] bg-[#FAFAF7] p-5 text-center text-xs text-[#5C665D]">
                {isHi
                  ? "इस दायरे में कोई मंडी या गोला नहीं मिला। दायरा बढ़ाएं।"
                  : "No Mandis or Golas found within this radius. Expand filter to 50 km or All."}
              </div>
            ) : (
              filteredHubs.map((hub) => {
                const isFocused =
                  Boolean(activeHubName) &&
                  (hub.name.toLowerCase() === activeHubName?.toLowerCase() ||
                    hub.name
                      .toLowerCase()
                      .includes((activeHubName ?? "").toLowerCase()));

                return (
                  <div
                    key={hub.id}
                    onMouseEnter={() => setHoveredHubId(hub.id)}
                    onMouseLeave={() => setHoveredHubId(null)}
                    onClick={() => {
                      setActiveHubName(hub.name);
                      setLocalFocusNonce((n) => n + 1);
                    }}
                    className={`cursor-pointer rounded-2xl border p-4 transition-all duration-500 ${
                      isFocused
                        ? "border-[#4D7055] bg-[#F7FAF7] shadow-md"
                        : "border-[#E8E2D5] bg-[#FAFAF7] hover:-translate-y-0.5 hover:border-[#4D7055]/60 hover:bg-white hover:shadow-sm"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          hub.hubType === "VERIFIED_GOLA"
                            ? "bg-[#EAF1EC] text-[#2D5A3A]"
                            : "bg-[#FDF6EC] text-[#9A6623]"
                        }`}
                      >
                        <BadgeCheck className="h-3 w-3" />
                        {hub.hubType === "VERIFIED_GOLA"
                          ? isHi
                            ? "सत्यापित गोला"
                            : "Verified Gola"
                          : isHi
                            ? "सरकारी मंडी"
                            : "APMC Mandi"}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1C271E] tabular-nums">
                        <MapPin className="h-3 w-3 text-[#4D7055]" />
                        {hub.distanceKm} {isHi ? "किमी" : "km"}
                      </span>
                    </div>

                    <h3 className="mt-2 text-sm font-bold text-[#1C271E]">
                      {hub.name}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-[#5C665D]">
                      {hub.topCrop}:{" "}
                      <span className="font-bold text-[#2D5A3A] tabular-nums">
                        ₹{formatINR(hub.topRate)}/Qtl
                      </span>
                    </p>

                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <a
                        href={`tel:${hub.phone}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toast.info(
                            isHi ? "डायलर खुल रहा है..." : "Opening dialer..."
                          );
                        }}
                        className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#4D7055] py-1.5 text-[11px] font-semibold text-white hover:bg-[#3E5C46]"
                      >
                        <Phone className="h-3 w-3" />
                        {isHi ? "कॉल" : "Call"}
                      </a>
                      <a
                        href={`https://wa.me/${hub.phone.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => {
                          e.stopPropagation();
                          toast.success(
                            isHi
                              ? "व्हाट्सएप खुल रहा है..."
                              : "Opening WhatsApp..."
                          );
                        }}
                        className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#DCD6C8] bg-white py-1.5 text-[11px] font-semibold text-[#1C271E] hover:bg-[#F5F1E8]"
                      >
                        <MessageCircle className="h-3 w-3 text-[#4D7055]" />
                        {isHi ? "व्हाट्सएप" : "WhatsApp"}
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
