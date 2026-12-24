import { NextResponse } from "next/server";
import { CategoryId } from "@/data/catalog";
import { isAdminRequest } from "@/lib/auth";
import {
  addProduct,
  deleteProduct,
  ProductInput,
  updateProduct,
} from "@/lib/store";

const VALID_CATEGORIES = new Set<CategoryId>([
  "pirlanta",
  "apple-mac",
  "mobilya",
]);

function validateProductBody(
  body: Record<string, unknown>
): { data?: ProductInput; error?: string } {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const category = body.category as CategoryId;
  const description =
    typeof body.description === "string" ? body.description.trim() : "";

  if (!title) {
    return { error: "Ürün başlığı zorunludur." };
  }
  if (!VALID_CATEGORIES.has(category)) {
    return { error: "Geçersiz kategori seçimi." };
  }
  if (!description) {
    return { error: "Ürün açıklaması zorunludur." };
  }

  const rawSpecs = Array.isArray(body.specs)
    ? body.specs.filter((s): s is string => typeof s === "string")
    : typeof body.specs === "string"
      ? body.specs.split("\n")
      : [];

  return {
    data: {
      category,
      title,
      subtitle: typeof body.subtitle === "string" ? body.subtitle : "",
      badge: typeof body.badge === "string" ? body.badge : "",
      availability:
        typeof body.availability === "string" ? body.availability : "",
      specs: rawSpecs.map((s) => s.trim()).filter(Boolean),
      description,
      image: typeof body.image === "string" ? body.image : "",
    },
  };
}

export async function POST(request: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const parsed = validateProductBody(body);
    if (parsed.error || !parsed.data) {
      return NextResponse.json(
        { error: parsed.error || "Geçersiz ürün verisi." },
        { status: 400 }
      );
    }

    const result = await addProduct(parsed.data);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error("Admin products POST error:", err);
    return NextResponse.json(
      { error: "Ürün eklenirken hata oluştu." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const id = typeof body.id === "string" ? body.id.trim() : "";
    if (!id) {
      return NextResponse.json(
        { error: "Güncellenecek ürün kimliği eksik." },
        { status: 400 }
      );
    }

    const parsed = validateProductBody(body);
    if (parsed.error || !parsed.data) {
      return NextResponse.json(
        { error: parsed.error || "Geçersiz ürün verisi." },
        { status: 400 }
      );
    }

    const result = await updateProduct(id, parsed.data);
    if (!result) {
      return NextResponse.json(
        { error: "Ürün bulunamadı." },
        { status: 404 }
      );
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("Admin products PUT error:", err);
    return NextResponse.json(
      { error: "Ürün güncellenirken hata oluştu." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const url = new URL(request.url);
    let id = url.searchParams.get("id")?.trim() || "";

    if (!id) {
      try {
        const body = (await request.json()) as { id?: string };
        id = typeof body.id === "string" ? body.id.trim() : "";
      } catch {
        // Query string only
      }
    }

    if (!id) {
      return NextResponse.json(
        { error: "Silinecek ürün kimliği belirtilmedi." },
        { status: 400 }
      );
    }

    const result = await deleteProduct(id);
    if (!result.deleted) {
      return NextResponse.json(
        { error: "Ürün bulunamadı." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, products: result.products });
  } catch (err) {
    console.error("Admin products DELETE error:", err);
    return NextResponse.json(
      { error: "Ürün silinirken hata oluştu." },
      { status: 500 }
    );
  }
}
