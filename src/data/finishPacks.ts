export type SurfaceKind = "stone" | "marble" | "wood";
export type RoomPackId = "original" | "fume-ceviz" | "rosso-levanto" | "nero-aksam";
export type JewelryPieceId = "ring" | "bracelet" | "emerald";
export type FurnitureStudioId = "dining" | "console" | "lounge";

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

export interface StudioPin {
  id: string;
  code: string;
  x: number;
  y: number;
  title: string;
  subtitle: string;
  detail: string;
}

export interface StudioRoomVariant {
  id: RoomPackId;
  label: string;
  shortLabel: string;
  surfaceName: string;
  fabricName: string;
  lightingLabel: string;
  isEvening?: boolean;
  swatchPrimary: string;
  swatchSecondary: string;
  image: string;
  description: string;
}

export interface StudioFurnitureSet {
  id: FurnitureStudioId;
  catalogTitle: string;
  label: string;
  shortLabel: string;
  subtitle: string;
  aspectClass: string;
  supportsCompare: boolean;
  variants: StudioRoomVariant[];
  catalogSourceThumbs?: { label: string; image: string }[];
  materialPins: {
    id: string;
    code: string;
    x: number;
    y: number;
    role: "surface" | "fabric";
    label: string;
  }[];
}

export interface StudioJewelrySet {
  id: JewelryPieceId;
  title: string;
  shortLabel: string;
  subtitle: string;
  specBadge: string;
  aspectClass: string;
  macroImage: string;
  handImage?: string;
  handCaption?: string;
  anatomyPins: StudioPin[];
}

export interface StudioPresetDetail {
  studio: "pirlanta" | "mobilya";
  piece?: JewelryPieceId;
  jewelryMode?: "macro" | "hand";
  model?: FurnitureStudioId;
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
    id: "champagne-gold",
    name: "18K Şampanya Altın",
    label: "18K Şampanya Altın",
    hex: "#DEC89B",
    roughness: 0.16,
    metalness: 0.95,
  },
  {
    id: "platinum",
    name: "Platin 950",
    label: "Platin 950",
    hex: "#E3E7ED",
    roughness: 0.11,
    metalness: 0.98,
  },
  {
    id: "yellow-gold",
    name: "18K Sarı Altın",
    label: "18K Sarı Altın",
    hex: "#E5BE67",
    roughness: 0.14,
    metalness: 0.96,
  },
  {
    id: "rose-gold",
    name: "18K Rose Gold",
    label: "18K Rose Gold",
    hex: "#DFA08A",
    roughness: 0.15,
    metalness: 0.96,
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

export const STUDIO_FURNITURE_SETS: StudioFurnitureSet[] = [
  {
    id: "dining",
    catalogTitle: "Pamukkale Traverten Yemek Takımı",
    label: "Pamukkale Yemek Takımı",
    shortLabel: "Yemek Takımı",
    subtitle: "180 × 90 cm Oval Tabla · Çift Silindir Sütun · 4 Pirinç Kollu Sandalye",
    aspectClass: "aspect-[5/3]",
    supportsCompare: true,
    variants: [
      {
        id: "original",
        label: "Traverten + Krem Bukle",
        shortLabel: "Orijinal · Traverten",
        surfaceName: "Doğal Traverten Taş",
        fabricName: "Krem Kadife / Bukle",
        lightingLabel: "Gündüz",
        swatchPrimary: "#DFD3C0",
        swatchSecondary: "#EFE9DE",
        image: "/images/studio/dining-original.jpg",
        description: "Katalogdaki orijinal traverten dokulu oval tabla ve krem tonlu eskitme pirinç detaylı sandalyeler.",
      },
      {
        id: "fume-ceviz",
        label: "Füme Ceviz + Vizon Kadife",
        shortLabel: "Füme Ceviz",
        surfaceName: "Füme Amerikan Cevizi",
        fabricName: "Vizon İpek Kadife",
        lightingLabel: "Gündüz",
        swatchPrimary: "#4A3222",
        swatchSecondary: "#9F8D7C",
        image: "/images/studio/dining-fume-ceviz.jpg",
        description: "İpek mat cila füme ceviz tabla & silindir sütunlar, sıcak vizon kadife oturum kontrastıyla.",
      },
      {
        id: "rosso-levanto",
        label: "Rosso Levanto + Terracotta",
        shortLabel: "Rosso Levanto",
        surfaceName: "Rosso Levanto Bordo Mermer",
        fabricName: "Terracotta Kadife",
        lightingLabel: "Gündüz",
        swatchPrimary: "#5C1F28",
        swatchSecondary: "#A84B2B",
        image: "/images/studio/dining-rosso-levanto.jpg",
        description: "Beyaz damarlı parlak bordo mermer gövde ve sıcak Akdeniz tonlu terracotta kadife sandalyeler.",
      },
      {
        id: "nero-aksam",
        label: "Nero Marquina + Antrasit",
        shortLabel: "Nero · Akşam",
        surfaceName: "Honlanmış Nero Marquina",
        fabricName: "Antrasit Bukle",
        lightingLabel: "Akşam Loş",
        isEvening: true,
        swatchPrimary: "#1D1E22",
        swatchSecondary: "#36383E",
        image: "/images/studio/dining-nero-evening.jpg",
        description: "Akşam galeri aydınlatması altında altın/beyaz damarlı siyah mermer ve dokulu antrasit bukle.",
      },
    ],
    materialPins: [
      {
        id: "surface",
        code: "01",
        x: 58,
        y: 40,
        role: "surface",
        label: "Tabla & Sütun",
      },
      {
        id: "fabric",
        code: "02",
        x: 82,
        y: 52,
        role: "fabric",
        label: "Sandalye Döşeme",
      },
    ],
  },
  {
    id: "console",
    catalogTitle: "Pandora Mimari Konsol",
    label: "Pandora Mimari Konsol",
    shortLabel: "Mimari Konsol",
    subtitle: "4 Kapaklı Monolit Gövde · Çift Silindirik Kaide · Özel Cilalı Yüzey",
    aspectClass: "aspect-[7/5]",
    supportsCompare: true,
    variants: [
      {
        id: "original",
        label: "Doğal Traverten Taş",
        shortLabel: "Orijinal · Traverten",
        surfaceName: "Doğal Traverten Kaplama",
        fabricName: "Dikey Damar İşçiliği",
        lightingLabel: "Gündüz",
        swatchPrimary: "#DFD3C0",
        swatchSecondary: "#B89B72",
        image: "/images/studio/console-original.jpg",
        description: "Katalogdaki orijinal bej traverten monoblok yüzey ve heykelsi silindirik ayaklar.",
      },
      {
        id: "fume-ceviz",
        label: "Füme Amerikan Cevizi",
        shortLabel: "Füme Ceviz",
        surfaceName: "Füme Amerikan Cevizi",
        fabricName: "İpek Mat Mimari Vernik",
        lightingLabel: "Gündüz",
        swatchPrimary: "#4A3222",
        swatchSecondary: "#231810",
        image: "/images/studio/console-fume-ceviz.jpg",
        description: "Sıcak dikey ceviz hareleri ile nötr mimari duvarlarda zamansız derinlik etkisi.",
      },
      {
        id: "rosso-levanto",
        label: "Rosso Levanto Mermer",
        shortLabel: "Rosso Levanto",
        surfaceName: "Rosso Levanto Bordo Mermer",
        fabricName: "Parlak Lake / Taş Cila",
        lightingLabel: "Gündüz",
        swatchPrimary: "#5C1F28",
        swatchSecondary: "#E8D8D5",
        image: "/images/studio/console-rosso-levanto.jpg",
        description: "Koleksiyonluk bordo-mor damarlı mermer etkisiyle galeriden çıkmış gibi güçlü odak noktası.",
      },
      {
        id: "nero-aksam",
        label: "Nero Marquina Siyah",
        shortLabel: "Nero · Akşam",
        surfaceName: "Honlanmış Nero Marquina",
        fabricName: "Galeri Spot Aydınlatma",
        lightingLabel: "Akşam Loş",
        isEvening: true,
        swatchPrimary: "#1D1E22",
        swatchSecondary: "#D4AF37",
        image: "/images/studio/console-nero-evening.jpg",
        description: "Duvar yıkayıcı akşam spotları altında şampanya damarlı siyah mermerin dramatik duruşu.",
      },
    ],
    materialPins: [
      {
        id: "surface",
        code: "01",
        x: 48,
        y: 64,
        role: "surface",
        label: "4 Kapaklı Gövde",
      },
      {
        id: "fabric",
        code: "02",
        x: 70,
        y: 84,
        role: "fabric",
        label: "Silindirik Kaide",
      },
    ],
  },
  {
    id: "lounge",
    catalogTitle: "Klapalı Sedir & Masif Ceviz Orta Sehpa",
    label: "Sedir & Orta Sehpa",
    shortLabel: "Sedir & Sehpa",
    subtitle: "Gerçek Katalog Parçalarının Penthouse Ev Ortamı Uygulaması",
    aspectClass: "aspect-[16/9]",
    supportsCompare: false,
    variants: [
      {
        id: "original",
        label: "Doğal Ceviz + Krem Kadife",
        shortLabel: "Penthouse · Doğal",
        surfaceName: "Parçalı Masif Ceviz + Siyah X-Ayak",
        fabricName: "Krem Dikey Klapalı Kadife",
        lightingLabel: "Gündüz",
        swatchPrimary: "#C49A6C",
        swatchSecondary: "#EFE9DE",
        image: "/images/studio/lounge-penthouse.jpg",
        description:
          "Katalogdaki gerçek Geniş Klapalı Sedir ve Parçalı Ceviz Orta Sehpa'nın yüksek tavanlı çağdaş bir salondaki ölçek ve ışık yerleşimi.",
      },
    ],
    catalogSourceThumbs: [
      { label: "Geniş Klapalı Sedir", image: "/images/mobilya/sdr-genis-klapali.jpg" },
      { label: "Parçalı Ceviz Sehpa", image: "/images/mobilya/shp-parcali-ceviz.jpg" },
    ],
    materialPins: [
      {
        id: "fabric",
        code: "01",
        x: 42,
        y: 48,
        role: "fabric",
        label: "Geniş Klapalı Sedir",
      },
      {
        id: "surface",
        code: "02",
        x: 54,
        y: 71,
        role: "surface",
        label: "Masif Ceviz X-Sehpa",
      },
    ],
  },
];

export const STUDIO_JEWELRY_SETS: StudioJewelrySet[] = [
  {
    id: "ring",
    title: "2.40 ct GIA Aurora Tektaş Yüzük",
    shortLabel: "Aurora Tektaş",
    subtitle: "D Renk · VVS1 · Triple Excellent · 18K Şampanya Taç & Pavé Gövde",
    specBadge: "GIA Sertifikalı · 2.40 ct",
    aspectClass: "aspect-[16/9]",
    macroImage: "/images/studio/ring-aurora-studio.jpg",
    handImage: "/images/studio/ring-hand-editorial.jpg",
    handCaption: "18K Şampanya Taç & Platin Pavé Montür — Gerçek Elde Oran & Işık Sunumu",
    anatomyPins: [
      {
        id: "stone",
        code: "01",
        x: 42,
        y: 34,
        title: "2.40 ct Merkez Pırlanta",
        subtitle: "D Renk · VVS1 · Triple Excellent",
        detail: "Maksimum ateş ve ışık kırılımı (IOR 2.417) için ideal oranlarla kesilmiş sertifikalı doğal yuvarlak pırlanta.",
      },
      {
        id: "crown",
        code: "02",
        x: 35,
        y: 47,
        title: "6 Tırnaklı Şampanya Taç",
        subtitle: "18K Şampanya Altın Açık Galeri",
        detail: "Taşı yandan saran pah kırılmış 18K şampanya çerçeve ve el işçiliğiyle parlatılmış 6 zarif pençe tırnak.",
      },
      {
        id: "shank",
        code: "03",
        x: 42,
        y: 69,
        title: "Mikro-Pavé Omuz Gövde",
        subtitle: "El Mıhlamalı Yan Pırlantalar",
        detail: "Yüzüğün her açısından kesintisiz ışıltı sağlayan mikroskop altı kalibre pırlanta dizilimli ince gövde.",
      },
      {
        id: "liner",
        code: "04",
        x: 62,
        y: 56,
        title: "Platin 950 İç Halka",
        subtitle: "Comfort-Fit · GIA Lazer Mühür",
        detail: "Parmağa ipeksi oturuş sağlayan yuvarlatılmış iç profil ve mikro lazer kazımalı uluslararası sertifika kodu.",
      },
    ],
  },
  {
    id: "bracelet",
    title: "8.50 ct Imperial Su Yolu Bileklik",
    shortLabel: "Su Yolu Bileklik",
    subtitle: "E-F Renk · VS1 · 4 Tırnaklı Mafsallı Eklem & Çift Emniyetli Kilit",
    specBadge: "Sınırlı Üretim · 8.50 ct",
    aspectClass: "aspect-[16/9]",
    macroImage: "/images/studio/bracelet-studio.jpg",
    anatomyPins: [
      {
        id: "stones",
        code: "01",
        x: 56,
        y: 67,
        title: "8.50 ct Kalibre Taş Sırası",
        subtitle: "E-F Renk · VS1 Berraklık",
        detail: "Renk tonu ve çap toleransı tek tek eşleştirilmiş kesintisiz pırlanta dizisi.",
      },
      {
        id: "links",
        code: "02",
        x: 32,
        y: 36,
        title: "4 Tırnaklı Açık Sepet Yuva",
        subtitle: "Işık Geçirgen Mafsallı Yapı",
        detail: "Her taşın altından ışık almasını sağlayan ve bileği ipek gibi saran yüksek hassasiyetli eklemler.",
      },
      {
        id: "clasp",
        code: "03",
        x: 58,
        y: 37,
        title: "Çift Emniyetli Gizli Kilit",
        subtitle: "Kutu Kilit + Yan Güvenlik Mandalı",
        detail: "Çizgiyi bozmayan gömme kutu mekanizması ve açılmaya karşı çift taraflı yan emniyet tırnağı.",
      },
      {
        id: "rail",
        code: "04",
        x: 78,
        y: 55,
        title: "Anti-Burkulma İç Eksen",
        subtitle: "Özel Bilek Ölçüsü Ayarı",
        detail: "Taşların bilekte ters dönmesini engelleyen dengeli alt ağırlık ve hassas toleranslı pim bağlantıları.",
      },
    ],
  },
  {
    id: "emerald",
    title: "3.10 ct Nocturne Emerald Kesim",
    shortLabel: "Nocturne Emerald",
    subtitle: "D Renk · Internally Flawless (IF) · 950 Saf Platin Solitaire",
    specBadge: "Koleksiyon Parçası · IF",
    aspectClass: "aspect-[16/9]",
    macroImage: "/images/studio/emerald-ring-studio.jpg",
    anatomyPins: [
      {
        id: "table",
        code: "01",
        x: 45,
        y: 44,
        title: "3.10 ct Step-Cut Tabla",
        subtitle: "Ayna Efekti · IF İçsel Kusursuz",
        detail: "Basamaklı faset kesimiyle derin 'hall-of-mirrors' yansıması veren koleksiyonluk berraklıkta Emerald taş.",
      },
      {
        id: "prongs",
        code: "02",
        x: 42,
        y: 26,
        title: "4 Pençe Platin Tırnak",
        subtitle: "Kesik Köşe Koruyucu Mıhlama",
        detail: "Emerald kesimin hassas köşelerini zarifçe saran ve maksimum ışık açıklığı bırakan el dövmesi pençeler.",
      },
      {
        id: "band",
        code: "03",
        x: 61,
        y: 35,
        title: "950 Platin Monolit Gövde",
        subtitle: "Ayna Cila · Minimalist Form",
        detail: "Zamanla kararmayan yüksek yoğunluklu saf platin gövde, taşın berrak beyazlığını öne çıkarır.",
      },
      {
        id: "gallery",
        code: "04",
        x: 54,
        y: 74,
        title: "Alt Galeri & GIA Mühür",
        subtitle: "Dengeli Ağırlık Merkezi",
        detail: "Taşın parmakta dönmesini önleyen iç denge tasarımı ve sertifika seri numarası gravürü.",
      },
    ],
  },
];

export function mapModalFinishToRoomPack(
  surfaceId?: string,
  fabricId?: string
): RoomPackId {
  if (surfaceId === "rosso-levanto" || fabricId === "terracotta") {
    return "rosso-levanto";
  }
  if (surfaceId === "nero-marquina" || fabricId === "antrasit-bukle") {
    return "nero-aksam";
  }
  if (
    surfaceId === "fume-ceviz" ||
    fabricId === "vizon-kadife" ||
    fabricId === "taba-deri"
  ) {
    return "fume-ceviz";
  }
  return "original";
}

export function dispatchStudioPreset(detail: StudioPresetDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<StudioPresetDetail>("alple:studio", { detail }));
  const el = document.getElementById("studyo-3d");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}
