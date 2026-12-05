import type { BusinessTypeValue } from "@/lib/auth";

export interface ProcurementRateDTO {
  id: string;
  buyingPrice: number;
  minQuantityQtl: number;
  paymentTerms: string;
  validUntil: string;
  createdAt: string;
  commodity: {
    id: string;
    name: string;
    hindiName: string;
  };
  buyer: {
    id: string;
    name: string;
    businessName: string | null;
    businessType: BusinessTypeValue | null;
    phone: string;
    address: string | null;
    district: string | null;
    pincode: string | null;
    verified: boolean;
  };
}

const DEFAULT_VALID_UNTIL = new Date(
  Date.now() + 7 * 24 * 60 * 60 * 1000
).toISOString();

export const SEED_PROCUREMENT_RATES: ProcurementRateDTO[] = [
  {
    id: "proc-seed-1",
    buyingPrice: 2540,
    minQuantityQtl: 25,
    paymentTerms: "Same day RTGS",
    validUntil: DEFAULT_VALID_UNTIL,
    createdAt: "2026-12-05T08:00:00.000Z",
    commodity: { id: "comm-wheat", name: "Wheat", hindiName: "गेहूं" },
    buyer: {
      id: "fallback-buyer-1",
      name: "Rajeshwar Agarwal",
      businessName: "Kashi Annapurna Roller Flour Mills",
      businessType: "MILL_OWNER",
      phone: "+919839001122",
      address: "Industrial Estate, Chandpur, Varanasi",
      district: "Varanasi",
      pincode: "221005",
      verified: true,
    },
  },
  {
    id: "proc-seed-2",
    buyingPrice: 5790,
    minQuantityQtl: 15,
    paymentTerms: "Cash on spot",
    validUntil: DEFAULT_VALID_UNTIL,
    createdAt: "2026-12-05T07:30:00.000Z",
    commodity: { id: "comm-mustard", name: "Mustard", hindiName: "सरसों" },
    buyer: {
      id: "fallback-buyer-2",
      name: "Pradeep Jaiswal",
      businessName: "Vindhya Gola & Grain Traders",
      businessType: "GOLA_TRADER",
      phone: "+919793667788",
      address: "Gola Mandi Road, Mirzapur",
      district: "Mirzapur",
      pincode: "231001",
      verified: true,
    },
  },
  {
    id: "proc-seed-3",
    buyingPrice: 3020,
    minQuantityQtl: 40,
    paymentTerms: "Same day RTGS",
    validUntil: DEFAULT_VALID_UNTIL,
    createdAt: "2026-12-05T06:45:00.000Z",
    commodity: { id: "comm-paddy", name: "Paddy", hindiName: "धान" },
    buyer: {
      id: "fallback-buyer-3",
      name: "Anil Kumar Maurya",
      businessName: "Purvanchal Dhan Arhtiya Hub",
      businessType: "MANDI_ARHTIYA",
      phone: "+919415889900",
      address: "Chandauli Grain Yard",
      district: "Chandauli",
      pincode: "232104",
      verified: true,
    },
  },
];

const globalForProc = globalThis as unknown as {
  fallbackProcurementRates?: ProcurementRateDTO[];
};

export function getFallbackProcurementRates(): ProcurementRateDTO[] {
  if (!globalForProc.fallbackProcurementRates) {
    globalForProc.fallbackProcurementRates = [...SEED_PROCUREMENT_RATES];
  }
  return globalForProc.fallbackProcurementRates;
}

export function upsertFallbackProcurementRate(
  rate: ProcurementRateDTO
): void {
  const list = getFallbackProcurementRates();
  const idx = list.findIndex(
    (r) =>
      r.buyer.id === rate.buyer.id &&
      r.commodity.name.toLowerCase() === rate.commodity.name.toLowerCase()
  );
  if (idx >= 0) {
    list[idx] = rate;
  } else {
    list.unshift(rate);
  }
}

export function deleteFallbackProcurementRate(
  id: string,
  buyerId: string
): boolean {
  const list = getFallbackProcurementRates();
  const idx = list.findIndex((r) => r.id === id && r.buyer.id === buyerId);
  if (idx === -1) return false;
  list.splice(idx, 1);
  return true;
}
