'use client'

import { useEffect, useRef, useState, useTransition } from "react";
import { createEntry, type JournalState } from "@/actions/journal-actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Send, CheckCircle2 } from "lucide-react";

const initialState: JournalState = {
  message: "",
  success: false,
};

export function CreateEntryForm() {
  const [state, setState] = useState<JournalState>(initialState);
  const [isPending, startTransition] = useTransition();
  const [contentLength, setContentLength] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await createEntry(initialState, formData);
      setState(res);

      if (res.success) {
        formRef.current?.reset();
        setContentLength(0);
        setShowSuccess(true);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
          setShowSuccess(false);
        }, 3000);
      }
    });
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="bg-white dark:bg-card p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-border relative overflow-hidden group focus-within:ring-2 focus-within:ring-indigo-100 dark:focus-within:ring-indigo-900/40 transition-all"
    >
      {/* Overlay Sukses (Muncul 3 Detik) */}
      {showSuccess && (
        <div className="absolute inset-0 bg-white/95 dark:bg-card/95 z-20 flex flex-col items-center justify-center text-green-600 animate-in fade-in zoom-in duration-300">
          <CheckCircle2 className="h-8 w-8 mb-2" />
          <p className="font-semibold text-sm">Jurnal Tersimpan!</p>
        </div>
      )}

      <div className="relative">
        <Textarea
          name="content"
          placeholder="Apa yang ada di pikiranmu saat ini?"
          className="min-h-25 border-none shadow-none resize-none p-0 text-base focus-visible:ring-0 placeholder:text-slate-400 bg-transparent"
          required
          minLength={10}
          maxLength={5000}
          disabled={showSuccess}
          onChange={(e) => setContentLength(e.target.value.trim().length)}
        />
      </div>

      {/* Tombol & Error Message */}
      <div className="flex justify-between items-center mt-3 pt-2 border-t border-slate-50 dark:border-border/60 gap-2">
        <div className="text-xs text-slate-400">
          {state.message && !state.success ? (
            <span className="text-red-500">{state.message}</span>
          ) : (
            <span>
              {contentLength < 10
                ? `Minimal 10 karakter (${contentLength}/10)`
                : `${contentLength}/5000 karakter`}
            </span>
          )}
        </div>

        <Button
          type="submit"
          disabled={isPending || showSuccess}
          size="sm"
          className="rounded-full bg-indigo-600 hover:bg-indigo-700 text-white px-6 transition-all"
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>Simpan <Send className="h-3 w-3" /></>
          )}
        </Button>
      </div>
    </form>
  );
}