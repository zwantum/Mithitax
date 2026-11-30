import { NextResponse } from "next/server";
import {
  deleteEnquiry,
  getEnquiryById,
  updateEnquiry,
  type EnquiryStatus,
} from "@/lib/storage/admin-store";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const VALID_STATUSES: EnquiryStatus[] = [
  "new",
  "contacted",
  "in_progress",
  "converted",
  "closed",
];

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const enquiry = await getEnquiryById(id);
  if (!enquiry) {
    return NextResponse.json(
      { success: false, error: "Enquiry not found" },
      { status: 404 }
    );
  }
  return NextResponse.json({ success: true, data: enquiry });
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const patch: { status?: EnquiryStatus; notes?: string } = {};

    if (body.status !== undefined) {
      if (!VALID_STATUSES.includes(body.status)) {
        return NextResponse.json(
          { success: false, error: "Invalid status value" },
          { status: 400 }
        );
      }
      patch.status = body.status;
    }

    if (typeof body.notes === "string") {
      patch.notes = body.notes;
    }

    const updated = await updateEnquiry(id, patch);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Enquiry not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: updated });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to update enquiry" },
      { status: 400 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const deleted = await deleteEnquiry(id);
  if (!deleted) {
    return NextResponse.json(
      { success: false, error: "Enquiry not found" },
      { status: 404 }
    );
  }
  return NextResponse.json({ success: true });
}
