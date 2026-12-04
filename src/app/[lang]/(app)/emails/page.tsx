import { AdminLayout } from "@/components/Dashboard/Admin";
import { EmailTemplates } from "@/components/Dashboard";

export default function EmailsPage() {
  return (
    <AdminLayout>
      <EmailTemplates />
    </AdminLayout>
  );
}
