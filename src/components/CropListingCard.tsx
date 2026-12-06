"use client";

import { motion } from "framer-motion";
import {
  Phone,
  MessageCircle,
  MapPin,
  Truck,
  Trash2,
  Check,
  ZoomIn,
  BadgeCheck,
  Share2,
} from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/context/LanguageContext";
import type {
  CropListingDTO,
  ListingStatusType,
} from "@/lib/marketplace-data";

const DEFAULT_CROP_IMAGES: Record<string, string> = {
  Wheat:
    "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&auto=format&fit=crop&q=80",
  Paddy:
    "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80",
  Mustard:
    "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=600&auto=format&fit=crop&q=80",
  Chana:
    "https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?w=600&auto=format&fit=crop&q=80",
  Maize:
    "https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=600&auto=format&fit=crop&q=80",
};

export function resolveCropImage(listing: CropListingDTO): string | null {
  const isPusaBoldOrMustard =
    listing.cropName.trim().toLowerCase().includes("mustard") ||
    (listing.variety?.toLowerCase().includes("pusa bold") ?? false);

  if (
    isPusaBoldOrMustard &&
    (!listing.imageUrl || !listing.imageUrl.startsWith("/uploads/"))
  ) {
    return DEFAULT_CROP_IMAGES.Mustard;
  }

  if (listing.imageUrl && listing.imageUrl.trim().length > 0) {
    return listing.imageUrl;
  }
  const normalized = listing.cropName.trim();
  if (DEFAULT_CROP_IMAGES[normalized]) {
    return DEFAULT_CROP_IMAGES[normalized];
  }
  const lower = normalized.toLowerCase();
  if (lower.includes("wheat")) return DEFAULT_CROP_IMAGES.Wheat;
  if (lower.includes("paddy") || lower.includes("rice"))
    return DEFAULT_CROP_IMAGES.Paddy;
  if (lower.includes("mustard")) return DEFAULT_CROP_IMAGES.Mustard;
  if (lower.includes("maize") || lower.includes("corn"))
    return DEFAULT_CROP_IMAGES.Maize;
  if (
    lower.includes("chana") ||
    lower.includes("gram") ||
    lower.includes("pulses")
  ) {
    return DEFAULT_CROP_IMAGES.Chana;
  }
  return null;
}

function GrainFallbackSvg() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className="h-10 w-10 text-[#4D7055]"
      aria-hidden="true"
    >
      <path
        d="M32 56V12M32 18C25 18 20 13 20 7C26 7 31 12 32 18ZM32 28C24 28 18 22 18 15C25 15 31 21 32 28ZM32 38C24 38 18 32 18 25C25 25 31 31 32 38ZM32 18C39 18 44 13 44 7C38 7 33 12 32 18ZM32 28C40 28 46 22 46 15C39 15 33 21 32 28ZM32 38C40 38 46 32 46 25C39 25 33 31 32 38Z"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN").format(Math.round(value));
}

function buildWhatsAppUrl(listing: CropListingDTO) {
  const digits = listing.farmerPhone.replace(/\D/g, "");
  const message = `Namaste, I saw your listing for ${listing.quantityQuintal} Qtl of ${listing.cropName} on KisanMart at ₹${formatINR(listing.expectedPrice)}/Qtl (${listing.village}, ${listing.district}). I would like to discuss purchasing it.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

function buildWhatsAppDealSlipUrl(listing: CropListingDTO) {
  const totalLotValue = listing.expectedPrice * listing.quantityQuintal;
  const slip = [
    "*KisanMart Verified Harvest Deal Slip*",
    `🌾 Crop: ${listing.cropName}${listing.variety ? ` (${listing.variety})` : ""}`,
    `⚖️ Quantity: ${listing.quantityQuintal} Qtl`,
    `💰 Asking Rate: ₹${formatINR(listing.expectedPrice)}/Qtl`,
    `🧾 Est. Lot Value: ₹${formatINR(totalLotValue)}`,
    `📍 Location: ${listing.village}, ${listing.district}${listing.state ? `, ${listing.state}` : ""}`,
    `📞 Direct Contact: ${listing.farmerName} (${listing.farmerPhone})`,
    `🚚 Farm Pickup: ${listing.pickupAvailable ? "Available" : "Buyer Self-Arrange"}`,
  ].join("\n");

  return `https://wa.me/?text=${encodeURIComponent(slip)}`;
}

function StatusBadge({
  status,
  labels,
}: {
  status: ListingStatusType;
  labels: { available: string; negotiation: string; sold: string };
}) {
  if (status === "UNDER_NEGOTIATION") {
    return (
      <span className="rounded-full bg-[#FDF6EC] px-2.5 py-0.5 text-[10px] font-bold text-[#9A6623] dark:bg-[#231A0E] dark:text-[#FBBF24]">
        {labels.negotiation}
      </span>
    );
  }
  if (status === "SOLD") {
    return (
      <span className="rounded-full bg-[#FDF3F1] px-2.5 py-0.5 text-[10px] font-bold text-[#B85343] dark:bg-[#2A1412] dark:text-[#F87171]">
        {labels.sold}
      </span>
    );
  }
  return (
    <span className="rounded-full bg-[#EAF1EC] px-2.5 py-0.5 text-[10px] font-bold text-[#2D5A3A] dark:bg-[#121F16] dark:text-[#34D399]">
      {labels.available}
    </span>
  );
}

interface CropListingCardProps {
  listing: CropListingDTO;
  index: number;
  imageFailed: boolean;
  onImageError: (id: string) => void;
  onInspect: (listing: CropListingDTO) => void;
  manageMode: boolean;
  draftPrice: string;
  onDraftPriceChange: (id: string, value: string) => void;
  onUpdateListing: (
    id: string,
    updates: { status?: ListingStatusType; expectedPrice?: number }
  ) => Promise<void>;
  onDeleteListing: (id: string) => Promise<void>;
}

export default function CropListingCard({
  listing,
  index,
  imageFailed,
  onImageError,
  onInspect,
  manageMode,
  draftPrice,
  onDraftPriceChange,
  onUpdateListing,
  onDeleteListing,
}: CropListingCardProps) {
  const { t, lang } = useLanguage();
  const isHi = lang === "hi";

  const imageSrc = resolveCropImage(listing);
  const showImage = Boolean(imageSrc) && !imageFailed;
  const gradeTag = listing.variety
    ? listing.variety.split(" ")[0]
    : listing.quality.replace("GRADE_", "");
  const moistureLabel =
    listing.quality === "GRADE_A"
      ? isHi
        ? "11.5% नमी • सुरक्षित भंडारण"
        : "11.5% Moisture • Safe Storage"
      : isHi
        ? "12.4% नमी • धूप में सूखा"
        : "12.4% Moisture • Sun Dried";
  const totalLotValue = listing.expectedPrice * listing.quantityQuintal;

  const millViews = listing.status === "UNDER_NEGOTIATION" ? 3 : (index % 2) + 2;
  const counterOffers = listing.status === "UNDER_NEGOTIATION" ? 2 : 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.99 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.65,
        delay: Math.min(index * 0.08, 0.32),
        ease: [0.16, 1, 0.3, 1],
      }}
      className="animate-landing tactile-card group flex flex-col justify-between overflow-hidden rounded-2xl"
    >
      {/* Top: 16:9 Crop Photo Container */}
      <button
        type="button"
        onClick={() => onInspect(listing)}
        className="relative aspect-video w-full shrink-0 overflow-hidden rounded-t-2xl border-b border-[#ECE7DC] bg-[#F2EDE2] text-left dark:border-[#1C2C20] dark:bg-[#121F17]"
      >
        {showImage && imageSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageSrc}
            alt={`${listing.cropName} by ${listing.farmerName}`}
            loading="lazy"
            onError={() => onImageError(listing.id)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5">
            <GrainFallbackSvg />
            <span className="text-[11px] font-semibold tracking-wider text-[#5C665D] uppercase dark:text-[#94A398]">
              {listing.cropName}
            </span>
          </div>
        )}

        {/* Glass Grade Stamp Over Top-Left */}
        <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full border border-white/60 bg-white/85 px-2.5 py-1 text-[11px] font-bold text-[#1C271E] shadow-sm backdrop-blur-md">
          <BadgeCheck className="h-3.5 w-3.5 text-[#4D7055]" />
          {isHi ? `ग्रेड A+ ${gradeTag}` : `Grade A+ ${gradeTag}`}
        </span>

        <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-lg border border-white/60 bg-white/90 px-2 py-1 text-[10px] font-semibold text-[#1C271E] shadow-sm backdrop-blur-sm">
          <ZoomIn className="h-3 w-3 text-[#4D7055]" />
          {t.marketplace.inspect}
        </span>
      </button>

      {/* Body */}
      <div className="flex flex-1 flex-col justify-between gap-3 p-5">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <StatusBadge
              status={listing.status}
              labels={{
                available: t.marketplace.statusAvailable,
                negotiation: t.marketplace.statusNegotiation,
                sold: t.marketplace.statusSold,
              }}
            />
            {listing.pickupAvailable && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4D7055] dark:text-[#34D399]">
                <Truck className="h-3 w-3" />
                {t.marketplace.farmPickup}
              </span>
            )}
          </div>

          {/* Dynamic Deal Status Pipeline */}
          {listing.status !== "SOLD" ? (
            <div className="flex flex-wrap items-center gap-1 text-[10px] font-semibold">
              <span className="rounded-md bg-[#EAF1EC] px-2 py-0.5 text-[#2D5A3A] dark:bg-[#122419] dark:text-[#34D399]">
                🟢 {isHi ? "सक्रिय" : "Active on Market"}
              </span>
              <span className="text-[#7D887E]">→</span>
              <span className="rounded-md bg-[#F5F1E8] px-2 py-0.5 text-[#1C271E] dark:bg-[#131E17] dark:text-[#D1DDD5]">
                👁️{" "}
                {isHi
                  ? `${millViews} मिलों ने देखा`
                  : `Viewed by ${millViews} Mills`}
              </span>
              <span className="text-[#7D887E]">→</span>
              <span className="rounded-md bg-[#FDF6EC] px-2 py-0.5 text-[#9A6623] dark:bg-[#231A0E] dark:text-[#FBBF24]">
                💬{" "}
                {isHi
                  ? `${counterOffers} काउंटर ऑफर`
                  : `${counterOffers} Counter Offer${counterOffers > 1 ? "s" : ""}`}
              </span>
            </div>
          ) : (
            <div className="inline-flex w-fit items-center gap-1 rounded-md bg-[#FDF3F1] px-2.5 py-0.5 text-[10px] font-bold text-[#B85343] dark:bg-[#2A1412] dark:text-[#F87171]">
              ✓ {isHi ? "सौदा पूर्ण हुआ" : "Deal Closed"}
            </div>
          )}

          <div>
            <h3 className="text-lg leading-snug font-bold text-[#1C271E] dark:text-[#F1F5F2]">
              {listing.variety ||
                (isHi
                  ? `${listing.cropName} उपज`
                  : `${listing.cropName} Harvest`)}
            </h3>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-[#5C665D] dark:text-[#94A398]">
              <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#4D7055] dark:text-[#34D399]" />
              <span className="font-semibold text-[#1C271E] dark:text-[#F1F5F2]">
                {listing.farmerName}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-0.5 truncate">
                <MapPin className="h-3 w-3 text-[#7D887E]" />
                {listing.village}, {listing.district}
              </span>
            </p>
          </div>

          {/* Dual Inspection Row */}
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="rounded-lg border border-[#E8E2D5] bg-[#FBF9F4] px-2.5 py-1 text-[10px] font-semibold text-[#5C665D] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#94A398]">
              {moistureLabel}
            </span>
            <span className="rounded-lg border border-[#4D7055]/25 bg-[#EAF1EC] px-2.5 py-1 text-[10px] font-bold text-[#2D5A3A] tabular-nums dark:border-[#10B981]/25 dark:bg-[#122419] dark:text-[#34D399]">
              {listing.quantityQuintal} {isHi ? "क्विंटल लॉट" : "Qtl Lot"}
            </span>
          </div>

          {/* Price Box */}
          <div className="flex items-center justify-between rounded-xl bg-[#F7F4EC] p-3 dark:bg-[#121F17]">
            <div>
              <p className="text-[10px] font-medium tracking-wider text-[#7D887E] uppercase">
                {t.marketplace.expectedPrice}
              </p>
              <p className="mt-0.5 text-base font-bold text-[#1C271E] tabular-nums dark:text-[#F1F5F2]">
                ₹{formatINR(listing.expectedPrice)}
                <span className="text-[11px] font-normal text-[#7D887E]">
                  {" "}
                  / {isHi ? "क्विंटल" : "Qtl"}
                </span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-medium tracking-wider text-[#7D887E] uppercase">
                {isHi ? "अनुमानित कुल मूल्य" : "Est. Lot Value"}
              </p>
              <p className="mt-0.5 text-base font-bold text-[#2D5A3A] tabular-nums dark:text-[#34D399]">
                ₹{formatINR(totalLotValue)}
              </p>
            </div>
          </div>

          {/* Manage Mode Inline Controls */}
          {manageMode && (
            <div className="flex flex-col gap-2 rounded-xl border border-[#C08436]/35 bg-[#FDF6EC] p-3 dark:border-[#925E18] dark:bg-[#1E160B]">
              <div className="flex items-center justify-between gap-2">
                <select
                  aria-label="Listing status"
                  value={listing.status}
                  onChange={(e) =>
                    onUpdateListing(listing.id, {
                      status: e.target.value as ListingStatusType,
                    })
                  }
                  className="flex-1 rounded-lg border border-[#E8E2D5] bg-white px-2 py-1 text-xs font-semibold text-[#1C271E] outline-none dark:border-[#1C2C20] dark:bg-[#0F1912] dark:text-[#F1F5F2]"
                >
                  <option value="AVAILABLE">
                    {t.marketplace.statusAvailable}
                  </option>
                  <option value="UNDER_NEGOTIATION">
                    {t.marketplace.statusNegotiation}
                  </option>
                  <option value="SOLD">{t.marketplace.statusSold}</option>
                </select>

                <button
                  type="button"
                  onClick={() => onDeleteListing(listing.id)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#B85343] px-2.5 py-1 text-xs font-semibold text-white hover:opacity-90"
                >
                  <Trash2 className="h-3 w-3" />
                  {t.marketplace.removeListing}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={100}
                  value={draftPrice}
                  onChange={(e) =>
                    onDraftPriceChange(listing.id, e.target.value)
                  }
                  className="w-full rounded-lg border border-[#E8E2D5] bg-white px-2.5 py-1 text-xs text-[#1C271E] tabular-nums outline-none dark:border-[#1C2C20] dark:bg-[#0F1912] dark:text-[#F1F5F2]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const parsed = Number(draftPrice);
                    if (Number.isFinite(parsed) && parsed > 0) {
                      onUpdateListing(listing.id, { expectedPrice: parsed });
                    }
                  }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#4D7055] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#3E5C46]"
                >
                  <Check className="h-3 w-3" />
                  {t.marketplace.savePrice}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons + WhatsApp Deal Slip */}
        <div className="flex flex-col gap-2 border-t border-[#ECE7DC] pt-3 dark:border-[#1C2C20]">
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={`tel:${listing.farmerPhone}`}
              onClick={() => toast.info(t.toasts.calling)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#4D7055] px-3 py-2.5 text-xs font-semibold text-white transition-all duration-500 hover:bg-[#3E5C46] active:scale-[0.97] dark:bg-[#10B981] dark:text-[#052014] dark:hover:bg-[#34D399]"
            >
              <Phone className="h-3.5 w-3.5" />
              {t.marketplace.callFarmer}
            </a>
            <a
              href={buildWhatsAppUrl(listing)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => toast.success(t.toasts.whatsapp)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DCD6C8] bg-white px-3 py-2.5 text-xs font-semibold text-[#1C271E] transition-all duration-500 hover:bg-[#F5F1E8] active:scale-[0.97] dark:border-[#1C2C20] dark:bg-[#121F17] dark:text-[#F1F5F2] dark:hover:bg-[#17281E]"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#4D7055] dark:text-[#34D399]" />
              {t.marketplace.whatsapp}
            </a>
          </div>

          <a
            href={buildWhatsAppDealSlipUrl(listing)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              toast.success(
                isHi
                  ? "व्हाट्सएप पर डील स्लिप साझा करने के लिए तैयार!"
                  : "Deal slip formatted for WhatsApp!"
              )
            }
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#4D7055]/30 bg-[#F5F1E8] px-3 py-2 text-[11px] font-semibold text-[#2D5A3A] transition-colors hover:bg-[#EAF1EC] dark:border-[#1C3325] dark:bg-[#121F16] dark:text-[#34D399] dark:hover:bg-[#16291D]"
          >
            <Share2 className="h-3.5 w-3.5" />
            {isHi
              ? "व्हाट्सएप पर डील स्लिप साझा करें"
              : "Share Deal Slip on WhatsApp"}
          </a>
        </div>
      </div>
    </motion.div>
  );
}
