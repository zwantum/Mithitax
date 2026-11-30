"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Mail,
  Phone,
  Building2,
  Globe,
  CheckCircle2,
  Save,
} from "lucide-react";
import type { EnquiryStatus, StoredEnquiry } from "@/lib/storage/admin-store";

const STATUS_OPTIONS: { value: EnquiryStatus; label: string }[] = [
  { value: "new", label: "New Lead" },
  { value: "contacted", label: "Contacted" },
  { value: "in_progress", label: "In Progress" },
  { value: "converted", label: "Converted" },
  { value: "closed", label: "Closed" },
];

export default function EnquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [enquiry, setEnquiry] = useState<StoredEnquiry | null>(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<EnquiryStatus>("new");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`/api/enquiries/${id}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        if (json.success && json.data) {
          setEnquiry(json.data);
          setStatus(json.data.status);
          setNotes(json.data.notes || "");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleSave = async (nextStatus?: EnquiryStatus) => {
    const targetStatus = nextStatus || status;
    setSaving(true);
    setSavedMsg("");
    try {
      const res = await fetch(`/api/enquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: targetStatus, notes }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setEnquiry(json.data);
        setStatus(json.data.status);
        setSavedMsg("Changes saved");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto py-12 text-center text-sm text-brand-muted">
        Loading enquiry details...
      </div>
    );
  }

  if (!enquiry) {
    return (
      <div className="max-w-3xl mx-auto space-y-4 py-12 text-center">
        <p className="text-sm text-brand-muted">Enquiry not found.</p>
        <Link
          href="/admin/enquiries"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-purple hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to all enquiries</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        href="/admin/enquiries"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-purple hover:underline"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to all enquiries</span>
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-[0_2px_12px_rgba(23,21,45,0.03)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-[11px] uppercase font-bold text-brand-purple tracking-wider">
                {enquiry.id}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-medium">
                {enquiry.source}
              </span>
            </div>
            <h1 className="text-2xl font-semibold text-brand-text">
              {enquiry.fullName}
            </h1>
            <p className="text-xs text-brand-muted mt-0.5">
              Submitted on{" "}
              {new Date(enquiry.createdAt).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-brand-purple-subtle text-brand-purple text-xs font-semibold">
              {enquiry.source}
            </span>
          </div>
        </div>

        {/* Contact Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60 flex items-start gap-3">
            <Mail className="w-4 h-4 text-brand-purple mt-0.5" />
            <div>
              <div className="text-[11px] font-semibold text-brand-muted uppercase">
                Email Address
              </div>
              <a
                href={`mailto:${enquiry.email}`}
                className="text-xs sm:text-sm font-semibold text-brand-text hover:underline"
              >
                {enquiry.email}
              </a>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60 flex items-start gap-3">
            <Phone className="w-4 h-4 text-brand-purple mt-0.5" />
            <div>
              <div className="text-[11px] font-semibold text-brand-muted uppercase">
                Phone Number
              </div>
              <a
                href={`tel:${enquiry.phoneNumber.replace(/\s+/g, "")}`}
                className="text-xs sm:text-sm font-semibold text-brand-text hover:underline"
              >
                {enquiry.phoneNumber}
              </a>
            </div>
          </div>

          {enquiry.companyName && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60 flex items-start gap-3">
              <Building2 className="w-4 h-4 text-brand-purple mt-0.5" />
              <div>
                <div className="text-[11px] font-semibold text-brand-muted uppercase">
                  Company / Entity
                </div>
                <div className="text-xs sm:text-sm font-semibold text-brand-text">
                  {enquiry.companyName}
                </div>
              </div>
            </div>
          )}

          {enquiry.sourcePage && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60 flex items-start gap-3">
              <Globe className="w-4 h-4 text-brand-purple mt-0.5" />
              <div>
                <div className="text-[11px] font-semibold text-brand-muted uppercase">
                  Submitted From
                </div>
                <div className="text-xs sm:text-sm font-semibold text-brand-text">
                  {enquiry.sourcePage}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Service & Details */}
        <div>
          <h3 className="text-xs font-semibold text-brand-muted uppercase tracking-wider mb-2">
            Requested Service
          </h3>
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/70 text-sm font-medium text-brand-text">
            {enquiry.serviceCategory}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-brand-muted uppercase tracking-wider mb-2">
            Requirement Details
          </h3>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/70 text-sm text-brand-text leading-relaxed whitespace-pre-wrap">
            {enquiry.requirementDetails}
          </div>
        </div>

        {/* Internal Notes */}
        <div>
          <label className="block text-xs font-semibold text-brand-muted uppercase tracking-wider mb-2">
            Internal Follow-Up Notes
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add internal follow-up notes, call summary, or next steps..."
            className="w-full rounded-xl border border-slate-200 p-3.5 text-sm text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-purple/20 focus:border-brand-purple"
          />
        </div>

        {/* Action Bar */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <a
            href={`mailto:${enquiry.email}?subject=${encodeURIComponent(
              `MithiTax Consultation - ${enquiry.serviceCategory}`
            )}`}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-purple-subtle text-brand-purple text-xs font-semibold hover:bg-brand-purple hover:text-white transition"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Email Client</span>
          </a>

          <div className="flex items-center gap-3">
            {savedMsg && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {savedMsg}
              </span>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-purple text-white text-xs font-semibold hover:bg-brand-purple-hover transition disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? "Saving..." : "Save Notes"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
