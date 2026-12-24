"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  MessageCircle,
} from "lucide-react";
import { LuxuryProduct } from "@/data/catalog";
import { useCatalog } from "@/components/CatalogProvider";

interface WorksWheelProps {
  items: LuxuryProduct[];
  onInspect: (product: LuxuryProduct) => void;
}

export default function WorksWheel({ items, onInspect }: WorksWheelProps) {
  const { siteConfig, getWhatsAppUrl } = useCatalog();
  const [mode, setMode] = useState<"ring" | "drum">("ring");
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(1280);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);

  // Sync responsive geometry on resize
  useEffect(() => {
    const updateSize = () => setViewportWidth(window.innerWidth);
    updateSize();
    window.addEventListener("resize", updateSize, { passive: true });
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Safely reset index/mode when filtered items change
  useEffect(() => {
    setActiveIndex(0);
    if (items.length <= 3) {
      setMode("drum");
    } else {
      setMode("ring");
    }
  }, [items.length]);

  const isMobile = viewportWidth < 768;
  const isDesktop = viewportWidth >= 1024;

  const count = items.length;
  const safeIndex = count > 0 ? Math.min(activeIndex, count - 1) : 0;
  const activeItem = items[safeIndex];

  // Responsive card dimensions & ring radius
  const cardWidth = isDesktop ? 400 : isMobile ? 236 : 330;
  const cardHeight = isDesktop ? 276 : isMobile ? 162 : 228;
  const ringScale = isDesktop ? 0.42 : isMobile ? 0.36 : 0.4;
  const ringRadius = isDesktop ? 210 : isMobile ? 98 : 175;

  const goNext = () => {
    if (count === 0) return;
    if (mode === "ring") {
      setMode("drum");
      setActiveIndex(0);
      return;
    }
    setActiveIndex((prev) => (prev + 1 < count ? prev + 1 : 0));
  };

  const goPrev = () => {
    if (count === 0) return;
    if (mode === "ring") {
      setMode("drum");
      setActiveIndex(count - 1);
      return;
    }
    setActiveIndex((prev) => (prev - 1 >= 0 ? prev - 1 : count - 1));
  };

  const handleSelectIndex = (index: number) => {
    setActiveIndex(index);
    setMode("drum");
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStart.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerStart.current) return;
    const dx = e.clientX - pointerStart.current.x;
    const dy = e.clientY - pointerStart.current.y;
    pointerStart.current = null;

    // Horizontal swipe works cleanly on mobile without interfering with vertical page scroll;
    // vertical drag works cleanly on desktop when dragging inside the stage.
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goNext();
      else goPrev();
      return;
    }
    if (isDesktop && Math.abs(dy) > 42 && Math.abs(dy) > Math.abs(dx)) {
      if (dy < 0) goNext();
      else goPrev();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "Escape" && mode === "drum" && count > 3) {
      setMode("ring");
    }
  };

  if (count === 0 || !activeItem) return null;

  const activeWhatsAppHref = getWhatsAppUrl(
    `Merhaba ${siteConfig.brandName} VIP Concierge, "${activeItem.title}" (${activeItem.subtitle}) hakkında fiyat ve özel sunum bilgisi almak istiyorum.`
  );

  return (
    <div className="space-y-5">
      {/* Main 3D Interactive Wheel Stage */}
      <div
        role="region"
        aria-label="ALPLE 3D Koleksiyon Çarkı"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        style={{
          perspective: isMobile ? "650px" : "920px",
          touchAction: "pan-y",
        }}
        className="relative w-full h-[460px] sm:h-[540px] lg:h-[640px] rounded-3xl border border-white/10 bg-[#09090d] overflow-hidden select-none focus:outline-none focus-visible:border-[#d4af37]/50 cursor-grab active:cursor-grabbing"
      >
        {/* Subtle radial spotlight behind center stage */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(212,175,55,0.09),transparent_65%)]" />

        {/* ============================================================
            RING MODE CENTER LABEL (fades out cleanly in Drum mode)
           ============================================================ */}
        <AnimatePresence>
          {mode === "ring" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.35 }}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center pointer-events-none px-4 -translate-y-4"
            >
              <span className="text-[10px] sm:text-[11px] tracking-[0.28em] uppercase text-[#d4af37] mb-1">
                Kürasyon
              </span>
              <div className="font-serif-luxury text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-[#f5f3ef]">
                {siteConfig.brandName}{" "}
                <span className="italic gold-gradient-text">Seçkisi</span>
              </div>
              <button
                type="button"
                onClick={() => handleSelectIndex(0)}
                className="pointer-events-auto mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#d4af37]/45 bg-[#0e0e14]/90 hover:bg-[#d4af37] text-[#f3e3b3] hover:text-[#060608] text-[11px] tracking-[0.16em] uppercase font-medium transition-all duration-300 cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Çarkı Başlat</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ============================================================
            DESKTOP LEFT INFO PANEL (Visible in Drum mode at lg+)
           ============================================================ */}
        <AnimatePresence mode="wait">
          {mode === "drum" && (
            <motion.div
              key={activeItem.id}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="hidden lg:flex flex-col justify-center absolute left-8 xl:left-12 top-1/2 -translate-y-1/2 z-40 max-w-[270px] xl:max-w-[300px] space-y-4 pointer-events-auto"
            >
              <div className="space-y-2">
                <span className="inline-block px-2.5 py-1 rounded-full border border-[#d4af37]/35 bg-[#d4af37]/10 text-[10px] tracking-[0.2em] uppercase text-[#f3e3b3]">
                  {activeItem.categoryLabel} · {activeItem.badge}
                </span>
                <h3 className="font-serif-luxury text-3xl xl:text-4xl font-normal text-[#f5f3ef] leading-[1.12]">
                  {activeItem.title}
                </h3>
                <p className="text-xs text-[#a8a29e] leading-relaxed">
                  {activeItem.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onInspect(activeItem)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/15 bg-white/[0.04] hover:border-[#d4af37]/50 text-[#f5f3ef] text-[11px] tracking-[0.14em] uppercase transition-colors cursor-pointer"
                >
                  <span>İncele</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#d4af37]" />
                </button>

                <a
                  href={activeWhatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#e5c77b] to-[#d4af37] text-[#060608] text-[11px] tracking-[0.14em] uppercase font-semibold hover:brightness-110 transition-all"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ============================================================
            DESKTOP TOP-RIGHT COLLECTION INDEX LIST (<ol>)
           ============================================================ */}
        <ol
          aria-label="Koleksiyon İndeksi"
          className="hidden lg:flex flex-col items-end absolute top-7 right-7 z-40 space-y-1 text-right"
        >
          {items.map((item, idx) => {
            const isActive = mode === "drum" && idx === safeIndex;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleSelectIndex(idx)}
                  className={`text-xs transition-all duration-200 cursor-pointer max-w-[270px] truncate ${
                    isActive
                      ? "text-[#f3e3b3] font-medium translate-x-0"
                      : "text-[#78726a] hover:text-[#d6d0c4]"
                  }`}
                >
                  {String(idx + 1).padStart(2, "0")} · {item.title}
                </button>
              </li>
            );
          })}
        </ol>

        {/* ============================================================
            3D TRANSFORM CARDS LAYER (Ring <-> 3D Drum Carousel)
           ============================================================ */}
        <div
          role="listbox"
          aria-label="Ürün Çarkı"
          style={{ transformStyle: "preserve-3d" }}
          className="absolute inset-0 z-10 flex items-center justify-center"
        >
          {items.map((item, idx) => {
            const angleStep = 360 / count;
            const offset = idx - safeIndex;
            const isVisibleInDrum = Math.abs(offset) <= 1;

            // Compute target transform depending on mode
            let x = 0;
            let y = 0;
            let rotateZ = 0;
            let rotateX = 0;
            let scale = 1;
            let opacity = 1;
            let zIndex = 10;

            if (mode === "ring") {
              // Flat 2D circular ring around center label (shifted slightly upward clear of bottom bar)
              const rad = ((idx * angleStep - 90) * Math.PI) / 180;
              x = Math.cos(rad) * ringRadius;
              y = Math.sin(rad) * ringRadius - 18;
              rotateZ = idx * angleStep;
              scale = ringScale;
              opacity = 0.92;
              zIndex = 10 + idx;
            } else {
              // 3D Drum Carousel: center active, curve ±1 neighbors
              if (offset === 0) {
                x = isDesktop ? 40 : 0;
                y = isMobile ? -12 : -10;
                scale = 1;
                opacity = 1;
                zIndex = 30;
              } else if (isVisibleInDrum) {
                x = isDesktop ? -55 : 0;
                y = offset * (isMobile ? 168 : isDesktop ? 235 : 195);
                rotateX = offset * -38;
                scale = isMobile ? 0.66 : 0.76;
                opacity = isMobile ? 0.34 : 0.42;
                zIndex = 18;
              } else {
                // Hidden off-stage items stay smoothly collapsed behind
                x = isDesktop ? -90 : 0;
                y = offset > 0 ? 320 : -320;
                rotateX = offset > 0 ? -65 : 65;
                scale = 0.5;
                opacity = 0;
                zIndex = 1;
              }
            }

            const isActiveCard = mode === "drum" && offset === 0;

            return (
              <motion.div
                key={item.id}
                role="option"
                aria-selected={isActiveCard}
                initial={false}
                animate={{
                  x,
                  y,
                  rotateZ,
                  rotateX,
                  scale,
                  opacity,
                }}
                transition={{
                  type: "spring",
                  stiffness: 170,
                  damping: 24,
                  mass: 0.75,
                }}
                style={{
                  width: cardWidth,
                  height: cardHeight,
                  zIndex,
                  pointerEvents:
                    mode === "ring" || isVisibleInDrum ? "auto" : "none",
                }}
                onClick={() => {
                  if (mode === "ring" || offset !== 0) {
                    handleSelectIndex(idx);
                  } else {
                    onInspect(item);
                  }
                }}
                className={`absolute group rounded-2xl overflow-hidden border transition-shadow duration-300 cursor-pointer ${
                  isActiveCard
                    ? "border-[#d4af37]/55 shadow-[0_28px_80px_rgba(0,0,0,0.85),0_0_32px_rgba(212,175,55,0.14)]"
                    : "border-white/15 hover:border-[#d4af37]/45 shadow-[0_18px_40px_rgba(0,0,0,0.65)]"
                } bg-[#0e0e13]`}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  draggable={false}
                  className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060608]/85 via-transparent to-black/25" />

                {/* Subtle Badge & Action Pill on Active Card */}
                {isActiveCard && (
                  <>
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#060608]/80 backdrop-blur-md border border-[#d4af37]/40 text-[10px] tracking-[0.16em] uppercase text-[#f3e3b3]">
                      {item.badge}
                    </span>
                    <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#060608]/85 backdrop-blur-md border border-[#d4af37]/45 text-[11px] tracking-[0.12em] uppercase text-[#f3e3b3] opacity-95 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-300">
                      <span>İncele</span>
                      <ArrowUpRight className="w-3 h-3 text-[#d4af37]" />
                    </span>
                  </>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* ============================================================
            BOTTOM CONTROL BAR (Touch & Mouse Navigation + Ring Toggle)
           ============================================================ */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 rounded-full border border-white/15 bg-[#0a0a0f]/88 backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.6)]">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Önceki Ürün"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full hover:bg-white/10 text-[#e7e2d9] text-[11px] tracking-[0.12em] uppercase transition-colors cursor-pointer"
          >
            {isMobile ? (
              <ChevronLeft className="w-3.5 h-3.5 text-[#d4af37]" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5 text-[#d4af37]" />
            )}
            <span className="hidden sm:inline">Önceki</span>
          </button>

          <span className="text-[11px] font-mono tabular-nums text-[#f3e3b3] px-1.5 whitespace-nowrap shrink-0">
            {mode === "ring"
              ? `${count} Parça`
              : `${String(safeIndex + 1).padStart(2, "0")} / ${String(
                  count
                ).padStart(2, "0")}`}
          </span>

          {count > 3 && (
            <button
              type="button"
              onClick={() => setMode(mode === "ring" ? "drum" : "ring")}
              className="px-2.5 py-1 rounded-full border border-[#d4af37]/35 bg-[#d4af37]/10 hover:bg-[#d4af37]/25 text-[#f3e3b3] text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap"
            >
              {mode === "ring" ? "3D Odak" : "Halka"}
            </button>
          )}

          <button
            type="button"
            onClick={goNext}
            aria-label="Sonraki Ürün"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full hover:bg-white/10 text-[#e7e2d9] text-[11px] tracking-[0.12em] uppercase transition-colors cursor-pointer"
          >
            <span className="hidden sm:inline">Sonraki</span>
            {isMobile ? (
              <ChevronRight className="w-3.5 h-3.5 text-[#d4af37]" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-[#d4af37]" />
            )}
          </button>
        </div>
      </div>

      {/* ============================================================
          MOBILE & TABLET ACTIVE PRODUCT PANEL (Below Stage — Zero Overlap!)
         ============================================================ */}
      <div className="lg:hidden rounded-2xl border border-white/10 bg-[#0b0b10] p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[10px] tracking-[0.2em] uppercase text-[#d4af37]">
              {activeItem.categoryLabel} · {activeItem.availability}
            </div>
            <h3 className="font-serif-luxury text-2xl font-normal text-[#f5f3ef] leading-snug">
              {activeItem.title}
            </h3>
            <p className="text-xs text-[#a8a29e]">{activeItem.subtitle}</p>
          </div>
          <span className="shrink-0 px-2.5 py-1 rounded-full border border-[#d4af37]/30 bg-[#d4af37]/10 text-[10px] tracking-[0.14em] uppercase text-[#f3e3b3]">
            {activeItem.badge}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => onInspect(activeItem)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full border border-white/15 bg-white/[0.04] text-[#f5f3ef] text-xs tracking-[0.12em] uppercase cursor-pointer"
          >
            <span>İncele</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#d4af37]" />
          </button>

          <a
            href={activeWhatsAppHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-gradient-to-r from-[#e5c77b] to-[#d4af37] text-[#060608] text-xs tracking-[0.12em] uppercase font-semibold"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
