import { getPublicProfile } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { RunsView } from "./_components/runs-view";

export const dynamic = "force-dynamic";
export const metadata = { title: "My Runs · Runna" };

export default async function ActivityPage() {
  const { token, user } = await requireUser();
  const profile = await getPublicProfile(token, user.id);

  return <RunsView posted={profile.posted} completed={profile.completed} />;
}
