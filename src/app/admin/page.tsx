import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import AdminConsoleClient from "@/components/admin/AdminConsoleClient";

export default async function AdminPage() {
  const session = await getServerSession();

  if (!session || session.role !== "ADMIN") {
    redirect("/admin/login");
  }

  return (
    <AdminConsoleClient
      adminName={session.name}
      adminEmail={session.email}
    />
  );
}
