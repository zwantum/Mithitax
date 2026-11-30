"use client";

import React, { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BlogOverview,
  PostList,
  PostEditor,
  CategoryManager,
  AuthorManager,
  MediaLibrary,
  CommentManager,
  BlogSettingsView,
  ToastContainer,
} from "@zwantum/blog/admin";
import { blogClient } from "@/lib/blogClient";

function BlogAdminContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const view = searchParams.get("view") || "overview";
  const postId = searchParams.get("postId") || undefined;

  const siteUrl =
    typeof window !== "undefined" ? window.location.origin : "https://mithitax.com";

  const goTo = (nextView: string, id?: string) => {
    const params = new URLSearchParams();
    if (nextView && nextView !== "overview") params.set("view", nextView);
    if (id) params.set("postId", id);
    const qs = params.toString();
    router.push(qs ? `/admin/blog?${qs}` : "/admin/blog");
  };

  return (
    <div className="w-full">
      <ToastContainer />
      {view === "overview" && (
        <BlogOverview
          client={blogClient}
          onNavigateToPosts={() => goTo("posts")}
          onNavigateToNewPost={() => goTo("new-post")}
          onNavigateToEditPost={(id) => goTo("edit-post", id)}
        />
      )}
      {view === "posts" && (
        <PostList
          client={blogClient}
          onNavigateToNewPost={() => goTo("new-post")}
          onNavigateToEditPost={(id) => goTo("edit-post", id)}
        />
      )}
      {view === "new-post" && (
        <PostEditor
          client={blogClient}
          siteUrl={siteUrl}
          basePath="/blog"
          onBack={() => goTo("posts")}
          onSaveSuccess={() => goTo("posts")}
        />
      )}
      {view === "edit-post" && (
        <PostEditor
          client={blogClient}
          postId={postId}
          siteUrl={siteUrl}
          basePath="/blog"
          onBack={() => goTo("posts")}
          onSaveSuccess={() => goTo("posts")}
        />
      )}
      {view === "categories" && (
        <CategoryManager client={blogClient} siteUrl={siteUrl} basePath="/blog" />
      )}
      {view === "authors" && <AuthorManager client={blogClient} />}
      {view === "media" && <MediaLibrary client={blogClient} />}
      {view === "comments" && <CommentManager client={blogClient} />}
      {view === "settings" && <BlogSettingsView client={blogClient} />}
    </div>
  );
}

export default function AdminBlogPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full py-12 text-center text-sm text-brand-muted">
          Loading Blog Engine...
        </div>
      }
    >
      <BlogAdminContent />
    </Suspense>
  );
}
