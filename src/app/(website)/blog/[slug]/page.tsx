import { notFound, permanentRedirect } from "next/navigation";
import { getPost, getBlogMetadata } from "@zwantum/blog/next/server";
import { blogClient } from "@/lib/blogClient";
import { resolveBlogRedirect } from "@/lib/blog-data";
import BlogArticleClient from "@/components/website/blog/BlogArticleClient";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  try {
    return await getBlogMetadata(slug, blogClient);
  } catch {
    return { title: "Article | Mithi Tax" };
  }
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  let post = null;
  try {
    post = await getPost(slug, blogClient);
  } catch {
    post = null;
  }

  if (!post) {
    const redirectTarget = await resolveBlogRedirect(slug, "/blog");
    if (redirectTarget) {
      permanentRedirect(redirectTarget);
    }
    notFound();
  }

  return (
    <div className="bg-white py-8 sm:py-12">
      <BlogArticleClient post={post} />
    </div>
  );
}
