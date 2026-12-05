import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  BusinessTypeValue,
  SESSION_COOKIE_NAME,
  SafeUserDTO,
  UserRoleType,
  getSessionCookieOptions,
  hashPassword,
  normalizePhone,
  signSessionToken,
} from "@/lib/auth";
import {
  createFallbackUser,
  findFallbackUserByIdentifier,
  toSafeUser,
} from "@/lib/auth-fallback";

const VALID_BUSINESS_TYPES: BusinessTypeValue[] = [
  "MANDI_ARHTIYA",
  "MILL_OWNER",
  "GOLA_TRADER",
  "CORPORATE",
];

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const roleInput = body.role === "BUYER_DEALER" ? "BUYER_DEALER" : "FARMER";
    const role: UserRoleType = roleInput;

    const rawPhone = typeof body.phone === "string" ? body.phone.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const email =
      typeof body.email === "string" && body.email.trim().length > 0
        ? body.email.trim().toLowerCase()
        : null;
    const pincode =
      typeof body.pincode === "string" ? body.pincode.trim() : "";
    const district =
      typeof body.district === "string" ? body.district.trim() : "";
    const state =
      typeof body.state === "string" && body.state.trim().length > 0
        ? body.state.trim()
        : "Uttar Pradesh";

    const digits = rawPhone.replace(/\D/g, "");
    if (digits.length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    if (!pincode || pincode.length < 6) {
      return NextResponse.json(
        { error: "Please enter a valid 6-digit pincode." },
        { status: 400 }
      );
    }

    let name = typeof body.name === "string" ? body.name.trim() : "";
    const village =
      typeof body.village === "string" && body.village.trim().length > 0
        ? body.village.trim()
        : null;
    const address =
      typeof body.address === "string" && body.address.trim().length > 0
        ? body.address.trim()
        : null;
    const businessName =
      typeof body.businessName === "string" && body.businessName.trim().length > 0
        ? body.businessName.trim()
        : null;
    const businessType: BusinessTypeValue | null =
      role === "BUYER_DEALER" &&
      VALID_BUSINESS_TYPES.includes(body.businessType)
        ? body.businessType
        : role === "BUYER_DEALER"
          ? "GOLA_TRADER"
          : null;

    if (role === "FARMER") {
      if (!name || !district) {
        return NextResponse.json(
          { error: "Name, phone, password, district, and pincode are required for Farmer registration." },
          { status: 400 }
        );
      }
    } else {
      const contactPerson =
        typeof body.contactPerson === "string" ? body.contactPerson.trim() : "";
      if (!name && contactPerson) name = contactPerson;
      if (!businessName || !name || !address) {
        return NextResponse.json(
          {
            error:
              "Business name, business type, contact person, phone, password, address, and pincode are required.",
          },
          { status: 400 }
        );
      }
    }

    const normalizedPhone = normalizePhone(rawPhone);
    const hashedPassword = await hashPassword(password);

    let safeUser: SafeUserDTO;
    let source: "database" | "fallback" = "database";

    try {
      const existing = await prisma.user.findFirst({
        where: {
          OR: [
            { phone: normalizedPhone },
            ...(email ? [{ email }] : []),
          ],
        },
      });

      if (existing) {
        return NextResponse.json(
          { error: "An account with this phone or email already exists." },
          { status: 409 }
        );
      }

      const created = await prisma.user.create({
        data: {
          name,
          phone: normalizedPhone,
          email,
          password: hashedPassword,
          role,
          district: district || "Varanasi",
          state,
          pincode,
          village,
          address,
          businessName,
          businessType,
          verified: role === "FARMER",
        },
      });

      safeUser = {
        id: created.id,
        name: created.name,
        phone: created.phone,
        email: created.email,
        role: created.role,
        district: created.district,
        state: created.state,
        pincode: created.pincode,
        village: created.village,
        address: created.address,
        businessName: created.businessName,
        businessType: created.businessType,
        verified: created.verified,
      };
    } catch (err) {
      // Re-throw conflict if it wasn't a DB connection error
      if (
        err &&
        typeof err === "object" &&
        "code" in err &&
        (err as { code?: string }).code === "P2002"
      ) {
        return NextResponse.json(
          { error: "An account with this phone or email already exists." },
          { status: 409 }
        );
      }

      source = "fallback";
      const existingFallback =
        findFallbackUserByIdentifier(normalizedPhone) ||
        (email ? findFallbackUserByIdentifier(email) : undefined);

      if (existingFallback) {
        return NextResponse.json(
          { error: "An account with this phone or email already exists." },
          { status: 409 }
        );
      }

      const createdFallback = createFallbackUser({
        name,
        phone: normalizedPhone,
        email,
        password: hashedPassword,
        role,
        district: district || "Varanasi",
        state,
        pincode,
        village,
        address,
        businessName,
        businessType,
      });
      safeUser = toSafeUser(createdFallback);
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

    const response = NextResponse.json(
      { source, user: safeUser },
      { status: 201 }
    );
    response.cookies.set(
      SESSION_COOKIE_NAME,
      token,
      getSessionCookieOptions()
    );
    return response;
  } catch {
    return NextResponse.json(
      { error: "Invalid registration payload." },
      { status: 400 }
    );
  }
}
