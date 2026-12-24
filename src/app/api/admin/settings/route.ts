import { NextResponse } from "next/server";
import { SiteConfig } from "@/data/catalog";
import { isAdminRequest } from "@/lib/auth";
import { updateSiteConfig } from "@/lib/store";

export async function PUT(request: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<SiteConfig>;
    const cleanPhone =
      typeof body.whatsappNumber === "string"
        ? body.whatsappNumber.replace(/\D/g, "")
        : "";

    if (body.whatsappNumber !== undefined && cleanPhone.length < 10) {
      return NextResponse.json(
        {
          error:
            "Lütfen ülke koduyla geçerli bir WhatsApp numarası girin (ör. 905321234567).",
        },
        { status: 400 }
      );
    }

    const siteConfig = await updateSiteConfig(body);
    return NextResponse.json({ siteConfig });
  } catch (err) {
    console.error("Admin settings PUT error:", err);
    return NextResponse.json(
      { error: "Ayarlar kaydedilemedi." },
      { status: 500 }
    );
  }
}
