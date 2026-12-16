"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import {
  login,
  loginWithPassword,
  registerWithPassword,
  requestPasswordReset,
  type AuthState,
} from "@/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  MailCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";

type AuthMode = "password" | "register" | "magic" | "forgot";

const initialState: AuthState = {
  success: false,
  message: "",
};

function PasswordInput({
  id,
  name,
  placeholder,
  autoComplete,
  minLength,
}: {
  id: string;
  name: string;
  placeholder: string;
  autoComplete?: string;
  minLength?: number;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        autoComplete={autoComplete}
        minLength={minLength}
        maxLength={72}
        required
        className="h-12 bg-gray-50 dark:bg-slate-900/60 border-gray-200 dark:border-border focus:bg-white dark:focus:bg-slate-900 transition-all rounded-xl text-base px-4 pr-11"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Sembunyikan password" : "Lihat password"}
        className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

function EmailSentCard({
  title,
  description,
  onBack,
  backLabel,
}: {
  title: string;
  description: string;
  onBack: () => void;
  backLabel: string;
}) {
  return (
    <div className="text-center space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 bg-white dark:bg-card p-6 rounded-2xl border border-gray-100 dark:border-border shadow-sm">
      <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-950/50 rounded-full flex items-center justify-center text-green-600 dark:text-green-400 mb-4">
        <MailCheck size={32} />
      </div>
      <h3 className="text-xl font-bold text-gray-800 dark:text-slate-100">{title}</h3>
      <p className="text-gray-500 dark:text-slate-400 text-sm leading-relaxed">{description}</p>
      <div className="pt-4">
        <Button type="button" variant="outline" onClick={onBack} className="w-full rounded-xl h-12">
          <ArrowLeft className="mr-2 h-4 w-4" /> {backLabel}
        </Button>
      </div>
    </div>
  );
}

function PasswordLoginView({ onSwitchMode }: { onSwitchMode: (mode: AuthMode) => void }) {
  const [state, formAction, isPending] = useActionState(loginWithPassword, initialState);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 space-y-4">
      <div className="text-center mb-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Selamat Datang</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1.5">
          Masuk dengan email atau username untuk mengakses jurnalmu.
        </p>
      </div>

      <form action={formAction} className="space-y-3.5">
        <div>
          <label
            htmlFor="identifier"
            className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5 ml-1"
          >
            Email atau Username
          </label>
          <Input
            id="identifier"
            name="identifier"
            type="text"
            placeholder="nama@contoh.com atau username"
            autoComplete="username"
            required
            className="h-12 bg-gray-50 dark:bg-slate-900/60 border-gray-200 dark:border-border focus:bg-white dark:focus:bg-slate-900 transition-all rounded-xl text-base px-4"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5 px-1">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 dark:text-slate-300"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => onSwitchMode("forgot")}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Lupa password?
            </button>
          </div>
          <PasswordInput
            id="password"
            name="password"
            placeholder="Masukkan password"
            autoComplete="current-password"
          />
        </div>

        {state.message && !state.success && (
          <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/40 rounded-xl text-sm text-red-600 dark:text-red-300 flex items-center gap-2">
            ⚠️ {state.message}
          </div>
        )}

        <Button
          type="submit"
          className="w-full h-12 text-base font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-md hover:shadow-lg rounded-xl mt-1"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Memproses...
            </>
          ) : (
            "Masuk"
          )}
        </Button>
      </form>

      <div className="relative py-2">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-slate-100 dark:border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white dark:bg-card px-2.5 text-slate-400">atau</span>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={() => onSwitchMode("magic")}
        className="w-full h-11 rounded-xl text-sm font-medium border-slate-200 dark:border-border"
      >
        <Sparkles className="mr-2 h-4 w-4 text-indigo-500" />
        Masuk dengan Magic Link
      </Button>

      <p className="text-center text-sm text-slate-500 dark:text-slate-400 pt-1">
        Belum punya akun?{" "}
        <button
          type="button"
          onClick={() => onSwitchMode("register")}
          className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          Daftar sekarang
        </button>
      </p>
    </div>
  );
}

function RegisterView({ onSwitchMode }: { onSwitchMode: (mode: AuthMode) => void }) {
  const [state, formAction, isPending] = useActionState(registerWithPassword, initialState);

  if (state.success) {
    return (
      <EmailSentCard
        title="Konfirmasi Email Kamu"
        description={state.message}
        onBack={() => onSwitchMode("password")}
        backLabel="Kembali ke halaman masuk"
      />
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 space-y-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onSwitchMode("password")}
          aria-label="Kembali ke masuk"
          className="p-2 -ml-2 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-slate-100">Buat Akun Baru</h1>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            Mulai tulis jurnal harianmu dengan MindLog AI.
          </p>
        </div>
      </div>

      <form action={formAction} className="space-y-3">
        <div>
          <label
            htmlFor="fullName"
            className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1 ml-1"
          >
            Nama Lengkap
          </label>
          <Input
            id="fullName"
            name="fullName"
            type="text"
            placeholder="Alifian Zulfaani"
            minLength={2}
            maxLength={60}
            required
            className="h-11 bg-gray-50 dark:bg-slate-900/60 border-gray-200 dark:border-border rounded-xl px-4"
          />
        </div>

        <div>
          <label
            htmlFor="username"
            className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1 ml-1"
          >
            Username
          </label>
          <Input
            id="username"
            name="username"
            type="text"
            placeholder="alifian_99"
            pattern="[A-Za-z0-9_]{3,24}"
            title="3-24 karakter: huruf, angka, atau underscore (_)"
            minLength={3}
            maxLength={24}
            required
            className="h-11 bg-gray-50 dark:bg-slate-900/60 border-gray-200 dark:border-border rounded-xl px-4"
          />
          <p className="text-[11px] text-slate-400 mt-1 ml-1">
            3–24 karakter (huruf, angka, atau underscore `_`)
          </p>
        </div>

        <div>
          <label
            htmlFor="reg-email"
            className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1 ml-1"
          >
            Email
          </label>
          <Input
            id="reg-email"
            name="email"
            type="email"
            placeholder="nama@contoh.com"
            autoComplete="email"
            required
            className="h-11 bg-gray-50 dark:bg-slate-900/60 border-gray-200 dark:border-border rounded-xl px-4"
          />
        </div>

        <div>
          <label
            htmlFor="reg-password"
            className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1 ml-1"
          >
            Password
          </label>
          <PasswordInput
            id="reg-password"
            name="password"
            placeholder="Minimal 8 karakter"
            autoComplete="new-password"
            minLength={8}
          />
        </div>

        <div>
          <label
            htmlFor="reg-confirm"
            className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1 ml-1"
          >
            Konfirmasi Password
          </label>
          <PasswordInput
            id="reg-confirm"
            name="confirmPassword"
            placeholder="Ulangi password"
            autoComplete="new-password"
            minLength={8}
          />
        </div>

        {state.message && !state.success && (
          <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/40 rounded-xl text-sm text-red-600 dark:text-red-300 flex items-center gap-2">
            ⚠️ {state.message}
          </div>
        )}

        <Button
          type="submit"
          className="w-full h-12 text-base font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl mt-1"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Mendaftar...
            </>
          ) : (
            <>
              <UserPlus className="mr-2 h-4 w-4" />
              Buat Akun
            </>
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-slate-500 dark:text-slate-400">
        Sudah punya akun?{" "}
        <button
          type="button"
          onClick={() => onSwitchMode("password")}
          className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          Masuk
        </button>
      </p>
    </div>
  );
}

function MagicLinkView({
  onSwitchMode,
  onReset,
}: {
  onSwitchMode: (mode: AuthMode) => void;
  onReset: () => void;
}) {
  const [state, formAction, isPending] = useActionState(login, initialState);

  if (state.success) {
    return (
      <EmailSentCard
        title="Cek Email Kamu!"
        description="Kami telah mengirimkan tautan ajaib (Magic Link) ke inbox kamu. Klik tautan tersebut untuk masuk."
        onBack={onReset}
        backLabel="Kembali / gunakan email lain"
      />
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 space-y-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onSwitchMode("password")}
          aria-label="Kembali ke masuk password"
          className="p-2 -ml-2 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-slate-100">Masuk dengan Magic Link</h1>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            Kami kirimkan link sekali klik langsung ke emailmu.
          </p>
        </div>
      </div>

      <form action={formAction} className="space-y-4">
        <div>
          <label
            htmlFor="magic-email"
            className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5 ml-1"
          >
            Email
          </label>
          <Input
            id="magic-email"
            name="email"
            type="email"
            placeholder="nama@contoh.com"
            autoComplete="email"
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
          className="w-full h-12 text-base font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Mengirim Link...
            </>
          ) : (
            "Kirim Magic Link"
          )}
        </Button>
      </form>
    </div>
  );
}

function ForgotPasswordView({
  onSwitchMode,
  onReset,
}: {
  onSwitchMode: (mode: AuthMode) => void;
  onReset: () => void;
}) {
  const [state, formAction, isPending] = useActionState(requestPasswordReset, initialState);

  if (state.success) {
    return (
      <EmailSentCard
        title="Link Reset Dikirim"
        description={state.message}
        onBack={() => {
          onReset();
          onSwitchMode("password");
        }}
        backLabel="Kembali ke halaman masuk"
      />
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 space-y-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onSwitchMode("password")}
          aria-label="Kembali ke masuk"
          className="p-2 -ml-2 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-slate-100">Lupa Password</h1>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            Masukkan email akunmu untuk mengatur ulang password.
          </p>
        </div>
      </div>

      <form action={formAction} className="space-y-4">
        <div>
          <label
            htmlFor="forgot-email"
            className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5 ml-1"
          >
            Email
          </label>
          <Input
            id="forgot-email"
            name="email"
            type="email"
            placeholder="nama@contoh.com"
            autoComplete="email"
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
          className="w-full h-12 text-base font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Mengirim...
            </>
          ) : (
            <>
              <KeyRound className="mr-2 h-4 w-4" />
              Kirim Link Reset Password
            </>
          )}
        </Button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  const [mode, setMode] = useState<AuthMode>("password");
  const [formKey, setFormKey] = useState(0);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setFormKey((k) => k + 1);
  };

  return (
    <div className="min-h-screen bg-slate-100/70 dark:bg-slate-950 flex flex-col">
      <div className="mx-auto w-full max-w-lg min-h-screen bg-white dark:bg-card relative shadow-2xl shadow-slate-200/60 dark:shadow-none border-x border-slate-100 dark:border-border flex flex-col pt-10 pb-6 px-6">
        {/* LOGO AREA - Top */}
        <div className="flex justify-center mb-6">
          <div className="text-center">
            <h2 className="text-2xl font-extrabold text-indigo-700 dark:text-indigo-400 tracking-tight">
              MindLog AI
            </h2>
            <p className="text-[10px] text-indigo-400 font-bold tracking-widest mt-1">
              YOUR DAILY COMPANION
            </p>
          </div>
        </div>

        {/* ILLUSTRATION AREA - Compact on non-register modes */}
        {mode !== "register" && (
          <div className="flex-1 flex justify-center items-center my-4 min-h-28">
            <div className="relative w-32 h-32 flex justify-center items-center">
              <Image
                src="/logo.png"
                alt="MindLog AI Logo"
                fill
                sizes="128px"
                priority
                className="object-contain drop-shadow-xl animate-in fade-in zoom-in duration-700"
              />
            </div>
          </div>
        )}

        <div className="mt-auto">
          {mode === "password" && (
            <PasswordLoginView key={`pw-${formKey}`} onSwitchMode={switchMode} />
          )}
          {mode === "register" && (
            <RegisterView key={`reg-${formKey}`} onSwitchMode={switchMode} />
          )}
          {mode === "magic" && (
            <MagicLinkView
              key={`magic-${formKey}`}
              onSwitchMode={switchMode}
              onReset={() => setFormKey((k) => k + 1)}
            />
          )}
          {mode === "forgot" && (
            <ForgotPasswordView
              key={`forgot-${formKey}`}
              onSwitchMode={switchMode}
              onReset={() => setFormKey((k) => k + 1)}
            />
          )}
        </div>

        {/* Footer Kecil */}
        <div className="mt-8 text-center pb-2">
          <p className="text-[11px] text-gray-400">MindLog AI &copy; 2026. Secure &amp; Private.</p>
        </div>
      </div>
    </div>
  );
}
