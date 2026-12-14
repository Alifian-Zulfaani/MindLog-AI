'use client'

import { useActionState, useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { login, type AuthState } from "@/actions/auth-actions";
import { Loader2, MailCheck, ArrowLeft } from "lucide-react";

const initialState: AuthState = {
  success: false,
  message: "",
};

function LoginForm({ onReset }: { onReset: () => void }) {
  const [state, formAction, isPending] = useActionState(login, initialState);

  return (
    <>
      {/* ILLUSTRATION AREA - Center */}
      {!state.success && (
        <div className="flex-1 flex justify-center items-center mb-8">
          <div className="relative w-40 h-40 flex justify-center items-center">
            <Image
              src="/logo.png"
              alt="MindLog AI Logo"
              fill
              sizes="160px"
              priority
              className="object-contain drop-shadow-xl animate-in fade-in zoom-in duration-700"
            />
          </div>
        </div>
      )}

      <div className="mt-auto">
        {/* KONDISI: Jika Sukses Kirim Email */}
        {state.success ? (
          <div className="text-center space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 bg-white dark:bg-card p-6 rounded-2xl border border-gray-100 dark:border-border shadow-sm">
            <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-950/50 rounded-full flex items-center justify-center text-green-600 dark:text-green-400 mb-4">
              <MailCheck size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-800 dark:text-slate-100">Cek Email Kamu!</h3>
            <p className="text-gray-500 dark:text-slate-400 text-sm leading-relaxed">
              Kami telah mengirimkan tautan ajaib (Magic Link) ke inbox kamu. Klik tautan tersebut untuk masuk.
            </p>
            <div className="pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onReset}
                className="w-full rounded-xl h-12"
              >
                <ArrowLeft className="mr-2 h-4 w-4" /> Masuk dengan email lain
              </Button>
            </div>
          </div>
        ) : (
          /* KONDISI: Form Login Normal */
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Selamat Datang</h1>
              <p className="text-sm text-gray-500 dark:text-slate-400 mt-2 px-4">Masukan email untuk melanjutkan akses jurnalmu.</p>
            </div>

            <form action={formAction} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5 ml-1">Email</label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="nama@contoh.com"
                  required
                  className="h-12 bg-gray-50 dark:bg-slate-900/60 border-gray-200 dark:border-border focus:bg-white dark:focus:bg-slate-900 transition-all rounded-xl text-base px-4"
                />
              </div>

              {state.message && !state.success && (
                <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/40 rounded-xl text-sm text-red-600 dark:text-red-300 flex items-center gap-2">
                  ⚠️ {state.message}
                </div>
              )}

              <Button
                type="submit"
                className="w-full h-12 text-base font-semibold bg-indigo-600 hover:bg-indigo-700 transition-all shadow-md hover:shadow-lg rounded-xl mt-2"
                disabled={isPending}
              >
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Mengirim Link...
                  </>
                ) : (
                  "Masuk dengan Magic Link"
                )}
              </Button>
            </form>
          </div>
        )}
      </div>
    </>
  );
}

export default function LoginPage() {
  const [formKey, setFormKey] = useState(0);

  return (
    <div className="min-h-screen bg-slate-100/70 dark:bg-slate-950 flex flex-col">
      <div className="mx-auto w-full max-w-lg min-h-screen bg-white dark:bg-card relative shadow-2xl shadow-slate-200/60 dark:shadow-none border-x border-slate-100 dark:border-border flex flex-col pt-12 pb-6 px-6">
        {/* LOGO AREA - Top */}
        <div className="flex justify-center mb-12">
          <div className="text-center">
            <h2 className="text-2xl font-extrabold text-indigo-700 dark:text-indigo-400 tracking-tight">MindLog AI</h2>
            <p className="text-[10px] text-indigo-400 font-bold tracking-widest mt-1">YOUR DAILY COMPANION</p>
          </div>
        </div>

        <LoginForm key={formKey} onReset={() => setFormKey((k) => k + 1)} />

        {/* Footer Kecil */}
        <div className="mt-8 text-center pb-4">
          <p className="text-[11px] text-gray-400">MindLog AI &copy; 2026. Secure & Private.</p>
        </div>
      </div>
    </div>
  );
}