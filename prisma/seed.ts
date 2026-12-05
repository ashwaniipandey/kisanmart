import bcrypt from "bcryptjs";
import {
  ListingStatus,
  PriceTrend,
  PrismaClient,
  QualityGrade,
  UserRole,
} from "@prisma/client";

const BusinessType = {
  MANDI_ARHTIYA: "MANDI_ARHTIYA",
  MILL_OWNER: "MILL_OWNER",
  GOLA_TRADER: "GOLA_TRADER",
  CORPORATE: "CORPORATE",
} as const;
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

  const adminPassword = await bcrypt.hash("AdminKisan@2026", 10);
  const buyerPassword = await bcrypt.hash("BuyerKisan@2026", 10);
  const farmerPassword = await bcrypt.hash("FarmerKisan@2026", 10);

  // 1. Seed default ADMIN account
  await prisma.user.upsert({
    where: { email: "admin@kisanmart.com" },
    update: {
      name: "KisanMart Super Admin",
      password: adminPassword,
      role: UserRole.ADMIN,
      verified: true,
    },
    create: {
      name: "KisanMart Super Admin",
      phone: "+919999999999",
      email: "admin@kisanmart.com",
      password: adminPassword,
      role: UserRole.ADMIN,
      state: "Uttar Pradesh",
      district: "Varanasi",
      pincode: "221001",
      verified: true,
    },
  });

  // 2. Seed sample verified Farmer account
  const sampleFarmer = await prisma.user.upsert({
    where: { phone: "+919876543210" },
    update: {
      name: "Ramesh Yadav",
      state: "Uttar Pradesh",
      district: "Varanasi",
      pincode: "221106",
      village: "Chandanpur",
    },
    create: {
      phone: "+919876543210",
      password: farmerPassword,
      role: UserRole.FARMER,
      name: "Ramesh Yadav",
      state: "Uttar Pradesh",
      district: "Varanasi",
      pincode: "221106",
      village: "Chandanpur",
      verified: true,
    },
  });

  // 3. Seed sample verified Gola / Mill BUYER_DEALER accounts
  const kashiMill = await prisma.user.upsert({
    where: { phone: "+919839001122" },
    update: {
      name: "Rajeshwar Agarwal",
      email: "kashimills@kisanmart.com",
      businessName: "Kashi Annapurna Roller Flour Mills",
      businessType: BusinessType.MILL_OWNER,
      verified: true,
    },
    create: {
      name: "Rajeshwar Agarwal",
      phone: "+919839001122",
      email: "kashimills@kisanmart.com",
      password: buyerPassword,
      role: UserRole.BUYER_DEALER,
      district: "Varanasi",
      state: "Uttar Pradesh",
      pincode: "221005",
      address: "Industrial Estate, Chandpur, Varanasi",
      businessName: "Kashi Annapurna Roller Flour Mills",
      businessType: BusinessType.MILL_OWNER,
      verified: true,
    },
  });

  const vindhyaGola = await prisma.user.upsert({
    where: { phone: "+919793667788" },
    update: {
      name: "Pradeep Jaiswal",
      email: "vindhyagola@kisanmart.com",
      businessName: "Vindhya Gola & Grain Traders",
      businessType: BusinessType.GOLA_TRADER,
      verified: true,
    },
    create: {
      name: "Pradeep Jaiswal",
      phone: "+919793667788",
      email: "vindhyagola@kisanmart.com",
      password: buyerPassword,
      role: UserRole.BUYER_DEALER,
      district: "Mirzapur",
      state: "Uttar Pradesh",
      pincode: "231001",
      address: "Gola Mandi Road, Mirzapur",
      businessName: "Vindhya Gola & Grain Traders",
      businessType: BusinessType.GOLA_TRADER,
      verified: true,
    },
  });

  // 4. Seed commodities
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

  // 5. Seed mandis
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

  // 6. Refresh daily prices and predictions cleanly
  await prisma.mandiDailyPrice.deleteMany({});
  await prisma.pricePrediction.deleteMany({});
  await prisma.procurementRate.deleteMany({});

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

  // 7. Seed sample ProcurementRate records
  const wheatId = commodityMap.get("Wheat");
  const mustardId = commodityMap.get("Mustard");
  const validUntil = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);

  if (wheatId) {
    await prisma.procurementRate.create({
      data: {
        buyerId: kashiMill.id,
        commodityId: wheatId,
        buyingPrice: 2540,
        minQuantityQtl: 25,
        paymentTerms: "24hr RTGS",
        validUntil,
      },
    });
  }

  if (mustardId) {
    await prisma.procurementRate.create({
      data: {
        buyerId: vindhyaGola.id,
        commodityId: mustardId,
        buyingPrice: 5790,
        minQuantityQtl: 15,
        paymentTerms: "Cash on Delivery",
        validUntil,
      },
    });
  }

  // 8. Seed Crop Listings & Verified Buyer Directory
  await prisma.cropListing.deleteMany({});
  await prisma.buyerDirectory.deleteMany({});

  for (const listing of SEED_CROP_LISTINGS) {
    await prisma.cropListing.create({
      data: {
        farmerId: sampleFarmer.id,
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
