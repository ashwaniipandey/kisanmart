export const FREIGHT_BASE_LOADING_CHARGE = 600; // ₹600 flat loading/unloading
export const FREIGHT_RATE_PER_QTL_KM = 2.0; // ₹2.0 per quintal per km

export interface SeedCommodity {
  name: string;
  hindiName: string;
}

export interface SeedMandi {
  name: string;
  district: string;
  state: string;
  latitude: number;
  longitude: number;
  baseDistanceKm: number;
}

export interface SeedPriceEntry {
  mandiName: string;
  commodityName: string;
  modalPrice: number;
  minPrice: number;
  maxPrice: number;
}

export interface SeedPredictionEntry {
  mandiName: string;
  commodityName: string;
  predictedPrice: number;
  trend: "UPWARD" | "DOWNWARD" | "STABLE";
  confidenceScore: number;
  advisoryText: string;
}

export const SEED_COMMODITIES: SeedCommodity[] = [
  { name: "Wheat", hindiName: "गेहूं" },
  { name: "Paddy", hindiName: "धान" },
  { name: "Mustard", hindiName: "सरसों" },
];

export const SEED_MANDIS: SeedMandi[] = [
  {
    name: "Varanasi (Chandanpur Mandi)",
    district: "Varanasi",
    state: "Uttar Pradesh",
    latitude: 25.3176,
    longitude: 82.9739,
    baseDistanceKm: 12,
  },
  {
    name: "Chandauli Grain Mandi",
    district: "Chandauli",
    state: "Uttar Pradesh",
    latitude: 25.2604,
    longitude: 83.2645,
    baseDistanceKm: 36,
  },
  {
    name: "Mirzapur Krishi Mandi",
    district: "Mirzapur",
    state: "Uttar Pradesh",
    latitude: 25.1337,
    longitude: 82.5644,
    baseDistanceKm: 64,
  },
  {
    name: "Ghazipur Mandi",
    district: "Ghazipur",
    state: "Uttar Pradesh",
    latitude: 25.5878,
    longitude: 83.5783,
    baseDistanceKm: 72,
  },
];

export const SEED_DAILY_PRICES: SeedPriceEntry[] = [
  // Wheat (Base Modal: Varanasi ₹2,420, Chandauli ₹2,580, Mirzapur ₹2,690, Ghazipur ₹2,510)
  {
    mandiName: "Varanasi (Chandanpur Mandi)",
    commodityName: "Wheat",
    modalPrice: 2420,
    minPrice: 2360,
    maxPrice: 2490,
  },
  {
    mandiName: "Chandauli Grain Mandi",
    commodityName: "Wheat",
    modalPrice: 2580,
    minPrice: 2510,
    maxPrice: 2640,
  },
  {
    mandiName: "Mirzapur Krishi Mandi",
    commodityName: "Wheat",
    modalPrice: 2690,
    minPrice: 2610,
    maxPrice: 2740,
  },
  {
    mandiName: "Ghazipur Mandi",
    commodityName: "Wheat",
    modalPrice: 2510,
    minPrice: 2440,
    maxPrice: 2575,
  },

  // Paddy
  {
    mandiName: "Varanasi (Chandanpur Mandi)",
    commodityName: "Paddy",
    modalPrice: 2890,
    minPrice: 2810,
    maxPrice: 2950,
  },
  {
    mandiName: "Chandauli Grain Mandi",
    commodityName: "Paddy",
    modalPrice: 2960,
    minPrice: 2880,
    maxPrice: 3020,
  },
  {
    mandiName: "Mirzapur Krishi Mandi",
    commodityName: "Paddy",
    modalPrice: 3040,
    minPrice: 2950,
    maxPrice: 3110,
  },
  {
    mandiName: "Ghazipur Mandi",
    commodityName: "Paddy",
    modalPrice: 2920,
    minPrice: 2840,
    maxPrice: 2990,
  },

  // Mustard
  {
    mandiName: "Varanasi (Chandanpur Mandi)",
    commodityName: "Mustard",
    modalPrice: 5650,
    minPrice: 5520,
    maxPrice: 5760,
  },
  {
    mandiName: "Chandauli Grain Mandi",
    commodityName: "Mustard",
    modalPrice: 5740,
    minPrice: 5610,
    maxPrice: 5830,
  },
  {
    mandiName: "Mirzapur Krishi Mandi",
    commodityName: "Mustard",
    modalPrice: 5820,
    minPrice: 5690,
    maxPrice: 5910,
  },
  {
    mandiName: "Ghazipur Mandi",
    commodityName: "Mustard",
    modalPrice: 5690,
    minPrice: 5560,
    maxPrice: 5780,
  },
];

export const SEED_PREDICTIONS: SeedPredictionEntry[] = [
  {
    mandiName: "Varanasi (Chandanpur Mandi)",
    commodityName: "Wheat",
    predictedPrice: 2475,
    trend: "UPWARD",
    confidenceScore: 0.87,
    advisoryText: "Strong local mill demand; low transport keeps net profit highest.",
  },
  {
    mandiName: "Chandauli Grain Mandi",
    commodityName: "Wheat",
    predictedPrice: 2560,
    trend: "STABLE",
    confidenceScore: 0.82,
    advisoryText: "Steady arrivals expected; factor ₹2/Qtl/km freight before dispatch.",
  },
  {
    mandiName: "Mirzapur Krishi Mandi",
    commodityName: "Wheat",
    predictedPrice: 2665,
    trend: "DOWNWARD",
    confidenceScore: 0.79,
    advisoryText: "Peak sticker price softening due to higher outstation supply.",
  },
  {
    mandiName: "Ghazipur Mandi",
    commodityName: "Wheat",
    predictedPrice: 2525,
    trend: "UPWARD",
    confidenceScore: 0.76,
    advisoryText: "Moderate upward drift, but 72 km haul erodes margin on medium loads.",
  },
];

const DISTRICT_COORDS: Record<string, { lat: number; lng: number }> = {
  varanasi: { lat: 25.3176, lng: 82.9739 },
  chandauli: { lat: 25.2604, lng: 83.2645 },
  mirzapur: { lat: 25.1337, lng: 82.5644 },
  ghazipur: { lat: 25.5878, lng: 83.5783 },
};

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function getDistanceKmForMandi(
  mandi: { name: string; latitude: number; longitude: number },
  userDistrict?: string
): number {
  const normalizedDistrict = userDistrict?.trim().toLowerCase();

  // Default / Varanasi farm origin uses the canonical benchmark distances
  if (!normalizedDistrict || normalizedDistrict === "varanasi") {
    const match = SEED_MANDIS.find((m) => m.name === mandi.name);
    if (match) return match.baseDistanceKm;
  }

  if (normalizedDistrict && DISTRICT_COORDS[normalizedDistrict]) {
    const origin = DISTRICT_COORDS[normalizedDistrict];
    const straightKm = haversineKm(
      origin.lat,
      origin.lng,
      mandi.latitude,
      mandi.longitude
    );
    // Apply 1.2x road factor and minimum 10 km local haul
    return Math.max(10, Math.round(straightKm * 1.2));
  }

  const fallback = SEED_MANDIS.find((m) => m.name === mandi.name);
  return fallback ? fallback.baseDistanceKm : 25;
}
