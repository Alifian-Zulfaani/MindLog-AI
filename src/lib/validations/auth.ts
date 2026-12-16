import { z } from "zod";

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, { message: "Username minimal 3 karakter." })
  .max(24, { message: "Username maksimal 24 karakter." })
  .regex(/^[a-z0-9_]+$/, {
    message: "Username hanya boleh berisi huruf, angka, dan underscore (_).",
  });

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email({ message: "Format email tidak valid." });

export const passwordSchema = z
  .string()
  .min(8, { message: "Password minimal 8 karakter." })
  .max(72, { message: "Password maksimal 72 karakter." });

export const loginPasswordSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(3, { message: "Email atau username minimal 3 karakter." })
    .max(100, { message: "Input terlalu panjang." }),
  password: z
    .string()
    .min(1, { message: "Password wajib diisi." })
    .max(72, { message: "Password maksimal 72 karakter." }),
});

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, { message: "Nama minimal 2 karakter." })
      .max(60, { message: "Nama maksimal 60 karakter." }),
    username: usernameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi password tidak cocok.",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi password tidak cocok.",
    path: ["confirmPassword"],
  });

export function isEmailIdentifier(value: string): boolean {
  return value.includes("@");
}
