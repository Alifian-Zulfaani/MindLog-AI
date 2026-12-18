'use server'

import { db } from "@/db";
import { entries } from "@/db/schema";
import { generateMoodAnalysis, type AnalyzedMoodResult } from "@/lib/ai/mood-analysis";
import { createClient } from "@/lib/supabase/server";
import { entryIdSchema, journalSchema } from "@/lib/validations/journal";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export type JournalState = {
  message?: string;
  success: boolean;
  analyzed?: boolean;
};

export type ActionResult = {
  success: boolean;
  message: string;
  analyzed?: boolean;
};

async function tryAnalyzeMood(content: string): Promise<AnalyzedMoodResult | null> {
  try {
    return await generateMoodAnalysis(content);
  } catch (error) {
    console.warn("Auto-analyze mood skipped (fallback to manual):", error);
    return null;
  }
}

// Fungsi untuk membuat entri jurnal baru sekaligus menganalisis mood secara otomatis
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

  const analysis = await tryAnalyzeMood(validatedFields.data.content);

  try {
    await db.insert(entries).values({
      userId: user.id,
      contentRaw: validatedFields.data.content,
      moodScore: analysis?.mood_score ?? null,
      moodLabel: analysis?.mood_label ?? null,
      aiSummary: analysis?.advice ?? null,
    });

    revalidatePath("/dashboard");
    revalidatePath("/report");
    return {
      message: analysis ? "Jurnal disimpan & dianalisis!" : "Jurnal berhasil disimpan!",
      success: true,
      analyzed: Boolean(analysis),
    };
  } catch {
    return { message: "Gagal menyimpan database", success: false };
  }
}

// Fungsi untuk memperbarui isi jurnal milik user dan menganalisis ulang mood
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

  const [existing] = await db
    .select({ id: entries.id })
    .from(entries)
    .where(and(eq(entries.id, parsedId.data), eq(entries.userId, user.id)))
    .limit(1);

  if (!existing) {
    return { success: false, message: "Jurnal tidak ditemukan atau tidak memiliki akses." };
  }

  const analysis = await tryAnalyzeMood(validated.data.content);

  try {
    await db
      .update(entries)
      .set({
        contentRaw: validated.data.content,
        moodScore: analysis?.mood_score ?? null,
        moodLabel: analysis?.mood_label ?? null,
        aiSummary: analysis?.advice ?? null,
      })
      .where(and(eq(entries.id, parsedId.data), eq(entries.userId, user.id)));

    revalidatePath("/dashboard");
    revalidatePath("/report");
    return {
      success: true,
      analyzed: Boolean(analysis),
      message: analysis ? "Jurnal diperbarui & dianalisis ulang." : "Jurnal berhasil diperbarui.",
    };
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
