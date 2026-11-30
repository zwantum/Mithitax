import React, { Suspense } from "react";
import { getDynamicInsightsData } from "@/lib/blog-data";
import InsightsListingClient from "@/components/website/insights/InsightsListingClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Insights & Regulatory Updates | Mithi Tax",
  description:
    "Explore practical guides, expert insights, and important updates on GST registration, company incorporation, income tax compliance, and accounting.",
};

export default async function InsightsPage() {
  const { articles, categories } = await getDynamicInsightsData();

  return (
    <div className="bg-white pb-12 sm:pb-16">
      <Suspense fallback={<div className="py-16 text-center text-sm text-brand-muted">Loading insights...</div>}>
        <InsightsListingClient articles={articles} categories={categories} />
      </Suspense>
    </div>
  );
}
