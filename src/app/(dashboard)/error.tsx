"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Dashboard error:", error);
  }, [error]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
      <div className="h-16 w-16 rounded-full bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center">
        <AlertTriangle className="h-8 w-8" />
      </div>
      <div className="space-y-1 max-w-xs">
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
          Terjadi Kendala
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Gagal memuat data halaman. Silakan coba muat ulang.
        </p>
      </div>
      <Button
        type="button"
        onClick={reset}
        className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white"
      >
        <RotateCcw className="mr-2 h-4 w-4" /> Coba Lagi
      </Button>
    </div>
  );
}
