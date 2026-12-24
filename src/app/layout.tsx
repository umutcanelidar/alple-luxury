import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ALPLE | Pırlanta, Apple Mac & Lüks Mobilya — Özel Kürasyon",
  description:
    "Seçkin pırlantalar, özel Apple Mac serileri ve mimari lüks masalar. Birebir WhatsApp VIP Concierge ile kişiye özel deneyim.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="dark scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[#060608] text-[#f5f3ef] font-sans antialiased selection:bg-[#d4af37]/30 selection:text-[#f5f3ef] overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
