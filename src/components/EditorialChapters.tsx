"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Check, MessageCircle } from "lucide-react";
import { CHAPTERS, EditorialChapter } from "@/data/catalog";
import { useCatalog } from "@/components/CatalogProvider";

function ChapterStage({
  chapter,
  reversed,
}: {
  chapter: EditorialChapter;
  reversed: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const { getWhatsAppUrl } = useCatalog();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Scroll-linked zoom & vertical parallax for the studio photograph
  const imgScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.15, 1.02, 1]);
  const imgY = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  const ghostY = useTransform(scrollYProgress, [0, 1], ["18%", "-18%"]);
  const lineScale = useTransform(scrollYProgress, [0.1, 0.5], [0, 1]);

  return (
    <section
      id={chapter.id}
      ref={sectionRef}
      className="relative py-24 sm:py-32 lg:py-40 border-t border-white/[0.06] overflow-hidden"
    >
      {/* Ambient Radial Spotlight */}
      <div
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full blur-[140px] opacity-15 ${
          reversed
            ? "left-0 bg-[#d4af37]"
            : "right-0 bg-[#d4af37]"
        }`}
      />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Studio Image Column */}
          <div
            className={`lg:col-span-7 relative ${
              reversed ? "lg:order-2" : "lg:order-1"
            }`}
          >
            {/* Ghost Parallax Chapter Number */}
            <motion.span
              style={{ y: ghostY }}
              className={`pointer-events-none select-none font-serif-luxury text-[7rem] sm:text-[10rem] leading-none font-light text-white/[0.04] absolute -top-10 sm:-top-14 z-0 ${
                reversed ? "-right-2 sm:-right-6" : "-left-2 sm:-left-6"
              }`}
            >
              {chapter.number}
            </motion.span>

            {/* Architectural Frame with Corner Gold Hairlines */}
            <motion.div
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="relative rounded-2xl overflow-hidden border border-[#d4af37]/20 bg-[#0c0c10] shadow-[0_30px_90px_rgba(0,0,0,0.75)] aspect-[16/11]"
            >
              <motion.img
                style={{ scale: imgScale, y: imgY }}
                src={chapter.image}
                alt={chapter.title}
                className="w-full h-full object-cover object-center will-change-transform"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060608]/80 via-transparent to-[#060608]/20" />

              {/* Corner Badge inside Frame */}
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3">
                <span className="px-3 py-1 rounded-full bg-[#060608]/80 backdrop-blur-md border border-[#d4af37]/30 text-[11px] tracking-[0.2em] uppercase text-[#f3e3b3]">
                  Bölüm {chapter.number}
                </span>
                <span className="text-xs text-[#d6d0c4] bg-[#060608]/75 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                  {chapter.subtitle}
                </span>
              </div>
            </motion.div>
          </div>

          {/* Editorial Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.85, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className={`lg:col-span-5 space-y-6 ${
              reversed ? "lg:order-1" : "lg:order-2"
            }`}
          >
            <div className="space-y-3">
              <div className="text-[11px] tracking-[0.26em] uppercase text-[#d4af37] font-medium">
                {chapter.eyebrow}
              </div>

              {/* Scroll-driven horizontal gold hairline */}
              <motion.div
                style={{ scaleX: lineScale, transformOrigin: "0% 50%" }}
                className="h-[1px] w-24 bg-gradient-to-r from-[#d4af37] to-transparent"
              />

              <h2 className="font-serif-luxury text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight leading-[1.12] text-[#f5f3ef]">
                {chapter.title}
              </h2>
            </div>

            <p className="text-sm sm:text-base text-[#b3ada3] font-light leading-relaxed">
              {chapter.narrative}
            </p>

            {/* 3 Craft Highlights */}
            <ul className="space-y-3 pt-2">
              {chapter.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-xs sm:text-sm text-[#e7e2d9]"
                >
                  <span className="mt-0.5 w-5 h-5 rounded-full border border-[#d4af37]/35 bg-[#d4af37]/10 flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 text-[#d4af37]" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Actions */}
            <div className="pt-4 flex flex-wrap items-center gap-4">
              <a
                href={getWhatsAppUrl(chapter.whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#d4af37]/15 hover:bg-[#d4af37] border border-[#d4af37]/50 text-[#f3e3b3] hover:text-[#060608] text-xs tracking-[0.16em] uppercase font-medium transition-all duration-300"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp&apos;tan Özel Bilgi Al</span>
              </a>

              <a
                href="#koleksiyon"
                className="inline-flex items-center gap-1.5 text-xs tracking-[0.16em] uppercase text-[#a8a29e] hover:text-[#f5f3ef] transition-colors"
              >
                <span>Parçaları Gör</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#d4af37]" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default function EditorialChapters() {
  return (
    <div className="bg-[#060608] relative">
      {CHAPTERS.map((chapter, index) => (
        <ChapterStage
          key={chapter.id}
          chapter={chapter}
          reversed={index % 2 === 1}
        />
      ))}
    </div>
  );
}
