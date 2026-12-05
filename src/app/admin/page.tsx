import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/lib/admin-auth";
import { getServerSession } from "@/lib/auth";
import AdminConsoleClient from "@/components/admin/AdminConsoleClient";

export default async function AdminPage() {
  const cookieStore = await cookies();
  const adminToken = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const adminPayload = await verifyAdminToken(adminToken);

  if (adminPayload) {
    return (
      <AdminConsoleClient
        adminName="KisanMart Administrator"
        adminEmail={adminPayload.email}
      />
    );
  }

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
