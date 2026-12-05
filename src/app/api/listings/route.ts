import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  CropListingDTO,
  QualityGradeType,
  addFallbackListing,
  getFallbackListings,
} from "@/lib/marketplace-data";

const VALID_GRADES: QualityGradeType[] = ["GRADE_A", "GRADE_B", "GRADE_C"];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const crop = searchParams.get("crop")?.trim() || "";
  const district = searchParams.get("district")?.trim() || "";

  try {
    const listings = await prisma.cropListing.findMany({
      where: {
        status: "ACTIVE",
        ...(crop && crop.toLowerCase() !== "all"
          ? { cropName: { equals: crop, mode: "insensitive" } }
          : {}),
        ...(district && district.toLowerCase() !== "all"
          ? { district: { equals: district, mode: "insensitive" } }
          : {}),
      },
      orderBy: { createdAt: "desc" },
    });

    const formatted: CropListingDTO[] = listings.map((item) => ({
      id: item.id,
      farmerPhone: item.farmerPhone,
      farmerName: item.farmerName,
      cropName: item.cropName,
      variety: item.variety,
      quantityQuintal: item.quantityQuintal,
      expectedPrice: item.expectedPrice,
      quality: item.quality,
      harvestDate: item.harvestDate ? item.harvestDate.toISOString() : null,
      village: item.village,
      district: item.district,
      state: item.state,
      pickupAvailable: item.pickupAvailable,
      status: item.status,
      createdAt: item.createdAt.toISOString(),
    }));

    return NextResponse.json({
      source: "database",
      listings: formatted,
    });
  } catch {
    // Graceful fallback when PostgreSQL is offline
    let filtered = getFallbackListings().filter((item) => item.status === "ACTIVE");

    if (crop && crop.toLowerCase() !== "all") {
      filtered = filtered.filter(
        (item) => item.cropName.toLowerCase() === crop.toLowerCase()
      );
    }
    if (district && district.toLowerCase() !== "all") {
      filtered = filtered.filter(
        (item) => item.district.toLowerCase() === district.toLowerCase()
      );
    }

    return NextResponse.json({
      source: "fallback",
      listings: filtered,
    });
  }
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
          harvestDate,
          village,
          district,
          state,
          pickupAvailable,
          status: "ACTIVE",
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
        harvestDate: harvestDate ? harvestDate.toISOString() : null,
        village,
        district,
        state,
        pickupAvailable,
        status: "ACTIVE",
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
