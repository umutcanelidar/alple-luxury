import { NextResponse } from "next/server";
import { readStore } from "@/lib/store";

export async function GET() {
  try {
    const store = await readStore();
    return NextResponse.json(store, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (err) {
    console.error("Catalog GET error:", err);
    return NextResponse.json(
      { error: "Katalog verisi okunamadı." },
      { status: 500 }
    );
  }
}
