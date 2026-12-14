"use client";

import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { BarChart2, LogOut, User } from "lucide-react";
import { signOutAction } from "@/actions/auth-actions";

interface UserNavProps {
  email: string | undefined;
  fullName?: string;
}

export function UserNav({ email, fullName }: UserNavProps) {
  const displayName = fullName?.trim() || "Akun Kamu";
  const initialChar = (fullName?.trim() || email || "U").charAt(0).toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          aria-label="Menu akun"
          className="relative h-9 w-9 rounded-full bg-linear-to-tr from-indigo-500 to-purple-500 text-white font-bold shadow-md hover:opacity-90 transition-all active:scale-95"
        >
          {initialChar}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56 rounded-2xl" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-semibold leading-none">{displayName}</p>
            <p className="text-xs leading-none text-muted-foreground truncate">
              {email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="cursor-pointer rounded-xl">
          <Link href="/profile">
            <User className="mr-2 h-4 w-4" />
            <span>Profil &amp; Pengaturan</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer rounded-xl">
          <Link href="/report">
            <BarChart2 className="mr-2 h-4 w-4" />
            <span>Laporan Mood</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-red-600 focus:text-red-600 cursor-pointer rounded-xl"
          onClick={() => signOutAction()}
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>Keluar Akun</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
