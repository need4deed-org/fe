import { AdminLayout } from "@/components/Dashboard/Admin";
import { TrustedDomains } from "@/components/Dashboard/Agents/TrustedDomains";

export default function AdminDomainsPage() {
  return (
    <AdminLayout>
      <TrustedDomains />
    </AdminLayout>
  );
}
