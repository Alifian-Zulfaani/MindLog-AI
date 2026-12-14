'use server'

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { z } from "zod";

export type AuthState = {
  success: boolean;
  message: string;
};

const loginSchema = z.object({
  email: z.string().trim().email({ message: "Format email tidak valid." }),
});

// Fungsi untuk menangani login user
export async function login(_prevState: AuthState, formData: FormData): Promise<AuthState> {
  const rawEmail = formData.get("email");
  const parsed = loginSchema.safeParse({ email: rawEmail });

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.flatten().fieldErrors.email?.[0] ?? "Email wajib diisi.",
    };
  }

  const supabase = await createClient();
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: {
      emailRedirectTo: `${baseUrl}/auth/callback`,
    },
  });

  if (error) {
    return { success: false, message: error.message };
  }

  return { success: true, message: "Link login telah dikirim ke emailmu!" };
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}