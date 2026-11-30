"use client";

import React from "react";
import { BlogProvider, BlogContent, CommentSection } from "@zwantum/blog/react";
import { blogClient } from "@/lib/blogClient";

interface DynamicBlogArticleBodyProps {
  postId: string;
  contentHtml?: string;
  tiptapContent?: Record<string, unknown> | null;
  enableDropCap?: boolean;
  enableTableOfContents?: boolean;
  enableComments?: boolean;
}

export default function DynamicBlogArticleBody({
  postId,
  contentHtml,
  tiptapContent,
  enableDropCap = false,
  enableTableOfContents = true,
  enableComments = false,
}: DynamicBlogArticleBodyProps) {
  const hasTiptapNodes =
    tiptapContent &&
    typeof tiptapContent === "object" &&
    Array.isArray((tiptapContent as { content?: unknown[] }).content) &&
    ((tiptapContent as { content?: unknown[] }).content?.length ?? 0) > 0;

  const contentInput = hasTiptapNodes ? tiptapContent : contentHtml || "";

  return (
    <BlogProvider client={blogClient}>
      <div className="space-y-8">
        <BlogContent
          content={contentInput}
          enableDropCap={enableDropCap}
          enableTableOfContents={enableTableOfContents}
          className="!text-[0.975rem] sm:!text-[1.0625rem] [&_h2]:!text-[1.2rem] sm:[&_h2]:!text-[1.45rem] [&_h3]:!text-[1.05rem] sm:[&_h3]:!text-[1.2rem]"
        />

        {enableComments && (
          <div className="pt-8 border-t border-slate-200/80">
            <CommentSection postId={postId} />
          </div>
        )}
      </div>
    </BlogProvider>
  );
}
