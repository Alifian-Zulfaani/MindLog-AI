import Link from "next/link";
import { UserNav } from "@/components/shared/UserNav";

interface TopNavProps {
  email: string | undefined;
  fullName?: string;
}

/**
 * Header sticky untuk halaman dashboard dan menu lainnya.
 * Menampilkan logo aplikasi (tautan ke Beranda) dan dropdown navigasi user.
 */
export function TopNav({ email, fullName }: TopNavProps) {
  return (
    <nav className="sticky top-0 z-40 mx-auto w-full max-w-lg border-b border-gray-200/60 dark:border-border bg-white/85 dark:bg-card/85 backdrop-blur-md transition-all supports-backdrop-filter:bg-white/70">
      <div className="flex h-16 items-center justify-between px-4">
        <Link href="/dashboard" className="group focus:outline-none">
          <h1 className="text-xl font-extrabold tracking-tight bg-linear-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent group-hover:opacity-85 transition-opacity">
            MindLog
          </h1>
          <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 tracking-wide">
            DAILY AI JOURNAL
          </p>
        </Link>
        <UserNav email={email} fullName={fullName} />
      </div>
    </nav>
  );
}
