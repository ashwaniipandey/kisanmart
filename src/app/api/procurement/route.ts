import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "@/lib/auth";
import {
  ProcurementRateDTO,
  getFallbackProcurementRates,
  upsertFallbackProcurementRate,
} from "@/lib/procurement-data";

const COMMODITY_HINDI_MAP: Record<string, string> = {
  Wheat: "गेहूं",
  Paddy: "धान",
  Mustard: "सरसों",
  Maize: "मक्का",
  Pulses: "दाल",
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const commodityFilter = searchParams.get("commodity")?.trim() || "";
  const districtFilter = searchParams.get("district")?.trim() || "";
  const buyerIdFilter = searchParams.get("buyerId")?.trim() || "";

  let source: "database" | "fallback" = "database";
  let rates: ProcurementRateDTO[] = [];

  try {
    const now = new Date();
    const dbRates = await prisma.procurementRate.findMany({
      where: {
        validUntil: { gt: now },
        ...(buyerIdFilter ? { buyerId: buyerIdFilter } : {}),
        ...(commodityFilter && commodityFilter.toLowerCase() !== "all"
          ? {
              commodity: {
                name: { equals: commodityFilter, mode: "insensitive" },
              },
            }
          : {}),
        ...(districtFilter && districtFilter.toLowerCase() !== "all"
          ? {
              buyer: {
                district: { equals: districtFilter, mode: "insensitive" },
              },
            }
          : {}),
      },
      include: {
        buyer: {
          select: {
            id: true,
            name: true,
            businessName: true,
            businessType: true,
            phone: true,
            address: true,
            district: true,
            pincode: true,
            verified: true,
          },
        },
        commodity: {
          select: {
            id: true,
            name: true,
            hindiName: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    rates = dbRates.map((r) => ({
      id: r.id,
      buyingPrice: r.buyingPrice,
      minQuantityQtl: r.minQuantityQtl,
      paymentTerms: r.paymentTerms,
      validUntil: r.validUntil.toISOString(),
      createdAt: r.createdAt.toISOString(),
      commodity: r.commodity,
      buyer: r.buyer,
    }));
  } catch {
    source = "fallback";
    const nowMs = Date.now();
    rates = getFallbackProcurementRates().filter(
      (r) => new Date(r.validUntil).getTime() > nowMs
    );

    if (buyerIdFilter) {
      rates = rates.filter((r) => r.buyer.id === buyerIdFilter);
    }
    if (commodityFilter && commodityFilter.toLowerCase() !== "all") {
      rates = rates.filter(
        (r) => r.commodity.name.toLowerCase() === commodityFilter.toLowerCase()
      );
    }
    if (districtFilter && districtFilter.toLowerCase() !== "all") {
      rates = rates.filter(
        (r) =>
          (r.buyer.district ?? "").toLowerCase() ===
          districtFilter.toLowerCase()
      );
    }
  }

  return NextResponse.json({ source, rates });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  if (session.role !== "BUYER_DEALER") {
    return NextResponse.json(
      { error: "Only verified Buyer / Dealer accounts can publish rates." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const commodityInput =
      typeof body.commodityName === "string" && body.commodityName.trim()
        ? body.commodityName.trim()
        : typeof body.commodityId === "string"
          ? body.commodityId.trim()
          : "";
    const buyingPrice = Number(body.buyingPrice);
    const minQuantityQtl = Number(body.minQuantityQtl);
    const paymentTerms =
      typeof body.paymentTerms === "string" && body.paymentTerms.trim()
        ? body.paymentTerms.trim()
        : "Same day RTGS";
    const validHoursRaw = Number(body.validHours);
    const validHours =
      Number.isFinite(validHoursRaw) && validHoursRaw >= 1 && validHoursRaw <= 720
        ? validHoursRaw
        : 24;

    if (!commodityInput) {
      return NextResponse.json(
        { error: "Commodity is required." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(buyingPrice) || buyingPrice <= 0) {
      return NextResponse.json(
        { error: "buyingPrice must be greater than 0." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(minQuantityQtl) || minQuantityQtl <= 0) {
      return NextResponse.json(
        { error: "minQuantityQtl must be greater than 0." },
        { status: 400 }
      );
    }

    const validUntil = new Date(Date.now() + validHours * 60 * 60 * 1000);

    try {
      let commodity = await prisma.commodity.findFirst({
        where: {
          OR: [
            { id: commodityInput },
            { name: { equals: commodityInput, mode: "insensitive" } },
          ],
        },
      });

      if (!commodity) {
        commodity = await prisma.commodity.create({
          data: {
            name: commodityInput,
            hindiName: COMMODITY_HINDI_MAP[commodityInput] ?? commodityInput,
          },
        });
      }

      const existingRate = await prisma.procurementRate.findFirst({
        where: {
          buyerId: session.userId,
          commodityId: commodity.id,
        },
      });

      const saved = existingRate
        ? await prisma.procurementRate.update({
            where: { id: existingRate.id },
            data: {
              buyingPrice,
              minQuantityQtl,
              paymentTerms,
              validUntil,
            },
            include: {
              buyer: {
                select: {
                  id: true,
                  name: true,
                  businessName: true,
                  businessType: true,
                  phone: true,
                  address: true,
                  district: true,
                  pincode: true,
                  verified: true,
                },
              },
              commodity: {
                select: { id: true, name: true, hindiName: true },
              },
            },
          })
        : await prisma.procurementRate.create({
            data: {
              buyerId: session.userId,
              commodityId: commodity.id,
              buyingPrice,
              minQuantityQtl,
              paymentTerms,
              validUntil,
            },
            include: {
              buyer: {
                select: {
                  id: true,
                  name: true,
                  businessName: true,
                  businessType: true,
                  phone: true,
                  address: true,
                  district: true,
                  pincode: true,
                  verified: true,
                },
              },
              commodity: {
                select: { id: true, name: true, hindiName: true },
              },
            },
          });

      const dto: ProcurementRateDTO = {
        id: saved.id,
        buyingPrice: saved.buyingPrice,
        minQuantityQtl: saved.minQuantityQtl,
        paymentTerms: saved.paymentTerms,
        validUntil: saved.validUntil.toISOString(),
        createdAt: saved.createdAt.toISOString(),
        commodity: saved.commodity,
        buyer: saved.buyer,
      };

      return NextResponse.json(
        { source: "database", rate: dto },
        { status: 201 }
      );
    } catch {
      const fallbackRate: ProcurementRateDTO = {
        id: `proc-local-${Date.now()}`,
        buyingPrice,
        minQuantityQtl,
        paymentTerms,
        validUntil: validUntil.toISOString(),
        createdAt: new Date().toISOString(),
        commodity: {
          id: `comm-${commodityInput.toLowerCase()}`,
          name: commodityInput,
          hindiName: COMMODITY_HINDI_MAP[commodityInput] ?? commodityInput,
        },
        buyer: {
          id: session.userId,
          name: session.name,
          businessName: session.businessName ?? session.name,
          businessType: session.businessType ?? "GOLA_TRADER",
          phone: session.phone,
          address: null,
          district: session.district ?? "Varanasi",
          pincode: "221001",
          verified: session.verified,
        },
      };

      upsertFallbackProcurementRate(fallbackRate);

      return NextResponse.json(
        { source: "fallback", rate: fallbackRate },
        { status: 201 }
      );
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid procurement rate payload." },
      { status: 400 }
    );
  }
}
