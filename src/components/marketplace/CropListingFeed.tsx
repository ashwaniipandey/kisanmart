"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Phone,
  MessageCircle,
  MapPin,
  Wheat,
  Plus,
  Truck,
  Loader2,
  Search,
  SlidersHorizontal,
  Trash2,
  Check,
  ArrowUpDown,
  ZoomIn,
  X,
  Camera,
  BadgeCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/context/LanguageContext";
import {
  ALL_INDIAN_STATES,
  getDistrictsByState,
} from "@/lib/india-geo-data";
import type {
  CropListingDTO,
  ListingStatusType,
} from "@/lib/marketplace-data";

export type SortOption = "newest" | "price_asc" | "qty_desc";

interface CropListingFeedProps {
  listings: CropListingDTO[];
  loading: boolean;
  selectedCrops: string[];
  selectedDistrict: string;
  selectedState: string;
  minQty: string;
  maxQty: string;
  hasPhotosOnly: boolean;
  searchQuery: string;
  sortBy: SortOption;
  manageMode: boolean;
  onToggleCrop: (crop: string) => void;
  onDistrictFilterChange: (district: string) => void;
  onStateFilterChange: (state: string) => void;
  onMinQtyChange: (val: string) => void;
  onMaxQtyChange: (val: string) => void;
  onHasPhotosChange: (checked: boolean) => void;
  onSearchChange: (q: string) => void;
  onSortChange: (sort: SortOption) => void;
  onToggleManageMode: () => void;
  onUpdateListing: (
    id: string,
    updates: { status?: ListingStatusType; expectedPrice?: number }
  ) => Promise<void>;
  onDeleteListing: (id: string) => Promise<void>;
  onOpenCreateModal: () => void;
}

const COMMODITY_CHIPS = [
  { id: "All", en: "All Crops", hi: "सभी फसलें" },
  { id: "Wheat", en: "Wheat", hi: "गेहूं" },
  { id: "Mustard", en: "Mustard", hi: "सरसों" },
  { id: "Paddy", en: "Paddy", hi: "धान" },
  { id: "Chana", en: "Chana", hi: "चना" },
  { id: "Maize", en: "Maize", hi: "मक्का" },
  { id: "Pulses", en: "Pulses", hi: "दालें" },
];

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

function resolveCropImage(listing: CropListingDTO): string | null {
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

const STATE_FILTERS = ["All", ...ALL_INDIAN_STATES];

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN").format(Math.round(value));
}

function buildWhatsAppUrl(listing: CropListingDTO) {
  const digits = listing.farmerPhone.replace(/\D/g, "");
  const message = `Namaste, I saw your listing for ${listing.quantityQuintal} Qtl of ${listing.cropName} on KisanMart at ₹${formatINR(listing.expectedPrice)}/Qtl (${listing.village}, ${listing.district}). I would like to discuss purchasing it.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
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
      <span className="rounded-full bg-[#FDF6EC] px-2.5 py-0.5 text-[10px] font-bold text-[#9A6623]">
        {labels.negotiation}
      </span>
    );
  }
  if (status === "SOLD") {
    return (
      <span className="rounded-full bg-[#FDF3F1] px-2.5 py-0.5 text-[10px] font-bold text-[#B85343]">
        {labels.sold}
      </span>
    );
  }
  return (
    <span className="rounded-full bg-[#EAF1EC] px-2.5 py-0.5 text-[10px] font-bold text-[#2D5A3A]">
      {labels.available}
    </span>
  );
}

export default function CropListingFeed({
  listings,
  loading,
  selectedCrops,
  selectedDistrict,
  selectedState,
  minQty,
  maxQty,
  hasPhotosOnly,
  searchQuery,
  sortBy,
  manageMode,
  onToggleCrop,
  onDistrictFilterChange,
  onStateFilterChange,
  onMinQtyChange,
  onMaxQtyChange,
  onHasPhotosChange,
  onSearchChange,
  onSortChange,
  onToggleManageMode,
  onUpdateListing,
  onDeleteListing,
  onOpenCreateModal,
}: CropListingFeedProps) {
  const { t, lang } = useLanguage();
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [lightboxListing, setLightboxListing] =
    useState<CropListingDTO | null>(null);

  return (
    <section
      id="marketplace"
      className="relative z-10 mx-auto w-full max-w-[1536px] px-6 py-16 lg:px-12 lg:py-24"
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0EBE1] px-3.5 py-1 text-xs font-semibold text-[#4A574C]">
            {t.marketplace.badge}
          </span>
          <h2 className="font-editorial mt-3 text-3xl font-bold tracking-tight text-[#1C271E] sm:text-4xl">
            {t.marketplace.titleStart}{" "}
            <span className="text-[#4D7055]">
              {t.marketplace.titleHighlight}
            </span>
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#5C665D] sm:text-base">
            {t.marketplace.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleManageMode}
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold transition-all duration-500 active:scale-[0.97] sm:text-sm ${
              manageMode
                ? "border-[#C08436] bg-[#FDF6EC] text-[#9A6623]"
                : "border-[#E8E2D5] bg-white text-[#1C271E] hover:bg-[#F5F1E8]"
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            {manageMode
              ? t.marketplace.exitManage
              : t.marketplace.manageListings}
          </button>

          <button
            type="button"
            onClick={onOpenCreateModal}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#4D7055] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-500 hover:bg-[#3E5C46] active:scale-[0.97]"
          >
            <Plus className="h-4 w-4" />
            {t.marketplace.sellCrop}
          </button>
        </div>
      </div>

      {/* Warm Filter Strip */}
      <div className="mt-8 flex flex-col gap-3.5 rounded-2xl border border-[#E8E2D5] bg-white p-4 shadow-[0_4px_20px_-2px_rgba(45,55,45,0.04)]">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          {/* Search Input */}
          <div className="relative lg:col-span-4">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7D887E]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.marketplace.searchPlaceholder}
              className="w-full rounded-xl border border-[#E8E2D5] bg-white py-2.5 pr-3.5 pl-10 text-xs text-[#1C271E] placeholder-[#7D887E] outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30 sm:text-sm"
            />
          </div>

          {/* Min/Max Qty */}
          <div className="flex items-center gap-2 lg:col-span-3">
            <input
              type="number"
              min={0}
              value={minQty}
              onChange={(e) => onMinQtyChange(e.target.value)}
              placeholder={lang === "hi" ? "न्यूनतम Qtl" : "Min Qtl"}
              className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3 py-2 text-xs text-[#1C271E] tabular-nums placeholder-[#7D887E] outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
            />
            <span className="text-xs text-[#7D887E]">–</span>
            <input
              type="number"
              min={0}
              value={maxQty}
              onChange={(e) => onMaxQtyChange(e.target.value)}
              placeholder={lang === "hi" ? "अधिकतम Qtl" : "Max Qtl"}
              className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3 py-2 text-xs text-[#1C271E] tabular-nums placeholder-[#7D887E] outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
            />
          </div>

          {/* State, District, Sort, Photos */}
          <div className="flex flex-wrap items-center gap-2 lg:col-span-5 lg:justify-end">
            <select
              aria-label="State filter"
              value={selectedState}
              onChange={(e) => {
                onStateFilterChange(e.target.value);
                onDistrictFilterChange("All");
              }}
              className="max-w-[160px] rounded-xl border border-[#E8E2D5] bg-[#F5F1E8] px-3 py-2 text-xs font-medium text-[#1C271E] outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
            >
              {STATE_FILTERS.map((s) => (
                <option key={s} value={s}>
                  {s === "All"
                    ? lang === "hi"
                      ? "सभी राज्य"
                      : "All States"
                    : s}
                </option>
              ))}
            </select>

            <select
              id="feed-district-filter"
              aria-label="District filter"
              value={selectedDistrict}
              onChange={(e) => onDistrictFilterChange(e.target.value)}
              className="max-w-[160px] rounded-xl border border-[#E8E2D5] bg-[#F5F1E8] px-3 py-2 text-xs font-medium text-[#1C271E] outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
            >
              {["All", ...getDistrictsByState(selectedState)].map((d) => (
                <option key={d} value={d}>
                  {d === "All" ? t.marketplace.allDistricts : d}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1.5 rounded-xl border border-[#E8E2D5] bg-[#F5F1E8] px-2.5 py-1.5">
              <ArrowUpDown className="h-3.5 w-3.5 text-[#4D7055]" />
              <select
                aria-label={t.marketplace.sortLabel}
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="bg-transparent text-xs font-medium text-[#1C271E] outline-none"
              >
                <option value="newest">{t.marketplace.sortNewest}</option>
                <option value="price_asc">{t.marketplace.sortPriceAsc}</option>
                <option value="qty_desc">{t.marketplace.sortQtyDesc}</option>
              </select>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3 py-2 text-xs font-medium text-[#5C665D] hover:border-[#4D7055]">
              <input
                type="checkbox"
                checked={hasPhotosOnly}
                onChange={(e) => onHasPhotosChange(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#4D7055]"
              />
              <Camera className="h-3.5 w-3.5 text-[#4D7055]" />
              <span>{lang === "hi" ? "फोटो" : "Photos"}</span>
            </label>
          </div>
        </div>

        {/* Commodity Filter Chips */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[#ECE7DC] pt-3">
          {COMMODITY_CHIPS.map((chip) => {
            const active =
              chip.id === "All"
                ? selectedCrops.length === 0
                : selectedCrops.includes(chip.id);
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => onToggleCrop(chip.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-500 ${
                  active
                    ? "bg-[#4D7055] text-white shadow-sm"
                    : "border border-[#E8E2D5] bg-[#F5F1E8] text-[#5C665D] hover:text-[#1C271E]"
                }`}
              >
                {lang === "hi" ? chip.hi : chip.en}
              </button>
            );
          })}
        </div>
      </div>

      {/* Card Grid */}
      {loading ? (
        <div className="mt-10 flex items-center justify-center gap-2 py-16 text-sm text-[#4D7055]">
          <Loader2 className="h-5 w-5 animate-spin" />
          {t.marketplace.loading}
        </div>
      ) : listings.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-[#E8E2D5] bg-white p-10 text-center">
          <p className="text-base font-semibold text-[#1C271E]">
            {t.marketplace.emptyTitle}
          </p>
          <p className="mt-1 text-sm text-[#5C665D]">
            {t.marketplace.emptySubtitle}
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {listings.map((listing, idx) => {
            const draftPrice =
              priceDrafts[listing.id] ?? String(listing.expectedPrice);
            const imageSrc = resolveCropImage(listing);
            const showImage = Boolean(imageSrc) && !failedImages[listing.id];
            const isHi = lang === "hi";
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

            return (
              <motion.div
                key={listing.id}
                initial={{ opacity: 0, y: 18, scale: 0.99 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.65,
                  delay: Math.min(idx * 0.08, 0.32),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="animate-landing tactile-card group flex flex-col justify-between overflow-hidden rounded-2xl"
              >
                {/* Top: 16:9 Crop Photo Container */}
                <button
                  type="button"
                  onClick={() => setLightboxListing(listing)}
                  className="relative aspect-video w-full shrink-0 overflow-hidden rounded-t-2xl border-b border-[#ECE7DC] bg-[#F2EDE2] text-left"
                >
                  {showImage && imageSrc ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imageSrc}
                      alt={`${listing.cropName} by ${listing.farmerName}`}
                      loading="lazy"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [listing.id]: true,
                        }))
                      }
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1.5">
                      <GrainFallbackSvg />
                      <span className="text-[11px] font-semibold tracking-wider text-[#5C665D] uppercase">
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
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4D7055]">
                          <Truck className="h-3 w-3" />
                          {t.marketplace.farmPickup}
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-lg font-bold leading-snug text-[#1C271E]">
                        {listing.variety ||
                          (isHi
                            ? `${listing.cropName} उपज`
                            : `${listing.cropName} Harvest`)}
                      </h3>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-[#5C665D]">
                        <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#4D7055]" />
                        <span className="font-semibold text-[#1C271E]">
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
                      <span className="rounded-lg border border-[#E8E2D5] bg-[#FBF9F4] px-2.5 py-1 text-[10px] font-semibold text-[#5C665D]">
                        {moistureLabel}
                      </span>
                      <span className="rounded-lg border border-[#4D7055]/25 bg-[#EAF1EC] px-2.5 py-1 text-[10px] font-bold text-[#2D5A3A] tabular-nums">
                        {listing.quantityQuintal}{" "}
                        {isHi ? "क्विंटल लॉट" : "Qtl Lot"}
                      </span>
                    </div>

                    {/* Price Box */}
                    <div className="flex items-center justify-between rounded-xl bg-[#F7F4EC] p-3">
                      <div>
                        <p className="text-[10px] font-medium tracking-wider text-[#7D887E] uppercase">
                          {t.marketplace.expectedPrice}
                        </p>
                        <p className="mt-0.5 text-base font-bold text-[#1C271E] tabular-nums">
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
                        <p className="mt-0.5 text-base font-bold text-[#2D5A3A] tabular-nums">
                          ₹{formatINR(totalLotValue)}
                        </p>
                      </div>
                    </div>

                    {/* Manage Mode Inline Controls */}
                    {manageMode && (
                      <div className="flex flex-col gap-2 rounded-xl border border-[#C08436]/35 bg-[#FDF6EC] p-3">
                        <div className="flex items-center justify-between gap-2">
                          <select
                            aria-label="Listing status"
                            value={listing.status}
                            onChange={(e) =>
                              onUpdateListing(listing.id, {
                                status: e.target.value as ListingStatusType,
                              })
                            }
                            className="flex-1 rounded-lg border border-[#E8E2D5] bg-white px-2 py-1 text-xs font-semibold text-[#1C271E] outline-none"
                          >
                            <option value="AVAILABLE">
                              {t.marketplace.statusAvailable}
                            </option>
                            <option value="UNDER_NEGOTIATION">
                              {t.marketplace.statusNegotiation}
                            </option>
                            <option value="SOLD">
                              {t.marketplace.statusSold}
                            </option>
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
                              setPriceDrafts((prev) => ({
                                ...prev,
                                [listing.id]: e.target.value,
                              }))
                            }
                            className="w-full rounded-lg border border-[#E8E2D5] bg-white px-2.5 py-1 text-xs text-[#1C271E] tabular-nums outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const parsed = Number(draftPrice);
                              if (Number.isFinite(parsed) && parsed > 0) {
                                onUpdateListing(listing.id, {
                                  expectedPrice: parsed,
                                });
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

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-2.5 border-t border-[#ECE7DC] pt-3">
                    <a
                      href={`tel:${listing.farmerPhone}`}
                      onClick={() => toast.info(t.toasts.calling)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#4D7055] px-3 py-2.5 text-xs font-semibold text-white transition-all duration-500 hover:bg-[#3E5C46] active:scale-[0.97]"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      {t.marketplace.callFarmer}
                    </a>
                    <a
                      href={buildWhatsAppUrl(listing)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => toast.success(t.toasts.whatsapp)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DCD6C8] bg-white px-3 py-2.5 text-xs font-semibold text-[#1C271E] transition-all duration-500 hover:bg-[#F5F1E8] active:scale-[0.97]"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[#4D7055]" />
                      {t.marketplace.whatsapp}
                    </a>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxListing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxListing(null)}
              className="fixed inset-0 bg-[#1C271E]/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative z-10 w-full max-w-xl overflow-hidden rounded-3xl border border-[#E8E2D5] bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#ECE7DC] px-5 py-4">
                <div>
                  <h3 className="font-editorial text-base font-bold text-[#1C271E]">
                    {lightboxListing.cropName} —{" "}
                    {lightboxListing.variety || "Harvest Quality"}
                  </h3>
                  <p className="text-xs text-[#5C665D]">
                    {lightboxListing.farmerName} • {lightboxListing.village},{" "}
                    {lightboxListing.district}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxListing(null)}
                  className="rounded-xl border border-[#E8E2D5] bg-[#F5F1E8] p-2 text-[#5C665D] hover:text-[#1C271E]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="bg-[#F3EFE6]">
                {(() => {
                  const lbSrc = resolveCropImage(lightboxListing);
                  const showLb = Boolean(lbSrc) && !failedImages[lightboxListing.id];
                  if (showLb && lbSrc) {
                    return (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={lbSrc}
                        alt={`${lightboxListing.cropName} grain quality`}
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [lightboxListing.id]: true,
                          }))
                        }
                        className="max-h-[420px] w-full object-cover"
                      />
                    );
                  }
                  return (
                    <div className="flex h-64 flex-col items-center justify-center gap-2 text-[#4D7055]">
                      <Wheat className="h-12 w-12" />
                      <p className="text-sm font-semibold text-[#1C271E]">
                        {lightboxListing.quality.replace("_", " ")} •{" "}
                        {lightboxListing.quantityQuintal} Qtl
                      </p>
                      <p className="text-xs text-[#5C665D]">
                        {lang === "hi"
                          ? "किसान द्वारा अभी तक कोई फोटो अपलोड नहीं की गई है।"
                          : "No custom photo uploaded by farmer yet."}
                      </p>
                    </div>
                  );
                })()}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
