"use client";

import { useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, Loader2, Pencil, Sparkles, Trash2, X } from "lucide-react";
import { AnalyzeButton } from "@/components/features/AnalyzeButton";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { deleteEntry, updateEntry } from "@/actions/journal-actions";
import { getCardStyle, getMoodEmoji } from "@/lib/helpers/mood";
import type { JournalEntry } from "@/types";

interface JournalCardProps {
  entry: JournalEntry;
}

/**
 * Format tanggal di client agar selalu sesuai dengan timezone browser pengguna.
 */
function LocalDateLabel({ date, includeTime = false }: { date: Date; includeTime?: boolean }) {
  const [formatted, setFormatted] = useState<string>("");

  useEffect(() => {
    const d = date instanceof Date ? date : new Date(date);
    setFormatted(
      d.toLocaleDateString("id-ID", {
        weekday: "short",
        day: "numeric",
        month: "short",
        ...(includeTime ? { hour: "2-digit", minute: "2-digit" } : {}),
      })
    );
  }, [date, includeTime]);

  if (!formatted) {
    return <span className="inline-block w-20 h-3 bg-slate-200/60 rounded animate-pulse" />;
  }

  return <span>{formatted}</span>;
}

/**
 * Card jurnal individual — menampilkan ringkasan konten, tanggal lokal,
 * badge moodLabel + emoji, AI insight, dan modal detail untuk baca penuh / edit / hapus.
 */
export function JournalCard({ entry }: JournalCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [draftContent, setDraftContent] = useState(entry.contentRaw);
  const [actionError, setActionError] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setDraftContent(entry.contentRaw);
  }, [entry.contentRaw]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        setIsEditing(false);
        setConfirmDelete(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSaveEdit = () => {
    setActionError("");
    startTransition(async () => {
      const res = await updateEntry(entry.id, draftContent);
      if (!res.success) {
        setActionError(res.message);
        return;
      }
      setIsEditing(false);
    });
  };

  const handleDelete = () => {
    setActionError("");
    startTransition(async () => {
      const res = await deleteEntry(entry.id);
      if (!res.success) {
        setActionError(res.message);
        return;
      }
      setIsOpen(false);
    });
  };

  const closeModal = () => {
    setIsOpen(false);
    setIsEditing(false);
    setConfirmDelete(false);
    setActionError("");
    setDraftContent(entry.contentRaw);
  };

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        aria-label="Buka detail jurnal"
        onClick={() => setIsOpen(true)}
        onKeyDown={(e) => {
          if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            setIsOpen(true);
          }
        }}
        className={`flex-none w-[85%] sm:w-[320px] snap-start flex flex-col justify-between p-5 rounded-3xl border transition-all shadow-sm cursor-pointer active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 group ${getCardStyle(entry.moodScore)}`}
      >
        <div>
          {/* Header Card */}
          <div className="flex justify-between items-center mb-3 border-b border-black/5 dark:border-white/10 pb-3 gap-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <CalendarDays className="h-3.5 w-3.5 opacity-70" />
              <LocalDateLabel date={entry.createdAt} />
            </div>
            <div className="flex items-center gap-1.5">
              {entry.moodLabel && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border border-black/5 dark:border-white/10">
                  {entry.moodLabel}
                </span>
              )}
              {entry.moodScore !== null && (
                <span className="text-xl" title={`Skor Mood: ${entry.moodScore}/10`}>
                  {getMoodEmoji(entry.moodScore)}
                </span>
              )}
            </div>
          </div>

          {/* Konten Jurnal */}
          <div className="min-h-15">
            <p className="text-slate-700 dark:text-slate-200 text-sm leading-relaxed line-clamp-3 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
              {entry.contentRaw}
            </p>
          </div>
        </div>

        {/* Footer — AI Insight atau Tombol Analisis */}
        <div className="mt-4 pt-2 border-t border-black/5 dark:border-white/10">
          {entry.aiSummary ? (
            <div className="flex gap-2 items-start">
              <Sparkles className="h-3 w-3 text-indigo-500 mt-0.5 shrink-0" />
              <p className="text-xs text-slate-600 dark:text-slate-300 italic leading-snug">
                &quot;{entry.aiSummary}&quot;
              </p>
            </div>
          ) : (
            <div
              className="w-full"
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
            >
              <AnalyzeButton id={entry.id} />
            </div>
          )}
        </div>
      </div>

      {/* Bottom Sheet / Modal Detail, Edit, Hapus Jurnal */}
      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs sm:p-4 animate-in fade-in duration-200"
            role="dialog"
            aria-modal="true"
            aria-label="Detail Jurnal"
            onClick={closeModal}
          >
          <div
            className="w-full max-w-lg sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-card border-t sm:border border-slate-100 dark:border-border shadow-2xl p-5 pb-8 sm:pb-5 space-y-4 max-h-[88vh] overflow-y-auto animate-in slide-in-from-bottom-6 sm:slide-in-from-bottom-2 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile Drag Handle */}
            <div className="mx-auto w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700 sm:hidden" />

            <div className="flex items-center justify-between border-b border-slate-100 dark:border-border pb-3">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <CalendarDays className="h-4 w-4 text-indigo-500" />
                <LocalDateLabel date={entry.createdAt} includeTime />
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup modal"
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isEditing ? (
              <div className="space-y-3">
                <Textarea
                  value={draftContent}
                  onChange={(e) => setDraftContent(e.target.value)}
                  className="min-h-36 rounded-xl text-sm"
                  maxLength={5000}
                  disabled={isPending}
                />
                <p className="text-[11px] text-slate-400">
                  Menyimpan perubahan akan otomatis menganalisis ulang mood jurnal ini.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                  {entry.contentRaw}
                </p>

                {entry.aiSummary ? (
                  <div className="p-3.5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                        <Sparkles className="h-3.5 w-3.5" /> Insight AI
                      </span>
                      <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                        {entry.moodScore !== null ? `${getMoodEmoji(entry.moodScore)} ${entry.moodScore}/10` : ""}
                        {entry.moodLabel ? ` · ${entry.moodLabel}` : ""}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 italic leading-relaxed">
                      &quot;{entry.aiSummary}&quot;
                    </p>
                  </div>
                ) : (
                  <div className="flex justify-end">
                    <AnalyzeButton id={entry.id} />
                  </div>
                )}
              </div>
            )}

            {actionError && (
              <p className="text-xs text-red-500 bg-red-50 dark:bg-red-950/30 p-2.5 rounded-xl">
                {actionError}
              </p>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-border gap-2">
              {isEditing ? (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isPending}
                    onClick={() => {
                      setIsEditing(false);
                      setDraftContent(entry.contentRaw);
                      setActionError("");
                    }}
                  >
                    Batal
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={isPending || draftContent.trim().length < 10 || draftContent.trim() === entry.contentRaw.trim()}
                    onClick={handleSaveEdit}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white"
                  >
                    {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Simpan Perubahan"}
                  </Button>
                </>
              ) : confirmDelete ? (
                <>
                  <span className="text-xs text-red-600 font-medium">Yakin hapus jurnal ini?</span>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isPending}
                      onClick={() => setConfirmDelete(false)}
                    >
                      Batal
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={isPending}
                      onClick={handleDelete}
                    >
                      {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Ya, Hapus"}
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmDelete(true)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <Trash2 className="h-4 w-4 mr-1.5" /> Hapus
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditing(true)}
                  >
                    <Pencil className="h-4 w-4 mr-1.5" /> Edit Jurnal
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>,
          document.body
        )}
    </>
  );
}
