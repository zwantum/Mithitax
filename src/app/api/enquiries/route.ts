import { NextResponse } from "next/server";
import { consultationSchema } from "@/lib/validations";
import { addEnquiry, getEnquiries } from "@/lib/storage/admin-store";
import { sendEnquiryNotificationEmail } from "@/lib/mail/send-enquiry-email";

export async function GET() {
  try {
    const enquiries = await getEnquiries();
    return NextResponse.json({ success: true, data: enquiries });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to load enquiries" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validatedData = consultationSchema.parse(body);

    const saved = await addEnquiry(validatedData);
    const emailResult = await sendEnquiryNotificationEmail(saved);

    return NextResponse.json({
      success: true,
      message:
        "Enquiry submitted successfully. Our team will contact you within 1 business day.",
      data: saved,
      emailNotification: emailResult,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Invalid enquiry submission";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
