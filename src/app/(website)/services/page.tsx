import React, { Suspense } from "react";
import { serviceCategories } from "@/lib/constants";
import ServicesDirectoryClient from "@/components/website/services/ServicesDirectoryClient";

export const metadata = {
  title: "All Services | Mithi Tax Corporate, GST & Tax Solutions",
  description:
    "Explore our complete suite of business registration, GST filing, income tax compliance, accounting, bookkeeping, and special licensing services.",
};

export default function ServicesPage() {
  return (
    <div className="bg-white pb-10 sm:pb-14">
      <Suspense fallback={<div className="py-16 text-center text-sm text-brand-muted">Loading services...</div>}>
        <ServicesDirectoryClient categories={serviceCategories} />
      </Suspense>
    </div>
  );
}
