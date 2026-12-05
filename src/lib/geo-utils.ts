import type { SupportedDistrict } from "@/lib/mandi-data";

export interface GeoPoint {
  lat: number;
  lng: number;
  label: string;
  district: SupportedDistrict;
}

export interface RegionalHub {
  id: string;
  name: string;
  hubType: "APMC_MANDI" | "VERIFIED_GOLA";
  district: SupportedDistrict;
  lat: number;
  lng: number;
  verified: boolean;
  ownerName: string;
  phone: string;
  topCrop: string;
  topRate: number;
}

export const PINCODE_COORDS: Record<string, GeoPoint> = {
  "221001": { lat: 25.3176, lng: 82.9739, label: "Varanasi (221001)", district: "Varanasi" },
  "232104": { lat: 25.2604, lng: 83.2645, label: "Chandauli (232104)", district: "Chandauli" },
  "231001": { lat: 25.1337, lng: 82.5644, label: "Mirzapur (231001)", district: "Mirzapur" },
  "233001": { lat: 25.5878, lng: 83.5783, label: "Ghazipur (233001)", district: "Ghazipur" },
  "222001": { lat: 25.7464, lng: 82.6837, label: "Jaunpur (222001)", district: "Jaunpur" },
  "277001": { lat: 25.758, lng: 84.1487, label: "Ballia (277001)", district: "Ballia" },
  "231216": { lat: 24.685, lng: 83.068, label: "Robertsganj (231216)", district: "Sonbhadra" },
  "802101": { lat: 25.5647, lng: 83.9777, label: "Buxar (802101)", district: "Buxar" },
};

const VILLAGE_OR_DISTRICT_ALIASES: Record<string, string> = {
  varanasi: "221001",
  ramnagar: "221001",
  chandanpur: "221001",
  sarnath: "221001",
  chandauli: "232104",
  sakaldiha: "232104",
  mirzapur: "231001",
  chunar: "231001",
  ghazipur: "233001",
  saidpur: "233001",
  jaunpur: "222001",
  ballia: "277001",
  robertsganj: "231216",
  sonbhadra: "231216",
  buxar: "802101",
};

export const REGIONAL_HUBS: RegionalHub[] = [
  {
    id: "hub-mandi-varanasi",
    name: "Varanasi (Chandanpur Mandi)",
    hubType: "APMC_MANDI",
    district: "Varanasi",
    lat: 25.3176,
    lng: 82.9739,
    verified: true,
    ownerName: "APMC Mandi Samiti Varanasi",
    phone: "+915422501100",
    topCrop: "Wheat",
    topRate: 2420,
  },
  {
    id: "hub-mandi-chandauli",
    name: "Chandauli Grain Mandi",
    hubType: "APMC_MANDI",
    district: "Chandauli",
    lat: 25.2604,
    lng: 83.2645,
    verified: true,
    ownerName: "APMC Mandi Samiti Chandauli",
    phone: "+915412262200",
    topCrop: "Wheat",
    topRate: 2580,
  },
  {
    id: "hub-mandi-mirzapur",
    name: "Mirzapur Krishi Mandi",
    hubType: "APMC_MANDI",
    district: "Mirzapur",
    lat: 25.1337,
    lng: 82.5644,
    verified: true,
    ownerName: "APMC Mandi Samiti Mirzapur",
    phone: "+915442253300",
    topCrop: "Wheat",
    topRate: 2690,
  },
  {
    id: "hub-mandi-ghazipur",
    name: "Ghazipur Mandi",
    hubType: "APMC_MANDI",
    district: "Ghazipur",
    lat: 25.5878,
    lng: 83.5783,
    verified: true,
    ownerName: "APMC Mandi Samiti Ghazipur",
    phone: "+915482224400",
    topCrop: "Wheat",
    topRate: 2510,
  },
  {
    id: "hub-gola-kashi",
    name: "Kashi Annapurna Flour Mill",
    hubType: "VERIFIED_GOLA",
    district: "Varanasi",
    lat: 25.2985,
    lng: 82.9412,
    verified: true,
    ownerName: "Rajeshwar Agarwal",
    phone: "+919839001122",
    topCrop: "Wheat",
    topRate: 2540,
  },
  {
    id: "hub-gola-purvanchal",
    name: "Purvanchal Dhan Kisan Gola",
    hubType: "VERIFIED_GOLA",
    district: "Chandauli",
    lat: 25.281,
    lng: 83.229,
    verified: true,
    ownerName: "Anil Kumar Maurya",
    phone: "+919415889900",
    topCrop: "Paddy",
    topRate: 3010,
  },
  {
    id: "hub-gola-vindhya",
    name: "Vindhya Agro Oil & Gola Hub",
    hubType: "VERIFIED_GOLA",
    district: "Mirzapur",
    lat: 25.149,
    lng: 82.589,
    verified: true,
    ownerName: "Pradeep Jaiswal",
    phone: "+919793667788",
    topCrop: "Mustard",
    topRate: 5790,
  },
  {
    id: "hub-gola-ganga",
    name: "Ganga Valley Agri Gola",
    hubType: "VERIFIED_GOLA",
    district: "Ghazipur",
    lat: 25.569,
    lng: 83.541,
    verified: true,
    ownerName: "Vikramaditya Rai",
    phone: "+919935443322",
    topCrop: "Pulses",
    topRate: 7220,
  },
];

export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function estimateRoadDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const straight = haversineDistanceKm(lat1, lng1, lat2, lng2);
  return Math.max(2, Math.round(straight * 1.2));
}

export function findNearestDistrict(
  lat: number,
  lng: number
): SupportedDistrict {
  let closest: SupportedDistrict = "Varanasi";
  let minKm = Infinity;
  for (const point of Object.values(PINCODE_COORDS)) {
    const km = haversineDistanceKm(lat, lng, point.lat, point.lng);
    if (km < minKm) {
      minKm = km;
      closest = point.district;
    }
  }
  return closest;
}

export function resolvePincodeOrPlace(query: string): GeoPoint {
  const cleaned = query.trim().toLowerCase();

  if (PINCODE_COORDS[cleaned]) {
    return PINCODE_COORDS[cleaned];
  }

  for (const [alias, pincode] of Object.entries(VILLAGE_OR_DISTRICT_ALIASES)) {
    if (cleaned.includes(alias)) {
      return {
        ...PINCODE_COORDS[pincode],
        label: `${query.trim()} (${pincode})`,
      };
    }
  }

  // Deterministic fallback for any 6-digit UP/Bihar pincode
  const digits = cleaned.replace(/\D/g, "");
  if (digits.length === 6) {
    const seed = Number(digits.slice(-3));
    const latOffset = ((seed % 40) - 20) * 0.015;
    const lngOffset = (((seed * 7) % 40) - 20) * 0.018;
    const lat = Number((25.3176 + latOffset).toFixed(4));
    const lng = Number((82.9739 + lngOffset).toFixed(4));
    return {
      lat,
      lng,
      label: `Pincode ${digits}`,
      district: findNearestDistrict(lat, lng),
    };
  }

  return PINCODE_COORDS["221001"];
}

export function detectBrowserLocation(): Promise<{
  point: GeoPoint;
  usedFallback: boolean;
}> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      resolve({ point: PINCODE_COORDS["221001"], usedFallback: true });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        const district = findNearestDistrict(lat, lng);
        resolve({
          point: {
            lat,
            lng,
            label: `Live GPS (${district})`,
            district,
          },
          usedFallback: false,
        });
      },
      () => {
        resolve({ point: PINCODE_COORDS["221001"], usedFallback: true });
      },
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 60000 }
    );
  });
}
