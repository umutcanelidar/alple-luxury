"use client";

import { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowDown, MessageCircle, Sparkles } from "lucide-react";
import { useCatalog } from "@/components/CatalogProvider";

interface HeroCinematicProps {
  /** İsteğe bağlı: Müşteriden gelen MP4 tanıtım videosu verildiğinde scroll ile kare kare oynatır. */
  videoSrc?: string;
}

export default function HeroCinematic({ videoSrc }: HeroCinematicProps) {
  const trackRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { siteConfig, getWhatsAppUrl } = useCatalog();

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  // Smooth damped progress (mirrors the RAF lerp curve of Sunset Skyline Hero)
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.4,
  });

  // Optional real MP4 video scrubbing hook
  useMotionValueEvent(smoothProgress, "change", (p) => {
    const vid = videoRef.current;
    if (vid && Number.isFinite(vid.duration) && vid.duration > 0) {
      vid.currentTime = p * vid.duration;
    }
  });

  // --- Layer 0 (z-0): Deep Vault Background & Champagne Solar Bloom ---
  const bgScale = useTransform(smoothProgress, [0, 1], [1, 1.32]);
  const bgY = useTransform(smoothProgress, [0, 1], ["0%", "-6%"]);
  const flareOpacity = useTransform(
    smoothProgress,
    [0, 0.35, 0.85, 1],
    [0.16, 0.35, 0.85, 0.7]
  );
  const flareScale = useTransform(smoothProgress, [0, 0.85], [0.85, 1.3]);

  // --- Layer 1 (z-1): Giant Depth-Sandwiched "ALPLE" Brand Mark (p: 0.58 -> 0.90) ---
  const brandOpacity = useTransform(smoothProgress, [0.58, 0.88], [0, 1]);
  const brandY = useTransform(smoothProgress, [0.58, 0.9], [36, -16]);
  const brandScale = useTransform(smoothProgress, [0.58, 0.9], [0.94, 1]);
  const brandTrackingNum = useTransform(smoothProgress, [0.58, 0.9], [0.38, 0.14]);
  const brandLetterSpacing = useMotionTemplate`${brandTrackingNum}em`;
  const brandBlurNum = useTransform(smoothProgress, [0.58, 0.88], [10, 0]);
  const brandFilter = useMotionTemplate`blur(${brandBlurNum}px)`;

  // --- Layer 2 (z-2): Architectural Portal Push-Through (p: 0.00 -> 0.72) ---
  const portalScale = useTransform(smoothProgress, [0, 0.72], [1, 2.75]);
  const portalOpacity = useTransform(smoothProgress, [0.52, 0.72], [1, 0]);

  // --- Layer 2 (z-2): Foreground Obsidian Plinth Cutout (p: 0.72 -> 0.96) ---
  // Sits at z-2 *in front of* the z-1 giant ALPLE mark to create the 3D depth-sandwich illusion
  const cutoutOpacity = useTransform(smoothProgress, [0.72, 0.94], [0, 1]);
  const cutoutY = useTransform(smoothProgress, [0.72, 0.96], [44, 0]);

  // --- Layer 3 (z-3): Initial Intro Headline Exit (p: 0.00 -> 0.30) ---
  const introOpacity = useTransform(smoothProgress, [0, 0.28], [1, 0]);
  const introY = useTransform(smoothProgress, [0, 0.3], [0, -32]);
  const introScale = useTransform(smoothProgress, [0, 0.3], [1, 0.95]);
  const introBlurNum = useTransform(smoothProgress, [0, 0.28], [0, 12]);
  const introFilter = useMotionTemplate`blur(${introBlurNum}px)`;

  // --- Layer 3 (z-3): Climax Interactive CTAs (p: 0.80 -> 0.96) ---
  const ctaOpacity = useTransform(smoothProgress, [0.8, 0.96], [0, 1]);
  const ctaY = useTransform(smoothProgress, [0.8, 0.96], [20, 0]);
  const ctaPointerEvents = useTransform(smoothProgress, (p) =>
    p >= 0.8 ? "auto" : "none"
  );

  // --- Layer 4 (z-4): Scroll Prompt Fade (p: 0.00 -> 0.12) ---
  const scrollPromptOpacity = useTransform(smoothProgress, [0, 0.12], [1, 0]);

  const vipHref = getWhatsAppUrl(
    `Merhaba ${siteConfig.brandName} VIP Concierge, pırlanta, Apple Mac ve lüks mobilya koleksiyonunuz hakkında özel görüşme talep ediyorum.`
  );

  return (
    <section
      id="hikaye"
      ref={trackRef}
      className="relative h-[320vh] bg-[#060608]"
    >
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[#060608]">
        {/* ================================================================
            LAYER 0 (z-0): Deep Vault Background + Champagne Solar Flare
           ================================================================ */}
        <motion.div
          style={{ scale: bgScale, y: bgY }}
          className="absolute inset-0 z-0 will-change-transform"
        >
          {videoSrc ? (
            <video
              ref={videoRef}
              src={videoSrc}
              muted
              playsInline
              preload="auto"
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <img
              src="/images/hero-obsidian.jpg"
              alt="ALPLE Obsidyen Lüks Galeri Atmosferi"
              className="w-full h-full object-cover object-center opacity-80"
            />
          )}
        </motion.div>

        {/* Champagne Golden Horizon Glow */}
        <motion.div
          style={{ opacity: flareOpacity, scale: flareScale }}
          className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center will-change-transform"
        >
          <div className="w-[72vw] h-[44vh] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(243,227,179,0.45)_0%,rgba(212,175,55,0.22)_38%,transparent_72%)] blur-2xl translate-y-[6%]" />
        </motion.div>

        {/* Subtle grain texture */}
        <div className="pointer-events-none absolute inset-0 z-0 film-grain opacity-25" />

        {/* ================================================================
            LAYER 1 (z-1): Giant Depth-Sandwiched "ALPLE" Brand Mark
           ================================================================ */}
        <div className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center px-[6%] pb-[14vh]">
          <motion.div
            style={{
              opacity: brandOpacity,
              y: brandY,
              scale: brandScale,
              letterSpacing: brandLetterSpacing,
              filter: brandFilter,
            }}
            className="font-serif-luxury text-[clamp(4.2rem,17vw,14.5rem)] font-semibold leading-none text-center select-none gold-gradient-text drop-shadow-[0_12px_60px_rgba(0,0,0,0.7)] will-change-transform"
          >
            {siteConfig.brandName}
          </motion.div>
        </div>

        {/* ================================================================
            LAYER 2 (z-2): Architectural Portal Push-Through + Foreground Silhouette
           ================================================================ */}
        {/* 2A. Gallery Portal & Mullions (flies past the camera over p = 0..0.72) */}
        <motion.div
          style={{ scale: portalScale, opacity: portalOpacity }}
          className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center will-change-transform"
        >
          {/* Left & Right Obsidian Gallery Columns */}
          <div className="absolute inset-y-0 left-0 w-[10%] sm:w-[14%] bg-gradient-to-r from-[#040406] via-[#060608]/95 to-transparent border-r border-[#d4af37]/20" />
          <div className="absolute inset-y-0 right-0 w-[10%] sm:w-[14%] bg-gradient-to-l from-[#040406] via-[#060608]/95 to-transparent border-l border-[#d4af37]/20" />

          {/* Top & Bottom Gallery Architrave */}
          <div className="absolute inset-x-0 top-0 h-[12%] bg-gradient-to-b from-[#040406] to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-[16%] bg-gradient-to-t from-[#040406] via-[#060608]/80 to-transparent" />

          {/* Center Window Mullion Frame */}
          <div className="w-[74%] sm:w-[66%] h-[68%] rounded-sm border border-[#d4af37]/25 shadow-[inset_0_0_90px_rgba(0,0,0,0.75)] relative">
            <div className="absolute top-0 left-0 w-6 h-6 border-t border-l border-[#f3e3b3]/60" />
            <div className="absolute top-0 right-0 w-6 h-6 border-t border-r border-[#f3e3b3]/60" />
            <div className="absolute bottom-0 left-0 w-6 h-6 border-b border-l border-[#f3e3b3]/60" />
            <div className="absolute bottom-0 right-0 w-6 h-6 border-b border-r border-[#f3e3b3]/60" />
          </div>
        </motion.div>

        {/* 2B. Foreground Obsidian Plinth Silhouette (sandwiches in front of ALPLE at z-2) */}
        <motion.div
          style={{ opacity: cutoutOpacity, y: cutoutY }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] flex flex-col items-center justify-end will-change-transform"
        >
          <svg
            viewBox="0 0 1440 340"
            preserveAspectRatio="none"
            className="w-full h-[30vh] sm:h-[34vh] block"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="obsidianSilhouette" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#141419" />
                <stop offset="45%" stopColor="#08080b" />
                <stop offset="100%" stopColor="#060608" />
              </linearGradient>
              <linearGradient id="goldEdge" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="rgba(212,175,55,0)" />
                <stop offset="50%" stopColor="rgba(243,227,179,0.55)" />
                <stop offset="100%" stopColor="rgba(212,175,55,0)" />
              </linearGradient>
            </defs>
            {/* Sculpted architectural obsidian ridge & central diamond plinth */}
            <path
              d="M0,340 L0,235 L260,188 L520,218 L665,135 L720,96 L775,135 L920,218 L1180,188 L1440,235 L1440,340 Z"
              fill="url(#obsidianSilhouette)"
            />
            <path
              d="M0,235 L260,188 L520,218 L665,135 L720,96 L775,135 L920,218 L1180,188 L1440,235"
              fill="none"
              stroke="url(#goldEdge)"
              strokeWidth="1.5"
            />
          </svg>
        </motion.div>

        {/* ================================================================
            LAYER 3 (z-3): 4-Stop Vignette + Initial Intro + Climax CTAs
           ================================================================ */}
        {/* 4-stop vertical vignette matching the Sunset Skyline tone */}
        <div
          className="pointer-events-none absolute inset-0 z-[3]"
          style={{
            background:
              "linear-gradient(180deg, rgba(6,6,8,0.52) 0%, rgba(6,6,8,0) 30%, rgba(6,6,8,0.18) 70%, rgba(6,6,8,0.78) 100%)",
          }}
        />

        {/* 3A. Initial Editorial Headline (fades/blurs out during p = 0.00 -> 0.30) */}
        <motion.div
          style={{
            opacity: introOpacity,
            y: introY,
            scale: introScale,
            filter: introFilter,
          }}
          className="pointer-events-none absolute inset-0 z-[3] flex flex-col items-center justify-center text-center px-5 sm:px-8 will-change-transform"
        >
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[#d4af37]/35 bg-[#0e0e12]/70 backdrop-blur-md mb-6">
            <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
            <span className="text-[11px] tracking-[0.28em] uppercase text-[#f3e3b3]">
              {siteConfig.city}
            </span>
          </div>

          <h1 className="font-serif-luxury text-4xl sm:text-6xl md:text-7xl font-normal tracking-tight leading-[1.06] text-[#f5f3ef] max-w-4xl drop-shadow-[0_6px_32px_rgba(0,0,0,0.65)]">
            Nadir Olanın{" "}
            <span className="italic gold-gradient-text font-light">
              Tek Adresi.
            </span>
          </h1>

          <p className="mt-5 text-sm sm:text-base text-[#d6d0c4] font-light max-w-xl leading-relaxed">
            Pırlanta, özel seri Apple Mac ve İtalyan mermer masalar — ilk
            bakışta fark edilen sessiz güç.
          </p>
        </motion.div>

        {/* 3B. Climax Interactive CTA Bar (appears at p = 0.80 -> 0.96 above silhouette) */}
        <motion.div
          style={{
            opacity: ctaOpacity,
            y: ctaY,
            pointerEvents: ctaPointerEvents,
          }}
          className="absolute inset-x-0 bottom-[8vh] sm:bottom-[9vh] z-[3] flex flex-col items-center text-center px-5 space-y-5 will-change-transform"
        >
          <p className="text-[11px] sm:text-xs tracking-[0.28em] uppercase text-[#f3e3b3]/90">
            Pırlanta &middot; Apple Mac &middot; Lüks Mobilya
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto">
            <a
              href="#pirlanta"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3 rounded-full bg-gradient-to-r from-[#e5c77b] via-[#d4af37] to-[#b58e2f] text-[#060608] text-xs tracking-[0.18em] uppercase font-semibold hover:brightness-110 transition-all duration-300 shadow-[0_12px_40px_rgba(212,175,55,0.3)]"
            >
              <span>Koleksiyonu Keşfet</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </a>

            <a
              href={vipHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3 rounded-full border border-[#d4af37]/45 bg-[#0e0e12]/80 backdrop-blur-md text-[#f3e3b3] hover:bg-[#d4af37]/20 text-xs tracking-[0.18em] uppercase font-medium transition-all duration-300"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>WhatsApp VIP Danışman</span>
            </a>
          </div>
        </motion.div>

        {/* ================================================================
            LAYER 4 (z-4): Bouncing Scroll Cue & Bottom 2px Gold Progress Track
           ================================================================ */}
        <motion.div
          style={{ opacity: scrollPromptOpacity }}
          className="pointer-events-none absolute bottom-7 left-1/2 -translate-x-1/2 z-[4] flex flex-col items-center gap-2"
        >
          <span className="text-[10px] tracking-[0.32em] uppercase text-[#f5f3ef]/75">
            KAYDIRIN
          </span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
          >
            <ArrowDown className="w-4 h-4 text-[#f3e3b3]/85" />
          </motion.div>
        </motion.div>

        {/* Bottom 2px Scroll Progress Bar */}
        <div className="pointer-events-none absolute bottom-0 inset-x-0 z-[4] h-[2px] bg-[#f5f3ef]/12">
          <motion.div
            style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
            className="h-full w-full bg-gradient-to-r from-[#a88435] via-[#f3e3b3] to-[#d4af37]"
          />
        </div>
      </div>
    </section>
  );
}
