"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import {
  ArrowLeftRight,
  Gem,
  Hand,
  Home,
  MessageCircle,
  Moon,
  Palette,
  Search,
  Sparkles,
  Sun,
} from "lucide-react";
import { useCatalog } from "@/components/CatalogProvider";
import {
  FURNITURE_FABRIC_PACKS,
  FURNITURE_SURFACE_PACKS,
  FurnitureStudioId,
  JEWELRY_METAL_PACKS,
  JewelryPieceId,
  RoomPackId,
  STUDIO_FURNITURE_SETS,
  STUDIO_JEWELRY_SETS,
  StudioPresetDetail,
  mapModalFinishToRoomPack,
} from "@/data/finishPacks";

const LOUPE_SIZE = 184;

export default function Interactive3DAtelier() {
  const { siteConfig, getWhatsAppUrl } = useCatalog();

  // Studio Tab — default to Mobilya so the pixel-locked Before/After color studio leads
  const [studio, setStudio] = useState<"mobilya" | "pirlanta">("mobilya");

  // Furniture Photorealistic Studio State
  const [furnitureId, setFurnitureId] = useState<FurnitureStudioId>("dining");
  const [roomPackId, setRoomPackId] = useState<RoomPackId>("rosso-levanto");
  const [compareActive, setCompareActive] = useState(false);
  const [sliderPct, setSliderPct] = useState(50);
  const [activeFurnPin, setActiveFurnPin] = useState<string>("surface");
  const [loungeSurfaceId, setLoungeSurfaceId] = useState(
    FURNITURE_SURFACE_PACKS[3].id
  );
  const [loungeFabricId, setLoungeFabricId] = useState(
    FURNITURE_FABRIC_PACKS[0].id
  );

  // Jewelry Macro & Editorial Hand State
  const [pieceId, setPieceId] = useState<JewelryPieceId>("ring");
  const [jewelryMode, setJewelryMode] = useState<"macro" | "hand">("macro");
  const [selectedPinId, setSelectedPinId] = useState<string>("stone");
  const [loupeEnabled, setLoupeEnabled] = useState(false);
  const [loupePos, setLoupePos] = useState<{
    x: number;
    y: number;
    px: number;
    py: number;
    visible: boolean;
  }>({ x: 0, y: 0, px: 50, py: 50, visible: false });
  const [metalId, setMetalId] = useState(JEWELRY_METAL_PACKS[0].id);

  // Refs for slider dragging and subtle depth tilt
  const furnitureStageRef = useRef<HTMLDivElement | null>(null);
  const jewelryStageRef = useRef<HTMLDivElement | null>(null);
  const isDraggingSlider = useRef(false);

  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  const tiltX = useSpring(rawTiltX, { stiffness: 180, damping: 24 });
  const tiltY = useSpring(rawTiltY, { stiffness: 180, damping: 24 });

  const activeFurniture =
    STUDIO_FURNITURE_SETS.find((s) => s.id === furnitureId) ||
    STUDIO_FURNITURE_SETS[0];
  const originalVariant = activeFurniture.variants[0];
  const activeRoomVariant =
    activeFurniture.variants.find((v) => v.id === roomPackId) ||
    activeFurniture.variants[0];

  const activeJewelry =
    STUDIO_JEWELRY_SETS.find((j) => j.id === pieceId) || STUDIO_JEWELRY_SETS[0];
  const activePin =
    activeJewelry.anatomyPins.find((p) => p.id === selectedPinId) ||
    activeJewelry.anatomyPins[0];
  const activeMetal =
    JEWELRY_METAL_PACKS.find((m) => m.id === metalId) || JEWELRY_METAL_PACKS[0];
  const loungeSurface =
    FURNITURE_SURFACE_PACKS.find((s) => s.id === loungeSurfaceId) ||
    FURNITURE_SURFACE_PACKS[3];
  const loungeFabric =
    FURNITURE_FABRIC_PACKS.find((f) => f.id === loungeFabricId) ||
    FURNITURE_FABRIC_PACKS[0];

  // Preload studio assets for instant zero-flash transitions
  useEffect(() => {
    const urls = new Set<string>();
    STUDIO_FURNITURE_SETS.forEach((set) => {
      set.variants.forEach((v) => urls.add(v.image));
      set.catalogSourceThumbs?.forEach((t) => urls.add(t.image));
    });
    STUDIO_JEWELRY_SETS.forEach((j) => {
      urls.add(j.macroImage);
      if (j.handImage) urls.add(j.handImage);
    });
    urls.forEach((src) => {
      const img = new window.Image();
      img.src = src;
    });
  }, []);

  // Listen to preset events dispatched from CuratedCatalog product modals
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<StudioPresetDetail>).detail;
      if (!detail) return;
      setStudio(detail.studio);
      if (detail.studio === "mobilya") {
        const nextModel = detail.model || "dining";
        setFurnitureId(nextModel);
        setActiveFurnPin("surface");
        const nextSet = STUDIO_FURNITURE_SETS.find((s) => s.id === nextModel);
        if (nextModel === "lounge") {
          setCompareActive(false);
          if (detail.surfaceId) setLoungeSurfaceId(detail.surfaceId);
          if (detail.fabricId) setLoungeFabricId(detail.fabricId);
          setRoomPackId("original");
        } else if (nextSet) {
          const mapped = mapModalFinishToRoomPack(
            detail.surfaceId,
            detail.fabricId
          );
          setRoomPackId(
            nextSet.variants.some((v) => v.id === mapped) ? mapped : "original"
          );
          setCompareActive(mapped !== "original");
        }
      } else {
        const nextPiece = detail.piece || "ring";
        setPieceId(nextPiece);
        const nextJ = STUDIO_JEWELRY_SETS.find((j) => j.id === nextPiece);
        if (nextJ) setSelectedPinId(nextJ.anatomyPins[0].id);
        setJewelryMode(
          detail.jewelryMode === "hand" && nextJ?.handImage ? "hand" : "macro"
        );
      }
    };
    window.addEventListener("alple:studio", handler);
    return () => window.removeEventListener("alple:studio", handler);
  }, []);

  // Handlers for Furniture switching
  const handleSelectFurniture = (id: FurnitureStudioId) => {
    setFurnitureId(id);
    setActiveFurnPin(id === "lounge" ? "fabric" : "surface");
    const target = STUDIO_FURNITURE_SETS.find((s) => s.id === id);
    if (!target) return;
    if (!target.supportsCompare) {
      setCompareActive(false);
      setRoomPackId("original");
    } else if (!target.variants.some((v) => v.id === roomPackId)) {
      setRoomPackId("original");
      setCompareActive(false);
    }
  };

  const handleToggleCompare = () => {
    if (!activeFurniture.supportsCompare) return;
    if (!compareActive && roomPackId === "original") {
      setRoomPackId("rosso-levanto");
    }
    setCompareActive((prev) => !prev);
  };

  const updateSliderFromClientX = (clientX: number) => {
    const el = furnitureStageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = Math.min(96, Math.max(4, ((clientX - rect.left) / rect.width) * 100));
    setSliderPct(pct);
  };

  const handleFurniturePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDraggingSlider.current && compareActive) {
      updateSliderFromClientX(e.clientX);
      return;
    }
    if (compareActive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawTiltY.set(nx * 2.8);
    rawTiltX.set(-ny * 2.2);
  };

  const handleFurniturePointerLeave = () => {
    isDraggingSlider.current = false;
    rawTiltX.set(0);
    rawTiltY.set(0);
  };

  // Handlers for Jewelry switching & Loupe
  const handleSelectPiece = (id: JewelryPieceId) => {
    setPieceId(id);
    const next = STUDIO_JEWELRY_SETS.find((j) => j.id === id);
    if (next) {
      setSelectedPinId(next.anatomyPins[0].id);
      if (jewelryMode === "hand" && !next.handImage) {
        setJewelryMode("macro");
      }
    }
  };

  const activeJewelryImage =
    jewelryMode === "hand" && activeJewelry.handImage
      ? activeJewelry.handImage
      : activeJewelry.macroImage;

  const handleJewelryPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = Math.min(100, Math.max(0, (x / rect.width) * 100));
    const py = Math.min(100, Math.max(0, (y / rect.height) * 100));
    if (loupeEnabled) {
      setLoupePos({ x, y, px, py, visible: true });
    }
  };

  const handleJewelryPointerLeave = () => {
    setLoupePos((prev) => ({ ...prev, visible: false }));
  };

  const furnitureWaHref = getWhatsAppUrl(
    furnitureId === "lounge"
      ? `Merhaba ${siteConfig.brandName} VIP Concierge, Atölye'de incelediğim "${activeFurniture.catalogTitle}" için özel renk paketi talebim: ${loungeSurface.name} + ${loungeFabric.name}. Ölçü ve teklif rica ediyorum.`
      : `Merhaba ${siteConfig.brandName} VIP Concierge, Atölye'de incelediğim "${activeFurniture.catalogTitle}" için seçtiğim renk değişim paketi: ${activeRoomVariant.label} (${activeRoomVariant.surfaceName} / ${activeRoomVariant.fabricName}). Güncel fiyat, ölçü ve teslimat bilgisi rica ediyorum.`
  );

  const jewelryWaHref = getWhatsAppUrl(
    `Merhaba ${siteConfig.brandName} VIP Concierge, Atölye'de incelediğim "${activeJewelry.title}" (${activeMetal.label}) için güncel fiyat, GIA sertifika ve VIP sunum randevusu rica ediyorum.`
  );

  const isCompareShowing =
    activeFurniture.supportsCompare &&
    compareActive &&
    activeRoomVariant.id !== "original";

  return (
    <section
      id="studyo-3d"
      className="relative scroll-mt-20 py-24 sm:py-32 border-t border-white/[0.06] bg-[#060608] overflow-hidden"
    >
      {/* Subtle champagne radial atmosphere */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[920px] h-[420px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.08),transparent_70%)]" />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        {/* Heading + Primary Studio Switcher */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10"
        >
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] tracking-[0.26em] uppercase text-[#d4af37]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Fotogerçekçi Atölye · Canlı Renk &amp; Makro Anatomi</span>
            </div>
            <h2 className="font-serif-luxury text-3xl sm:text-5xl font-normal text-[#f5f3ef]">
              İnteraktif Atölye &amp; Renk Stüdyosu.
            </h2>
            <p className="text-sm sm:text-base text-[#a8a29e] font-light leading-relaxed">
              Kendi kataloğumuzdaki mobilyaları gerçek ev ortamında{" "}
              <span className="text-[#e7e2d9]">önce/sonra karşılaştırmalı</span>{" "}
              renk değişim paketleriyle görün; pırlantaları{" "}
              <span className="text-[#e7e2d9]">2.5× kuyumcu büyüteci</span> ve
              detaylı anatomi pinleriyle inceleyin.
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 p-1.5 rounded-full border border-white/10 bg-[#0d0d12] self-start lg:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setStudio("mobilya")}
              className={`relative px-4 sm:px-5 py-2.5 rounded-full text-xs tracking-[0.12em] uppercase transition-colors cursor-pointer inline-flex items-center gap-2 ${
                studio === "mobilya"
                  ? "text-[#060608] font-semibold"
                  : "text-[#b3ada3] hover:text-[#f5f3ef]"
              }`}
            >
              {studio === "mobilya" && (
                <motion.span
                  layoutId="atelierStudioPill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-[#e5c77b] to-[#d4af37]"
                />
              )}
              <Home className="relative z-10 w-3.5 h-3.5" />
              <span className="relative z-10">Mobilya Ev Ortamı</span>
            </button>

            <button
              type="button"
              onClick={() => setStudio("pirlanta")}
              className={`relative px-4 sm:px-5 py-2.5 rounded-full text-xs tracking-[0.12em] uppercase transition-colors cursor-pointer inline-flex items-center gap-2 ${
                studio === "pirlanta"
                  ? "text-[#060608] font-semibold"
                  : "text-[#b3ada3] hover:text-[#f5f3ef]"
              }`}
            >
              {studio === "pirlanta" && (
                <motion.span
                  layoutId="atelierStudioPill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-[#e5c77b] to-[#d4af37]"
                />
              )}
              <Gem className="relative z-10 w-3.5 h-3.5" />
              <span className="relative z-10">Pırlanta Makro</span>
            </button>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {studio === "mobilya" ? (
            /* ────────────── MOBİLYA PHOTOREALISTIC COLOR STUDIO ────────────── */
            <motion.div
              key="mobilya-studio"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-5"
            >
              {/* Model Selector Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {STUDIO_FURNITURE_SETS.map((set) => {
                    const active = set.id === furnitureId;
                    return (
                      <button
                        key={set.id}
                        type="button"
                        onClick={() => handleSelectFurniture(set.id)}
                        className={`px-4 py-2 rounded-full text-xs tracking-[0.1em] uppercase transition-all cursor-pointer border ${
                          active
                            ? "border-[#d4af37]/60 bg-[#d4af37]/15 text-[#f3e3b3]"
                            : "border-white/10 bg-[#0d0d12] text-[#a8a29e] hover:text-[#f5f3ef] hover:border-white/25"
                        }`}
                      >
                        {set.label}
                      </button>
                    );
                  })}
                </div>

                {activeFurniture.supportsCompare && (
                  <button
                    type="button"
                    onClick={handleToggleCompare}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs tracking-[0.12em] uppercase transition-all cursor-pointer border ${
                      isCompareShowing
                        ? "border-[#d4af37] bg-[#d4af37] text-[#060608] font-semibold"
                        : "border-[#d4af37]/40 bg-[#0d0d12] text-[#f3e3b3] hover:bg-[#d4af37]/15"
                    }`}
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    <span>
                      {isCompareShowing ? "Karşılaştırma Açık" : "Önce / Sonra Karşılaştır"}
                    </span>
                  </button>
                )}
              </div>

              {/* Stage + Right Material Sidebar */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Stage */}
                <div className="lg:col-span-8">
                  <div
                    className="relative rounded-2xl border border-white/10 bg-[#0b0b0f] overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.65)]"
                    style={{ perspective: 1200 }}
                  >
                    <motion.div
                      ref={furnitureStageRef}
                      onPointerMove={handleFurniturePointerMove}
                      onPointerLeave={handleFurniturePointerLeave}
                      onPointerDown={(e) => {
                        if (!isCompareShowing) return;
                        isDraggingSlider.current = true;
                        e.currentTarget.setPointerCapture(e.pointerId);
                        updateSliderFromClientX(e.clientX);
                      }}
                      onPointerUp={() => {
                        isDraggingSlider.current = false;
                      }}
                      onPointerCancel={() => {
                        isDraggingSlider.current = false;
                      }}
                      style={{
                        rotateX: isCompareShowing ? 0 : tiltX,
                        rotateY: isCompareShowing ? 0 : tiltY,
                        transformStyle: "preserve-3d",
                      }}
                      className={`relative w-full ${activeFurniture.aspectClass} max-h-[620px] select-none overflow-hidden bg-[#121114] ${
                        isCompareShowing ? "cursor-ew-resize touch-none" : ""
                      }`}
                    >
                      {/* Base Active Variant Image */}
                      <AnimatePresence mode="sync">
                        <motion.img
                          key={activeRoomVariant.image}
                          src={activeRoomVariant.image}
                          alt={`${activeFurniture.catalogTitle} — ${activeRoomVariant.label}`}
                          draggable={false}
                          initial={{ opacity: 0.25, scale: 1.01 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                          className="absolute inset-0 w-full h-full object-cover object-center"
                        />
                      </AnimatePresence>

                      {/* Split Comparison Original Overlay (LEFT side) */}
                      {isCompareShowing && (
                        <>
                          <div
                            className="absolute inset-0 overflow-hidden pointer-events-none"
                            style={{
                              clipPath: `inset(0 ${100 - sliderPct}% 0 0)`,
                            }}
                          >
                            <img
                              src={originalVariant.image}
                              alt={`${activeFurniture.catalogTitle} — Orijinal Katalog`}
                              draggable={false}
                              className="absolute inset-0 w-full h-full object-cover object-center"
                            />
                          </div>

                          {/* Champagne-Gold Divider Line + Circular Grip */}
                          <div
                            className="absolute top-0 bottom-0 z-20 pointer-events-none"
                            style={{ left: `${sliderPct}%` }}
                          >
                            <div className="absolute inset-y-0 -translate-x-1/2 w-[2px] bg-[#e5c77b] shadow-[0_0_16px_rgba(212,175,55,0.85)]" />
                            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#060608]/90 border border-[#e5c77b] shadow-[0_6px_24px_rgba(0,0,0,0.75)] flex items-center justify-center text-[#f3e3b3]">
                              <ArrowLeftRight className="w-4 h-4" />
                            </div>
                          </div>

                          {/* Keyboard-accessible range control */}
                          <input
                            type="range"
                            min={4}
                            max={96}
                            value={Math.round(sliderPct)}
                            onChange={(e) => setSliderPct(Number(e.target.value))}
                            aria-label="Önce ve sonra renk karşılaştırma sürgüsü"
                            className="sr-only"
                          />

                          {/* Compare Corner Labels */}
                          <div className="pointer-events-none absolute top-4 left-4 z-20 px-3 py-1.5 rounded-full bg-[#060608]/80 backdrop-blur-md border border-white/15 text-[10px] tracking-[0.16em] uppercase text-[#e7e2d9]">
                            Orijinal · {originalVariant.shortLabel.replace("Orijinal · ", "")}
                          </div>
                          <div className="pointer-events-none absolute top-4 right-4 z-20 px-3 py-1.5 rounded-full bg-[#060608]/85 backdrop-blur-md border border-[#d4af37]/50 text-[10px] tracking-[0.16em] uppercase text-[#f3e3b3]">
                            {activeRoomVariant.shortLabel}
                          </div>
                        </>
                      )}

                      {/* Top Spec Badge when NOT comparing */}
                      {!isCompareShowing && (
                        <div className="pointer-events-none absolute top-4 left-4 right-4 z-20 flex items-center justify-between gap-2">
                          <span className="px-3 py-1.5 rounded-full bg-[#060608]/78 backdrop-blur-md border border-white/15 text-[10px] tracking-[0.16em] uppercase text-[#f5f3ef]">
                            {activeFurniture.catalogTitle}
                          </span>
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#060608]/78 backdrop-blur-md border border-[#d4af37]/40 text-[10px] tracking-[0.16em] uppercase text-[#f3e3b3]">
                            {activeRoomVariant.isEvening ? (
                              <Moon className="w-3 h-3" />
                            ) : (
                              <Sun className="w-3 h-3" />
                            )}
                            <span>{activeRoomVariant.lightingLabel}</span>
                          </span>
                        </div>
                      )}

                      {/* Subtle Material Pins (hidden while comparing so seam stays pure) */}
                      {!isCompareShowing &&
                        activeFurniture.materialPins.map((pin) => {
                          const isSelected = activeFurnPin === pin.id;
                          return (
                            <button
                              key={pin.id}
                              type="button"
                              onClick={() => setActiveFurnPin(pin.id)}
                              style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                              className={`group absolute z-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform ${
                                isSelected ? "scale-110" : "hover:scale-105"
                              }`}
                              aria-label={pin.label}
                            >
                              <span
                                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border backdrop-blur-md text-[10px] tracking-[0.12em] uppercase shadow-[0_8px_24px_rgba(0,0,0,0.55)] transition-colors ${
                                  isSelected
                                    ? "bg-[#060608]/92 border-[#e5c77b] text-[#f3e3b3]"
                                    : "bg-[#060608]/70 border-white/30 text-[#e7e2d9] group-hover:border-[#d4af37]"
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    isSelected
                                      ? "bg-[#d4af37] shadow-[0_0_8px_#d4af37]"
                                      : "bg-white/80"
                                  }`}
                                />
                                <span className="hidden sm:inline whitespace-nowrap">{pin.label}</span>
                                <span className="sm:hidden">{pin.code}</span>
                              </span>
                            </button>
                          );
                        })}

                      {/* Lounge Real Catalog Source Inset */}
                      {activeFurniture.catalogSourceThumbs && !isCompareShowing && (
                        <div className="hidden sm:flex items-center gap-2.5 absolute bottom-4 left-4 z-20 p-2 rounded-xl bg-[#060608]/82 backdrop-blur-md border border-white/15">
                          <span className="text-[9.5px] tracking-[0.16em] uppercase text-[#d4af37] px-1.5 max-w-[78px] leading-tight">
                            Katalog Parçaları
                          </span>
                          {activeFurniture.catalogSourceThumbs.map((thumb) => (
                            <div
                              key={thumb.label}
                              className="flex flex-col items-center gap-1"
                            >
                              <div className="w-16 h-11 rounded-lg overflow-hidden bg-[#f4efe5] p-1">
                                <img
                                  src={thumb.image}
                                  alt={thumb.label}
                                  className="w-full h-full object-contain mix-blend-multiply"
                                />
                              </div>
                              <span className="text-[8.5px] text-[#d6d0c4] whitespace-nowrap">
                                {thumb.label.split(" ").slice(0, 2).join(" ")}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </motion.div>

                    {/* Subtle Floating Bottom Swatch Bar on Stage */}
                    {activeFurniture.supportsCompare && (
                      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-white/[0.08] bg-[#0a0a0e]/95">
                        <div className="flex items-center gap-2">
                          <Palette className="w-3.5 h-3.5 text-[#d4af37]" />
                          <span className="text-[11px] tracking-[0.14em] uppercase text-[#a8a29e]">
                            Hızlı Renk:
                          </span>
                          <div className="flex items-center gap-1.5">
                            {activeFurniture.variants.map((v) => {
                              const active = v.id === activeRoomVariant.id;
                              return (
                                <button
                                  key={v.id}
                                  type="button"
                                  title={v.label}
                                  onClick={() => setRoomPackId(v.id)}
                                  className={`w-6 h-6 rounded-full border transition-transform cursor-pointer ${
                                    active
                                      ? "scale-110 border-[#f5f3ef] ring-2 ring-[#d4af37]"
                                      : "border-white/25 hover:scale-105"
                                  }`}
                                  style={{
                                    background: `linear-gradient(135deg, ${v.swatchPrimary} 52%, ${v.swatchSecondary} 52%)`,
                                  }}
                                />
                              );
                            })}
                          </div>
                        </div>

                        <p className="text-[11px] text-[#a8a29e]">
                          {isCompareShowing
                            ? "Sürgüyü sağa/sola kaydırarak orijinal katalogla kıyaslayın"
                            : activeFurniture.subtitle}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Control Sidebar */}
                <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-[#0b0b0f] p-5 sm:p-6 space-y-5">
                  <div className="space-y-1.5 border-b border-white/[0.07] pb-4">
                    <div className="text-[10px] tracking-[0.2em] uppercase text-[#d4af37]">
                      Katalog Ürünü · Özel Üretim
                    </div>
                    <h3 className="font-serif-luxury text-2xl text-[#f5f3ef] leading-snug">
                      {activeFurniture.catalogTitle}
                    </h3>
                    <p className="text-xs text-[#a8a29e] leading-relaxed">
                      {activeRoomVariant.description}
                    </p>
                  </div>

                  {/* Finish Pack Cards for Dining & Console */}
                  {activeFurniture.supportsCompare ? (
                    <div className="space-y-2.5">
                      <div className="text-[10px] tracking-[0.2em] uppercase text-[#b3ada3]">
                        Renk Değişim Paketleri (4 Sahne)
                      </div>
                      <div className="space-y-2">
                        {activeFurniture.variants.map((v) => {
                          const active = v.id === activeRoomVariant.id;
                          return (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => {
                                setRoomPackId(v.id);
                                if (v.id === "original") setCompareActive(false);
                              }}
                              className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3 ${
                                active
                                  ? "border-[#d4af37]/65 bg-[#d4af37]/10"
                                  : "border-white/[0.08] bg-[#111116] hover:border-white/20"
                              }`}
                            >
                              <span
                                className="w-9 h-9 rounded-full shrink-0 border border-white/20 shadow-inner"
                                style={{
                                  background: `linear-gradient(135deg, ${v.swatchPrimary} 52%, ${v.swatchSecondary} 52%)`,
                                }}
                              />
                              <div className="min-w-0 flex-1">
                                <div
                                  className={`text-xs font-medium leading-snug ${
                                    active ? "text-[#f3e3b3]" : "text-[#e7e2d9]"
                                  }`}
                                >
                                  {v.label}
                                </div>
                                <div className="flex items-center justify-between gap-2 mt-0.5">
                                  <span className="text-[11px] text-[#8d877e] truncate">
                                    {v.surfaceName}
                                  </span>
                                  <span className="text-[9px] uppercase tracking-[0.12em] text-[#a8a29e] shrink-0">
                                    {v.lightingLabel}
                                  </span>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    /* Lounge Bespoke Swatch Selector */
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[10px] tracking-[0.18em] uppercase">
                          <span className="text-[#b3ada3]">Ahşap / Tabla Kartelası</span>
                          <span className="text-[#f3e3b3] normal-case tracking-normal text-[11px]">
                            {loungeSurface.shortName}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {FURNITURE_SURFACE_PACKS.map((s) => (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => setLoungeSurfaceId(s.id)}
                              title={s.name}
                              className={`w-7 h-7 rounded-full border transition-transform cursor-pointer ${
                                loungeSurfaceId === s.id
                                  ? "scale-110 border-[#f5f3ef] ring-2 ring-[#d4af37]"
                                  : "border-white/25 hover:scale-105"
                              }`}
                              style={{
                                background: `linear-gradient(135deg, ${s.hex} 55%, ${s.accent} 100%)`,
                              }}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[10px] tracking-[0.18em] uppercase">
                          <span className="text-[#b3ada3]">Sedir Kumaş Kartelası</span>
                          <span className="text-[#f3e3b3] normal-case tracking-normal text-[11px]">
                            {loungeFabric.shortName}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {FURNITURE_FABRIC_PACKS.map((f) => (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => setLoungeFabricId(f.id)}
                              title={f.name}
                              className={`w-7 h-7 rounded-full border transition-transform cursor-pointer ${
                                loungeFabricId === f.id
                                  ? "scale-110 border-[#f5f3ef] ring-2 ring-[#d4af37]"
                                  : "border-white/25 hover:scale-105"
                              }`}
                              style={{ backgroundColor: f.hex }}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="rounded-xl border border-white/[0.07] bg-[#111116] p-3 text-[11px] text-[#b3ada3] leading-relaxed">
                        Bu iki gerçek katalog ürünü özel ölçü, kumaş ve cila
                        seçeneğiyle mimari projenize göre üretilir.
                      </div>
                    </div>
                  )}

                  {/* Active Spec Summary */}
                  <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/[0.07] text-[11px]">
                    <div
                      className={`rounded-xl border p-2.5 transition-colors ${
                        activeFurnPin === "surface"
                          ? "border-[#d4af37]/50 bg-[#d4af37]/[0.07]"
                          : "border-white/[0.07] bg-[#111116]"
                      }`}
                    >
                      <div className="text-[9.5px] tracking-[0.14em] uppercase text-[#a8a29e]">
                        Yüzey / Gövde
                      </div>
                      <div className="text-[#f5f3ef] font-medium mt-0.5 leading-snug">
                        {furnitureId === "lounge"
                          ? loungeSurface.shortName
                          : activeRoomVariant.surfaceName}
                      </div>
                    </div>
                    <div
                      className={`rounded-xl border p-2.5 transition-colors ${
                        activeFurnPin === "fabric"
                          ? "border-[#d4af37]/50 bg-[#d4af37]/[0.07]"
                          : "border-white/[0.07] bg-[#111116]"
                      }`}
                    >
                      <div className="text-[9.5px] tracking-[0.14em] uppercase text-[#a8a29e]">
                        Döşeme / Detay
                      </div>
                      <div className="text-[#f5f3ef] font-medium mt-0.5 leading-snug">
                        {furnitureId === "lounge"
                          ? loungeFabric.shortName
                          : activeRoomVariant.fabricName}
                      </div>
                    </div>
                  </div>

                  <a
                    href={furnitureWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-gradient-to-r from-[#e5c77b] via-[#d4af37] to-[#b58e2f] text-[#060608] text-xs tracking-[0.15em] uppercase font-semibold hover:brightness-110 transition-all"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Bu Renk Paketiyle Teklif Al</span>
                  </a>
                </div>
              </div>
            </motion.div>
          ) : (
            /* ────────────── PIRLANTA MACRO ANATOMY & LOUPE STUDIO ────────────── */
            <motion.div
              key="pirlanta-studio"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-5"
            >
              {/* Top Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {STUDIO_JEWELRY_SETS.map((j) => {
                    const active = j.id === pieceId;
                    return (
                      <button
                        key={j.id}
                        type="button"
                        onClick={() => handleSelectPiece(j.id)}
                        className={`px-4 py-2 rounded-full text-xs tracking-[0.1em] uppercase transition-all cursor-pointer border ${
                          active
                            ? "border-[#d4af37]/60 bg-[#d4af37]/15 text-[#f3e3b3]"
                            : "border-white/10 bg-[#0d0d12] text-[#a8a29e] hover:text-[#f5f3ef] hover:border-white/25"
                        }`}
                      >
                        {j.shortLabel}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {activeJewelry.handImage && (
                    <div className="inline-flex items-center p-1 rounded-full border border-white/10 bg-[#0d0d12]">
                      <button
                        type="button"
                        onClick={() => setJewelryMode("macro")}
                        className={`px-3.5 py-1.5 rounded-full text-[11px] tracking-[0.1em] uppercase transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                          jewelryMode === "macro"
                            ? "bg-[#d4af37]/20 text-[#f3e3b3]"
                            : "text-[#a8a29e] hover:text-[#f5f3ef]"
                        }`}
                      >
                        <Gem className="w-3 h-3" />
                        <span>Makro Anatomi</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setJewelryMode("hand")}
                        className={`px-3.5 py-1.5 rounded-full text-[11px] tracking-[0.1em] uppercase transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                          jewelryMode === "hand"
                            ? "bg-[#d4af37]/20 text-[#f3e3b3]"
                            : "text-[#a8a29e] hover:text-[#f5f3ef]"
                        }`}
                      >
                        <Hand className="w-3 h-3" />
                        <span>Elde Gör</span>
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setLoupeEnabled((prev) => !prev);
                      setLoupePos((prev) => ({ ...prev, visible: false }));
                    }}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs tracking-[0.12em] uppercase transition-all cursor-pointer border ${
                      loupeEnabled
                        ? "border-[#d4af37] bg-[#d4af37] text-[#060608] font-semibold"
                        : "border-[#d4af37]/40 bg-[#0d0d12] text-[#f3e3b3] hover:bg-[#d4af37]/15"
                    }`}
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>{loupeEnabled ? "2.5× Büyüteç Açık" : "2.5× Büyüteç"}</span>
                  </button>
                </div>
              </div>

              {/* Jewelry Stage + Gemology Sidebar */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8">
                  <div className="relative rounded-2xl border border-white/10 bg-[#060608] overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.75)]">
                    <div
                      ref={jewelryStageRef}
                      onPointerMove={handleJewelryPointerMove}
                      onPointerLeave={handleJewelryPointerLeave}
                      className={`relative w-full ${activeJewelry.aspectClass} overflow-hidden bg-[#060608] ${
                        loupeEnabled ? "cursor-none" : ""
                      }`}
                    >
                      <AnimatePresence mode="wait">
                        <motion.img
                          key={activeJewelryImage}
                          src={activeJewelryImage}
                          alt={activeJewelry.title}
                          draggable={false}
                          initial={{ opacity: 0, scale: 1.015 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                          className="absolute inset-0 w-full h-full object-cover object-center"
                        />
                      </AnimatePresence>

                      {/* Top Badge */}
                      <div className="pointer-events-none absolute top-4 left-4 right-4 z-20 flex items-center justify-between gap-2">
                        <span className="px-3 py-1.5 rounded-full bg-[#060608]/80 backdrop-blur-md border border-[#d4af37]/40 text-[10px] tracking-[0.16em] uppercase text-[#f3e3b3]">
                          {activeJewelry.specBadge}
                        </span>
                        <span className="hidden sm:inline-flex px-3 py-1.5 rounded-full bg-[#060608]/75 backdrop-blur-md border border-white/15 text-[10px] tracking-[0.14em] uppercase text-[#d6d0c4]">
                          {loupeEnabled
                            ? "İmleci taşıyarak 2.5× büyütün"
                            : jewelryMode === "hand"
                            ? "Gerçek Elde Oran Sunumu"
                            : "Katman pinlerine tıklayın"}
                        </span>
                      </div>

                      {/* Anatomy Numbered Pins (Macro mode only, hidden when loupe hovers right over) */}
                      {jewelryMode === "macro" &&
                        !loupeEnabled &&
                        activeJewelry.anatomyPins.map((pin) => {
                          const active = pin.id === activePin.id;
                          return (
                            <button
                              key={pin.id}
                              type="button"
                              onClick={() => setSelectedPinId(pin.id)}
                              style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                              aria-label={`${pin.code} ${pin.title}`}
                              className={`group absolute z-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform ${
                                active ? "scale-110 z-30" : "hover:scale-110"
                              }`}
                            >
                              {active && (
                                <span className="absolute inset-0 -m-1.5 rounded-full border border-[#d4af37]/60 animate-ping" />
                              )}
                              <span
                                className={`relative w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-semibold tracking-[0.06em] border backdrop-blur-md shadow-[0_6px_22px_rgba(0,0,0,0.75)] transition-colors ${
                                  active
                                    ? "bg-[#d4af37] border-[#f5e3ab] text-[#060608]"
                                    : "bg-[#060608]/80 border-[#d4af37]/55 text-[#f3e3b3] group-hover:bg-[#d4af37] group-hover:text-[#060608]"
                                }`}
                              >
                                {pin.code}
                              </span>
                            </button>
                          );
                        })}

                      {/* Hand Mode Caption */}
                      {jewelryMode === "hand" && activeJewelry.handCaption && (
                        <div className="pointer-events-none absolute bottom-4 left-4 right-4 z-20 flex justify-center">
                          <span className="px-4 py-2 rounded-full bg-[#060608]/82 backdrop-blur-md border border-white/15 text-[11px] text-[#e7e2d9] text-center">
                            {activeJewelry.handCaption}
                          </span>
                        </div>
                      )}

                      {/* 2.5× Jeweler's Loupe Lens */}
                      {loupeEnabled && loupePos.visible && (
                        <div
                          className="pointer-events-none hidden sm:block absolute z-40 rounded-full border-2 border-[#e5c77b] shadow-[0_14px_45px_rgba(0,0,0,0.85),inset_0_0_24px_rgba(0,0,0,0.45)] overflow-hidden"
                          style={{
                            width: LOUPE_SIZE,
                            height: LOUPE_SIZE,
                            left: loupePos.x - LOUPE_SIZE / 2,
                            top: loupePos.y - LOUPE_SIZE / 2,
                            backgroundImage: `url(${activeJewelryImage})`,
                            backgroundRepeat: "no-repeat",
                            backgroundSize: "250%",
                            backgroundPosition: `${loupePos.px}% ${loupePos.py}%`,
                          }}
                        >
                          {/* Reticle crosshair */}
                          <div className="absolute inset-x-0 top-1/2 h-px bg-[#e5c77b]/25" />
                          <div className="absolute inset-y-0 left-1/2 w-px bg-[#e5c77b]/25" />
                          <span className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#060608]/80 text-[8.5px] tracking-[0.16em] uppercase text-[#f3e3b3]">
                            2.5× Makro
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Active Anatomy Bottom Strip */}
                    {jewelryMode === "macro" && (
                      <div className="px-5 py-3.5 border-t border-white/[0.08] bg-[#0a0a0e]/95 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-6 h-6 rounded-full bg-[#d4af37]/20 border border-[#d4af37]/50 text-[#f3e3b3] text-[10px] font-semibold flex items-center justify-center shrink-0">
                            {activePin.code}
                          </span>
                          <div className="min-w-0">
                            <span className="text-xs font-medium text-[#f5f3ef]">
                              {activePin.title}
                            </span>
                            <span className="text-[11px] text-[#a8a29e] ml-2 hidden sm:inline">
                              — {activePin.subtitle}
                            </span>
                          </div>
                        </div>
                        <span className="text-[10.5px] text-[#d4af37] tracking-[0.12em] uppercase">
                          GIA &amp; HRD Sertifikalı
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Gemology & Anatomy Sidebar */}
                <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-[#0b0b0f] p-5 sm:p-6 space-y-5">
                  <div className="space-y-1.5 border-b border-white/[0.07] pb-4">
                    <div className="text-[10px] tracking-[0.2em] uppercase text-[#d4af37]">
                      Haute Joaillerie · Makro İnceleme
                    </div>
                    <h3 className="font-serif-luxury text-2xl text-[#f5f3ef] leading-snug">
                      {activeJewelry.title}
                    </h3>
                    <p className="text-xs text-[#a8a29e] leading-relaxed">
                      {activeJewelry.subtitle}
                    </p>
                  </div>

                  {/* Clickable Component Anatomy Cards */}
                  <div className="space-y-2">
                    <div className="text-[10px] tracking-[0.2em] uppercase text-[#b3ada3]">
                      İşçilik &amp; Parça Katmanları
                    </div>
                    {activeJewelry.anatomyPins.map((pin) => {
                      const active = pin.id === activePin.id;
                      return (
                        <button
                          key={pin.id}
                          type="button"
                          onClick={() => {
                            setJewelryMode("macro");
                            setLoupeEnabled(false);
                            setSelectedPinId(pin.id);
                          }}
                          className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                            active
                              ? "border-[#d4af37]/65 bg-[#d4af37]/10"
                              : "border-white/[0.08] bg-[#111116] hover:border-white/20"
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <span
                              className={`mt-0.5 text-[10px] font-semibold tracking-[0.08em] ${
                                active ? "text-[#d4af37]" : "text-[#8d877e]"
                              }`}
                            >
                              {pin.code}
                            </span>
                            <div className="min-w-0">
                              <div
                                className={`text-xs font-medium ${
                                  active ? "text-[#f3e3b3]" : "text-[#e7e2d9]"
                                }`}
                              >
                                {pin.title}
                              </div>
                              <div className="text-[11px] text-[#8d877e] leading-relaxed mt-0.5">
                                {active ? pin.detail : pin.subtitle}
                              </div>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Montür Preference for VIP Order */}
                  <div className="pt-2 border-t border-white/[0.07] space-y-2.5">
                    <div className="flex items-center justify-between text-[10px] tracking-[0.18em] uppercase">
                      <span className="text-[#b3ada3]">Montür Tercihi</span>
                      <span className="text-[#f3e3b3] normal-case tracking-normal text-[11px]">
                        {activeMetal.label}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {JEWELRY_METAL_PACKS.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setMetalId(m.id)}
                          title={m.label}
                          className={`w-7 h-7 rounded-full border transition-transform cursor-pointer ${
                            metalId === m.id
                              ? "scale-110 border-[#f5f3ef] ring-2 ring-[#d4af37]"
                              : "border-white/25 hover:scale-105"
                          }`}
                          style={{ backgroundColor: m.hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <a
                    href={jewelryWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-gradient-to-r from-[#e5c77b] via-[#d4af37] to-[#b58e2f] text-[#060608] text-xs tracking-[0.15em] uppercase font-semibold hover:brightness-110 transition-all"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Özel Sunum &amp; Fiyat Al</span>
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
