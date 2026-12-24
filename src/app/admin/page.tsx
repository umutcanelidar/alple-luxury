import type { Metadata } from "next";
import AdminDashboard from "@/components/AdminDashboard";

export const metadata: Metadata = {
  title: "ALPLE | Yönetim Paneli",
  description: "ALPLE ürün, görsel ve WhatsApp VIP Concierge yönetim paneli.",
};

export default function AdminPage() {
  return <AdminDashboard />;
}
