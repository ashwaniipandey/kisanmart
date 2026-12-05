import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/lib/admin-auth";
import { getServerSession } from "@/lib/auth";
import { getFallbackUsers } from "@/lib/auth-fallback";
import { getFallbackListings, type ListingStatusType } from "@/lib/marketplace-data";
import { getFallbackProcurementRates } from "@/lib/procurement-data";
import { SEED_MANDIS } from "@/lib/mandi-data";

async function requireAdmin() {
  const cookieStore = await cookies();
  const adminToken = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const adminPayload = await verifyAdminToken(adminToken);
  if (adminPayload) {
    return { email: adminPayload.email, role: "ADMIN" as const };
  }

  const session = await getServerSession();
  if (!session || session.role !== "ADMIN") {
    return null;
  }
  return session;
}

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json(
      { error: "Forbidden. Admin privileges required." },
      { status: 403 }
    );
  }

  const startedAt = Date.now();
  try {
    const [
      totalFarmers,
      dealers,
      listings,
      procurementRates,
    ] = await Promise.all([
      prisma.user.count({ where: { role: "FARMER" } }),
      prisma.user.findMany({
        where: { role: "BUYER_DEALER" },
        select: {
          id: true,
          name: true,
          businessName: true,
          businessType: true,
          phone: true,
          email: true,
          district: true,
          state: true,
          pincode: true,
          verified: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.cropListing.findMany({
        orderBy: { createdAt: "desc" },
      }),
      prisma.procurementRate.findMany({
        include: {
          buyer: {
            select: {
              id: true,
              name: true,
              businessName: true,
              businessType: true,
              phone: true,
              district: true,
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
      }),
    ]);

    const verifiedTraders = dealers.filter((d) => d.verified).length;
    const pendingVerifications = dealers.length - verifiedTraders;
    const activeCropVolumeQtl = listings.reduce(
      (sum, l) => sum + l.quantityQuintal,
      0
    );
    const activeProcurementVolumeQtl = procurementRates.reduce(
      (sum, r) => sum + r.minQuantityQtl,
      0
    );
    const estimatedTradeValueINR = listings.reduce(
      (sum, l) => sum + l.quantityQuintal * l.expectedPrice,
      0
    );
    const dbLatencyMs = Math.max(8, Date.now() - startedAt);

    return NextResponse.json({
      source: "database",
      dbLatencyMs,
      stats: {
        totalFarmers,
        registeredTraders: dealers.length,
        verifiedTraders,
        pendingVerifications,
        totalListedCrops: listings.length,
        activeCropVolumeQtl: Math.round(activeCropVolumeQtl),
        activeProcurementVolumeQtl: Math.round(activeProcurementVolumeQtl),
        estimatedTradeValueINR: Math.round(estimatedTradeValueINR),
        monitoredMandisCount: SEED_MANDIS.length,
      },
      dealers,
      listings: listings.map((l) => ({
        ...l,
        harvestDate: l.harvestDate ? l.harvestDate.toISOString() : null,
        createdAt: l.createdAt.toISOString(),
      })),
      procurementRates: procurementRates.map((r) => ({
        ...r,
        validUntil: r.validUntil.toISOString(),
        createdAt: r.createdAt.toISOString(),
      })),
    });
  } catch {
    const users = getFallbackUsers();
    const farmers = users.filter((u) => u.role === "FARMER");
    const dealers = users.filter((u) => u.role === "BUYER_DEALER");
    const listings = getFallbackListings();
    const procurementRates = getFallbackProcurementRates();

    const verifiedTraders = dealers.filter((d) => d.verified).length;
    const pendingVerifications = dealers.length - verifiedTraders;

    const estimatedTradeValueINR = listings.reduce(
      (sum, l) => sum + l.quantityQuintal * l.expectedPrice,
      0
    );

    return NextResponse.json({
      source: "fallback",
      dbLatencyMs: 18,
      stats: {
        totalFarmers: farmers.length,
        registeredTraders: dealers.length,
        verifiedTraders,
        pendingVerifications,
        totalListedCrops: listings.length,
        activeCropVolumeQtl: Math.round(
          listings.reduce((sum, l) => sum + l.quantityQuintal, 0)
        ),
        activeProcurementVolumeQtl: Math.round(
          procurementRates.reduce((sum, r) => sum + r.minQuantityQtl, 0)
        ),
        estimatedTradeValueINR: Math.round(estimatedTradeValueINR),
        monitoredMandisCount: SEED_MANDIS.length,
      },
      dealers: dealers.map((d) => ({
        id: d.id,
        name: d.name,
        businessName: d.businessName,
        businessType: d.businessType,
        phone: d.phone,
        email: d.email,
        district: d.district,
        state: d.state,
        pincode: d.pincode,
        verified: d.verified,
      })),
      listings,
      procurementRates,
    });
  }
}

export async function PATCH(request: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json(
      { error: "Forbidden. Admin privileges required." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();

    // Support Crop Listing status updates (e.g., Mark as Sold)
    if (typeof body.listingId === "string" && body.listingId.trim()) {
      const listingId = body.listingId.trim();
      const validStatuses: ListingStatusType[] = [
        "AVAILABLE",
        "UNDER_NEGOTIATION",
        "SOLD",
        "EXPIRED",
      ];
      const nextStatus: ListingStatusType = validStatuses.includes(body.status)
        ? body.status
        : "SOLD";

      try {
        const updatedListing = await prisma.cropListing.update({
          where: { id: listingId },
          data: { status: nextStatus },
        });
        return NextResponse.json({
          source: "database",
          listing: updatedListing,
        });
      } catch {
        const target = getFallbackListings().find((l) => l.id === listingId);
        if (!target) {
          return NextResponse.json(
            { error: "Listing not found." },
            { status: 404 }
          );
        }
        target.status = nextStatus;
        return NextResponse.json({ source: "fallback", listing: target });
      }
    }

    const dealerId = typeof body.dealerId === "string" ? body.dealerId.trim() : "";
    const verified = Boolean(body.verified);

    if (!dealerId) {
      return NextResponse.json(
        { error: "dealerId is required." },
        { status: 400 }
      );
    }

    try {
      const updated = await prisma.user.update({
        where: { id: dealerId },
        data: { verified },
        select: {
          id: true,
          name: true,
          businessName: true,
          verified: true,
        },
      });
      return NextResponse.json({ source: "database", dealer: updated });
    } catch {
      const target = getFallbackUsers().find(
        (u) => u.id === dealerId && u.role === "BUYER_DEALER"
      );
      if (!target) {
        return NextResponse.json(
          { error: "Dealer not found." },
          { status: 404 }
        );
      }
      target.verified = verified;
      return NextResponse.json({
        source: "fallback",
        dealer: {
          id: target.id,
          name: target.name,
          businessName: target.businessName,
          verified: target.verified,
        },
      });
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid PATCH payload." },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json(
      { error: "Forbidden. Admin privileges required." },
      { status: 403 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    let targetType = searchParams.get("type")?.trim() || "";
    let id = searchParams.get("id")?.trim() || "";

    if (!targetType || !id) {
      try {
        const body = await request.json();
        targetType =
          typeof body.targetType === "string"
            ? body.targetType.trim()
            : targetType;
        id = typeof body.id === "string" ? body.id.trim() : id;
      } catch {
        // Ignore empty body
      }
    }

    if (!id || (targetType !== "listing" && targetType !== "procurement")) {
      return NextResponse.json(
        { error: "Valid targetType ('listing' | 'procurement') and id are required." },
        { status: 400 }
      );
    }

    try {
      if (targetType === "listing") {
        await prisma.cropListing.delete({ where: { id } });
      } else {
        await prisma.procurementRate.delete({ where: { id } });
      }
      return NextResponse.json({ source: "database", deletedId: id });
    } catch {
      if (targetType === "listing") {
        const list = getFallbackListings();
        const idx = list.findIndex((item) => item.id === id);
        if (idx === -1) {
          return NextResponse.json({ error: "Listing not found." }, { status: 404 });
        }
        list.splice(idx, 1);
      } else {
        const rates = getFallbackProcurementRates();
        const idx = rates.findIndex((item) => item.id === id);
        if (idx === -1) {
          return NextResponse.json({ error: "Rate not found." }, { status: 404 });
        }
        rates.splice(idx, 1);
      }
      return NextResponse.json({ source: "fallback", deletedId: id });
    }
  } catch {
    return NextResponse.json(
      { error: "Failed to delete target record." },
      { status: 400 }
    );
  }
}
