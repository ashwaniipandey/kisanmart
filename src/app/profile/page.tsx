import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import ProfileHubClient from "@/components/profile/ProfileHubClient";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/auth");
  }

  return <ProfileHubClient />;
}
