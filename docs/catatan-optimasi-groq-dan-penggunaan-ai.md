# Catatan Optimasi Groq, Penggunaan AI per Sesi & Pembuka Playbook Roleplay

> Catatan hasil audit penggunaan AI di Grammar Drill (13 Desember 2026) sebagai acuan sebelum melakukan perubahan backend/frontend.

---

## 1. Kondisi Saat Ini

- Seluruh panggilan Groq melalui `server/groq.js` masih memakai setelan seragam:
  - `model`: `"openai/gpt-oss-20b"`
  - `reasoning_effort`: `"low"`
  - `timeoutMs` default: `8_000` ms (hanya di-override di `api/article.js` 25 detik dan `api/story.js` mode `personal` 30 detik).
- `api/article.js` (Reading Lab) adalah satu-satunya endpoint AI yang **belum memiliki fallback Gemini** (hanya Groq).
- Di `src/ui/PlaybookRoleplay.tsx`, pesan pembuka (Giliran #1) masih diambil secara statis dari item `response` pertama di `playbook.quiz` (`playbook.quiz.find(item => item.kind === "response")`), sehingga selalu sama setiap kali memulai sesi baru pada playbook yang sama.

---

## 2. Pemetaan Penggunaan AI Terbanyak dalam Satu Sesi

Diurutkan dari potensi konsumsi request & token terbesar dalam satu sesi pengguna:

| # | Fitur & Endpoint | Request per Sesi | Pagar / Batas | Beban Token & Fallback |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **Reading Lab — Bedah Teks Sendiri** (`src/ui/ArticleReader.tsx` → `api/article.js`) | **1 request per klik kalimat** (bisa **8–20+ request** untuk 1 artikel tempelan) | **Tanpa cooldown 60 detik.** Di-cache per kalimat di `readerCache.ts`; ada 1x auto-retry jika span gagal cocok. | **Tinggi per request** (paragraf hingga 6.000 karakter + schema enum `topicIds`/`tenseIds`, `maxOutputTokens: 1600`). **Belum ada fallback Gemini.** |
| **2** | **AI Chat / Q&A Dialogue** (`src/ui/QADialoguePractice.tsx` → `api/roleplay.js` mode `conversation`) | **Tak terbatas** (target sesi `sessionGoalTurns = 5`, bisa 5–15+ giliran) | **Tanpa cooldown 60 detik** & tanpa batas giliran maksimal. | **Sedang** (`history.slice(-3)`, `maxOutputTokens: 1024`). Fallback Gemini ada. |
| **3** | **Playbook Conversation** (`src/ui/PlaybookRoleplay.tsx` → `server/playbookRoleplay.js`) | **Saat ini: 3 request/sesi** *(dengan AI opening Cara 1: **4 request/sesi**)* | **Cooldown 60 detik** antar sesi (shared di `aiCooldown.ts`); dibatasi maks 3 giliran. | **Ringan–Sedang** (`maxOutputTokens: 700`, history maks 2 giliran). Fallback Gemini ada. |
| **4** | **Story Challenge — Free Writing (`personal`)** (`api/story.js`) | **1 request per submit** (bisa revisi & kirim ulang) | Tanpa cooldown 60 detik. | **Sangat besar per 1 request** jika tulisan panjang (hingga 8.000 karakter, `maxOutputTokens` dinamis hingga `16384`). Fallback Gemini ada. |
| **5** | **Sentence Practice / Topics — Apply Practice** (`src/ui/ApplyPractice.tsx` → `server/applyPractice.js`) | **2 request/sesi** (`1 start` + `1 review`) | **Cooldown 60 detik** antar sesi (shared). | **Ringan** (`start`: 450–500 token; `review`: 900 token). Fallback Gemini ada. |
| **6** | **Generate Playbook** (`src/ui/CustomScenarioDialog.tsx` → `server/customPlaybook.js`) | **1 request/sesi** (hasil tersimpan lokal, maks 5 skenario) | **Cooldown 60 detik** antar generate (shared). | **Besar per 1 request** (`maxOutputTokens: 1400`, timeout saat ini masih default 8 detik). Fallback Gemini ada. |

### Implikasi Kuota Groq
- Rate limit Groq Free Tier (sekitar 30 RPM, 1.000 RPD, **8.000 TPM**, 200.000 TPD) dihitung **per model**.
- Memisahkan fitur berat ke **`openai/gpt-oss-120b`** dan fitur interaktif/cepat ke **`openai/gpt-oss-20b`** sekaligus **memisahkan jalur kuota** sehingga percakapan multi-turn tidak menghabiskan jatah model analitis.
- Token reasoning ikut memakan `max_completion_tokens`: setiap kenaikan `reasoning_effort` (`low` → `medium`) **wajib** diikuti kenaikan `maxOutputTokens` dan `timeoutMs` agar output JSON tidak terpotong (`finish_reason: "length"`).

---

## 3. Rencana Konfigurasi Groq Selektif per Fitur

Tambahkan dukungan per-exercise `groqModel` dan `reasoningEffort` di `server/groq.js` (default tetap `openai/gpt-oss-20b` dan `"low"`):

| Fitur | Model Groq | `reasoning_effort` | `maxOutputTokens` | `timeoutMs` | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Reading Lab** (`api/article.js`) | `openai/gpt-oss-120b` | `"medium"` *(opsi hemat TPM: `"low"`)* | `2800` | `25_000` | **Prioritas #1** (tugas linguistik paling kompleks). **Tambahkan fallback Gemini** agar tidak gagal total saat Groq kena 429/TPM karena Reading Lab (#1 terbanyak request per sesi) tidak punya cooldown. |
| **Generate Playbook** (`server/customPlaybook.js`) | `openai/gpt-oss-120b` | `"medium"` | `3200` | `20_000` | **Prioritas #1** (jarang dipanggil, disimpan lokal). Perbaiki timeout yang sebelumnya masih terkena default 8 detik. |
| **Apply Practice — `review`** (`server/applyPractice.js`) | `openai/gpt-oss-120b` | `"low"` | `1400` | `12_000` | Disarankan agar penilaian jawaban alternatif & validasi kutipan `evidence` lebih konsisten dengan latensi tetap ~1–1,5 detik. |
| **Story — `personal`** (`api/story.js`) | `openai/gpt-oss-120b` | `"low"` | *(tetap dinamis)* | `30_000` | Opsional untuk bedah paragraf panjang sekaligus; mode story singkat tetap di `20b + low`. |
| **Apply Practice — `start`** (`server/applyPractice.js`) | `openai/gpt-oss-20b` | `"low"` | `450`–`500` | `8_000` | Biarkan instan. |
| **AI Conversation & Playbook Roleplay** (`api/roleplay.js`, `server/playbookRoleplay.js`, `server/asking.js`) | `openai/gpt-oss-20b` | `"low"` | `1000`–`1024` | `8_000`–`10_000` | Biarkan cepat (<1 detik) & hemat kuota karena dipanggil berulang dalam 1 sesi. |

---

## 4. Rencana Pembuka AI untuk Playbook Conversation (Cara 1)

Agar pesan pertama (Giliran #1) di panel **Latihan percakapan** Playbooks tidak selalu sama:
- Tambah dukungan `action: "start"` pada `server/playbookRoleplay.js`:
  - Tetap memakai **`openai/gpt-oss-20b` + `"low"`** (`maxOutputTokens: 450`, `timeoutMs: 8_000`) supaya sangat cepat.
  - Menerima `scenario` (`title`, `summary`, `patterns`) dan `previousQuestion` opsional agar saat user klik **Percakapan baru**, AI mengambil sudut/pola berbeda.
  - Mengembalikan `{ question, pattern }` (1–2 kalimat in-character bahasa Inggris + label pola target).
- Di `src/ui/PlaybookRoleplay.tsx`:
  - Saat klik **Mulai percakapan** / **Percakapan baru**, tampilkan indikator loading singkat di bubble `AI · #1` sambil fetch `action: "start"`.
  - **Fallback aman:** jika jaringan/AI bermasalah (selain `unconfigured`), otomatis pakai pembuka lokal `buildOpeningTurn(playbook)` agar sesi tetap berjalan tanpa memblokir pengguna.
  - Total panggilan per sesi Playbook Roleplay menjadi **4 request** (`1 start + 3 reply`) dengan **cooldown 60 detik** antar sesi tetap terjaga.

---

## 5. Ide Lanjutan Opsional (Belum Dikerjakan)

- Memperkaya schema `server/customPlaybook.js` & `src/grammar/customPlaybooks.ts` agar hasil *Generate Playbook* mendekati kualitas playbook bawaan (tambah `supporting`, highlight warna `exampleSegments`, dan tautan materi `links`).
- Menambahkan proteksi ringan atau indikator batas di Reading Lab jika pengguna menganalisis banyak kalimat sekaligus pada Free Tier Groq.
