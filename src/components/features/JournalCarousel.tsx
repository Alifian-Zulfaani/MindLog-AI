"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BookHeart, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { JournalCard } from "@/components/features/JournalCard";
import type { JournalEntry } from "@/types";

interface JournalCarouselProps {
  entries: JournalEntry[];
}

export function JournalCarousel({ entries }: JournalCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const prevTopIdRef = useRef<string | undefined>(entries[0]?.id);
  const prevLengthRef = useRef<number>(entries.length);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(entries.length > 1);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4);
  }, []);

  useEffect(() => {
    const currentTopId = entries[0]?.id;
    const isNewEntryPrepended =
      currentTopId !== undefined &&
      currentTopId !== prevTopIdRef.current &&
      entries.length >= prevLengthRef.current;

    prevTopIdRef.current = currentTopId;
    prevLengthRef.current = entries.length;

    if (isNewEntryPrepended && scrollRef.current) {
      scrollRef.current.scrollTo({ left: 0, behavior: "smooth" });
    }

    requestAnimationFrame(updateScrollState);
  }, [entries, updateScrollState]);

  useEffect(() => {
    updateScrollState();
    const el = scrollRef.current;
    if (!el) return;

    el.addEventListener("scroll", updateScrollState, { passive: true });
    const resizeObserver = new ResizeObserver(updateScrollState);
    resizeObserver.observe(el);

    return () => {
      el.removeEventListener("scroll", updateScrollState);
      resizeObserver.disconnect();
    };
  }, [entries.length, updateScrollState]);

  const scrollByCard = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(260, Math.round(el.clientWidth * 0.8));
    el.scrollBy({
      left: direction === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  return (
    <section>
      <div className="flex items-center justify-between mb-3 pl-1 pr-1">
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
          <BookHeart className="h-4 w-4 text-indigo-500" />
          <h2 className="text-sm font-bold tracking-tight">Terbaru</h2>
          {entries.length > 0 && (
            <span className="text-[11px] font-medium text-slate-400">({entries.length})</span>
          )}
        </div>

        {entries.length > 1 && (
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-slate-400 font-medium sm:hidden mr-1">
              Geser &rarr;
            </span>
            <button
              type="button"
              onClick={() => scrollByCard("left")}
              disabled={!canScrollLeft}
              aria-label="Jurnal sebelumnya"
              className="h-7 w-7 rounded-full border border-slate-200 dark:border-border bg-white dark:bg-card text-slate-600 dark:text-slate-300 flex items-center justify-center shadow-2xs hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition-all active:scale-95"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard("right")}
              disabled={!canScrollRight}
              aria-label="Jurnal berikutnya"
              className="h-7 w-7 rounded-full border border-slate-200 dark:border-border bg-white dark:bg-card text-slate-600 dark:text-slate-300 flex items-center justify-center shadow-2xs hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition-all active:scale-95"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Wrapper Carousel */}
      <div className="relative -mx-4">
        {entries.length === 0 ? (
          <div className="mx-4 flex flex-col items-center justify-center py-12 px-4 text-center rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-card/50">
            <div className="h-10 w-10 bg-indigo-50 dark:bg-indigo-950/50 rounded-full flex items-center justify-center mb-3 text-indigo-500">
              <Sparkles className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Belum ada cerita hari ini.</p>
            <p className="text-xs text-slate-400 mt-1">Tulis jurnal pertamamu di kotak atas.</p>
          </div>
        ) : (
          <div className="relative group/carousel">
            {/* Floating Arrow Kiri (Desktop/Laptop) */}
            {canScrollLeft && (
              <button
                type="button"
                onClick={() => scrollByCard("left")}
                aria-label="Geser ke kiri"
                className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 z-20 h-9 w-9 rounded-full bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-lg items-center justify-center hover:bg-indigo-50 dark:hover:bg-indigo-950 hover:text-indigo-600 transition-all active:scale-95"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            {/* Floating Arrow Kanan (Desktop/Laptop) */}
            {canScrollRight && (
              <button
                type="button"
                onClick={() => scrollByCard("right")}
                aria-label="Geser ke kanan"
                className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 z-20 h-9 w-9 rounded-full bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-lg items-center justify-center hover:bg-indigo-50 dark:hover:bg-indigo-950 hover:text-indigo-600 transition-all active:scale-95"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}

            <div
              ref={scrollRef}
              className="flex gap-4 overflow-x-auto px-4 pb-6 snap-x snap-mandatory scroll-px-4 [&::-webkit-scrollbar]:hidden"
            >
              {entries.map((entry) => (
                <JournalCard key={entry.id} entry={entry} />
              ))}
              <div className="w-1 shrink-0" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
