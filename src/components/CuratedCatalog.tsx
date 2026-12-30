"use client";

import { useState, useMemo, MouseEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  Check,
  Compass,
  LayoutGrid,
  MessageCircle,
  Palette,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import WorksWheel from "@/components/WorksWheel";
import { useCatalog } from "@/components/CatalogProvider";
import {
  CategoryId,
  FURNITURE_SUBCATEGORY_LABELS,
  FurnitureSubCategoryId,
  LuxuryProduct,
} from "@/data/catalog";
import {
  FURNITURE_FABRIC_PACKS,
  FURNITURE_SURFACE_PACKS,
  dispatchStudioPreset,
} from "@/data/finishPacks";

type FilterValue = "all" | CategoryId;
type SubFilterValue = "all" | FurnitureSubCategoryId;

const FILTER_TABS: { id: FilterValue; label: string }[] = [
  { id: "all", label: "Tümü" },
  { id: "pirlanta", label: "Pırlanta" },
  { id: "apple-mac", label: "Apple Mac" },
  { id: "mobilya", label: "Lüks Mobilya" },
];

const FURNITURE_SUB_TABS: { id: SubFilterValue; label: string }[] = [
  { id: "all", label: "Tüm Mobilya" },
  { id: "masa-takimlari", label: FURNITURE_SUBCATEGORY_LABELS["masa-takimlari"] },
  { id: "sandalyeler", label: FURNITURE_SUBCATEGORY_LABELS.sandalyeler },
  { id: "konsol-tv", label: FURNITURE_SUBCATEGORY_LABELS["konsol-tv"] },
  { id: "sehpa-zigon", label: FURNITURE_SUBCATEGORY_LABELS["sehpa-zigon"] },
  { id: "sedir-ozel", label: FURNITURE_SUBCATEGORY_LABELS["sedir-ozel"] },
];

const PAGE_SIZE = 12;

function LuxuryProductCard({
  product,
  index,
  onSelect,
}: {
  product: LuxuryProduct;
  index: number;
  onSelect: (p: LuxuryProduct) => void;
}) {
  const { siteConfig, getWhatsAppUrl } = useCatalog();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);
  const isStudio = product.imageStyle === "studio";

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const whatsappHref = getWhatsAppUrl(
    `Merhaba ${siteConfig.brandName} VIP Concierge, "${product.title}" (${product.subtitle}) hakkında fiyat ve özel sunum bilgisi almak istiyorum.`
  );

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: 0.6,
        delay: (index % 3) * 0.06,
        ease: [0.22, 1, 0.36, 1],
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative rounded-2xl border border-white/10 hover:border-[#d4af37]/40 bg-[#0b0b0f] overflow-hidden transition-colors duration-500 flex flex-col"
    >
      {/* Subtle mouse-following champagne gold spotlight */}
      <div
        className="pointer-events-none absolute -inset-px transition-opacity duration-500 z-10"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(360px circle at ${mousePos.x}px ${mousePos.y}px, rgba(212, 175, 55, 0.12), transparent 65%)`,
        }}
      />

      {/* Image Container: editorial full-bleed OR warm museum-ivory studio plinth */}
      <div
        onClick={() => onSelect(product)}
        className={`relative aspect-[16/11] overflow-hidden cursor-pointer ${
          isStudio
            ? "bg-gradient-to-b from-[#faf7f2] via-[#f4efe5] to-[#eae2d4]"
            : "bg-[#070709]"
        }`}
      >
        <img
          src={product.image}
          alt={product.title}
          loading="lazy"
          className={`w-full h-full transition-transform duration-700 ease-out group-hover:scale-105 ${
            isStudio
              ? "object-contain p-5 mix-blend-multiply"
              : "object-cover object-center"
          }`}
        />

        {isStudio ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#0b0b0f]/10 to-transparent" />
        ) : (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0b0f] via-transparent to-black/30" />
        )}

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-20">
          <span className="px-2.5 py-1 rounded-full bg-[#060608]/85 backdrop-blur-md border border-[#d4af37]/40 text-[9.5px] tracking-[0.14em] uppercase text-[#f3e3b3] shrink-0">
            {product.badge}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[#060608]/80 backdrop-blur-md border border-white/15 text-[9.5px] tracking-[0.1em] uppercase text-[#e5e0d6] truncate">
            {product.subCategoryLabel || product.categoryLabel}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="relative z-20 p-6 flex flex-col flex-1 justify-between space-y-5">
        <div className="space-y-2.5">
          <div className="text-[11px] tracking-[0.18em] uppercase text-[#d4af37]">
            {product.availability}
          </div>
          <h3
            onClick={() => onSelect(product)}
            className="font-serif-luxury text-xl sm:text-2xl font-normal text-[#f5f3ef] group-hover:text-[#f3e3b3] transition-colors cursor-pointer leading-snug"
          >
            {product.title}
          </h3>
          <p className="text-xs text-[#a8a29e] leading-relaxed">
            {product.subtitle}
          </p>
          {product.category === "mobilya" && (
            <div className="pt-1 flex items-center gap-2">
              <div className="flex items-center -space-x-1">
                {FURNITURE_SURFACE_PACKS.slice(0, 5).map((s) => (
                  <span
                    key={s.id}
                    className="w-3.5 h-3.5 rounded-full border border-[#0b0b0f] ring-1 ring-white/15"
                    style={{
                      background: `linear-gradient(135deg, ${s.hex} 55%, ${s.accent} 100%)`,
                    }}
                  />
                ))}
              </div>
              <span className="text-[10px] tracking-[0.12em] uppercase text-[#a8a29e]">
                Renk Paketleri · Stüdyo
              </span>
            </div>
          )}
        </div>

        {/* Footer Actions — No prices, VIP Concierge */}
        <div className="pt-4 border-t border-white/[0.07] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelect(product)}
            className="inline-flex items-center gap-1.5 text-xs tracking-[0.14em] uppercase text-[#d6d0c4] hover:text-[#f3e3b3] transition-colors cursor-pointer"
          >
            <span>İncele</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#d4af37]" />
          </button>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#d4af37]/12 hover:bg-[#d4af37] border border-[#d4af37]/40 text-[#f3e3b3] hover:text-[#060608] text-[11px] tracking-[0.14em] uppercase font-medium transition-all duration-300"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </motion.article>
  );
}

function ProductModal({
  product,
  onClose,
}: {
  product: LuxuryProduct | null;
  onClose: () => void;
}) {
  const { siteConfig, getWhatsAppUrl } = useCatalog();
  const [modalSurfaceId, setModalSurfaceId] = useState(
    FURNITURE_SURFACE_PACKS[1].id
  );
  const [modalFabricId, setModalFabricId] = useState(
    FURNITURE_FABRIC_PACKS[0].id
  );
  const isStudio = product?.imageStyle === "studio";
  const isFurniture = product?.category === "mobilya";
  const isDiamond = product?.category === "pirlanta";

  const surfacePack =
    FURNITURE_SURFACE_PACKS.find((s) => s.id === modalSurfaceId) ||
    FURNITURE_SURFACE_PACKS[0];
  const fabricPack =
    FURNITURE_FABRIC_PACKS.find((f) => f.id === modalFabricId) ||
    FURNITURE_FABRIC_PACKS[0];

  const resolvedRoomModel: "dining" | "console" | "lounge" =
    product?.subCategory === "konsol-tv"
      ? "console"
      : product?.subCategory === "sehpa-zigon" ||
        product?.subCategory === "sedir-ozel"
      ? "lounge"
      : "dining";

  const handleOpenIn3D = () => {
    if (!product) return;
    onClose();
    setTimeout(() => {
      if (isFurniture) {
        dispatchStudioPreset({
          studio: "mobilya",
          model: resolvedRoomModel,
          surfaceId: modalSurfaceId,
          fabricId: modalFabricId,
        });
      } else if (isDiamond) {
        const isBracelet =
          product.id.includes("tennis") ||
          product.title.toLowerCase().includes("bileklik");
        const isEmerald =
          product.id.includes("emerald") ||
          product.title.toLowerCase().includes("emerald");
        dispatchStudioPreset({
          studio: "pirlanta",
          piece: isBracelet ? "bracelet" : isEmerald ? "emerald" : "ring",
          jewelryMode: "macro",
        });
      }
    }, 120);
  };

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] bg-[#060608]/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={product.title}
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#d4af37]/35 bg-[#0b0b0f] shadow-[0_30px_100px_rgba(0,0,0,0.92)]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-[#060608]/80 border border-white/15 flex items-center justify-center text-[#d6d0c4] hover:text-[#f3e3b3] hover:border-[#d4af37]/50 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2">
              {/* Visual */}
              <div
                className={`relative aspect-[4/3] md:aspect-auto md:min-h-[400px] overflow-hidden ${
                  isStudio
                    ? "bg-gradient-to-b from-[#faf7f2] via-[#f4efe5] to-[#e9e1d2] flex items-center justify-center"
                    : "bg-[#060608]"
                }`}
              >
                <img
                  src={product.image}
                  alt={product.title}
                  className={
                    isStudio
                      ? "w-full h-full object-contain p-8 mix-blend-multiply"
                      : "w-full h-full object-cover object-center"
                  }
                />
                {!isStudio && (
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0f] via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-[#0b0b0f]/40" />
                )}
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#060608]/85 border border-[#d4af37]/35 text-[10px] tracking-[0.2em] uppercase text-[#f3e3b3]">
                  {product.badge}
                </span>
              </div>

              {/* Details */}
              <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="text-[11px] tracking-[0.22em] uppercase text-[#d4af37] pr-10">
                    {product.subCategoryLabel || product.categoryLabel} ·{" "}
                    {product.availability}
                  </div>
                  <h3 className="font-serif-luxury text-2xl sm:text-3xl text-[#f5f3ef] leading-tight">
                    {product.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#b3ada3] font-light leading-relaxed">
                    {product.description}
                  </p>

                  <div className="pt-2 space-y-2.5">
                    <div className="text-[11px] tracking-[0.18em] uppercase text-[#a8a29e]">
                      Öne Çıkan Özellikler
                    </div>
                    <ul className="space-y-2">
                      {product.specs.map((spec) => (
                        <li
                          key={spec}
                          className="flex items-start gap-2.5 text-xs text-[#e7e2d9]"
                        >
                          <Check className="w-3.5 h-3.5 text-[#d4af37] shrink-0 mt-0.5" />
                          <span>{spec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Interactive Furniture Finish / Color Change Packs */}
                  {isFurniture && (
                    <div className="pt-3 border-t border-white/10 space-y-3">
                      <div className="flex items-center justify-between text-[11px] tracking-[0.16em] uppercase text-[#d4af37]">
                        <span className="inline-flex items-center gap-1.5">
                          <Palette className="w-3.5 h-3.5" />
                          <span>Renk Değişim Paketleri</span>
                        </span>
                        <span className="text-[#f5f3ef] normal-case tracking-normal text-[11px]">
                          {surfacePack.shortName} · {fabricPack.shortName}
                        </span>
                      </div>

                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {FURNITURE_SURFACE_PACKS.map((s) => (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => setModalSurfaceId(s.id)}
                              title={s.name}
                              className={`w-6 h-6 rounded-full border transition-transform cursor-pointer ${
                                modalSurfaceId === s.id
                                  ? "scale-110 border-[#f5f3ef] ring-2 ring-[#d4af37]"
                                  : "border-white/25 hover:scale-105"
                              }`}
                              style={{
                                background: `linear-gradient(135deg, ${s.hex} 55%, ${s.accent} 100%)`,
                              }}
                            />
                          ))}
                          <span className="w-px h-4 bg-white/15 mx-1" />
                          {FURNITURE_FABRIC_PACKS.map((f) => (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => setModalFabricId(f.id)}
                              title={f.name}
                              className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                                modalFabricId === f.id
                                  ? "scale-110 border-[#f5f3ef] ring-2 ring-[#d4af37]"
                                  : "border-white/25 hover:scale-105"
                              }`}
                              style={{ backgroundColor: f.hex }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-white/10 space-y-2.5">
                  <div className="flex items-center gap-2 text-[11px] text-[#a8a29e]">
                    <ShieldCheck className="w-4 h-4 text-[#d4af37]" />
                    <span>
                      Ödeme altyapısı yerine birebir VIP Concierge fiyatlandırması
                    </span>
                  </div>

                  {(isFurniture || isDiamond) && (
                    <button
                      type="button"
                      onClick={handleOpenIn3D}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-[#d4af37]/45 bg-[#d4af37]/10 hover:bg-[#d4af37]/25 text-[#f3e3b3] text-xs tracking-[0.14em] uppercase font-medium transition-colors cursor-pointer"
                    >
                      <Box className="w-3.5 h-3.5" />
                      <span>
                        {isFurniture
                          ? "Ev Ortamında & Renk Paketleriyle Gör"
                          : "Makro Anatomi & Elde Gör"}
                      </span>
                    </button>
                  )}

                  <a
                    href={getWhatsAppUrl(
                      isFurniture
                        ? `Merhaba ${siteConfig.brandName} VIP Concierge, "${product.title}" (${product.subtitle}) ürünü için seçtiğim renk paketi: ${surfacePack.name} + ${fabricPack.name}. Güncel fiyat, ölçü ve teslimat bilgisi rica ediyorum.`
                        : `Merhaba ${siteConfig.brandName} VIP Concierge, "${product.title}" (${product.subtitle}) ürünü için güncel fiyat, sertifika ve teslimat bilgisi rica ediyorum.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#e5c77b] via-[#d4af37] to-[#b58e2f] text-[#060608] text-xs tracking-[0.16em] uppercase font-semibold hover:brightness-110 transition-all"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp VIP Danışman ile Görüş</span>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function CuratedCatalog() {
  const { products } = useCatalog();
  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");
  const [activeSubFilter, setActiveSubFilter] = useState<SubFilterValue>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"wheel" | "grid">("wheel");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedProduct, setSelectedProduct] =
    useState<LuxuryProduct | null>(null);

  // Category-level products
  const categoryProducts = useMemo(() => {
    if (activeFilter === "all") return products;
    return products.filter((item) => item.category === activeFilter);
  }, [products, activeFilter]);

  // Sub-category counts for Furniture
  const furnitureSubCounts = useMemo(() => {
    const mobItems = products.filter((p) => p.category === "mobilya");
    const counts: Record<SubFilterValue, number> = {
      all: mobItems.length,
      "masa-takimlari": 0,
      sandalyeler: 0,
      "konsol-tv": 0,
      "sehpa-zigon": 0,
      "sedir-ozel": 0,
    };
    for (const p of mobItems) {
      if (p.subCategory && p.subCategory in counts) {
        counts[p.subCategory] += 1;
      }
    }
    return counts;
  }, [products]);

  // Filtered products (sub-category + search)
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase("tr-TR");
    return categoryProducts.filter((item) => {
      if (
        activeFilter === "mobilya" &&
        activeSubFilter !== "all" &&
        item.subCategory !== activeSubFilter
      ) {
        return false;
      }
      if (!q) return true;
      const hay = `${item.title} ${item.subtitle} ${item.description} ${
        item.badge
      } ${item.subCategoryLabel || ""} ${item.specs.join(" ")}`.toLocaleLowerCase("tr-TR");
      return hay.includes(q);
    });
  }, [categoryProducts, activeFilter, activeSubFilter, searchQuery]);

  // Smart 3D Wheel curation: signature featured pieces keep the wheel spacious and silky-smooth
  const wheelItems = useMemo(() => {
    const featured = filteredProducts.filter((p) => p.featured);
    if (featured.length >= 3) return featured.slice(0, 16);
    return filteredProducts.slice(0, 12);
  }, [filteredProducts]);

  const paginatedGridItems = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount]
  );

  const remainingCount = Math.max(0, filteredProducts.length - paginatedGridItems.length);

  const handleCategoryChange = (next: FilterValue) => {
    setActiveFilter(next);
    setActiveSubFilter("all");
    setSearchQuery("");
    setVisibleCount(PAGE_SIZE);
  };

  const handleSubCategoryChange = (next: SubFilterValue) => {
    setActiveSubFilter(next);
    setVisibleCount(PAGE_SIZE);
    if (next !== "all" && viewMode === "wheel") {
      setViewMode("grid");
    }
  };

  return (
    <section
      id="koleksiyon"
      className="relative py-24 sm:py-32 border-t border-white/[0.06] bg-[#07070a]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-10"
        >
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] tracking-[0.26em] uppercase text-[#d4af37]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Seçkin Kürasyon Vitrini · {products.length} Parça</span>
            </div>
            <h2 className="font-serif-luxury text-3xl sm:text-5xl font-normal text-[#f5f3ef]">
              Özel Koleksiyon Parçaları.
            </h2>
            <p className="text-sm sm:text-base text-[#a8a29e] font-light">
              Fiyatlandırma ve özel sunum detayları için dilediğiniz parçayı
              inceleyip tek tıkla WhatsApp VIP danışmanınıza bağlanabilirsiniz.
            </p>
          </div>

          {/* Filter Tabs + View Mode Toggle */}
          <div className="flex flex-wrap items-center gap-3 max-w-full">
            <div className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-2xl sm:rounded-full border border-white/10 bg-[#0d0d12] max-w-full">
              {FILTER_TABS.map((tab) => {
                const isActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleCategoryChange(tab.id)}
                    className={`relative px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-[11px] sm:text-xs tracking-[0.1em] sm:tracking-[0.12em] uppercase whitespace-nowrap transition-colors cursor-pointer ${
                      isActive
                        ? "text-[#060608] font-semibold"
                        : "text-[#b3ada3] hover:text-[#f5f3ef]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeTabGold"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-[#e5c77b] to-[#d4af37]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* 3D Çark / Galeri Toggle */}
            <div className="inline-flex items-center gap-1 p-1 rounded-full border border-white/10 bg-[#0d0d12] shrink-0">
              <button
                type="button"
                onClick={() => setViewMode("wheel")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs tracking-[0.1em] uppercase whitespace-nowrap transition-colors cursor-pointer ${
                  viewMode === "wheel"
                    ? "bg-[#d4af37]/20 text-[#f3e3b3] border border-[#d4af37]/40 font-medium"
                    : "text-[#a8a29e] hover:text-[#f5f3ef] border border-transparent"
                }`}
              >
                <Compass className="w-3.5 h-3.5 text-[#d4af37]" />
                <span>3D Çark</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs tracking-[0.1em] uppercase whitespace-nowrap transition-colors cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-[#d4af37]/20 text-[#f3e3b3] border border-[#d4af37]/40 font-medium"
                    : "text-[#a8a29e] hover:text-[#f5f3ef] border border-transparent"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5 text-[#d4af37]" />
                <span>Galeri ({filteredProducts.length})</span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* Animated Furniture Sub-Categories & Gallery Search */}
        <AnimatePresence initial={false}>
          {(activeFilter === "mobilya" || viewMode === "grid") && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-white/[0.06]"
            >
              {activeFilter === "mobilya" ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  {FURNITURE_SUB_TABS.map((sub) => {
                    const isActive = activeSubFilter === sub.id;
                    const count = furnitureSubCounts[sub.id];
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => handleSubCategoryChange(sub.id)}
                        className={`relative px-3 py-1.5 rounded-full text-[11px] tracking-[0.08em] transition-colors cursor-pointer border ${
                          isActive
                            ? "text-[#f3e3b3] border-[#d4af37]/55 font-medium"
                            : "text-[#a8a29e] border-white/10 hover:text-[#f5f3ef] hover:border-white/25"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="activeSubTabGold"
                            transition={{
                              type: "spring",
                              stiffness: 400,
                              damping: 32,
                            }}
                            className="absolute inset-0 rounded-full bg-[#d4af37]/15"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          <span>{sub.label}</span>
                          <span className="text-[10px] text-[#d4af37]/80 font-mono">
                            {count}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="text-xs tracking-[0.16em] uppercase text-[#a8a29e]">
                  {filteredProducts.length} seçkin parça listeleniyor
                </div>
              )}

              {viewMode === "grid" && (
                <div className="relative w-full lg:w-80 shrink-0">
                  <Search className="w-3.5 h-3.5 text-[#d4af37]/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setVisibleCount(PAGE_SIZE);
                    }}
                    placeholder="Model, malzeme (ceviz, traverten) veya ölçü ara..."
                    className="w-full pl-9 pr-8 py-2 rounded-full bg-[#0d0d12] border border-white/10 focus:border-[#d4af37]/50 focus:outline-none text-xs text-[#f5f3ef] placeholder:text-[#78716c] transition-colors"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Aramayı temizle"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a8a29e] hover:text-[#f5f3ef] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* 3D Works Wheel or Grid Showcase */}
        {viewMode === "wheel" ? (
          <div className="space-y-5">
            <WorksWheel items={wheelItems} onInspect={setSelectedProduct} />

            {filteredProducts.length > wheelItems.length && (
              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#d4af37]/35 bg-[#0d0d12] hover:bg-[#d4af37] text-[#f3e3b3] hover:text-[#060608] text-xs tracking-[0.14em] uppercase font-medium transition-all duration-300 cursor-pointer"
                >
                  <span>
                    Tüm {filteredProducts.length} Parçayı Galeride İncele
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        ) : paginatedGridItems.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0b0b0f] py-16 px-6 text-center space-y-3">
            <p className="font-serif-luxury text-2xl text-[#f5f3ef]">
              Aramanızla eşleşen parça bulunamadı.
            </p>
            <p className="text-xs text-[#a8a29e]">
              Farklı bir anahtar kelime deneyebilir veya tüm filtreleri sıfırlayabilirsiniz.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveSubFilter("all");
              }}
              className="mt-2 inline-flex items-center gap-2 px-5 py-2 rounded-full border border-[#d4af37]/40 text-[#f3e3b3] hover:bg-[#d4af37] hover:text-[#060608] text-xs tracking-[0.14em] uppercase transition-colors cursor-pointer"
            >
              <span>Filtreleri Temizle</span>
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            <motion.div
              layout
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7"
            >
              {paginatedGridItems.map((product, index) => (
                <LuxuryProductCard
                  key={product.id}
                  product={product}
                  index={index}
                  onSelect={setSelectedProduct}
                />
              ))}
            </motion.div>

            {remainingCount > 0 && (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="inline-flex items-center gap-2.5 px-7 py-3 rounded-full border border-[#d4af37]/45 bg-[#0d0d12] hover:bg-[#d4af37] text-[#f3e3b3] hover:text-[#060608] text-xs tracking-[0.16em] uppercase font-medium transition-all duration-300 cursor-pointer"
                >
                  <span>
                    Daha Fazla Göster (+{Math.min(PAGE_SIZE, remainingCount)})
                  </span>
                  <span className="text-[10px] opacity-80 font-mono">
                    {paginatedGridItems.length} / {filteredProducts.length}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </section>
  );
}
