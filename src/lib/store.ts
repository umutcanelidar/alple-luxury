import fs from "fs/promises";
import path from "path";
import {
  CATEGORY_LABELS,
  CategoryId,
  LuxuryProduct,
  PRODUCTS,
  SITE_CONFIG,
  SiteConfig,
} from "@/data/catalog";

export interface StoreData {
  siteConfig: SiteConfig;
  products: LuxuryProduct[];
}

export const DATA_DIR = path.join(process.cwd(), "data");
export const STORE_FILE_PATH = path.join(DATA_DIR, "store.json");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

export const DEFAULT_CATEGORY_IMAGES: Record<CategoryId, string> = {
  pirlanta: "/images/diamond-editorial.jpg",
  "apple-mac": "/images/apple-mac-editorial.jpg",
  mobilya: "/images/luxury-table-editorial.jpg",
};

async function ensureDirs(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

export async function readStore(): Promise<StoreData> {
  try {
    const raw = await fs.readFile(STORE_FILE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      siteConfig: {
        ...SITE_CONFIG,
        ...(parsed.siteConfig || {}),
      },
      products:
        Array.isArray(parsed.products) && parsed.products.length > 0
          ? parsed.products
          : PRODUCTS,
    };
  } catch {
    // Vercel read-only filesystem fallback — never throw or attempt disk write during reads
    return {
      siteConfig: SITE_CONFIG,
      products: PRODUCTS,
    };
  }
}

export async function writeStore(data: StoreData): Promise<void> {
  await ensureDirs();
  const tmpPath = `${STORE_FILE_PATH}.${Date.now()}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), "utf-8");
  await fs.rename(tmpPath, STORE_FILE_PATH);
}

function slugifyId(title: string): string {
  const trMap: Record<string, string> = {
    ç: "c",
    ğ: "g",
    ı: "i",
    ö: "o",
    ş: "s",
    ü: "u",
    Ç: "c",
    Ğ: "g",
    İ: "i",
    Ö: "o",
    Ş: "s",
    Ü: "u",
  };
  const clean = title
    .split("")
    .map((ch) => trMap[ch] || ch)
    .join("")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `${clean || "urun"}-${Date.now().toString(36)}`;
}

export interface ProductInput {
  category: CategoryId;
  title: string;
  subtitle: string;
  badge: string;
  availability: string;
  specs: string[];
  description: string;
  image?: string;
}

export async function addProduct(input: ProductInput): Promise<{
  product: LuxuryProduct;
  products: LuxuryProduct[];
}> {
  const store = await readStore();
  const category = input.category;
  const product: LuxuryProduct = {
    id: slugifyId(input.title),
    category,
    categoryLabel: CATEGORY_LABELS[category],
    title: input.title.trim(),
    subtitle: input.subtitle.trim() || "Özel Kürasyon",
    badge: input.badge.trim() || "VIP Seçki",
    availability: input.availability.trim() || "Özel Sunum & VIP Randevu",
    specs: input.specs.map((s) => s.trim()).filter(Boolean),
    description: input.description.trim(),
    image: input.image?.trim() || DEFAULT_CATEGORY_IMAGES[category],
  };

  const products = [product, ...store.products];
  await writeStore({ ...store, products });
  return { product, products };
}

export async function updateProduct(
  id: string,
  input: ProductInput
): Promise<{ product: LuxuryProduct; products: LuxuryProduct[] } | null> {
  const store = await readStore();
  const index = store.products.findIndex((p) => p.id === id);
  if (index === -1) return null;

  const existing = store.products[index];
  const category = input.category;
  const updated: LuxuryProduct = {
    id,
    category,
    categoryLabel: CATEGORY_LABELS[category],
    ...(existing.subCategory ? { subCategory: existing.subCategory } : {}),
    ...(existing.subCategoryLabel ? { subCategoryLabel: existing.subCategoryLabel } : {}),
    ...(existing.featured !== undefined ? { featured: existing.featured } : {}),
    ...(existing.imageStyle ? { imageStyle: existing.imageStyle } : {}),
    title: input.title.trim(),
    subtitle: input.subtitle.trim() || "Özel Kürasyon",
    badge: input.badge.trim() || "VIP Seçki",
    availability: input.availability.trim() || "Özel Sunum & VIP Randevu",
    specs: input.specs.map((s) => s.trim()).filter(Boolean),
    description: input.description.trim(),
    image: input.image?.trim() || DEFAULT_CATEGORY_IMAGES[category],
  };

  const products = [...store.products];
  products[index] = updated;
  await writeStore({ ...store, products });
  return { product: updated, products };
}

export async function deleteProduct(id: string): Promise<{
  deleted: boolean;
  products: LuxuryProduct[];
}> {
  const store = await readStore();
  const next = store.products.filter((p) => p.id !== id);
  if (next.length === store.products.length) {
    return { deleted: false, products: store.products };
  }
  await writeStore({ ...store, products: next });
  return { deleted: true, products: next };
}

export async function updateSiteConfig(
  partial: Partial<SiteConfig>
): Promise<SiteConfig> {
  const store = await readStore();
  const nextConfig: SiteConfig = {
    brandName: partial.brandName?.trim() || store.siteConfig.brandName,
    domain: partial.domain?.trim() || store.siteConfig.domain,
    whatsappNumber:
      partial.whatsappNumber?.replace(/\D/g, "") ||
      store.siteConfig.whatsappNumber,
    city: partial.city?.trim() || store.siteConfig.city,
    tagline: partial.tagline?.trim() || store.siteConfig.tagline,
  };
  await writeStore({ ...store, siteConfig: nextConfig });
  return nextConfig;
}
