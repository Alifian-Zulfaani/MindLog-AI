'use server'

import { db } from "@/db";
import { profiles } from "@/db/schema";
import { createClient } from "@/lib/supabase/server";
import {
  emailSchema,
  forgotPasswordSchema,
  isEmailIdentifier,
  loginPasswordSchema,
  registerSchema,
  resetPasswordSchema,
  usernameSchema,
} from "@/lib/validations/auth";
import { profileSchema } from "@/lib/validations/journal";
import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type AuthState = {
  success: boolean;
  message: string;
};

function getBaseUrl(): string {
  return process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
}

function getFirstValidationError(
  fieldErrors: Record<string, string[] | undefined>,
  fallback: string
): string {
  for (const errs of Object.values(fieldErrors)) {
    if (errs && errs.length > 0) return errs[0];
  }
  return fallback;
}

/**
 * Login utama menggunakan Email atau Username + Password.
 */
export async function loginWithPassword(
  _prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const parsed = loginPasswordSchema.safeParse({
    identifier: formData.get("identifier"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: getFirstValidationError(
        parsed.error.flatten().fieldErrors,
        "Email/username dan password wajib diisi."
      ),
    };
  }

  const rawIdentifier = parsed.data.identifier.trim().toLowerCase();
  let emailToLogin = rawIdentifier;

  if (!isEmailIdentifier(rawIdentifier)) {
    const [profile] = await db
      .select({ email: profiles.email })
      .from(profiles)
      .where(eq(profiles.username, rawIdentifier))
      .limit(1);

    if (!profile) {
      return { success: false, message: "Email/username atau password salah." };
    }
    emailToLogin = profile.email;
  } else {
    const validEmail = emailSchema.safeParse(rawIdentifier);
    if (!validEmail.success) {
      return { success: false, message: "Format email tidak valid." };
    }
    emailToLogin = validEmail.data;
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: emailToLogin,
    password: parsed.data.password,
  });

  if (error) {
    if (error.message.toLowerCase().includes("email not confirmed")) {
      return {
        success: false,
        message: "Email belum dikonfirmasi. Cek inbox kamu atau masuk via Magic Link.",
      };
    }
    return { success: false, message: "Email/username atau password salah." };
  }

  redirect("/dashboard");
}

/**
 * Mendaftar akun baru dengan Nama, Username, Email, dan Password.
 */
export async function registerWithPassword(
  _prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const parsed = registerSchema.safeParse({
    fullName: formData.get("fullName"),
    username: formData.get("username"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: getFirstValidationError(
        parsed.error.flatten().fieldErrors,
        "Data pendaftaran belum lengkap atau tidak valid."
      ),
    };
  }

  const { fullName, username, email, password } = parsed.data;

  // Pastikan username belum digunakan
  const [existingUsername] = await db
    .select({ id: profiles.id })
    .from(profiles)
    .where(eq(profiles.username, username))
    .limit(1);

  if (existingUsername) {
    return { success: false, message: "Username sudah dipakai, silakan pilih yang lain." };
  }

  const [existingEmail] = await db
    .select({ id: profiles.id })
    .from(profiles)
    .where(eq(profiles.email, email))
    .limit(1);

  if (existingEmail) {
    return {
      success: false,
      message: "Email sudah terdaftar. Silakan masuk atau gunakan Lupa Password.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        username,
      },
      emailRedirectTo: `${getBaseUrl()}/auth/callback`,
    },
  });

  if (error) {
    const lower = error.message.toLowerCase();
    if (lower.includes("already registered") || lower.includes("already exists")) {
      return {
        success: false,
        message: "Email sudah terdaftar. Silakan masuk atau gunakan Lupa Password.",
      };
    }
    return { success: false, message: error.message };
  }

  // Supabase mengembalikan identities: [] jika email sudah terdaftar dan confirm email aktif
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    return {
      success: false,
      message: "Email sudah terdaftar. Silakan masuk atau gunakan Lupa Password.",
    };
  }

  if (data.user) {
    try {
      await db
        .insert(profiles)
        .values({
          id: data.user.id,
          username,
          email,
          fullName,
        })
        .onConflictDoUpdate({
          target: profiles.id,
          set: { username, email, fullName, updatedAt: new Date() },
        });
    } catch (dbError) {
      console.error("Failed to save profile row:", dbError);
    }
  }

  if (data.session) {
    redirect("/dashboard");
  }

  return {
    success: true,
    message: "Akun berhasil dibuat! Cek email kamu untuk konfirmasi sebelum masuk.",
  };
}

/**
 * Login alternatif menggunakan Magic Link (tanpa password).
 */
export async function login(_prevState: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = emailSchema.safeParse(formData.get("email"));

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Format email tidak valid.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data,
    options: {
      emailRedirectTo: `${getBaseUrl()}/auth/callback`,
    },
  });

  if (error) {
    return { success: false, message: error.message };
  }

  return { success: true, message: "Link login telah dikirim ke emailmu!" };
}

/**
 * Mengirim email tautan reset password.
 */
export async function requestPasswordReset(
  _prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const parsed = forgotPasswordSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.flatten().fieldErrors.email?.[0] ?? "Format email tidak valid.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${getBaseUrl()}/auth/callback?next=/auth/reset-password`,
  });

  if (error) {
    const lower = error.message.toLowerCase();
    if (lower.includes("rate limit") || lower.includes("too many")) {
      return {
        success: false,
        message: "Terlalu banyak permintaan. Tunggu sebentar sebelum mencoba lagi.",
      };
    }
    return { success: false, message: error.message };
  }

  return {
    success: true,
    message: "Jika email terdaftar, tautan reset password telah dikirim ke inbox kamu.",
  };
}

/**
 * Mengatur atau mengganti password untuk user yang sedang memiliki sesi aktif
 * (baik dari link reset password maupun dari halaman Profil).
 */
export async function updatePasswordAction(
  _prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: getFirstValidationError(
        parsed.error.flatten().fieldErrors,
        "Password tidak valid."
      ),
    };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return {
      success: false,
      message: "Sesi reset password tidak valid atau kedaluwarsa. Silakan minta ulang.",
    };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath("/profile");
  return { success: true, message: "Password berhasil diperbarui!" };
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

/**
 * Memperbarui nama tampilan dan username (opsional) di Supabase Auth metadata & tabel profiles.
 */
export async function updateProfileAction(fullName: string, rawUsername?: string) {
  const parsedName = profileSchema.safeParse({ fullName });
  if (!parsedName.success) {
    return {
      success: false,
      message: parsedName.error.flatten().fieldErrors.fullName?.[0] ?? "Nama tidak valid.",
    };
  }

  let validatedUsername: string | undefined;
  if (rawUsername !== undefined && rawUsername.trim() !== "") {
    const parsedUsername = usernameSchema.safeParse(rawUsername);
    if (!parsedUsername.success) {
      return {
        success: false,
        message: parsedUsername.error.issues[0]?.message ?? "Username tidak valid.",
      };
    }
    validatedUsername = parsedUsername.data;
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, message: "Sesi berakhir. Silakan login kembali." };
  }

  if (validatedUsername) {
    const [conflict] = await db
      .select({ id: profiles.id })
      .from(profiles)
      .where(and(eq(profiles.username, validatedUsername), ne(profiles.id, user.id)))
      .limit(1);

    if (conflict) {
      return { success: false, message: "Username sudah dipakai pengguna lain." };
    }
  }

  const metadataUpdate: Record<string, string> = {
    full_name: parsedName.data.fullName,
  };
  if (validatedUsername) {
    metadataUpdate.username = validatedUsername;
  }

  const { error } = await supabase.auth.updateUser({
    data: metadataUpdate,
  });

  if (error) {
    return { success: false, message: error.message };
  }

  if (validatedUsername && user.email) {
    await db
      .insert(profiles)
      .values({
        id: user.id,
        username: validatedUsername,
        email: user.email.toLowerCase(),
        fullName: parsedName.data.fullName,
      })
      .onConflictDoUpdate({
        target: profiles.id,
        set: {
          username: validatedUsername,
          email: user.email.toLowerCase(),
          fullName: parsedName.data.fullName,
          updatedAt: new Date(),
        },
      });
  } else {
    await db
      .update(profiles)
      .set({ fullName: parsedName.data.fullName, updatedAt: new Date() })
      .where(eq(profiles.id, user.id));
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");
  return { success: true, message: "Profil berhasil diperbarui." };
}
