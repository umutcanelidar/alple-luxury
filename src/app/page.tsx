import { CatalogProvider } from "@/components/CatalogProvider";
import Navbar from "@/components/Navbar";
import HeroCinematic from "@/components/HeroCinematic";
import EditorialChapters from "@/components/EditorialChapters";
import CuratedCatalog from "@/components/CuratedCatalog";
import ConciergeSection from "@/components/ConciergeSection";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <CatalogProvider>
      <main className="min-h-screen bg-[#060608] text-[#f5f3ef]">
        <Navbar />
        <HeroCinematic />
        <EditorialChapters />
        <CuratedCatalog />
        <ConciergeSection />
        <Footer />
      </main>
    </CatalogProvider>
  );
}
