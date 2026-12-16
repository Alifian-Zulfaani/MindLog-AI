"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";
import { updatePasswordAction, type AuthState } from "@/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialState: AuthState = {
  success: false,
  message: "",
};

export function ResetPasswordForm() {
  const [state, formAction, isPending] = useActionState(updatePasswordAction, initialState);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  if (state.success) {
    return (
      <div className="text-center space-y-4 bg-white dark:bg-card p-6 rounded-2xl border border-gray-100 dark:border-border shadow-sm animate-in fade-in duration-300">
        <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-950/50 rounded-full flex items-center justify-center text-green-600 dark:text-green-400">
          <CheckCircle2 size={32} />
        </div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-slate-100">Password Diperbarui!</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400">
          Password baru kamu sudah aktif. Sekarang kamu bisa langsung masuk ke beranda.
        </p>
        <Button asChild className="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white">
          <Link href="/dashboard">
            Lanjut ke Beranda <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-card p-6 rounded-2xl border border-gray-100 dark:border-border shadow-sm space-y-5">
      <div className="text-center space-y-1.5">
        <div className="mx-auto w-12 h-12 bg-indigo-50 dark:bg-indigo-950/50 rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-3">
          <KeyRound className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-slate-100">Atur Password Baru</h1>
        <p className="text-xs text-gray-500 dark:text-slate-400">
          Buat password baru minimal 8 karakter untuk akun MindLog AI kamu.
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        <div>
          <label
            htmlFor="new-password"
            className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1.5 ml-1"
          >
            Password Baru
          </label>
          <div className="relative">
            <Input
              id="new-password"
              name="password"
              type={showPass ? "text" : "password"}
              placeholder="Minimal 8 karakter"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              required
              className="h-12 bg-gray-50 dark:bg-slate-900/60 border-gray-200 dark:border-border rounded-xl px-4 pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              aria-label={showPass ? "Sembunyikan password" : "Lihat password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600"
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="confirm-password"
            className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1.5 ml-1"
          >
            Konfirmasi Password Baru
          </label>
          <div className="relative">
            <Input
              id="confirm-password"
              name="confirmPassword"
              type={showConfirm ? "text" : "password"}
              placeholder="Ulangi password baru"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              required
              className="h-12 bg-gray-50 dark:bg-slate-900/60 border-gray-200 dark:border-border rounded-xl px-4 pr-11"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              aria-label={showConfirm ? "Sembunyikan password" : "Lihat password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600"
            >
              {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {state.message && !state.success && (
          <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/40 rounded-xl text-sm text-red-600 dark:text-red-300 flex items-center gap-2">
            ⚠️ {state.message}
          </div>
        )}

        <Button
          type="submit"
          disabled={isPending}
          className="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Menyimpan...
            </>
          ) : (
            "Simpan Password Baru"
          )}
        </Button>
      </form>
    </div>
  );
}
