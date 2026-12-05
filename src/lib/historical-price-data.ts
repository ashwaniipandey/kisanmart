export type TrendCrop = "Wheat" | "Paddy" | "Mustard" | "Maize" | "Chana";

export interface AnnualPricePoint {
  year: number;
  modalPrice: number;
  mspPrice: number;
}

export interface SeasonalMonthPoint {
  month: string;
  avgPrice: number;
  demandIndex: number;
}

export interface CropHistoricalSeries {
  crop: TrendCrop;
  hindiName: string;
  cagr10Yr: number;
  peakMonth: string;
  peakReason: string;
  annual: AnnualPricePoint[];
  seasonal: SeasonalMonthPoint[];
}

export interface CorporateBuyerEntry {
  id: string;
  companyName: string;
  location: string;
  commodity: TrendCrop;
  buyingRate: number;
  localMandiBenchmark: number;
  minOrderQty: string;
  deliveryTerms: "Ex-Warehouse" | "FOB" | "FOR Mill Gate";
  maxMoisturePct: number;
  contactPhone: string;
}

export const HISTORICAL_CROP_DATA: Record<TrendCrop, CropHistoricalSeries> = {
  Wheat: {
    crop: "Wheat",
    hindiName: "गेहूं",
    cagr10Yr: 4.5,
    peakMonth: "November – January",
    peakReason: "Winter roller-mill procurement & tightening post-rabi stocks.",
    annual: [
      { year: 2016, modalPrice: 1580, mspPrice: 1525 },
      { year: 2017, modalPrice: 1660, mspPrice: 1625 },
      { year: 2018, modalPrice: 1790, mspPrice: 1735 },
      { year: 2019, modalPrice: 1895, mspPrice: 1840 },
      { year: 2020, modalPrice: 1960, mspPrice: 1925 },
      { year: 2021, modalPrice: 2015, mspPrice: 1975 },
      { year: 2022, modalPrice: 2190, mspPrice: 2015 },
      { year: 2023, modalPrice: 2340, mspPrice: 2125 },
      { year: 2024, modalPrice: 2410, mspPrice: 2275 },
      { year: 2025, modalPrice: 2465, mspPrice: 2425 },
      { year: 2026, modalPrice: 2540, mspPrice: 2425 },
    ],
    seasonal: [
      { month: "Jan", avgPrice: 2590, demandIndex: 94 },
      { month: "Feb", avgPrice: 2540, demandIndex: 89 },
      { month: "Mar", avgPrice: 2430, demandIndex: 78 },
      { month: "Apr", avgPrice: 2320, demandIndex: 65 },
      { month: "May", avgPrice: 2350, demandIndex: 68 },
      { month: "Jun", avgPrice: 2390, demandIndex: 72 },
      { month: "Jul", avgPrice: 2420, demandIndex: 76 },
      { month: "Aug", avgPrice: 2450, demandIndex: 80 },
      { month: "Sep", avgPrice: 2490, demandIndex: 84 },
      { month: "Oct", avgPrice: 2530, demandIndex: 88 },
      { month: "Nov", avgPrice: 2610, demandIndex: 96 },
      { month: "Dec", avgPrice: 2640, demandIndex: 98 },
    ],
  },
  Paddy: {
    crop: "Paddy",
    hindiName: "धान",
    cagr10Yr: 4.8,
    peakMonth: "February – March",
    peakReason: "Export parboiling & Basmati milling demand peaks post-kharif glut.",
    annual: [
      { year: 2016, modalPrice: 1510, mspPrice: 1470 },
      { year: 2017, modalPrice: 1600, mspPrice: 1550 },
      { year: 2018, modalPrice: 1780, mspPrice: 1750 },
      { year: 2019, modalPrice: 1840, mspPrice: 1815 },
      { year: 2020, modalPrice: 1910, mspPrice: 1868 },
      { year: 2021, modalPrice: 1990, mspPrice: 1940 },
      { year: 2022, modalPrice: 2120, mspPrice: 2040 },
      { year: 2023, modalPrice: 2290, mspPrice: 2183 },
      { year: 2024, modalPrice: 2380, mspPrice: 2300 },
      { year: 2025, modalPrice: 2440, mspPrice: 2320 },
      { year: 2026, modalPrice: 2510, mspPrice: 2360 },
    ],
    seasonal: [
      { month: "Jan", avgPrice: 2490, demandIndex: 86 },
      { month: "Feb", avgPrice: 2580, demandIndex: 93 },
      { month: "Mar", avgPrice: 2620, demandIndex: 96 },
      { month: "Apr", avgPrice: 2550, demandIndex: 90 },
      { month: "May", avgPrice: 2510, demandIndex: 85 },
      { month: "Jun", avgPrice: 2470, demandIndex: 80 },
      { month: "Jul", avgPrice: 2430, demandIndex: 77 },
      { month: "Aug", avgPrice: 2410, demandIndex: 75 },
      { month: "Sep", avgPrice: 2380, demandIndex: 72 },
      { month: "Oct", avgPrice: 2290, demandIndex: 66 },
      { month: "Nov", avgPrice: 2320, demandIndex: 70 },
      { month: "Dec", avgPrice: 2410, demandIndex: 79 },
    ],
  },
  Mustard: {
    crop: "Mustard",
    hindiName: "सरसों",
    cagr10Yr: 5.4,
    peakMonth: "October – December",
    peakReason: "Festival edible-oil crushing surge & lower winter oilseed arrivals.",
    annual: [
      { year: 2016, modalPrice: 3650, mspPrice: 3350 },
      { year: 2017, modalPrice: 3820, mspPrice: 3700 },
      { year: 2018, modalPrice: 4050, mspPrice: 4000 },
      { year: 2019, modalPrice: 4290, mspPrice: 4200 },
      { year: 2020, modalPrice: 4780, mspPrice: 4425 },
      { year: 2021, modalPrice: 6420, mspPrice: 4650 },
      { year: 2022, modalPrice: 6150, mspPrice: 5050 },
      { year: 2023, modalPrice: 5480, mspPrice: 5450 },
      { year: 2024, modalPrice: 5690, mspPrice: 5650 },
      { year: 2025, modalPrice: 5820, mspPrice: 5950 },
      { year: 2026, modalPrice: 6140, mspPrice: 5950 },
    ],
    seasonal: [
      { month: "Jan", avgPrice: 5980, demandIndex: 91 },
      { month: "Feb", avgPrice: 5790, demandIndex: 84 },
      { month: "Mar", avgPrice: 5520, demandIndex: 74 },
      { month: "Apr", avgPrice: 5410, demandIndex: 68 },
      { month: "May", avgPrice: 5560, demandIndex: 73 },
      { month: "Jun", avgPrice: 5680, demandIndex: 78 },
      { month: "Jul", avgPrice: 5790, demandIndex: 82 },
      { month: "Aug", avgPrice: 5910, demandIndex: 87 },
      { month: "Sep", avgPrice: 6040, demandIndex: 91 },
      { month: "Oct", avgPrice: 6220, demandIndex: 96 },
      { month: "Nov", avgPrice: 6310, demandIndex: 98 },
      { month: "Dec", avgPrice: 6190, demandIndex: 95 },
    ],
  },
  Maize: {
    crop: "Maize",
    hindiName: "मक्का",
    cagr10Yr: 5.1,
    peakMonth: "July – August",
    peakReason: "Ethanol distilleries & poultry feed demand outpace lean summer stocks.",
    annual: [
      { year: 2016, modalPrice: 1380, mspPrice: 1365 },
      { year: 2017, modalPrice: 1440, mspPrice: 1425 },
      { year: 2018, modalPrice: 1690, mspPrice: 1700 },
      { year: 2019, modalPrice: 1850, mspPrice: 1760 },
      { year: 2020, modalPrice: 1790, mspPrice: 1850 },
      { year: 2021, modalPrice: 1920, mspPrice: 1870 },
      { year: 2022, modalPrice: 2140, mspPrice: 1962 },
      { year: 2023, modalPrice: 2210, mspPrice: 2090 },
      { year: 2024, modalPrice: 2340, mspPrice: 2225 },
      { year: 2025, modalPrice: 2410, mspPrice: 2225 },
      { year: 2026, modalPrice: 2480, mspPrice: 2280 },
    ],
    seasonal: [
      { month: "Jan", avgPrice: 2390, demandIndex: 82 },
      { month: "Feb", avgPrice: 2420, demandIndex: 85 },
      { month: "Mar", avgPrice: 2450, demandIndex: 87 },
      { month: "Apr", avgPrice: 2410, demandIndex: 83 },
      { month: "May", avgPrice: 2460, demandIndex: 88 },
      { month: "Jun", avgPrice: 2510, demandIndex: 91 },
      { month: "Jul", avgPrice: 2590, demandIndex: 96 },
      { month: "Aug", avgPrice: 2610, demandIndex: 97 },
      { month: "Sep", avgPrice: 2470, demandIndex: 86 },
      { month: "Oct", avgPrice: 2310, demandIndex: 72 },
      { month: "Nov", avgPrice: 2280, demandIndex: 69 },
      { month: "Dec", avgPrice: 2340, demandIndex: 76 },
    ],
  },
  Chana: {
    crop: "Chana",
    hindiName: "चना",
    cagr10Yr: 4.3,
    peakMonth: "September – November",
    peakReason: "Besan & festive dal consumption lifts pre-winter procurement.",
    annual: [
      { year: 2016, modalPrice: 4400, mspPrice: 3500 },
      { year: 2017, modalPrice: 4650, mspPrice: 4000 },
      { year: 2018, modalPrice: 4320, mspPrice: 4400 },
      { year: 2019, modalPrice: 4580, mspPrice: 4620 },
      { year: 2020, modalPrice: 4920, mspPrice: 4875 },
      { year: 2021, modalPrice: 5180, mspPrice: 5100 },
      { year: 2022, modalPrice: 5260, mspPrice: 5230 },
      { year: 2023, modalPrice: 5640, mspPrice: 5335 },
      { year: 2024, modalPrice: 6250, mspPrice: 5440 },
      { year: 2025, modalPrice: 6410, mspPrice: 5650 },
      { year: 2026, modalPrice: 6680, mspPrice: 5650 },
    ],
    seasonal: [
      { month: "Jan", avgPrice: 6540, demandIndex: 89 },
      { month: "Feb", avgPrice: 6390, demandIndex: 84 },
      { month: "Mar", avgPrice: 6120, demandIndex: 73 },
      { month: "Apr", avgPrice: 6050, demandIndex: 70 },
      { month: "May", avgPrice: 6210, demandIndex: 76 },
      { month: "Jun", avgPrice: 6340, demandIndex: 81 },
      { month: "Jul", avgPrice: 6480, demandIndex: 86 },
      { month: "Aug", avgPrice: 6610, demandIndex: 91 },
      { month: "Sep", avgPrice: 6790, demandIndex: 96 },
      { month: "Oct", avgPrice: 6890, demandIndex: 98 },
      { month: "Nov", avgPrice: 6820, demandIndex: 95 },
      { month: "Dec", avgPrice: 6680, demandIndex: 91 },
    ],
  },
};

export const CORPORATE_B2B_INDEX: CorporateBuyerEntry[] = [
  {
    id: "corp-itc",
    companyName: "ITC e-Choupal Hub",
    location: "MP / Eastern UP Cluster",
    commodity: "Wheat",
    buyingRate: 2620,
    localMandiBenchmark: 2420,
    minOrderQty: "20 MT (200 Qtl)",
    deliveryTerms: "Ex-Warehouse",
    maxMoisturePct: 12.0,
    contactPhone: "+919826001100",
  },
  {
    id: "corp-adani",
    companyName: "Adani Wilmar Ltd",
    location: "Mundra / Gujarat Crushing",
    commodity: "Mustard",
    buyingRate: 6180,
    localMandiBenchmark: 5740,
    minOrderQty: "15 MT (150 Qtl)",
    deliveryTerms: "FOR Mill Gate",
    maxMoisturePct: 8.0,
    contactPhone: "+919825002200",
  },
  {
    id: "corp-cargill",
    companyName: "Cargill India Grains",
    location: "Hapur / Western UP",
    commodity: "Maize",
    buyingRate: 2590,
    localMandiBenchmark: 2380,
    minOrderQty: "25 MT (250 Qtl)",
    deliveryTerms: "Ex-Warehouse",
    maxMoisturePct: 13.5,
    contactPhone: "+919811003300",
  },
  {
    id: "corp-kakinada",
    companyName: "Kakinada Port Rice Exporters",
    location: "Kakinada Port, Andhra Pradesh",
    commodity: "Paddy",
    buyingRate: 3240,
    localMandiBenchmark: 2920,
    minOrderQty: "30 MT (300 Qtl)",
    deliveryTerms: "FOB",
    maxMoisturePct: 14.0,
    contactPhone: "+919848004400",
  },
  {
    id: "corp-punjab-agro",
    companyName: "Punjab Agro Industries",
    location: "Ludhiana / Chandigarh",
    commodity: "Chana",
    buyingRate: 6850,
    localMandiBenchmark: 6520,
    minOrderQty: "10 MT (100 Qtl)",
    deliveryTerms: "Ex-Warehouse",
    maxMoisturePct: 10.0,
    contactPhone: "+919814005500",
  },
];
