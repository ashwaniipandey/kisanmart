import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/lib/admin-auth";
import { getServerSession } from "@/lib/auth";
import {
  fetchLiveMandiRates,
  getActiveMandiCache,
  updateActiveMandiCache,
} from "@/lib/agmarknet-service";

async function authorizeSyncRequest(request: Request): Promise<boolean> {
  // 1. Check dedicated sync secret header or Bearer token (for scheduled/automated syncs)
  const expectedSecret =
    process.env.MANDI_SYNC_SECRET?.trim() ||
    process.env.ADMIN_SESSION_SECRET?.trim();
  const headerSecret = request.headers.get("x-sync-secret")?.trim();
  const authHeader = request.headers.get("authorization")?.trim();
  const bearerSecret = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";

  if (
    expectedSecret &&
    (headerSecret === expectedSecret || bearerSecret === expectedSecret)
  ) {
    return true;
  }

  // 2. Check Admin cookie session
  const cookieStore = await cookies();
  const adminToken = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const adminPayload = await verifyAdminToken(adminToken);
  if (adminPayload) {
    return true;
  }

  // 3. Check standard authenticated user session
  const session = await getServerSession();
  if (session) {
    return true;
  }

  return false;
}

async function performSync(params?: {
  state?: string;
  district?: string;
  commodity?: string;
}) {
  const rates = await fetchLiveMandiRates(
    params?.state,
    params?.district,
    params?.commodity
  );
  const cacheState = updateActiveMandiCache(rates);

  return NextResponse.json({
    success: true,
    count: cacheState.count,
    source: "GOVT_AGMARKNET" as const,
    feedMode: cacheState.feedMode,
    syncedAt: cacheState.syncedAt,
    rates: cacheState.records,
  });
}

export async function GET(request: Request) {
  const authorized = await authorizeSyncRequest(request);
  if (!authorized) {
    return NextResponse.json(
      { error: "Unauthorized. Admin session or sync secret required." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  if (searchParams.get("cached") === "1") {
    const cached = getActiveMandiCache();
    return NextResponse.json({
      success: true,
      count: cached.count,
      source: "GOVT_AGMARKNET" as const,
      feedMode: cached.feedMode,
      syncedAt: cached.syncedAt,
      rates: cached.records,
    });
  }

  return performSync({
    state: searchParams.get("state") ?? undefined,
    district: searchParams.get("district") ?? undefined,
    commodity: searchParams.get("commodity") ?? undefined,
  });
}

export async function POST(request: Request) {
  const authorized = await authorizeSyncRequest(request);
  if (!authorized) {
    return NextResponse.json(
      { error: "Unauthorized. Admin session or sync secret required." },
      { status: 401 }
    );
  }

  let body: { state?: string; district?: string; commodity?: string } = {};
  try {
    const raw = await request.text();
    if (raw.trim()) {
      body = JSON.parse(raw) as typeof body;
    }
  } catch {
    body = {};
  }

  return performSync({
    state: typeof body.state === "string" ? body.state : undefined,
    district: typeof body.district === "string" ? body.district : undefined,
    commodity: typeof body.commodity === "string" ? body.commodity : undefined,
  });
}
