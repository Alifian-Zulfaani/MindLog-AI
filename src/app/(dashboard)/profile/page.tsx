import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { entries, profiles } from "@/db/schema";
import { getCurrentUser } from "@/lib/supabase/server";
import { computeMoodStats } from "@/lib/helpers/mood";
import { ProfileClient } from "@/components/features/ProfileClient";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [userEntries, profileRows] = await Promise.all([
    db
      .select({
        moodScore: entries.moodScore,
        moodLabel: entries.moodLabel,
      })
      .from(entries)
      .where(eq(entries.userId, user.id)),
    db
      .select({
        username: profiles.username,
        fullName: profiles.fullName,
      })
      .from(profiles)
      .where(eq(profiles.id, user.id))
      .limit(1),
  ]);

  const stats = computeMoodStats(userEntries);
  const profileRow = profileRows[0];
  const fullName =
    profileRow?.fullName ||
    (typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "");
  const username =
    profileRow?.username ||
    (typeof user.user_metadata?.username === "string" ? user.user_metadata.username : "");

  return (
    <div className="selection:bg-indigo-100 selection:text-indigo-900 flex-1 flex flex-col">
      <ProfileClient
        email={user.email ?? ""}
        initialFullName={fullName}
        initialUsername={username}
        joinedAt={user.created_at ?? null}
        totalEntries={stats.totalEntries}
        averageMood={stats.averageMood}
      />
    </div>
  );
}
