import { GoogleGenerativeAI } from "@google/generative-ai";

export const ANALYZE_PRIMARY_MODEL =
  process.env.GEMINI_ANALYZE_MODEL?.trim() || "gemini-3.5-flash-lite";
export const CHAT_PRIMARY_MODEL =
  process.env.GEMINI_CHAT_MODEL?.trim() || "gemini-4-hydrogen";
export const CHAT_FALLBACK_MODEL =
  process.env.GEMINI_CHAT_FALLBACK_MODEL?.trim() || "gemini-3.5-flash-lite";
export const FINAL_FALLBACK_MODEL = "gemini-flash-latest";

export function getGeminiApiKey(): string | undefined {
  return process.env.GOOGLE_AI_API_KEY?.trim() || process.env.GEMINI_API_KEY?.trim() || undefined;
}

export function getGenAI(): GoogleGenerativeAI {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error("GOOGLE_AI_API_KEY_NOT_CONFIGURED");
  }
  return new GoogleGenerativeAI(apiKey);
}

/**
 * Menyusun daftar model unik tanpa entri kosong dengan tetap menjaga urutan prioritas.
 */
export function buildModelChain(models: Array<string | undefined>): string[] {
  return [...new Set(models.map((m) => (m ?? "").trim()).filter(Boolean))];
}

/**
 * Menentukan apakah error dari Gemini API layak dicoba ulang dengan model fallback.
 */
export function isRetryableModelError(error: unknown): boolean {
  const err = error as { status?: number; message?: string };
  const status = err?.status;
  const message = String(err?.message || "").toLowerCase();

  return (
    status === 429 ||
    status === 503 ||
    status === 404 ||
    message.includes("429") ||
    message.includes("503") ||
    message.includes("404") ||
    message.includes("service unavailable") ||
    message.includes("high demand") ||
    message.includes("overloaded") ||
    message.includes("quota") ||
    message.includes("rate limit") ||
    message.includes("not found")
  );
}

/**
 * Menjalankan pemanggilan AI secara berurutan mengikuti model chain saat terjadi error retryable.
 */
export async function runWithModelFallback<T>(
  taskLabel: string,
  models: string[],
  executor: (modelName: string) => Promise<T>
): Promise<T> {
  const chain = buildModelChain(models);
  if (chain.length === 0) {
    throw new Error("Model chain tidak boleh kosong.");
  }

  let lastError: unknown;

  for (let i = 0; i < chain.length; i++) {
    const modelName = chain[i];
    try {
      return await executor(modelName);
    } catch (error) {
      lastError = error;
      const hasNext = i < chain.length - 1;
      if (hasNext && isRetryableModelError(error)) {
        console.warn(`⚠️ AI ${taskLabel} fallback dari ${modelName} -> ${chain[i + 1]}`);
        continue;
      }
      throw error;
    }
  }

  throw lastError;
}
