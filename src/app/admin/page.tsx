import React from "react";
import Link from "next/link";
import {
  MessageSquare,
  Briefcase,
  BookOpen,
  Settings,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  Inbox,
} from "lucide-react";
import { serviceCategories } from "@/lib/constants";
import { getEnquiries, getSiteSettings } from "@/lib/storage/admin-store";
import { getDynamicInsightsData } from "@/lib/blog-data";

export const dynamic = "force-dynamic";

function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default async function AdminDashboardPage() {
  const [enquiries, settings, insightsData] = await Promise.all([
    getEnquiries(),
    getSiteSettings(),
    getDynamicInsightsData(),
  ]);

  const totalEnquiries = enquiries.length;
  const last7DaysCount = enquiries.filter(
    (e) => Date.now() - new Date(e.createdAt).getTime() <= 7 * 24 * 60 * 60 * 1000
  ).length;

  const totalServices = serviceCategories.reduce(
    (sum, cat) => sum + cat.services.length,
    0
  );

  // Form source breakdown
  const sourceCounts = enquiries.reduce<Record<string, number>>((acc, item) => {
    const src = item.source || "Website Form";
    acc[src] = (acc[src] || 0) + 1;
    return acc;
  }, {});

  const sourceBreakdown = [
    { label: "Service Page Forms", count: sourceCounts["Service Page"] || 0 },
    { label: "Contact Page Form", count: sourceCounts["Contact Page"] || 0 },
    {
      label: "Home Consultation Form",
      count: sourceCounts["Home Consultation"] || 0,
    },
  ];

  const recentEnquiries = enquiries.slice(0, 6);

  const stats = [
    {
      label: "Total Enquiries",
      value: String(totalEnquiries),
      badge: `${last7DaysCount} Last 7d`,
      icon: Inbox,
      href: "/admin/enquiries",
    },
    {
      label: "Service Page Leads",
      value: String(sourceCounts["Service Page"] || 0),
      badge: `${sourceCounts["Contact Page"] || 0} Contact`,
      icon: Clock,
      href: "/admin/enquiries",
    },
    {
      label: "Blog Articles",
      value: String(insightsData.articles.length),
      badge: `${insightsData.categories.length} Categories`,
      icon: BookOpen,
      href: "/admin/blog",
    },
    {
      label: "Website Services",
      value: String(totalServices),
      badge: `${serviceCategories.length} Categories`,
      icon: Briefcase,
      href: "/services",
    },
  ];

  return (
    <div className="space-y-8 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-brand-text tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-xs sm:text-sm text-brand-muted mt-1">
            Overall activity across {settings.name} enquiries, blog engine, and dynamic site settings.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/enquiries"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-purple text-white text-xs font-semibold hover:bg-brand-purple-hover transition"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Manage Enquiries</span>
          </Link>
          <Link
            href="/admin/settings"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-brand-text text-xs font-semibold hover:bg-slate-50 transition"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Settings</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(23,21,45,0.03)] hover:border-brand-purple/40 hover:shadow-[0_8px_24px_rgba(113,10,198,0.08)] transition flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold text-brand-muted uppercase tracking-wider">
                  {stat.label}
                </span>
                <div className="w-9 h-9 rounded-xl bg-brand-purple-subtle text-brand-purple flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-bold text-brand-text">
                  {stat.value}
                </span>
                <span className="text-xs font-semibold text-brand-purple bg-brand-purple-subtle px-2.5 py-0.5 rounded-full">
                  {stat.badge}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Middle Row: Source Breakdown + Quick Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(23,21,45,0.03)] p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-semibold text-brand-text">
                Enquiries by Website Form
              </h2>
              <p className="text-xs text-brand-muted">
                Submissions captured from Contact, Service, and Consultation forms.
              </p>
            </div>
            <Link
              href="/admin/enquiries"
              className="text-xs font-semibold text-brand-purple hover:underline inline-flex items-center gap-1"
            >
              <span>Filter All</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-4">
            {sourceBreakdown.map((item) => {
              const pct =
                totalEnquiries > 0
                  ? Math.round((item.count / totalEnquiries) * 100)
                  : 0;
              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-brand-text">
                      {item.label}
                    </span>
                    <span className="font-semibold text-brand-muted">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-brand-purple transition-all"
                      style={{ width: `${Math.max(pct, item.count > 0 ? 6 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(23,21,45,0.03)] p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-brand-text mb-1">
              Active System Configuration
            </h2>
            <p className="text-xs text-brand-muted mb-5">
              Current details synced from Settings.
            </p>
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-brand-muted">Contact Phone</span>
                <span className="font-semibold text-brand-text">{settings.phone}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-brand-muted">Enquiries Email</span>
                <span className="font-semibold text-brand-text">{settings.email}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-brand-muted">Response SLA</span>
                <span className="font-semibold text-emerald-700 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {settings.responseSla}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 mt-4 flex items-center gap-3">
            <Link
              href="/admin/blog"
              className="flex-1 text-center py-2 px-3 rounded-xl bg-brand-alt border border-slate-200 text-xs font-semibold text-brand-text hover:border-brand-purple/40 hover:text-brand-purple transition"
            >
              Open Blog Engine
            </Link>
            <Link
              href="/admin/settings"
              className="flex-1 text-center py-2 px-3 rounded-xl bg-brand-purple-subtle text-xs font-semibold text-brand-purple hover:bg-brand-purple hover:text-white transition"
            >
              Edit Settings
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Enquiries Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(23,21,45,0.03)] p-6">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-semibold text-brand-text">
              Recent Website Enquiries
            </h2>
            <p className="text-xs text-brand-muted">
              Latest submissions across all forms on the website.
            </p>
          </div>
          <Link
            href="/admin/enquiries"
            className="text-xs font-semibold text-brand-purple hover:underline inline-flex items-center gap-1"
          >
            <span>View All ({totalEnquiries})</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-brand-muted text-[11px] uppercase font-semibold">
                <th className="py-2.5 px-3">Client</th>
                <th className="py-2.5 px-3">Lead Source</th>
                <th className="py-2.5 px-3">Requested Service</th>
                <th className="py-2.5 px-3 text-right">Received</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentEnquiries.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-xs sm:text-sm text-brand-muted">
                    No website enquiries received yet. Submissions from Contact, Service, and Consultation forms will appear here automatically.
                  </td>
                </tr>
              ) : (
                recentEnquiries.map((enq) => (
                <tr key={enq.id} className="hover:bg-slate-50/70 transition">
                  <td className="py-3 px-3">
                    <Link
                      href={`/admin/enquiries/${enq.id}`}
                      className="font-semibold text-brand-text hover:text-brand-purple transition"
                    >
                      {enq.fullName}
                    </Link>
                    <div className="text-[11px] text-brand-muted">{enq.email}</div>
                  </td>
                  <td className="py-3 px-3">
                    <span className="inline-flex px-2.5 py-0.5 rounded-full bg-brand-purple-subtle text-brand-purple text-[11px] font-semibold">
                      {enq.source}
                    </span>
                    {enq.sourcePage && (
                      <div className="text-[11px] text-brand-muted mt-0.5">{enq.sourcePage}</div>
                    )}
                  </td>
                  <td className="py-3 px-3 text-brand-text font-medium max-w-[240px] truncate">
                    {enq.serviceCategory}
                  </td>
                  <td className="py-3 px-3 text-right text-xs text-brand-muted">
                    {formatRelativeTime(enq.createdAt)}
                  </td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
