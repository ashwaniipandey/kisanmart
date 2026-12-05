import { PINCODE_COORDS } from "@/lib/geo-utils";

export interface PincodeLookupResult {
  state: string;
  district: string;
  postOffices: string[];
}

export interface GeocodeResult {
  lat: number;
  lng: number;
  displayName: string;
}

export interface ReverseGeocodeResult {
  postcode: string | null;
  district: string | null;
  state: string | null;
  displayName: string | null;
}

/**
 * Looks up Indian postal metadata for any 6-digit pincode via api.postalpincode.in.
 */
export async function lookupPincode(
  pincode: string
): Promise<PincodeLookupResult | null> {
  const cleaned = pincode.replace(/\D/g, "").slice(0, 6);
  if (cleaned.length !== 6) return null;

  try {
    const res = await fetch(
      `https://api.postalpincode.in/pincode/${cleaned}`,
      {
        headers: { Accept: "application/json" },
      }
    );
    if (res.ok) {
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
          state: first.State?.trim() || "Uttar Pradesh",
          district: first.District?.trim() || "Varanasi",
          postOffices,
        };
      }
    }
  } catch {
    // Fall back to known regional pincode map when offline
  }

  const known = PINCODE_COORDS[cleaned];
  if (known) {
    return {
      state: known.district === "Buxar" ? "Bihar" : "Uttar Pradesh",
      district: known.district,
      postOffices: [known.district],
    };
  }

  return null;
}

/**
 * Geocodes an Indian pincode or village/town name using OpenStreetMap Nominatim.
 */
export async function geocodeAddress(
  query: string
): Promise<GeocodeResult | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;

  const digits = trimmed.replace(/\D/g, "");
  const isPincode = /^\d{6}$/.test(trimmed) || digits.length === 6;

  try {
    const url = isPincode
      ? `https://nominatim.openstreetmap.org/search?postalcode=${encodeURIComponent(
          digits
        )}&country=India&format=json&limit=1`
      : `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          `${trimmed}, India`
        )}&format=json&limit=1`;

    const res = await fetch(url, {
      headers: { Accept: "application/json" },
    });
    if (res.ok) {
      const results = (await res.json()) as Array<{
        lat: string;
        lon: string;
        display_name?: string;
      }>;
      if (results.length > 0) {
        const lat = Number(results[0].lat);
        const lng = Number(results[0].lon);
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
          return {
            lat,
            lng,
            displayName: results[0].display_name || trimmed,
          };
        }
      }
    }

    // If postalcode search returned empty, try general query fallback with postal lookup info
    if (isPincode) {
      const postal = await lookupPincode(digits);
      if (postal) {
        const fallbackUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          `${postal.district}, ${postal.state}, India`
        )}&format=json&limit=1`;
        const fallbackRes = await fetch(fallbackUrl, {
          headers: { Accept: "application/json" },
        });
        if (fallbackRes.ok) {
          const fallbackResults = (await fallbackRes.json()) as Array<{
            lat: string;
            lon: string;
            display_name?: string;
          }>;
          if (fallbackResults.length > 0) {
            return {
              lat: Number(fallbackResults[0].lat),
              lng: Number(fallbackResults[0].lon),
              displayName: `${postal.district}, ${postal.state} (${digits})`,
            };
          }
        }
      }
    }
  } catch {
    // Graceful fallback below
  }

  if (PINCODE_COORDS[digits]) {
    const known = PINCODE_COORDS[digits];
    return {
      lat: known.lat,
      lng: known.lng,
      displayName: known.label,
    };
  }

  return null;
}

/**
 * Reverse geocodes GPS coordinates to extract postal code, district, and state.
 */
export async function reverseGeocode(
  lat: number,
  lng: number
): Promise<ReverseGeocodeResult> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${encodeURIComponent(
        lat
      )}&lon=${encodeURIComponent(lng)}&format=json`,
      { headers: { Accept: "application/json" } }
    );
    if (res.ok) {
      const json = (await res.json()) as {
        display_name?: string;
        address?: {
          postcode?: string;
          state_district?: string;
          county?: string;
          city?: string;
          town?: string;
          village?: string;
          state?: string;
        };
      };
      const addr = json.address;
      const rawDistrict =
        addr?.state_district || addr?.county || addr?.city || addr?.town || null;
      const cleanedDistrict = rawDistrict
        ? rawDistrict.replace(/\s+District$/i, "").trim()
        : null;
      return {
        postcode: addr?.postcode?.replace(/\D/g, "").slice(0, 6) || null,
        district: cleanedDistrict,
        state: addr?.state || null,
        displayName: json.display_name || null,
      };
    }
  } catch {
    // Fallback handled by caller
  }
  return {
    postcode: null,
    district: null,
    state: null,
    displayName: null,
  };
}

/**
 * Exact Haversine distance in kilometers (R = 6371 km).
 */
export function calculateHaversine(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
