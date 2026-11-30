"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquare,
  BookOpen,
  Settings,
  LogOut,
  ExternalLink,
  Home,
  FileText,
  Folder,
  Users,
  Image as ImageIcon,
  MessageCircle,
  Sliders,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

const blogSubItems = [
  { name: "Overview", view: "overview", href: "/admin/blog", icon: Home },
  { name: "Posts", view: "posts", href: "/admin/blog?view=posts", icon: FileText },
  { name: "Categories", view: "categories", href: "/admin/blog?view=categories", icon: Folder },
  { name: "Authors", view: "authors", href: "/admin/blog?view=authors", icon: Users },
  { name: "Media", view: "media", href: "/admin/blog?view=media", icon: ImageIcon },
  { name: "Comments", view: "comments", href: "/admin/blog?view=comments", icon: MessageCircle },
  { name: "Blog Settings", view: "settings", href: "/admin/blog?view=settings", icon: Sliders },
];

function SidebarNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentBlogView = searchParams.get("view") || "overview";
  const isBlogRoute = pathname.startsWith("/admin/blog");
  const [isBlogOpen, setIsBlogOpen] = useState(false);

  return (
    <nav className="space-y-1.5">
      <Link
        href="/admin"
        className={cn(
          "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150",
          pathname === "/admin"
            ? "bg-brand-purple text-white shadow-[0_6px_16px_rgba(113,10,198,0.22)]"
            : "text-slate-600 hover:text-brand-text hover:bg-slate-100/80"
        )}
      >
        <LayoutDashboard
          className={cn(
            "w-4 h-4 flex-shrink-0",
            pathname === "/admin" ? "text-brand-lime" : "text-slate-400"
          )}
        />
        <span>Dashboard</span>
      </Link>

      <Link
        href="/admin/enquiries"
        className={cn(
          "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150",
          pathname.startsWith("/admin/enquiries")
            ? "bg-brand-purple text-white shadow-[0_6px_16px_rgba(113,10,198,0.22)]"
            : "text-slate-600 hover:text-brand-text hover:bg-slate-100/80"
        )}
      >
        <MessageSquare
          className={cn(
            "w-4 h-4 flex-shrink-0",
            pathname.startsWith("/admin/enquiries")
              ? "text-brand-lime"
              : "text-slate-400"
          )}
        />
        <span>Enquiries</span>
      </Link>

      <div>
        <button
          type="button"
          onClick={() => setIsBlogOpen((prev) => !prev)}
          aria-expanded={isBlogOpen}
          className={cn(
            "w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer",
            isBlogRoute
              ? "bg-brand-purple text-white shadow-[0_6px_16px_rgba(113,10,198,0.22)]"
              : "text-slate-600 hover:text-brand-text hover:bg-slate-100/80"
          )}
        >
          <span className="flex items-center gap-3">
            <BookOpen
              className={cn(
                "w-4 h-4 flex-shrink-0",
                isBlogRoute ? "text-brand-lime" : "text-slate-400"
              )}
            />
            <span>Blog</span>
          </span>
          <ChevronDown
            className={cn(
              "w-4 h-4 transition-transform duration-200",
              isBlogOpen ? "rotate-180" : "",
              isBlogRoute ? "text-white/90" : "text-slate-400"
            )}
          />
        </button>

        {/* Collapsible Blog Dropdown Options */}
        {isBlogOpen && (
          <div className="mt-1.5 ml-3 pl-3 border-l border-slate-200 space-y-1">
            {blogSubItems.map((sub) => {
              const SubIcon = sub.icon;
              const isSubActive =
                isBlogRoute &&
                (currentBlogView === sub.view ||
                  ((currentBlogView === "new-post" || currentBlogView === "edit-post") &&
                    sub.view === "posts"));

              return (
                <Link
                  key={sub.view}
                  href={sub.href}
                  className={cn(
                    "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    isSubActive
                      ? "bg-brand-purple-subtle text-brand-purple font-semibold"
                      : "text-slate-600 hover:text-brand-text hover:bg-slate-100/70"
                  )}
                >
                  <SubIcon className="w-4 h-4 flex-shrink-0" />
                  <span>{sub.name}</span>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <Link
        href="/admin/settings"
        className={cn(
          "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150",
          pathname.startsWith("/admin/settings")
            ? "bg-brand-purple text-white shadow-[0_6px_16px_rgba(113,10,198,0.22)]"
            : "text-slate-600 hover:text-brand-text hover:bg-slate-100/80"
        )}
      >
        <Settings
          className={cn(
            "w-4 h-4 flex-shrink-0",
            pathname.startsWith("/admin/settings")
              ? "text-brand-lime"
              : "text-slate-400"
          )}
        />
        <span>Settings</span>
      </Link>
    </nav>
  );
}

export default function AdminSidebar() {
  return (
    <aside className="w-64 sticky top-0 h-screen overflow-y-auto bg-white text-brand-text flex flex-col justify-between border-r border-slate-200/80 shrink-0">
      <div>
        {/* Brand */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-200/80">
          <Link href="/admin" className="flex items-center gap-2">
            <Image
              src="/logos/MithiTax_Logo.webp"
              alt="Mithi Tax"
              width={132}
              height={34}
              priority
              className="h-8 w-auto object-contain"
            />
          </Link>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand-purple-subtle text-brand-purple font-semibold uppercase tracking-wider">
            Admin
          </span>
        </div>

        {/* Navigation Section */}
        <div className="px-4 pt-5 pb-4">
          <div className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            Workspace
          </div>
          <Suspense fallback={<div className="h-40" />}>
            <SidebarNav />
          </Suspense>
        </div>
      </div>

      {/* Footer / Website & Exit */}
      <div className="p-4 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-500">
        <Link
          href="/"
          target="_blank"
          className="inline-flex items-center gap-1.5 hover:text-brand-purple transition-colors font-medium"
        >
          <span>View Site</span>
          <ExternalLink className="w-3 h-3" />
        </Link>
        <Link
          href="/login"
          className="hover:text-red-600 transition-colors inline-flex items-center gap-1 font-medium"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Exit</span>
        </Link>
      </div>
    </aside>
  );
}
