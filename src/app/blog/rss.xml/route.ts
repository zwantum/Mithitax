import { blogClient } from "@/lib/blogClient";

export const dynamic = "force-dynamic";

const EMPTY_RSS = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Mithi Tax Blog</title><description>Tax, GST and Business Insights</description></channel></rss>`;

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  if (!supabaseUrl || supabaseUrl.includes("placeholder")) {
    return new Response(EMPTY_RSS, {
      headers: { "Content-Type": "application/xml; charset=utf-8" },
    });
  }

  try {
    const rss = await blogClient.seo.getRss();
    return new Response(rss, {
      headers: { "Content-Type": "application/xml; charset=utf-8" },
    });
  } catch {
    return new Response(EMPTY_RSS, {
      headers: { "Content-Type": "application/xml; charset=utf-8" },
    });
  }
}
