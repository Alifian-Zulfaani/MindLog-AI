"use client";

import { Fragment, useEffect, useRef, useState, useTransition } from "react";
import { Bot, Loader2, RotateCcw, Send, Sparkles, User } from "lucide-react";
import { sendChatReflection } from "@/actions/ai-actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { ChatMessage } from "@/types";

const STARTER_PROMPTS = [
  "Bantu aku refleksi perasaan minggu ini",
  "Apa pola emosi dari jurnal terakhirku?",
  "Kasih saran ringan biar lebih tenang hari ini",
];

/**
 * Render teks balasan AI dengan dukungan aman untuk **bold**, *italic*, dan bullet list.
 */
function renderInlineMarkdown(text: string) {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens.map((token, i) => {
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong key={i} className="font-semibold">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      return (
        <em key={i} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    return <Fragment key={i}>{token}</Fragment>;
  });
}

function FormattedChatText({ content }: { content: string }) {
  const lines = content.split("\n");

  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;

        if (/^[-*]\s+/.test(line)) {
          const itemText = line.replace(/^[-*]\s+/, "");
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="text-indigo-500 mt-0.5 select-none">•</span>
              <span className="flex-1">{renderInlineMarkdown(itemText)}</span>
            </div>
          );
        }

        return <p key={idx}>{renderInlineMarkdown(line)}</p>;
      })}
    </div>
  );
}

export function ChatInterface({ userId }: { userId: string }) {
  const storageKey = `mindlog-chat-${userId}`;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [input, setInput] = useState("");
  const [includeContext, setIncludeContext] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [isPending, startTransition] = useTransition();
  const bottomRef = useRef<HTMLDivElement>(null);

  // Pulihkan percakapan terakhir dari localStorage per user
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setMessages(parsed.slice(-30));
        }
      }
    } catch {
      // Abaikan jika storage tidak tersedia / korup
    } finally {
      setHydrated(true);
    }
  }, [storageKey]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(messages.slice(-30)));
    } catch {
      // Abaikan jika storage penuh
    }
  }, [messages, hydrated, storageKey]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isPending]);

  const submitMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isPending) return;

    setErrorMsg("");
    const nextMessages: ChatMessage[] = [...messages, { role: "user", content: trimmed }];
    setMessages(nextMessages);
    setInput("");

    startTransition(async () => {
      const res = await sendChatReflection(nextMessages, includeContext);
      if (!res.success) {
        setErrorMsg(res.error);
        return;
      }
      setMessages((prev) => [...prev, { role: "model", content: res.reply }]);
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitMessage(input);
    }
  };

  const handleReset = () => {
    setMessages([]);
    setErrorMsg("");
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Abaikan
    }
  };

  return (
    <div className="flex-1 flex flex-col px-4 pt-3 pb-2 gap-3 min-h-[calc(100dvh-10.5rem)]">
      {/* Header & Kontrol Konteks */}
      <div className="bg-white dark:bg-card border border-slate-100 dark:border-border rounded-2xl p-3 shadow-2xs flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-800 dark:text-slate-100">AI Chat Reflection</h1>
            <p className="text-[11px] text-slate-400">Ngobrol santai soal isi jurnalmu</p>
          </div>
        </div>

        {messages.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleReset}
            disabled={isPending}
            className="text-xs text-slate-500 hover:text-slate-700 rounded-full"
          >
            <RotateCcw className="h-3.5 w-3.5 mr-1" /> Reset
          </Button>
        )}
      </div>

      {/* Modern Switch Toggle Konteks Jurnal */}
      <button
        type="button"
        role="switch"
        aria-checked={includeContext}
        onClick={() => setIncludeContext((v) => !v)}
        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-100/80 dark:border-indigo-900/40 text-xs text-indigo-900 dark:text-indigo-200 transition-colors active:scale-[0.99]"
      >
        <span className="flex items-center gap-2 font-medium text-left">
          <Sparkles className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
          Sertakan 5 jurnal terakhir sebagai konteks
        </span>
        <span
          className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
            includeContext ? "bg-indigo-600" : "bg-slate-300 dark:bg-slate-700"
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
              includeContext ? "translate-x-4.5" : "translate-x-0.5"
            }`}
          />
        </span>
      </button>

      {/* Area Pesan */}
      <div className="flex-1 min-h-0 overflow-y-auto space-y-3 bg-white dark:bg-card border border-slate-100 dark:border-border rounded-3xl p-4 shadow-2xs">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-6 space-y-4">
            <div className="h-14 w-14 rounded-full bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center text-indigo-500">
              <Sparkles className="h-7 w-7" />
            </div>
            <div className="space-y-1 max-w-[260px]">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Ada yang ingin kamu ceritakan?
              </p>
              <p className="text-xs text-slate-400">
                Pilih topik cepat di bawah atau tulis pertanyaanmu sendiri.
              </p>
            </div>
            <div className="flex flex-col gap-2 w-full max-w-xs pt-1">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => submitMessage(prompt)}
                  disabled={isPending}
                  className="text-left text-xs px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-slate-700 dark:text-slate-200 border border-slate-100 dark:border-slate-800 transition-all active:scale-[0.98]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, index) => (
            <div
              key={index}
              className={`flex items-start gap-2.5 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.role === "model" && (
                <div className="h-7 w-7 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 ${
                  msg.role === "user"
                    ? "bg-indigo-600 text-white rounded-br-sm text-sm leading-relaxed whitespace-pre-wrap"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-sm"
                }`}
              >
                {msg.role === "model" ? <FormattedChatText content={msg.content} /> : msg.content}
              </div>
              {msg.role === "user" && (
                <div className="h-7 w-7 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))
        )}

        {isPending && (
          <div className="flex items-center gap-2 text-xs text-slate-400 pl-1">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-500" />
            MindLog AI sedang mengetik...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {errorMsg && (
        <p className="text-xs text-red-500 bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/40 rounded-xl px-3 py-2">
          {errorMsg}
        </p>
      )}

      {/* Input Form */}
      <form
        onSubmit={handleFormSubmit}
        className="flex items-end gap-2 bg-white dark:bg-card border border-slate-100 dark:border-border rounded-2xl p-2 shadow-xs"
      >
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Tulis pesan refleksimu..."
          maxLength={2000}
          rows={1}
          disabled={isPending}
          className="min-h-10 max-h-28 resize-none border-none shadow-none focus-visible:ring-0 bg-transparent text-sm py-2"
        />
        <Button
          type="submit"
          size="icon"
          disabled={isPending || !input.trim()}
          aria-label="Kirim pesan"
          className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shrink-0 transition-all active:scale-95"
        >
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </form>
    </div>
  );
}
