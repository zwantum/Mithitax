"use client";

import React from "react";
import { BlogArticleReader, BlogProvider } from "@zwantum/blog/react";
import type { Post } from "@zwantum/blog/types";
import { blogClient } from "@/lib/blogClient";

export default function BlogArticleClient({ post }: { post: Post }) {
  return (
    <BlogProvider client={blogClient}>
      <BlogArticleReader post={post} />
    </BlogProvider>
  );
}
