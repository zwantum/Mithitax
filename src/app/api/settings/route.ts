import { NextResponse } from "next/server";
import { getSiteSettings, saveSiteSettings } from "@/lib/storage/admin-store";

export async function GET() {
  try {
    const settings = await getSiteSettings();
    return NextResponse.json({ success: true, data: settings });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to load settings" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const updated = await saveSiteSettings(body);
    return NextResponse.json({
      success: true,
      message: "Settings saved successfully.",
      data: updated,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to save settings" },
      { status: 400 }
    );
  }
}
