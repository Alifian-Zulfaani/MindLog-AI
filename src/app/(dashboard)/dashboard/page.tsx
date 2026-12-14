import { getCurrentUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { entries } from "@/db/schema";
import { and, desc, eq, gte } from "drizzle-orm";
import { subDays } from "date-fns";
import { BookHeart, Sparkles } from "lucide-react";
import { CreateEntryForm } from "@/components/features/CreateEntryForm";
import { JournalCard } from "@/components/features/JournalCard";
import { WeeklyMoodCard } from "@/components/features/WeeklyMoodCard";

export default async function Dashboard() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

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
      <main className="px-4 pt-6 pb-6 space-y-10 animate-in fade-in duration-500 slide-in-from-bottom-4 flex-1">
        {/* SECTION 1: INPUT FORM */}
        <section className="relative z-10">
          <div className="mb-3 pl-1">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-slate-100">Apa Kabar Hari Ini?</h2>
            <p className="text-xs text-gray-500 dark:text-slate-400">Ceritakan harimu, biarkan AI menyimaknya.</p>
          </div>
          <CreateEntryForm />
        </section>

        {/* SECTION 2: JOURNAL CARDS CAROUSEL */}
        <section>
          <div className="flex items-center justify-between mb-4 pl-1 pr-2">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
              <BookHeart className="h-4 w-4 text-indigo-500" />
              <h2 className="text-sm font-bold tracking-tight">Terbaru</h2>
            </div>
            {journalEntries.length > 1 && (
              <span className="text-[10px] text-slate-400 font-medium animate-pulse">
                Geser ke samping &rarr;
              </span>
            )}
          </div>

          {/* Wrapper Carousel */}
          <div className="relative -mx-4 px-4">
            {journalEntries.length === 0 ? (
              <div className="mx-4 flex flex-col items-center justify-center py-12 px-4 text-center rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-card/50">
                <div className="h-10 w-10 bg-indigo-50 dark:bg-indigo-950/50 rounded-full flex items-center justify-center mb-3 text-indigo-500">
                  <Sparkles className="h-5 w-5" />
                </div>
                <p className="text-sm text-gray-500 dark:text-slate-400">Belum ada cerita hari ini.</p>
              </div>
            ) : (
              <div className="flex gap-4 overflow-x-auto pb-6 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden">
                {journalEntries.map((entry) => (
                  <JournalCard key={entry.id} entry={entry} />
                ))}
                {/* Spacer di ujung kanan */}
                <div className="w-2 shrink-0"></div>
              </div>
            )}
          </div>
        </section>

        {/* SECTION 3: WEEKLY MOOD CHART */}
        <WeeklyMoodCard entries={serializedWeeklyEntries} />
      </main>
    </div>
  );
}
