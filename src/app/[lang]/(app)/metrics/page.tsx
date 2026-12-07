import { AdminLayout } from "@/components/Dashboard/Admin";
import { Statistics } from "@/components/Dashboard/Home/Statistics";

export default function MetricsPage() {
  return (
    <AdminLayout>
      <Statistics />
    </AdminLayout>
  );
}
