import { AdminLayout } from "@/components/Dashboard/Admin";
import { NgoVolunteers } from "@/components/Dashboard/Home/NgoVolunteers";

export default function AdminNgoVolunteersPage() {
  return (
    <AdminLayout>
      <NgoVolunteers />
    </AdminLayout>
  );
}
