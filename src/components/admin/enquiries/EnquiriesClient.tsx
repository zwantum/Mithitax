"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Eye,
  Trash2,
  Download,
  Filter,
  RefreshCw,
} from "lucide-react";
import type { StoredEnquiry } from "@/lib/storage/admin-store";

interface Props {
  initialEnquiries: StoredEnquiry[];
}

export default function EnquiriesClient({ initialEnquiries }: Props) {
  const [enquiries, setEnquiries] = useState<StoredEnquiry[]>(initialEnquiries);
  const [searchQuery, setSearchQuery] = useState("");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const uniqueSources = useMemo(() => {
    const set = new Set<string>();
    enquiries.forEach((e) => set.add(e.source || "Website Form"));
    return Array.from(set);
  }, [enquiries]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (sourceFilter !== "all" && item.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        item.fullName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.phoneNumber.toLowerCase().includes(q) ||
        (item.companyName || "").toLowerCase().includes(q) ||
        item.serviceCategory.toLowerCase().includes(q) ||
        (item.sourcePage || "").toLowerCase().includes(q)
      );
    });
  }, [enquiries, searchQuery, sourceFilter]);

  const refreshEnquiries = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/enquiries", { cache: "no-store" });
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setEnquiries(json.data);
      }
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/enquiries/${id}`, { method: "DELETE" });
    if (res.ok) {
      setEnquiries((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleExportCsv = () => {
    const headers = [
      "ID",
      "Full Name",
      "Email",
      "Phone",
      "Company",
      "Service",
      "Lead Source",
      "Source Page",
      "Submitted At",
    ];
    const rows = filtered.map((e) => [
      e.id,
      e.fullName,
      e.email,
      e.phoneNumber,
      e.companyName || "",
      e.serviceCategory,
      e.source,
      e.sourcePage || "",
      e.createdAt,
    ]);
    const csv = [headers, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `mithitax-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-brand-text tracking-tight">
            Website Enquiries
          </h1>
          <p className="text-xs sm:text-sm text-brand-muted mt-1">
            Live leads captured from Contact Page, Service Pages, and Home Consultation forms.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={refreshEnquiries}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-brand-text hover:bg-slate-50 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-purple text-white text-xs font-semibold hover:bg-brand-purple-hover transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(23,21,45,0.03)] flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email, phone, company, service, or page..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-purple/20 focus:border-brand-purple"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 text-xs text-brand-muted">
            <Filter className="w-3.5 h-3.5" />
            <span>Lead Source:</span>
          </div>
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-brand-text bg-white focus:outline-none focus:border-brand-purple"
          >
            <option value="all">All Forms</option>
            {uniqueSources.map((src) => (
              <option key={src} value={src}>
                {src}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(23,21,45,0.03)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] uppercase font-semibold text-brand-muted">
              <tr>
                <th className="py-3.5 px-4">Client</th>
                <th className="py-3.5 px-4">Contact</th>
                <th className="py-3.5 px-4">Lead Source</th>
                <th className="py-3.5 px-4">Requested Service</th>
                <th className="py-3.5 px-4">Submitted</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-brand-text">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-sm text-brand-muted">
                    No enquiries received yet. Submissions from Contact, Service, and Consultation forms will appear here automatically.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold">{item.fullName}</div>
                      {item.companyName && (
                        <div className="text-[11px] text-brand-muted">
                          {item.companyName}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div>{item.email}</div>
                      <div className="text-xs text-brand-muted">{item.phoneNumber}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex px-2.5 py-0.5 rounded-full bg-brand-purple-subtle text-brand-purple text-[11px] font-semibold">
                        {item.source}
                      </span>
                      {item.sourcePage && (
                        <div className="text-[11px] text-brand-muted mt-0.5 truncate max-w-[180px]">
                          {item.sourcePage}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-brand-text max-w-[240px] truncate">
                      {item.serviceCategory}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-brand-muted whitespace-nowrap">
                      {new Date(item.createdAt).toLocaleString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/admin/enquiries/${item.id}`}
                          className="inline-flex p-1.5 rounded-lg border border-slate-200 text-brand-muted hover:text-brand-purple hover:bg-slate-50 transition"
                          aria-label="View enquiry"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="inline-flex p-1.5 rounded-lg border border-slate-200 text-brand-muted hover:text-red-600 hover:bg-red-50 transition"
                          aria-label="Delete enquiry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
