import { getCoordinatesForDistrict } from "@/lib/india-geo-data";
import { SEED_MANDIS } from "@/lib/mandi-data";
import { calculateHaversine } from "@/lib/pincode-service";
import type { BusinessTypeValue, UserRoleType } from "@/lib/auth";

export interface NearestMandiAssignment {
  mandiName: string;
  district: string;
  state: string;
  distanceKm: number;
}

export interface FarmerAnnualYearRow {
  year: number;
  totalQtl: number;
  mandiQtl: number;
  directMillQtl: number;
  avgRatePerQtl: number;
  grossEarningsINR: number;
}

export interface MillAnnualYearRow {
  year: number;
  totalQtl: number;
  totalSpendINR: number;
  directFarmGatePct: number;
  mandiArhtiyaPct: number;
}

export interface GolaDualYearRow {
  year: number;
  collectedFromFarmersQtl: number;
  liquidatedToMillsQtl: number;
  liquidatedToMandisQtl: number;
  turnoverINR: number;
}

export interface CropDistributionPill {
  crop: string;
  qtl: number;
  sharePct: number;
}

export interface RoleTradeLedger {
  ledgerMode: "FARMER" | "MILL" | "GOLA";
  farmerSummary?: {
    totalLifetimeQtl: number;
    totalNetRealizationINR: number;
    bestSellingCrop: string;
    annualSales: FarmerAnnualYearRow[];
    cropDistribution: CropDistributionPill[];
  };
  millSummary?: {
    totalAnnualProcurementQtl: number;
    totalCapitalDeployedINR: number;
    capacityUtilizationMtDay: number;
    annualSourcing: MillAnnualYearRow[];
    commodityBreakdown: CropDistributionPill[];
  };
  golaSummary?: {
    totalCollectedQtl: number;
    totalLiquidatedQtl: number;
    avgMarginPerQtl: number;
    dualLedger: GolaDualYearRow[];
    cropDistribution: CropDistributionPill[];
  };
}

export function resolveNearestMandi(
  district?: string | null
): NearestMandiAssignment {
  const origin = getCoordinatesForDistrict(district || "Varanasi") ?? {
    lat: 25.3176,
    lng: 82.9739,
  };

  let best = SEED_MANDIS[0];
  let bestKm = Infinity;

  for (const mandi of SEED_MANDIS) {
    const km = calculateHaversine(
      origin.lat,
      origin.lng,
      mandi.latitude,
      mandi.longitude
    );
    if (km < bestKm) {
      bestKm = km;
      best = mandi;
    }
  }

  return {
    mandiName: best.name,
    district: best.district,
    state: best.state,
    distanceKm: Math.max(4, Math.round(bestKm * 1.15)),
  };
}

export function buildRoleTradeLedger(params: {
  role: UserRoleType;
  businessType: BusinessTypeValue | null;
  activeVolumeQtl?: number;
}): RoleTradeLedger {
  const { role, businessType, activeVolumeQtl = 0 } = params;
  const extraQtl = Math.max(0, Math.round(activeVolumeQtl));

  if (role === "FARMER") {
    const annualSales: FarmerAnnualYearRow[] = [
      {
        year: 2026,
        totalQtl: 145 + extraQtl,
        mandiQtl: 55,
        directMillQtl: 90 + extraQtl,
        avgRatePerQtl: 2680,
        grossEarningsINR: (145 + extraQtl) * 2680,
      },
      {
        year: 2025,
        totalQtl: 120,
        mandiQtl: 68,
        directMillQtl: 52,
        avgRatePerQtl: 2540,
        grossEarningsINR: 120 * 2540,
      },
      {
        year: 2024,
        totalQtl: 80,
        mandiQtl: 62,
        directMillQtl: 18,
        avgRatePerQtl: 2390,
        grossEarningsINR: 80 * 2390,
      },
    ];

    const totalLifetimeQtl = annualSales.reduce((s, r) => s + r.totalQtl, 0);
    const totalNetRealizationINR = annualSales.reduce(
      (s, r) => s + Math.round(r.grossEarningsINR * 0.965),
      0
    );

    return {
      ledgerMode: "FARMER",
      farmerSummary: {
        totalLifetimeQtl,
        totalNetRealizationINR,
        bestSellingCrop: "Wheat (Sharbati)",
        annualSales,
        cropDistribution: [
          { crop: "Wheat", qtl: 180 + extraQtl, sharePct: 52 },
          { crop: "Paddy", qtl: 120, sharePct: 35 },
          { crop: "Mustard", qtl: 45, sharePct: 13 },
        ],
      },
    };
  }

  if (businessType === "MILL_OWNER" || businessType === "CORPORATE") {
    const annualSourcing: MillAnnualYearRow[] = [
      {
        year: 2026,
        totalQtl: 14800 + extraQtl,
        totalSpendINR: (14800 + extraQtl) * 2610,
        directFarmGatePct: 68,
        mandiArhtiyaPct: 32,
      },
      {
        year: 2025,
        totalQtl: 13200,
        totalSpendINR: 13200 * 2490,
        directFarmGatePct: 54,
        mandiArhtiyaPct: 46,
      },
      {
        year: 2024,
        totalQtl: 11400,
        totalSpendINR: 11400 * 2340,
        directFarmGatePct: 41,
        mandiArhtiyaPct: 59,
      },
    ];

    return {
      ledgerMode: "MILL",
      millSummary: {
        totalAnnualProcurementQtl: annualSourcing[0].totalQtl,
        totalCapitalDeployedINR: annualSourcing.reduce(
          (s, r) => s + r.totalSpendINR,
          0
        ),
        capacityUtilizationMtDay: 48.5,
        annualSourcing,
        commodityBreakdown: [
          { crop: "Sharbati Wheat", qtl: 9200, sharePct: 62 },
          { crop: "Hybrid Mustard", qtl: 3100, sharePct: 21 },
          { crop: "Grade-A Paddy", qtl: 2500, sharePct: 17 },
        ],
      },
    };
  }

  // GOLA_TRADER or MANDI_ARHTIYA
  const dualLedger: GolaDualYearRow[] = [
    {
      year: 2026,
      collectedFromFarmersQtl: 6420 + extraQtl,
      liquidatedToMillsQtl: 4380 + Math.round(extraQtl * 0.7),
      liquidatedToMandisQtl: 1940,
      turnoverINR: (6420 + extraQtl) * 2640,
    },
    {
      year: 2025,
      collectedFromFarmersQtl: 5890,
      liquidatedToMillsQtl: 3920,
      liquidatedToMandisQtl: 1890,
      turnoverINR: 5890 * 2510,
    },
    {
      year: 2024,
      collectedFromFarmersQtl: 4950,
      liquidatedToMillsQtl: 3050,
      liquidatedToMandisQtl: 1820,
      turnoverINR: 4950 * 2360,
    },
  ];

  return {
    ledgerMode: "GOLA",
    golaSummary: {
      totalCollectedQtl: dualLedger.reduce(
        (s, r) => s + r.collectedFromFarmersQtl,
        0
      ),
      totalLiquidatedQtl: dualLedger.reduce(
        (s, r) => s + r.liquidatedToMillsQtl + r.liquidatedToMandisQtl,
        0
      ),
      avgMarginPerQtl: 115,
      dualLedger,
      cropDistribution: [
        { crop: "Wheat", qtl: 3420, sharePct: 53 },
        { crop: "Paddy", qtl: 2150, sharePct: 33 },
        { crop: "Mustard", qtl: 850, sharePct: 14 },
      ],
    },
  };
}
