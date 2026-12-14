import { z } from "zod";

export const entryIdSchema = z.string().uuid("ID jurnal tidak valid.");

export const journalSchema = z.object({
  content: z
    .string()
    .trim()
    .min(10, { message: "Cerita dong, minimal 10 karakter ya!" })
    .max(5000, { message: "Cerita terlalu panjang, maksimal 5000 karakter ya!" }),
});

export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, { message: "Nama minimal 2 karakter." })
    .max(60, { message: "Nama maksimal 60 karakter." }),
});
