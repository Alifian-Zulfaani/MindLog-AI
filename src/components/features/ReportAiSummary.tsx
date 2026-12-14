"use client";

import { useState, useTransition } from "react";
import { Lightbulb, Loader2, Sparkles, TrendingUp } from "lucide-react";
import { generateMoodReportSummary } from "@/actions/ai-actions";
import { Button } from "@/components/ui/button";
import type { MoodReportSummary } from "@/types";

export function ReportAiSummary({ hasEntries }: { hasEntries: boolean }) {
  const [summary, setSummary] = useState<MoodReportSummary | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleGenerate = () => {
    setErrorMsg("");
    startTransition(async () => {
      const res = await generateMoodReportSummary();
      if (!res.success) {
        setErrorMsg(res.error);
        return;
      }
      setSummary(res.summary);
    });
  };

  return (
    <section className="p-5 rounded-3xl bg-white dark:bg-card border border-slate-100 dark:border-border shadow-sm space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-indigo-500" />
            Ringkasan AI (30 Hari)
          </h2>
          <p className="text-[11px] text-slate-400">
            Analisis pola emosi dan saran personal dari jurnalmu
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          disabled={!hasEntries || isPending}
          onClick={handleGenerate}
          className="rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs shrink-0"
        >
          {isPending ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> Meringkas...
            </>
          ) : summary ? (
            "Perbarui Ringkasan"
          ) : (
            "Buat Ringkasan"
          )}
        </Button>
      </div>

      {errorMsg && (
        <p className="text-xs text-red-500 bg-red-50 dark:bg-red-950/30 p-2.5 rounded-xl">
          {errorMsg}
        </p>
      )}

      {summary ? (
        <div className="space-y-3 text-xs">
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 space-y-1">
            <p className="font-semibold text-slate-700 dark:text-slate-200">Gambaran Umum</p>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{summary.overview}</p>
          </div>
          <div className="p-3 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/40 space-y-1">
            <p className="font-semibold text-indigo-700 dark:text-indigo-300 flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5" /> Pola yang Terlihat
            </p>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{summary.pattern}</p>
          </div>
          <div className="p-3 rounded-2xl bg-teal-50/70 dark:bg-teal-950/40 space-y-1">
            <p className="font-semibold text-teal-700 dark:text-teal-300 flex items-center gap-1">
              <Lightbulb className="h-3.5 w-3.5" /> Langkah Ringan
            </p>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{summary.recommendation}</p>
          </div>
        </div>
      ) : (
        <p className="text-xs text-slate-400">
          {hasEntries
            ? "Tekan tombol di atas untuk membuat rangkuman AI dari jurnal 30 hari terakhirmu."
            : "Tulis minimal satu jurnal terlebih dahulu untuk mendapatkan ringkasan AI."}
        </p>
      )}
    </section>
  );
}
