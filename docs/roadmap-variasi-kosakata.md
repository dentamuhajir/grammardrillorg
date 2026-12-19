# Roadmap Variasi Kosakata (Verb Pool)

Tanggal: 2026-12-19 · Branch saat dibuat: `feature/sentence-pratice-improve`

## Latar belakang

Pengguna rutin mulai merasa latihan repetitif karena:

- Pool verb hanya **95 verb** (`src/grammar/data/verbs.ts`).
- Tiap verb hanya punya **satu objek tetap** (`cook` → "dinner", `read` → "a book").
- Stative verb hanya **7** (know, like, understand, remember, believe, own, prefer), sehingga drill Continuous vs Simple mudah dihafal polanya.

Prinsip: **tambah secara selektif dan terkurasi, bukan sebanyak mungkin.** Fokus latihan tetap di grammar, bukan tes kamus. Target level A2–B2, kosakata high-frequency.

## Kenapa tidak asal tambah

Satu verb di `verbs.ts` membawa sekitar 10 flag semantik yang harus tepat:
`t` (transitive), `stative`, `odd` (pasif aneh), `punctual`, `noContinuous`, `longTerm`, `adultOnly`, `noWhat`, `stateLike`, `broadActivity`, `on` (jumlah objek).

Selain itu:

- `src/grammar/generator.ts` punya **daftar verb manual per pola** (sekitar baris 511, 530, 649, 805) dan pengecualian khusus (misalnya `verb.base === "cook"` di baris 584). Verb baru tidak otomatis masuk ke daftar itu.
- Panduan cara baca ada di `src/grammar/data/sentenceReadings.json`.

Satu flag yang salah menghasilkan kalimat yang tidak natural, dan ini fatal untuk app belajar.

---

## Fase 1: Tambahan kecil dan aman (+12 verb)

**Tujuan:** menambah variasi di area yang paling bernilai untuk grammar tanpa refactor.

Kandidat:

| Kategori | Verb | Catatan |
|---|---|---|
| Irregular | forget (forgot/forgotten), break (broke/broken), hide (hid/hidden), lend (lent/lent), lose ✓ sudah ada | Bentuk V2/V3 yang sering salah |
| Irregular | feed (fed), forgive (forgave/forgiven), steal (stole/stolen) | Pilih yang pasifnya natural |
| Stative | want, need, hate, mean, belong (to) | Memperkuat drill stative trap |
| Kerja/harian | review, cancel, confirm | Hanya jika objeknya natural lintas tense |

> Catatan: `fall` intransitif dan tanpa objek. Tambahkan hanya kalau pola intransitifnya sudah aman (seperti `sleep`/`run`).

Langkah:

1. Tambah entri di `verbs.ts` dengan flag yang dikurasi.
2. Tambah reading di `sentenceReadings.json` untuk kata yang belum ada.
3. Masukkan ke daftar manual di `generator.ts` jika relevan.
4. Jalankan `npm test` dan `scripts/audit-tense-practice.mjs`, dengan output dibatasi (hanya yang gagal + sampel ±20 kalimat).
5. Review manual sampel kalimat oleh pemilik app.

**Estimasi:** sekitar 10–20 menit pengerjaan dan 15 menit review. Token kira-kira 150–400 ribu.

**Selesai jika:** test lulus, audit bersih, sampel kalimat dinilai natural.

### Hasil Fase 1 (2026-12-19)

Verb yang ditambahkan:

| Verb | Objek | Flag penting |
|---|---|---|
| break / broke / broken | the rules | — |
| hide / hid / hidden | the keys | punctual |
| feed / fed / fed | the cat | punctual |
| forget / forgot / forgotten | the umbrella | punctual, noContinuous, pasif aneh |
| sing / sang / sung | the song | — |
| tell / told / told | the story | punctual |
| fly / flew / flown | a kite | pasif aneh |
| review | the report | adultOnly |
| want *(stative)* | a new phone | — |
| need *(stative)* | help | — |
| hate *(stative)* | the rain | — |
| love *(stative)* | music | — |

Yang tidak jadi dipakai: `lend` dan `steal` (objek tanpa penerima terasa janggal atau isinya kurang cocok untuk app belajar), `fall` (intransitif), `cancel` (bentrok dengan time signal "before the meeting"), `mean` dan `belong to` (butuh struktur klausa/preposisi).

File yang diubah:

- `src/grammar/data/verbs.ts`: 12 entri baru.
- `src/grammar/translation.ts`: terjemahan aktif/pasif dan frasa objek.
- `src/grammar/data/sentenceReadings.json`: 23 cara baca baru.
- `src/grammar/generator.ts`: masuk ke daftar kenaturalan `SINGULAR_EVENT_VERBS`, `OUTDOOR_OR_HOME_VERBS`, `SHORT_CHORE_VERBS`, `GROUP_ACTIVITY_VERBS`.
- `tests/sentence.test.ts`: salinan daftar group verb disinkronkan. Bug lama juga diperbaiki: tanda tanya di akhir kalimat membuat cek Present Simple pada pertanyaan "Who" gagal.

Verifikasi: 295/295 test lulus (diulang 3×), audit kenaturalan bersih di 4 seed (sampai 50.000 soal per seed), 4.302 soal ber-verb-baru semuanya punya terjemahan dan cara baca.

---

## Fase 2: Objek alternatif per verb (variasi terbesar)

**Tujuan:** mengurangi rasa repetitif secara signifikan tanpa menambah banyak verb baru.

Contoh:

- `cook` → dinner / rice / pasta / breakfast
- `read` → a book / the newspaper / the report
- `clean` → the room / the kitchen / the windows

Perubahan:

1. Ubah tipe `Verb`: **pertahankan `object` sebagai default + tambah `altObjects[]`**. Jangan ganti total menjadi `objects[]`, karena `explorer.ts` (baris 95, 134, 144, 177) dan modul lain membaca `verb.object` langsung.
2. Flag yang bergantung objek (`objectNumber`, `oddPassive`, `noWhat`, `adultOnly`) harus bisa **per objek**, bukan per verb. Contoh: "the windows" itu plural, "the room" singular.
3. Update semua generator yang membaca `.object`.
4. Audit ulang seluruh tense practice.

**Estimasi:** sekitar 1–2 jam pengerjaan dan review lebih lama. Token kira-kira 1–3 juta.

**Risiko:** sedang sampai tinggi (refactor lintas modul). Kerjakan di branch terpisah.

### Hasil Fase 2 (2026-12-19)

Pendekatan akhirnya lebih ringan dari rencana:

- `Verb` mendapat field opsional `altObjects` (`src/grammar/types.ts`). `object` tetap menjadi default, jadi Explorer, Grammar Topics, Gabungan Pola dan modul lain **tidak berubah**.
- Rotasi objek hanya terjadi di Sentence Practice: `withObjectVariant()` di `generator.ts`, dipanggil di `buildVerbal`, `buildPassive` dan `generateStativeTrap`.
- Flag tidak dibuat per objek. Objek alternatif **mewarisi semua flag verb**, kecuali jumlah (`pl(...)` untuk plural). Karena itu objek alternatif dipilih hanya yang cocok dengan semua flag verb-nya.
- Di `verbs.ts` ditulis sebagai `alt: ["the kitchen", pl("the windows")]`.

Isi: 45 verb mendapat 64 objek alternatif, misalnya cook → lunch, clean → the kitchen / the windows, play → tennis / chess / the guitar, teach → science / history, dan stative seperti like → chocolate, need → more time.

Kurasi dari review sampel:

- `cook` → rice/pasta dibatalkan (*"rice has been cooked all day"*), diganti `lunch`. Ada aturan baru: lunch tidak dipasangkan dengan jam p.m.
- `organize` tidak diberi alternatif karena terjemahannya "merapikan" hanya cocok untuk berkas.
- Verb dengan objek orang (call, help, invite, meet) dan verb dengan aturan objek khusus (produce, do) tidak diberi alternatif.

File: `types.ts`, `data/verbs.ts`, `generator.ts`, `translation.ts` (frasa objek dan bentuk definite untuk pasif), `sentenceReadings.json` (18 kata), `tests/sentence.test.ts` (sampel cakupan subjek 35 → 50 per kombinasi, karena "the dog" hanya punya 6 verb hewan sementara daftar verb membesar).

Verifikasi: 295/295 test (3×), audit bersih di 4 seed × 50.000 soal, dan 10.297 soal berobjek alternatif (dari 60.000) semuanya punya terjemahan, cara baca, dan diterima checker.

Dampak (rata-rata 20 sesi, filter default):

| Metrik | Sebelum Fase 1 | Setelah Fase 2 |
|---|---|---|
| Pasangan verb+objek unik per 100 soal | 48 | 56 |
| Pasangan verb+objek unik per 500 soal | 92 | 140 (+52%) |

---

## Fase 3: Ekspansi pool terkurasi (+20–30 verb, opsional)

Hanya dikerjakan jika setelah Fase 1–2 masih terasa repetitif.

- Kosakata kerja/kuliah modern: reschedule, submit, upload, book (a room), check, update, print, rent.
- Tambahan stative: seem, contain, deserve, depend on (cek bentrokan dengan modul dependent preposition).
- Dikerjakan bertahap per batch 10 verb, masing-masing dengan audit.

**Estimasi:** sekitar 30–60 menit per batch. Token kira-kira 0,5–1 juta total.

---

## Cakupan (scope)

Perubahan **hanya** menyasar fitur berbasis generator kalimat:

| Fitur | Modul | Dampak |
|---|---|---|
| Sentence Practice (tense) | `src/grammar/generator.ts` | Utama |
| Grammar Topics | `*Sentences.ts` yang mengambil verb acak dari pool | Ikut, tetap diaudit |
| Tenses Explorer / Sentence Material | `src/grammar/explorer.ts` | Fase 1: tidak ada (7 verb tetap via `EXPLORER_VERBS`). Fase 2: aman jika `object` dipertahankan |

**Di luar cakupan (jangan disentuh):**

- Story dan QA: fiturnya di-hide di app, jadi diabaikan.
- Gabungan Pola (`combinedPatterns.ts`): punya daftar aktivitas dan objek sendiri (16 pasang), hanya mengambil bentuk V2/-ing/-s lewat `gerundVerb()`. Verb baru tidak muncul di sana. Fase 2 juga tidak berdampak selama `gerundVerb()` tetap mengembalikan bentuk verb yang sama.
- Modul topik yang memilih verb lewat daftar nama (`VERBS.find(v => v.base === …)`) tidak terpengaruh, kecuali sengaja ditambahkan ke daftarnya.
- Terjemahan Indonesia, Playbooks, Articles, Reading Lab.

## Cara memantau biaya

Jalankan `/usage` di Claude Code sebelum dan sesudah tiap fase untuk melihat persentase kuota mingguan yang terpakai.

## Status

| Fase | Status |
|---|---|
| Fase 1: +12 verb | ✅ Selesai 2026-12-19 (pool 95 → 107) |
| Fase 2: Objek alternatif | ✅ Selesai 2026-12-19 (45 verb, 64 objek alternatif) |
| Fase 3: Ekspansi pool | 💤 Opsional |
