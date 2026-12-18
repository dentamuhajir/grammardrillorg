# Rencana Perbaikan Latihan Tense (Sentence Practice)

Catatan ini berasal dari audit generator latihan tense (`src/grammar/generator.ts` dan `src/grammar/engine.ts`) pada 2026-12-19. Audit memakai sekitar 4.000 contoh kalimat (12 tense × verbal/nominal/passive × 4 bentuk), ditambah statistik dari 20.000 soal dengan filter default.

**Kesimpulan audit:** tidak ditemukan kalimat yang salah grammar. Agreement, posisi kata bantu, posisi adverb, dan aturan "being" sudah benar. Masalahnya ada di **kewajaran (naturalness)**: banyak soal benar secara aturan, tetapi tidak dipakai penutur asli. Masalah terbesar ada di passive dan WH question.

---

## Yang dipertahankan

- Mesin konjugasi (`render`, `verbalClusters`, `nominalClusters`, `passiveClusters`).
- Filter pengaman yang sudah ada: `NO_WHEN_TENSES`, `PERSON_OBJECTS`, `BEING_TENSES`, `SPECIALIST_EXCLUDED_SUBJECTS`, rare passive disembunyikan secara default.
- Normalisasi jawaban (kontraksi, keterangan waktu di depan kalimat).

---

## Fase 1: Passive voice (prioritas tertinggi)

Porsi passive sekitar 29% dari semua soal default.

> **Status: selesai (2026-12-19)**, kecuali 1.5.
> - Hasil dari 20.000 soal default: pelaku kata ganti turun dari 1.604 menjadi 0, subjek a/an turun dari 926 menjadi 0, dan passive WH dengan "by" turun dari 100% menjadi 0%.
> - Tambahan di luar rencana: aksi fisik sepele (catch, throw, kick, push, pull, cut) dikeluarkan dari passive WH.
> - Passive WH untuk Future Continuous, Future Perfect, dan Future Perfect Continuous tidak lagi dilatih.
> - Catatan: Why sekarang mendominasi passive WH (~72%), karena Perfect dan Continuous hanya memakai Why. Bisa ditinjau ulang di Fase 2.

### 1.1 WH question passive tanpa pelaku
- **Masalah:** semua passive WH memakai "by + pelaku".
  - *Why is the ball caught by James?*
  - *Where was a picture drawn by her yesterday?*
  - *Where has the window been closed by Olivia and Daniel this week?*
- **Perbaikan:**
  - Passive WH tidak memakai "by …": *When was the bridge built? Where were the packages delivered?*
  - "Where" hanya dipakai untuk Simple (present/past/future) dan objek yang lokasinya masuk akal. Tidak dipakai untuk Perfect.
  - "Why" dibatasi untuk kombinasi yang masuk akal.
  - Prompt aktif tetap ditampilkan, ditambah instruksi "tanpa pelaku".
- **File:** `buildPassive`, `whForPassive` (`generator.ts`), label prompt di `SentencePractice.tsx`.

### 1.2 Pelaku berupa kata ganti
- **Masalah:** 28% soal passive memakai pelaku kata ganti.
  - *The ball is thrown by me.*
  - *Is the team led by me?*
  - *Are the children being helped by me today?*
- **Perbaikan:**
  - Kalau subjek kalimat aktif berupa kata ganti (I/you/we/they/he/she), jawaban passive **tanpa pelaku**.
  - Pelaku hanya disebut kalau berupa kata benda informatif (*by the engineer*, *by Emma*).

### 1.3 Jawaban tanpa pelaku diterima
- **Masalah:** saat ini pemeriksa jawaban menolak jawaban tanpa "by …".
- **Perbaikan:**
  - Di `sentenceVariants` (`check/variants.ts`), terima versi tanpa frasa "by …" untuk soal passive positif/negatif/yes-no. Ini opsional per soal, misalnya lewat field baru `agentOptional`.
  - Jawaban kanonik tetap menampilkan versi yang dianjurkan.

### 1.4 Subjek passive dengan a/an
- **Masalah:** sekitar 16% soal passive punya subjek berawalan a/an.
  - *A book is read by my brother.*
  - *Is a cake often made by the children?*
  - *A computer is used by you.*
- **Perbaikan:** saat membuat passive, objek a/an diubah menjadi "the" (*the letter*, *the cake*). Kalau tidak cocok, verb tersebut tidak dipakai untuk passive (tandai `oddPassive`).

### 1.5 Pertanyaan tentang pelaku (fitur baru, opsional)
- *Who was the bridge built by?* / *By whom was the bridge built?* (formal)

---

## Fase 2: WH question (verbal & nominal)

> **Status: selesai (2026-12-19)**, kecuali 2.4 (opsional).
> - 15 verb diberi flag `noWhatObject`: keep, take, speak, protect, raise, save, spend, leave, pay, ride, start, lead, follow, have, do.
> - Subject question "Who" sudah aktif, sekitar 18% dari WH verbal. Explorer tetap memakai pertanyaan dengan inversi; "Who" diubah ke WH biasa di sana.
> - Tambahan di luar rencana: Where tidak dipakai di Future Perfect dan Future Perfect Continuous (*Where will she have been by Friday?*).
> - Catatan: Why masih ~61% dari WH nominal. Penyebabnya, bentuk *being* (Present/Past Continuous) memang selalu memakai Why, dan sifat perilaku hanya wajar ditanya dengan Why. Why untuk profesi sudah dibatasi ke Simple dengan bobot kecil.

### 2.1 Daftar putih objek untuk "What"
- **Masalah:** "What" menggantikan objek yang berupa satu frasa tetap.
  - *What does James keep?* (keep a diary)
  - *What were the children taking?* (take the bus)
  - *What has the teacher been speaking?* (speak English)
  - *What had my brother protected?* (protect the environment)
- **Perbaikan:**
  - Tambahkan flag di `verbs.ts`, misalnya `noWhatObject: true`, untuk objek yang menyatu dengan kata kerjanya: keep a diary, take the bus, speak English, protect the environment, raise money, spend the money, play football, wear a jacket, train for the race, dan sejenisnya.
  - `whForVerbal` melewati "What" untuk verb tersebut.

### 2.2 WH nominal kurang bervariasi dan sering janggal
- **Masalah:**
  - "Why" muncul di 61% soal WH nominal: *Why are my parents designers?*, *Why has James been a designer?*
  - *How are we?* dan *How have we been?* janggal untuk subjek we.
  - "How long" dipakai dengan sifat perilaku: *How long has Daniel been careful?*, *How long had you been rude before noon?*
- **Perbaikan:**
  - "Why" dengan pelengkap profesi (noun) hanya untuk Simple dan dengan bobot kecil.
  - "How" hanya untuk subjek orang ketiga atau "you".
  - "How long" hanya dengan profesi, tempat, atau keadaan yang durasinya wajar (busy, sick, at home), **bukan** sifat perilaku (rude, careful, polite).
  - Seimbangkan bobot pilihan WH (weighted pick), jangan uniform.

### 2.3 Subject question tanpa do/does/did (fitur baru, penting)
- *Who cooked dinner? Who is helping the children? What happened? What makes a noise?*
- Ini kesalahan klasik pelajar Indonesia (*Who did cook…?*).
- Ide implementasi: `whWord` baru, "Who (subjek)". Subjek diganti "Who" dan struktur positif dipakai tanpa inversi.

### 2.4 WH lain (opsional)
- How often (present simple + frequency), Which, How many.

---

## Fase 3: Yes/No question & pemilihan subjek

> **Status: selesai (2026-12-19).**
> - someone/somebody tidak lagi muncul di kalimat tanya maupun kalimat negatif. Kalimat tanya memakai anyone/anybody.
> - "I" tidak lagi muncul di pertanyaan verbal maupun WH. Yang tersisa hanya *Am I ready?* dan *Am I/Was I being rude/selfish/noisy/impatient?*
> - "we" di pertanyaan verbal hanya untuk aktivitas bersama (27 verb). Di pertanyaan nominal hanya *ready* atau *being* dengan sifat negatif.
> - Subjek indefinite + adjective: someone/somebody dilarang, sisanya hanya di Simple tense dan tanpa usually/often/always.
> - Hasil dari 20.000 soal default: pertanyaan dengan subjek I turun dari ±428 (I/we) menjadi 6 (I) + 54 (we), dan semuanya berpola wajar.

### 3.1 someone/somebody di kalimat tanya
- **Masalah:** *Does somebody always test the software?*
- **Perbaikan:** di `subjectFitsForm`, someone/somebody tidak dipakai untuk yesNoQuestion dan whQuestion. Pakai anyone/anybody.

### 3.2 Bertanya tentang diri sendiri (I/we)
- **Masalah:** sekitar 2% soal.
  - *Have I opened the door yet?*
  - *Are we sick?*
  - *Why am I calm?*
  - *Why will I move the furniture?*
- **Perbaikan:**
  - Subjek "I" tidak dipakai di yes/no dan WH, kecuali pola yang wajar (*Am I late? Am I being selfish?*).
  - Subjek "we" dibatasi ke verb aktivitas bersama.

### 3.3 Indefinite + keadaan
- **Masalah:** *Is anybody usually confident?*, *Has anyone been selfish for three days?*, *Nobody has been confident.*
- **Perbaikan:** subjek indefinite tidak dipakai untuk nominal dengan adjective di perfect atau dengan frequency adverb.

---

## Fase 4: Kalimat yang maknanya kosong

> **Status: selesai (2026-12-19).**
> - Subjek benda: dari 20% menjadi ~3% soal verbal, hanya di 5 tense (Present/Past Simple, Present/Past Continuous, Present Perfect Continuous). WH: How untuk work well/run smoothly, Why untuk make a noise/produce heat, What untuk show the results. Variasi frasa belum ditambah.
> - buy, build, paint, move, find dikeluarkan dari Present Simple (aktif & passive). Verb punctual/one-off di Present Simple wajib memakai sinyal kebiasaan.
> - Future Perfect wajib memakai "by …", dan "When" dihapus untuk Future Perfect.
> - Nominal Present/Past Perfect wajib memakai keterangan waktu. Untuk profesi wajib for/since.
> - "have two phones" hanya di Present/Past Simple. Bentuk WH-nya hanya "Who has two phones?"
> - "before she arrived/moved" tidak dipakai dengan subjek orang ketiga tunggal.
> - Pemindaian 20.000 soal default: semua pola target = 0.

### 4.1 Subjek benda terlalu sering
- **Masalah:** 20% soal verbal memakai subjek benda, dengan hanya 5 frasa (works well, runs smoothly, makes a noise, produces heat, shows the results).
  - *When does the phone produce heat?*
  - *Why has the computer worked well?*
  - *It has run smoothly.*
- **Perbaikan:**
  - Turunkan peluangnya dari 0.2 ke sekitar 0.05.
  - Batasi ke Present/Past Continuous, Present Perfect Continuous, dan Simple dengan frequency adverb.
  - WH hanya "Why". Tambah variasi frasa.

### 4.2 Present simple untuk kejadian sekali
- **Masalah:** *Emma finds the keys.* *The workers in the office buy a car.* *Does Emma pull the rope?*
- **Perbaikan:**
  - Verb `punctual` / `NO_DAILY_ROUTINE_VERBS` di present simple **wajib** memakai sinyal frekuensi yang cocok.
  - Kalau tidak ada sinyal yang cocok, verb tersebut tidak dipakai untuk present simple.

### 4.3 Perfect / Future Perfect tanpa batas waktu
- **Masalah:** *Emma and James have been teachers.* *Olivia will have been a teacher.* *They will have been designers.* *What will they have produced?*
- **Perbaikan:**
  - Future Perfect (verbal & nominal) **wajib** memakai sinyal "by …".
  - Nominal perfect dengan profesi wajib memakai durasi (for/since).
  - Pertimbangkan menghapus "When" untuk Future Perfect (*When will Olivia have done the homework?*). "By when" lebih wajar.

### 4.4 Verb kepemilikan "have two phones"
- **Masalah:** *What have the students had?* *What will you have?* *Why will James have two phones?*
- **Perbaikan:** batasi ke Present/Past Simple, tanpa WH "What/Why".

### 4.5 Kata ganti di keterangan waktu tidak cocok dengan subjek
- **Masalah:** *How long had my brother been a chef before she moved?*
- **Perbaikan:** ganti menjadi sinyal netral (*before the company closed*, *before 2020*), atau kecualikan semua subjek orang tunggal.

---

## Fase 5: Pengujian

> **Status: selesai (2026-12-19).**
> - Tes naturalness per fase ada di `tests/sentence.test.ts`, yaitu tes yang berawalan "Fase 1" sampai "Fase 4", ditambah tes passive dan subject question.
> - Audit bisa diulang: `npm run tense:audit` memeriksa 20.000 soal default dengan seed tetap. Ada 13 aturan, dan skrip keluar dengan kode 1 jika ada pelanggaran. Opsi: `--count`, `--seed`, `--samples <file>` (contoh per tense × mode × bentuk).
> - Logika audit ada di `scripts/tense-practice-audit.ts`. Aturan baru cukup ditambahkan ke `RULES`.
> - Saat dijalankan pada kode `master` lama (dd2fb56), audit menemukan 11 pelanggaran, misalnya 1.587 pelaku kata ganti di passive dan 1.009 Future Perfect tanpa deadline. Pada kode sekarang hasilnya 0.

- Tambahkan uji naturalness di `tests/sentence.test.ts` yang mengambil ribuan sampel dan memastikan **tidak ada**:
  - passive WH dengan "by"
  - pelaku kata ganti di passive (`by me|you|him|her|us|them`)
  - subjek passive berawalan a/an
  - someone/somebody di kalimat tanya
  - "What" + verb yang punya flag `noWhatObject`
  - Future Perfect tanpa "by"
  - "How long" + sifat perilaku
- Simpan skrip sampling (seperti audit ini) di `scripts/` agar bisa diulang setiap kali data verb/subjek berubah.

---

## Fase 6: Materi & Tenses Explorer selaras dengan latihan

Fase ini ditemukan setelah Fase 1–5. Panel **Materi** di samping soal (`SentenceMaterial`) mengambil rumus dan "Contoh lain" dari Tenses Explorer, padahal Explorer belum ikut aturan baru. Akibatnya, materi menampilkan pola yang sudah dihapus dari latihan, misalnya *Why has a letter been written by Emma today?*, dan rumus soal *Who cooks dinner?* tertulis *WH + does + Subjek*.

> **Status: selesai (2026-12-19).**
> - Aturan passive dipindah ke `engine.ts` (`definiteObjectVerb`, `passiveOmitsAgent`) dan dipakai bersama oleh Practice dan Explorer: subjek memakai "the", pelaku kata ganti dihilangkan, WH tanpa pelaku, dan jawaban dengan maupun tanpa pelaku sama-sama diterima.
> - Soal yang dibuka dari Practice (tombol "Pelajari lebih lanjut") tetap ditampilkan persis seperti soalnya (`buildExplorerQuestion(…, fromSource)`), termasuk soal dari fokus lain seperti relative clause.
> - Explorer bisa menampilkan soal "Who" dari Practice. Kalau pengguna mengubah pilihan, Explorer kembali ke WH biasa, karena kontrol Explorer hanya untuk WH dengan inversi.
> - Panel Materi meniru struktur soal: soal Who mendapat contoh Who, rumus `Who + V1+s/es`, dan catatan "tanpa do/does/did".
> - Catatan passive (ID & EN) diperbarui: "by + pelaku" hanya ditulis jika pelakunya informasi penting.
> - Contoh nominal Present Perfect di Explorer memakai *since Monday / since 2015*, bukan *today*.

---

## Keputusan: 12 tense, tidak ditambah menjadi 16 (untuk saat ini)

"16 tense" biasanya berarti 12 tense ditambah 4 bentuk **Future in the Past**:

| Bentuk | Contoh |
|---|---|
| Past Future (would + V1) | *She said she would call.* |
| Past Future Continuous (would be + V-ing) | *He knew they would be waiting.* |
| Past Future Perfect (would have + V3) | *I thought she would have finished by then.* |
| Past Future Perfect Continuous (would have been + V-ing) | *By June he would have been working there for a year.* |

Alasan belum ditambahkan ke latihan tense utama:

1. **Tidak bisa berdiri sendiri.** Keempat bentuk ini hampir selalu muncul di anak kalimat (*she said…*, *I thought…*, *if…*). Kalau dilatih sebagai kalimat tunggal seperti 12 tense lain (*She would call.*), maknanya berubah menjadi kebiasaan masa lalu atau pengandaian, bukan "future in the past". Ini justru menambah masalah kewajaran yang sedang diperbaiki.
2. **Sudah tercakup di topik lain.** Reported Speech, Conditionals, dan Wishes di Practice sudah melatih pola *would / would have*. Konteks itulah yang benar untuk bentuk ini.
3. **Grammar modern menghitung 12.** Kebanyakan referensi (Cambridge, Oxford) memakai 12 tense. "16 tense" lebih umum di materi ujian lokal.
4. **Kualitas dulu.** Lebih bernilai memperbaiki Fase 1–4 daripada menambah 4 tense yang memperbesar ruang soal (+33%) dengan masalah yang sama.

**Opsi nanti (setelah Fase 1–5 selesai):**
- Paket opsional "Future in the Past", default **mati**, berbentuk soal 2 klausa (pola ClausePrompt seperti relative clause): *She said + call (would) → She said she would call.*
- Tampilkan sebagai catatan di Tenses Explorer / guide, bukan sebagai tense ke-13–16 di filter utama.
