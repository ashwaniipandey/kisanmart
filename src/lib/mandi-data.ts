import { getCoordinatesForDistrict } from "@/lib/india-geo-data";

export const FREIGHT_BASE_LOADING_CHARGE = 600; // ₹600 flat loading/unloading
export const FREIGHT_RATE_PER_QTL_KM = 2.0; // ₹2.0 per quintal per km (per 10 Qtl batch)

export const SUPPORTED_DISTRICTS = [
  "Varanasi",
  "Chandauli",
  "Mirzapur",
  "Ghazipur",
  "Jaunpur",
  "Ballia",
  "Sonbhadra",
  "Buxar",
] as const;

export type SupportedDistrict = (typeof SUPPORTED_DISTRICTS)[number];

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
  // North Zone
  {
    name: "Khanna APMC (Punjab)",
    district: "Khanna",
    state: "Punjab",
    latitude: 30.7071,
    longitude: 76.2167,
    baseDistanceKm: 14,
  },
  {
    name: "Karnal Mandi (Haryana)",
    district: "Karnal",
    state: "Haryana",
    latitude: 29.6857,
    longitude: 76.9905,
    baseDistanceKm: 18,
  },
  {
    name: "Azadpur Mandi (Delhi)",
    district: "Azadpur",
    state: "Delhi",
    latitude: 28.7077,
    longitude: 77.1778,
    baseDistanceKm: 15,
  },
  {
    name: "Shimla APMC (HP)",
    district: "Shimla",
    state: "Himachal Pradesh",
    latitude: 31.1048,
    longitude: 77.1734,
    baseDistanceKm: 20,
  },
  {
    name: "Kota Mandi (Rajasthan)",
    district: "Kota",
    state: "Rajasthan",
    latitude: 25.2138,
    longitude: 75.8648,
    baseDistanceKm: 16,
  },
  // West Zone
  {
    name: "Lasalgaon APMC (Maharashtra)",
    district: "Nashik",
    state: "Maharashtra",
    latitude: 20.1456,
    longitude: 74.2292,
    baseDistanceKm: 22,
  },
  {
    name: "Unjha APMC (Gujarat)",
    district: "Unjha",
    state: "Gujarat",
    latitude: 23.8037,
    longitude: 72.3886,
    baseDistanceKm: 18,
  },
  {
    name: "Rajkot Mandi (Gujarat)",
    district: "Rajkot",
    state: "Gujarat",
    latitude: 22.3039,
    longitude: 70.8022,
    baseDistanceKm: 19,
  },
  // Central Zone
  {
    name: "Indore APMC (MP)",
    district: "Indore",
    state: "Madhya Pradesh",
    latitude: 22.7196,
    longitude: 75.8577,
    baseDistanceKm: 14,
  },
  {
    name: "Neemuch Mandi (MP)",
    district: "Neemuch",
    state: "Madhya Pradesh",
    latitude: 24.4738,
    longitude: 74.8726,
    baseDistanceKm: 17,
  },
  // South Zone
  {
    name: "Guntur APMC (Andhra Pradesh)",
    district: "Guntur",
    state: "Andhra Pradesh",
    latitude: 16.3067,
    longitude: 80.4365,
    baseDistanceKm: 16,
  },
  {
    name: "Erode Mandi (Tamil Nadu)",
    district: "Erode",
    state: "Tamil Nadu",
    latitude: 11.341,
    longitude: 77.7172,
    baseDistanceKm: 15,
  },
  {
    name: "Shimoga APMC (Karnataka)",
    district: "Shimoga",
    state: "Karnataka",
    latitude: 13.9299,
    longitude: 75.5681,
    baseDistanceKm: 18,
  },
  // East Zone
  {
    name: "Gulabbagh Mandi (Purnea, Bihar)",
    district: "Purnea",
    state: "Bihar",
    latitude: 25.7771,
    longitude: 87.4753,
    baseDistanceKm: 14,
  },
  {
    name: "Burdwan Mandi (WB)",
    district: "Purba Bardhaman",
    state: "West Bengal",
    latitude: 23.2324,
    longitude: 87.8615,
    baseDistanceKm: 16,
  },
];

// Realistic road distance matrix (in km) from 8 UP/Bihar districts to regional Mandis
const DISTRICT_ROAD_DISTANCES: Record<string, Record<string, number>> = {
  varanasi: {
    "Varanasi (Chandanpur Mandi)": 12,
    "Chandauli Grain Mandi": 36,
    "Mirzapur Krishi Mandi": 64,
    "Ghazipur Mandi": 72,
  },
  chandauli: {
    "Varanasi (Chandanpur Mandi)": 38,
    "Chandauli Grain Mandi": 10,
    "Mirzapur Krishi Mandi": 78,
    "Ghazipur Mandi": 62,
  },
  mirzapur: {
    "Varanasi (Chandanpur Mandi)": 64,
    "Chandauli Grain Mandi": 76,
    "Mirzapur Krishi Mandi": 11,
    "Ghazipur Mandi": 124,
  },
  ghazipur: {
    "Varanasi (Chandanpur Mandi)": 72,
    "Chandauli Grain Mandi": 60,
    "Mirzapur Krishi Mandi": 122,
    "Ghazipur Mandi": 10,
  },
  jaunpur: {
    "Varanasi (Chandanpur Mandi)": 58,
    "Chandauli Grain Mandi": 86,
    "Mirzapur Krishi Mandi": 92,
    "Ghazipur Mandi": 84,
  },
  ballia: {
    "Varanasi (Chandanpur Mandi)": 136,
    "Chandauli Grain Mandi": 122,
    "Mirzapur Krishi Mandi": 188,
    "Ghazipur Mandi": 68,
  },
  sonbhadra: {
    "Varanasi (Chandanpur Mandi)": 96,
    "Chandauli Grain Mandi": 92,
    "Mirzapur Krishi Mandi": 82,
    "Ghazipur Mandi": 148,
  },
  buxar: {
    "Varanasi (Chandanpur Mandi)": 114,
    "Chandauli Grain Mandi": 82,
    "Mirzapur Krishi Mandi": 142,
    "Ghazipur Mandi": 46,
  },
};

export const SEED_DAILY_PRICES: SeedPriceEntry[] = [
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
  // National APMC Daily Prices (Wheat)
  { mandiName: "Khanna APMC (Punjab)", commodityName: "Wheat", modalPrice: 2480, minPrice: 2410, maxPrice: 2530 },
  { mandiName: "Karnal Mandi (Haryana)", commodityName: "Wheat", modalPrice: 2510, minPrice: 2440, maxPrice: 2560 },
  { mandiName: "Azadpur Mandi (Delhi)", commodityName: "Wheat", modalPrice: 2620, minPrice: 2540, maxPrice: 2680 },
  { mandiName: "Shimla APMC (HP)", commodityName: "Wheat", modalPrice: 2590, minPrice: 2500, maxPrice: 2650 },
  { mandiName: "Kota Mandi (Rajasthan)", commodityName: "Wheat", modalPrice: 2540, minPrice: 2460, maxPrice: 2610 },
  { mandiName: "Lasalgaon APMC (Maharashtra)", commodityName: "Wheat", modalPrice: 2740, minPrice: 2660, maxPrice: 2810 },
  { mandiName: "Unjha APMC (Gujarat)", commodityName: "Wheat", modalPrice: 2680, minPrice: 2600, maxPrice: 2750 },
  { mandiName: "Rajkot Mandi (Gujarat)", commodityName: "Wheat", modalPrice: 2660, minPrice: 2580, maxPrice: 2720 },
  { mandiName: "Indore APMC (MP)", commodityName: "Wheat", modalPrice: 2780, minPrice: 2690, maxPrice: 2860 },
  { mandiName: "Neemuch Mandi (MP)", commodityName: "Wheat", modalPrice: 2710, minPrice: 2620, maxPrice: 2790 },
  { mandiName: "Guntur APMC (Andhra Pradesh)", commodityName: "Wheat", modalPrice: 2760, minPrice: 2670, maxPrice: 2830 },
  { mandiName: "Erode Mandi (Tamil Nadu)", commodityName: "Wheat", modalPrice: 2810, minPrice: 2720, maxPrice: 2890 },
  { mandiName: "Shimoga APMC (Karnataka)", commodityName: "Wheat", modalPrice: 2790, minPrice: 2700, maxPrice: 2860 },
  { mandiName: "Gulabbagh Mandi (Purnea, Bihar)", commodityName: "Wheat", modalPrice: 2495, minPrice: 2420, maxPrice: 2560 },
  { mandiName: "Burdwan Mandi (WB)", commodityName: "Wheat", modalPrice: 2565, minPrice: 2490, maxPrice: 2630 },
  // National APMC Daily Prices (Paddy)
  { mandiName: "Khanna APMC (Punjab)", commodityName: "Paddy", modalPrice: 2990, minPrice: 2910, maxPrice: 3060 },
  { mandiName: "Karnal Mandi (Haryana)", commodityName: "Paddy", modalPrice: 3080, minPrice: 2980, maxPrice: 3160 },
  { mandiName: "Azadpur Mandi (Delhi)", commodityName: "Paddy", modalPrice: 3120, minPrice: 3030, maxPrice: 3190 },
  { mandiName: "Shimla APMC (HP)", commodityName: "Paddy", modalPrice: 2940, minPrice: 2850, maxPrice: 3010 },
  { mandiName: "Kota Mandi (Rajasthan)", commodityName: "Paddy", modalPrice: 3020, minPrice: 2940, maxPrice: 3090 },
  { mandiName: "Lasalgaon APMC (Maharashtra)", commodityName: "Paddy", modalPrice: 2960, minPrice: 2880, maxPrice: 3040 },
  { mandiName: "Unjha APMC (Gujarat)", commodityName: "Paddy", modalPrice: 2910, minPrice: 2830, maxPrice: 2990 },
  { mandiName: "Rajkot Mandi (Gujarat)", commodityName: "Paddy", modalPrice: 2890, minPrice: 2800, maxPrice: 2960 },
  { mandiName: "Indore APMC (MP)", commodityName: "Paddy", modalPrice: 2975, minPrice: 2890, maxPrice: 3050 },
  { mandiName: "Neemuch Mandi (MP)", commodityName: "Paddy", modalPrice: 2930, minPrice: 2840, maxPrice: 3000 },
  { mandiName: "Guntur APMC (Andhra Pradesh)", commodityName: "Paddy", modalPrice: 3060, minPrice: 2970, maxPrice: 3140 },
  { mandiName: "Erode Mandi (Tamil Nadu)", commodityName: "Paddy", modalPrice: 3090, minPrice: 3000, maxPrice: 3160 },
  { mandiName: "Shimoga APMC (Karnataka)", commodityName: "Paddy", modalPrice: 3045, minPrice: 2950, maxPrice: 3120 },
  { mandiName: "Gulabbagh Mandi (Purnea, Bihar)", commodityName: "Paddy", modalPrice: 2880, minPrice: 2790, maxPrice: 2950 },
  { mandiName: "Burdwan Mandi (WB)", commodityName: "Paddy", modalPrice: 2950, minPrice: 2860, maxPrice: 3020 },
  // National APMC Daily Prices (Mustard)
  { mandiName: "Khanna APMC (Punjab)", commodityName: "Mustard", modalPrice: 5720, minPrice: 5590, maxPrice: 5830 },
  { mandiName: "Karnal Mandi (Haryana)", commodityName: "Mustard", modalPrice: 5790, minPrice: 5660, maxPrice: 5890 },
  { mandiName: "Azadpur Mandi (Delhi)", commodityName: "Mustard", modalPrice: 5860, minPrice: 5720, maxPrice: 5950 },
  { mandiName: "Shimla APMC (HP)", commodityName: "Mustard", modalPrice: 5760, minPrice: 5620, maxPrice: 5860 },
  { mandiName: "Kota Mandi (Rajasthan)", commodityName: "Mustard", modalPrice: 5940, minPrice: 5810, maxPrice: 6040 },
  { mandiName: "Lasalgaon APMC (Maharashtra)", commodityName: "Mustard", modalPrice: 5830, minPrice: 5700, maxPrice: 5920 },
  { mandiName: "Unjha APMC (Gujarat)", commodityName: "Mustard", modalPrice: 5910, minPrice: 5780, maxPrice: 6010 },
  { mandiName: "Rajkot Mandi (Gujarat)", commodityName: "Mustard", modalPrice: 5880, minPrice: 5740, maxPrice: 5970 },
  { mandiName: "Indore APMC (MP)", commodityName: "Mustard", modalPrice: 5850, minPrice: 5710, maxPrice: 5940 },
  { mandiName: "Neemuch Mandi (MP)", commodityName: "Mustard", modalPrice: 5890, minPrice: 5750, maxPrice: 5980 },
  { mandiName: "Guntur APMC (Andhra Pradesh)", commodityName: "Mustard", modalPrice: 5810, minPrice: 5680, maxPrice: 5900 },
  { mandiName: "Erode Mandi (Tamil Nadu)", commodityName: "Mustard", modalPrice: 5840, minPrice: 5710, maxPrice: 5930 },
  { mandiName: "Shimoga APMC (Karnataka)", commodityName: "Mustard", modalPrice: 5800, minPrice: 5670, maxPrice: 5890 },
  { mandiName: "Gulabbagh Mandi (Purnea, Bihar)", commodityName: "Mustard", modalPrice: 5710, minPrice: 5580, maxPrice: 5810 },
  { mandiName: "Burdwan Mandi (WB)", commodityName: "Mustard", modalPrice: 5750, minPrice: 5620, maxPrice: 5840 },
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
    advisoryText: "Steady arrivals expected; factor freight before dispatch.",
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
    advisoryText: "Moderate upward drift, but long haul erodes margin on medium loads.",
  },
];

const DISTRICT_COORDS: Record<string, { lat: number; lng: number }> = {
  varanasi: { lat: 25.3176, lng: 82.9739 },
  chandauli: { lat: 25.2604, lng: 83.2645 },
  mirzapur: { lat: 25.1337, lng: 82.5644 },
  ghazipur: { lat: 25.5878, lng: 83.5783 },
  jaunpur: { lat: 25.7464, lng: 82.6837 },
  ballia: { lat: 25.758, lng: 84.1487 },
  sonbhadra: { lat: 24.685, lng: 83.068 },
  buxar: { lat: 25.5647, lng: 83.9777 },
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
  userDistrict?: string,
  userCoords?: { lat: number; lng: number } | null
): number {
  if (
    userCoords &&
    Number.isFinite(userCoords.lat) &&
    Number.isFinite(userCoords.lng)
  ) {
    const straightKm = haversineKm(
      userCoords.lat,
      userCoords.lng,
      mandi.latitude,
      mandi.longitude
    );
    return Math.max(2, Math.round(straightKm * 1.2));
  }

  const normalizedDistrict = (userDistrict?.trim() || "varanasi").toLowerCase();

  const roadMap = DISTRICT_ROAD_DISTANCES[normalizedDistrict];
  if (roadMap && typeof roadMap[mandi.name] === "number") {
    return roadMap[mandi.name];
  }

  if (DISTRICT_COORDS[normalizedDistrict]) {
    const origin = DISTRICT_COORDS[normalizedDistrict];
    const straightKm = haversineKm(
      origin.lat,
      origin.lng,
      mandi.latitude,
      mandi.longitude
    );
    return Math.max(10, Math.round(straightKm * 1.2));
  }

  const nationalOrigin = getCoordinatesForDistrict(normalizedDistrict);
  if (nationalOrigin) {
    const straightKm = haversineKm(
      nationalOrigin.lat,
      nationalOrigin.lng,
      mandi.latitude,
      mandi.longitude
    );
    return Math.max(5, Math.round(straightKm * 1.2));
  }

  const fallback = SEED_MANDIS.find((m) => m.name === mandi.name);
  return fallback ? fallback.baseDistanceKm : 25;
}
