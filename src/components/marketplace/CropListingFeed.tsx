"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Phone,
  MessageCircle,
  MapPin,
  Wheat,
  IndianRupee,
  PackageCheck,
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
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/context/LanguageContext";
import { SUPPORTED_DISTRICTS } from "@/lib/mandi-data";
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
  { id: "All", label: "All / सभी" },
  { id: "Wheat", label: "Wheat / गेहूं" },
  { id: "Paddy", label: "Paddy / धान" },
  { id: "Mustard", label: "Mustard / सरसों" },
  { id: "Maize", label: "Maize / मक्का" },
  { id: "Pulses", label: "Pulses / दाल" },
];

const DISTRICT_FILTERS = ["All", ...SUPPORTED_DISTRICTS];
const STATE_FILTERS = [
  "All",
  "Uttar Pradesh",
  "Bihar",
  "Madhya Pradesh",
];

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
      <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-300">
        {labels.negotiation}
      </span>
    );
  }
  if (status === "SOLD") {
    return (
      <span className="rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-rose-300">
        {labels.sold}
      </span>
    );
  }
  return (
    <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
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
  const [lightboxListing, setLightboxListing] =
    useState<CropListingDTO | null>(null);

  return (
    <section
      id="marketplace"
      className="relative z-10 mx-auto w-full max-w-7xl 2xl:max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-emerald-300">
            {t.marketplace.badge}
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {t.marketplace.titleStart}{" "}
            <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
              {t.marketplace.titleHighlight}
            </span>
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-400 sm:text-base">
            {t.marketplace.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleManageMode}
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-xs font-semibold transition-all sm:text-sm ${
              manageMode
                ? "border-amber-400/50 bg-amber-500/20 text-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.2)]"
                : "border-slate-700 bg-slate-900/80 text-slate-200 hover:border-emerald-500/40 hover:text-emerald-300"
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
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(16,185,129,0.4)] transition-all hover:scale-[1.02] hover:shadow-[0_0_32px_rgba(20,184,166,0.6)]"
          >
            <Plus className="h-4 w-4" />
            {t.marketplace.sellCrop}
          </button>
        </div>
      </div>

      {/* Sticky Buyer Discovery Mode Filter Bar */}
      <div className="sticky top-20 z-30 mt-8 flex flex-col gap-3.5 rounded-2xl border border-emerald-500/25 bg-slate-950/90 p-4 shadow-[0_12px_36px_rgba(0,0,0,0.75)] backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            <Sparkles className="h-3.5 w-3.5" />
            {lang === "hi"
              ? "खरीदार खोज मोड (Buyer Discovery)"
              : "Buyer Discovery Mode"}
          </span>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-emerald-500/40">
            <input
              type="checkbox"
              checked={hasPhotosOnly}
              onChange={(e) => onHasPhotosChange(e.target.checked)}
              className="h-3.5 w-3.5 accent-emerald-500"
            />
            <Camera className="h-3.5 w-3.5 text-emerald-400" />
            {lang === "hi" ? "केवल फोटो वाली लिस्टिंग" : "Has Photos Only"}
          </label>
        </div>

        {/* Search + State + District + Sort */}
        <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-12">
          <div className="relative lg:col-span-4">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.marketplace.searchPlaceholder}
              className="w-full rounded-xl border border-slate-800 bg-slate-900/90 py-2 pr-3.5 pl-10 text-xs text-white placeholder-slate-500 outline-none transition-colors focus:border-emerald-400"
            />
          </div>

          <div className="flex items-center gap-2 lg:col-span-3">
            <input
              type="number"
              min={0}
              value={minQty}
              onChange={(e) => onMinQtyChange(e.target.value)}
              placeholder={lang === "hi" ? "न्यूनतम Qtl" : "Min Qtl"}
              className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 font-mono text-xs text-white placeholder-slate-500 outline-none focus:border-emerald-400"
            />
            <span className="text-xs text-slate-500">–</span>
            <input
              type="number"
              min={0}
              value={maxQty}
              onChange={(e) => onMaxQtyChange(e.target.value)}
              placeholder={lang === "hi" ? "अधिकतम Qtl" : "Max Qtl"}
              className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 font-mono text-xs text-white placeholder-slate-500 outline-none focus:border-emerald-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:col-span-5 lg:justify-end">
            <select
              aria-label="State filter"
              value={selectedState}
              onChange={(e) => onStateFilterChange(e.target.value)}
              className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-medium text-white outline-none focus:border-emerald-400"
            >
              {STATE_FILTERS.map((s) => (
                <option key={s} value={s}>
                  {s === "All" ? "All States" : s}
                </option>
              ))}
            </select>

            <select
              id="feed-district-filter"
              aria-label="District filter"
              value={selectedDistrict}
              onChange={(e) => onDistrictFilterChange(e.target.value)}
              className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-medium text-white outline-none focus:border-emerald-400"
            >
              {DISTRICT_FILTERS.map((d) => (
                <option key={d} value={d}>
                  {d === "All" ? t.marketplace.allDistricts : d}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1.5">
              <ArrowUpDown className="h-3.5 w-3.5 text-emerald-400" />
              <select
                aria-label={t.marketplace.sortLabel}
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-medium text-white outline-none focus:border-emerald-400"
              >
                <option value="newest">{t.marketplace.sortNewest}</option>
                <option value="price_asc">{t.marketplace.sortPriceAsc}</option>
                <option value="qty_desc">{t.marketplace.sortQtyDesc}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Multi-Select Commodity Chips */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-800/70 pt-2.5">
          <span className="mr-1 text-xs font-medium text-slate-400">
            {t.marketplace.cropFilter}
          </span>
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
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? "border border-emerald-400/50 bg-emerald-500/20 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.2)]"
                    : "border border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Listings Grid */}
      {loading ? (
        <div className="mt-10 flex items-center justify-center gap-2 py-16 text-sm text-emerald-300">
          <Loader2 className="h-5 w-5 animate-spin" />
          {t.marketplace.loading}
        </div>
      ) : listings.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-slate-800 bg-slate-950/60 p-10 text-center">
          <p className="text-base font-semibold text-white">
            {t.marketplace.emptyTitle}
          </p>
          <p className="mt-1 text-sm text-slate-400">
            {t.marketplace.emptySubtitle}
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {listings.map((listing, idx) => {
            const draftPrice =
              priceDrafts[listing.id] ?? String(listing.expectedPrice);

            return (
              <motion.div
                key={listing.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.4,
                  delay: Math.min(idx * 0.05, 0.2),
                }}
                className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-800/90 bg-slate-950/75 backdrop-blur-xl transition-all duration-300 hover:border-emerald-500/40 hover:shadow-[0_0_32px_rgba(16,185,129,0.12)]"
              >
                <div>
                  {/* Crop Photo Banner */}
                  <button
                    type="button"
                    onClick={() => setLightboxListing(listing)}
                    className="relative block h-40 w-full overflow-hidden border-b border-slate-800/80 bg-gradient-to-br from-emerald-950/70 via-slate-900 to-teal-950/50 text-left"
                  >
                    {listing.imageUrl ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={listing.imageUrl}
                          alt={`${listing.cropName} by ${listing.farmerName}`}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                      </>
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-emerald-400/70">
                        <Wheat className="h-9 w-9" />
                        <span className="text-[11px] font-semibold uppercase tracking-widest text-emerald-300/80">
                          {listing.cropName} • {listing.quality.replace("_", " ")}
                        </span>
                      </div>
                    )}

                    <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-950/80 px-2 py-1 text-[10px] font-semibold text-slate-200 backdrop-blur-md">
                      <ZoomIn className="h-3 w-3 text-emerald-400" />
                      Inspect
                    </span>
                  </button>

                  <div className="p-5 pb-0">
                    {/* Top Badges */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                        <Wheat className="h-3.5 w-3.5" />
                        {listing.cropName}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <StatusBadge
                          status={listing.status}
                          labels={{
                            available: t.marketplace.statusAvailable,
                            negotiation: t.marketplace.statusNegotiation,
                            sold: t.marketplace.statusSold,
                          }}
                        />
                        <span className="rounded-full border border-teal-500/30 bg-teal-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-teal-300">
                          {listing.quality.replace("_", " ")}
                        </span>
                      </div>
                    </div>

                    {/* Variety & Farmer */}
                    <div className="mt-4">
                      <h3 className="text-lg font-bold text-white">
                        {listing.variety || `${listing.cropName} Harvest`}
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        {t.marketplace.listedBy}{" "}
                        <span className="font-semibold text-slate-200">
                          {listing.farmerName}
                        </span>
                      </p>
                    </div>

                    {/* Price & Quantity Box */}
                    <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-3">
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                          {t.marketplace.expectedPrice}
                        </p>
                        <p className="mt-0.5 flex items-center font-mono text-base font-bold text-emerald-400">
                          <IndianRupee className="h-3.5 w-3.5" />
                          {formatINR(listing.expectedPrice)}
                          <span className="ml-0.5 text-[11px] font-normal text-slate-400">
                            /Qtl
                          </span>
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                          {t.marketplace.availableQty}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 font-mono text-base font-bold text-white">
                          <PackageCheck className="h-3.5 w-3.5 text-teal-400" />
                          {listing.quantityQuintal} Qtl
                        </p>
                      </div>
                    </div>

                    {/* Location & Pickup */}
                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                        {listing.village}, {listing.district}
                      </span>
                      {listing.pickupAvailable && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-300">
                          <Truck className="h-3.5 w-3.5" />
                          {t.marketplace.farmPickup}
                        </span>
                      )}
                    </div>

                    {/* Manage Mode Inline Controls */}
                    {manageMode && (
                      <div className="mt-4 flex flex-col gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-950/20 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <select
                            aria-label="Listing status"
                            value={listing.status}
                            onChange={(e) =>
                              onUpdateListing(listing.id, {
                                status: e.target.value as ListingStatusType,
                              })
                            }
                            className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-white outline-none focus:border-emerald-400"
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
                            className="inline-flex items-center gap-1 rounded-xl border border-rose-500/40 bg-rose-500/15 px-2.5 py-1.5 text-xs font-semibold text-rose-300 transition-colors hover:bg-rose-500 hover:text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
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
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-white outline-none focus:border-emerald-400"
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
                            className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-emerald-500/20 border border-emerald-500/40 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950"
                          >
                            <Check className="h-3.5 w-3.5" />
                            {t.marketplace.savePrice}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="p-5 pt-4">
                  <div className="grid grid-cols-2 gap-2.5 border-t border-slate-800/80 pt-4">
                    <a
                      href={`tel:${listing.farmerPhone}`}
                      onClick={() => toast.info(t.toasts.calling)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-emerald-500/40 hover:text-emerald-300"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      {t.marketplace.callFarmer}
                    </a>
                    <a
                      href={buildWhatsAppUrl(listing)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => toast.success(t.toasts.whatsapp)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 px-3 py-2.5 text-xs font-semibold text-emerald-300 transition-all hover:bg-emerald-500 hover:text-slate-950"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      {t.marketplace.whatsapp}
                    </a>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Image Quality Inspection Lightbox Modal */}
      <AnimatePresence>
        {lightboxListing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxListing(null)}
              className="fixed inset-0 bg-slate-950/85 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="relative z-10 w-full max-w-xl overflow-hidden rounded-3xl border border-emerald-500/30 bg-slate-950 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {lightboxListing.cropName} —{" "}
                    {lightboxListing.variety || "Harvest Quality"}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {lightboxListing.farmerName} • {lightboxListing.village},{" "}
                    {lightboxListing.district}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxListing(null)}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-2 text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="bg-slate-900/70">
                {lightboxListing.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={lightboxListing.imageUrl}
                    alt={`${lightboxListing.cropName} grain quality`}
                    className="max-h-[420px] w-full object-contain"
                  />
                ) : (
                  <div className="flex h-64 flex-col items-center justify-center gap-2 text-emerald-400/80">
                    <Wheat className="h-12 w-12" />
                    <p className="text-sm font-semibold text-white">
                      {lightboxListing.quality.replace("_", " ")} •{" "}
                      {lightboxListing.quantityQuintal} Qtl
                    </p>
                    <p className="text-xs text-slate-400">
                      No custom photo uploaded by farmer yet.
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
