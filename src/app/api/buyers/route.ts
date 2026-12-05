import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { BuyerDirectoryDTO, SEED_BUYERS } from "@/lib/marketplace-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const district = searchParams.get("district")?.trim() || "";
  const crop = searchParams.get("crop")?.trim() || "";

  try {
    const buyers = await prisma.buyerDirectory.findMany({
      where: {
        verified: true,
        ...(district && district.toLowerCase() !== "all"
          ? { district: { equals: district, mode: "insensitive" } }
          : {}),
      },
      orderBy: [{ rating: "desc" }, { createdAt: "desc" }],
    });

    let formatted: BuyerDirectoryDTO[] = buyers.map((b) => ({
      id: b.id,
      companyName: b.companyName,
      contactPerson: b.contactPerson,
      phone: b.phone,
      buyerType: b.buyerType,
      verified: b.verified,
      district: b.district,
      state: b.state,
      targetCrops: b.targetCrops,
      rating: b.rating,
      createdAt: b.createdAt.toISOString(),
    }));

    if (crop && crop.toLowerCase() !== "all") {
      formatted = formatted.filter((b) =>
        b.targetCrops.some((c) => c.toLowerCase() === crop.toLowerCase())
      );
    }

    return NextResponse.json({
      source: "database",
      buyers: formatted,
    });
  } catch {
    let filtered = SEED_BUYERS.filter((b) => b.verified);

    if (district && district.toLowerCase() !== "all") {
      filtered = filtered.filter(
        (b) => b.district.toLowerCase() === district.toLowerCase()
      );
    }
    if (crop && crop.toLowerCase() !== "all") {
      filtered = filtered.filter((b) =>
        b.targetCrops.some((c) => c.toLowerCase() === crop.toLowerCase())
      );
    }

    return NextResponse.json({
      source: "fallback",
      buyers: filtered,
    });
  }
}
