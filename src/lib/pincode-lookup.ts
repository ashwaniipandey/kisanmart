import { PINCODE_COORDS } from "@/lib/geo-utils";
import type { PincodeLookupResult } from "@/lib/pincode-service";

const STATE_BY_KNOWN_DISTRICT: Record<string, string> = {
  Varanasi: "Uttar Pradesh",
  Chandauli: "Uttar Pradesh",
  Mirzapur: "Uttar Pradesh",
  Ghazipur: "Uttar Pradesh",
  Jaunpur: "Uttar Pradesh",
  Ballia: "Uttar Pradesh",
  Sonbhadra: "Uttar Pradesh",
  Buxar: "Bihar",
  Khanna: "Punjab",
  Karnal: "Haryana",
  Azadpur: "Delhi",
  Shimla: "Himachal Pradesh",
  Kota: "Rajasthan",
  Nashik: "Maharashtra",
  Unjha: "Gujarat",
  Rajkot: "Gujarat",
  Indore: "Madhya Pradesh",
  Neemuch: "Madhya Pradesh",
  Guntur: "Andhra Pradesh",
  Erode: "Tamil Nadu",
  Shimoga: "Karnataka",
  Purnea: "Bihar",
  "Purba Bardhaman": "West Bengal",
};

/**
 * Checks the local pincode dictionary first, then falls back to Postal API
 * (https://api.postalpincode.in/pincode/{pin}) for any 6-digit Indian pincode.
 */
export async function lookupIndianPincode(
  pincode: string
): Promise<PincodeLookupResult | null> {
  const cleanedPin = pincode.replace(/\D/g, "").slice(0, 6);
  if (cleanedPin.length !== 6) return null;

  // 1. Local dictionary check
  const localMatch = PINCODE_COORDS[cleanedPin];
  if (localMatch) {
    return {
      district: localMatch.district,
      state: STATE_BY_KNOWN_DISTRICT[localMatch.district] ?? "Uttar Pradesh",
      postOffices: [localMatch.district],
    };
  }

  // 2. Postal API fallback for any pan-India pincode (e.g. 821108)
  try {
    const res = await fetch(
      `https://api.postalpincode.in/pincode/${cleanedPin}`,
      { headers: { Accept: "application/json" } }
    );
    if (!res.ok) return null;

    const json = (await res.json()) as Array<{
      Status?: string;
      PostOffice?: Array<{
        Name?: string;
        District?: string;
        State?: string;
      }>;
    }>;

    const entry = json?.[0];
    if (
      entry?.Status === "Success" &&
      Array.isArray(entry.PostOffice) &&
      entry.PostOffice.length > 0
    ) {
      const first = entry.PostOffice[0];
      const postOffices = Array.from(
        new Set(
          entry.PostOffice.map((po) => po.Name?.trim()).filter(
            (name): name is string => Boolean(name)
          )
        )
      );
      return {
        district: first.District?.trim() || "",
        state: first.State?.trim() || "",
        postOffices,
      };
    }
  } catch {
    // Graceful fallback: caller unlocks manual District/State entry
  }

  return null;
}
