import { pgTable, uuid, text, integer, timestamp, index } from "drizzle-orm/pg-core";

// Tabel Profiles (Metadata username & email untuk login via username + password)
export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey(), // Sinkron dengan auth.users.id dari Supabase Auth
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  fullName: text("full_name"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Tabel Entries (Jurnal)
export const entries = pgTable(
  "entries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    // user_id ini akan kita ambil dari Session Supabase Auth
    userId: uuid("user_id").notNull(),
    contentRaw: text("content_raw").notNull(),
    moodScore: integer("mood_score"), // Skala 1-10
    moodLabel: text("mood_label"), // misal: "Cemas", "Semangat", "Lega"
    aiSummary: text("ai_summary"), // Hasil olahan AI nanti
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("entries_user_id_created_at_idx").on(table.userId, table.createdAt),
  ]
);
