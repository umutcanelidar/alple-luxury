export type SurfaceKind = "stone" | "marble" | "wood";

export interface SurfacePack {
  id: string;
  name: string;
  shortName: string;
  kind: SurfaceKind;
  hex: string;
  accent: string;
  roughness: number;
  metalness: number;
  description: string;
}

export interface FabricPack {
  id: string;
  name: string;
  shortName: string;
  hex: string;
  roughness: number;
  kind: "boucle" | "velvet" | "leather";
  description: string;
}

export interface MetalPack {
  id: string;
  name: string;
  label: string;
  hex: string;
  roughness: number;
  metalness: number;
}

export interface SkinTonePack {
  id: string;
  name: string;
  hex: string;
}

export interface NailPolishPack {
  id: string;
  name: string;
  hex: string;
}

export interface StudioPresetDetail {
  studio: "pirlanta" | "mobilya";
  piece?: "ring" | "bracelet";
  jewelryMode?: "inspect" | "tryon";
  exploded?: boolean;
  model?: "dining" | "console" | "lounge";
  surfaceId?: string;
  fabricId?: string;
}

export const FURNITURE_SURFACE_PACKS: SurfacePack[] = [
  {
    id: "traverten",
    name: "Traverten Taş",
    shortName: "Traverten",
    kind: "stone",
    hex: "#DFD3C0",
    accent: "#B89B72",
    roughness: 0.62,
    metalness: 0.04,
    description: "Gözenekli doğal bej taş doku, ipek mat koruyucu cila.",
  },
  {
    id: "calacatta",
    name: "Calacatta Viola Mermer",
    shortName: "Calacatta",
    kind: "marble",
    hex: "#F1ECE6",
    accent: "#6E2C3B",
    roughness: 0.16,
    metalness: 0.08,
    description: "İtalyan beyaz zemin üzerine dramatik bordo-mor damar.",
  },
  {
    id: "fume-ceviz",
    name: "Füme Amerikan Cevizi",
    shortName: "Füme Ceviz",
    kind: "wood",
    hex: "#4A3222",
    accent: "#231810",
    roughness: 0.44,
    metalness: 0.05,
    description: "Fırınlanmış derin ceviz damarları ve ipek mat vernik.",
  },
  {
    id: "dogal-mese",
    name: "Doğal Meşe & Kayın",
    shortName: "Doğal Meşe",
    kind: "wood",
    hex: "#C49A6C",
    accent: "#8D643B",
    roughness: 0.52,
    metalness: 0.03,
    description: "Sıcak bal tonlu İskandinav masif ahşap doku.",
  },
  {
    id: "rosso-levanto",
    name: "Rosso Levanto Bordo",
    shortName: "Rosso Levanto",
    kind: "marble",
    hex: "#5C1F28",
    accent: "#E8D8D5",
    roughness: 0.14,
    metalness: 0.1,
    description: "Lüks bordo mermer üzerine ince krem damar işçiliği.",
  },
  {
    id: "nero-marquina",
    name: "Nero Marquina Siyah",
    shortName: "Nero Marquina",
    kind: "marble",
    hex: "#1D1E22",
    accent: "#D4AF37",
    roughness: 0.15,
    metalness: 0.12,
    description: "Obsidyen siyah taş üzerine altın/beyaz damar kontrastı.",
  },
];

export const FURNITURE_FABRIC_PACKS: FabricPack[] = [
  {
    id: "krem-bukle",
    name: "Krem Bukle",
    shortName: "Krem Bukle",
    hex: "#EFE9DE",
    roughness: 0.92,
    kind: "boucle",
    description: "Leke tutmaz ithal yumuşak dokulu krem bukle.",
  },
  {
    id: "vizon-kadife",
    name: "Vizon Kadife",
    shortName: "Vizon",
    hex: "#9F8D7C",
    roughness: 0.78,
    kind: "velvet",
    description: "Işıkla ton değiştiren mat vizon kadife döşeme.",
  },
  {
    id: "antrasit-bukle",
    name: "Antrasit Bukle",
    shortName: "Antrasit",
    hex: "#36383E",
    roughness: 0.9,
    kind: "boucle",
    description: "Koyu mimari mekânlarla uyumlu antrasit bukle.",
  },
  {
    id: "terracotta",
    name: "Kiremit / Terracotta",
    shortName: "Terracotta",
    hex: "#A84B2B",
    roughness: 0.82,
    kind: "velvet",
    description: "Sıcak Akdeniz vurgusu katan kiremit kadife.",
  },
  {
    id: "taba-deri",
    name: "Taba İtalyan Deri",
    shortName: "Taba Deri",
    hex: "#7C4728",
    roughness: 0.42,
    kind: "leather",
    description: "El dikişi tam sırçalı ipeksi taba deri kaplama.",
  },
];

export const JEWELRY_METAL_PACKS: MetalPack[] = [
  {
    id: "yellow-gold",
    name: "18K Sarı Altın",
    label: "18K Sarı Altın",
    hex: "#E5BE67",
    roughness: 0.14,
    metalness: 0.96,
  },
  {
    id: "champagne-gold",
    name: "Şampanya Altın",
    label: "18K Şampanya Altın",
    hex: "#DEC89B",
    roughness: 0.16,
    metalness: 0.95,
  },
  {
    id: "rose-gold",
    name: "18K Rose Gold",
    label: "18K Rose Gold",
    hex: "#DFA08A",
    roughness: 0.15,
    metalness: 0.96,
  },
  {
    id: "platinum",
    name: "Platin 950",
    label: "Platin 950",
    hex: "#E3E7ED",
    roughness: 0.11,
    metalness: 0.98,
  },
];

export const SKIN_TONE_PACKS: SkinTonePack[] = [
  { id: "acik", name: "Açık", hex: "#F1CBB5" },
  { id: "bugday", name: "Buğday", hex: "#DDB090" },
  { id: "kumral", name: "Kumral", hex: "#BC8A67" },
  { id: "bronz", name: "Bronz", hex: "#8A5C41" },
];

export const NAIL_POLISH_PACKS: NailPolishPack[] = [
  { id: "nude", name: "Nude", hex: "#DFBEB5" },
  { id: "bordo", name: "Bordo", hex: "#6D1424" },
  { id: "kirmizi", name: "Kırmızı", hex: "#B91C1C" },
  { id: "siyah", name: "Siyah", hex: "#17171B" },
  { id: "french", name: "French", hex: "#F7F3EE" },
];

export function dispatchStudioPreset(detail: StudioPresetDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<StudioPresetDetail>("alple:studio", { detail }));
  const el = document.getElementById("studyo-3d");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}
