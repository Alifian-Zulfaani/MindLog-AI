"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import {
  Check,
  Download,
  KeyRound,
  Loader2,
  LogOut,
  Moon,
  Pencil,
  Sun,
  User,
} from "lucide-react";
import {
  signOutAction,
  updatePasswordAction,
  updateProfileAction,
  type AuthState,
} from "@/actions/auth-actions";
import { exportUserEntries } from "@/actions/journal-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ProfileClientProps {
  email: string;
  initialFullName: string;
  initialUsername: string;
  joinedAt: string | null;
  totalEntries: number;
  averageMood: number | null;
}

const initialPasswordState: AuthState = {
  success: false,
  message: "",
};

export function ProfileClient({
  email,
  initialFullName,
  initialUsername,
  joinedAt,
  totalEntries,
  averageMood,
}: ProfileClientProps) {
  const [editingProfile, setEditingProfile] = useState(false);
  const [editingPassword, setEditingPassword] = useState(false);
  const [fullName, setFullName] = useState(initialFullName);
  const [username, setUsername] = useState(initialUsername);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isDark, setIsDark] = useState(false);
  const [joinedLabel, setJoinedLabel] = useState("");
  const [isSaving, startSaving] = useTransition();
  const [isExporting, startExporting] = useTransition();
  const [pwState, pwAction, isPwPending] = useActionState(
    updatePasswordAction,
    initialPasswordState
  );

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
    if (joinedAt) {
      const d = new Date(joinedAt);
      if (!Number.isNaN(d.getTime())) {
        setJoinedLabel(d.toLocaleDateString("id-ID", { month: "long", year: "numeric" }));
      }
    }
  }, [joinedAt]);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    try {
      localStorage.setItem("mindlog-theme", nextDark ? "dark" : "light");
    } catch {
      // Abaikan jika storage tidak tersedia
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    startSaving(async () => {
      const res = await updateProfileAction(fullName, username);
      setStatusMessage({
        type: res.success ? "success" : "error",
        text: res.message,
      });
      if (res.success) {
        setUsername((u) => u.trim().toLowerCase());
        setEditingProfile(false);
      }
    });
  };

  const handleExport = () => {
    setStatusMessage(null);
    startExporting(async () => {
      const res = await exportUserEntries();
      if (!res.success) {
        setStatusMessage({ type: "error", text: res.error });
        return;
      }

      const blob = new Blob([JSON.stringify(res.entries, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `mindlog-entries-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      setStatusMessage({
        type: "success",
        text: `Berhasil mengekspor ${res.entries.length} jurnal.`,
      });
    });
  };

  const displayName = fullName.trim() || "Profil Kamu";
  const initialChar = (fullName.trim() || username.trim() || email).charAt(0).toUpperCase() || "U";

  return (
    <main className="px-4 pt-6 pb-6 space-y-6 animate-in fade-in duration-500 slide-in-from-bottom-4 flex-1">
      {/* Profile Info Section */}
      <section className="flex flex-col items-center text-center relative z-10">
        <div className="h-24 w-24 rounded-full bg-linear-to-tr from-indigo-500 to-purple-500 text-white font-bold text-4xl shadow-xl flex items-center justify-center mb-4 ring-4 ring-white dark:ring-slate-900">
          {initialChar}
        </div>
        <h1 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
          {displayName}
        </h1>
        {username.trim() && (
          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
            @{username.trim().toLowerCase()}
          </p>
        )}
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">{email}</p>
        {joinedLabel && (
          <p className="text-[11px] text-slate-400 mt-1">Bergabung sejak {joinedLabel}</p>
        )}

        {/* Mini Stats */}
        <div className="mt-4 grid grid-cols-2 gap-3 w-full max-w-xs">
          <div className="rounded-2xl bg-white dark:bg-card border border-slate-100 dark:border-border p-3 shadow-xs">
            <p className="text-[11px] text-slate-400">Total Jurnal</p>
            <p className="text-lg font-bold text-slate-800 dark:text-slate-100">{totalEntries}</p>
          </div>
          <div className="rounded-2xl bg-white dark:bg-card border border-slate-100 dark:border-border p-3 shadow-xs">
            <p className="text-[11px] text-slate-400">Rata-rata Mood</p>
            <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
              {averageMood !== null ? averageMood.toFixed(1) : "-"}
            </p>
          </div>
        </div>
      </section>

      {statusMessage && (
        <div
          className={`p-3 rounded-2xl text-xs border ${
            statusMessage.type === "success"
              ? "bg-green-50 dark:bg-green-950/30 border-green-100 dark:border-green-900/40 text-green-700 dark:text-green-300"
              : "bg-red-50 dark:bg-red-950/30 border-red-100 dark:border-red-900/40 text-red-600 dark:text-red-300"
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      {/* Interactive Settings List */}
      <section className="bg-white dark:bg-card rounded-3xl border border-slate-100 dark:border-border shadow-sm overflow-hidden divide-y divide-slate-50 dark:divide-border">
        {/* Edit Nama & Username */}
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-xl">
                <User className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  Nama &amp; Username
                </p>
                <p className="text-xs text-slate-400">
                  {fullName.trim() || "Belum diatur"}
                  {username.trim() ? ` · @${username.trim().toLowerCase()}` : " · belum ada username"}
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setEditingProfile((v) => !v)}
              className="text-xs text-indigo-600 dark:text-indigo-400"
            >
              <Pencil className="h-3.5 w-3.5 mr-1" /> {editingProfile ? "Tutup" : "Ubah"}
            </Button>
          </div>

          {editingProfile && (
            <form onSubmit={handleSaveProfile} className="space-y-2.5 pt-1">
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">
                  Nama Tampilan
                </label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nama panggilan kamu"
                  minLength={2}
                  maxLength={60}
                  required
                  disabled={isSaving}
                  className="h-9 text-sm rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">
                  Username (untuk login cepat tanpa email)
                </label>
                <Input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="alifian_99"
                  pattern="[A-Za-z0-9_]{3,24}"
                  title="3-24 karakter: huruf, angka, atau underscore (_)"
                  minLength={3}
                  maxLength={24}
                  disabled={isSaving}
                  className="h-9 text-sm rounded-xl"
                />
              </div>
              <div className="flex justify-end">
                <Button
                  type="submit"
                  size="sm"
                  disabled={isSaving}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
                >
                  {isSaving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Check className="h-4 w-4 mr-1" /> Simpan
                    </>
                  )}
                </Button>
              </div>
            </form>
          )}
        </div>

        {/* Atur / Ubah Password */}
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 rounded-xl">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Password Akun</p>
                <p className="text-xs text-slate-400">
                  Atur atau ganti password untuk login langsung
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setEditingPassword((v) => !v)}
              className="text-xs text-indigo-600 dark:text-indigo-400"
            >
              {editingPassword ? "Tutup" : "Atur"}
            </Button>
          </div>

          {editingPassword && (
            <form action={pwAction} className="space-y-2.5 pt-1">
              <Input
                name="password"
                type="password"
                placeholder="Password baru (min. 8 karakter)"
                minLength={8}
                maxLength={72}
                required
                disabled={isPwPending}
                className="h-9 text-sm rounded-xl"
              />
              <Input
                name="confirmPassword"
                type="password"
                placeholder="Konfirmasi password baru"
                minLength={8}
                maxLength={72}
                required
                disabled={isPwPending}
                className="h-9 text-sm rounded-xl"
              />
              {pwState.message && (
                <p
                  className={`text-xs ${
                    pwState.success ? "text-green-600 dark:text-green-400" : "text-red-500"
                  }`}
                >
                  {pwState.message}
                </p>
              )}
              <div className="flex justify-end">
                <Button
                  type="submit"
                  size="sm"
                  disabled={isPwPending}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
                >
                  {isPwPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Simpan Password"}
                </Button>
              </div>
            </form>
          )}
        </div>

        {/* Toggle Tema */}
        <button
          type="button"
          role="switch"
          aria-checked={isDark}
          onClick={toggleTheme}
          className="w-full p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl">
              {isDark ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5" />}
            </div>
            <div>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200 block">
                Tema Tampilan
              </span>
              <span className="text-xs text-slate-400">{isDark ? "Mode Gelap" : "Mode Terang"}</span>
            </div>
          </div>
          <span
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
              isDark ? "bg-indigo-600" : "bg-slate-300 dark:bg-slate-700"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                isDark ? "translate-x-5.5" : "translate-x-0.5"
              }`}
            />
          </span>
        </button>

        {/* Ekspor Data Jurnal */}
        <button
          type="button"
          onClick={handleExport}
          disabled={isExporting}
          className="w-full p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors text-left disabled:opacity-60"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400 rounded-xl">
              {isExporting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
            </div>
            <div>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200 block">
                Ekspor Jurnal (JSON)
              </span>
              <span className="text-xs text-slate-400">Unduh cadangan semua catatanmu</span>
            </div>
          </div>
        </button>
      </section>

      {/* Logout Form Action */}
      <section>
        <form action={signOutAction}>
          <button
            type="submit"
            className="w-full py-4 bg-white dark:bg-card border border-red-100 dark:border-red-900/40 rounded-3xl shadow-sm flex items-center justify-center gap-2 text-red-600 font-bold hover:bg-red-50 dark:hover:bg-red-950/30 hover:border-red-200 transition-all active:scale-[0.98]"
          >
            <LogOut className="h-5 w-5" />
            Keluar Akun
          </button>
        </form>
      </section>
    </main>
  );
}
