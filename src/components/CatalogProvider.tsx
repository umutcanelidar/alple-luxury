"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  LuxuryProduct,
  PRODUCTS,
  SITE_CONFIG,
  SiteConfig,
  buildWhatsAppUrl,
} from "@/data/catalog";

interface CatalogContextValue {
  siteConfig: SiteConfig;
  products: LuxuryProduct[];
  loading: boolean;
  refresh: () => Promise<void>;
  getWhatsAppUrl: (message: string) => string;
}

const CatalogContext = createContext<CatalogContextValue>({
  siteConfig: SITE_CONFIG,
  products: PRODUCTS,
  loading: false,
  refresh: async () => {},
  getWhatsAppUrl: (message: string) =>
    buildWhatsAppUrl(message, SITE_CONFIG.whatsappNumber),
});

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(SITE_CONFIG);
  const [products, setProducts] = useState<LuxuryProduct[]>(PRODUCTS);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/catalog", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        siteConfig?: SiteConfig;
        products?: LuxuryProduct[];
      };
      if (data.siteConfig) setSiteConfig(data.siteConfig);
      if (Array.isArray(data.products)) setProducts(data.products);
    } catch {
      // Keep fallback seed data if offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const getWhatsAppUrl = useCallback(
    (message: string) => buildWhatsAppUrl(message, siteConfig.whatsappNumber),
    [siteConfig.whatsappNumber]
  );

  return (
    <CatalogContext.Provider
      value={{ siteConfig, products, loading, refresh, getWhatsAppUrl }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog(): CatalogContextValue {
  return useContext(CatalogContext);
}
