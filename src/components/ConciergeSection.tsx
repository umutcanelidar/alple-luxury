"use client";

import { motion } from "framer-motion";
import { Award, MessageCircle, ShieldCheck, Truck } from "lucide-react";
import { useCatalog } from "@/components/CatalogProvider";

const STEPS = [
  {
    number: "01",
    icon: Award,
    title: "Seçkin Parçayı Belirleyin",
    description:
      "Pırlanta, özel seri Apple Mac veya İtalyan mermer masa koleksiyonumuzdan ilginizi çeken parçayı seçin.",
  },
  {
    number: "02",
    icon: MessageCircle,
    title: "WhatsApp VIP Danışmanla Görüşün",
    description:
      "Güncel kur bazlı özel fiyat teklifini, sertifika detaylarını ve ölçü seçeneklerini doğrudan danışmanınızdan alın.",
  },
  {
    number: "03",
    icon: Truck,
    title: "Özel Sunum & Güvenli Teslimat",
    description:
      "İstanbul içi birebir özel sunum, sigortalı kurye veya adresinizde profesyonel mimari montaj ile teslim alın.",
  },
];

export default function ConciergeSection() {
  const { siteConfig, getWhatsAppUrl } = useCatalog();
  const directHref = getWhatsAppUrl(
    `Merhaba ${siteConfig.brandName} VIP Concierge, kişiye özel sipariş ve randevu hakkında görüşmek istiyorum.`
  );

  return (
    <section
      id="concierge"
      className="relative py-24 sm:py-32 border-t border-white/[0.06] bg-[#060608] overflow-hidden"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#d4af37]/30 to-transparent" />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-20">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-2xl mx-auto space-y-4"
        >
          <span className="text-[11px] tracking-[0.28em] uppercase text-[#d4af37]">
            {siteConfig.brandName} VIP DENEYİMİ
          </span>
          <h2 className="font-serif-luxury text-3xl sm:text-5xl font-normal text-[#f5f3ef]">
            Klasik E-Ticaret Değil,{" "}
            <span className="italic gold-gradient-text">Özel Concierge.</span>
          </h2>
          <p className="text-sm sm:text-base text-[#a8a29e] font-light">
            Yüksek değerli alımlarda ödeme ekranları yerine güvene, şeffaflığa
            ve birebir danışmanlığa inanıyoruz.
          </p>
        </motion.div>

        {/* 3 Step Process */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.7, delay: i * 0.12 }}
                className="relative rounded-2xl border border-white/10 bg-[#0b0b0f] p-7 sm:p-8 space-y-5 hover:border-[#d4af37]/35 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-full border border-[#d4af37]/35 bg-[#d4af37]/10 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#d4af37]" />
                  </div>
                  <span className="font-serif-luxury text-3xl text-white/15">
                    {step.number}
                  </span>
                </div>

                <h3 className="font-serif-luxury text-2xl text-[#f5f3ef]">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#a8a29e] font-light leading-relaxed">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* Dramatic Closing CTA Banner */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.85 }}
          className="relative rounded-3xl border border-[#d4af37]/30 bg-gradient-to-br from-[#121218] via-[#0b0b0f] to-[#060608] p-8 sm:p-14 overflow-hidden"
        >
          <div className="pointer-events-none absolute -right-24 -top-24 w-80 h-80 rounded-full bg-[#d4af37]/12 blur-[100px]" />

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] tracking-[0.24em] uppercase text-[#d4af37]">
                <ShieldCheck className="w-4 h-4" />
                <span>Birebir WhatsApp Hattı · 7/24 Öncelikli Yanıt</span>
              </div>
              <h3 className="font-serif-luxury text-3xl sm:text-4xl text-[#f5f3ef]">
                Aradığınız Özel Parça İçin Hemen Danışmanınıza Yazın.
              </h3>
              <p className="text-sm text-[#b3ada3] font-light">
                Özel karat talebi, CTO Apple Mac siparişi veya villanıza özel
                mermer masa ölçülendirmesi için doğrudan WhatsApp üzerinden
                iletişime geçin.
              </p>
            </div>

            <a
              href={directHref}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center gap-3 px-8 py-4 rounded-full bg-gradient-to-r from-[#e5c77b] via-[#d4af37] to-[#b58e2f] text-[#060608] text-xs tracking-[0.18em] uppercase font-semibold hover:brightness-110 transition-all shadow-[0_14px_45px_rgba(212,175,55,0.28)]"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp VIP Başlat</span>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
