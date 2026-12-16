import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { getCurrentUser } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { ResetPasswordForm } from "@/components/features/ResetPasswordForm";

export default async function ResetPasswordPage() {
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen bg-slate-100/70 dark:bg-slate-950 flex flex-col">
      <div className="mx-auto w-full max-w-lg min-h-screen bg-white dark:bg-card relative shadow-2xl shadow-slate-200/60 dark:shadow-none border-x border-slate-100 dark:border-border flex flex-col justify-center px-6 py-12">
        {user ? (
          <ResetPasswordForm />
        ) : (
          <div className="text-center space-y-4 bg-white dark:bg-card p-6 rounded-2xl border border-gray-100 dark:border-border shadow-sm">
            <div className="mx-auto w-16 h-16 bg-red-50 dark:bg-red-950/40 rounded-full flex items-center justify-center text-red-600 dark:text-red-400 mb-4">
              <AlertTriangle size={32} />
            </div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-slate-100">
              Sesi Reset Tidak Valid
            </h1>
            <p className="text-gray-500 dark:text-slate-400 text-sm leading-relaxed">
              Tautan reset password sudah kedaluwarsa atau belum diverifikasi. Silakan minta ulang tautan reset password dari halaman login.
            </p>
            <div className="pt-4">
              <Button asChild className="w-full rounded-xl h-12 bg-indigo-600 hover:bg-indigo-700 text-white">
                <Link href="/login">
                  <ArrowLeft className="mr-2 h-4 w-4" /> Kembali ke Halaman Login
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
