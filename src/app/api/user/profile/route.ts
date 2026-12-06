import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  getServerSession,
  getSessionCookieOptions,
  normalizePhone,
  SESSION_COOKIE_NAME,
  signSessionToken,
  type BusinessTypeValue,
  type SafeUserDTO,
} from "@/lib/auth";
import { findFallbackUserById, toSafeUser } from "@/lib/auth-fallback";
import {
  buildRoleTradeLedger,
  resolveNearestMandi,
} from "@/lib/trade-ledger-data";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let user: SafeUserDTO | null = null;
  let activeVolumeQtl = 0;

  try {
    const dbUser = await prisma.user.findUnique({
      where: { id: session.userId },
    });
    if (dbUser) {
      user = {
        id: dbUser.id,
        name: dbUser.name,
        phone: dbUser.phone,
        email: dbUser.email,
        role: dbUser.role,
        district: dbUser.district,
        state: dbUser.state,
        pincode: dbUser.pincode,
        village: dbUser.village,
        address: dbUser.address,
        businessName: dbUser.businessName,
        businessType: dbUser.businessType as BusinessTypeValue | null,
        verified: dbUser.verified,
      };

      if (dbUser.role === "FARMER") {
        const listings = await prisma.cropListing.findMany({
          where: { farmerPhone: dbUser.phone },
          select: { quantityQuintal: true },
        });
        activeVolumeQtl = listings.reduce(
          (sum, item) => sum + item.quantityQuintal,
          0
        );
      } else {
        const rates = await prisma.procurementRate.findMany({
          where: { buyerId: dbUser.id },
          select: { minQuantityQtl: true },
        });
        activeVolumeQtl = rates.reduce(
          (sum, item) => sum + item.minQuantityQtl,
          0
        );
      }
    }
  } catch {
    // Fall back to in-memory/session record when DB is offline
  }

  if (!user) {
    const fallback = findFallbackUserById(session.userId);
    if (fallback) {
      user = toSafeUser(fallback);
    } else {
      user = {
        id: session.userId,
        name: session.name,
        phone: session.phone,
        email: session.email,
        role: session.role,
        district: session.district ?? "Varanasi",
        state: "Uttar Pradesh",
        pincode: "221001",
        village: null,
        address: null,
        businessName: session.businessName,
        businessType: session.businessType,
        verified: session.verified,
      };
    }
  }

  const nearestMandi = resolveNearestMandi(user.district);
  const ledger = buildRoleTradeLedger({
    role: user.role,
    businessType: user.businessType,
    activeVolumeQtl,
  });

  return NextResponse.json({ user, nearestMandi, ledger });
}

export async function PUT(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      businessName?: string | null;
      phone?: string;
      email?: string | null;
      state?: string | null;
      district?: string | null;
      village?: string | null;
      pincode?: string | null;
      address?: string | null;
    };

    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) {
      return NextResponse.json(
        { error: "Full name is required." },
        { status: 400 }
      );
    }

    const rawPhone = typeof body.phone === "string" ? body.phone.trim() : "";
    const digits = rawPhone.replace(/\D/g, "");
    if (digits.length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }
    const normalizedPhone = normalizePhone(rawPhone);

    const email =
      typeof body.email === "string" && body.email.trim().length > 0
        ? body.email.trim().toLowerCase()
        : null;
    const businessName =
      typeof body.businessName === "string" && body.businessName.trim().length > 0
        ? body.businessName.trim()
        : null;
    const state =
      typeof body.state === "string" && body.state.trim().length > 0
        ? body.state.trim()
        : "Uttar Pradesh";
    const district =
      typeof body.district === "string" && body.district.trim().length > 0
        ? body.district.trim()
        : "Varanasi";
    const village =
      typeof body.village === "string" && body.village.trim().length > 0
        ? body.village.trim()
        : null;
    const pincode =
      typeof body.pincode === "string" && body.pincode.trim().length > 0
        ? body.pincode.replace(/\D/g, "").slice(0, 6)
        : null;
    const address =
      typeof body.address === "string" && body.address.trim().length > 0
        ? body.address.trim()
        : null;

    let updatedUser: SafeUserDTO | null = null;

    try {
      const saved = await prisma.user.update({
        where: { id: session.userId },
        data: {
          name,
          phone: normalizedPhone,
          email,
          businessName,
          state,
          district,
          village,
          pincode,
          address,
        },
      });
      updatedUser = {
        id: saved.id,
        name: saved.name,
        phone: saved.phone,
        email: saved.email,
        role: saved.role,
        district: saved.district,
        state: saved.state,
        pincode: saved.pincode,
        village: saved.village,
        address: saved.address,
        businessName: saved.businessName,
        businessType: saved.businessType as BusinessTypeValue | null,
        verified: saved.verified,
      };
    } catch {
      const fallback = findFallbackUserById(session.userId);
      if (fallback) {
        fallback.name = name;
        fallback.phone = normalizedPhone;
        fallback.email = email;
        fallback.businessName = businessName;
        fallback.state = state;
        fallback.district = district;
        fallback.village = village;
        fallback.pincode = pincode;
        fallback.address = address;
        updatedUser = toSafeUser(fallback);
      } else {
        updatedUser = {
          id: session.userId,
          name,
          phone: normalizedPhone,
          email,
          role: session.role,
          district,
          state,
          pincode,
          village,
          address,
          businessName,
          businessType: session.businessType,
          verified: session.verified,
        };
      }
    }

    const token = await signSessionToken({
      userId: updatedUser.id,
      role: updatedUser.role,
      name: updatedUser.name,
      phone: updatedUser.phone,
      email: updatedUser.email,
      district: updatedUser.district,
      businessName: updatedUser.businessName,
      businessType: updatedUser.businessType,
      verified: updatedUser.verified,
    });

    const response = NextResponse.json({
      success: true,
      user: updatedUser,
      nearestMandi: resolveNearestMandi(updatedUser.district),
    });
    response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to update profile settings." },
      { status: 400 }
    );
  }
}
