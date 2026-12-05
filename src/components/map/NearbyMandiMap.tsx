"use client";

import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import {
  Circle,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import { useLanguage } from "@/context/LanguageContext";
import type { GeoPoint, RegionalHub } from "@/lib/geo-utils";

export interface HubWithDistance extends RegionalHub {
  distanceKm: number;
}

interface NearbyMandiMapProps {
  farmerLocation: GeoPoint;
  hubs: HubWithDistance[];
  focusedMandiName?: string | null;
  focusNonce?: number;
  hoveredHubId?: string | null;
  radiusFilter?: 5 | 15 | 50 | "ALL";
}

function MapController({
  center,
  hubs,
  focusedMandiName,
  focusNonce,
  markerRefs,
}: {
  center: [number, number];
  hubs: HubWithDistance[];
  focusedMandiName?: string | null;
  focusNonce?: number;
  markerRefs: React.MutableRefObject<Record<string, L.Marker | null>>;
}) {
  const map = useMap();
  const hasMountedRef = useRef(false);
  const lastCenterRef = useRef<string>(`${center[0]},${center[1]}`);

  useEffect(() => {
    const key = `${center[0]},${center[1]}`;
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      lastCenterRef.current = key;
      return;
    }
    if (lastCenterRef.current !== key) {
      lastCenterRef.current = key;
      map.flyTo(center, 12, { duration: 0.9 });
    }
  }, [center, map]);

  useEffect(() => {
    if (!focusedMandiName) return;
    const normalized = focusedMandiName.trim().toLowerCase();
    const targetHub =
      hubs.find((h) => h.name.toLowerCase() === normalized) ??
      hubs.find(
        (h) =>
          h.name.toLowerCase().includes(normalized) ||
          normalized.includes(h.district.toLowerCase())
      );

    if (!targetHub) return;

    map.flyTo([targetHub.lat, targetHub.lng], 12, { duration: 0.9 });
    const timer = setTimeout(() => {
      markerRefs.current[targetHub.id]?.openPopup();
    }, 450);

    return () => clearTimeout(timer);
  }, [focusedMandiName, focusNonce, hubs, map, markerRefs]);

  return null;
}

function createFarmerIcon() {
  return L.divIcon({
    className: "",
    html: `
      <div style="position:relative;width:24px;height:24px;display:flex;align-items:center;justify-content:center;">
        <span class="kisan-pin-pulse" style="position:absolute;width:24px;height:24px;border-radius:9999px;background:rgba(45,90,58,0.28);"></span>
        <span style="position:relative;width:14px;height:14px;border-radius:9999px;background:#1C271E;border:2.5px solid #FFFFFF;box-shadow:0 2px 8px rgba(28,39,30,0.4);"></span>
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

function createHubIcon(
  hubType: RegionalHub["hubType"],
  isHovered: boolean = false
) {
  const isTrader = hubType === "VERIFIED_GOLA";
  // Soft sage green pins for verified private Golas, warm ochre/beige pins for APMC Mandis
  const color = isTrader ? "#4D7055" : "#C08436";
  const border = isTrader ? "#FFFFFF" : "#FBF9F4";

  return L.divIcon({
    className: "",
    html: isHovered
      ? `
        <div class="kisan-marker-bounce" style="position:relative;width:28px;height:28px;display:flex;align-items:center;justify-content:center;">
          <span class="kisan-pin-pulse" style="position:absolute;width:28px;height:28px;border-radius:9999px;background:rgba(77,112,85,0.32);"></span>
          <span style="position:relative;width:22px;height:22px;border-radius:9999px;background:${color};border:3px solid #FFFFFF;box-shadow:0 6px 16px rgba(77,112,85,0.45);"></span>
        </div>
      `
      : `
        <div style="width:18px;height:18px;border-radius:9999px;background:${color};border:2.5px solid ${border};box-shadow:0 2px 8px rgba(45,55,45,0.28);"></div>
      `,
    iconSize: isHovered ? [28, 28] : [18, 18],
    iconAnchor: isHovered ? [14, 14] : [9, 9],
  });
}

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN").format(Math.round(value));
}

function buildHubWhatsAppUrl(hub: HubWithDistance) {
  const digits = hub.phone.replace(/\D/g, "");
  const message = `Namaste ${hub.ownerName} (${hub.name}), I saw your hub on KisanMart (${hub.distanceKm} km away) offering ₹${formatINR(hub.topRate)}/Qtl for ${hub.topCrop}. I want to discuss selling my harvest.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export default function NearbyMandiMap({
  farmerLocation,
  hubs,
  focusedMandiName,
  focusNonce,
  hoveredHubId,
  radiusFilter = "ALL",
}: NearbyMandiMapProps) {
  const { lang } = useLanguage();
  const isHi = lang === "hi";
  const markerRefs = useRef<Record<string, L.Marker | null>>({});

  const farmerIcon = useMemo(() => createFarmerIcon(), []);
  const traderIcon = useMemo(() => createHubIcon("VERIFIED_GOLA", false), []);
  const mandiIcon = useMemo(() => createHubIcon("APMC_MANDI", false), []);
  const hoveredTraderIcon = useMemo(
    () => createHubIcon("VERIFIED_GOLA", true),
    []
  );
  const hoveredMandiIcon = useMemo(
    () => createHubIcon("APMC_MANDI", true),
    []
  );

  const center: [number, number] = [farmerLocation.lat, farmerLocation.lng];
  const radarRadiusMeters =
    radiusFilter === "ALL" ? 65000 : radiusFilter * 1000;

  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-2xl border border-[#E8E2D5] bg-[#F3EFE6] sm:h-[460px]">
      <MapContainer
        center={center}
        zoom={10}
        scrollWheelZoom={false}
        className="z-10 h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapController
          center={center}
          hubs={hubs}
          focusedMandiName={focusedMandiName}
          focusNonce={focusNonce}
          markerRefs={markerRefs}
        />

        {/* Dynamic Proximity Radar Ring */}
        <Circle
          center={center}
          radius={radarRadiusMeters}
          pathOptions={{
            color: "#4D7055",
            weight: 1.5,
            dashArray: "6 6",
            fillColor: "#4D7055",
            fillOpacity: 0.08,
          }}
        />
        <Circle
          center={center}
          radius={radarRadiusMeters * 0.52}
          pathOptions={{
            color: "#4D7055",
            weight: 1,
            opacity: 0.35,
            fillColor: "#4D7055",
            fillOpacity: 0.04,
          }}
        />

        {/* Farmer Pin */}
        <Marker position={center} icon={farmerIcon} zIndexOffset={700}>
          <Popup className="kisan-leaflet-popup">
            <div className="min-w-[170px] p-1">
              <p className="text-[10px] font-bold tracking-wider text-[#4D7055] uppercase">
                {isHi ? "आपकी लोकेशन" : "Your Location"}
              </p>
              <p className="mt-0.5 text-sm font-bold text-[#1C271E]">
                {farmerLocation.label}
              </p>
              <p className="mt-0.5 text-xs text-[#5C665D]">
                {isHi ? "जिला" : "District"}: {farmerLocation.district}
              </p>
            </div>
          </Popup>
        </Marker>

        {/* APMC Mandis & Verified Gola/Trader Hubs */}
        {hubs.map((hub) => {
          const isHovered = hoveredHubId === hub.id;
          const icon =
            hub.hubType === "VERIFIED_GOLA"
              ? isHovered
                ? hoveredTraderIcon
                : traderIcon
              : isHovered
                ? hoveredMandiIcon
                : mandiIcon;

          return (
            <Marker
              key={hub.id}
              position={[hub.lat, hub.lng]}
              icon={icon}
              zIndexOffset={isHovered ? 900 : 100}
              ref={(instance) => {
                markerRefs.current[hub.id] = instance;
              }}
            >
              <Popup className="kisan-leaflet-popup">
                <div className="min-w-[225px] p-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        hub.hubType === "VERIFIED_GOLA"
                          ? "bg-[#EAF1EC] text-[#2D5A3A]"
                          : "bg-[#FDF6EC] text-[#9A6623]"
                      }`}
                    >
                      {hub.hubType === "VERIFIED_GOLA"
                        ? isHi
                          ? "सत्यापित गोला व मिल"
                          : "Verified Gola/Mill"
                        : isHi
                          ? "सरकारी मंडी"
                          : "APMC Mandi"}
                    </span>
                    <span className="text-[11px] font-semibold text-[#5C665D] tabular-nums">
                      {hub.distanceKm} {isHi ? "किमी" : "km"}
                    </span>
                  </div>

                  <h4 className="mt-2 text-sm font-bold text-[#1C271E]">
                    {hub.name}
                  </h4>
                  <p className="mt-0.5 text-[11px] text-[#5C665D]">
                    {hub.ownerName} • {hub.phone}
                  </p>

                  <div className="mt-2 rounded-lg bg-[#F7F4EC] px-2.5 py-1.5 text-xs">
                    <span className="text-[#5C665D]">
                      {isHi
                        ? `शीर्ष भाव (${hub.topCrop}): `
                        : `Top Rate (${hub.topCrop}): `}
                    </span>
                    <span className="font-bold text-[#2D5A3A] tabular-nums">
                      ₹{formatINR(hub.topRate)}/{isHi ? "क्विंटल" : "Qtl"}
                    </span>
                  </div>

                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <a
                      href={`tel:${hub.phone}`}
                      className="rounded-lg bg-[#4D7055] px-2 py-1.5 text-center text-[11px] font-semibold text-white hover:bg-[#3E5C46]"
                    >
                      {isHi ? "कॉल करें" : "Call"}
                    </a>
                    <a
                      href={buildHubWhatsAppUrl(hub)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-[#DCD6C8] bg-white px-2 py-1.5 text-center text-[11px] font-semibold text-[#1C271E] hover:bg-[#F5F1E8]"
                    >
                      {isHi ? "व्हाट्सएप" : "WhatsApp"}
                    </a>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
