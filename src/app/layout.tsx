import type { Metadata, Viewport } from "next";
import {
  Plus_Jakarta_Sans,
  Playfair_Display,
  Geist_Mono,
} from "next/font/google";
import Providers from "@/components/Providers";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KisanMart | Smart Agriculture Marketplace & Net Profit Intelligence",
  description:
    "Sell Smarter. Compare Mandis. Maximize Pocket Profit. Real-time mandi price comparison with transport cost deduction for Indian farmers.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "KisanMart",
  },
};

export const viewport: Viewport = {
  themeColor: "#4D7055",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${plusJakarta.variable} ${playfair.variable} ${geistMono.variable} min-h-screen w-full bg-[#FBF9F4] text-[#1C271E] antialiased selection:bg-[#4D7055]/15 selection:text-[#1C271E]`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
