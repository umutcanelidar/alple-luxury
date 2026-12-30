"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import {
  Box,
  Gem,
  Hand,
  Home,
  Layers,
  MessageCircle,
  Palette,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
  Moon,
  Lamp,
} from "lucide-react";
import { useCatalog } from "@/components/CatalogProvider";
import {
  FURNITURE_FABRIC_PACKS,
  FURNITURE_SURFACE_PACKS,
  JEWELRY_METAL_PACKS,
  NAIL_POLISH_PACKS,
  SKIN_TONE_PACKS,
  StudioPresetDetail,
} from "@/data/finishPacks";

const Diamond3DCanvas = dynamic(() => import("@/components/Diamond3DCanvas"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-[#0d0f15] text-xs tracking-[0.2em] uppercase text-[#d4af37]/80">
      3D Pırlanta Sahnesi Hazırlanıyor...
    </div>
  ),
});

const FurnitureRoom3DCanvas = dynamic(
  () => import("@/components/FurnitureRoom3DCanvas"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-[#181513] text-xs tracking-[0.2em] uppercase text-[#d4af37]/80">
        3D Ev Ortamı Hazırlanıyor...
      </div>
    ),
  }
);

interface PartSpec {
  id: string;
  label: string;
  detail: string;
}

const RING_PARTS: PartSpec[] = [
  {
    id: "diamond",
    label: "2.40 ct Merkez Taş",
    detail: "D Renk · VVS1 · Triple Excellent Yuvarlak Kesim · IOR 2.417",
  },
  {
    id: "crown",
    label: "6 Tırnaklı Katedral Taç",
    detail: "Işığı her açıdan yansıtan el işçiliği 6 tırnaklı açık sepet",
  },
  {
    id: "shank",
    label: "Pavé İşlemeli Gövde",
    detail: "Comfort-fit yuvarlatılmış iç form ve omuz mikro-pırlanta dizilimi",
  },
  {
    id: "hallmark",
    label: "GIA Lazer Mühür",
    detail: "İç halkada mikro lazer kazımalı GIA sertifika seri halkası",
  },
];

const BRACELET_PARTS: PartSpec[] = [
  {
    id: "stones",
    label: "8.50 ct Kalibre Taşlar",
    detail: "E-F Renk · VS1 berraklıkta 27 adet eşlenik yuvarlak pırlanta",
  },
  {
    id: "links",
    label: "4 Tırnaklı Eklem Yuvaları",
    detail: "Bileği ipek gibi saran mafsallı esnek 18K / Platin bağlantılar",
  },
  {
    id: "clasp",
    label: "Çift Emniyetli Kilit",
    detail: "Görünmez kutu kilit mekanizması + yan emniyet mandala dili",
  },
  {
    id: "halo",
    label: "Esnek İç Taşıyıcı Ray",
    detail: "Burkulmayı ve dönmeyi önleyen yüksek toleranslı çekirdek eksen",
  },
];

const FURNITURE_MODELS: {
  id: "dining" | "console" | "lounge";
  label: string;
  subtitle: string;
}[] = [
  {
    id: "dining",
    label: "Monolit Yemek Takımı",
    subtitle: "Oval Tabla · Çift Oluklu Sütun · 4 Sandalye",
  },
  {
    id: "console",
    label: "Mimari Konsol",
    subtitle: "220 cm Çıtalı Gövde · Pirinç Kulp · Vazo",
  },
  {
    id: "lounge",
    label: "Sedir & Orta Sehpa",
    subtitle: "Klapalı Sedir · X-Ayak Masif Sehpa",
  },
];

export default function Interactive3DAtelier() {
  const { siteConfig, getWhatsAppUrl } = useCatalog();

  // Studio Tab
  const [studio, setStudio] = useState<"pirlanta" | "mobilya">("pirlanta");

  // Jewelry 3D State
  const [piece, setPiece] = useState<"ring" | "bracelet">("ring");
  const [jewelryMode, setJewelryMode] = useState<"inspect" | "tryon">("inspect");
  const [jewelryExploded, setJewelryExploded] = useState(false);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [metalId, setMetalId] = useState(JEWELRY_METAL_PACKS[0].id);
  const [skinId, setSkinId] = useState(SKIN_TONE_PACKS[1].id);
  const [nailId, setNailId] = useState(NAIL_POLISH_PACKS[1].id);
  const [jewelryRotate, setJewelryRotate] = useState(true);

  // Furniture 3D State
  const [furnitureModel, setFurnitureModel] = useState<
    "dining" | "console" | "lounge"
  >("dining");
  const [surfaceId, setSurfaceId] = useState(FURNITURE_SURFACE_PACKS[1].id);
  const [fabricId, setFabricId] = useState(FURNITURE_FABRIC_PACKS[0].id);
  const [lighting, setLighting] = useState<"day" | "evening" | "gallery">("day");
  const [furnitureExploded, setFurnitureExploded] = useState(false);
  const [furnitureRotate, setFurnitureRotate] = useState(false);

  // Listen to preset events dispatched from product modals in CuratedCatalog
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<StudioPresetDetail>).detail;
      if (!detail) return;
      setStudio(detail.studio);
      if (detail.piece) setPiece(detail.piece);
      if (detail.jewelryMode) setJewelryMode(detail.jewelryMode);
      if (detail.exploded !== undefined) {
        if (detail.studio === "pirlanta") setJewelryExploded(detail.exploded);
        else setFurnitureExploded(detail.exploded);
      }
      if (detail.model) setFurnitureModel(detail.model);
      if (detail.surfaceId) setSurfaceId(detail.surfaceId);
      if (detail.fabricId) setFabricId(detail.fabricId);
    };
    window.addEventListener("alple:studio", handler);
    return () => window.removeEventListener("alple:studio", handler);
  }, []);

  const metalPack =
    JEWELRY_METAL_PACKS.find((m) => m.id === metalId) || JEWELRY_METAL_PACKS[0];
  const skinPack =
    SKIN_TONE_PACKS.find((s) => s.id === skinId) || SKIN_TONE_PACKS[1];
  const nailPack =
    NAIL_POLISH_PACKS.find((n) => n.id === nailId) || NAIL_POLISH_PACKS[0];
  const surfacePack =
    FURNITURE_SURFACE_PACKS.find((s) => s.id === surfaceId) ||
    FURNITURE_SURFACE_PACKS[0];
  const fabricPack =
    FURNITURE_FABRIC_PACKS.find((f) => f.id === fabricId) ||
    FURNITURE_FABRIC_PACKS[0];

  const activeParts = piece === "ring" ? RING_PARTS : BRACELET_PARTS;
  const activePart = activeParts.find((p) => p.id === selectedPartId) || null;
  const activeFurnitureMeta =
    FURNITURE_MODELS.find((m) => m.id === furnitureModel) || FURNITURE_MODELS[0];

  const jewelryWaHref = getWhatsAppUrl(
    `Merhaba ${siteConfig.brandName} VIP Concierge, 3D Atölye'de incelediğim "${
      piece === "ring"
        ? "2.40 ct GIA Aurora Tektaş Yüzük"
        : "8.50 ct Imperial Su Yolu Bileklik"
    }" (${metalPack.label}) hakkında fiyat ve özel sunum bilgisi almak istiyorum.`
  );

  const furnitureWaHref = getWhatsAppUrl(
    `Merhaba ${siteConfig.brandName} VIP Concierge, 3D Ev Ortamı'nda hazırladığım "${activeFurnitureMeta.label}" için renk değişim paketi: ${surfacePack.name} + ${fabricPack.name}. Ölçü ve teklif rica ediyorum.`
  );

  return (
    <section
      id="studyo-3d"
      className="relative py-24 sm:py-32 border-t border-white/[0.06] bg-[#060608] overflow-hidden"
    >
      {/* Subtle atmospheric champagne glow */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.08),transparent_70%)]" />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        {/* Heading + Studio Switcher */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.8 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10"
        >
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] tracking-[0.26em] uppercase text-[#d4af37]">
              <Box className="w-3.5 h-3.5" />
              <span>İnteraktif WebGL Deneyimi · 360° Canlı</span>
            </div>
            <h2 className="font-serif-luxury text-3xl sm:text-5xl font-normal text-[#f5f3ef]">
              3D Atölye &amp; Renk Stüdyosu.
            </h2>
            <p className="text-sm sm:text-base text-[#a8a29e] font-light leading-relaxed">
              Pırlantaları katman katman parçalarına ayırıp elde/kolda canlı
              deneyin; mobilyaları renk değişim paketleriyle gerçekçi 3D ev
              ortamında keşfedin.
            </p>
          </div>

          {/* Primary Studio Toggle */}
          <div className="inline-flex items-center gap-1.5 p-1.5 rounded-full border border-white/10 bg-[#0d0d12] self-start lg:self-auto shrink-0">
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
                  layoutId="studioSwitchGold"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-[#e5c77b] to-[#d4af37]"
                />
              )}
              <Gem className="relative z-10 w-3.5 h-3.5" />
              <span className="relative z-10">Pırlanta 3D</span>
            </button>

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
                  layoutId="studioSwitchGold"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-[#e5c77b] to-[#d4af37]"
                />
              )}
              <Home className="relative z-10 w-3.5 h-3.5" />
              <span className="relative z-10">Mobilya 3D Ev Ortamı</span>
            </button>
          </div>
        </motion.div>

        {/* Main Studio Grid */}
        <AnimatePresence mode="wait">
          {studio === "pirlanta" ? (
            <motion.div
              key="studio-pirlanta"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* Left: 3D WebGL Viewport */}
              <div className="lg:col-span-8 relative rounded-3xl border border-white/10 overflow-hidden bg-[#101218] h-[470px] sm:h-[560px]">
                <Diamond3DCanvas
                  piece={piece}
                  mode={jewelryMode}
                  exploded={jewelryExploded}
                  selectedPartId={selectedPartId}
                  metalHex={metalPack.hex}
                  skinHex={skinPack.hex}
                  nailHex={nailPack.hex}
                  autoRotate={jewelryRotate}
                />

                {/* Top-Left Reel-1 Floating Spec Badge */}
                <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-start justify-between gap-3">
                  <div className="px-3.5 py-2 rounded-full bg-[#060608]/78 backdrop-blur-xl border border-white/15 text-[11px] text-[#f5f3ef] flex items-center gap-2 shadow-lg">
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-white/30"
                      style={{ backgroundColor: metalPack.hex }}
                    />
                    <span className="font-medium">{metalPack.label}</span>
                    <span className="text-white/30">·</span>
                    <span className="text-[#f3e3b3]">
                      {piece === "ring" ? "2.40 ct · 4.85 gr" : "8.50 ct · 16.45 gr"}
                    </span>
                  </div>

                  <div className="pointer-events-auto flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setJewelryRotate((v) => !v)}
                      title={jewelryRotate ? "Döndürmeyi Durdur" : "Otomatik Döndür"}
                      className="w-9 h-9 rounded-full bg-[#060608]/78 backdrop-blur-xl border border-white/15 hover:border-[#d4af37]/50 text-[#f5f3ef] flex items-center justify-center transition cursor-pointer"
                    >
                      {jewelryRotate ? (
                        <Pause className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Watermarked Brand Signature */}
                <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-serif-luxury text-6xl sm:text-8xl tracking-[0.28em] text-white/[0.035] select-none">
                  {siteConfig.brandName}
                </div>

                {/* Bottom Floating Glassmorphic Customization Dock (Reel 1 Style) */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 max-w-[calc(100%-2rem)] px-4 py-2.5 rounded-2xl bg-[#060608]/82 backdrop-blur-xl border border-white/15 shadow-2xl flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
                  {/* Metal Swatches */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] tracking-[0.14em] uppercase text-[#a8a29e] mr-0.5">
                      Altın
                    </span>
                    {JEWELRY_METAL_PACKS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMetalId(m.id)}
                        title={m.label}
                        className={`w-5 h-5 rounded-full transition-transform cursor-pointer border ${
                          metalId === m.id
                            ? "scale-115 border-[#f5f3ef] ring-2 ring-[#d4af37]/75"
                            : "border-white/25 hover:scale-105"
                        }`}
                        style={{ backgroundColor: m.hex }}
                      />
                    ))}
                  </div>

                  {jewelryMode === "tryon" && (
                    <>
                      {/* Skin Tone Swatches */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] tracking-[0.14em] uppercase text-[#a8a29e] mr-0.5">
                          Ten
                        </span>
                        {SKIN_TONE_PACKS.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setSkinId(s.id)}
                            title={s.name}
                            className={`w-5 h-5 rounded-full transition-transform cursor-pointer border ${
                              skinId === s.id
                                ? "scale-115 border-[#f5f3ef] ring-2 ring-[#d4af37]/75"
                                : "border-white/25 hover:scale-105"
                            }`}
                            style={{ backgroundColor: s.hex }}
                          />
                        ))}
                      </div>

                      {/* Nail Polish ("Oje") Swatches */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] tracking-[0.14em] uppercase text-[#a8a29e] mr-0.5">
                          Oje
                        </span>
                        {NAIL_POLISH_PACKS.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => setNailId(n.id)}
                            title={n.name}
                            className={`w-5 h-5 rounded-full transition-transform cursor-pointer border ${
                              nailId === n.id
                                ? "scale-115 border-[#f5f3ef] ring-2 ring-[#d4af37]/75"
                                : "border-white/25 hover:scale-105"
                            }`}
                            style={{ backgroundColor: n.hex }}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Right: Controls & Exploded Part Inspector */}
              <div className="lg:col-span-4 rounded-3xl border border-white/10 bg-[#0b0b0f] p-6 flex flex-col justify-between space-y-6">
                <div className="space-y-5">
                  {/* Piece Selector */}
                  <div className="space-y-2">
                    <div className="text-[10px] tracking-[0.22em] uppercase text-[#d4af37]">
                      Parça Seçimi
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPiece("ring");
                          setSelectedPartId(null);
                        }}
                        className={`px-3 py-2.5 rounded-xl border text-xs transition cursor-pointer text-left ${
                          piece === "ring"
                            ? "border-[#d4af37]/60 bg-[#d4af37]/15 text-[#f3e3b3]"
                            : "border-white/10 bg-[#0d0d12] text-[#b3ada3] hover:border-white/25"
                        }`}
                      >
                        <div className="font-serif-luxury text-sm">Tektaş Yüzük</div>
                        <div className="text-[10px] opacity-75">2.40 ct GIA</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setPiece("bracelet");
                          setSelectedPartId(null);
                        }}
                        className={`px-3 py-2.5 rounded-xl border text-xs transition cursor-pointer text-left ${
                          piece === "bracelet"
                            ? "border-[#d4af37]/60 bg-[#d4af37]/15 text-[#f3e3b3]"
                            : "border-white/10 bg-[#0d0d12] text-[#b3ada3] hover:border-white/25"
                        }`}
                      >
                        <div className="font-serif-luxury text-sm">Su Yolu Bileklik</div>
                        <div className="text-[10px] opacity-75">8.50 ct Imperial</div>
                      </button>
                    </div>
                  </div>

                  {/* Inspect vs Try-On Mode */}
                  <div className="space-y-2">
                    <div className="text-[10px] tracking-[0.22em] uppercase text-[#d4af37]">
                      Görünüm Modu
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setJewelryMode("inspect")}
                        className={`px-3 py-2.5 rounded-xl border text-[11px] tracking-[0.06em] flex items-center justify-center gap-1.5 transition cursor-pointer ${
                          jewelryMode === "inspect"
                            ? "border-[#d4af37]/60 bg-[#d4af37]/15 text-[#f3e3b3] font-medium"
                            : "border-white/10 bg-[#0d0d12] text-[#b3ada3] hover:border-white/25"
                        }`}
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>Parça İncele</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setJewelryMode("tryon");
                          setJewelryExploded(false);
                          setSelectedPartId(null);
                        }}
                        className={`px-3 py-2.5 rounded-xl border text-[11px] tracking-[0.06em] flex items-center justify-center gap-1.5 transition cursor-pointer ${
                          jewelryMode === "tryon"
                            ? "border-[#d4af37]/60 bg-[#d4af37]/15 text-[#f3e3b3] font-medium"
                            : "border-white/10 bg-[#0d0d12] text-[#b3ada3] hover:border-white/25"
                        }`}
                      >
                        <Hand className="w-3.5 h-3.5" />
                        <span>3D Elde / Kolda</span>
                      </button>
                    </div>
                  </div>

                  {/* Exploded View Button & Interactive Components List */}
                  {jewelryMode === "inspect" ? (
                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={() => {
                          setJewelryExploded((v) => !v);
                          if (jewelryExploded) setSelectedPartId(null);
                        }}
                        className={`w-full py-3 rounded-xl border text-xs tracking-[0.14em] uppercase font-medium flex items-center justify-center gap-2 transition cursor-pointer ${
                          jewelryExploded
                            ? "bg-[#d4af37] text-[#060608] border-[#d4af37]"
                            : "bg-[#d4af37]/12 text-[#f3e3b3] border-[#d4af37]/45 hover:bg-[#d4af37]/25"
                        }`}
                      >
                        {jewelryExploded ? (
                          <>
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Parçaları Birleştir</span>
                          </>
                        ) : (
                          <>
                            <Layers className="w-3.5 h-3.5" />
                            <span>Parçaları Ayır (Patlatılmış Görünüm)</span>
                          </>
                        )}
                      </button>

                      <div className="space-y-1.5">
                        <div className="text-[10px] tracking-[0.18em] uppercase text-[#a8a29e]">
                          Katmanlar (Detay için tıklayın)
                        </div>
                        {activeParts.map((part, idx) => {
                          const isSelected = selectedPartId === part.id;
                          return (
                            <button
                              key={part.id}
                              type="button"
                              onClick={() => {
                                setJewelryExploded(true);
                                setSelectedPartId(isSelected ? null : part.id);
                              }}
                              className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition cursor-pointer ${
                                isSelected
                                  ? "border-[#d4af37]/60 bg-[#d4af37]/12"
                                  : "border-white/[0.08] bg-[#0e0e13] hover:border-white/20"
                              }`}
                            >
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-[#f5f3ef] font-medium">
                                  <span className="text-[#d4af37] font-mono mr-2">
                                    0{idx + 1}
                                  </span>
                                  {part.label}
                                </span>
                              </div>
                              {(isSelected || !activePart) && (
                                <p className="text-[11px] text-[#a8a29e] mt-1 leading-relaxed">
                                  {part.detail}
                                </p>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-2xl border border-[#d4af37]/25 bg-[#d4af37]/[0.06] space-y-2">
                      <div className="flex items-center gap-2 text-xs text-[#f3e3b3] font-medium">
                        <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
                        <span>Canlı 3D {piece === "ring" ? "El" : "Bilek"} Önizlemesi</span>
                      </div>
                      <p className="text-xs text-[#b3ada3] leading-relaxed">
                        Sahneyi sürükleyerek 360° çevirebilir ve yakınlaştırabilirsiniz.
                        Alttaki panelden <strong className="text-[#f5f3ef]">altın</strong>,{" "}
                        <strong className="text-[#f5f3ef]">ten rengi</strong> ve{" "}
                        <strong className="text-[#f5f3ef]">oje</strong> tonlarını anında
                        değiştirin.
                      </p>
                      <div className="pt-1 flex flex-wrap gap-2 text-[11px] text-[#d6d0c4]">
                        <span className="px-2.5 py-1 rounded-full bg-black/40 border border-white/10">
                          Ten: {skinPack.name}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-black/40 border border-white/10">
                          Oje: {nailPack.name}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <a
                  href={jewelryWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-gradient-to-r from-[#e5c77b] via-[#d4af37] to-[#b58e2f] text-[#060608] text-xs tracking-[0.15em] uppercase font-semibold hover:brightness-110 transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Bu Konfigürasyon İçin Teklif Al</span>
                </a>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="studio-mobilya"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* Left: 3D Home Room Viewport */}
              <div className="lg:col-span-8 relative rounded-3xl border border-white/10 overflow-hidden bg-[#221f1c] h-[470px] sm:h-[560px]">
                <FurnitureRoom3DCanvas
                  model={furnitureModel}
                  surfacePack={surfacePack}
                  fabricPack={fabricPack}
                  lighting={lighting}
                  exploded={furnitureExploded}
                  autoRotate={furnitureRotate}
                />

                {/* Top-Left Live Pack Badge */}
                <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-start justify-between gap-3">
                  <div className="px-3.5 py-2 rounded-full bg-[#060608]/78 backdrop-blur-xl border border-white/15 text-[11px] text-[#f5f3ef] flex flex-wrap items-center gap-2 shadow-lg">
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-white/30"
                      style={{ backgroundColor: surfacePack.hex }}
                    />
                    <span>{surfacePack.shortName}</span>
                    <span className="text-white/30">+</span>
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-white/30"
                      style={{ backgroundColor: fabricPack.hex }}
                    />
                    <span className="text-[#f3e3b3]">{fabricPack.shortName}</span>
                  </div>

                  <div className="pointer-events-auto flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setFurnitureExploded((v) => !v)}
                      title="Parçaları Ayır"
                      className={`px-3 h-9 rounded-full backdrop-blur-xl border text-[10px] tracking-[0.12em] uppercase flex items-center gap-1.5 transition cursor-pointer ${
                        furnitureExploded
                          ? "bg-[#d4af37] text-[#060608] border-[#d4af37] font-semibold"
                          : "bg-[#060608]/78 text-[#f5f3ef] border-white/15 hover:border-[#d4af37]/50"
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">
                        {furnitureExploded ? "Birleştir" : "Parçalara Ayır"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setFurnitureRotate((v) => !v)}
                      title={furnitureRotate ? "Döndürmeyi Durdur" : "Otomatik Döndür"}
                      className="w-9 h-9 rounded-full bg-[#060608]/78 backdrop-blur-xl border border-white/15 hover:border-[#d4af37]/50 text-[#f5f3ef] flex items-center justify-center transition cursor-pointer"
                    >
                      {furnitureRotate ? (
                        <Pause className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Bottom Room Lighting Bar */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-2 py-1.5 rounded-full bg-[#060608]/80 backdrop-blur-xl border border-white/15 shadow-2xl flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setLighting("day")}
                    className={`px-3 py-1.5 rounded-full text-[11px] flex items-center gap-1.5 transition cursor-pointer ${
                      lighting === "day"
                        ? "bg-[#d4af37] text-[#060608] font-semibold"
                        : "text-[#d6d0c4] hover:text-white"
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" />
                    <span>Gündüz</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLighting("evening")}
                    className={`px-3 py-1.5 rounded-full text-[11px] flex items-center gap-1.5 transition cursor-pointer ${
                      lighting === "evening"
                        ? "bg-[#d4af37] text-[#060608] font-semibold"
                        : "text-[#d6d0c4] hover:text-white"
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" />
                    <span>Akşam Loş</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLighting("gallery")}
                    className={`px-3 py-1.5 rounded-full text-[11px] flex items-center gap-1.5 transition cursor-pointer ${
                      lighting === "gallery"
                        ? "bg-[#d4af37] text-[#060608] font-semibold"
                        : "text-[#d6d0c4] hover:text-white"
                    }`}
                  >
                    <Lamp className="w-3.5 h-3.5" />
                    <span>Galeri</span>
                  </button>
                </div>
              </div>

              {/* Right: Model + Renk Değişim Paketleri Controls */}
              <div className="lg:col-span-4 rounded-3xl border border-white/10 bg-[#0b0b0f] p-6 flex flex-col justify-between space-y-6">
                <div className="space-y-5">
                  {/* 3D Model Switcher */}
                  <div className="space-y-2">
                    <div className="text-[10px] tracking-[0.22em] uppercase text-[#d4af37]">
                      3D Ev Sahnesi Modeli
                    </div>
                    <div className="space-y-1.5">
                      {FURNITURE_MODELS.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setFurnitureModel(m.id)}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition cursor-pointer ${
                            furnitureModel === m.id
                              ? "border-[#d4af37]/60 bg-[#d4af37]/15 text-[#f3e3b3]"
                              : "border-white/[0.08] bg-[#0e0e13] text-[#d6d0c4] hover:border-white/25"
                          }`}
                        >
                          <div className="font-serif-luxury text-sm">{m.label}</div>
                          <div className="text-[10px] text-[#a8a29e] mt-0.5">
                            {m.subtitle}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Renk Değişim Paketi 1: Ahşap & Mermer */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.2em] uppercase text-[#d4af37]">
                        <Palette className="w-3 h-3" />
                        <span>Ahşap &amp; Mermer Paketi</span>
                      </span>
                      <span className="text-[11px] text-[#f5f3ef]">
                        {surfacePack.shortName}
                      </span>
                    </div>
                    <div className="grid grid-cols-6 gap-2">
                      {FURNITURE_SURFACE_PACKS.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setSurfaceId(s.id)}
                          title={s.name}
                          className={`aspect-square rounded-full border transition-transform cursor-pointer ${
                            surfaceId === s.id
                              ? "scale-110 border-[#f5f3ef] ring-2 ring-[#d4af37]"
                              : "border-white/20 hover:scale-105"
                          }`}
                          style={{
                            background: `linear-gradient(135deg, ${s.hex} 55%, ${s.accent} 100%)`,
                          }}
                        />
                      ))}
                    </div>
                    <p className="text-[11px] text-[#a8a29e]">
                      {surfacePack.description}
                    </p>
                  </div>

                  {/* Renk Değişim Paketi 2: Kumaş & Döşeme */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.2em] uppercase text-[#d4af37]">
                        <Sparkles className="w-3 h-3" />
                        <span>Kumaş &amp; Döşeme Paketi</span>
                      </span>
                      <span className="text-[11px] text-[#f5f3ef]">
                        {fabricPack.shortName}
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                      {FURNITURE_FABRIC_PACKS.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setFabricId(f.id)}
                          title={f.name}
                          className={`aspect-square rounded-full border transition-transform cursor-pointer ${
                            fabricId === f.id
                              ? "scale-110 border-[#f5f3ef] ring-2 ring-[#d4af37]"
                              : "border-white/20 hover:scale-105"
                          }`}
                          style={{ backgroundColor: f.hex }}
                        />
                      ))}
                    </div>
                    <p className="text-[11px] text-[#a8a29e]">
                      {fabricPack.description}
                    </p>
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
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
