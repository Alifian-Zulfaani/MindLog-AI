"use client";

import { useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogOut,
  Moon,
  Sun,
  User,
  X,
} from "lucide-react";
import {
  signOutAction,
  updatePasswordAction,
  updateProfileAction,
  type AuthState,
} from "@/actions/auth-actions";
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

type ActiveSheet = "profile" | "password" | "logout" | null;

const initialAuthState: AuthState = {
  success: false,
  message: "",
};

function BottomSheet({
  open,
  title,
  subtitle,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs sm:p-4 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-card border-t sm:border border-slate-100 dark:border-border shadow-2xl p-5 pb-8 sm:pb-6 space-y-5 animate-in slide-in-from-bottom-6 sm:slide-in-from-bottom-2 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle mobile */}
        <div className="mx-auto w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700 sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{title}</h2>
            {subtitle && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {children}
      </div>
    </div>,
    document.body
  );
}

function SheetPasswordInput({
  id,
  name,
  placeholder,
  disabled,
}: {
  id: string;
  name: string;
  placeholder: string;
  disabled?: boolean;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        autoComplete="new-password"
        minLength={8}
        maxLength={72}
        required
        disabled={disabled}
        className="h-11 rounded-xl bg-slate-50/80 dark:bg-slate-900/60 border-slate-200 dark:border-border px-3.5 pr-10 text-sm"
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

export function ProfileClient({
  email,
  initialFullName,
  initialUsername,
  joinedAt,
  totalEntries,
  averageMood,
}: ProfileClientProps) {
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);
  const [fullName, setFullName] = useState(initialFullName);
  const [username, setUsername] = useState(initialUsername);
  const [draftName, setDraftName] = useState(initialFullName);
  const [draftUsername, setDraftUsername] = useState(initialUsername);
  const [sheetError, setSheetError] = useState("");
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isDark, setIsDark] = useState(false);
  const [joinedLabel, setJoinedLabel] = useState("");

  const [isSavingProfile, startSavingProfile] = useTransition();
  const [isSavingPassword, startSavingPassword] = useTransition();
  const [isSigningOut, startSigningOut] = useTransition();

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

  const openProfileSheet = () => {
    setDraftName(fullName);
    setDraftUsername(username);
    setSheetError("");
    setActiveSheet("profile");
  };

  const openPasswordSheet = () => {
    setSheetError("");
    setActiveSheet("password");
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setSheetError("");
    startSavingProfile(async () => {
      const res = await updateProfileAction(draftName, draftUsername);
      if (!res.success) {
        setSheetError(res.message);
        return;
      }
      setFullName(draftName.trim());
      setUsername(draftUsername.trim().toLowerCase());
      setActiveSheet(null);
      setStatusMessage({ type: "success", text: res.message });
    });
  };

  const handleSavePassword = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSheetError("");
    const formData = new FormData(e.currentTarget);

    startSavingPassword(async () => {
      const res = await updatePasswordAction(initialAuthState, formData);
      if (!res.success) {
        setSheetError(res.message);
        return;
      }
      setActiveSheet(null);
      setStatusMessage({ type: "success", text: res.message });
    });
  };

  const handleConfirmLogout = () => {
    startSigningOut(async () => {
      await signOutAction();
    });
  };

  const displayName = fullName.trim() || "Profil Kamu";
  const cleanUsername = username.trim().toLowerCase();
  const initialChar = (fullName.trim() || cleanUsername || email).charAt(0).toUpperCase() || "U";

  return (
    <>
      <main className="px-4 pt-5 pb-6 space-y-6 animate-in fade-in duration-500 slide-in-from-bottom-4 flex-1">
        {/* Hero Profile Card */}
        <section className="rounded-3xl bg-white dark:bg-card border border-slate-100 dark:border-border shadow-sm overflow-hidden">
          <div className="h-16 bg-linear-to-r from-indigo-500/15 via-violet-500/15 to-purple-500/15 dark:from-indigo-500/20 dark:via-violet-500/20 dark:to-purple-500/20" />
          <div className="px-5 pb-5 -mt-10 flex flex-col items-center text-center">
            <div className="h-20 w-20 rounded-full bg-linear-to-tr from-indigo-600 to-violet-500 text-white font-bold text-3xl shadow-lg flex items-center justify-center ring-4 ring-white dark:ring-card">
              {initialChar}
            </div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-3">
              {displayName}
            </h1>

            <div className="flex flex-wrap items-center justify-center gap-1.5 mt-1">
              {cleanUsername && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-300">
                  @{cleanUsername}
                </span>
              )}
              <span className="text-xs text-slate-500 dark:text-slate-400">{email}</span>
            </div>

            {joinedLabel && (
              <p className="text-[11px] text-slate-400 mt-1.5">Bergabung sejak {joinedLabel}</p>
            )}

            {/* Integrated Stats */}
            <div className="w-full mt-4 pt-4 border-t border-slate-100 dark:border-border grid grid-cols-2 divide-x divide-slate-100 dark:divide-border">
              <div className="px-2">
                <p className="text-[11px] text-slate-400">Total Jurnal</p>
                <p className="text-lg font-extrabold text-slate-800 dark:text-slate-100 mt-0.5">
                  {totalEntries}
                </p>
              </div>
              <div className="px-2">
                <p className="text-[11px] text-slate-400">Rata-rata Mood</p>
                <p className="text-lg font-extrabold text-indigo-600 dark:text-indigo-400 mt-0.5">
                  {averageMood !== null ? averageMood.toFixed(1) : "-"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Feedback Alert */}
        {statusMessage && (
          <div
            className={`px-3.5 py-3 rounded-2xl text-xs border flex items-center justify-between gap-2 animate-in fade-in duration-200 ${
              statusMessage.type === "success"
                ? "bg-green-50 dark:bg-green-950/30 border-green-100 dark:border-green-900/40 text-green-700 dark:text-green-300"
                : "bg-red-50 dark:bg-red-950/30 border-red-100 dark:border-red-900/40 text-red-600 dark:text-red-300"
            }`}
          >
            <span className="flex items-center gap-2 font-medium">
              {statusMessage.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              {statusMessage.text}
            </span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              aria-label="Tutup pesan"
              className="opacity-70 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Group 1: Akun */}
        <section className="space-y-2">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2">
            Akun
          </h2>
          <div className="bg-white dark:bg-card rounded-3xl border border-slate-100 dark:border-border shadow-2xs overflow-hidden divide-y divide-slate-100 dark:divide-border">
            <button
              type="button"
              onClick={openProfileSheet}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors text-left active:scale-[0.99]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <User className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    Edit Profil
                  </p>
                  <p className="text-xs text-slate-400 truncate">
                    {fullName.trim() || "Nama belum diatur"}
                    {cleanUsername ? ` · @${cleanUsername}` : " · atur username"}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
            </button>

            <button
              type="button"
              onClick={openPasswordSheet}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors text-left active:scale-[0.99]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-10 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    Password &amp; Keamanan
                  </p>
                  <p className="text-xs text-slate-400 truncate">
                    Atur atau ubah password masuk
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
            </button>
          </div>
        </section>

        {/* Group 2: Preferensi */}
        <section className="space-y-2">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2">
            Preferensi
          </h2>
          <div className="bg-white dark:bg-card rounded-3xl border border-slate-100 dark:border-border shadow-2xs overflow-hidden">
            <button
              type="button"
              role="switch"
              aria-checked={isDark}
              onClick={toggleTheme}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                  {isDark ? (
                    <Sun className="h-5 w-5 text-amber-400" />
                  ) : (
                    <Moon className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 block">
                    Tema Tampilan
                  </span>
                  <span className="text-xs text-slate-400">
                    {isDark ? "Mode Gelap aktif" : "Mode Terang aktif"}
                  </span>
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
          </div>
        </section>

        {/* Logout Trigger Button */}
        <section className="pt-1">
          <button
            type="button"
            onClick={() => setActiveSheet("logout")}
            className="w-full py-3.5 bg-white dark:bg-card border border-red-100 dark:border-red-900/40 rounded-3xl shadow-2xs flex items-center justify-center gap-2 text-sm text-red-600 font-bold hover:bg-red-50 dark:hover:bg-red-950/30 hover:border-red-200 transition-all active:scale-[0.98]"
          >
            <LogOut className="h-4 w-4" />
            Keluar Akun
          </button>
        </section>
      </main>

      {/* Bottom Sheet 1: Edit Nama & Username */}
      <BottomSheet
        open={activeSheet === "profile"}
        title="Edit Profil"
        subtitle="Perbarui nama tampilan dan username untuk login cepat."
        onClose={() => !isSavingProfile && setActiveSheet(null)}
      >
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label
              htmlFor="profile-fullname"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-0.5"
            >
              Nama Tampilan
            </label>
            <Input
              id="profile-fullname"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="Nama panggilan kamu"
              minLength={2}
              maxLength={60}
              required
              disabled={isSavingProfile}
              className="h-11 rounded-xl bg-slate-50/80 dark:bg-slate-900/60 border-slate-200 dark:border-border px-3.5 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="profile-username"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-0.5"
            >
              Username
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400 select-none">
                @
              </span>
              <Input
                id="profile-username"
                value={draftUsername}
                onChange={(e) => setDraftUsername(e.target.value)}
                placeholder="alifian_99"
                pattern="[A-Za-z0-9_]{3,24}"
                title="3-24 karakter: huruf, angka, atau underscore (_)"
                minLength={3}
                maxLength={24}
                disabled={isSavingProfile}
                className="h-11 rounded-xl bg-slate-50/80 dark:bg-slate-900/60 border-slate-200 dark:border-border pl-8 pr-3.5 text-sm"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5 ml-0.5">
              3–24 karakter: huruf kecil, angka, atau underscore (`_`).
            </p>
          </div>

          {sheetError && (
            <p className="text-xs text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/40 rounded-xl p-3">
              ⚠️ {sheetError}
            </p>
          )}

          <div className="grid grid-cols-2 gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              disabled={isSavingProfile}
              onClick={() => setActiveSheet(null)}
              className="h-11 rounded-xl"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isSavingProfile}
              className="h-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
            >
              {isSavingProfile ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Simpan Perubahan"
              )}
            </Button>
          </div>
        </form>
      </BottomSheet>

      {/* Bottom Sheet 2: Atur / Ubah Password */}
      <BottomSheet
        open={activeSheet === "password"}
        title="Password & Keamanan"
        subtitle="Gunakan minimal 8 karakter untuk menjaga keamanan akunmu."
        onClose={() => !isSavingPassword && setActiveSheet(null)}
      >
        <form onSubmit={handleSavePassword} className="space-y-4">
          <div>
            <label
              htmlFor="sheet-new-password"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-0.5"
            >
              Password Baru
            </label>
            <SheetPasswordInput
              id="sheet-new-password"
              name="password"
              placeholder="Minimal 8 karakter"
              disabled={isSavingPassword}
            />
          </div>

          <div>
            <label
              htmlFor="sheet-confirm-password"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-0.5"
            >
              Konfirmasi Password Baru
            </label>
            <SheetPasswordInput
              id="sheet-confirm-password"
              name="confirmPassword"
              placeholder="Ulangi password baru"
              disabled={isSavingPassword}
            />
          </div>

          {sheetError && (
            <p className="text-xs text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/40 rounded-xl p-3">
              ⚠️ {sheetError}
            </p>
          )}

          <div className="grid grid-cols-2 gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              disabled={isSavingPassword}
              onClick={() => setActiveSheet(null)}
              className="h-11 rounded-xl"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isSavingPassword}
              className="h-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
            >
              {isSavingPassword ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Simpan Password"
              )}
            </Button>
          </div>
        </form>
      </BottomSheet>

      {/* Bottom Sheet 3: Konfirmasi Keluar Akun */}
      <BottomSheet
        open={activeSheet === "logout"}
        title="Keluar Akun?"
        onClose={() => !isSigningOut && setActiveSheet(null)}
      >
        <div className="space-y-5">
          <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-red-50/70 dark:bg-red-950/25 border border-red-100 dark:border-red-900/40">
            <div className="h-10 w-10 rounded-xl bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
              <LogOut className="h-5 w-5" />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Sesi kamu di perangkat ini akan diakhiri. Kamu perlu login kembali untuk membaca atau menulis jurnalmu.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={isSigningOut}
              onClick={() => setActiveSheet(null)}
              className="h-11 rounded-xl"
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isSigningOut}
              onClick={handleConfirmLogout}
              className="h-11 rounded-xl font-semibold"
            >
              {isSigningOut ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Keluar...
                </>
              ) : (
                "Ya, Keluar"
              )}
            </Button>
          </div>
        </div>
      </BottomSheet>
    </>
  );
}
