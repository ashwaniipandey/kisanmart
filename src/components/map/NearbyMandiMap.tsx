"use client";

import { useEffect, useMemo } from "react";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import type { GeoPoint, RegionalHub } from "@/lib/geo-utils";

export interface HubWithDistance extends RegionalHub {
  distanceKm: number;
}

interface NearbyMandiMapProps {
  farmerLocation: GeoPoint;
  hubs: HubWithDistance[];
}

function MapRecenter({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, map.getZoom(), { duration: 0.8 });
  }, [center, map]);
  return null;
}

function createFarmerIcon() {
  return L.divIcon({
    className: "",
    html: `
      <div style="position:relative;width:24px;height:24px;display:flex;align-items:center;justify-content:center;">
        <span class="kisan-pin-pulse" style="position:absolute;width:24px;height:24px;border-radius:9999px;background:rgba(56,189,248,0.45);"></span>
        <span style="position:relative;width:14px;height:14px;border-radius:9999px;background:#38bdf8;border:2.5px solid #ffffff;box-shadow:0 0 14px rgba(56,189,248,0.9);"></span>
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

function createHubIcon(hubType: RegionalHub["hubType"]) {
  const isTrader = hubType === "VERIFIED_GOLA";
  const color = isTrader ? "#10b981" : "#f59e0b";
  const shadow = isTrader
    ? "rgba(16,185,129,0.75)"
    : "rgba(245,158,11,0.75)";

  return L.divIcon({
    className: "",
    html: `
      <div style="width:18px;height:18px;border-radius:9999px;background:${color};border:2.5px solid #020617;box-shadow:0 0 14px ${shadow};"></div>
    `,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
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
}: NearbyMandiMapProps) {
  const farmerIcon = useMemo(() => createFarmerIcon(), []);
  const traderIcon = useMemo(() => createHubIcon("VERIFIED_GOLA"), []);
  const mandiIcon = useMemo(() => createHubIcon("APMC_MANDI"), []);

  const center: [number, number] = [farmerLocation.lat, farmerLocation.lng];

  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-2xl border border-slate-800 bg-[#020617] sm:h-[460px]">
      <MapContainer
        center={center}
        zoom={9}
        scrollWheelZoom={false}
        className="h-full w-full z-10"
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        <MapRecenter center={center} />

        {/* Farmer Blue Pulsing Pin */}
        <Marker position={center} icon={farmerIcon}>
          <Popup className="kisan-leaflet-popup">
            <div className="min-w-[170px] p-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
                Your Location
              </p>
              <p className="mt-0.5 text-sm font-bold text-white">
                {farmerLocation.label}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                District: {farmerLocation.district}
              </p>
            </div>
          </Popup>
        </Marker>

        {/* APMC Mandis & Verified Gola/Trader Hubs */}
        {hubs.map((hub) => (
          <Marker
            key={hub.id}
            position={[hub.lat, hub.lng]}
            icon={hub.hubType === "VERIFIED_GOLA" ? traderIcon : mandiIcon}
          >
            <Popup className="kisan-leaflet-popup">
              <div className="min-w-[225px] p-1">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                      hub.hubType === "VERIFIED_GOLA"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                        : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                    }`}
                  >
                    {hub.hubType === "VERIFIED_GOLA"
                      ? "Verified Gola/Mill"
                      : "APMC Mandi"}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-slate-300">
                    {hub.distanceKm} km
                  </span>
                </div>

                <h4 className="mt-2 text-sm font-bold text-white">
                  {hub.name}
                </h4>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {hub.ownerName} • {hub.phone}
                </p>

                <div className="mt-2 rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1.5 text-xs">
                  <span className="text-slate-400">Top Rate ({hub.topCrop}): </span>
                  <span className="font-mono font-bold text-emerald-400">
                    ₹{formatINR(hub.topRate)}/Qtl
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  <a
                    href={`tel:${hub.phone}`}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-center text-[11px] font-semibold text-slate-200 hover:border-emerald-500/50 hover:text-emerald-300"
                  >
                    Call
                  </a>
                  <a
                    href={buildHubWhatsAppUrl(hub)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-emerald-500/25 border border-emerald-500/40 px-2 py-1.5 text-center text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950"
                  >
                    WhatsApp
                  </a>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
