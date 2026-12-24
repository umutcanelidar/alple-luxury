"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { useCatalog } from "@/components/CatalogProvider";

export default function Footer() {
  const [showFloating, setShowFloating] = useState(false);
  const { siteConfig, getWhatsAppUrl } = useCatalog();

  useEffect(() => {
    const onScroll = () => setShowFloating(window.scrollY > 420);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const floatingHref = getWhatsAppUrl(
    `Merhaba ${siteConfig.brandName} VIP Concierge, ürünleriniz hakkında bilgi almak istiyorum.`
  );

  return (
    <>
      <footer className="border-t border-white/[0.08] bg-[#050507] py-12">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
          <div className="space-y-1.5">
            <div className="font-serif-luxury text-xl tracking-[0.34em] text-[#f5f3ef]">
              {siteConfig.brandName}
            </div>
            <p className="text-xs text-[#8f897f]">
              Pırlanta · Apple Mac · Lüks Mobilya — {siteConfig.domain}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-[11px] tracking-[0.18em] uppercase text-[#a8a29e]">
            <a href="#pirlanta" className="hover:text-[#f3e3b3] transition-colors">
              Pırlanta
            </a>
            <a href="#apple-mac" className="hover:text-[#f3e3b3] transition-colors">
              Apple Mac
            </a>
            <a href="#mobilya" className="hover:text-[#f3e3b3] transition-colors">
              Mobilya
            </a>
            <a href="#koleksiyon" className="hover:text-[#f3e3b3] transition-colors">
              Koleksiyon
            </a>
            <Link
              href="/admin"
              className="hover:text-[#d4af37] transition-colors text-[#78726a]"
            >
              Yönetim
            </Link>
          </div>

          <div className="text-xs text-[#6f6a62]">
            © 2026 {siteConfig.brandName}. Tüm hakları saklıdır.
          </div>
        </div>
      </footer>

      {/* Floating Bottom-Right WhatsApp VIP Concierge Pill */}
      <AnimatePresence>
        {showFloating && (
          <motion.a
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.92 }}
            transition={{ duration: 0.35 }}
            href={floatingHref}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex fixed bottom-5 right-5 z-40 items-center gap-2.5 px-5 py-3 rounded-full bg-[#0e0e13]/90 backdrop-blur-xl border border-[#d4af37]/55 text-[#f3e3b3] hover:bg-[#d4af37] hover:text-[#060608] text-xs tracking-[0.14em] uppercase font-medium shadow-[0_14px_40px_rgba(0,0,0,0.65)] transition-colors duration-300"
          >
            <span className="w-2 h-2 rounded-full bg-[#d4af37] animate-pulse" />
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp VIP</span>
          </motion.a>
        )}
      </AnimatePresence>
    </>
  );
}
