import { FURNITURE_CATALOG_PRODUCTS } from "@/data/furnitureCatalog";

export type CategoryId = "pirlanta" | "apple-mac" | "mobilya";

export type FurnitureSubCategoryId =
  | "masa-takimlari"
  | "sandalyeler"
  | "konsol-tv"
  | "sehpa-zigon"
  | "sedir-ozel";

export const FURNITURE_SUBCATEGORY_LABELS: Record<FurnitureSubCategoryId, string> = {
  "masa-takimlari": "Masa & Yemek Takımları",
  sandalyeler: "Tasarım Sandalyeler",
  "konsol-tv": "TV Ünite & Konsollar",
  "sehpa-zigon": "Orta Sehpa & Zigon",
  "sedir-ozel": "Sedir & Özel Üretim",
};

export interface EditorialChapter {
  id: CategoryId;
  number: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  narrative: string;
  highlights: string[];
  image: string;
  whatsappMessage: string;
}

export interface LuxuryProduct {
  id: string;
  category: CategoryId;
  categoryLabel: string;
  subCategory?: FurnitureSubCategoryId;
  subCategoryLabel?: string;
  title: string;
  subtitle: string;
  badge: string;
  availability: string;
  specs: string[];
  description: string;
  image: string;
  imageStyle?: "editorial" | "studio";
  featured?: boolean;
}

export interface SiteConfig {
  brandName: string;
  domain: string;
  whatsappNumber: string;
  city: string;
  tagline: string;
}

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  pirlanta: "Pırlanta",
  "apple-mac": "Apple Mac",
  mobilya: "Lüks Mobilya",
};

export const SITE_CONFIG: SiteConfig = {
  brandName: "ALPLE",
  domain: "alple.com",
  // Müşterinizin gerçek WhatsApp numarasını ülke koduyla (başında + olmadan) buraya yazabilirsiniz. Örn: "905321234567"
  whatsappNumber: "905550000000",
  city: "İstanbul · Özel Randevu & VIP Concierge",
  tagline: "Nadir Olanın Tek Adresi.",
};

/**
 * Verilen mesaj metni ile önceden doldurulmuş WhatsApp VIP Concierge bağlantısı üretir.
 */
export function buildWhatsAppUrl(
  message: string,
  phoneNumber?: string
): string {
  const digits = (phoneNumber || SITE_CONFIG.whatsappNumber).replace(/\D/g, "");
  return `https://wa.me/${digits || SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    message
  )}`;
}

export const CHAPTERS: EditorialChapter[] = [
  {
    id: "pirlanta",
    number: "01",
    eyebrow: "HAUTE JOAILLERIE · GIA SERTİFİKALI",
    title: "Işığı Hapseden Zamansız Pırlantalar.",
    subtitle: "D-E Renk · Flawless & VVS1 Saflık",
    narrative:
      "Her biri uluslararası GIA sertifikalı, kusursuz oranlarla kesilmiş tektaşlar ve kişiye özel tasarım mücevherler. Koleksiyonluk nadir taşlar yalnızca birebir VIP danışmanlık ve özel sunum ile sunulur.",
    highlights: [
      "Uluslararası GIA & HRD Orijinallik Sertifikası",
      "18K Beyaz, Sarı ve Şampanya Altın Montür",
      "Özel Kurye & Kapalı Kasa VIP Teslimat",
    ],
    image: "/images/diamond-editorial.jpg",
    whatsappMessage:
      "Merhaba ALPLE VIP Concierge, GIA sertifikalı pırlanta koleksiyonunuz hakkında özel sunum ve fiyat bilgisi almak istiyorum.",
  },
  {
    id: "apple-mac",
    number: "02",
    eyebrow: "ÖZEL KONFİGÜRASYON · PRO MÜHENDİSLİK",
    title: "Gücün En Asil Hâli: Özel Seri Apple Mac.",
    subtitle: "M4 Max & Ultra · Kapalı Kutu Sıfır Güvence",
    narrative:
      "Stüdyolar, yöneticiler ve yaratıcı profesyoneller için özel olarak tedarik edilen yüksek bellekli MacBook Pro ve Mac Studio serileri. Resmi garanti, kurumsal fatura ve aynı gün İstanbul içi VIP teslimat.",
    highlights: [
      "Özel CTO (Configure-To-Order) Yüksek RAM & SSD",
      "Resmi Apple Türkiye & Global Garanti Güvencesi",
      "Aynı Gün Özel Kurye ile Kuruluma Hazır Teslim",
    ],
    image: "/images/apple-mac-editorial.jpg",
    whatsappMessage:
      "Merhaba ALPLE VIP Concierge, özel konfigürasyon Apple Mac serileriniz için güncel stok ve teklif almak istiyorum.",
  },
  {
    id: "mobilya",
    number: "03",
    eyebrow: "MİMARİ KOLEKSİYON · MASA, SANDALYE, KONSOL & MASİF",
    title: "Mekânın Merkezinde Heykelsi Mobilyalar.",
    subtitle: "İtalyan Mermer · Ceviz & Kestane · Bukle & Hazeran",
    narrative:
      "Tek parça mermer ve traverten yemek masalarından el işçiliği tasarım sandalyelere, masif ceviz konsol & TV ünitelerinden orta sehpa ve özel ölçü sedirlere uzanan eksiksiz mimari mobilya seçkisi.",
    highlights: [
      "Traverten, Calacatta Mermer ve Fırınlanmış Masif Ceviz",
      "Özel Ölçü, Kumaş Kartelası ve Yüzey Cilası Seçenekleri",
      "Profesyonel Mimari Kurulum ve Yerinde Montaj",
    ],
    image: "/images/luxury-table-editorial.jpg",
    whatsappMessage:
      "Merhaba ALPLE VIP Concierge, lüks mobilya koleksiyonunuz (yemek takımları, sandalyeler, konsol, sehpa ve özel sedir) hakkında ölçü ve fiyat bilgisi almak istiyorum.",
  },
];

const CORE_PRODUCTS: LuxuryProduct[] = [
  // Pırlanta (3)
  {
    id: "diamond-aurora-solitaire",
    category: "pirlanta",
    categoryLabel: "Pırlanta",
    title: "2.40 ct GIA Aurora Tektaş Yüzük",
    subtitle: "D Renk · VVS1 · Excellent Cut · 18K Altın",
    badge: "GIA Sertifikalı",
    availability: "Özel Sunum & VIP Randevu",
    specs: [
      "2.40 Karat Yuvarlak Kesim Doğal Pırlanta",
      "D Renk (En Üst Beyazlık) · VVS1 Berraklık",
      "Triple Excellent Kesim, Cila ve Simetri",
      "18K Şampanya Altın / Platin Seçeneği",
    ],
    description:
      "Işığı maksimum parlaklıkla kıran Triple Excellent kesime sahip bu nadide tektaş, uluslararası GIA sertifikası ve mühürlü özel kutusuyla birebir VIP sunum eşliğinde teslim edilir.",
    image: "/images/diamond-editorial.jpg",
    imageStyle: "editorial",
    featured: true,
  },
  {
    id: "diamond-obsidian-tennis",
    category: "pirlanta",
    categoryLabel: "Pırlanta",
    title: "8.50 ct Imperial Su Yolu Bileklik",
    subtitle: "E-F Renk · VS1 · El İşçiliği Kilit",
    badge: "Sınırlı Üretim",
    availability: "Stokta · Özel Kasa Teslimat",
    specs: [
      "Toplam 8.50 Karat Kalibre Pırlanta",
      "E-F Renk · VS1 Yüksek Berraklık",
      "Görünmez Çift Emniyetli Gizli Kilit Mekanizması",
      "Özel Ölçüye Göre Bilek Ayarı Dahil",
    ],
    description:
      "Bileği ipek gibi saran esnek eklem yapısı ve kesintisiz ışık çizgisiyle klasik su yolu formunun en rafine yorumu.",
    image: "/images/studio/bracelet-studio.jpg",
    imageStyle: "editorial",
    featured: true,
  },
  {
    id: "diamond-nocturne-emerald",
    category: "pirlanta",
    categoryLabel: "Pırlanta",
    title: "3.10 ct Nocturne Emerald Kesim Yüzük",
    subtitle: "D Renk · IF (Kusursuz) · Platin 950",
    badge: "Koleksiyon Parçası",
    availability: "Özel Sipariş & VIP Sunum",
    specs: [
      "3.10 Karat Step-Cut Emerald Kesim",
      "Internally Flawless (IF) — İçsel Kusursuz",
      "950 Saf Platin El Dövmesi Montür",
      "Lazer Kazımalı GIA Seri Numarası",
    ],
    description:
      "Basamaklı kesimiyle derin bir ayna efekti sunan Emerald form, IF saflık derecesiyle yalnızca seçkin koleksiyonlar için tedarik edilmektedir.",
    image: "/images/studio/emerald-ring-studio.jpg",
    imageStyle: "editorial",
    featured: true,
  },

  // Apple Mac (3)
  {
    id: "mac-mbp-16-m4max",
    category: "apple-mac",
    categoryLabel: "Apple Mac",
    title: "MacBook Pro 16\" M4 Max · Uzay Siyahı",
    subtitle: "16-Çekirdek CPU · 64GB RAM · 2TB SSD",
    badge: "VIP Özel Stok",
    availability: "Stokta · Aynı Gün Teslimat",
    specs: [
      "Apple M4 Max (16-Core CPU / 40-Core GPU)",
      "64 GB Birleşik Bellek · 2 TB Ultra Hızlı SSD",
      "16.2\" Liquid Retina XDR Nano-Texture Ekran",
      "Türkçe Q Klavye · Sıfır Kapalı Kutu",
    ],
    description:
      "Anodize Uzay Siyahı gövdesiyle parmak izi tutmayan yapı ve en ağır 8K prodüksiyon iş yüklerini sessizce yöneten özel konfigürasyon.",
    image: "/images/apple-mac-editorial.jpg",
    imageStyle: "editorial",
    featured: true,
  },
  {
    id: "mac-studio-ultra",
    category: "apple-mac",
    categoryLabel: "Apple Mac",
    title: "Mac Studio M2 Ultra · Stüdyo Amiral Gemisi",
    subtitle: "24-Çekirdek CPU · 128GB RAM · 4TB SSD",
    badge: "Özel CTO",
    availability: "Stokta · Kurumsal Fatura",
    specs: [
      "Apple M2 Ultra (24-Core CPU / 76-Core GPU)",
      "128 GB Birleşik Bellek · 4 TB NVMe SSD",
      "8 Adede Kadar 6K Pro Display XDR Desteği",
      "Resmi Apple Garantili · Özel Kurye",
    ],
    description:
      "Mimari render, yapay zekâ modelleme ve üst düzey ses/video stüdyoları için sınırsız işlem gücünü kompakt alüminyum gövdede toplar.",
    image: "/images/apple-mac-editorial.jpg",
    imageStyle: "editorial",
    featured: true,
  },
  {
    id: "mac-pro-executive-set",
    category: "apple-mac",
    categoryLabel: "Apple Mac",
    title: "Executive Pro Set: MacBook Pro 14\" + Studio Display",
    subtitle: "M4 Pro · 48GB RAM · 5K Nano-Texture Ekran",
    badge: "Yönetici Paketi",
    availability: "Stokta · Yerinde Kurulum",
    specs: [
      "MacBook Pro 14\" M4 Pro (48 GB RAM / 1 TB SSD)",
      "Apple Studio Display 27\" 5K Retina Nano-Texture",
      "Space Black Magic Keyboard & Trackpad Seti",
      "Aynı Gün VIP Teslimat ve Masa Kurulumu",
    ],
    description:
      "Yönetici ofisleri ve mimari çalışma alanları için eksiksiz, tek kabloyla bağlanan estetik Apple masaüstü ekosistemi.",
    image: "/images/apple-mac-editorial.jpg",
    imageStyle: "editorial",
    featured: true,
  },

  // Lüks Mobilya & Masa — İmza Parçalar (3)
  {
    id: "table-calacatta-viola",
    category: "mobilya",
    categoryLabel: "Lüks Mobilya",
    subCategory: "masa-takimlari",
    subCategoryLabel: "Masa & Yemek Takımları",
    title: "Calacatta Viola Monolit Yemek Masası",
    subtitle: "İtalyan Mermer · Fırçalanmış Şampanya Pirinç",
    badge: "Mimari Tasarım",
    availability: "Özel Ölçü & Yerinde Montaj",
    specs: [
      "280 x 115 cm Tek Parça İtalyan Calacatta Viola Mermer",
      "Leke Tutmaz İpek Mat İtalyan Koruyucu Cila",
      "El İşçiliği Masif Pirinç Silindir Ayaklar",
      "8–10 Kişilik Geniş Oturum Ergonomisi",
    ],
    description:
      "Bordo ve koyu antrasit damarların dramatik uyumuyla mekânın odak noktası hâline gelen, her biri doğada tek olan heykelsi yemek masası.",
    image: "/images/luxury-table-editorial.jpg",
    imageStyle: "editorial",
    featured: true,
  },
  {
    id: "table-smoked-walnut-exec",
    category: "mobilya",
    categoryLabel: "Lüks Mobilya",
    subCategory: "masa-takimlari",
    subCategoryLabel: "Masa & Yemek Takımları",
    title: "Noir Füme Ceviz & Deri Yönetici Masası",
    subtitle: "Amerikan Cevizi · İtalyan Saddle Deri · Gizli Kablo",
    badge: "Özel Sipariş",
    availability: "Özel Üretim · 3 Hafta",
    specs: [
      "240 x 100 cm Fırınlanmış Füme Amerikan Cevizi",
      "El Dikişi Tam Sırçalı İtalyan Deri Sümen Alanı",
      "Pirinç Kapaklı Entegre Kablo & Güç Havuzu",
      "Apple Mac Ekosistemiyle Tam Görsel Uyum",
    ],
    description:
      "Modern yönetici ofisleri ve özel çalışma odaları için tasarlanan, gizli teknoloji kanallarına sahip sıcak ama otoriter mimari masa.",
    image: "/images/luxury-table-editorial.jpg",
    imageStyle: "editorial",
    featured: true,
  },
  {
    id: "table-nero-marquina-console",
    category: "mobilya",
    categoryLabel: "Lüks Mobilya",
    subCategory: "masa-takimlari",
    subCategoryLabel: "Masa & Yemek Takımları",
    title: "Nero Marquina & Bronz Toplantı Masası",
    subtitle: "320 cm Özel Boy · Bronz Şerit İnley Detay",
    badge: "Bespoke Seri",
    availability: "Özel Sunum & Mimari Keşif",
    specs: [
      "320 x 125 cm İspanyol Nero Marquina Siyah Mermer",
      "Gömme Fırçalanmış Bronz Çizgi İnley İşçiliği",
      "Akustik Dengeli Çelik İç İskeletli Ayak Sistemi",
      "İstanbul İçi Ücretsiz Mimari Keşif & Kurulum",
    ],
    description:
      "Derin siyah taşın içindeki beyaz damarlarla kontrast yaratan bronz çizgiler, yönetim kurulu odalarına ve penthouse yemek alanlarına imza atar.",
    image: "/images/luxury-table-editorial.jpg",
    imageStyle: "editorial",
    featured: true,
  },
];

export const PRODUCTS: LuxuryProduct[] = [
  ...CORE_PRODUCTS,
  ...FURNITURE_CATALOG_PRODUCTS,
];
