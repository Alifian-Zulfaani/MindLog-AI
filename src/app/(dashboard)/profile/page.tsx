import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { entries } from "@/db/schema";
import { getCurrentUser } from "@/lib/supabase/server";
import { computeMoodStats } from "@/lib/helpers/mood";
import { ProfileClient } from "@/components/features/ProfileClient";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const userEntries = await db
    .select({
      moodScore: entries.moodScore,
      moodLabel: entries.moodLabel,
    })
    .from(entries)
    .where(eq(entries.userId, user.id));

  const stats = computeMoodStats(userEntries);
  const fullName =
    typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "";

  return (
    <div className="selection:bg-indigo-100 selection:text-indigo-900 flex-1 flex flex-col">
      <ProfileClient
        email={user.email ?? ""}
        initialFullName={fullName}
        joinedAt={user.created_at ?? null}
        totalEntries={stats.totalEntries}
        averageMood={stats.averageMood}
      />
    </div>
  );
}
