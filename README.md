# 🧠 MindLog AI

> **Your Daily AI Companion.** Jurnal harian cerdas yang memahami perasaanmu, menganalisis mood, dan memberikan refleksi serta insight personal menggunakan Google Gemini AI.

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20DB-green?style=flat-square&logo=supabase)
![Gemini AI](https://img.shields.io/badge/AI-Gemini%204%20Hydrogen%20%2B%20Fallback-orange?style=flat-square&logo=google)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-38B2AC?style=flat-square&logo=tailwind-css)
![Drizzle ORM](https://img.shields.io/badge/ORM-Drizzle-C5F74F?style=flat-square&logo=drizzle)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000?style=flat-square&logo=vercel)

---

## ✨ Fitur Utama

- **📱 Mobile-First & Installable PWA** — Antarmuka fokus mobile dengan *Top/Bottom Navigation* serta dukungan Progressive Web App (`manifest.ts`, service worker, dan ikon adaptif 192/512px) sehingga bisa diinstal langsung ke home screen Android/iOS.
- **📝 Smart Journaling (CRUD + Auto-Analyze)** — Tulis catatan harian dengan *quick starter prompts* dan validasi (`10–5000` karakter), analisis mood otomatis saat menyimpan/mengedit, baca cerita lengkap lewat *bottom-sheet* dengan mengetuk kartu, dan hapus catatan dengan konfirmasi.
- **🤖 3 Kemampuan AI Terintegrasi (Gemini dengan Auto-Fallback)**:
  1. **AI Mood Analysis** — Menganalisis satu entri jurnal menjadi skor mood (`1–10`), label emosi (`mood_label`), dan saran hangat singkat (`aiSummary`) menggunakan `gemini-3.5-flash-lite` dengan fallback otomatis ke `gemini-flash-latest`.
  2. **AI Chat Reflection** — Ruang ngobrol multi-turn yang dapat menyertakan **5 jurnal terakhir** pengguna sebagai konteks percakapan (`gemini-4-hydrogen` → `gemini-3.5-flash-lite` → `gemini-flash-latest`).
  3. **AI 30-Day Report Summary** — Ringkasan on-demand dari hingga 25 entri selama 30 hari terakhir (`gemini-4-hydrogen` → `gemini-3.5-flash-lite` → `gemini-flash-latest`).
- **📊 Grafik & Laporan Mood (Timezone-Aware)** — Grafik tren mingguan (7 hari) dan bulanan (30 hari) dihitung sesuai timezone lokal browser pengguna, lengkap dengan rata-rata skor, distribusi mood (Positif/Netral/Berat), dan label emosi terbanyak.
- **👤 Profil, Keamanan & Tema** — Ubah nama tampilan, atur username, kelola password akun, dan ganti tema Terang/Gelap (persisten di `localStorage`) lewat antarmuka modal bottom-sheet yang rapi.
- **🔐 Secure & Private (Flexible Auth)** — Mendukung login **Email/Username + Password**, pendaftaran akun baru, fitur **Lupa & Reset Password**, serta **Magic Link** sebagai opsi masuk tanpa password. Dilengkapi proteksi *middleware*, validasi *open-redirect* pada callback, dan verifikasi kepemilikan `userId` di seluruh Server Actions.

---

## ⚙️ Cara Kerja Fitur & Alur Konteks AI

Semua pemanggilan Gemini AI dilakukan **exclusively di server** melalui React Server Actions ([src/actions/ai-actions.ts](src/actions/ai-actions.ts)) dan helper fallback ([src/lib/ai/gemini.ts](src/lib/ai/gemini.ts)) agar API key tidak pernah terekspos ke browser, seluruh data konteks diambil langsung dari database milik user yang terautentikasi, dan model otomatis berpindah ke fallback saat terkena error `429` (rate limit), `503` (high demand), atau `404` (model unavailable).

### 1. Autentikasi & Proteksi Sesi
1. **Login Utama (Email/Username + Password)**: `loginWithPassword` ([src/actions/auth-actions.ts](src/actions/auth-actions.ts)) menerima email atau username. Jika input berupa username, server mencari email terkait di tabel `profiles` ([src/db/schema.ts](src/db/schema.ts)), lalu memanggil `supabase.auth.signInWithPassword`.
2. **Daftar Akun Baru**: `registerWithPassword` memvalidasi nama, username unik, email, dan password (`min 8` karakter), membuat akun via `supabase.auth.signUp`, dan menyimpan baris di tabel `profiles`.
3. **Lupa & Reset Password**: `requestPasswordReset` mengirim tautan reset menuju `/auth/callback?next=/auth/reset-password`. Setelah sesi diverifikasi di callback, halaman [src/app/auth/reset-password/page.tsx](src/app/auth/reset-password/page.tsx) memanggil `updatePasswordAction` (`supabase.auth.updateUser({ password })`). User juga dapat mengatur atau mengganti password langsung dari halaman `/profile`.
4. **Magic Link (Opsi Tambahan)**: User tetap bisa memilih opsi *"Masuk dengan Magic Link"* (`login` → `supabase.auth.signInWithOtp`) bila tidak ingin memakai password.
5. Saat callback diklik, [src/app/auth/callback/route.ts](src/app/auth/callback/route.ts) menukar `code` PKCE menjadi session cookie lalu memvalidasi parameter `next` lewat `getSafeRedirectPath()` agar tidak terjadi *open redirect*. Jika gagal, user diarahkan ke `/auth/auth-code-error`.
6. [middleware.ts](src/middleware.ts) me-refresh sesi pada setiap request dan mengarahkan user yang belum login ke `/login`.
7. Di Server Components, `getCurrentUser()` ([src/lib/supabase/server.ts](src/lib/supabase/server.ts)) dibungkus `React.cache()` agar pengecekan user tidak dipanggil berulang kali dalam satu request lifecycle.

### 2. Journaling (Create, Read, Update & Delete)
- **Create + Auto-Analyze (`createEntry`)**: Form di [CreateEntryForm.tsx](src/components/features/CreateEntryForm.tsx) mengirim teks ke `createEntry` ([src/actions/journal-actions.ts](src/actions/journal-actions.ts)), divalidasi dengan `journalSchema` (`.trim()`, `min(10)`, `max(5000)`), lalu otomatis memanggil `generateMoodAnalysis` ([src/lib/ai/mood-analysis.ts](src/lib/ai/mood-analysis.ts)) sebelum menyimpan ke tabel `entries` (jika AI sedang sibuk, jurnal tetap tersimpan dengan tombol analisis manual sebagai fallback).
- **Read (`dashboard/page.tsx`)**: Mengambil maksimal 30 entri terbaru untuk carousel [JournalCarousel.tsx](src/components/features/JournalCarousel.tsx) (yang otomatis menggulir ke pojok kiri saat jurnal baru ditambahkan) dan data 8 hari terakhir untuk grafik mingguan.
- **Update & Delete (`updateEntry`, `deleteEntry`)**: Hanya memodifikasi/menghapus baris jika `and(eq(entries.id, entryId), eq(entries.userId, user.id))` cocok. Saat konten diedit, mood langsung dianalisis ulang secara otomatis.

### 3. Cara Kerja AI #1 — Analisis Mood per Entri (`analyzeEntry`)
```text
[Klik "Analisis Mood" di JournalCard]
   │  hanya mengirim entryId (UUID)
   ▼
[Server Action: analyzeEntry(entryId)]
   ├─ 1. Validasi UUID & cek sesi user (supabase.auth.getUser)
   ├─ 2. Ambil contentRaw langsung dari DB (WHERE id = entryId AND user_id = user.id)
   ├─ 3. Pisahkan instruksi sistem (`systemInstruction`) dari data jurnal user
   ├─ 4. Panggil `runWithModelFallback` (`gemini-3.5-flash-lite` → `gemini-flash-latest`) dengan `responseMimeType: "application/json"`
   ├─ 5. Validasi output dengan Zod + bulatkan mood_score (1-10)
   └─ 6. Update kolom moodScore, moodLabel, aiSummary di DB + revalidatePath
```
**Catatan keamanan**: Konten jurnal **tidak** diterima dari parameter client, melainkan dibaca ulang dari database setelah verifikasi kepemilikan untuk mencegah manipulasi konten atau IDOR.

### 4. Cara Kerja AI #2 — AI Chat Reflection (`sendChatReflection`)
```text
[ChatInterface di /chat]
   │  mengirim riwayat pesan (role: user/model) + flag `includeRecentJournals`
   ▼
[Server Action: sendChatReflection(messages, includeRecentJournals)]
   ├─ 1. Validasi array pesan (maks 30 pesan, tiap pesan maks 2000 karakter) & cek sesi user
   ├─ 2. Jika `includeRecentJournals = true`:
   │     Query 5 jurnal terbaru milik user dari PostgreSQL
   │     (tanggal, moodScore, moodLabel, potongan isi maks 350 karakter/entri)
   ├─ 3. Gabungkan daftar jurnal ke dalam `systemInstruction` sebagai konteks bacaan AI
   ├─ 4. Susun history percakapan (dimulai dari pesan `user` pertama sesuai aturan Gemini SDK)
   └─ 5. Panggil `model.startChat({ history }).sendMessage(pesanTerakhir)` → balas ke UI
```
- **Mengapa konteks ditaruh di `systemInstruction`?** Karena model LLM bersifat *stateless* di setiap request API. Dengan menyuntikkan 5 jurnal terbaru ke `systemInstruction` di server, Gemini langsung memahami latar belakang kondisi emosional pengguna tanpa user harus menyalin-tempel isi jurnalnya secara manual.
- **Privasi & kontrol**: Pengguna bisa mematikan toggle *"Sertakan 5 jurnal terakhir sebagai konteks"* kapan saja bila ingin mengobrol tanpa konteks jurnal. Riwayat chat disimpan di `localStorage` per akun (`mindlog-chat-${userId}`) sehingga tetap aman saat berpindah tab atau refresh, dan bisa dihapus kapan saja lewat tombol **Reset**.

### 5. Cara Kerja AI #3 — Ringkasan Laporan 30 Hari (`generateMoodReportSummary`)
- Dipicu secara **on-demand** saat pengguna menekan tombol *"Buat Ringkasan"* di halaman `/report` ([ReportAiSummary.tsx](src/components/features/ReportAiSummary.tsx)) agar tidak menghabiskan kuota API setiap kali halaman dibuka.
- Server Action mengambil hingga **25 jurnal** dalam 30 hari terakhir (maks 250 karakter/entri), mengirimkannya melalui `runWithModelFallback` (`gemini-4-hydrogen` → `gemini-3.5-flash-lite` → `gemini-flash-latest`) dengan `responseMimeType: "application/json"`, lalu memvalidasi hasil terstruktur: `overview`, `pattern`, dan `recommendation`.

### 6. Grafik Mood & Timezone Lokal
- Server hanya mengirim timestamp ISO + `moodScore` ke client component [MoodChart.tsx](src/components/features/MoodChart.tsx) dan [WeeklyMoodCard.tsx](src/components/features/WeeklyMoodCard.tsx).
- Pengelompokan tanggal harian (`prepareChartData` di [src/lib/helpers/mood.ts](src/lib/helpers/mood.ts)) dijalankan di browser setelah mount agar batas hari mengikuti timezone lokal pengguna (misal WIB/WITA/WIT), bukan timezone server UTC.
- Hari tanpa jurnal diberi nilai `null` dan dihubungkan dengan `connectNulls` pada Recharts agar kurva grafik tidak jatuh ke angka `0`.

---

## 🛠️ Tech Stack

| Layer | Teknologi |
|-------|-----------|
| **Framework** | [Next.js 15](https://nextjs.org/) (App Router + Turbopack) |
| **Language** | TypeScript 5 |
| **Database & Auth** | [Supabase](https://supabase.com/) (PostgreSQL + Password, Username & Magic Link Auth) |
| **ORM** | [Drizzle ORM](https://orm.drizzle.team/) |
| **AI Model** | [Google Gemini](https://ai.google.dev/) (`gemini-4-hydrogen` + `gemini-3.5-flash-lite` fallback) |
| **Styling** | [Tailwind CSS 4](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) |
| **Charts** | [Recharts](https://recharts.org/) |
| **Validation** | [Zod](https://zod.dev/) |
| **Testing** | Node.js Test Runner (`node --import tsx --test`) |
| **Deployment** | [Vercel](https://vercel.com/) |

---

## 📁 Struktur Proyek Terkini

```text
mindlog-ai/
├── src/
│   ├── actions/
│   │   ├── ai-actions.ts          # analyzeEntry, sendChatReflection, generateMoodReportSummary
│   │   ├── auth-actions.ts        # loginWithPassword, registerWithPassword, login, reset/update password, updateProfileAction, signOutAction
│   │   └── journal-actions.ts     # createEntry, updateEntry, deleteEntry
│   ├── app/
│   │   ├── (auth)/login/          # Halaman Masuk (Password/Username), Magic Link, Daftar, Lupa Password
│   │   ├── (dashboard)/
│   │   │   ├── chat/              # Halaman AI Chat Reflection
│   │   │   ├── dashboard/         # Beranda: input jurnal, carousel, grafik mingguan
│   │   │   ├── profile/           # Profil, edit nama & username, ubah password, tema gelap/terang
│   │   │   ├── report/            # Laporan mood 30 hari & ringkasan AI
│   │   │   ├── error.tsx          # Error boundary dashboard
│   │   │   ├── layout.tsx         # Layout TopNav + BottomNav
│   │   │   └── loading.tsx        # Loading skeleton
│   │   ├── auth/
│   │   │   ├── auth-code-error/   # Halaman fallback jika Magic Link gagal/kedaluwarsa
│   │   │   ├── callback/          # PKCE auth callback handler
│   │   │   └── reset-password/    # Halaman atur password baru dari tautan reset
│   │   ├── globals.css            # Tailwind CSS v4 + dark mode tokens + @utility pb-safe
│   │   ├── layout.tsx             # Root layout + PWA metadata & theme bootstrapper
│   │   ├── manifest.ts            # Web App Manifest untuk instalasi PWA
│   │   ├── not-found.tsx          # Halaman 404 kustom
│   │   └── page.tsx               # Redirect root ke /dashboard
│   ├── components/
│   │   ├── features/              # AnalyzeButton, ChatInterface, CreateEntryForm, JournalCard, JournalCarousel,
│   │   │                          # MoodChart, ProfileClient, ReportAiSummary, ResetPasswordForm, WeeklyMoodCard
│   │   ├── shared/                # BottomNav, PwaRegister, TopNav, UserNav
│   │   └── ui/                    # Primitif UI (button, card, dropdown-menu, input, label, textarea)
│   ├── db/
│   │   ├── index.ts               # Drizzle + Postgres singleton connection
│   │   └── schema.ts              # Tabel entries (index user_id, created_at) & profiles
│   ├── lib/
│   │   ├── ai/
│   │   │   ├── gemini.ts          # Konfigurasi model primary/fallback & retry helper (+ unit test)
│   │   │   └── mood-analysis.ts   # Helper generateMoodAnalysis untuk auto-analyze & retry
│   │   ├── helpers/mood.ts        # Helper style, emoji, prepareChartData, computeMoodStats (+ unit test)
│   │   ├── supabase/server.ts     # Supabase SSR client + getCurrentUser (React.cache)
│   │   ├── validations/
│   │   │   ├── auth.ts            # Schema validasi username, password, register, reset (+ unit test)
│   │   │   └── journal.ts         # Schema validasi jurnal & profil (+ unit test)
│   │   └── utils.ts
│   └── types/index.ts             # Shared TypeScript types
├── public/                        # sw.js, icon-192.png, icon-512.png, icon-maskable-512.png, logo.png
├── middleware.ts                  # Route protection & Supabase session refresh
├── drizzle.config.ts              # Konfigurasi Drizzle Kit
├── eslint.config.mjs              # Konfigurasi ESLint
└── package.json
```

---

## 🚀 Cara Menjalankan (Local Development)

1. **Clone & Install Dependencies**

   ```bash
   git clone https://github.com/alifian-zulfaani/mindlog-ai.git
   cd mindlog-ai
   npm install
   ```

2. **Setup Environment Variables (`.env.local`)**

   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   DATABASE_URL=your_postgres_connection_string
   GOOGLE_AI_API_KEY=your_gemini_api_key
   NEXT_PUBLIC_BASE_URL=http://localhost:3000

   # Opsional: override model primary & fallback Gemini
   GEMINI_CHAT_MODEL=gemini-4-hydrogen
   GEMINI_CHAT_FALLBACK_MODEL=gemini-3.5-flash-lite
   GEMINI_ANALYZE_MODEL=gemini-3.5-flash-lite
   ```

3. **Konfigurasi Supabase Auth**
   - Masuk ke **Supabase Dashboard → Authentication → Providers → Email** dan pastikan provider **Email** aktif (Email + Password).
   - Masuk ke **Supabase Dashboard → Authentication → URL Configuration**, lalu tambahkan `http://localhost:3000/**` ke daftar **Redirect URLs** (dan URL production saat deploy).
   - Pastikan **Row Level Security (RLS)** aktif pada tabel `entries` dan `profiles` di Supabase.

4. **Sinkronisasi Schema Database**

   ```bash
   npx drizzle-kit push
   ```

5. **Jalankan Development Server & Verifikasi**

   ```bash
   npm run dev        # Jalankan server lokal di http://localhost:3000
   npx tsc --noEmit   # Cek tipe TypeScript
   npm run lint       # Cek ESLint
   npm test           # Jalankan unit test (Gemini fallback, mood helpers, auth & validasi)
   npm run build      # Build production
   ```

---

## 📄 License

MIT © 2026 [Alifian Zulfaani](https://github.com/alifian-zulfaani)
