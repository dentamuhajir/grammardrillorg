# Roadmap Optimasi SEO — Grammar Drill (`grammardrill.org`)

> Disusun berdasarkan data awal Google Search Console (`5–17 Desember 2026`) di `docs/gsc/`.

---

## 1. Ringkasan Baseline GSC (`5–17 Des 2026`)

Fondasi teknis SEO aplikasi (prerender statis EN & ID, `sitemap.xml` bilingual dengan `hreflang`, JSON-LD, `robots.txt`, dan `noindex` untuk `*.vercel.app`) sudah berjalan baik.

- **Indexing:** `186` halaman terindeks, `26` belum terindeks (`13` *Discovered - currently not indexed*, `8` *Alternate page with proper canonical*, `3` *Page with redirect*, `2` *Crawled - currently not indexed*). **0 error kritis.**
- **Pertumbuhan impresi harian:** naik dari `0 → 7 → 19 → 45 → 55 → 85 → 78` impresi/hari.
- **Total awal:** `46` klik, `~472` impresi, menjangkau **71 negara** (Indonesia `199` imp / `46` klik, US `58` imp, India `26` imp, UK `20` imp).
- **Peluang terbesar saat ini:**
  - Pilar **Tenses** sudah masuk halaman 1–2 untuk query non-branded, tetapi CTR masih 0% (`/id/tenses` 57 imp pos `13.75`; `/id/tenses/present-continuous` 40 imp pos `10.1`; `/tenses/past-continuous` 35 imp pos `16.1`; query `grammatical tense` 43 imp pos `5.72`).
  - Beberapa halaman **Playbooks** sudah langsung masuk posisi `6–11` (`airport-hotel`, `services-repairs`, `apologies-mistakes`, `shared-living`, `complaints-refunds`).
  - Masih ada sisa impresi dari URL lama `/sentences/<topic>/build/<topic>` dan parameter `?view=guide`.

---

## 2. Keputusan Tools Tracking

| Tool | Status | Alasan |
| :--- | :--- | :--- |
| **Google Search Console (GSC)** | **Wajib** | Sumber data utama untuk indexing, query, CTR, posisi, dan Core Web Vitals. |
| **Bing Webmaster Tools** | **Disarankan** | Gratis, bisa *Import from GSC* dalam 1 menit; membantu visibilitas di Bing, DuckDuckGo, dan pencarian AI. |
| **Analytics ringan (GA4 / Vercel Analytics)** | **Opsional (Disarankan)** | Memantau perilaku user dari Google (engagement & durasi latihan) tanpa memberatkan halaman. |
| **Google Tag Manager (GTM)** | **Belum perlu** | Tidak memengaruhi ranking SEO dan hanya menambah beban JS jika belum memakai banyak tag marketing (Meta Pixel, Google Ads, dll.). |

---

## 3. Roadmap Teknis (Code) — 3 Fase

### Fase 1: Quick Wins CTR & Kebersihan URL *(Selesai — 19 Des 2026)*
Fokus memanfaatkan impresi yang sudah masuk di GSC dan merapikan sisa URL lama.

- [x] **Optimasi Title & Meta Description `Tenses` (EN & ID)** di `src/routing.ts`:
  - Perkuat daya tarik klik dibanding kompetitor besar (cantumkan kata kunci intent seperti *Formula/Rumus, Time Signals, Examples & Free Practice*).
- [x] **Optimasi Title & Meta Description `Playbooks` (EN & ID)** di `src/routing.ts`:
  - Tambahkan konteks kata kunci pencarian (*English Phrases / Conversation Practice*) pada judul halaman detail playbook.
- [x] **Audit & bersihkan URL lama + parameter query**:
  - Pola duplikat `/sentences/<topic>/build/<topic>` di `src/practiceRoutes.ts` dirapikan menjadi `/sentences/<topic>/build` (hanya subtopic berbeda seperti `frequency-adverbs` & `time-prepositions` yang memakai segmen ke-4), dan alias lama otomatis di-redirect lewat `scripts/legacy-route-aliases.ts`.
  - Parameter `?view=guide` sudah terverifikasi hanya digunakan untuk deep-link UX internal dan canonical-nya selalu menunjuk ke URL bersih tanpa query string.
- [x] **Kompres aset Open Graph**:
  - Membuat `public/og-image.jpg` (`~90 KB`, progressive JPEG) sebagai OG image utama (turun 92% dari `1,17 MB`) dan mengompres `public/og-image.png` (`~468 KB`) sebagai fallback cache lama.
- [x] **Pasang analytics ringan**:
  - Terpasang GA4 langsung (`G-NZBQWJWCSN`, tanpa GTM) di `index.html` khusus domain produksi (`grammardrill.org` / `www.grammardrill.org`) + pembaruan kebijakan privasi di `src/privacyContent.ts`.

### Fase 2: Penguatan Konten Prerender & Core Web Vitals *(Minggu 1–2)*
Fokus mendorong halaman di posisi `10–25` naik ke **Top 5**.

- [ ] **Perkaya HTML prerender halaman detail 12 Tenses** di `scripts/prerender-routes.mjs`:
  - Tambahkan tabel rumus cepat (`+ / - / ?`), bagian *Common Mistakes*, dan FAQ singkat per tense.
  - Evaluasi penambahan `FAQPage` JSON-LD bila konten FAQ sudah tampil konsisten.
- [ ] **Perkuat Internal Linking antar-pilar**:
  - Tambah link kontekstual dari halaman berimpresi tinggi (`/`, `/id/tenses`, `/playbooks`) ke halaman detail terkait (mis. *Present Continuous* ↔ *Present Simple* ↔ topik latihan terkait).
- [ ] **Audit Core Web Vitals (Mobile)**:
  - Uji dengan PageSpeed Insights / Lighthouse; pastikan script AdSense dan Google Fonts di `index.html` tidak memicu *Cumulative Layout Shift (CLS)* atau memperlambat *LCP*.

### Fase 3: Ekspansi Konten Berbasis Data GSC *(Bulan ke-2 dst.)*
Dikerjakan setelah evaluasi export GSC 30 hari pasca Fase 1–2.

- [ ] **Identifikasi query baru & halaman perbandingan**:
  - Buat halaman/materi perbandingan yang sering dicari (mis. *Present Simple vs Present Continuous*, *Past Simple vs Present Perfect*) sesuai tren query di GSC.
- [ ] **Iterasi halaman posisi 6–15**:
  - Perkuat konten, contoh kalimat, dan internal link pada halaman yang sudah dekat ke halaman 1.

---

## 4. Roadmap Non-Teknis (Di Luar Code)

Untuk domain baru (`< 1 bulan`), sinyal otoritas dan distribusi di luar website adalah faktor terbesar untuk menaikkan ranking global (US/UK/India/Global).

### Minggu 1–2: Otoritas Awal & Indeksasi Lintas Search Engine
- [ ] **Submit ke Bing Webmaster Tools** via fitur *Import from Google Search Console*.
- [ ] **Pasang link `https://www.grammardrill.org` di seluruh profil resmi**:
  - GitHub profile & README proyek
  - LinkedIn (*Featured* / *Projects*)
  - X / Twitter bio
  - YouTube channel & deskripsi video
  - *(Sekaligus memperkuat entity `Person` + `sameAs` pada JSON-LD situs.)*
- [ ] **Soft Launch / Show & Tell (bukan spam link)**:
  - Bagikan Grammar Drill sebagai tool belajar gratis di komunitas yang relevan:
    - Global: `r/EnglishLearning`, `r/languagelearning`, `r/SideProject`, Product Hunt, Hacker News (*Show HN*).
    - Indonesia: LinkedIn, X/Threads, komunitas belajar bahasa Inggris lokal.

### Minggu 3–4: Konten Pendukung & *Deep Linking*
- [ ] Buat **2–4 konten pendek edukatif** (LinkedIn, X, Medium/Dev.to, atau YouTube Shorts) yang membahas 1 masalah grammar spesifik (mis. *"Kenapa sering ketukar Present Perfect vs Past Simple?"*).
- [ ] Arahkan link langsung ke **halaman detail terkait** (mis. `/id/tenses/present-perfect` atau `/playbooks/job-interview`), bukan hanya ke homepage, untuk membangun *deep links* dan pencarian bermerek (*branded search*).

### Bulan ke-2 dst.: Ritme Evaluasi Bulanan
- [ ] Export ulang data GSC setiap **3–4 minggu** (hindari mengubah `title`/URL terlalu sering agar Google punya cukup waktu menguji ulang ranking).
- [ ] Pantau 3 metrik utama:
  1. Jumlah halaman terindeks vs *Not indexed*.
  2. Tren impresi **non-branded** (di luar `grammar drill` & `denta muhajir`).
  3. CTR halaman yang berada di posisi `1–10`.
