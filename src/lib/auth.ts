import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export type UserRoleType = "FARMER" | "BUYER_DEALER" | "ADMIN";
export type BusinessTypeValue =
  | "MANDI_ARHTIYA"
  | "MILL_OWNER"
  | "GOLA_TRADER"
  | "CORPORATE";

export interface SafeUserDTO {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  role: UserRoleType;
  district: string | null;
  state: string | null;
  pincode: string | null;
  village: string | null;
  address: string | null;
  businessName: string | null;
  businessType: BusinessTypeValue | null;
  verified: boolean;
}

export interface SessionPayload {
  userId: string;
  role: UserRoleType;
  name: string;
  phone: string;
  email: string | null;
  district: string | null;
  businessName: string | null;
  businessType: BusinessTypeValue | null;
  verified: boolean;
}

export const SESSION_COOKIE_NAME = "kisanmart_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET || "kisanmart-super-secret-jwt-key-change-in-prod";
  return new TextEncoder().encode(secret);
}

export function normalizePhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.startsWith("91") && digits.length === 12) return `+${digits}`;
  return `+${digits}`;
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(
  plain: string,
  hashed: string
): Promise<boolean> {
  return bcrypt.compare(plain, hashed);
}

export async function signSessionToken(
  payload: SessionPayload
): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (
      typeof payload.userId !== "string" ||
      typeof payload.role !== "string"
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      role: payload.role as UserRoleType,
      name: String(payload.name ?? ""),
      phone: String(payload.phone ?? ""),
      email: typeof payload.email === "string" ? payload.email : null,
      district: typeof payload.district === "string" ? payload.district : null,
      businessName:
        typeof payload.businessName === "string" ? payload.businessName : null,
      businessType:
        typeof payload.businessType === "string"
          ? (payload.businessType as BusinessTypeValue)
          : null,
      verified: Boolean(payload.verified),
    };
  } catch {
    return null;
  }
}

export async function getServerSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}
