import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import DealerDashboardClient from "@/components/dealer/DealerDashboardClient";

export default async function DealerDashboardPage() {
  const session = await getServerSession();

  if (!session || session.role !== "BUYER_DEALER") {
    redirect("/auth");
  }

  return <DealerDashboardClient session={session} />;
}
