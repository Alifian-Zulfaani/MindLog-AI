"use client";

import { useEffect, useMemo, useState } from "react";
import { TrendingUp } from "lucide-react";
import { MoodChart } from "@/components/features/MoodChart";
import {
  calculateAverageMood,
  prepareChartData,
  type MoodEntryInput,
} from "@/lib/helpers/mood";

interface WeeklyMoodCardProps {
  entries: MoodEntryInput[];
}

export function WeeklyMoodCard({ entries }: WeeklyMoodCardProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => {
      setIsMounted(true);
    });
  }, []);

  const averageScore = useMemo(() => {
    if (!isMounted) return null;
    const points = prepareChartData(entries, 7);
    return calculateAverageMood(points);
  }, [isMounted, entries]);

  return (
    <section className="p-6 rounded-3xl bg-white dark:bg-card border border-slate-100 dark:border-border shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
          <TrendingUp className="h-5 w-5 text-indigo-500" />
          <div>
            <h3 className="font-bold text-sm">Grafik Mood Mingguan</h3>
            <p className="text-[10px] text-slate-400">7 hari terakhir</p>
          </div>
        </div>
        {averageScore !== null && (
          <div className="text-right">
            <span className="text-xs text-slate-400">Rata-rata</span>
            <p className="font-bold text-indigo-600 dark:text-indigo-400 text-lg">
              {averageScore.toFixed(1)}
            </p>
          </div>
        )}
      </div>

      <div className="w-full">
        <MoodChart entries={entries} days={7} />
      </div>
    </section>
  );
}
