import {
  ListingStatus,
  PriceTrend,
  PrismaClient,
  QualityGrade,
  Role,
} from "@prisma/client";
import {
  SEED_COMMODITIES,
  SEED_DAILY_PRICES,
  SEED_MANDIS,
  SEED_PREDICTIONS,
} from "../src/lib/mandi-data";
import {
  SEED_BUYERS,
  SEED_CROP_LISTINGS,
} from "../src/lib/marketplace-data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding KisanMart database...");

  // 1. Seed sample farmer user
  await prisma.user.upsert({
    where: { phone: "+919876543210" },
    update: {
      name: "Ramesh Yadav",
      state: "Uttar Pradesh",
      district: "Varanasi",
    },
    create: {
      phone: "+919876543210",
      role: Role.FARMER,
      name: "Ramesh Yadav",
      state: "Uttar Pradesh",
      district: "Varanasi",
    },
  });

  // 2. Seed commodities
  const commodityMap = new Map<string, string>();
  for (const item of SEED_COMMODITIES) {
    const commodity = await prisma.commodity.upsert({
      where: { name: item.name },
      update: { hindiName: item.hindiName },
      create: {
        name: item.name,
        hindiName: item.hindiName,
      },
    });
    commodityMap.set(commodity.name, commodity.id);
  }

  // 3. Seed mandis
  const mandiMap = new Map<string, string>();
  for (const item of SEED_MANDIS) {
    const mandi = await prisma.mandi.upsert({
      where: { name: item.name },
      update: {
        district: item.district,
        state: item.state,
        latitude: item.latitude,
        longitude: item.longitude,
      },
      create: {
        name: item.name,
        district: item.district,
        state: item.state,
        latitude: item.latitude,
        longitude: item.longitude,
      },
    });
    mandiMap.set(mandi.name, mandi.id);
  }

  // 4. Refresh daily prices and predictions cleanly
  await prisma.mandiDailyPrice.deleteMany({});
  await prisma.pricePrediction.deleteMany({});

  const today = new Date();
  for (const price of SEED_DAILY_PRICES) {
    const mandiId = mandiMap.get(price.mandiName);
    const commodityId = commodityMap.get(price.commodityName);
    if (!mandiId || !commodityId) continue;

    await prisma.mandiDailyPrice.create({
      data: {
        mandiId,
        commodityId,
        modalPrice: price.modalPrice,
        minPrice: price.minPrice,
        maxPrice: price.maxPrice,
        recordDate: today,
      },
    });
  }

  const forecastDate = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000);
  for (const pred of SEED_PREDICTIONS) {
    const mandiId = mandiMap.get(pred.mandiName);
    const commodityId = commodityMap.get(pred.commodityName);
    if (!mandiId || !commodityId) continue;

    await prisma.pricePrediction.create({
      data: {
        mandiId,
        commodityId,
        forecastDate,
        predictedPrice: pred.predictedPrice,
        trend: pred.trend as PriceTrend,
        confidenceScore: pred.confidenceScore,
        advisoryText: pred.advisoryText,
      },
    });
  }

  // 5. Seed Crop Listings & Verified Buyer Directory
  await prisma.cropListing.deleteMany({});
  await prisma.buyerDirectory.deleteMany({});

  for (const listing of SEED_CROP_LISTINGS) {
    await prisma.cropListing.create({
      data: {
        farmerPhone: listing.farmerPhone,
        farmerName: listing.farmerName,
        cropName: listing.cropName,
        variety: listing.variety,
        quantityQuintal: listing.quantityQuintal,
        expectedPrice: listing.expectedPrice,
        quality: listing.quality as QualityGrade,
        harvestDate: listing.harvestDate ? new Date(listing.harvestDate) : null,
        village: listing.village,
        district: listing.district,
        state: listing.state,
        pickupAvailable: listing.pickupAvailable,
        status: listing.status as ListingStatus,
      },
    });
  }

  for (const buyer of SEED_BUYERS) {
    await prisma.buyerDirectory.create({
      data: {
        companyName: buyer.companyName,
        contactPerson: buyer.contactPerson,
        phone: buyer.phone,
        buyerType: buyer.buyerType,
        verified: buyer.verified,
        district: buyer.district,
        state: buyer.state,
        targetCrops: buyer.targetCrops,
        rating: buyer.rating,
      },
    });
  }

  console.log("KisanMart seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Error seeding KisanMart database:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
