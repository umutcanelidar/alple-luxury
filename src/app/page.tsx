import { CatalogProvider } from "@/components/CatalogProvider";
import Navbar from "@/components/Navbar";
import HeroCinematic from "@/components/HeroCinematic";
import EditorialChapters from "@/components/EditorialChapters";
import Interactive3DAtelier from "@/components/Interactive3DAtelier";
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
        <Interactive3DAtelier />
        <CuratedCatalog />
        <ConciergeSection />
        <Footer />
      </main>
    </CatalogProvider>
  );
}
