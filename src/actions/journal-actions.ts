'use server'

import { db } from "@/db";
import { entries } from "@/db/schema";
import { createClient } from "@/lib/supabase/server";
import { entryIdSchema, journalSchema } from "@/lib/validations/journal";
import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export type JournalState = {
  message?: string;
  success: boolean;
};

export type ActionResult = {
  success: boolean;
  message: string;
};

// Fungsi untuk membuat entri jurnal baru
export async function createEntry(_prevState: JournalState, formData: FormData): Promise<JournalState> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { message: "Unauthorized", success: false };
  }

  const rawContent = formData.get("content");
  const validatedFields = journalSchema.safeParse({ content: rawContent });

  if (!validatedFields.success) {
    return {
      message: validatedFields.error.flatten().fieldErrors.content?.[0],
      success: false,
    };
  }

  try {
    await db.insert(entries).values({
      userId: user.id,
      contentRaw: validatedFields.data.content,
    });

    revalidatePath("/dashboard");
    revalidatePath("/report");
    return { message: "Jurnal berhasil disimpan!", success: true };
  } catch {
    return { message: "Gagal menyimpan database", success: false };
  }
}

// Fungsi untuk memperbarui isi jurnal milik user (mereset analisis AI agar bisa dianalisis ulang)
export async function updateEntry(entryId: string, content: string): Promise<ActionResult> {
  const parsedId = entryIdSchema.safeParse(entryId);
  if (!parsedId.success) {
    return { success: false, message: "ID jurnal tidak valid." };
  }

  const validated = journalSchema.safeParse({ content });
  if (!validated.success) {
    return {
      success: false,
      message: validated.error.flatten().fieldErrors.content?.[0] ?? "Konten jurnal tidak valid.",
    };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, message: "Unauthorized" };
  }

  try {
    const updated = await db
      .update(entries)
      .set({
        contentRaw: validated.data.content,
        moodScore: null,
        moodLabel: null,
        aiSummary: null,
      })
      .where(and(eq(entries.id, parsedId.data), eq(entries.userId, user.id)))
      .returning({ id: entries.id });

    if (updated.length === 0) {
      return { success: false, message: "Jurnal tidak ditemukan atau tidak memiliki akses." };
    }

    revalidatePath("/dashboard");
    revalidatePath("/report");
    return { success: true, message: "Jurnal berhasil diperbarui." };
  } catch {
    return { success: false, message: "Gagal memperbarui jurnal." };
  }
}

// Fungsi untuk menghapus jurnal milik user
export async function deleteEntry(entryId: string): Promise<ActionResult> {
  const parsedId = entryIdSchema.safeParse(entryId);
  if (!parsedId.success) {
    return { success: false, message: "ID jurnal tidak valid." };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, message: "Unauthorized" };
  }

  try {
    const deleted = await db
      .delete(entries)
      .where(and(eq(entries.id, parsedId.data), eq(entries.userId, user.id)))
      .returning({ id: entries.id });

    if (deleted.length === 0) {
      return { success: false, message: "Jurnal tidak ditemukan atau tidak memiliki akses." };
    }

    revalidatePath("/dashboard");
    revalidatePath("/report");
    return { success: true, message: "Jurnal berhasil dihapus." };
  } catch {
    return { success: false, message: "Gagal menghapus jurnal." };
  }
}

// Fungsi untuk mengekspor seluruh jurnal milik user dalam format JSON
export async function exportUserEntries() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { success: false as const, error: "Unauthorized" };
  }

  try {
    const data = await db
      .select({
        id: entries.id,
        contentRaw: entries.contentRaw,
        moodScore: entries.moodScore,
        moodLabel: entries.moodLabel,
        aiSummary: entries.aiSummary,
        createdAt: entries.createdAt,
      })
      .from(entries)
      .where(eq(entries.userId, user.id))
      .orderBy(desc(entries.createdAt));

    return {
      success: true as const,
      entries: data.map((item) => ({
        ...item,
        createdAt: item.createdAt.toISOString(),
      })),
    };
  } catch {
    return { success: false as const, error: "Gagal mengambil data jurnal." };
  }
}