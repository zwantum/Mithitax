import fs from "fs/promises";
import path from "path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { siteConfig } from "@/lib/constants";

export type EnquiryStatus = "new" | "contacted" | "in_progress" | "converted" | "closed";

export type EnquirySource =
  | "Contact Page"
  | "Service Page"
  | "Home Consultation"
  | "Website Form";

export interface StoredEnquiry {
  id: string;
  fullName: string;
  phoneNumber: string;
  email: string;
  companyName?: string;
  serviceCategory: string;
  requirementDetails: string;
  source: EnquirySource | string;
  sourcePage?: string;
  status: EnquiryStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SiteSettings {
  name: string;
  tagline: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  workingHours: string;
  responseSla: string;
  url: string;
  defaultMetaDescription: string;
  enableFormNotifications: boolean;
  notificationEmail: string;
  socialLinks: {
    linkedin: string;
    twitter: string;
    facebook: string;
  };
  updatedAt: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const ENQUIRIES_FILE = path.join(DATA_DIR, "enquiries.json");
const SETTINGS_FILE = path.join(DATA_DIR, "settings.json");

const DEFAULT_ENQUIRIES: StoredEnquiry[] = [];

const DEFAULT_SETTINGS: SiteSettings = {
  name: siteConfig.name,
  tagline: siteConfig.tagline,
  phone: siteConfig.phone,
  whatsappNumber: siteConfig.phone,
  email: siteConfig.email,
  address: siteConfig.address,
  workingHours: siteConfig.workingHours,
  responseSla: "Within 1 business day",
  url: siteConfig.url,
  defaultMetaDescription: siteConfig.description,
  enableFormNotifications: true,
  notificationEmail: process.env.ADMIN_EMAIL || siteConfig.email,
  socialLinks: {
    linkedin: "",
    twitter: "",
    facebook: "",
  },
  updatedAt: new Date().toISOString(),
};

function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (
    !url ||
    !serviceKey ||
    url.includes("placeholder") ||
    serviceKey.includes("placeholder")
  ) {
    return null;
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function mapRowToEnquiry(row: Record<string, unknown>): StoredEnquiry {
  return {
    id: String(row.id),
    fullName: String(row.full_name || ""),
    phoneNumber: String(row.phone || ""),
    email: String(row.email || ""),
    companyName: row.company_name ? String(row.company_name) : "",
    serviceCategory: String(row.service_category || ""),
    requirementDetails: String(row.requirement_details || ""),
    source: row.source ? String(row.source) : "Website Form",
    sourcePage: row.source_page ? String(row.source_page) : "",
    status: (row.status as EnquiryStatus) || "new",
    notes: row.notes ? String(row.notes) : "",
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

export async function getEnquiries(): Promise<StoredEnquiry[]> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("enquiries")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && Array.isArray(data)) {
        return data.map((row) => mapRowToEnquiry(row as Record<string, unknown>));
      }
    } catch {
      // Fallback to local JSON store if Supabase table/columns are not migrated yet
    }
  }

  try {
    const raw = await fs.readFile(ENQUIRIES_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
  } catch {
    await ensureDataDir();
    await fs.writeFile(ENQUIRIES_FILE, JSON.stringify(DEFAULT_ENQUIRIES, null, 2), "utf-8");
  }
  return DEFAULT_ENQUIRIES;
}

export async function getEnquiryById(id: string): Promise<StoredEnquiry | null> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("enquiries")
        .select("*")
        .eq("id", id)
        .single();

      if (!error && data) {
        return mapRowToEnquiry(data as Record<string, unknown>);
      }
    } catch {
      // Fallback to local JSON store
    }
  }

  const enquiries = await getEnquiries();
  return enquiries.find((item) => item.id === id) ?? null;
}

export async function addEnquiry(input: {
  fullName: string;
  phoneNumber: string;
  email: string;
  companyName?: string;
  serviceCategory: string;
  requirementDetails: string;
  source?: string;
  sourcePage?: string;
}): Promise<StoredEnquiry> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("enquiries")
        .insert([
          {
            full_name: input.fullName,
            phone: input.phoneNumber,
            email: input.email,
            company_name: input.companyName || null,
            service_category: input.serviceCategory,
            requirement_details: input.requirementDetails,
            source: input.source || "Website Form",
            source_page: input.sourcePage || null,
            status: "new",
          },
        ])
        .select("*")
        .single();

      if (!error && data) {
        return mapRowToEnquiry(data as Record<string, unknown>);
      }
    } catch {
      // Fallback to local JSON store
    }
  }

  const enquiries = await getEnquiries();
  const now = new Date().toISOString();
  const newEnquiry: StoredEnquiry = {
    id: `enq-${Date.now().toString(36)}`,
    fullName: input.fullName,
    phoneNumber: input.phoneNumber,
    email: input.email,
    companyName: input.companyName || "",
    serviceCategory: input.serviceCategory,
    requirementDetails: input.requirementDetails,
    source: input.source || "Website Form",
    sourcePage: input.sourcePage || "",
    status: "new",
    notes: "",
    createdAt: now,
    updatedAt: now,
  };

  const updated = [newEnquiry, ...enquiries];
  await ensureDataDir();
  await fs.writeFile(ENQUIRIES_FILE, JSON.stringify(updated, null, 2), "utf-8");
  return newEnquiry;
}

export async function updateEnquiry(
  id: string,
  patch: Partial<Pick<StoredEnquiry, "status" | "notes">>
): Promise<StoredEnquiry | null> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    try {
      const updatePayload: Record<string, unknown> = {
        updated_at: new Date().toISOString(),
      };
      if (patch.status !== undefined) updatePayload.status = patch.status;
      if (patch.notes !== undefined) updatePayload.notes = patch.notes;

      const { data, error } = await supabase
        .from("enquiries")
        .update(updatePayload)
        .eq("id", id)
        .select("*")
        .single();

      if (!error && data) {
        return mapRowToEnquiry(data as Record<string, unknown>);
      }
    } catch {
      // Fallback to local JSON store
    }
  }

  const enquiries = await getEnquiries();
  const index = enquiries.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const updatedItem: StoredEnquiry = {
    ...enquiries[index],
    ...(patch.status !== undefined ? { status: patch.status } : {}),
    ...(patch.notes !== undefined ? { notes: patch.notes } : {}),
    updatedAt: new Date().toISOString(),
  };

  enquiries[index] = updatedItem;
  await ensureDataDir();
  await fs.writeFile(ENQUIRIES_FILE, JSON.stringify(enquiries, null, 2), "utf-8");
  return updatedItem;
}

export async function deleteEnquiry(id: string): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    try {
      const { error } = await supabase.from("enquiries").delete().eq("id", id);
      if (!error) return true;
    } catch {
      // Fallback to local JSON store
    }
  }

  const enquiries = await getEnquiries();
  const filtered = enquiries.filter((item) => item.id !== id);
  if (filtered.length === enquiries.length) return false;
  await ensureDataDir();
  await fs.writeFile(ENQUIRIES_FILE, JSON.stringify(filtered, null, 2), "utf-8");
  return true;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("site_settings")
        .select("*")
        .eq("id", "default")
        .single();

      if (!error && data) {
        return {
          name: data.name || DEFAULT_SETTINGS.name,
          tagline: data.tagline || DEFAULT_SETTINGS.tagline,
          phone: data.phone || DEFAULT_SETTINGS.phone,
          whatsappNumber: data.whatsapp_number || DEFAULT_SETTINGS.whatsappNumber,
          email: data.email || DEFAULT_SETTINGS.email,
          address: data.address || DEFAULT_SETTINGS.address,
          workingHours: data.working_hours || DEFAULT_SETTINGS.workingHours,
          responseSla: data.response_sla || DEFAULT_SETTINGS.responseSla,
          url: data.url || DEFAULT_SETTINGS.url,
          defaultMetaDescription:
            data.default_meta_description || DEFAULT_SETTINGS.defaultMetaDescription,
          enableFormNotifications:
            typeof data.enable_form_notifications === "boolean"
              ? data.enable_form_notifications
              : DEFAULT_SETTINGS.enableFormNotifications,
          notificationEmail:
            data.notification_email || DEFAULT_SETTINGS.notificationEmail,
          socialLinks: {
            ...DEFAULT_SETTINGS.socialLinks,
            ...(data.social_links || {}),
          },
          updatedAt: data.updated_at || DEFAULT_SETTINGS.updatedAt,
        };
      }
    } catch {
      // Fallback to local JSON store
    }
  }

  try {
    const raw = await fs.readFile(SETTINGS_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      socialLinks: {
        ...DEFAULT_SETTINGS.socialLinks,
        ...(parsed.socialLinks || {}),
      },
    };
  } catch {
    await ensureDataDir();
    await fs.writeFile(SETTINGS_FILE, JSON.stringify(DEFAULT_SETTINGS, null, 2), "utf-8");
    return DEFAULT_SETTINGS;
  }
}

export async function saveSiteSettings(
  patch: Partial<SiteSettings>
): Promise<SiteSettings> {
  const current = await getSiteSettings();
  const next: SiteSettings = {
    ...current,
    ...patch,
    socialLinks: {
      ...current.socialLinks,
      ...(patch.socialLinks || {}),
    },
    updatedAt: new Date().toISOString(),
  };

  const supabase = getSupabaseAdmin();
  if (supabase) {
    try {
      await supabase.from("site_settings").upsert({
        id: "default",
        name: next.name,
        tagline: next.tagline,
        phone: next.phone,
        whatsapp_number: next.whatsappNumber,
        email: next.email,
        address: next.address,
        working_hours: next.workingHours,
        response_sla: next.responseSla,
        url: next.url,
        default_meta_description: next.defaultMetaDescription,
        enable_form_notifications: next.enableFormNotifications,
        notification_email: next.notificationEmail,
        social_links: next.socialLinks,
        updated_at: next.updatedAt,
      });
    } catch {
      // Also write local JSON fallback below
    }
  }

  await ensureDataDir();
  await fs.writeFile(SETTINGS_FILE, JSON.stringify(next, null, 2), "utf-8");
  return next;
}
