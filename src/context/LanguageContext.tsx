"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type Language = "en" | "hi";

const translations = {
  en: {
    brandTagline: "Net Profit Intel",
    nav: {
      liveMandis: "Live Mandis",
      aiForecast: "AI Forecast",
      marketplace: "Marketplace",
      buyers: "Verified Buyers",
      mandiRates: "Mandi Rates",
      sellCrop: "Sell My Crop",
    },
    hero: {
      badge: "Smart Agriculture Marketplace & Net Profit Intelligence",
      headlinePart1: "Sell Smarter.",
      headlinePart2: "Compare Mandis.",
      headlinePart3: "Maximize Pocket Profit.",
      subheadline:
        "The highest mandi rate isn't always the highest profit. KisanMart deducts real-time transport, fuel, and loading costs across nearby mandis so you see your",
      subheadlineHighlight: "true in-hand payout",
      subheadlineEnd: "before your tractor leaves the farm.",
      ctaCompare: "Compare Nearby Mandis",
      ctaSell: "Sell My Crop",
      trust1: "Live APMC Rates",
      trust2: "Diesel & Toll Adjusted",
      trust3: "100% Transparent Net",
    },
    calc: {
      title: "Live Net Realization Engine",
      subtitle: "₹600 base + ₹2.0/Qtl/km freight deducted",
      calculating: "Calculating",
      dbLive: "PostgreSQL Live",
      seedEngine: "Seed Engine",
      qtyLabel: "Harvest Quantity (Quintals)",
      districtLabel: "Your District",
      bestNetBadge: "#1 Net Profit",
      rankPrefix: "Rank #",
      kmAway: "km away",
      modalLabel: "Modal",
      netInHand: "Net In-Hand",
      grossLabel: "Gross",
      freightLabel: "Freight",
      insightTitle: "Net Realization Insight:",
    },
    ai: {
      badge: "AI Market Intelligence",
      titleStart: "Price Forecast &",
      titleHighlight: "Sell / Hold Advisory",
      subtitle:
        "Decoupled ML forecasting engine analyzing arrivals, mill demand, and seasonal cycles.",
      commodity: "Commodity",
      targetMandi: "Target Mandi",
      targetWindow: "Target Window",
      daysSuffix: "Days",
      forecasting: "Forecasting",
      pythonLive: "Python ML Live",
      heuristicEngine: "Heuristic Engine",
      currentRate: "Current Rate",
      perQuintal: "per Quintal",
      inDaysPrefix: "In",
      inDaysSuffix: "Days",
      expectedSuffix: "expected",
      recHold: "RECOMMENDATION: HOLD HARVEST",
      recSell: "RECOMMENDATION: SELL NOW",
      modelConfidence: "Model Confidence",
      historicalMatch: "historical match",
      arrivalsTitle: "Mandi Arrivals",
      millTitle: "Mill Procurement",
      seasonalTitle: "Seasonal Demand",
    },
    howItWorks: {
      badge: "How It Works",
      titleStart: "From Harvest to",
      titleHighlight: "Highest Net Payout",
      titleEnd: "in 3 Steps",
      subtitle:
        "Stop guessing based on gross mandi banners. Know your exact take-home rupees before you load a single sack.",
      stepLabel: "Step",
      of3: "of 3",
      steps: [
        {
          title: "Select Crop & Harvest Volume",
          description:
            "Enter your produce type (Wheat, Paddy, Mustard), total quintals, and farm location in seconds.",
        },
        {
          title: "Deduct Real Transport Costs",
          description:
            "KisanMart fetches live APMC mandi prices across nearby districts and automatically subtracts distance, diesel, and loading fees.",
        },
        {
          title: "Lock Maximum Pocket Profit",
          description:
            "Instantly spot which mandi leaves the most cash in your hand—and dispatch your harvest with complete confidence.",
        },
      ],
    },
    marketplace: {
      badge: "Farmer-to-Buyer Marketplace",
      titleStart: "Live",
      titleHighlight: "Farmer Crop Listings",
      subtitle:
        "Direct farm-gate produce ready for procurement. Call or chat on WhatsApp with zero middleman brokerage.",
      sellCrop: "Sell My Crop",
      cropFilter: "Crop:",
      districtFilter: "District:",
      allCrops: "All",
      allDistricts: "All Districts",
      loading: "Loading active crop listings...",
      emptyTitle: "No active listings match this filter.",
      emptySubtitle:
        "Try clearing filters or be the first farmer to list your harvest!",
      listedBy: "Listed by",
      expectedPrice: "Expected Price",
      availableQty: "Available Qty",
      farmPickup: "Farm Pickup",
      callFarmer: "Call Farmer",
      whatsapp: "WhatsApp",
      searchPlaceholder: "Search crop, farmer, or village...",
      sortLabel: "Sort:",
      sortNewest: "Newest First",
      sortPriceAsc: "Price: Low to High",
      sortQtyDesc: "Quantity: High to Low",
      manageListings: "Manage My Listings",
      exitManage: "Done Managing",
      savePrice: "Save",
      removeListing: "Remove",
      statusAvailable: "Available",
      statusNegotiation: "Under Negotiation",
      statusSold: "Sold",
      tabFarmerListings: "Farmer Listings",
      tabDealerRates: "Dealer Procurement Rates",
      allCropsChip: "All Crops",
      inspect: "Inspect",
    },
    buyers: {
      badge: "Verified Procurement Network",
      titleStart: "Verified",
      titleHighlight: "Buyers, FPOs & Flour Mills",
      subtitle:
        "Connect directly with KYC-verified institutional buyers actively procuring across Varanasi, Chandauli, Mirzapur, and Ghazipur.",
      loading: "Loading verified buyer directory...",
      verified: "Verified",
      contact: "Contact:",
      activelyBuying: "Actively Buying",
      callBuyer: "Call Buyer",
      connect: "Connect",
    },
    modal: {
      stepOf: "of 2",
      stepLabel: "Step",
      title: "Sell My Crop Directly",
      subtitle: "Publish your harvest to verified mills, FPOs & grain buyers.",
      selectCrop: "Select Crop",
      variety: "Variety (Optional)",
      quantity: "Quantity (Quintals)",
      expectedPrice: "Expected Price (₹/Qtl)",
      qualityGrade: "Quality Grade",
      farmPickupLabel: "Farm-gate pickup available for buyers",
      continueBtn: "Continue to Farmer Details",
      farmerName: "Farmer Full Name",
      mobile: "Mobile / WhatsApp Number",
      village: "Village / Town",
      district: "District",
      back: "Back",
      publish: "Publish Crop Listing",
      publishing: "Publishing...",
    },
    toasts: {
      listingCreated: "Crop listing published! Buyers can now contact you directly.",
      calling: "Opening phone dialer to connect...",
      whatsapp: "Opening WhatsApp chat with pre-filled details...",
    },
    footer: {
      tagline: "Net Profit Intelligence",
      copyright: "KisanMart. Built for smarter agricultural decisions.",
    },
  },
  hi: {
    brandTagline: "शुद्ध मुनाफा नेटवर्क",
    nav: {
      liveMandis: "लाइव मंडी भाव",
      aiForecast: "स्मार्ट भाव अनुमान",
      marketplace: "फसल बाज़ार",
      buyers: "सत्यापित व्यापारी",
      mandiRates: "मंडी भाव",
      sellCrop: "फसल बेचें",
    },
    hero: {
      badge: "स्मार्ट कृषि बाज़ार और शुद्ध मुनाफा प्रणाली",
      headlinePart1: "अपनी उपज का सही भाव जानें।",
      headlinePart2: "मंडियों की तुलना करें।",
      headlinePart3: "शुद्ध मुनाफा पाएं।",
      subheadline:
        "सबसे ऊँचा मंडी भाव हमेशा सबसे ज़्यादा कमाई नहीं होता। किसानमार्ट आसपास की मंडियों के किराए, डीजल और लदाई खर्च को घटाकर आपको दिखाता है",
      subheadlineHighlight: "हाथ में आने वाला शुद्ध मुनाफा",
      subheadlineEnd: "— ट्रैक्टर निकलने से पहले।",
      ctaCompare: "नज़दीकी मंडियां जांचें",
      ctaSell: "फसल बेचें",
      trust1: "लाइव सरकारी मंडी भाव",
      trust2: "डीजल व भाड़ा समायोजित",
      trust3: "100% पारदर्शी मुनाफा",
    },
    calc: {
      title: "शुद्ध मुनाफा कैलकुलेटर",
      subtitle: "₹600 लदाई + ₹2.0 प्रति क्विंटल प्रति किमी भाड़ा कटौती",
      calculating: "गणना हो रही है",
      dbLive: "लाइव डेटाबेस",
      seedEngine: "लाइव इंजन",
      qtyLabel: "फसल की मात्रा (क्विंटल)",
      districtLabel: "आपका जिला",
      bestNetBadge: "#1 शुद्ध मुनाफा",
      rankPrefix: "रैंक #",
      kmAway: "किमी दूर",
      modalLabel: "मंडी भाव",
      netInHand: "शुद्ध मुनाफा",
      grossLabel: "कुल बिक्री",
      freightLabel: "भाड़ा कटौती",
      insightTitle: "शुद्ध मुनाफा विश्लेषण:",
    },
    ai: {
      badge: "स्मार्ट बाज़ार विश्लेषण",
      titleStart: "भाव अनुमान और",
      titleHighlight: "बेचें या रोकें सलाह",
      subtitle:
        "मंडी में आवक, मिल मांग और मौसमी रुझानों का विश्लेषण करने वाला स्मार्ट पूर्वानुमान इंजन।",
      commodity: "फसल चुनें",
      targetMandi: "मंडी चुनें",
      targetWindow: "अनुमान समय",
      daysSuffix: "दिन",
      forecasting: "विश्लेषण जारी",
      pythonLive: "स्मार्ट पूर्वानुमान लाइव",
      heuristicEngine: "अनुमान इंजन",
      currentRate: "आज का भाव",
      perQuintal: "प्रति क्विंटल",
      inDaysPrefix: "अगले",
      inDaysSuffix: "दिनों में",
      expectedSuffix: "संभावित बदलाव",
      recHold: "सलाह: फसल रोक कर रखें",
      recSell: "सलाह: तुरंत बेचें",
      modelConfidence: "विश्वसनीयता स्कोर",
      historicalMatch: "ऐतिहासिक सटीकता",
      arrivalsTitle: "मंडी में आवक",
      millTitle: "मिल खरीद मांग",
      seasonalTitle: "बाज़ार का रुझान",
    },
    howItWorks: {
      badge: "यह कैसे काम करता है",
      titleStart: "खेत से",
      titleHighlight: "अधिकतम सच्चा मुनाफा",
      titleEnd: "सिर्फ 3 आसान चरणों में",
      subtitle:
        "केवल बड़े मंडी भाव देखकर अनुमान न लगाएं। बोरी लोड करने से पहले जानें आपकी जेब में कितना पैसा आएगा।",
      stepLabel: "चरण",
      of3: "में से 3",
      steps: [
        {
          title: "फसल और मात्रा चुनें",
          description:
            "अपनी उपज (गेहूं, धान, सरसों), कुल क्विंटल और अपना जिला चुनें।",
        },
        {
          title: "भाड़ा और लदाई खर्च घटाएं",
          description:
            "KisanMart नज़दीकी मंडियों के लाइव भाव लेकर दूरी, डीजल और लदाई का खर्च अपने आप घटाता है।",
        },
        {
          title: "सच्चा मुनाफा पक्का करें",
          description:
            "तुरंत देखें किस मंडी में सबसे ज़्यादा नकद मुनाफा मिल रहा है और निश्चिंत होकर उपज बेचें।",
        },
      ],
    },
    marketplace: {
      badge: "किसान-से-व्यापारी सीधा बाज़ार",
      titleStart: "लाइव",
      titleHighlight: "किसान फसल लिस्टिंग",
      subtitle:
        "बिना किसी बिचौलिये के सीधे खेत से खरीद के लिए उपलब्ध उपज। कॉल या व्हाट्सएप पर बात करें।",
      sellCrop: "फसल बेचें",
      cropFilter: "फसल:",
      districtFilter: "जिला:",
      allCrops: "सभी",
      allDistricts: "सभी जिले",
      loading: "सक्रिय फसल लिस्टिंग लोड हो रही हैं...",
      emptyTitle: "इस फ़िल्टर में कोई सक्रिय लिस्टिंग नहीं मिली।",
      emptySubtitle: "फ़िल्टर बदलें या अपनी फसल सबसे पहले सूचीबद्ध करें!",
      listedBy: "किसान:",
      expectedPrice: "अपेक्षित भाव",
      availableQty: "उपलब्ध मात्रा",
      farmPickup: "खेत से पिकअप",
      callFarmer: "किसान को कॉल",
      whatsapp: "व्हाट्सएप",
      searchPlaceholder: "फसल, किसान या गांव खोजें...",
      sortLabel: "क्रम:",
      sortNewest: "नवीनतम पहले",
      sortPriceAsc: "भाव: कम से ज़्यादा",
      sortQtyDesc: "मात्रा: ज़्यादा से कम",
      manageListings: "मेरी लिस्टिंग प्रबंधित करें",
      exitManage: "प्रबंधन बंद करें",
      savePrice: "सहेजें",
      removeListing: "हटाएं",
      statusAvailable: "उपलब्ध",
      statusNegotiation: "बातचीत जारी",
      statusSold: "बिक गया",
      tabFarmerListings: "किसान फसलें",
      tabDealerRates: "व्यापारी खरीद भाव",
      allCropsChip: "सभी फसलें",
      inspect: "देखें",
    },
      buyers: {
      badge: "सत्यापित खरीद नेटवर्क",
      titleStart: "सत्यापित",
      titleHighlight: "व्यापारी, किसान उत्पादक संघ और फ्लोर मिल्स",
      subtitle:
        "वाराणसी, चंदौली, मिर्जापुर और गाजीपुर में सक्रिय सत्यापित संस्थागत खरीदारों से सीधे जुड़ें।",
      loading: "सत्यापित व्यापारी सूची लोड हो रही है...",
      verified: "सत्यापित",
      contact: "संपर्क व्यक्ति:",
      activelyBuying: "खरीद जारी",
      callBuyer: "व्यापारी को कॉल",
      connect: "व्यापारी से संपर्क करें",
    },
    modal: {
      stepOf: "में से 2",
      stepLabel: "चरण",
      title: "अपनी फसल सीधे बेचें",
      subtitle: "सत्यापित मिलों, उत्पादक संघों और अनाज व्यापारियों तक अपनी उपज पहुंचाएं।",
      selectCrop: "फसल चुनें",
      variety: "किस्म (वैकल्पिक)",
      quantity: "मात्रा (क्विंटल में)",
      expectedPrice: "अपेक्षित भाव (₹ प्रति क्विंटल)",
      qualityGrade: "गुणवत्ता श्रेणी",
      farmPickupLabel: "खरीदारों के लिए खेत से पिकअप उपलब्ध है",
      continueBtn: "किसान विवरण भरें",
      farmerName: "किसान का पूरा नाम",
      mobile: "मोबाइल या व्हाट्सएप नंबर",
      village: "गांव या कस्बा",
      district: "जिला",
      back: "पीछे",
      publish: "फसल लिस्टिंग प्रकाशित करें",
      publishing: "प्रकाशित हो रहा है...",
    },
    toasts: {
      listingCreated: "आपकी फसल लिस्ट हो गई! अब व्यापारी आपसे सीधे संपर्क कर सकते हैं।",
      calling: "कॉल करने के लिए डायलर खुल रहा है...",
      whatsapp: "व्हाट्सएप चैट खुल रही है...",
    },
    footer: {
      tagline: "शुद्ध मुनाफा प्रणाली",
      copyright: "किसानमार्ट। स्मार्ट कृषि निर्णयों के लिए निर्मित।",
    },
  },
} as const;

type TranslationsType = (typeof translations)["en"] | (typeof translations)["hi"];

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: TranslationsType;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined
);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>("en");

  useEffect(() => {
    const saved = window.localStorage.getItem("kisanmart-lang");
    if (saved === "hi" || saved === "en") {
      setLangState(saved);
    }
  }, []);

  const setLang = (next: Language) => {
    setLangState(next);
    window.localStorage.setItem("kisanmart-lang", next);
  };

  const toggleLang = () => {
    setLang(lang === "en" ? "hi" : "en");
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        t: translations[lang],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
