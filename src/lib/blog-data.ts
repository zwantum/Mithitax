import { getPosts, getPost } from "@zwantum/blog/next/server";
import type { Post, Category, BlogSettings } from "@zwantum/blog/types";
import { blogClient } from "@/lib/blogClient";
import type { InsightArticle } from "@/types";

export interface InsightCategoryFilter {
  slug: string;
  label: string;
  count: number;
}

const DEFAULT_FALLBACK_IMAGE = "/images/insights/gst-guide.jpg";

function formatPostDate(iso?: string | null): string {
  if (!iso) return "Recent";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Recent";
  return d.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

function mapBlogPostToInsight(post: Post): InsightArticle & { isHtmlContent?: boolean } {
  const primaryCat = post.categories?.[0];
  return {
    id: post.id,
    slug: post.slug,
    title: post.title,
    category: primaryCat?.name || "General",
    categorySlug: primaryCat?.slug || "general",
    readTime: `${post.reading_time || 3} min read`,
    image: post.featured_image?.url || DEFAULT_FALLBACK_IMAGE,
    summary: post.excerpt || "",
    content: post.content_html || "",
    date: formatPostDate(post.published_at || post.created_at),
    author: post.author?.name || "Mithi Tax Advisory",
    publishedAt: post.published_at || post.created_at,
    isHtmlContent: Boolean(post.content_html),
  };
}

function buildCategoriesFromArticles(
  articles: InsightArticle[],
  dbCategories?: Category[]
): InsightCategoryFilter[] {
  const countMap = new Map<string, InsightCategoryFilter>();

  if (dbCategories && dbCategories.length > 0) {
    for (const cat of dbCategories) {
      if (cat.is_active !== false) {
        countMap.set(cat.slug, {
          slug: cat.slug,
          label: cat.name,
          count: 0,
        });
      }
    }
  }

  for (const article of articles) {
    const slug = article.categorySlug || "general";
    const existing = countMap.get(slug);
    if (existing) {
      existing.count += 1;
    } else {
      countMap.set(slug, {
        slug,
        label: article.category || "General",
        count: 1,
      });
    }
  }

  return Array.from(countMap.values());
}

export async function getDynamicInsightsData(): Promise<{
  articles: InsightArticle[];
  categories: InsightCategoryFilter[];
}> {
  try {
    const settings = await blogClient.settings.get().catch(() => null);
    const limit = settings?.postsPerPage && settings.postsPerPage > 0 ? settings.postsPerPage : 50;

    const [postsRes, dbCategories] = await Promise.all([
      getPosts({ page: 1, limit }, blogClient),
      blogClient.categories.getAll().catch(() => [] as Category[]),
    ]);

    const livePosts = (postsRes?.data || []).map(mapBlogPostToInsight);
    return {
      articles: livePosts,
      categories: buildCategoriesFromArticles(livePosts, dbCategories),
    };
  } catch {
    return {
      articles: [],
      categories: [],
    };
  }
}

export async function resolveBlogRedirect(
  slug: string,
  prefix: "/insights" | "/blog" = "/insights"
): Promise<string | null> {
  try {
    const candidates = [
      `${prefix}/${slug}`,
      `/blog/${slug}`,
      `/insights/${slug}`,
      slug,
    ];
    for (const source of candidates) {
      const rule = await blogClient.redirects.getBySource(source);
      if (rule && rule.destination_url) {
        blogClient.redirects.incrementHit(rule.id).catch(() => {});
        const target = rule.destination_url;
        if (prefix === "/insights" && target.startsWith("/blog/")) {
          return target.replace(/^\/blog\//, "/insights/");
        }
        if (target.startsWith("/") || target.startsWith("http")) {
          return target;
        }
        return `${prefix}/${target}`;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export interface DynamicInsightDetail extends InsightArticle {
  isHtmlContent?: boolean;
  tiptapContent?: Record<string, unknown> | null;
  blogSettings?: Partial<BlogSettings> | null;
}

export async function getDynamicInsightBySlug(
  slug: string
): Promise<DynamicInsightDetail | null> {
  try {
    const [post, settings] = await Promise.all([
      getPost(slug, blogClient),
      blogClient.settings.get().catch(() => null),
    ]);
    if (post) {
      return {
        ...mapBlogPostToInsight(post),
        tiptapContent: post.content || null,
        blogSettings: settings,
      };
    }
  } catch {
    return null;
  }

  return null;
}
