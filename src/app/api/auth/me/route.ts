import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { SafeUserDTO, getServerSession } from "@/lib/auth";
import { findFallbackUserById, toSafeUser } from "@/lib/auth-fallback";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null });
  }

  let user: SafeUserDTO | null = null;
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
        businessType: dbUser.businessType,
        verified: dbUser.verified,
      };
    }
  } catch {
    const fb = findFallbackUserById(session.userId);
    if (fb) user = toSafeUser(fb);
  }

  // Fallback to JWT session claims if user was created in a different worker
  if (!user) {
    user = {
      id: session.userId,
      name: session.name,
      phone: session.phone,
      email: session.email,
      role: session.role,
      district: session.district,
      state: "Uttar Pradesh",
      pincode: null,
      village: null,
      address: null,
      businessName: session.businessName,
      businessType: session.businessType,
      verified: session.verified,
    };
  }

  return NextResponse.json({ authenticated: true, user });
}
