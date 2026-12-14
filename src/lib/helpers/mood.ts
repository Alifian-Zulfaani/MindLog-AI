import { subDays, format } from "date-fns";
import { id } from "date-fns/locale";
import type { ChartDataPoint, JournalEntry } from "@/types";

export type MoodEntryInput = Pick<JournalEntry, "moodScore"> & {
  createdAt: Date | string;
};

export type MoodStats = {
  totalEntries: number;
  analyzedCount: number;
  averageMood: number | null;
  highestMood: number | null;
  lowestMood: number | null;
  distribution: {
    high: number;
    neutral: number;
    low: number;
  };
  topLabels: Array<{ label: string; count: number }>;
};

// ========================================
// Mood Styling Helpers
// ========================================

/**
 * Menentukan style card berdasarkan skor mood.
 * - null: default (belum dianalisis)
 * - 1-4: merah/rose (mood rendah)
 * - 5-7: indigo (mood netral)
 * - 8-10: teal/hijau (mood tinggi)
 */
export function getCardStyle(score: number | null): string {
  if (score === null) return "bg-white border-slate-100 hover:border-indigo-200 dark:bg-card dark:border-border";
  if (score <= 4) return "bg-rose-50/60 border-rose-100 hover:border-rose-200 dark:bg-rose-950/30 dark:border-rose-900/50";
  if (score <= 7) return "bg-indigo-50/60 border-indigo-100 hover:border-indigo-200 dark:bg-indigo-950/30 dark:border-indigo-900/50";
  return "bg-teal-50/60 border-teal-100 hover:border-teal-200 dark:bg-teal-950/30 dark:border-teal-900/50";
}

/**
 * Mengembalikan emoji berdasarkan skor mood.
 */
export function getMoodEmoji(score: number): string {
  if (score >= 8) return "🤩";
  if (score >= 5) return "😌";
  return "🥀";
}

// ========================================
// Chart Data Helpers
// ========================================

type DayBucket = {
  dateLabel: string;
  fullDate: string;
  totalScore: number;
  count: number;
};

/**
 * Menyiapkan data chart mood untuk N hari terakhir.
 * Menggunakan key yyyy-MM-dd lokal dan mengembalikan score `null` pada hari tanpa entri.
 */
export function prepareChartData(
  journalEntries: MoodEntryInput[],
  days = 7,
  referenceDate: Date = new Date()
): ChartDataPoint[] {
  const safeDays = Math.max(1, days);
  const bucketMap = new Map<string, DayBucket>();
  const orderedKeys: string[] = [];

  for (let i = 0; i < safeDays; i++) {
    const d = subDays(referenceDate, safeDays - 1 - i);
    const key = format(d, "yyyy-MM-dd");
    orderedKeys.push(key);
    bucketMap.set(key, {
      dateLabel: safeDays <= 7 ? format(d, "EEE", { locale: id }) : format(d, "d MMM", { locale: id }),
      fullDate: format(d, "dd MMMM yyyy", { locale: id }),
      totalScore: 0,
      count: 0,
    });
  }

  for (const entry of journalEntries) {
    if (entry.moodScore !== null && entry.moodScore !== undefined) {
      const entryDate = entry.createdAt instanceof Date ? entry.createdAt : new Date(entry.createdAt);
      if (Number.isNaN(entryDate.getTime())) continue;
      const key = format(entryDate, "yyyy-MM-dd");
      const bucket = bucketMap.get(key);
      if (bucket) {
        bucket.totalScore += entry.moodScore;
        bucket.count += 1;
      }
    }
  }

  return orderedKeys.map((key) => {
    const day = bucketMap.get(key)!;
    return {
      date: day.dateLabel,
      score: day.count > 0 ? Math.round((day.totalScore / day.count) * 10) / 10 : null,
      fullDate: day.fullDate,
      entryCount: day.count,
    };
  });
}

/**
 * Menghitung rata-rata skor dari titik chart yang memiliki data (score !== null).
 */
export function calculateAverageMood(points: ChartDataPoint[]): number | null {
  const valid = points.filter((p) => p.score !== null);
  if (valid.length === 0) return null;
  const total = valid.reduce((acc, cur) => acc + (cur.score ?? 0), 0);
  return Math.round((total / valid.length) * 10) / 10;
}

/**
 * Menghitung statistik ringkasan mood untuk halaman Report / Profile.
 */
export function computeMoodStats(
  journalEntries: Array<Pick<JournalEntry, "moodScore" | "moodLabel">>
): MoodStats {
  const analyzed = journalEntries.filter(
    (e): e is { moodScore: number; moodLabel: string | null } =>
      e.moodScore !== null && e.moodScore !== undefined
  );

  let high = 0;
  let neutral = 0;
  let low = 0;
  let sum = 0;
  let highest: number | null = null;
  let lowest: number | null = null;
  const labelCounts = new Map<string, number>();

  for (const item of analyzed) {
    sum += item.moodScore;
    if (highest === null || item.moodScore > highest) highest = item.moodScore;
    if (lowest === null || item.moodScore < lowest) lowest = item.moodScore;

    if (item.moodScore >= 8) high += 1;
    else if (item.moodScore >= 5) neutral += 1;
    else low += 1;

    if (item.moodLabel) {
      const normalized = item.moodLabel.trim();
      if (normalized) {
        labelCounts.set(normalized, (labelCounts.get(normalized) ?? 0) + 1);
      }
    }
  }

  const topLabels = Array.from(labelCounts.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return {
    totalEntries: journalEntries.length,
    analyzedCount: analyzed.length,
    averageMood: analyzed.length > 0 ? Math.round((sum / analyzed.length) * 10) / 10 : null,
    highestMood: highest,
    lowestMood: lowest,
    distribution: { high, neutral, low },
    topLabels,
  };
}
