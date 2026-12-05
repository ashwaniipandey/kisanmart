import bcrypt from "bcryptjs";
import type {
  BusinessTypeValue,
  SafeUserDTO,
  UserRoleType,
} from "@/lib/auth";

export interface FallbackUserRecord extends SafeUserDTO {
  password: string;
}

const ADMIN_HASH = bcrypt.hashSync("AdminKisan@2026", 10);
const BUYER_HASH = bcrypt.hashSync("BuyerKisan@2026", 10);
const FARMER_HASH = bcrypt.hashSync("FarmerKisan@2026", 10);

const INITIAL_FALLBACK_USERS: FallbackUserRecord[] = [
  {
    id: "fallback-admin-1",
    name: "KisanMart Super Admin",
    phone: "+919999999999",
    email: "admin@kisanmart.com",
    password: ADMIN_HASH,
    role: "ADMIN",
    district: "Varanasi",
    state: "Uttar Pradesh",
    pincode: "221001",
    village: null,
    address: "KisanMart HQ, Varanasi",
    businessName: "KisanMart Platform Admin",
    businessType: null,
    verified: true,
  },
  {
    id: "fallback-buyer-1",
    name: "Rajeshwar Agarwal",
    phone: "+919839001122",
    email: "kashimills@kisanmart.com",
    password: BUYER_HASH,
    role: "BUYER_DEALER",
    district: "Varanasi",
    state: "Uttar Pradesh",
    pincode: "221005",
    village: null,
    address: "Industrial Estate, Chandpur, Varanasi",
    businessName: "Kashi Annapurna Roller Flour Mills",
    businessType: "MILL_OWNER",
    verified: true,
  },
  {
    id: "fallback-buyer-2",
    name: "Pradeep Jaiswal",
    phone: "+919793667788",
    email: "vindhyagola@kisanmart.com",
    password: BUYER_HASH,
    role: "BUYER_DEALER",
    district: "Mirzapur",
    state: "Uttar Pradesh",
    pincode: "231001",
    village: null,
    address: "Gola Mandi Road, Mirzapur",
    businessName: "Vindhya Gola & Grain Traders",
    businessType: "GOLA_TRADER",
    verified: true,
  },
  {
    id: "fallback-farmer-1",
    name: "Ramesh Yadav",
    phone: "+919876543210",
    email: null,
    password: FARMER_HASH,
    role: "FARMER",
    district: "Varanasi",
    state: "Uttar Pradesh",
    pincode: "221106",
    village: "Chandanpur",
    address: null,
    businessName: null,
    businessType: null,
    verified: true,
  },
];

const globalForAuth = globalThis as unknown as {
  fallbackUsers?: FallbackUserRecord[];
};

export function getFallbackUsers(): FallbackUserRecord[] {
  if (!globalForAuth.fallbackUsers) {
    globalForAuth.fallbackUsers = [...INITIAL_FALLBACK_USERS];
  }
  return globalForAuth.fallbackUsers;
}

export function findFallbackUserByIdentifier(
  identifier: string
): FallbackUserRecord | undefined {
  const trimmed = identifier.trim().toLowerCase();
  const digits = identifier.replace(/\D/g, "");
  const normalizedPhone =
    digits.length === 10
      ? `+91${digits}`
      : digits.length > 0
        ? `+${digits}`
        : "";

  return getFallbackUsers().find(
    (u) =>
      (u.email && u.email.toLowerCase() === trimmed) ||
      u.phone === identifier.trim() ||
      (normalizedPhone && u.phone === normalizedPhone)
  );
}

export function findFallbackUserById(
  id: string
): FallbackUserRecord | undefined {
  return getFallbackUsers().find((u) => u.id === id);
}

export function createFallbackUser(input: {
  name: string;
  phone: string;
  email: string | null;
  password: string;
  role: UserRoleType;
  district: string | null;
  state: string | null;
  pincode: string | null;
  village: string | null;
  address: string | null;
  businessName: string | null;
  businessType: BusinessTypeValue | null;
}): FallbackUserRecord {
  const created: FallbackUserRecord = {
    id: `fallback-user-${Date.now()}`,
    ...input,
    verified: input.role === "FARMER",
  };
  getFallbackUsers().push(created);
  return created;
}

export function toSafeUser(user: FallbackUserRecord): SafeUserDTO {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password, ...safe } = user;
  return safe;
}
