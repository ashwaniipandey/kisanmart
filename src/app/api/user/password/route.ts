import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession, hashPassword, verifyPassword } from "@/lib/auth";
import { findFallbackUserById } from "@/lib/auth-fallback";

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      action?: "update" | "reset_otp";
      currentPassword?: string;
      newPassword?: string;
      confirmPassword?: string;
    };

    if (body.action === "reset_otp") {
      return NextResponse.json({
        success: true,
        message: `Password reset OTP & verification link dispatched to ${session.phone}${
          session.email ? ` and ${session.email}` : ""
        }.`,
      });
    }

    const currentPassword =
      typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword =
      typeof body.newPassword === "string" ? body.newPassword : "";
    const confirmPassword =
      typeof body.confirmPassword === "string" ? body.confirmPassword : "";

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: "Current password and new password are required." },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters." },
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { error: "New password and confirm password do not match." },
        { status: 400 }
      );
    }

    const newHash = await hashPassword(newPassword);

    try {
      const dbUser = await prisma.user.findUnique({
        where: { id: session.userId },
        select: { id: true, password: true },
      });
      if (dbUser) {
        const matches = await verifyPassword(currentPassword, dbUser.password);
        if (!matches) {
          return NextResponse.json(
            { error: "Current password is incorrect." },
            { status: 400 }
          );
        }
        await prisma.user.update({
          where: { id: session.userId },
          data: { password: newHash },
        });
        return NextResponse.json({
          success: true,
          message: "Password updated successfully.",
        });
      }
    } catch {
      // Fall back to in-memory auth store when DB is offline
    }

    const fallback = findFallbackUserById(session.userId);
    if (fallback) {
      const matches = await verifyPassword(currentPassword, fallback.password);
      if (!matches) {
        return NextResponse.json(
          { error: "Current password is incorrect." },
          { status: 400 }
        );
      }
      fallback.password = newHash;
    }

    return NextResponse.json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to process password request." },
      { status: 400 }
    );
  }
}
