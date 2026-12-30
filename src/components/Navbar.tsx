"use client";

import { useState, useEffect } from "react";
import { MessageCircle } from "lucide-react";
import { useCatalog } from "@/components/CatalogProvider";

const NAV_LINKS = [
  { label: "Pırlanta", href: "#pirlanta" },
  { label: "Apple Mac", href: "#apple-mac" },
  { label: "Mobilya", href: "#mobilya" },
  { label: "3D Stüdyo", href: "#studyo-3d" },
  { label: "Koleksiyon", href: "#koleksiyon" },
  { label: "Concierge", href: "#concierge" },
];

export default function Navbar() {
  const [pastHero, setPastHero] = useState(false);
  const { siteConfig, getWhatsAppUrl } = useCatalog();

  useEffect(() => {
    const onScroll = () => {
      setPastHero(window.scrollY > window.innerHeight * 2.2);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const vipHref = getWhatsAppUrl(
    `Merhaba ${siteConfig.brandName} VIP Concierge, özel koleksiyonunuz hakkında birebir danışmanlık almak istiyorum.`
  );

  return (
    <header className="fixed top-4 sm:top-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-4xl">
      <div
        className={`rounded-full px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4 backdrop-blur-xl backdrop-saturate-150 transition-all duration-500 ${
          pastHero
            ? "bg-[#0a0a0e]/78 border border-[#d4af37]/25 shadow-[0_16px_45px_rgba(0,0,0,0.6)]"
            : "bg-[#f5f3ef]/[0.07] border border-[#f5f3ef]/15 shadow-[0_12px_40px_rgba(0,0,0,0.45)]"
        }`}
      >
        {/* Brand Wordmark */}
        <a
          href="#hikaye"
          className="group flex items-center gap-2.5 focus:outline-none shrink-0"
        >
          <span className="h-[1px] w-4 bg-[#d4af37]/75 transition-all duration-300 group-hover:w-6" />
          <span className="font-serif-luxury text-base sm:text-lg tracking-[0.3em] font-medium text-[#f5f3ef] group-hover:text-[#f3e3b3] transition-colors">
            {siteConfig.brandName}
          </span>
        </a>

        {/* Desktop Anchor Links */}
        <nav
          aria-label="Ana Menü"
          className="hidden md:flex items-center gap-5 text-[11px] tracking-[0.18em] uppercase text-[#e7e2d9]/80"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-[#f3e3b3] transition-colors duration-200 whitespace-nowrap"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* VIP WhatsApp Pill */}
        <a
          href={vipHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#d4af37]/50 bg-[#d4af37]/15 hover:bg-[#d4af37] text-[#f3e3b3] hover:text-[#060608] text-[11px] tracking-[0.14em] uppercase font-medium transition-all duration-300 shrink-0"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>WhatsApp VIP</span>
        </a>
      </div>
    </header>
  );
}
