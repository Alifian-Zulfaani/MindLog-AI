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
  Info,
  KeyRound,
  Loader2,
  Lock,
  MailCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";

type AuthMode = "password" | "magic" | "register" | "forgot";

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
  compact = false,
}: {
  id: string;
  name: string;
  placeholder: string;
  autoComplete?: string;
  minLength?: number;
  compact?: boolean;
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
        className={`${
          compact ? "h-10 text-sm" : "h-11 text-sm sm:text-base"
        } bg-slate-50/80 dark:bg-slate-900/60 border-slate-200 dark:border-border focus:bg-white dark:focus:bg-slate-900 transition-all rounded-xl px-3.5 pr-10`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Sembunyikan password" : "Lihat password"}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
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
    <div className="text-center space-y-3.5 animate-in fade-in slide-in-from-bottom-2 duration-300 py-2">
      <div className="mx-auto w-14 h-14 bg-green-100 dark:bg-green-950/50 rounded-full flex items-center justify-center text-green-600 dark:text-green-400">
        <MailCheck size={28} />
      </div>
      <div className="space-y-1">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">{title}</h3>
        <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
          {description}
        </p>
      </div>
      <Button type="button" variant="outline" onClick={onBack} className="w-full rounded-xl h-11">
        <ArrowLeft className="mr-2 h-4 w-4" /> {backLabel}
      </Button>
    </div>
  );
}

function PasswordLoginView({ onSwitchMode }: { onSwitchMode: (mode: AuthMode) => void }) {
  const [state, formAction, isPending] = useActionState(loginWithPassword, initialState);

  return (
    <div className="animate-in fade-in duration-200 space-y-3.5">
      <div>
        <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          Masuk ke Akunmu
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Gunakan email atau username tanpa perlu membuka inbox.
        </p>
      </div>

      <form action={formAction} className="space-y-3">
        <div>
          <label
            htmlFor="identifier"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1 ml-0.5"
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
            className="h-11 bg-slate-50/80 dark:bg-slate-900/60 border-slate-200 dark:border-border focus:bg-white dark:focus:bg-slate-900 transition-all rounded-xl text-sm sm:text-base px-3.5"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1 px-0.5">
            <label
              htmlFor="password"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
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
          <div className="p-2.5 bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/40 rounded-xl text-xs text-red-600 dark:text-red-300">
            ⚠️ {state.message}
          </div>
        )}

        <Button
          type="submit"
          className="w-full h-11 text-sm sm:text-base font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-sm rounded-xl"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Memproses...
            </>
          ) : (
            "Masuk"
          )}
        </Button>
      </form>

      <div className="flex items-start gap-2 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100/80 dark:border-indigo-900/40 px-3 py-2 text-[11px] text-indigo-800 dark:text-indigo-200 leading-snug">
        <Info className="h-3.5 w-3.5 text-indigo-500 shrink-0 mt-0.5" />
        <span>
          Akun lama belum punya password? Masuk lewat tab{" "}
          <button
            type="button"
            onClick={() => onSwitchMode("magic")}
            className="font-semibold underline"
          >
            Magic Link
          </button>
          , lalu atur password di menu <strong>Profil</strong>.
        </span>
      </div>
    </div>
  );
}

function MagicLinkView({ onReset }: { onReset: () => void }) {
  const [state, formAction, isPending] = useActionState(login, initialState);

  if (state.success) {
    return (
      <EmailSentCard
        title="Cek Inbox Email Kamu"
        description="Kami telah mengirimkan Magic Link sekali klik ke emailmu. Klik tautan tersebut untuk langsung masuk."
        onBack={onReset}
        backLabel="Kirim ulang / pakai email lain"
      />
    );
  }

  return (
    <div className="animate-in fade-in duration-200 space-y-3.5">
      <div>
        <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          Masuk dengan Magic Link
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Akses instan sekali klik lewat email, tanpa perlu mengingat password.
        </p>
      </div>

      <form action={formAction} className="space-y-3">
        <div>
          <label
            htmlFor="magic-email"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1 ml-0.5"
          >
            Email Terdaftar
          </label>
          <Input
            id="magic-email"
            name="email"
            type="email"
            placeholder="nama@contoh.com"
            autoComplete="email"
            required
            className="h-11 bg-slate-50/80 dark:bg-slate-900/60 border-slate-200 dark:border-border focus:bg-white dark:focus:bg-slate-900 transition-all rounded-xl text-sm sm:text-base px-3.5"
          />
        </div>

        {state.message && !state.success && (
          <div className="p-2.5 bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/40 rounded-xl text-xs text-red-600 dark:text-red-300">
            ⚠️ {state.message}
          </div>
        )}

        <Button
          type="submit"
          className="w-full h-11 text-sm sm:text-base font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Mengirim Link...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-4 w-4" />
              Kirim Magic Link
            </>
          )}
        </Button>
      </form>

      <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 px-3 py-2 text-[11px] text-slate-500 dark:text-slate-400 space-y-0.5">
        <p className="font-semibold text-slate-700 dark:text-slate-200">Cara kerjanya:</p>
        <p>1. Masukkan email → 2. Buka link di inbox (cek juga Spam/Promosi).</p>
      </div>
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
        backLabel="Lanjut ke halaman masuk"
      />
    );
  }

  return (
    <div className="animate-in fade-in duration-200 space-y-2.5">
      <div>
        <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">Buat Akun Baru</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Gratis &amp; privat untuk mencatat jurnal harianmu.
        </p>
      </div>

      <form action={formAction} className="space-y-2.5">
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label
              htmlFor="fullName"
              className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1 ml-0.5"
            >
              Nama Lengkap
            </label>
            <Input
              id="fullName"
              name="fullName"
              type="text"
              placeholder="Alifian"
              minLength={2}
              maxLength={60}
              required
              className="h-10 text-sm bg-slate-50/80 dark:bg-slate-900/60 border-slate-200 dark:border-border rounded-xl px-3"
            />
          </div>

          <div>
            <label
              htmlFor="username"
              className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1 ml-0.5"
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
              className="h-10 text-sm bg-slate-50/80 dark:bg-slate-900/60 border-slate-200 dark:border-border rounded-xl px-3"
            />
          </div>
        </div>
        <p className="text-[10px] text-slate-400 -mt-1 ml-0.5">
          Username: 3–24 huruf/angka/`_` untuk login cepat.
        </p>

        <div>
          <label
            htmlFor="reg-email"
            className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1 ml-0.5"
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
            className="h-10 text-sm bg-slate-50/80 dark:bg-slate-900/60 border-slate-200 dark:border-border rounded-xl px-3.5"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label
              htmlFor="reg-password"
              className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1 ml-0.5"
            >
              Password
            </label>
            <PasswordInput
              id="reg-password"
              name="password"
              placeholder="Min. 8 karakter"
              autoComplete="new-password"
              minLength={8}
              compact
            />
          </div>

          <div>
            <label
              htmlFor="reg-confirm"
              className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1 ml-0.5"
            >
              Konfirmasi
            </label>
            <PasswordInput
              id="reg-confirm"
              name="confirmPassword"
              placeholder="Ulangi password"
              autoComplete="new-password"
              minLength={8}
              compact
            />
          </div>
        </div>

        {state.message && !state.success && (
          <div className="p-2 bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/40 rounded-xl text-xs text-red-600 dark:text-red-300">
            ⚠️ {state.message}
          </div>
        )}

        <Button
          type="submit"
          className="w-full h-11 text-sm sm:text-base font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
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
    <div className="animate-in fade-in duration-200 space-y-3.5">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onSwitchMode("password")}
          aria-label="Kembali ke masuk"
          className="p-1.5 -ml-1.5 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">Reset Password</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Kami kirimkan tautan aman ke emailmu untuk membuat password baru.
          </p>
        </div>
      </div>

      <form action={formAction} className="space-y-3">
        <div>
          <label
            htmlFor="forgot-email"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1 ml-0.5"
          >
            Email Akun
          </label>
          <Input
            id="forgot-email"
            name="email"
            type="email"
            placeholder="nama@contoh.com"
            autoComplete="email"
            required
            className="h-11 bg-slate-50/80 dark:bg-slate-900/60 border-slate-200 dark:border-border focus:bg-white dark:focus:bg-slate-900 transition-all rounded-xl text-sm sm:text-base px-3.5"
          />
        </div>

        {state.message && !state.success && (
          <div className="p-2.5 bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/40 rounded-xl text-xs text-red-600 dark:text-red-300">
            ⚠️ {state.message}
          </div>
        )}

        <Button
          type="submit"
          className="w-full h-11 text-sm sm:text-base font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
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
    <div className="h-dvh bg-slate-100/70 dark:bg-slate-950 flex flex-col overflow-hidden">
      <div className="mx-auto w-full max-w-lg h-dvh bg-slate-50/60 dark:bg-background relative shadow-2xl shadow-slate-200/60 dark:shadow-none border-x border-slate-100 dark:border-border flex flex-col justify-between px-5 py-4 overflow-y-auto">
        {/* Compact Brand Header */}
        <header className="flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="relative h-9 w-9 rounded-xl bg-white dark:bg-card border border-slate-200/80 dark:border-border shadow-2xs flex items-center justify-center p-1.5">
              <Image
                src="/logo.png"
                alt="MindLog AI Logo"
                width={26}
                height={26}
                priority
                className="object-contain"
              />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-indigo-700 dark:text-indigo-400 leading-tight tracking-tight">
                MindLog AI
              </h2>
              <p className="text-[10px] text-slate-400 font-semibold tracking-wider">
                YOUR DAILY COMPANION
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-card border border-slate-200/70 dark:border-border text-[10px] font-medium text-slate-500 dark:text-slate-400 shadow-2xs">
            <Lock className="h-3 w-3 text-indigo-500" /> Privat
          </span>
        </header>

        {/* Main Centered Auth Card */}
        <main className="my-auto py-3 w-full">
          <div className="bg-white dark:bg-card border border-slate-100 dark:border-border rounded-3xl shadow-sm p-4 sm:p-5 space-y-4">
            {/* Segmented Mode Tabs */}
            {mode !== "forgot" && (
              <div
                role="tablist"
                aria-label="Metode autentikasi"
                className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "password"}
                  onClick={() => switchMode("password")}
                  className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                    mode === "password"
                      ? "bg-white dark:bg-card text-indigo-600 dark:text-indigo-400 shadow-2xs"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  }`}
                >
                  Masuk
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "magic"}
                  onClick={() => switchMode("magic")}
                  className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                    mode === "magic"
                      ? "bg-white dark:bg-card text-indigo-600 dark:text-indigo-400 shadow-2xs"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  }`}
                >
                  Magic Link
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "register"}
                  onClick={() => switchMode("register")}
                  className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                    mode === "register"
                      ? "bg-white dark:bg-card text-indigo-600 dark:text-indigo-400 shadow-2xs"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  }`}
                >
                  Daftar
                </button>
              </div>
            )}

            {mode === "password" && (
              <PasswordLoginView key={`pw-${formKey}`} onSwitchMode={switchMode} />
            )}
            {mode === "magic" && (
              <MagicLinkView
                key={`magic-${formKey}`}
                onReset={() => setFormKey((k) => k + 1)}
              />
            )}
            {mode === "register" && (
              <RegisterView key={`reg-${formKey}`} onSwitchMode={switchMode} />
            )}
            {mode === "forgot" && (
              <ForgotPasswordView
                key={`forgot-${formKey}`}
                onSwitchMode={switchMode}
                onReset={() => setFormKey((k) => k + 1)}
              />
            )}
          </div>
        </main>

        {/* Compact Footer */}
        <footer className="text-center shrink-0">
          <p className="text-[11px] text-slate-400">
            MindLog AI &copy; 2026 &middot; Jurnal Harian &amp; Refleksi AI
          </p>
        </footer>
      </div>
    </div>
  );
}
