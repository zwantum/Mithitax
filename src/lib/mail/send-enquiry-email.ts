import nodemailer from "nodemailer";
import { getSiteSettings, type StoredEnquiry } from "@/lib/storage/admin-store";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export interface EmailDispatchResult {
  sent: boolean;
  provider?: "smtp" | "resend";
  recipient?: string;
  reason?: string;
}

export async function sendEnquiryNotificationEmail(
  enquiry: StoredEnquiry
): Promise<EmailDispatchResult> {
  const settings = await getSiteSettings();
  if (!settings.enableFormNotifications) {
    return { sent: false, reason: "Form notifications disabled in settings" };
  }

  const recipient =
    settings.notificationEmail?.trim() ||
    process.env.ADMIN_EMAIL?.trim() ||
    settings.email?.trim();

  if (!recipient) {
    return { sent: false, reason: "No admin notification email configured" };
  }

  const siteUrl = (settings.url || process.env.NEXT_PUBLIC_APP_URL || "https://mithitax.com").replace(/\/$/, "");
  const subject = `New Website Enquiry: ${enquiry.serviceCategory} — ${enquiry.fullName}`;

  const textBody = [
    `New Website Enquiry Received`,
    `----------------------------`,
    `Reference ID: ${enquiry.id}`,
    `Full Name: ${enquiry.fullName}`,
    `Phone: ${enquiry.phoneNumber}`,
    `Email: ${enquiry.email}`,
    `Company: ${enquiry.companyName || "N/A"}`,
    `Requested Service: ${enquiry.serviceCategory}`,
    ``,
    `Requirement Details:`,
    enquiry.requirementDetails,
    ``,
    `View in Admin: ${siteUrl}/admin/enquiries/${enquiry.id}`,
  ].join("\n");

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; color: #17152D; border: 1px solid #E2E8F0; border-radius: 12px; overflow: hidden;">
      <div style="background: #710AC6; color: #FFFFFF; padding: 20px 24px;">
        <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; opacity: 0.85;">${escapeHtml(settings.name)} Admin Alert</div>
        <h2 style="margin: 6px 0 0; font-size: 20px;">New Website Enquiry</h2>
      </div>
      <div style="padding: 24px; background: #FFFFFF;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 8px 0; color: #64748B; width: 150px;">Client Name</td><td style="padding: 8px 0; font-weight: 600;">${escapeHtml(enquiry.fullName)}</td></tr>
          <tr><td style="padding: 8px 0; color: #64748B;">Phone Number</td><td style="padding: 8px 0;"><a href="tel:${escapeHtml(enquiry.phoneNumber)}" style="color: #710AC6;">${escapeHtml(enquiry.phoneNumber)}</a></td></tr>
          <tr><td style="padding: 8px 0; color: #64748B;">Email Address</td><td style="padding: 8px 0;"><a href="mailto:${escapeHtml(enquiry.email)}" style="color: #710AC6;">${escapeHtml(enquiry.email)}</a></td></tr>
          <tr><td style="padding: 8px 0; color: #64748B;">Company / Entity</td><td style="padding: 8px 0;">${escapeHtml(enquiry.companyName || "Not provided")}</td></tr>
          <tr><td style="padding: 8px 0; color: #64748B;">Service</td><td style="padding: 8px 0; font-weight: 600; color: #710AC6;">${escapeHtml(enquiry.serviceCategory)}</td></tr>
        </table>
        <div style="margin-top: 16px; padding: 14px; background: #FAF9FD; border: 1px solid #E2E8F0; border-radius: 8px;">
          <div style="font-size: 12px; font-weight: 600; color: #64748B; text-transform: uppercase; margin-bottom: 6px;">Requirement Details</div>
          <div style="font-size: 14px; line-height: 1.5; white-space: pre-wrap;">${escapeHtml(enquiry.requirementDetails)}</div>
        </div>
        <div style="margin-top: 20px;">
          <a href="${escapeHtml(siteUrl)}/admin/enquiries/${escapeHtml(enquiry.id)}" style="display: inline-block; background: #710AC6; color: #FFFFFF; text-decoration: none; padding: 10px 18px; border-radius: 8px; font-size: 13px; font-weight: 600;">Open in Admin Dashboard</a>
        </div>
      </div>
    </div>
  `;

  // 1. SMTP via Nodemailer
  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  if (smtpHost && smtpUser && smtpPass) {
    try {
      const port = Number(process.env.SMTP_PORT || 587);
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port,
        secure: port === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await transporter.sendMail({
        from: process.env.SMTP_FROM || `"${settings.name}" <${smtpUser}>`,
        to: recipient,
        replyTo: enquiry.email,
        subject,
        text: textBody,
        html: htmlBody,
      });

      return { sent: true, provider: "smtp", recipient };
    } catch (error) {
      console.error("SMTP email send failed:", error);
    }
  }

  // 2. Resend HTTP API fallback if RESEND_API_KEY is set
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.SMTP_FROM || `${settings.name} <onboarding@resend.dev>`,
          to: [recipient],
          reply_to: enquiry.email,
          subject,
          text: textBody,
          html: htmlBody,
        }),
      });

      if (res.ok) {
        return { sent: true, provider: "resend", recipient };
      }
      console.error("Resend email send failed:", await res.text());
    } catch (error) {
      console.error("Resend email error:", error);
    }
  }

  return {
    sent: false,
    recipient,
    reason: "SMTP/Resend credentials not configured in environment variables",
  };
}
