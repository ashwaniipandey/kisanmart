import TopographicBackground from "@/components/layout/TopographicBackground";
import Navbar from "@/components/Navbar";
import HistoricalTrendChart from "@/components/analytics/HistoricalTrendChart";
import CorporatePriceIndex from "@/components/analytics/CorporatePriceIndex";
import Footer from "@/components/Footer";

export default function MarketTrendsPage() {
  return (
    <div className="relative min-h-screen w-full bg-[#FBF9F4] text-[#1C271E]">
      <TopographicBackground />
      <Navbar />
      <main className="relative z-10 mx-auto w-full max-w-[1536px] px-6 pt-28 pb-20 lg:px-12">
        <HistoricalTrendChart />
        <CorporatePriceIndex />
      </main>
      <Footer />
    </div>
  );
}
