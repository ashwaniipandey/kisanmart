import HorizonCanvas from "@/components/HorizonCanvas";
import Navbar from "@/components/Navbar";
import HistoricalTrendChart from "@/components/analytics/HistoricalTrendChart";
import CorporatePriceIndex from "@/components/analytics/CorporatePriceIndex";
import Footer from "@/components/Footer";

export default function MarketTrendsPage() {
  return (
    <div className="relative min-h-screen bg-[#020617] text-slate-100">
      <HorizonCanvas />
      <Navbar />
      <main className="relative z-10 mx-auto w-full max-w-7xl 2xl:max-w-[1440px] px-4 pt-28 pb-20 sm:px-6 lg:px-8">
        <HistoricalTrendChart />
        <CorporatePriceIndex />
      </main>
      <Footer />
    </div>
  );
}
