import type { Metadata } from "next";
import { AdminLoader } from "@/components/admin/admin-loader";
import { getAdminGroups, getAdminRepo, getAdminUsers } from "@/lib/admin/config";
import { getGeneral } from "@/lib/content";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function AdminPage() {
  return (
    <AdminLoader
      business={getGeneral().businessName}
      groups={getAdminGroups()}
      repo={getAdminRepo()}
      builtUsers={getAdminUsers()}
    />
  );
}
