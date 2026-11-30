"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Save, Globe, Building2, Bell } from "lucide-react";
import type { SiteSettings } from "@/lib/storage/admin-store";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    fetch("/api/settings", { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.data) {
          setSettings(json.data);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setSavedMsg("");
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setSettings(json.data);
        setSavedMsg("Settings saved successfully.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return (
      <div className="w-full py-12 text-center text-sm text-brand-muted">
        Loading site settings...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-brand-text tracking-tight">
            Site Settings
          </h1>
          <p className="text-xs sm:text-sm text-brand-muted mt-1">
            Manage dynamic organisation contact information, lead response SLA, and SEO defaults.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-purple text-white text-xs font-semibold hover:bg-brand-purple-hover transition disabled:opacity-60 self-start sm:self-auto"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? "Saving..." : "Save Settings"}</span>
        </button>
      </div>

      {savedMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* Organisation Details */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_2px_12px_rgba(23,21,45,0.03)] space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Building2 className="w-4 h-4 text-brand-purple" />
          <h2 className="text-sm font-semibold text-brand-text">
            Organisation & Contact Information
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-brand-text mb-1.5">
              Organisation Name
            </label>
            <input
              type="text"
              value={settings.name}
              onChange={(e) => setSettings({ ...settings, name: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-brand-text focus:outline-none focus:border-brand-purple"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-text mb-1.5">
              Tagline
            </label>
            <input
              type="text"
              value={settings.tagline}
              onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-brand-text focus:outline-none focus:border-brand-purple"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-text mb-1.5">
              Advisory Phone Number
            </label>
            <input
              type="text"
              value={settings.phone}
              onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-brand-text focus:outline-none focus:border-brand-purple"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-text mb-1.5">
              WhatsApp Number
            </label>
            <input
              type="text"
              value={settings.whatsappNumber}
              onChange={(e) =>
                setSettings({ ...settings, whatsappNumber: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-brand-text focus:outline-none focus:border-brand-purple"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-text mb-1.5">
              Enquiries Email
            </label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-brand-text focus:outline-none focus:border-brand-purple"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-text mb-1.5">
              Working Hours
            </label>
            <input
              type="text"
              value={settings.workingHours}
              onChange={(e) =>
                setSettings({ ...settings, workingHours: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-brand-text focus:outline-none focus:border-brand-purple"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-brand-text mb-1.5">
            Office Address
          </label>
          <input
            type="text"
            value={settings.address}
            onChange={(e) => setSettings({ ...settings, address: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-brand-text focus:outline-none focus:border-brand-purple"
          />
        </div>
      </div>

      {/* Lead & Notification Settings */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_2px_12px_rgba(23,21,45,0.03)] space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Bell className="w-4 h-4 text-brand-purple" />
          <h2 className="text-sm font-semibold text-brand-text">
            Enquiry & Response Settings
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <div>
            <label className="block text-xs font-semibold text-brand-text mb-1.5">
              Admin Notification Email
            </label>
            <input
              type="email"
              value={settings.notificationEmail || ""}
              onChange={(e) =>
                setSettings({ ...settings, notificationEmail: e.target.value })
              }
              placeholder="admin@mithitax.com"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-brand-text focus:outline-none focus:border-brand-purple"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-text mb-1.5">
              Response SLA Label
            </label>
            <input
              type="text"
              value={settings.responseSla}
              onChange={(e) =>
                setSettings({ ...settings, responseSla: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-brand-text focus:outline-none focus:border-brand-purple"
            />
          </div>

          <label className="flex items-center gap-3 pt-1 sm:col-span-2 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.enableFormNotifications}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  enableFormNotifications: e.target.checked,
                })
              }
              className="w-4 h-4 accent-brand-purple rounded"
            />
            <span className="text-xs sm:text-sm font-medium text-brand-text">
              Send email notification to admin when any website form is submitted
            </span>
          </label>
        </div>
        <p className="text-[11px] text-brand-muted">
          Email delivery uses <code className="px-1 py-0.5 rounded bg-slate-100">SMTP_HOST</code>,{" "}
          <code className="px-1 py-0.5 rounded bg-slate-100">SMTP_PORT</code>,{" "}
          <code className="px-1 py-0.5 rounded bg-slate-100">SMTP_USER</code>,{" "}
          <code className="px-1 py-0.5 rounded bg-slate-100">SMTP_PASS</code> (or{" "}
          <code className="px-1 py-0.5 rounded bg-slate-100">RESEND_API_KEY</code>) from your environment file.
        </p>
      </div>

      {/* SEO & Social */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_2px_12px_rgba(23,21,45,0.03)] space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Globe className="w-4 h-4 text-brand-purple" />
          <h2 className="text-sm font-semibold text-brand-text">
            Website URL &amp; Default SEO
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-brand-text mb-1.5">
              Canonical Website URL
            </label>
            <input
              type="url"
              value={settings.url}
              onChange={(e) => setSettings({ ...settings, url: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-brand-text focus:outline-none focus:border-brand-purple"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-text mb-1.5">
              LinkedIn URL
            </label>
            <input
              type="url"
              placeholder="https://linkedin.com/company/..."
              value={settings.socialLinks.linkedin}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  socialLinks: { ...settings.socialLinks, linkedin: e.target.value },
                })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-brand-text focus:outline-none focus:border-brand-purple"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-brand-text mb-1.5">
            Default Meta Description
          </label>
          <textarea
            rows={2}
            value={settings.defaultMetaDescription}
            onChange={(e) =>
              setSettings({ ...settings, defaultMetaDescription: e.target.value })
            }
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-brand-text focus:outline-none focus:border-brand-purple"
          />
        </div>
      </div>
    </form>
  );
}
