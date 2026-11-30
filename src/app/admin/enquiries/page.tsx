import React from "react";
import { getEnquiries } from "@/lib/storage/admin-store";
import EnquiriesClient from "@/components/admin/enquiries/EnquiriesClient";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage() {
  const enquiries = await getEnquiries();
  return <EnquiriesClient initialEnquiries={enquiries} />;
}
