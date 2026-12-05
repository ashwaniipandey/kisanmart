import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  CropListingDTO,
  ListingStatusType,
  QualityGradeType,
  addFallbackListing,
  deleteFallbackListing,
  getFallbackListings,
  updateFallbackListing,
} from "@/lib/marketplace-data";

const VALID_GRADES: QualityGradeType[] = ["GRADE_A", "GRADE_B", "GRADE_C"];
const VALID_STATUSES: ListingStatusType[] = [
  "AVAILABLE",
  "UNDER_NEGOTIATION",
  "SOLD",
  "EXPIRED",
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const crop = searchParams.get("crop")?.trim() || "";
  const cropsParam = searchParams.get("crops")?.trim() || "";
  const district = searchParams.get("district")?.trim() || "";
  const stateParam = searchParams.get("state")?.trim() || "";
  const search = searchParams.get("search")?.trim().toLowerCase() || "";
  const sort = searchParams.get("sort")?.trim() || "newest";
  const statusFilter = searchParams.get("status")?.trim().toUpperCase() || "";
  const minQty = Number(searchParams.get("minQty"));
  const maxQty = Number(searchParams.get("maxQty"));
  const hasPhotos = searchParams.get("hasPhotos") === "true";

  const selectedCrops = cropsParam
    ? cropsParam
        .split(",")
        .map((c) => c.trim().toLowerCase())
        .filter((c) => c && c !== "all")
    : crop && crop.toLowerCase() !== "all"
      ? [crop.toLowerCase()]
      : [];

  let source: "database" | "fallback" = "database";
  let items: CropListingDTO[] = [];

  try {
    const listings = await prisma.cropListing.findMany({
      where: {
        status: VALID_STATUSES.includes(statusFilter as ListingStatusType)
          ? (statusFilter as ListingStatusType)
          : { not: "EXPIRED" },
        ...(district && district.toLowerCase() !== "all"
          ? { district: { equals: district, mode: "insensitive" } }
          : {}),
        ...(stateParam && stateParam.toLowerCase() !== "all"
          ? { state: { equals: stateParam, mode: "insensitive" } }
          : {}),
      },
      orderBy: { createdAt: "desc" },
    });

    items = listings.map((item) => ({
      id: item.id,
      farmerPhone: item.farmerPhone,
      farmerName: item.farmerName,
      cropName: item.cropName,
      variety: item.variety,
      quantityQuintal: item.quantityQuintal,
      expectedPrice: item.expectedPrice,
      quality: item.quality,
      imageUrl: item.imageUrl ?? null,
      harvestDate: item.harvestDate ? item.harvestDate.toISOString() : null,
      village: item.village,
      district: item.district,
      state: item.state,
      pickupAvailable: item.pickupAvailable,
      status: item.status,
      createdAt: item.createdAt.toISOString(),
    }));
  } catch {
    source = "fallback";
    items = getFallbackListings().filter((item) =>
      VALID_STATUSES.includes(statusFilter as ListingStatusType)
        ? item.status === statusFilter
        : item.status !== "EXPIRED"
    );

    if (district && district.toLowerCase() !== "all") {
      items = items.filter(
        (item) => item.district.toLowerCase() === district.toLowerCase()
      );
    }
    if (stateParam && stateParam.toLowerCase() !== "all") {
      items = items.filter(
        (item) => item.state.toLowerCase() === stateParam.toLowerCase()
      );
    }
  }

  if (selectedCrops.length > 0) {
    items = items.filter((item) =>
      selectedCrops.includes(item.cropName.toLowerCase())
    );
  }

  if (Number.isFinite(minQty) && minQty > 0) {
    items = items.filter((item) => item.quantityQuintal >= minQty);
  }

  if (Number.isFinite(maxQty) && maxQty > 0) {
    items = items.filter((item) => item.quantityQuintal <= maxQty);
  }

  if (hasPhotos) {
    items = items.filter((item) => Boolean(item.imageUrl));
  }

  if (search) {
    items = items.filter(
      (item) =>
        item.cropName.toLowerCase().includes(search) ||
        item.farmerName.toLowerCase().includes(search) ||
        item.village.toLowerCase().includes(search) ||
        (item.variety?.toLowerCase().includes(search) ?? false)
    );
  }

  if (sort === "price_asc") {
    items.sort((a, b) => a.expectedPrice - b.expectedPrice);
  } else if (sort === "qty_desc") {
    items.sort((a, b) => b.quantityQuintal - a.quantityQuintal);
  } else {
    items.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  return NextResponse.json({ source, listings: items });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const farmerName =
      typeof body.farmerName === "string" ? body.farmerName.trim() : "";
    const farmerPhone =
      typeof body.farmerPhone === "string" ? body.farmerPhone.trim() : "";
    const cropName =
      typeof body.cropName === "string" ? body.cropName.trim() : "";
    const variety =
      typeof body.variety === "string" && body.variety.trim().length > 0
        ? body.variety.trim()
        : null;
    const quantityQuintal = Number(body.quantityQuintal);
    const expectedPrice = Number(body.expectedPrice);
    const quality: QualityGradeType = VALID_GRADES.includes(body.quality)
      ? body.quality
      : "GRADE_A";
    const imageUrl =
      typeof body.imageUrl === "string" && body.imageUrl.trim().length > 0
        ? body.imageUrl.trim()
        : null;
    const village =
      typeof body.village === "string" ? body.village.trim() : "";
    const district =
      typeof body.district === "string" ? body.district.trim() : "";
    const state =
      typeof body.state === "string" && body.state.trim().length > 0
        ? body.state.trim()
        : "Uttar Pradesh";
    const pickupAvailable =
      typeof body.pickupAvailable === "boolean" ? body.pickupAvailable : true;
    const harvestDateRaw =
      typeof body.harvestDate === "string" && body.harvestDate.trim().length > 0
        ? new Date(body.harvestDate)
        : null;
    const harvestDate =
      harvestDateRaw && !Number.isNaN(harvestDateRaw.getTime())
        ? harvestDateRaw
        : null;

    if (!farmerName || !farmerPhone || !cropName || !village || !district) {
      return NextResponse.json(
        {
          error:
            "farmerName, farmerPhone, cropName, village, and district are required.",
        },
        { status: 400 }
      );
    }

    const digitsOnly = farmerPhone.replace(/\D/g, "");
    if (digitsOnly.length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(quantityQuintal) || quantityQuintal <= 0) {
      return NextResponse.json(
        { error: "quantityQuintal must be greater than 0." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(expectedPrice) || expectedPrice <= 0) {
      return NextResponse.json(
        { error: "expectedPrice must be greater than 0." },
        { status: 400 }
      );
    }

    const normalizedPhone =
      digitsOnly.length === 10 ? `+91${digitsOnly}` : `+${digitsOnly}`;

    try {
      const created = await prisma.cropListing.create({
        data: {
          farmerName,
          farmerPhone: normalizedPhone,
          cropName,
          variety,
          quantityQuintal,
          expectedPrice,
          quality,
          imageUrl,
          harvestDate,
          village,
          district,
          state,
          pickupAvailable,
          status: "AVAILABLE",
        },
      });

      const dto: CropListingDTO = {
        id: created.id,
        farmerPhone: created.farmerPhone,
        farmerName: created.farmerName,
        cropName: created.cropName,
        variety: created.variety,
        quantityQuintal: created.quantityQuintal,
        expectedPrice: created.expectedPrice,
        quality: created.quality,
        imageUrl: created.imageUrl ?? null,
        harvestDate: created.harvestDate ? created.harvestDate.toISOString() : null,
        village: created.village,
        district: created.district,
        state: created.state,
        pickupAvailable: created.pickupAvailable,
        status: created.status,
        createdAt: created.createdAt.toISOString(),
      };

      return NextResponse.json(
        { source: "database", listing: dto },
        { status: 201 }
      );
    } catch {
      const fallbackDto: CropListingDTO = {
        id: `listing-local-${Date.now()}`,
        farmerPhone: normalizedPhone,
        farmerName,
        cropName,
        variety,
        quantityQuintal,
        expectedPrice,
        quality,
        imageUrl,
        harvestDate: harvestDate ? harvestDate.toISOString() : null,
        village,
        district,
        state,
        pickupAvailable,
        status: "AVAILABLE",
        createdAt: new Date().toISOString(),
      };

      addFallbackListing(fallbackDto);

      return NextResponse.json(
        { source: "fallback", listing: fallbackDto },
        { status: 201 }
      );
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const id = typeof body.id === "string" ? body.id.trim() : "";

    if (!id) {
      return NextResponse.json(
        { error: "Listing id is required." },
        { status: 400 }
      );
    }

    const updates: Partial<
      Pick<CropListingDTO, "status" | "expectedPrice" | "quantityQuintal">
    > = {};

    if (body.status !== undefined) {
      if (!VALID_STATUSES.includes(body.status)) {
        return NextResponse.json(
          { error: `Invalid status. Allowed: ${VALID_STATUSES.join(", ")}` },
          { status: 400 }
        );
      }
      updates.status = body.status;
    }

    if (body.expectedPrice !== undefined) {
      const price = Number(body.expectedPrice);
      if (!Number.isFinite(price) || price <= 0) {
        return NextResponse.json(
          { error: "expectedPrice must be greater than 0." },
          { status: 400 }
        );
      }
      updates.expectedPrice = price;
    }

    if (body.quantityQuintal !== undefined) {
      const qty = Number(body.quantityQuintal);
      if (!Number.isFinite(qty) || qty <= 0) {
        return NextResponse.json(
          { error: "quantityQuintal must be greater than 0." },
          { status: 400 }
        );
      }
      updates.quantityQuintal = qty;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "No valid fields provided to update." },
        { status: 400 }
      );
    }

    try {
      const updated = await prisma.cropListing.update({
        where: { id },
        data: updates,
      });

      const dto: CropListingDTO = {
        id: updated.id,
        farmerPhone: updated.farmerPhone,
        farmerName: updated.farmerName,
        cropName: updated.cropName,
        variety: updated.variety,
        quantityQuintal: updated.quantityQuintal,
        expectedPrice: updated.expectedPrice,
        quality: updated.quality,
        imageUrl: updated.imageUrl ?? null,
        harvestDate: updated.harvestDate ? updated.harvestDate.toISOString() : null,
        village: updated.village,
        district: updated.district,
        state: updated.state,
        pickupAvailable: updated.pickupAvailable,
        status: updated.status,
        createdAt: updated.createdAt.toISOString(),
      };

      return NextResponse.json({ source: "database", listing: dto });
    } catch {
      const fallbackUpdated = updateFallbackListing(id, updates);
      if (!fallbackUpdated) {
        return NextResponse.json(
          { error: "Listing not found." },
          { status: 404 }
        );
      }
      return NextResponse.json({ source: "fallback", listing: fallbackUpdated });
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid update payload." },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    let id = searchParams.get("id")?.trim() || "";

    if (!id) {
      try {
        const body = await request.json();
        id = typeof body.id === "string" ? body.id.trim() : "";
      } catch {
        // Ignore empty body
      }
    }

    if (!id) {
      return NextResponse.json(
        { error: "Listing id is required." },
        { status: 400 }
      );
    }

    try {
      await prisma.cropListing.delete({ where: { id } });
      return NextResponse.json({ source: "database", deletedId: id });
    } catch {
      const removed = deleteFallbackListing(id);
      if (!removed) {
        return NextResponse.json(
          { error: "Listing not found." },
          { status: 404 }
        );
      }
      return NextResponse.json({ source: "fallback", deletedId: id });
    }
  } catch {
    return NextResponse.json(
      { error: "Failed to delete listing." },
      { status: 400 }
    );
  }
}
