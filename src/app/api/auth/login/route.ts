import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  SESSION_COOKIE_NAME,
  SafeUserDTO,
  getSessionCookieOptions,
  normalizePhone,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { findFallbackUserByIdentifier, toSafeUser } from "@/lib/auth-fallback";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_MAX_AGE,
  createAdminToken,
} from "@/lib/admin-auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const identifier =
      typeof body.identifier === "string"
        ? body.identifier.trim()
        : typeof body.phone === "string"
          ? body.phone.trim()
          : typeof body.email === "string"
            ? body.email.trim()
            : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Phone/email and password are required." },
        { status: 400 }
      );
    }

    // Stealth Admin Detection backed by .env credentials
    const adminEmail = process.env.ADMIN_EMAIL?.trim();
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (
      adminEmail &&
      adminPassword &&
      identifier.toLowerCase() === adminEmail.toLowerCase() &&
      password === adminPassword
    ) {
      const adminToken = await createAdminToken(adminEmail);
      const adminResponse = NextResponse.json(
        { success: true, redirect: "/admin", role: "ADMIN" },
        { status: 200 }
      );
      adminResponse.cookies.set(ADMIN_COOKIE_NAME, adminToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: ADMIN_SESSION_MAX_AGE,
      });
      return adminResponse;
    }

    const isEmail = identifier.includes("@");
    const normalizedPhone = !isEmail ? normalizePhone(identifier) : "";

    let safeUser: SafeUserDTO | null = null;
    let passwordHash = "";
    let source: "database" | "fallback" = "database";

    try {
      const user = await prisma.user.findFirst({
        where: isEmail
          ? { email: { equals: identifier.toLowerCase(), mode: "insensitive" } }
          : {
              OR: [{ phone: identifier }, { phone: normalizedPhone }],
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

    if (!safeUser) {
      return NextResponse.json(
        { error: "Invalid credentials. Account not found." },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(password, passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid credentials. Incorrect password." },
        { status: 401 }
      );
    }

    const token = await signSessionToken({
      userId: safeUser.id,
      role: safeUser.role,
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
      { error: "Invalid login payload." },
      { status: 400 }
    );
  }
}
