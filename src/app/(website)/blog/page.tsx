import Link from "next/link";
import { getPosts } from "@zwantum/blog/next/server";
import { blogClient } from "@/lib/blogClient";

export const revalidate = 60;

export const metadata = {
  title: "Blog & Articles | Mithi Tax",
  description:
    "Read the latest articles, tax guides, GST updates, and compliance insights from Mithi Tax.",
};

export default async function BlogPage() {
  let posts: Awaited<ReturnType<typeof getPosts>>["data"] = [];
  try {
    const result = await getPosts({ page: 1, limit: 12 }, blogClient);
    posts = result?.data || [];
  } catch {
    posts = [];
  }

  return (
    <main className="max-w-content mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="mb-10">
        <span className="text-xs font-semibold tracking-wider text-brand-purple uppercase">
          MITHI TAX BLOG
        </span>
        <div className="w-8 h-[2px] bg-brand-lime mt-1.5 rounded-full" />
        <h1 className="text-3xl sm:text-4xl font-semibold text-brand-text tracking-tight mt-3">
          Articles &amp; Guides
        </h1>
      </div>

      {posts.length === 0 ? (
        <div className="p-10 rounded-2xl bg-slate-50 border border-slate-200/80 text-center text-sm text-brand-muted">
          No published blog posts yet. Publish articles from the{" "}
          <Link href="/admin/blog" className="text-brand-purple font-semibold hover:underline">
            Admin Blog Engine
          </Link>
          .
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group flex flex-col justify-between p-6 rounded-2xl bg-white border border-slate-200/90 shadow-[0_4px_16px_rgba(23,21,45,0.03)] hover:border-brand-purple/40 hover:-translate-y-1 transition-all duration-300"
            >
              <div>
                <h2 className="text-lg font-semibold text-brand-text group-hover:text-brand-purple transition-colors mb-2">
                  {post.title}
                </h2>
                {post.excerpt && (
                  <p className="text-xs sm:text-sm text-brand-muted line-clamp-3 leading-relaxed">
                    {post.excerpt}
                  </p>
                )}
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-semibold text-brand-purple">
                Read Article →
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
