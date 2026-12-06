export interface MarketTickerItem {
  id: string;
  category: "rate" | "scheme";
  emoji: string;
  enText: string;
  hiText: string;
  delta?: string;
  direction?: "up" | "down" | "neutral";
}

export const LIVE_MARKET_TICKER_ITEMS: MarketTickerItem[] = [
  {
    id: "tick-1",
    category: "rate",
    emoji: "🌾",
    enText: "Chandauli: Sharbati Wheat ₹2,580/Qtl",
    hiText: "चंदौली: शरबती गेहूं ₹2,580/क्विंटल",
    delta: "▲ +₹40",
    direction: "up",
  },
  {
    id: "tick-2",
    category: "scheme",
    emoji: "🏛️",
    enText: "MSP Update: Rabi crop procurement centers active across UP mandis",
    hiText: "MSP अपडेट: यूपी मंडियों में रबी फसल खरीद केंद्र सक्रिय",
    direction: "neutral",
  },
  {
    id: "tick-3",
    category: "rate",
    emoji: "🌽",
    enText: "Varanasi: Hybrid Maize ₹2,110/Qtl",
    hiText: "वाराणसी: संकर मक्का ₹2,110/क्विंटल",
    delta: "▼ -₹15",
    direction: "down",
  },
  {
    id: "tick-4",
    category: "rate",
    emoji: "🌱",
    enText: "Mirzapur: Grade-A Paddy ₹2,240/Qtl",
    hiText: "मिर्जापुर: ग्रेड-A धान ₹2,240/क्विंटल",
    delta: "▲ +₹60",
    direction: "up",
  },
  {
    id: "tick-5",
    category: "scheme",
    emoji: "📢",
    enText: "PM-KUSUM: 60% Solar Pump subsidy registration open for Purvanchal farmers",
    hiText: "PM-KUSUM: पूर्वांचल के किसानों के लिए 60% सोलर पंप सब्सिडी पंजीकरण शुरू",
    direction: "neutral",
  },
  {
    id: "tick-6",
    category: "rate",
    emoji: "🌿",
    enText: "Khanna: Mustard ₹5,620/Qtl",
    hiText: "खन्ना: सरसों ₹5,620/क्विंटल",
    delta: "▲ +₹90",
    direction: "up",
  },
  {
    id: "tick-7",
    category: "rate",
    emoji: "🧅",
    enText: "Lasalgaon: Red Onion ₹1,850/Qtl",
    hiText: "लासलगांव: लाल प्याज ₹1,850/क्विंटल",
    delta: "▼ -₹40",
    direction: "down",
  },
  {
    id: "tick-8",
    category: "scheme",
    emoji: "📋",
    enText: "Kisan Credit Card (KCC): Zero penalty renewal camp this week",
    hiText: "किसान क्रेडिट कार्ड (KCC): इस सप्ताह शून्य जुर्माना नवीनीकरण शिविर",
    direction: "neutral",
  },
];
