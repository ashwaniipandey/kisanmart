"use client";

import { useCallback, useEffect, useState } from "react";
import { Toaster } from "sonner";
import { LanguageProvider } from "@/context/LanguageContext";
import HorizonCanvas from "@/components/HorizonCanvas";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import AIForecastCard from "@/components/dashboard/AIForecastCard";
import HowItWorksSection from "@/components/HowItWorksSection";
import CropListingFeed from "@/components/marketplace/CropListingFeed";
import VerifiedBuyersSection from "@/components/marketplace/VerifiedBuyersSection";
import CreateListingModal from "@/components/marketplace/CreateListingModal";
import Footer from "@/components/Footer";
import type {
  BuyerDirectoryDTO,
  CropListingDTO,
} from "@/lib/marketplace-data";

export default function MarketplaceShell() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [listings, setListings] = useState<CropListingDTO[]>([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [cropFilter, setCropFilter] = useState("All");
  const [districtFilter, setDistrictFilter] = useState("All");

  const [buyers, setBuyers] = useState<BuyerDirectoryDTO[]>([]);
  const [buyersLoading, setBuyersLoading] = useState(true);

  const fetchListings = useCallback(async (crop: string, district: string) => {
    setListingsLoading(true);
    try {
      const params = new URLSearchParams();
      if (crop !== "All") params.set("crop", crop);
      if (district !== "All") params.set("district", district);
      const res = await fetch(`/api/listings?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setListings(json.listings ?? []);
      }
    } finally {
      setListingsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchListings(cropFilter, districtFilter);
  }, [cropFilter, districtFilter, fetchListings]);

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
            onCropFilterChange={setCropFilter}
            onDistrictFilterChange={setDistrictFilter}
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
