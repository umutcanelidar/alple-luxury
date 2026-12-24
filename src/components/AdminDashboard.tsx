"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  KeyRound,
  LogOut,
  MessageCircle,
  Package,
  Pencil,
  Plus,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  CategoryId,
  LuxuryProduct,
  SITE_CONFIG,
  SiteConfig,
  buildWhatsAppUrl,
} from "@/data/catalog";

type AdminTab = "products" | "settings";
type FilterCategory = "all" | CategoryId;

interface ProductFormState {
  id?: string;
  category: CategoryId;
  title: string;
  subtitle: string;
  badge: string;
  availability: string;
  specsText: string;
  description: string;
  image: string;
}

const STUDIO_PRESETS: { label: string; url: string; category: CategoryId }[] = [
  {
    label: "Pırlanta Stüdyo",
    url: "/images/diamond-editorial.jpg",
    category: "pirlanta",
  },
  {
    label: "Apple Mac Stüdyo",
    url: "/images/apple-mac-editorial.jpg",
    category: "apple-mac",
  },
  {
    label: "Lüks Masa Stüdyo",
    url: "/images/luxury-table-editorial.jpg",
    category: "mobilya",
  },
];

function createEmptyForm(category: CategoryId = "pirlanta"): ProductFormState {
  const defaultImg =
    STUDIO_PRESETS.find((p) => p.category === category)?.url ||
    "/images/diamond-editorial.jpg";
  return {
    category,
    title: "",
    subtitle: "",
    badge: "VIP Seçki",
    availability: "Özel Sunum & VIP Randevu",
    specsText: "",
    description: "",
    image: defaultImg,
  };
}

export default function AdminDashboard() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  // Login state
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // Data state
  const [products, setProducts] = useState<LuxuryProduct[]>([]);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(SITE_CONFIG);
  const [activeTab, setActiveTab] = useState<AdminTab>("products");
  const [filterCat, setFilterCat] = useState<FilterCategory>("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Modal & Form state
  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(() => createEmptyForm());
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formError, setFormError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Settings state
  const [settingsForm, setSettingsForm] = useState<SiteConfig>(SITE_CONFIG);
  const [savingSettings, setSavingSettings] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const showToast = useCallback((type: "success" | "error", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3600);
  }, []);

  const loadCatalog = useCallback(async () => {
    const res = await fetch("/api/catalog", { cache: "no-store" });
    if (!res.ok) return;
    const data = (await res.json()) as {
      products?: LuxuryProduct[];
      siteConfig?: SiteConfig;
    };
    if (Array.isArray(data.products)) setProducts(data.products);
    if (data.siteConfig) {
      setSiteConfig(data.siteConfig);
      setSettingsForm(data.siteConfig);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/auth", { cache: "no-store" });
        const data = (await res.json()) as { authenticated?: boolean };
        if (active && data.authenticated) {
          setAuthenticated(true);
          await loadCatalog();
        }
      } finally {
        if (active) setCheckingAuth(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadCatalog]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setLoginError(data.error || "Hatalı şifre.");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      await loadCatalog();
    } catch {
      setLoginError("Sunucuya bağlanılamadı.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
  };

  const openNewProduct = () => {
    const defaultCat: CategoryId =
      filterCat === "all" ? "pirlanta" : filterCat;
    setForm(createEmptyForm(defaultCat));
    setFormError("");
    setEditorOpen(true);
  };

  const openEditProduct = (item: LuxuryProduct) => {
    setForm({
      id: item.id,
      category: item.category,
      title: item.title,
      subtitle: item.subtitle,
      badge: item.badge,
      availability: item.availability,
      specsText: item.specs.join("\n"),
      description: item.description,
      image: item.image,
    });
    setFormError("");
    setEditorOpen(true);
  };

  const handleImageFile = async (file: File) => {
    setFormError("");
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setFormError(data.error || "Fotoğraf yüklenemedi.");
        return;
      }
      setForm((prev) => ({ ...prev, image: data.url! }));
      showToast("success", "Fotoğraf yüklendi.");
    } catch {
      setFormError("Fotoğraf yüklenirken bağlantı hatası oluştu.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!form.title.trim() || !form.description.trim()) {
      setFormError("Lütfen en az ürün başlığı ve açıklama girin.");
      return;
    }

    setSavingProduct(true);
    try {
      const payload = {
        id: form.id,
        category: form.category,
        title: form.title.trim(),
        subtitle: form.subtitle.trim(),
        badge: form.badge.trim(),
        availability: form.availability.trim(),
        specs: form.specsText
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
        description: form.description.trim(),
        image: form.image.trim(),
      };

      const isEdit = Boolean(form.id);
      const res = await fetch("/api/admin/products", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        products?: LuxuryProduct[];
        error?: string;
      };

      if (!res.ok || !data.products) {
        setFormError(data.error || "Ürün kaydedilemedi.");
        return;
      }

      setProducts(data.products);
      setEditorOpen(false);
      showToast(
        "success",
        isEdit
          ? "Ürün güncellendi ve vitrine yansıtıldı."
          : "Yeni ürün eklendi ve vitrinde yayınlandı."
      );
    } catch {
      setFormError("Kayıt sırasında hata oluştu.");
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      const res = await fetch(
        `/api/admin/products?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      const data = (await res.json()) as {
        products?: LuxuryProduct[];
        error?: string;
      };
      if (!res.ok || !data.products) {
        showToast("error", data.error || "Ürün silinemedi.");
        return;
      }
      setProducts(data.products);
      setConfirmDeleteId(null);
      showToast("success", "Ürün katalogdan kaldırıldı.");
    } catch {
      showToast("error", "Silme işlemi sırasında hata oluştu.");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settingsForm),
      });
      const data = (await res.json()) as {
        siteConfig?: SiteConfig;
        error?: string;
      };
      if (!res.ok || !data.siteConfig) {
        showToast("error", data.error || "Ayarlar kaydedilemedi.");
        return;
      }
      setSiteConfig(data.siteConfig);
      setSettingsForm(data.siteConfig);
      showToast("success", "WhatsApp ve mağaza ayarları güncellendi.");
    } catch {
      showToast("error", "Ayarlar kaydedilirken hata oluştu.");
    } finally {
      setSavingSettings(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#060608] text-[#f5f3ef] flex items-center justify-center">
        <div className="text-xs tracking-[0.25em] uppercase text-[#d4af37] animate-pulse">
          ALPLE Studio Yükleniyor...
        </div>
      </div>
    );
  }

  // =========================================================================
  // LOGIN GATE
  // =========================================================================
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#060608] text-[#f5f3ef] flex items-center justify-center p-5 relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(212,175,55,0.12),transparent_60%)]" />

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 w-full max-w-md rounded-3xl border border-[#d4af37]/30 bg-[#0b0b10]/90 backdrop-blur-xl p-7 sm:p-9 shadow-[0_30px_90px_rgba(0,0,0,0.8)] space-y-6"
        >
          <div className="space-y-2 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#d4af37]/35 bg-[#d4af37]/10 text-[10px] tracking-[0.24em] uppercase text-[#f3e3b3]">
              <KeyRound className="w-3 h-3 text-[#d4af37]" />
              <span>Yönetim Paneli</span>
            </div>
            <h1 className="font-serif-luxury text-3xl sm:text-4xl tracking-[0.14em] text-[#f5f3ef] pt-1">
              {SITE_CONFIG.brandName}
            </h1>
            <p className="text-xs text-[#a8a29e]">
              Ürün, fotoğraf ve WhatsApp VIP hattınızı yönetmek için giriş
              yapın.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block text-[11px] tracking-[0.16em] uppercase text-[#c7c2b8]"
              >
                Yönetim Şifresi
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Şifrenizi girin"
                  autoFocus
                  className="w-full rounded-xl border border-white/15 bg-[#060608] px-4 py-3 pr-11 text-sm text-[#f5f3ef] placeholder:text-[#5c5750] focus:outline-none focus:border-[#d4af37]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Şifreyi göster"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8f897f] hover:text-[#f3e3b3] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {loginError && (
              <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#e5c77b] via-[#d4af37] to-[#b58e2f] text-[#060608] text-xs tracking-[0.18em] uppercase font-semibold hover:brightness-110 transition-all cursor-pointer disabled:opacity-60"
            >
              {loggingIn ? "Kontrol Ediliyor..." : "Panele Giriş Yap"}
            </button>
          </form>

          <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-[#8f897f]">
            <span>
              Demo şifresi:{" "}
              <code className="text-[#f3e3b3] font-mono">alple2026</code>
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-[#d4af37] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Vitrine Dön</span>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // AUTHENTICATED DASHBOARD
  // =========================================================================
  const filteredProducts =
    filterCat === "all"
      ? products
      : products.filter((p) => p.category === filterCat);

  const countByCat = (cat: CategoryId) =>
    products.filter((p) => p.category === cat).length;

  return (
    <div className="min-h-screen bg-[#060608] text-[#f5f3ef] pb-16">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#08080c]/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-serif-luxury text-xl tracking-[0.26em] text-[#f5f3ef]">
              {siteConfig.brandName}
            </span>
            <span className="px-2.5 py-0.5 rounded-full border border-[#d4af37]/35 bg-[#d4af37]/10 text-[10px] tracking-[0.18em] uppercase text-[#f3e3b3]">
              Studio CMS
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/15 hover:border-[#d4af37]/50 text-xs text-[#e7e2d9] hover:text-[#f3e3b3] transition-colors"
            >
              <span>Vitrine Git</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#d4af37]" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] text-xs text-[#a8a29e] hover:text-[#f5f3ef] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Çıkış</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-20 right-4 sm:right-8 z-50 max-w-sm rounded-2xl border border-[#d4af37]/45 bg-[#0e0e14]/95 backdrop-blur-xl px-4 py-3 shadow-[0_16px_45px_rgba(0,0,0,0.7)] flex items-center gap-2.5 text-xs"
          >
            <CheckCircle2
              className={`w-4 h-4 shrink-0 ${
                toast.type === "success" ? "text-[#d4af37]" : "text-red-400"
              }`}
            />
            <span className="text-[#f5f3ef]">{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 pt-8 space-y-8">
        {/* Stats Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
          <div className="rounded-2xl border border-white/10 bg-[#0b0b10] p-4 sm:p-5">
            <div className="text-[11px] tracking-[0.16em] uppercase text-[#a8a29e]">
              Toplam Ürün
            </div>
            <div className="font-serif-luxury text-3xl text-[#f3e3b3] mt-1">
              {products.length}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0b0b10] p-4 sm:p-5">
            <div className="text-[11px] tracking-[0.16em] uppercase text-[#a8a29e]">
              Pırlanta
            </div>
            <div className="font-serif-luxury text-3xl text-[#f5f3ef] mt-1">
              {countByCat("pirlanta")}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0b0b10] p-4 sm:p-5">
            <div className="text-[11px] tracking-[0.16em] uppercase text-[#a8a29e]">
              Apple Mac
            </div>
            <div className="font-serif-luxury text-3xl text-[#f5f3ef] mt-1">
              {countByCat("apple-mac")}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0b0b10] p-4 sm:p-5">
            <div className="text-[11px] tracking-[0.16em] uppercase text-[#a8a29e]">
              Lüks Mobilya
            </div>
            <div className="font-serif-luxury text-3xl text-[#f5f3ef] mt-1">
              {countByCat("mobilya")}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="inline-flex items-center gap-1 p-1 rounded-full border border-white/10 bg-[#0b0b10] max-w-full overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab("products")}
              className={`inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full text-[11px] sm:text-xs tracking-[0.1em] sm:tracking-[0.12em] uppercase whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === "products"
                  ? "bg-gradient-to-r from-[#e5c77b] to-[#d4af37] text-[#060608] font-semibold"
                  : "text-[#b3ada3] hover:text-[#f5f3ef]"
              }`}
            >
              <Package className="w-3.5 h-3.5 shrink-0" />
              <span>Ürün Yönetimi</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              className={`inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full text-[11px] sm:text-xs tracking-[0.1em] sm:tracking-[0.12em] uppercase whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === "settings"
                  ? "bg-gradient-to-r from-[#e5c77b] to-[#d4af37] text-[#060608] font-semibold"
                  : "text-[#b3ada3] hover:text-[#f5f3ef]"
              }`}
            >
              <Settings className="w-3.5 h-3.5 shrink-0" />
              <span>WhatsApp &amp; Ayarlar</span>
            </button>
          </div>

          {activeTab === "products" && (
            <button
              type="button"
              onClick={openNewProduct}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#e5c77b] via-[#d4af37] to-[#b58e2f] text-[#060608] text-xs tracking-[0.14em] uppercase font-semibold hover:brightness-110 transition-all shadow-[0_10px_30px_rgba(212,175,55,0.25)] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Yeni Ürün Ekle</span>
            </button>
          )}
        </div>

        {/* =================================================================
            TAB 1: PRODUCT MANAGEMENT
           ================================================================= */}
        {activeTab === "products" && (
          <div className="space-y-6">
            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "all", label: "Tümü" },
                  { id: "pirlanta", label: "Pırlanta" },
                  { id: "apple-mac", label: "Apple Mac" },
                  { id: "mobilya", label: "Lüks Mobilya" },
                ] as { id: FilterCategory; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterCat(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs tracking-[0.1em] uppercase border transition-colors cursor-pointer ${
                    filterCat === tab.id
                      ? "border-[#d4af37]/60 bg-[#d4af37]/15 text-[#f3e3b3]"
                      : "border-white/10 bg-[#0b0b10] text-[#a8a29e] hover:text-[#f5f3ef]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Product List Grid */}
            {filteredProducts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/15 bg-[#0b0b10] p-12 text-center space-y-3">
                <p className="text-sm text-[#a8a29e]">
                  Bu kategoride henüz ürün bulunmuyor.
                </p>
                <button
                  type="button"
                  onClick={openNewProduct}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#d4af37]/50 text-xs uppercase tracking-[0.14em] text-[#f3e3b3] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>İlk Ürünü Ekle</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredProducts.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-white/10 bg-[#0b0b10] overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[16/10] bg-[#060608]">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover object-center"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b10] via-transparent to-black/25" />
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                          <span className="px-2.5 py-1 rounded-full bg-[#060608]/80 border border-[#d4af37]/35 text-[10px] tracking-[0.16em] uppercase text-[#f3e3b3]">
                            {item.badge}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-[#060608]/80 border border-white/15 text-[10px] tracking-[0.14em] uppercase text-[#c7c2b8]">
                            {item.categoryLabel}
                          </span>
                        </div>
                      </div>

                      <div className="p-5 space-y-2">
                        <div className="text-[11px] tracking-[0.14em] uppercase text-[#d4af37]">
                          {item.availability}
                        </div>
                        <h2 className="font-serif-luxury text-2xl text-[#f5f3ef] leading-snug">
                          {item.title}
                        </h2>
                        <p className="text-xs text-[#a8a29e]">
                          {item.subtitle}
                        </p>
                        <p className="text-xs text-[#8f897f] line-clamp-2 pt-1">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 border-t border-white/[0.07] flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[#78726a]">
                        {item.specs.length} teknik özellik
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditProduct(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/15 hover:border-[#d4af37]/50 text-xs text-[#e7e2d9] hover:text-[#f3e3b3] transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Düzenle</span>
                        </button>

                        {confirmDeleteId === item.id ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(item.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-500/20 border border-red-400/50 text-xs text-red-200 hover:bg-red-500/35 transition-colors cursor-pointer"
                          >
                            <span>Onayla Sil</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            aria-label={`${item.title} sil`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-white/10 hover:border-red-400/40 text-xs text-[#a8a29e] hover:text-red-300 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =================================================================
            TAB 2: WHATSAPP & STOREFRONT SETTINGS
           ================================================================= */}
        {activeTab === "settings" && (
          <form
            onSubmit={handleSaveSettings}
            className="max-w-2xl rounded-3xl border border-white/10 bg-[#0b0b10] p-6 sm:p-8 space-y-6"
          >
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-[11px] tracking-[0.2em] uppercase text-[#d4af37]">
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Concierge &amp; Marka Ayarları</span>
              </div>
              <h2 className="font-serif-luxury text-3xl text-[#f5f3ef]">
                WhatsApp VIP ve Vitrin Kimliği
              </h2>
              <p className="text-xs text-[#a8a29e]">
                Buradaki değişiklikler tüm ürün butonlarına ve vitrin başlıklarına
                anında yansır.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-[0.14em] text-[#c7c2b8]">
                  WhatsApp VIP Numarası (Ülke koduyla, + olmadan)
                </label>
                <input
                  type="text"
                  value={settingsForm.whatsappNumber}
                  onChange={(e) =>
                    setSettingsForm((prev) => ({
                      ...prev,
                      whatsappNumber: e.target.value,
                    }))
                  }
                  placeholder="905321234567"
                  className="w-full rounded-xl border border-white/15 bg-[#060608] px-4 py-3 text-sm text-[#f5f3ef] focus:outline-none focus:border-[#d4af37]"
                />
                <p className="text-[11px] text-[#8f897f] break-all">
                  Canlı bağlantı önizlemesi:{" "}
                  <span className="text-[#f3e3b3]">
                    {buildWhatsAppUrl(
                      "Merhaba, bilgi almak istiyorum.",
                      settingsForm.whatsappNumber
                    )}
                  </span>
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#c7c2b8]">
                    Marka Adı
                  </label>
                  <input
                    type="text"
                    value={settingsForm.brandName}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        brandName: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#060608] px-4 py-3 text-sm text-[#f5f3ef] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#c7c2b8]">
                    Alan Adı (Domain)
                  </label>
                  <input
                    type="text"
                    value={settingsForm.domain}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        domain: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#060608] px-4 py-3 text-sm text-[#f5f3ef] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-[0.14em] text-[#c7c2b8]">
                  Üst Bilgi / Konum Metni
                </label>
                <input
                  type="text"
                  value={settingsForm.city}
                  onChange={(e) =>
                    setSettingsForm((prev) => ({
                      ...prev,
                      city: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#060608] px-4 py-3 text-sm text-[#f5f3ef] focus:outline-none focus:border-[#d4af37]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#e5c77b] via-[#d4af37] to-[#b58e2f] text-[#060608] text-xs tracking-[0.16em] uppercase font-semibold hover:brightness-110 transition-all cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {savingSettings ? "Kaydediliyor..." : "Ayarları Kaydet"}
              </span>
            </button>
          </form>
        )}
      </main>

      {/* ===================================================================
          PRODUCT CREATE / EDIT MODAL
         =================================================================== */}
      <AnimatePresence>
        {editorOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEditorOpen(false)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={form.id ? "Ürünü Düzenle" : "Yeni Ürün Ekle"}
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[#d4af37]/30 bg-[#0b0b10] p-6 sm:p-8 shadow-[0_30px_100px_rgba(0,0,0,0.85)] space-y-6"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] tracking-[0.22em] uppercase text-[#d4af37]">
                    ALPLE Katalog Editörü
                  </span>
                  <h2 className="font-serif-luxury text-2xl sm:text-3xl text-[#f5f3ef]">
                    {form.id ? "Ürünü Düzenle" : "Yeni Ürün Ekle"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  aria-label="Kapat"
                  className="w-9 h-9 rounded-full border border-white/15 bg-[#060608] flex items-center justify-center text-[#d6d0c4] hover:text-[#f3e3b3] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveProduct} className="space-y-5">
                {/* Image Upload & Preview */}
                <div className="space-y-3">
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#c7c2b8]">
                    Ürün Fotoğrafı
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                    <div className="sm:col-span-5 aspect-[16/11] rounded-2xl overflow-hidden border border-white/15 bg-[#060608] relative">
                      {form.image ? (
                        <img
                          src={form.image}
                          alt="Ürün önizleme"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#6f6a62]">
                          <ImagePlus className="w-8 h-8" />
                        </div>
                      )}
                      {uploadingImage && (
                        <div className="absolute inset-0 bg-black/70 flex items-center justify-center text-xs text-[#f3e3b3]">
                          Yükleniyor...
                        </div>
                      )}
                    </div>

                    <div className="sm:col-span-7 space-y-2.5">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleImageFile(f);
                        }}
                      />

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingImage}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-[#d4af37]/50 bg-[#d4af37]/10 hover:bg-[#d4af37]/20 text-xs text-[#f3e3b3] transition-colors cursor-pointer"
                      >
                        <Upload className="w-4 h-4" />
                        <span>Cihazdan Fotoğraf Yükle (JPG / PNG / WebP)</span>
                      </button>

                      <div className="flex flex-wrap gap-1.5">
                        {STUDIO_PRESETS.map((preset) => (
                          <button
                            key={preset.url}
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({ ...prev, image: preset.url }))
                            }
                            className="px-2.5 py-1 rounded-full border border-white/10 bg-[#060608] hover:border-[#d4af37]/40 text-[10px] text-[#b3ada3] hover:text-[#f3e3b3] cursor-pointer"
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>

                      <input
                        type="text"
                        value={form.image}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, image: e.target.value }))
                        }
                        placeholder="/images/... veya harici görsel URL"
                        className="w-full rounded-xl border border-white/10 bg-[#060608] px-3 py-2 text-xs text-[#c7c2b8] focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>
                  </div>
                </div>

                {/* Category */}
                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#c7c2b8]">
                    Kategori
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["pirlanta", "apple-mac", "mobilya"] as CategoryId[]).map(
                      (cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({ ...prev, category: cat }))
                          }
                          className={`py-2.5 rounded-xl border text-xs tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                            form.category === cat
                              ? "border-[#d4af37] bg-[#d4af37]/20 text-[#f3e3b3] font-semibold"
                              : "border-white/10 bg-[#060608] text-[#a8a29e] hover:text-[#f5f3ef]"
                          }`}
                        >
                          {CATEGORY_LABELS[cat]}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {/* Title & Subtitle */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="product-title"
                      className="block text-xs uppercase tracking-[0.14em] text-[#c7c2b8]"
                    >
                      Ürün Başlığı *
                    </label>
                    <input
                      id="product-title"
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, title: e.target.value }))
                      }
                      placeholder="Örn: 3.50 ct GIA Cushion Tektaş"
                      className="w-full rounded-xl border border-white/15 bg-[#060608] px-3.5 py-2.5 text-sm text-[#f5f3ef] focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="product-subtitle"
                      className="block text-xs uppercase tracking-[0.14em] text-[#c7c2b8]"
                    >
                      Kısa Alt Başlık
                    </label>
                    <input
                      id="product-subtitle"
                      type="text"
                      value={form.subtitle}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          subtitle: e.target.value,
                        }))
                      }
                      placeholder="Örn: D Renk · VVS1 · 18K Altın"
                      className="w-full rounded-xl border border-white/15 bg-[#060608] px-3.5 py-2.5 text-sm text-[#f5f3ef] focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>
                </div>

                {/* Badge & Availability */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="product-badge"
                      className="block text-xs uppercase tracking-[0.14em] text-[#c7c2b8]"
                    >
                      Üst Rozet
                    </label>
                    <input
                      id="product-badge"
                      type="text"
                      value={form.badge}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, badge: e.target.value }))
                      }
                      placeholder="GIA Sertifikalı / Özel CTO"
                      className="w-full rounded-xl border border-white/15 bg-[#060608] px-3.5 py-2.5 text-sm text-[#f5f3ef] focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="product-availability"
                      className="block text-xs uppercase tracking-[0.14em] text-[#c7c2b8]"
                    >
                      Stok / Sunum Durumu
                    </label>
                    <input
                      id="product-availability"
                      type="text"
                      value={form.availability}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          availability: e.target.value,
                        }))
                      }
                      placeholder="Özel Sunum & VIP Randevu"
                      className="w-full rounded-xl border border-white/15 bg-[#060608] px-3.5 py-2.5 text-sm text-[#f5f3ef] focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="product-description"
                    className="block text-xs uppercase tracking-[0.14em] text-[#c7c2b8]"
                  >
                    Detaylı Açıklama *
                  </label>
                  <textarea
                    id="product-description"
                    rows={3}
                    required
                    value={form.description}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Ürünün hikâyesi, işçilik detayları ve teslimat ayrıcalıkları..."
                    className="w-full rounded-xl border border-white/15 bg-[#060608] px-3.5 py-2.5 text-sm text-[#f5f3ef] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>

                {/* Specs (one per line) */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="product-specs"
                    className="block text-xs uppercase tracking-[0.14em] text-[#c7c2b8]"
                  >
                    Öne Çıkan Özellikler (Her satıra bir özellik yazın)
                  </label>
                  <textarea
                    id="product-specs"
                    rows={3}
                    value={form.specsText}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        specsText: e.target.value,
                      }))
                    }
                    placeholder={
                      "Uluslararası GIA Sertifikalı\n18K Şampanya Altın Montür\nİstanbul İçi Kapalı Kasa VIP Teslimat"
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#060608] px-3.5 py-2.5 text-sm text-[#f5f3ef] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>

                {formError && (
                  <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
                    {formError}
                  </div>
                )}

                <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setEditorOpen(false)}
                    className="w-full sm:w-auto px-5 py-3 rounded-full border border-white/15 text-xs uppercase tracking-[0.14em] text-[#c7c2b8] hover:text-[#f5f3ef] cursor-pointer"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="submit"
                    disabled={savingProduct || uploadingImage}
                    className="w-full sm:w-auto px-7 py-3 rounded-full bg-gradient-to-r from-[#e5c77b] via-[#d4af37] to-[#b58e2f] text-[#060608] text-xs uppercase tracking-[0.16em] font-semibold hover:brightness-110 transition-all cursor-pointer disabled:opacity-60"
                  >
                    {savingProduct ? "Kaydediliyor..." : "Kaydet & Yayınla"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
