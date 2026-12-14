import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-background flex flex-col">
      <div className="mx-auto w-full max-w-lg min-h-screen bg-white dark:bg-card relative shadow-2xl shadow-slate-200/40 dark:shadow-none border-x border-slate-100 dark:border-border flex flex-col justify-center items-center text-center px-6 py-12">
        <div className="h-16 w-16 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
          <Compass className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">
          Halaman Tidak Ditemukan
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs mb-6">
          Halaman yang kamu cari tidak tersedia atau sudah dipindahkan.
        </p>
        <Button asChild className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white">
          <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" /> Kembali ke Beranda
          </Link>
        </Button>
      </div>
    </div>
  );
}
