"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Wheat,
  Plus,
  Loader2,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  X,
  Camera,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  ALL_INDIAN_STATES,
  getDistrictsByState,
} from "@/lib/india-geo-data";
import CropListingCard, {
  resolveCropImage,
} from "@/components/CropListingCard";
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

const STATE_FILTERS = ["All", ...ALL_INDIAN_STATES];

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
          {listings.map((listing, idx) => (
            <CropListingCard
              key={listing.id}
              listing={listing}
              index={idx}
              imageFailed={Boolean(failedImages[listing.id])}
              onImageError={(id) =>
                setFailedImages((prev) => ({ ...prev, [id]: true }))
              }
              onInspect={setLightboxListing}
              manageMode={manageMode}
              draftPrice={priceDrafts[listing.id] ?? String(listing.expectedPrice)}
              onDraftPriceChange={(id, value) =>
                setPriceDrafts((prev) => ({ ...prev, [id]: value }))
              }
              onUpdateListing={onUpdateListing}
              onDeleteListing={onDeleteListing}
            />
          ))}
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
