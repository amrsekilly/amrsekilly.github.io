export type DiveRegion = "Dahab" | "BDE Shark Safari" | "North Red Sea";

export interface DiveSite {
  id: string;
  name: string;
  region: DiveRegion;
  lat: number;
  lng: number;
  maxDepthM: number;
  tempRange: string;
  dates: string;
  highlight: string;
  hasSharks?: boolean;
  zoom?: number;
}

export const DIVE_SITES: DiveSite[] = [
  // Dahab (6)
  {
    id: "blue-hole",
    name: "Blue Hole",
    region: "Dahab",
    lat: 28.5729,
    lng: 34.5375,
    maxDepthM: 40,
    tempRange: "24–29 °C",
    dates: "Aug 2024 – Jul 2025",
    highlight: "Deepest logged dive · 40 m wall, Saddle & Nitrox 29% dives",
    zoom: 13,
  },
  {
    id: "coral-garden-canyon",
    name: "Coral Garden / The Canyon",
    region: "Dahab",
    lat: 28.5548,
    lng: 34.5212,
    maxDepthM: 30,
    tempRange: "23 °C",
    dates: "Dec 2025",
    highlight: "Lagoon entry & dramatic coral canyon fissures",
    zoom: 13,
  },
  {
    id: "lighthouse-reef",
    name: "Lighthouse Reef",
    region: "Dahab",
    lat: 28.499,
    lng: 34.5193,
    maxDepthM: 20,
    tempRange: "23–27 °C",
    dates: "Sep 2025 – Jan 2026",
    highlight: "Home reef · PADI Divemaster training & shore dives",
    zoom: 13,
  },
  {
    id: "mashraba-reef",
    name: "Mashraba Reef",
    region: "Dahab",
    lat: 28.4967,
    lng: 34.517,
    maxDepthM: 40,
    tempRange: "24–28 °C",
    dates: "Jun 2024 – Oct 2025",
    highlight: "40 m deep drop-off & evening night dives",
    zoom: 13,
  },
  {
    id: "three-pools",
    name: "Three Pools",
    region: "Dahab",
    lat: 28.4387,
    lng: 34.4629,
    maxDepthM: 28,
    tempRange: "29 °C",
    dates: "Aug 2024",
    highlight: "Three interconnected sandy coral lagoons",
    zoom: 13,
  },
  {
    id: "the-caves",
    name: "The Caves (Umm Sid)",
    region: "Dahab",
    lat: 28.4201,
    lng: 34.4591,
    maxDepthM: 37,
    tempRange: "25 °C",
    dates: "Oct 2025",
    highlight: "Dramatic cavern overhangs along southern Dahab",
    zoom: 13,
  },

  // BDE Shark Safari (4)
  {
    id: "brothers-islands",
    name: "Brothers Islands (El Akhawein)",
    region: "BDE Shark Safari",
    lat: 26.3188,
    lng: 34.8418,
    maxDepthM: 37,
    tempRange: "26–30 °C",
    dates: "Sep 9, 2024",
    highlight: "Oceanic whitetip shark encounters · Sep 2024 liveaboard",
    hasSharks: true,
    zoom: 9,
  },
  {
    id: "daedalus-reef",
    name: "Daedalus Reef (Abu El Kizan)",
    region: "BDE Shark Safari",
    lat: 24.933,
    lng: 35.8687,
    maxDepthM: 34,
    tempRange: "29–32 °C",
    dates: "Sep 10–11, 2024",
    highlight: "Isolated offshore reef · Oceanic whitetip sharks & Nitrox 29%",
    hasSharks: true,
    zoom: 9,
  },
  {
    id: "elphinstone-reef",
    name: "Elphinstone Reef",
    region: "BDE Shark Safari",
    lat: 25.3065,
    lng: 34.862,
    maxDepthM: 34,
    tempRange: "30 °C",
    dates: "Sep 12, 2024",
    highlight: "Sheer pelagic shark wall · Nitrox 29%",
    hasSharks: true,
    zoom: 9,
  },
  {
    id: "ras-shona",
    name: "Ras Shona (Marsa Alam)",
    region: "BDE Shark Safari",
    lat: 25.4678,
    lng: 34.6846,
    maxDepthM: 22,
    tempRange: "29–30 °C",
    dates: "Sep 13, 2024",
    highlight: "Final safari reef dive · Nitrox 29%",
    zoom: 10,
  },

  // North Red Sea (3)
  {
    id: "straits-of-tiran",
    name: "Straits of Tiran / Sharm Coast",
    region: "North Red Sea",
    lat: 28.0061,
    lng: 34.4718,
    maxDepthM: 27,
    tempRange: "29–31 °C",
    dates: "Aug 2024",
    highlight: "Sinai drift reefs & Ras Mohamed vicinity",
    zoom: 10,
  },
  {
    id: "el-gouna-reefs",
    name: "El Gouna / Northern Reefs",
    region: "North Red Sea",
    lat: 27.3533,
    lng: 33.9089,
    maxDepthM: 28,
    tempRange: "26–28 °C",
    dates: "Jul 2024",
    highlight: "Barrier reef coral pinnacles north of Hurghada",
    zoom: 10,
  },
  {
    id: "gota-abu-ramada",
    name: "Gota Abu Ramada (The Aquarium)",
    region: "North Red Sea",
    lat: 27.139,
    lng: 33.9543,
    maxDepthM: 27,
    tempRange: "25–30 °C",
    dates: "Jun & Sep 2024",
    highlight: "Vibrant coral gardens & Sep 2024 liveaboard check dive",
    zoom: 10,
  },
];

// September 2024 Liveaboard BDE (Brothers – Daedalus – Elphinstone) route
export const BDE_SAFARI_ROUTE: [number, number][] = [
  [27.139, 33.9543], // Gota Abu Ramada (Hurghada departure)
  [26.3188, 34.8418], // Brothers Islands
  [24.933, 35.8687], // Daedalus Reef
  [25.3065, 34.862], // Elphinstone Reef
  [25.4678, 34.6846], // Ras Shona (Marsa Alam)
];
