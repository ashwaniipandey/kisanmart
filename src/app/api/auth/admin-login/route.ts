import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  SESSION_COOKIE_NAME,
  SafeUserDTO,
  getSessionCookieOptions,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { findFallbackUserByIdentifier, toSafeUser } from "@/lib/auth-fallback";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const identifier =
      typeof body.email === "string"
        ? body.email.trim()
        : typeof body.identifier === "string"
          ? body.identifier.trim()
          : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Admin email and password are required." },
        { status: 400 }
      );
    }

    let safeUser: SafeUserDTO | null = null;
    let passwordHash = "";
    let source: "database" | "fallback" = "database";

    try {
      const user = await prisma.user.findFirst({
        where: {
          OR: [
            { email: { equals: identifier.toLowerCase(), mode: "insensitive" } },
            { phone: identifier },
          ],
        },
      });
      if (user) {
        passwordHash = user.password;
        safeUser = {
          id: user.id,
          name: user.name,
          phone: user.phone,
          email: user.email,
          role: user.role,
          district: user.district,
          state: user.state,
          pincode: user.pincode,
          village: user.village,
          address: user.address,
          businessName: user.businessName,
          businessType: user.businessType,
          verified: user.verified,
        };
      }
    } catch {
      source = "fallback";
      const fb = findFallbackUserByIdentifier(identifier);
      if (fb) {
        passwordHash = fb.password;
        safeUser = toSafeUser(fb);
      }
    }

    if (!safeUser || safeUser.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Access denied. Admin privileges required." },
        { status: 403 }
      );
    }

    const valid = await verifyPassword(password, passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid administrator password." },
        { status: 401 }
      );
    }

    const token = await signSessionToken({
      userId: safeUser.id,
      role: "ADMIN",
      name: safeUser.name,
      phone: safeUser.phone,
      email: safeUser.email,
      district: safeUser.district,
      businessName: safeUser.businessName,
      businessType: safeUser.businessType,
      verified: safeUser.verified,
    });

    const response = NextResponse.json({ source, user: safeUser });
    response.cookies.set(
      SESSION_COOKIE_NAME,
      token,
      getSessionCookieOptions()
    );
    return response;
  } catch {
    return NextResponse.json(
      { error: "Invalid admin login request." },
      { status: 400 }
    );
  }
}
