import Link from "next/link";
import { redirect } from "next/navigation";
import { subDays } from "date-fns";
import { and, desc, eq, gte } from "drizzle-orm";
import { BarChart3, BookOpen, Flame, PenLine, Smile, Tag } from "lucide-react";
import { db } from "@/db";
import { entries } from "@/db/schema";
import { getCurrentUser } from "@/lib/supabase/server";
import { computeMoodStats } from "@/lib/helpers/mood";
import { MoodChart } from "@/components/features/MoodChart";
import { ReportAiSummary } from "@/components/features/ReportAiSummary";
import { Button } from "@/components/ui/button";

export default async function ReportPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const since = subDays(new Date(), 31);
  const recentEntries = await db
    .select({
      createdAt: entries.createdAt,
      moodScore: entries.moodScore,
      moodLabel: entries.moodLabel,
    })
    .from(entries)
    .where(and(eq(entries.userId, user.id), gte(entries.createdAt, since)))
    .orderBy(desc(entries.createdAt))
    .limit(200);

  const stats = computeMoodStats(recentEntries);
  const serializedEntries = recentEntries.map((e) => ({
    createdAt: e.createdAt.toISOString(),
    moodScore: e.moodScore,
  }));

  const distTotal = stats.analyzedCount || 1;
  const highPct = Math.round((stats.distribution.high / distTotal) * 100);
  const neutralPct = Math.round((stats.distribution.neutral / distTotal) * 100);
  const lowPct = Math.round((stats.distribution.low / distTotal) * 100);

  return (
    <main className="px-4 pt-6 pb-6 space-y-6 animate-in fade-in duration-500 flex-1">
      <div className="pl-1">
        <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-indigo-500" />
          Laporan Mood
        </h1>
        <p className="text-xs text-slate-400">Statistik emosionalmu dalam 30 hari terakhir</p>
      </div>

      {/* Ringkasan Angka */}
      <section className="grid grid-cols-3 gap-3">
        <div className="p-3.5 rounded-2xl bg-white dark:bg-card border border-slate-100 dark:border-border shadow-xs">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
            <BookOpen className="h-3.5 w-3.5 text-indigo-500" /> Total Jurnal
          </div>
          <p className="text-xl font-extrabold text-slate-800 dark:text-slate-100">{stats.totalEntries}</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-card border border-slate-100 dark:border-border shadow-xs">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
            <Smile className="h-3.5 w-3.5 text-teal-500" /> Rata-rata
          </div>
          <p className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400">
            {stats.averageMood !== null ? stats.averageMood.toFixed(1) : "-"}
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-card border border-slate-100 dark:border-border shadow-xs">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
            <Flame className="h-3.5 w-3.5 text-amber-500" /> Tertinggi
          </div>
          <p className="text-xl font-extrabold text-slate-800 dark:text-slate-100">
            {stats.highestMood !== null ? `${stats.highestMood}/10` : "-"}
          </p>
        </div>
      </section>

      {/* Grafik 30 Hari */}
      <section className="p-5 rounded-3xl bg-white dark:bg-card border border-slate-100 dark:border-border shadow-sm">
        <div className="mb-4">
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">Tren Mood 30 Hari</h2>
          <p className="text-[11px] text-slate-400">
            {stats.analyzedCount} dari {stats.totalEntries} jurnal telah dianalisis AI
          </p>
        </div>
        <MoodChart entries={serializedEntries} days={30} />
      </section>

      {/* Distribusi Mood */}
      <section className="p-5 rounded-3xl bg-white dark:bg-card border border-slate-100 dark:border-border shadow-sm space-y-3">
        <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">Distribusi Mood</h2>
        {stats.analyzedCount === 0 ? (
          <div className="space-y-3">
            <p className="text-xs text-slate-400">
              Belum ada jurnal yang dianalisis untuk dihitung distribusinya.
            </p>
            {stats.totalEntries === 0 && (
              <Button asChild size="sm" className="rounded-full bg-indigo-600 hover:bg-indigo-700 text-white">
                <Link href="/dashboard">
                  <PenLine className="mr-1.5 h-3.5 w-3.5" /> Tulis Jurnal Pertama
                </Link>
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-2.5 text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-600 dark:text-slate-300">🤩 Positif (8–10)</span>
                <span className="font-semibold text-teal-600">{stats.distribution.high} ({highPct}%)</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-teal-500 rounded-full" style={{ width: `${highPct}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-600 dark:text-slate-300">😌 Netral (5–7)</span>
                <span className="font-semibold text-indigo-600">{stats.distribution.neutral} ({neutralPct}%)</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${neutralPct}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-600 dark:text-slate-300">🥀 Berat (1–4)</span>
                <span className="font-semibold text-rose-600">{stats.distribution.low} ({lowPct}%)</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-rose-500 rounded-full" style={{ width: `${lowPct}%` }} />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Top Labels */}
      {stats.topLabels.length > 0 && (
        <section className="p-5 rounded-3xl bg-white dark:bg-card border border-slate-100 dark:border-border shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            <Tag className="h-4 w-4 text-indigo-500" /> Emosi Terbanyak
          </h2>
          <div className="flex flex-wrap gap-2">
            {stats.topLabels.map((item) => (
              <span
                key={item.label}
                className="px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900/50"
              >
                {item.label} · {item.count}x
              </span>
            ))}
          </div>
        </section>
      )}

      {/* AI Summary */}
      <ReportAiSummary hasEntries={recentEntries.length > 0} />
    </main>
  );
}
