"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { createEntry, type JournalState } from "@/actions/journal-actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Send, CheckCircle2 } from "lucide-react";

const initialState: JournalState = {
  message: "",
  success: false,
};

const QUICK_PROMPTS = [
  { label: "✨ Bersyukur", text: "Hari ini aku bersyukur karena " },
  { label: "💭 Lagi kepikiran", text: "Belakangan ini aku lagi kepikiran soal " },
  { label: "⚡ Energi hari ini", text: "Hari ini rasanya cukup " },
];

export function CreateEntryForm() {
  const [state, setState] = useState<JournalState>(initialState);
  const [isPending, startTransition] = useTransition();
  const [content, setContent] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const trimmedLength = content.trim().length;
  const isReady = trimmedLength >= 10;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleQuickPrompt = (prefix: string) => {
    setContent(prefix);
    setState(initialState);
    textareaRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isReady || isPending) return;

    const formData = new FormData();
    formData.set("content", content);

    startTransition(async () => {
      const res = await createEntry(initialState, formData);
      setState(res);

      if (res.success) {
        setContent("");
        setShowSuccess(true);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
          setShowSuccess(false);
        }, 2500);
      }
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white dark:bg-card p-4 rounded-3xl shadow-sm border border-slate-100 dark:border-border relative overflow-hidden group focus-within:ring-2 focus-within:ring-indigo-100 dark:focus-within:ring-indigo-900/40 transition-all"
    >
      {/* Overlay Sukses (Muncul 2.5 Detik) */}
      {showSuccess && (
        <div className="absolute inset-0 bg-white/95 dark:bg-card/95 z-20 flex flex-col items-center justify-center text-center px-4 text-green-600 animate-in fade-in zoom-in duration-300">
          <CheckCircle2 className="h-8 w-8 mb-2" />
          <p className="font-semibold text-sm">
            {state.analyzed ? "Jurnal Tersimpan & Dianalisis!" : "Jurnal Tersimpan!"}
          </p>
          {!state.analyzed && (
            <p className="text-[11px] text-slate-400 mt-0.5">
              AI sedang sibuk, analisis bisa dicoba ulang dari kartu.
            </p>
          )}
        </div>
      )}

      {/* Quick Starter Chips saat kosong */}
      {trimmedLength === 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2.5 mb-2 border-b border-slate-50 dark:border-border/50 [&::-webkit-scrollbar]:hidden">
          {QUICK_PROMPTS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleQuickPrompt(item.text)}
              className="shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-50 dark:bg-slate-800/70 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-300 border border-slate-100 dark:border-slate-800 transition-colors active:scale-95"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      <div className="relative">
        <Textarea
          ref={textareaRef}
          name="content"
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            if (state.message) setState(initialState);
          }}
          placeholder="Apa yang ada di pikiranmu saat ini?"
          className="min-h-24 border-none shadow-none resize-none p-0 text-sm sm:text-base focus-visible:ring-0 placeholder:text-slate-400 bg-transparent leading-relaxed"
          required
          minLength={10}
          maxLength={5000}
          disabled={showSuccess}
        />
      </div>

      {/* Tombol & Error Message */}
      <div className="flex justify-between items-center mt-3 pt-2.5 border-t border-slate-50 dark:border-border/60 gap-2">
        <div className="text-[11px] text-slate-400">
          {state.message && !state.success ? (
            <span className="text-red-500">{state.message}</span>
          ) : (
            <span>
              {trimmedLength < 10
                ? `Minimal 10 karakter (${trimmedLength}/10)`
                : `${trimmedLength}/5000 karakter`}
            </span>
          )}
        </div>

        <Button
          type="submit"
          disabled={!isReady || isPending || showSuccess}
          size="sm"
          className="rounded-full bg-indigo-600 hover:bg-indigo-700 text-white px-5 transition-all active:scale-95"
        >
          {isPending ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Menganalisis...
            </>
          ) : (
            <>Simpan <Send className="h-3 w-3" /></>
          )}
        </Button>
      </div>
    </form>
  );
}
