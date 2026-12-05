import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "@/lib/auth";
import { deleteFallbackProcurementRate } from "@/lib/procurement-data";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  if (session.role !== "BUYER_DEALER") {
    return NextResponse.json(
      { error: "Only Buyer / Dealer accounts can delete rates." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json(
      { error: "Procurement rate id is required." },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.procurementRate.findUnique({
      where: { id },
    });

    if (!existing || existing.buyerId !== session.userId) {
      return NextResponse.json(
        { error: "Procurement rate not found." },
        { status: 404 }
      );
    }

    await prisma.procurementRate.delete({ where: { id } });
    return NextResponse.json({ source: "database", deletedId: id });
  } catch {
    const removed = deleteFallbackProcurementRate(id, session.userId);
    if (!removed) {
      return NextResponse.json(
        { error: "Procurement rate not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ source: "fallback", deletedId: id });
  }
}
