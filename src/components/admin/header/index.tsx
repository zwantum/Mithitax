"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink } from "lucide-react";

const ROUTE_TITLES: Record<string, string> = {
  "/admin": "Dashboard Overview",
  "/admin/enquiries": "Website Enquiries",
  "/admin/blog": "Blog Engine",
  "/admin/settings": "Site Settings",
};

export default function AdminHeader() {
  const pathname = usePathname();
  const matchedKey =
    Object.keys(ROUTE_TITLES)
      .sort((a, b) => b.length - a.length)
      .find((key) => pathname === key || (key !== "/admin" && pathname.startsWith(key))) ||
    "/admin";

  const title = ROUTE_TITLES[matchedKey];

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-6 sm:px-8 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold text-brand-text">{title}</span>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <Link
          href="/"
          target="_blank"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-brand-muted hover:text-brand-text hover:bg-slate-50 transition-colors"
        >
          <span>Live Website</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-brand-purple text-white flex items-center justify-center font-semibold text-xs">
            SA
          </div>
          <div className="hidden md:block text-left text-xs">
            <div className="font-semibold text-brand-text leading-tight">
              Super Admin
            </div>
            <div className="text-[11px] text-brand-muted">
              mithitax.in@gmail.com
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
