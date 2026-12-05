"use client";

import { useCallback, useEffect, useState } from "react";
import { Toaster, toast } from "sonner";
import { LanguageProvider } from "@/context/LanguageContext";
import HorizonCanvas from "@/components/HorizonCanvas";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import AIForecastCard from "@/components/dashboard/AIForecastCard";
import HowItWorksSection from "@/components/HowItWorksSection";
import CropListingFeed, {
  type SortOption,
} from "@/components/marketplace/CropListingFeed";
import VerifiedBuyersSection from "@/components/marketplace/VerifiedBuyersSection";
import CreateListingModal from "@/components/marketplace/CreateListingModal";
import Footer from "@/components/Footer";
import type {
  BuyerDirectoryDTO,
  CropListingDTO,
  ListingStatusType,
} from "@/lib/marketplace-data";

export default function MarketplaceShell() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [listings, setListings] = useState<CropListingDTO[]>([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [cropFilter, setCropFilter] = useState("All");
  const [districtFilter, setDistrictFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [manageMode, setManageMode] = useState(false);

  const [buyers, setBuyers] = useState<BuyerDirectoryDTO[]>([]);
  const [buyersLoading, setBuyersLoading] = useState(true);

  const fetchListings = useCallback(
    async (
      crop: string,
      district: string,
      search: string,
      sort: SortOption
    ) => {
      setListingsLoading(true);
      try {
        const params = new URLSearchParams();
        if (crop !== "All") params.set("crop", crop);
        if (district !== "All") params.set("district", district);
        if (search.trim()) params.set("search", search.trim());
        params.set("sort", sort);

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
      fetchListings(cropFilter, districtFilter, searchQuery, sortBy);
    }, 180);
    return () => clearTimeout(timer);
  }, [cropFilter, districtFilter, searchQuery, sortBy, fetchListings]);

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
    <LanguageProvider>
      <div className="relative min-h-screen bg-[#020617] text-slate-100">
        <HorizonCanvas />
        <Navbar onSellCropClick={() => setIsModalOpen(true)} />
        <main>
          <HeroSection onSellCropClick={() => setIsModalOpen(true)} />
          <AIForecastCard />
          <HowItWorksSection />
          <CropListingFeed
            listings={listings}
            loading={listingsLoading}
            selectedCrop={cropFilter}
            selectedDistrict={districtFilter}
            searchQuery={searchQuery}
            sortBy={sortBy}
            manageMode={manageMode}
            onCropFilterChange={setCropFilter}
            onDistrictFilterChange={setDistrictFilter}
            onSearchChange={setSearchQuery}
            onSortChange={setSortBy}
            onToggleManageMode={() => setManageMode((prev) => !prev)}
            onUpdateListing={handleUpdateListing}
            onDeleteListing={handleDeleteListing}
            onOpenCreateModal={() => setIsModalOpen(true)}
          />
          <VerifiedBuyersSection buyers={buyers} loading={buyersLoading} />
        </main>
        <Footer />

        <CreateListingModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onListingCreated={handleListingCreated}
        />
        <Toaster theme="dark" position="bottom-right" richColors />
      </div>
    </LanguageProvider>
  );
}
