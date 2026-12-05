import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  FREIGHT_BASE_LOADING_CHARGE,
  FREIGHT_RATE_PER_QTL_KM,
  SEED_COMMODITIES,
  SEED_DAILY_PRICES,
  SEED_MANDIS,
  SEED_PREDICTIONS,
  getDistanceKmForMandi,
} from "@/lib/mandi-data";

export interface CalculateRequestBody {
  cropName: string;
  quantityQtl: number;
  userDistrict?: string;
  userCoords?: { lat: number; lng: number } | null;
  dieselMultiplier?: number;
}

export interface MandiCalculationResult {
  mandiId: string;
  mandiName: string;
  district: string;
  state: string;
  distanceKm: number;
  modalPrice: number;
  minPrice: number;
  maxPrice: number;
  grossRevenue: number;
  baseLoadingCharge: number;
  variableTransportCost: number;
  transportCost: number;
  netProfit: number;
  isBest: boolean;
  prediction?: {
    predictedPrice: number;
    trend: "UPWARD" | "DOWNWARD" | "STABLE";
    confidenceScore: number;
    advisoryText: string;
  };
}

interface RawMandiPriceRow {
  mandiId: string;
  mandiName: string;
  district: string;
  state: string;
  latitude: number;
  longitude: number;
  modalPrice: number;
  minPrice: number;
  maxPrice: number;
  prediction?: {
    predictedPrice: number;
    trend: "UPWARD" | "DOWNWARD" | "STABLE";
    confidenceScore: number;
    advisoryText: string;
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<CalculateRequestBody>;
    const cropName = typeof body.cropName === "string" ? body.cropName.trim() : "";
    const quantityQtl = Number(body.quantityQtl);
    const userDistrict =
      typeof body.userDistrict === "string" && body.userDistrict.trim().length > 0
        ? body.userDistrict.trim()
        : "Varanasi";
    const userCoords =
      body.userCoords &&
      typeof body.userCoords.lat === "number" &&
      typeof body.userCoords.lng === "number" &&
      Number.isFinite(body.userCoords.lat) &&
      Number.isFinite(body.userCoords.lng)
        ? { lat: body.userCoords.lat, lng: body.userCoords.lng }
        : null;
    const rawMultiplier = Number(body.dieselMultiplier);
    const dieselMultiplier =
      Number.isFinite(rawMultiplier) && rawMultiplier >= 0.8 && rawMultiplier <= 2.0
        ? rawMultiplier
        : 1.0;

    if (!cropName) {
      return NextResponse.json(
        { error: "cropName is required (e.g., Wheat, Paddy, Mustard)." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(quantityQtl) || quantityQtl <= 0 || quantityQtl > 10000) {
      return NextResponse.json(
        { error: "quantityQtl must be a valid number between 1 and 10,000." },
        { status: 400 }
      );
    }

    let source: "database" | "fallback" = "database";
    let resolvedCropName = cropName;
    let resolvedHindiName = "";
    let rows: RawMandiPriceRow[] = [];

    try {
      const commodity = await prisma.commodity.findFirst({
        where: {
          name: {
            equals: cropName,
            mode: "insensitive",
          },
        },
      });

      if (commodity) {
        resolvedCropName = commodity.name;
        resolvedHindiName = commodity.hindiName;

        const dailyPrices = await prisma.mandiDailyPrice.findMany({
          where: { commodityId: commodity.id },
          include: { mandi: true },
          orderBy: { recordDate: "desc" },
        });

        const predictions = await prisma.pricePrediction.findMany({
          where: { commodityId: commodity.id },
          orderBy: { forecastDate: "desc" },
        });

        const seenMandis = new Set<string>();
        for (const price of dailyPrices) {
          if (seenMandis.has(price.mandiId)) continue;
          seenMandis.add(price.mandiId);

          const pred = predictions.find((p) => p.mandiId === price.mandiId);
          rows.push({
            mandiId: price.mandi.id,
            mandiName: price.mandi.name,
            district: price.mandi.district,
            state: price.mandi.state,
            latitude: price.mandi.latitude,
            longitude: price.mandi.longitude,
            modalPrice: price.modalPrice,
            minPrice: price.minPrice,
            maxPrice: price.maxPrice,
            prediction: pred
              ? {
                  predictedPrice: pred.predictedPrice,
                  trend: pred.trend,
                  confidenceScore: pred.confidenceScore,
                  advisoryText: pred.advisoryText,
                }
              : undefined,
          });
        }
      }
    } catch {
      // Graceful fallback when PostgreSQL is not running or unreachable
      source = "fallback";
    }

    if (rows.length === 0) {
      source = "fallback";
      const seedCommodity = SEED_COMMODITIES.find(
        (c) => c.name.toLowerCase() === cropName.toLowerCase()
      );

      if (!seedCommodity) {
        return NextResponse.json(
          {
            error: `Unsupported crop "${cropName}". Available crops: ${SEED_COMMODITIES.map((c) => c.name).join(", ")}.`,
          },
          { status: 404 }
        );
      }

      resolvedCropName = seedCommodity.name;
      resolvedHindiName = seedCommodity.hindiName;

      rows = SEED_DAILY_PRICES.filter(
        (p) => p.commodityName.toLowerCase() === seedCommodity.name.toLowerCase()
      ).map((price, idx) => {
        const mandi = SEED_MANDIS.find((m) => m.name === price.mandiName)!;
        const pred = SEED_PREDICTIONS.find(
          (pr) =>
            pr.mandiName === price.mandiName &&
            pr.commodityName.toLowerCase() === seedCommodity.name.toLowerCase()
        );

        return {
          mandiId: `seed-mandi-${idx + 1}`,
          mandiName: mandi.name,
          district: mandi.district,
          state: mandi.state,
          latitude: mandi.latitude,
          longitude: mandi.longitude,
          modalPrice: price.modalPrice,
          minPrice: price.minPrice,
          maxPrice: price.maxPrice,
          prediction: pred
            ? {
                predictedPrice: pred.predictedPrice,
                trend: pred.trend,
                confidenceScore: pred.confidenceScore,
                advisoryText: pred.advisoryText,
              }
            : undefined,
        };
      });
    }

    const calculated: MandiCalculationResult[] = rows.map((row) => {
      const distanceKm = getDistanceKmForMandi(
        { name: row.mandiName, latitude: row.latitude, longitude: row.longitude },
        userDistrict,
        userCoords
      );
      const baseLoadingCharge = FREIGHT_BASE_LOADING_CHARGE;
      const variableTransportCost = Math.round(
        distanceKm * FREIGHT_RATE_PER_QTL_KM * (quantityQtl / 10) * dieselMultiplier
      );
      const transportCost = baseLoadingCharge + variableTransportCost;
      const grossRevenue = Math.round(quantityQtl * row.modalPrice);
      const netProfit = grossRevenue - transportCost;

      return {
        mandiId: row.mandiId,
        mandiName: row.mandiName,
        district: row.district,
        state: row.state,
        distanceKm,
        modalPrice: row.modalPrice,
        minPrice: row.minPrice,
        maxPrice: row.maxPrice,
        grossRevenue,
        baseLoadingCharge,
        variableTransportCost,
        transportCost,
        netProfit,
        isBest: false,
        prediction: row.prediction,
      };
    });

    calculated.sort((a, b) => b.netProfit - a.netProfit);
    if (calculated.length > 0) {
      calculated[0].isBest = true;
    }

    const bestMandi = calculated[0];
    const highestGrossMandi = [...calculated].sort(
      (a, b) => b.grossRevenue - a.grossRevenue
    )[0];

    return NextResponse.json({
      source,
      crop: {
        name: resolvedCropName,
        hindiName: resolvedHindiName,
      },
      quantityQtl,
      userDistrict,
      dieselMultiplier,
      formula: {
        baseLoadingCharge: FREIGHT_BASE_LOADING_CHARGE,
        ratePerQtlKm: FREIGHT_RATE_PER_QTL_KM,
        dieselMultiplier,
      },
      summary: {
        bestMandiName: bestMandi?.mandiName ?? null,
        bestNetProfit: bestMandi?.netProfit ?? 0,
        highestGrossMandiName: highestGrossMandi?.mandiName ?? null,
        netGainVsHighestGross:
          bestMandi && highestGrossMandi
            ? bestMandi.netProfit - highestGrossMandi.netProfit
            : 0,
      },
      results: calculated,
    });
  } catch (error) {
    console.error("Error in POST /api/calculate:", error);
    return NextResponse.json(
      { error: "Invalid request payload or calculation error." },
      { status: 400 }
    );
  }
}
