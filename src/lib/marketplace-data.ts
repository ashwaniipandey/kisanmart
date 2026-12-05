export type QualityGradeType = "GRADE_A" | "GRADE_B" | "GRADE_C";
export type ListingStatusType =
  | "AVAILABLE"
  | "UNDER_NEGOTIATION"
  | "SOLD"
  | "EXPIRED";

export interface CropListingDTO {
  id: string;
  farmerPhone: string;
  farmerName: string;
  cropName: string;
  variety: string | null;
  quantityQuintal: number;
  expectedPrice: number;
  quality: QualityGradeType;
  imageUrl: string | null;
  harvestDate: string | null;
  village: string;
  district: string;
  state: string;
  pickupAvailable: boolean;
  status: ListingStatusType;
  createdAt: string;
}

export interface BuyerDirectoryDTO {
  id: string;
  companyName: string;
  contactPerson: string;
  phone: string;
  buyerType: string;
  verified: boolean;
  district: string;
  state: string;
  targetCrops: string[];
  rating: number;
  createdAt: string;
}

export const SEED_CROP_LISTINGS: CropListingDTO[] = [
  {
    id: "listing-seed-1",
    farmerPhone: "+919839112233",
    farmerName: "Mahendra Patel",
    cropName: "Wheat",
    variety: "Sharbati (HD-2967)",
    quantityQuintal: 65,
    expectedPrice: 2490,
    quality: "GRADE_A",
    imageUrl: null,
    harvestDate: "2026-12-02T00:00:00.000Z",
    village: "Chandanpur",
    district: "Varanasi",
    state: "Uttar Pradesh",
    pickupAvailable: true,
    status: "AVAILABLE",
    createdAt: "2026-12-05T08:30:00.000Z",
  },
  {
    id: "listing-seed-2",
    farmerPhone: "+919415223344",
    farmerName: "Suresh Kumar Singh",
    cropName: "Paddy",
    variety: "Basmati 1509",
    quantityQuintal: 120,
    expectedPrice: 2980,
    quality: "GRADE_A",
    imageUrl: null,
    harvestDate: "2026-11-29T00:00:00.000Z",
    village: "Sakaldiha",
    district: "Chandauli",
    state: "Uttar Pradesh",
    pickupAvailable: true,
    status: "AVAILABLE",
    createdAt: "2026-12-05T07:15:00.000Z",
  },
  {
    id: "listing-seed-3",
    farmerPhone: "+919793445566",
    farmerName: "Ramlakhan Verma",
    cropName: "Mustard",
    variety: "Pusa Bold",
    quantityQuintal: 38,
    expectedPrice: 5750,
    quality: "GRADE_B",
    imageUrl:
      "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=600&auto=format&fit=crop&q=80",
    harvestDate: "2026-12-01T00:00:00.000Z",
    village: "Chunar",
    district: "Mirzapur",
    state: "Uttar Pradesh",
    pickupAvailable: false,
    status: "UNDER_NEGOTIATION",
    createdAt: "2026-12-04T16:45:00.000Z",
  },
  {
    id: "listing-seed-4",
    farmerPhone: "+919918778899",
    farmerName: "Dinesh Kushwaha",
    cropName: "Pulses",
    variety: "Arhar (Tur) Bahar",
    quantityQuintal: 45,
    expectedPrice: 7150,
    quality: "GRADE_A",
    imageUrl: null,
    harvestDate: "2026-12-03T00:00:00.000Z",
    village: "Saidpur",
    district: "Ghazipur",
    state: "Uttar Pradesh",
    pickupAvailable: true,
    status: "AVAILABLE",
    createdAt: "2026-12-04T14:20:00.000Z",
  },
];

export const SEED_BUYERS: BuyerDirectoryDTO[] = [
  {
    id: "buyer-seed-1",
    companyName: "Kashi Annapurna Roller Flour Mills",
    contactPerson: "Rajeshwar Agarwal",
    phone: "+919839001122",
    buyerType: "Flour Mill",
    verified: true,
    district: "Varanasi",
    state: "Uttar Pradesh",
    targetCrops: ["Wheat"],
    rating: 4.9,
    createdAt: "2026-12-01T10:00:00.000Z",
  },
  {
    id: "buyer-seed-2",
    companyName: "Purvanchal Dhan Kisan FPO",
    contactPerson: "Anil Kumar Maurya",
    phone: "+919415889900",
    buyerType: "FPO",
    verified: true,
    district: "Chandauli",
    state: "Uttar Pradesh",
    targetCrops: ["Paddy", "Wheat"],
    rating: 4.8,
    createdAt: "2026-12-01T10:00:00.000Z",
  },
  {
    id: "buyer-seed-3",
    companyName: "Vindhya Agro Oil & Grain Traders",
    contactPerson: "Pradeep Jaiswal",
    phone: "+919793667788",
    buyerType: "Grain Trader",
    verified: true,
    district: "Mirzapur",
    state: "Uttar Pradesh",
    targetCrops: ["Mustard", "Wheat"],
    rating: 4.7,
    createdAt: "2026-12-01T10:00:00.000Z",
  },
  {
    id: "buyer-seed-4",
    companyName: "Ganga Valley Agri Exports Pvt Ltd",
    contactPerson: "Vikramaditya Rai",
    phone: "+919935443322",
    buyerType: "Exporter",
    verified: true,
    district: "Ghazipur",
    state: "Uttar Pradesh",
    targetCrops: ["Paddy", "Mustard", "Pulses"],
    rating: 4.9,
    createdAt: "2026-12-01T10:00:00.000Z",
  },
  {
    id: "buyer-seed-5",
    companyName: "Sarnath Krishi Samridhi FPO",
    contactPerson: "Sunita Devi",
    phone: "+919450112299",
    buyerType: "FPO",
    verified: true,
    district: "Varanasi",
    state: "Uttar Pradesh",
    targetCrops: ["Wheat", "Paddy", "Mustard", "Pulses"],
    rating: 4.8,
    createdAt: "2026-12-01T10:00:00.000Z",
  },
];

// In-memory store for fallback mode when PostgreSQL is offline
const globalForFallback = globalThis as unknown as {
  fallbackListings?: CropListingDTO[];
};

export function getFallbackListings(): CropListingDTO[] {
  if (!globalForFallback.fallbackListings) {
    globalForFallback.fallbackListings = [...SEED_CROP_LISTINGS];
  }
  return globalForFallback.fallbackListings;
}

export function addFallbackListing(listing: CropListingDTO): void {
  const list = getFallbackListings();
  list.unshift(listing);
}

export function updateFallbackListing(
  id: string,
  updates: Partial<Pick<CropListingDTO, "status" | "expectedPrice" | "quantityQuintal">>
): CropListingDTO | null {
  const list = getFallbackListings();
  const idx = list.findIndex((item) => item.id === id);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...updates };
  return list[idx];
}

export function deleteFallbackListing(id: string): boolean {
  const list = getFallbackListings();
  const idx = list.findIndex((item) => item.id === id);
  if (idx === -1) return false;
  list.splice(idx, 1);
  return true;
}
