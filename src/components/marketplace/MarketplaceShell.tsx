"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useLanguage } from "@/context/LanguageContext";
import TopographicBackground from "@/components/layout/TopographicBackground";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import NetProfitCalculator from "@/components/calculator/NetProfitCalculator";
import MandiLocatorSection from "@/components/map/MandiLocatorSection";
import AIForecastCard from "@/components/dashboard/AIForecastCard";
import HowItWorksSection from "@/components/HowItWorksSection";
import CropListingFeed, {
  type SortOption,
} from "@/components/marketplace/CropListingFeed";
import ProcurementRatesFeed from "@/components/marketplace/ProcurementRatesFeed";
import VerifiedBuyersSection from "@/components/marketplace/VerifiedBuyersSection";
import RoleShowcaseSection from "@/components/RoleShowcaseSection";
import TacticalCTABanner from "@/components/TacticalCTABanner";
import CreateListingModal from "@/components/marketplace/CreateListingModal";
import Footer from "@/components/Footer";
import type { SupportedDistrict } from "@/lib/mandi-data";
import type {
  BuyerDirectoryDTO,
  CropListingDTO,
  ListingStatusType,
} from "@/lib/marketplace-data";

export default function MarketplaceShell() {
  const { t } = useLanguage();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeMarketTab, setActiveMarketTab] = useState<
    "farmer_listings" | "dealer_rates"
  >("farmer_listings");
  const [calculatorDistrict, setCalculatorDistrict] =
    useState<SupportedDistrict>("Varanasi");
  const [userCoords, setUserCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [focusedMandiName, setFocusedMandiName] = useState<string | null>(null);
  const [focusNonce, setFocusNonce] = useState(0);

  const handleSelectMandi = useCallback((mandiName: string) => {
    setFocusedMandiName(mandiName);
    setFocusNonce((n) => n + 1);
    const locatorEl = document.getElementById("locator");
    if (locatorEl) {
      locatorEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const [listings, setListings] = useState<CropListingDTO[]>([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [selectedCrops, setSelectedCrops] = useState<string[]>([]);
  const [districtFilter, setDistrictFilter] = useState("All");
  const [stateFilter, setStateFilter] = useState("All");
  const [minQty, setMinQty] = useState("");
  const [maxQty, setMaxQty] = useState("");
  const [hasPhotosOnly, setHasPhotosOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [manageMode, setManageMode] = useState(false);

  const [buyers, setBuyers] = useState<BuyerDirectoryDTO[]>([]);
  const [buyersLoading, setBuyersLoading] = useState(true);

  const handleToggleCrop = (crop: string) => {
    if (crop === "All") {
      setSelectedCrops([]);
      return;
    }
    setSelectedCrops((prev) =>
      prev.includes(crop) ? prev.filter((c) => c !== crop) : [...prev, crop]
    );
  };

  const fetchListings = useCallback(
    async (opts: {
      crops: string[];
      district: string;
      state: string;
      minQ: string;
      maxQ: string;
      photosOnly: boolean;
      search: string;
      sort: SortOption;
    }) => {
      setListingsLoading(true);
      try {
        const params = new URLSearchParams();
        if (opts.crops.length > 0) params.set("crops", opts.crops.join(","));
        if (opts.district !== "All") params.set("district", opts.district);
        if (opts.state !== "All") params.set("state", opts.state);
        if (opts.minQ.trim()) params.set("minQty", opts.minQ.trim());
        if (opts.maxQ.trim()) params.set("maxQty", opts.maxQ.trim());
        if (opts.photosOnly) params.set("hasPhotos", "true");
        if (opts.search.trim()) params.set("search", opts.search.trim());
        params.set("sort", opts.sort);

        const res = await fetch(`/api/listings?${params.toString()}`);
        if (res.ok) {
          const json = await res.json();
          setListings(json.listings ?? []);
        }
      } finally {
        setListingsLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchListings({
        crops: selectedCrops,
        district: districtFilter,
        state: stateFilter,
        minQ: minQty,
        maxQ: maxQty,
        photosOnly: hasPhotosOnly,
        search: searchQuery,
        sort: sortBy,
      });
    }, 180);
    return () => clearTimeout(timer);
  }, [
    selectedCrops,
    districtFilter,
    stateFilter,
    minQty,
    maxQty,
    hasPhotosOnly,
    searchQuery,
    sortBy,
    fetchListings,
  ]);

  useEffect(() => {
    const loadBuyers = async () => {
      setBuyersLoading(true);
      try {
        const res = await fetch("/api/buyers");
        if (res.ok) {
          const json = await res.json();
          setBuyers(json.buyers ?? []);
        }
      } finally {
        setBuyersLoading(false);
      }
    };
    loadBuyers();
  }, []);

  const handleListingCreated = (newListing: CropListingDTO) => {
    setListings((prev) => [newListing, ...prev]);
  };

  const handleUpdateListing = async (
    id: string,
    updates: { status?: ListingStatusType; expectedPrice?: number }
  ) => {
    const previous = listings;
    setListings((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );

    try {
      const res = await fetch("/api/listings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...updates }),
      });

      if (!res.ok) {
        throw new Error("Failed to update listing");
      }

      const json = await res.json();
      setListings((prev) =>
        prev.map((item) => (item.id === id ? json.listing : item))
      );
      toast.success("Listing updated successfully.");
    } catch {
      setListings(previous);
      toast.error("Could not update listing. Reverted changes.");
    }
  };

  const handleDeleteListing = async (id: string) => {
    const previous = listings;
    setListings((prev) => prev.filter((item) => item.id !== id));

    try {
      const res = await fetch(`/api/listings?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Failed to delete listing");
      }

      toast.success("Listing removed from marketplace.");
    } catch {
      setListings(previous);
      toast.error("Could not remove listing. Restored item.");
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#FBF9F4] text-[#1C271E]">
      <TopographicBackground />
      <Navbar onSellCropClick={() => setIsModalOpen(true)} />
      <main className="w-full">
        <HeroSection
          onSellCropClick={() => setIsModalOpen(true)}
          selectedDistrict={calculatorDistrict}
          onDistrictChange={(d) => {
            setUserCoords(null);
            setCalculatorDistrict(d);
          }}
          userCoords={userCoords}
          onSelectMandi={handleSelectMandi}
        />
        <NetProfitCalculator />
        <MandiLocatorSection
          onDistrictDetected={setCalculatorDistrict}
          onCoordsDetected={setUserCoords}
          focusedMandiName={focusedMandiName}
          focusNonce={focusNonce}
        />
        <AIForecastCard />
        <HowItWorksSection />

        {/* Marketplace View Switcher */}
        <div className="relative z-10 mx-auto w-full max-w-[1536px] px-6 pt-8 lg:px-12">
          <div className="inline-flex w-full flex-wrap items-center justify-center gap-2 rounded-2xl border border-[#E8E2D5] bg-white p-1.5 shadow-sm sm:w-auto">
            <button
              type="button"
              onClick={() => setActiveMarketTab("farmer_listings")}
              className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-500 sm:text-sm ${
                activeMarketTab === "farmer_listings"
                  ? "bg-[#4D7055] text-white shadow-sm"
                  : "text-[#5C665D] hover:bg-[#F5F1E8] hover:text-[#1C271E]"
              }`}
            >
              {t.marketplace.tabFarmerListings}
            </button>
            <button
              type="button"
              onClick={() => setActiveMarketTab("dealer_rates")}
              className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-500 sm:text-sm ${
                activeMarketTab === "dealer_rates"
                  ? "bg-[#4D7055] text-white shadow-sm"
                  : "text-[#5C665D] hover:bg-[#F5F1E8] hover:text-[#1C271E]"
              }`}
            >
              {t.marketplace.tabDealerRates}
            </button>
          </div>
        </div>

        {activeMarketTab === "farmer_listings" ? (
          <CropListingFeed
            listings={listings}
            loading={listingsLoading}
            selectedCrops={selectedCrops}
            selectedDistrict={districtFilter}
            selectedState={stateFilter}
            minQty={minQty}
            maxQty={maxQty}
            hasPhotosOnly={hasPhotosOnly}
            searchQuery={searchQuery}
            sortBy={sortBy}
            manageMode={manageMode}
            onToggleCrop={handleToggleCrop}
            onDistrictFilterChange={setDistrictFilter}
            onStateFilterChange={setStateFilter}
            onMinQtyChange={setMinQty}
            onMaxQtyChange={setMaxQty}
            onHasPhotosChange={setHasPhotosOnly}
            onSearchChange={setSearchQuery}
            onSortChange={setSortBy}
            onToggleManageMode={() => setManageMode((prev) => !prev)}
            onUpdateListing={handleUpdateListing}
            onDeleteListing={handleDeleteListing}
            onOpenCreateModal={() => setIsModalOpen(true)}
          />
        ) : (
          <div className="pt-8">
            <ProcurementRatesFeed farmerDistrict={calculatorDistrict} />
          </div>
        )}

        <VerifiedBuyersSection buyers={buyers} loading={buyersLoading} />
        <RoleShowcaseSection onSellCropClick={() => setIsModalOpen(true)} />
        <TacticalCTABanner />
      </main>
      <Footer />

      <CreateListingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onListingCreated={handleListingCreated}
      />
    </div>
  );
}
