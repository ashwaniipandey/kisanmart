"use client";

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
} from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/context/LanguageContext";
import type { CropListingDTO } from "@/lib/marketplace-data";

interface CropListingFeedProps {
  listings: CropListingDTO[];
  loading: boolean;
  selectedCrop: string;
  selectedDistrict: string;
  onCropFilterChange: (crop: string) => void;
  onDistrictFilterChange: (district: string) => void;
  onOpenCreateModal: () => void;
}

const CROP_FILTERS = ["All", "Wheat", "Paddy", "Mustard"];
const DISTRICT_FILTERS = [
  "All",
  "Varanasi",
  "Chandauli",
  "Mirzapur",
  "Ghazipur",
];

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN").format(Math.round(value));
}

function buildWhatsAppUrl(listing: CropListingDTO) {
  const digits = listing.farmerPhone.replace(/\D/g, "");
  const message = `Namaste, I saw your listing for ${listing.quantityQuintal} Qtl of ${listing.cropName} on KisanMart at ₹${formatINR(listing.expectedPrice)}/Qtl (${listing.village}, ${listing.district}). I would like to discuss purchasing it.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export default function CropListingFeed({
  listings,
  loading,
  selectedCrop,
  selectedDistrict,
  onCropFilterChange,
  onDistrictFilterChange,
  onOpenCreateModal,
}: CropListingFeedProps) {
  const { t } = useLanguage();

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

        <button
          type="button"
          onClick={onOpenCreateModal}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(16,185,129,0.4)] transition-all hover:scale-[1.02] hover:shadow-[0_0_32px_rgba(20,184,166,0.6)]"
        >
          <Plus className="h-4 w-4" />
          {t.marketplace.sellCrop}
        </button>
      </div>

      {/* Filters */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800/80 bg-slate-950/60 p-3.5 backdrop-blur-xl">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-400 mr-1">
            {t.marketplace.cropFilter}
          </span>
          {CROP_FILTERS.map((crop) => (
            <button
              key={crop}
              type="button"
              onClick={() => onCropFilterChange(crop)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                selectedCrop === crop
                  ? "border border-emerald-400/50 bg-emerald-500/20 text-emerald-300"
                  : "border border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200"
              }`}
            >
              {crop === "All" ? t.marketplace.allCrops : crop}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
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
            className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-white outline-none focus:border-emerald-400"
          >
            {DISTRICT_FILTERS.map((d) => (
              <option key={d} value={d}>
                {d === "All" ? t.marketplace.allDistricts : d}
              </option>
            ))}
          </select>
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
          {listings.map((listing, idx) => (
            <motion.div
              key={listing.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.25) }}
              className="group flex flex-col justify-between rounded-3xl border border-slate-800/90 bg-slate-950/75 p-5 backdrop-blur-xl transition-all duration-300 hover:border-emerald-500/40 hover:shadow-[0_0_32px_rgba(16,185,129,0.12)]"
            >
              <div>
                {/* Top Badges */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                    <Wheat className="h-3.5 w-3.5" />
                    {listing.cropName}
                  </span>
                  <span className="rounded-full border border-teal-500/30 bg-teal-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-teal-300">
                    {listing.quality.replace("_", " ")}
                  </span>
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
          ))}
        </div>
      )}
    </section>
  );
}
