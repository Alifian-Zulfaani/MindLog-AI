import { getCurrentUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { entries } from "@/db/schema";
import { and, desc, eq, gte } from "drizzle-orm";
import { subDays } from "date-fns";
import { CreateEntryForm } from "@/components/features/CreateEntryForm";
import { JournalCarousel } from "@/components/features/JournalCarousel";
import { WeeklyMoodCard } from "@/components/features/WeeklyMoodCard";

export default async function Dashboard() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const fullName =
    typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name.trim() : "";
  const firstName = fullName ? fullName.split(/\s+/)[0] : "";

  // Ambil 30 jurnal terbaru untuk carousel dan data 8 hari terakhir untuk grafik mingguan (buffer timezone)
  const [journalEntries, weeklyEntries] = await Promise.all([
    db
      .select()
      .from(entries)
      .where(eq(entries.userId, user.id))
      .orderBy(desc(entries.createdAt))
      .limit(30),
    db
      .select({
        createdAt: entries.createdAt,
        moodScore: entries.moodScore,
      })
      .from(entries)
      .where(and(eq(entries.userId, user.id), gte(entries.createdAt, subDays(new Date(), 8))))
      .orderBy(desc(entries.createdAt)),
  ]);

  const serializedWeeklyEntries = weeklyEntries.map((e) => ({
    createdAt: e.createdAt.toISOString(),
    moodScore: e.moodScore,
  }));

  return (
    <div className="selection:bg-indigo-100 selection:text-indigo-900 flex-1 flex flex-col">
      {/* MAIN CONTENT */}
      <main className="px-4 pt-5 pb-6 space-y-8 animate-in fade-in duration-500 slide-in-from-bottom-4 flex-1">
        {/* SECTION 1: INPUT FORM */}
        <section className="relative z-10">
          <div className="mb-3 pl-1">
            <h2 className="text-lg font-bold text-gray-800 dark:text-slate-100 tracking-tight">
              {firstName ? `Apa Kabar, ${firstName}?` : "Apa Kabar Hari Ini?"}
            </h2>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Ceritakan harimu, biarkan AI menyimaknya.
            </p>
          </div>
          <CreateEntryForm />
        </section>

        {/* SECTION 2: JOURNAL CARDS CAROUSEL */}
        <JournalCarousel entries={journalEntries} />

        {/* SECTION 3: WEEKLY MOOD CHART */}
        <WeeklyMoodCard entries={serializedWeeklyEntries} />
      </main>
    </div>
  );
}
