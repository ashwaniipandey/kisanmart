"use client";

import { useState } from "react";
import { motion } from "framer-motion";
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
  selectedCrop: string;
  selectedDistrict: string;
  searchQuery: string;
  sortBy: SortOption;
  manageMode: boolean;
  onCropFilterChange: (crop: string) => void;
  onDistrictFilterChange: (district: string) => void;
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

const CROP_FILTERS = ["All", "Wheat", "Paddy", "Mustard", "Pulses"];
const DISTRICT_FILTERS = ["All", ...SUPPORTED_DISTRICTS];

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
  selectedCrop,
  selectedDistrict,
  searchQuery,
  sortBy,
  manageMode,
  onCropFilterChange,
  onDistrictFilterChange,
  onSearchChange,
  onSortChange,
  onToggleManageMode,
  onUpdateListing,
  onDeleteListing,
  onOpenCreateModal,
}: CropListingFeedProps) {
  const { t } = useLanguage();
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  return (
    <section
      id="marketplace"
      className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24"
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

      {/* Sticky Search & Multi-Filter Bar */}
      <div className="sticky top-20 z-30 mt-8 flex flex-col gap-3 rounded-2xl border border-emerald-500/20 bg-slate-950/85 p-3.5 shadow-[0_12px_36px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.marketplace.searchPlaceholder}
              className="w-full rounded-xl border border-slate-800 bg-slate-900/90 py-2 pr-3.5 pl-10 text-xs text-white placeholder-slate-500 outline-none transition-colors focus:border-emerald-400 sm:text-sm"
            />
          </div>

          {/* District & Sort */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              <label
                htmlFor="feed-district-filter"
                className="text-xs font-medium text-slate-400"
              >
                {t.marketplace.districtFilter}
              </label>
              <select
                id="feed-district-filter"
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
            </div>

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

        {/* Crop Filter Chips */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-800/70 pt-2.5">
          <span className="mr-1 text-xs font-medium text-slate-400">
            {t.marketplace.cropFilter}
          </span>
          {CROP_FILTERS.map((crop) => (
            <button
              key={crop}
              type="button"
              onClick={() => onCropFilterChange(crop)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                selectedCrop === crop
                  ? "border border-emerald-400/50 bg-emerald-500/20 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.2)]"
                  : "border border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200"
              }`}
            >
              {crop === "All" ? t.marketplace.allCrops : crop}
            </button>
          ))}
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
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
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
                className="group flex flex-col justify-between rounded-3xl border border-slate-800/90 bg-slate-950/75 p-5 backdrop-blur-xl transition-all duration-300 hover:border-emerald-500/40 hover:shadow-[0_0_32px_rgba(16,185,129,0.12)]"
              >
                <div>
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
                          <option value="SOLD">{t.marketplace.statusSold}</option>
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

                {/* Action Buttons */}
                <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-slate-800/80 pt-4">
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
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}
