import { blogClient } from "@/lib/blogClient";

export const dynamic = "force-dynamic";

const EMPTY_SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>`;

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  if (!supabaseUrl || supabaseUrl.includes("placeholder")) {
    return new Response(EMPTY_SITEMAP, {
      headers: { "Content-Type": "application/xml; charset=utf-8" },
    });
  }

  try {
    const sitemap = await blogClient.seo.getSitemap();
    return new Response(sitemap, {
      headers: { "Content-Type": "application/xml; charset=utf-8" },
    });
  } catch {
    return new Response(EMPTY_SITEMAP, {
      headers: { "Content-Type": "application/xml; charset=utf-8" },
    });
  }
}
