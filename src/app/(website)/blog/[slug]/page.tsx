import { notFound, permanentRedirect } from "next/navigation";
import { getPost, getBlogMetadata } from "@zwantum/blog/next/server";
import { BlogArticleReader, BlogProvider } from "@zwantum/blog/react";
import { blogClient } from "@/lib/blogClient";
import { resolveBlogRedirect } from "@/lib/blog-data";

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
      <BlogProvider client={blogClient}>
        <BlogArticleReader post={post} />
      </BlogProvider>
    </div>
  );
}
