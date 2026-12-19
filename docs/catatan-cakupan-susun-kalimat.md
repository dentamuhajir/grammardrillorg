# Catatan ketersediaan dan rencana susun kalimat

Pemeriksaan katalog latihan, 12 Desember 2026. **Campuran Topik (Mixed topics)** kini default ke **Susun kalimat** (mengacak seluruh 24 fokus *Build Sentence*), sambil tetap menyediakan **Isian** (28 topik penuh). Ketersediaan susun di bawah berarti ada fokus khusus, bukan berarti semua materi topik sudah tercakup.

## Pembaruan 19 Desember 2026: delapan kategori dan topik hanya-susun

- Katalog kini berisi **30 topik dalam delapan kategori** (`GRAMMAR_TOPIC_CATEGORIES` di `src/grammar/topicCatalog.ts`). Angka 24/28 di bawah adalah catatan per 12 Desember.
- Dua topik baru, `transitions` dan `dependentPrepositions`, terdaftar di `ARRANGE_ONLY_TOPICS`: keduanya hanya punya *Build Sentence*, tanpa bank isian. `hasFillInExercises()` menyaring keduanya dari menu Isian, acak isian (28 topik), dan prerender halaman isian; rute `/fill-in` dialihkan ke `/build`.
- Batas topik: `conjunctions` = penghubung di dalam satu kalimat; `transitions` = penghubung antarkalimat beserta tanda bacanya. `prepositions` = waktu, tempat, gerak, dan fungsi (with/for/of/from); `dependentPrepositions` = preposisi tetap yang tidak mengubah arti kata; `phrasalVerbs` = partikel yang mengubah arti (give up) dan ungkapan harian.
- Bank isian `prepositions` masih memuat soal pasangan tetap lama; soal itu tidak dipindahkan agar topik baru tetap hanya-susun.

## Keputusan produk & batas tahap (12 Desember 2026)

- **Batas fokus saat ini: 24 dari 28 topik** memiliki *Build Sentence* (termasuk `passiveVoice`, `determiners`, `phrasalVerbs`, `nounClauses`, dan `inversion`, serta perluasan preposisi tempat pada `prepositions` dan manner/urutan adjective pada `adjectives`). Empat topik sisa (`agreement`, `participles`, `ellipsis`, `collocations`) ditunda dulu — `agreement` sudah punya generator isian 276 variasi, dan `collocations`/`ellipsis` paling pas di mode Isian.
- **`Latihan Tense` dan `Campuran Topik` tetap dipisah:** `Latihan Tense` fokus ke 12 tense + Paket Cepat + mode Susun/Konteks/Terjemahkan; `Campuran Topik` fokus ke pengacakan pola grammar lintas topik.
- **Default *Build Sentence*, tanpa menghapus *Fill-in*:** memilih topik yang memiliki fokus susun maupun memilih **Campuran Topik** langsung membuka **Susun kalimat** sebagai default. Mode **Isian** tetap dipertahankan sebagai pilihan sekunder karena banyak aturan penting (736 soal bank + 276 agreement) belum semuanya dicakup oleh *Build Sentence*.

## Sudah memiliki fill in dan fokus susun kalimat (24)

| Topik | Catatan cakupan susun |
| --- | --- |
| Passive Voice | Susun pasif dasar (be + V3), modal passive (modal + be + V3), get-passive, dan reporting passive (It is said / Subject is expected to). |
| Inversion & Emphasis | Susun negative adverbial (Never/Rarely/Seldom), Not only … but also, dan It-cleft; Present/Past Simple dan Present Perfect (It-cleft Present/Past Simple). |
| Noun Clauses | Susun that-clause (that opsional), whether/if, dan wh-clause berurutan pernyataan; tiga Simple tense pada noun clause, P/N/Q pada klausa utama. |
| Phrasal Verbs & Everyday Expressions | Susun phrasal verb separable (objek noun atau pronoun di tengah) dan inseparable/three-word; tiga Simple tense verbal P/N/Q. |
| Determiners & Demonstratives | Susun demonstrative this/that/these/those dengan konteks jarak dan jumlah; tiga Simple tense verbal/nominal P/N/Q. |
| Question Formation | WH langsung, question tags, dan indirect where/whether/if; tiga Simple tense. |
| Pronouns & Possessives | Subject/object pronoun dan possessive determiner; tiga Simple tense verbal positif/negatif/Yes-No. |
| Singular & Plural | Susun noun sebagai objek berdasarkan jumlah; tiga Simple tense, verbal positif/negatif/Yes-No. |
| Articles | Susun a/an/the dengan konteks; Present Simple verbal positif dan noun tunggal. |
| Sentence Structure & Word Order | Bank kalimat per pola; pilihan mengikuti item yang tersedia. |
| There & It | Keberadaan, cuaca, waktu, dan evaluasi; belum seluruh kombinasi tense. |
| Quantifiers | Much, many, some/any, a few/a little; pilihan bergantung pada pola dan bentuk. |
| Comparatives & Superlatives | Membentuk perbandingan dari data; cakupan fill in lebih luas. |
| Adjectives & Adverbs | Frequency adverbs (usually/often/always), manner adverbs (-ly), dan urutan adjective sebelum kata benda. |
| Prepositions | Preposisi waktu (at/on/in/tanpa preposisi) dan preposisi tempat (at/on/in); durasi, arah, dan pasangan tetap masih di fill in. |
| Gerund & Infinitive | Generator berdasarkan kelompok dan pola; tense mengacu pada predikat utama. |
| Relative Clauses | Generator sisipan who/which dan bank defining clause. |
| Modals | Fungsi, waktu/konteks, pola, dan bentuk menentukan soal yang tersedia. |
| Conjunctions | Bank penghubung dan generator because; cakupan bergantung pada pola. |
| Conditionals (If) | Zero sampai third conditional dengan situasi terkurasi. |
| Used to, Would & Be Used to | Bank used to, be used to, dan get used to; would untuk kebiasaan masih fill in. |
| Causative Verbs | Bank have/get/make/let; kombinasi mengikuti item yang tersedia. |
| Reported Speech | Bank pernyataan, pertanyaan, dan permintaan/larangan; belum transformasi dinamis menyeluruh. |
| Wishes & Unreal Past | Bank wish dan pola unreal past tertentu. |

## Fill in tanpa fokus susun khusus (4)

Semua topik berikut memungkinkan dibuatkan latihan susun kalimat. Namun, sejumlah materi memerlukan konteks atau instruksi tambahan supaya target jawaban jelas; tidak semua soal fill in dapat langsung diubah dengan mengacak kata.

| Topik | Kemungkinan dan rancangan awal | Prioritas awal |
| --- | --- | --- |
| Subject–Verb Agreement | Susun dengan subjek tunggal/jamak dan bentuk verb yang sesuai; lanjutkan ke subjek majemuk dan kasus khusus. Agreement umum sudah muncul di latihan tense, tetapi bukan fokus khusus. | Tinggi |
| Participles & Reduced Clauses | Susun dari dua klausa atau situasi yang sama, lalu bentuk klausa ringkas; perlu petunjuk subjek dan hubungan waktu yang jelas. | Sedang |
| Ellipsis & Substitution | Gunakan dialog dua giliran agar informasi yang dihilangkan atau diganti jelas; contoh respons dengan so do I atau one. | Sedang |
| Collocations & Chunks | Berikan konteks makna dan pilihan pasangan kata, lalu susun kalimat. Perlu data pasangan yang terkurasi agar tidak menerima kombinasi yang tidak alami. | Sedang |

Prioritas awal di tabel ini disusun sebelum fokus baru ditambahkan; urutan terkini ada di bawah. Penilaian awal didasarkan pada kejelasan latihan awal dan manfaat penggunaan ulang pola yang sudah ada, bukan estimasi biaya implementasi. Untuk setiap topik, tentukan cakupan pola, ketersediaan tense dan bentuk, konteks yang membedakan jawaban, serta alternatif jawaban yang benar sebelum memperluas generator. Bank soal terkurasi dapat menjadi langkah awal untuk pola yang sulit digenerasikan secara aman.

## Pilihan dan kombinasi yang tersedia

Ringkasan ini menggambarkan cakupan saat ini, bukan jumlah soal unik. Tiga Simple berarti Present, Past, dan Future Simple; P/N/Q berarti positif, negatif, dan Yes/No Question. Angka perkalian hanya dipakai jika setiap kombinasi tersebut memang ditawarkan. Untuk bank atau pola yang punya batas berbeda, periksa [inventaris rinci](topics-sentences-inventory.md); pilihan pola, tense, jenis, dan bentuk tidak selalu dapat dikalikan bebas. Pada Question Formation, inventaris merangkum bentuk internal sebagai whQuestion, termasuk tag dan indirect; label itu bukan klaim bahwa semuanya WH langsung.

| Topik | Pola dan pilihan saat ini | Batas dan kombinasi |
| --- | --- | --- |
| Passive Voice | Pasif dasar (be + V3), modal passive, get-passive, reporting passive, atau semua. | Pasif dasar (5 tense, P/N/Q), modal passive (Present Simple, P/N/Q), get-passive (tiga Simple, P/N/Q), reporting passive (Present/Past Simple, positif). |
| Inversion & Emphasis | Never/Rarely/Seldom, Not only … but also, It-cleft, atau semua. | Present/Past Simple dan Present Perfect (It-cleft Present/Past Simple), verbal positif: 8 kombinasi. Conditional inversion tetap pada isian. |
| Noun Clauses | that-clause, whether/if, wh-clause (urutan pernyataan), atau semua. | Tiga Simple pada noun clause; P/N/Q pada klausa utama: 27 kombinasi. Mandative subjunctive tetap pada isian. |
| Phrasal Verbs & Everyday Expressions | Separable + noun, separable + pronoun, inseparable, atau semua. | Tiga Simple, verbal P/N/Q: 27 kombinasi pola/tense/bentuk. Separable + noun menerima kedua urutan; separable + pronoun wajib di tengah. |
| Determiners & Demonstratives | Near (this/these), far (that/those), atau semua. | Tiga Simple, verbal/nominal P/N/Q: 18 kombinasi per pola. Determiner lain (each/every, both/either, another/other) masih isian. |
| Articles | a/an, the, atau semua. | Present Simple, verbal positif; zero article belum tersedia. |
| Singular & Plural | Singular atau plural, termasuk regular dan irregular. | Tiga Simple, verbal P/N/Q: 9 kombinasi per kelompok noun. Noun sasaran sebagai objek. |
| Pronouns & Possessives | Subject pronoun, object pronoun, possessive determiner. | Tiga Simple, verbal P/N/Q: 27 kombinasi pola/tense/bentuk. Mine dan reflexive belum tersedia. |
| Question Formation | Lima WH langsung; dua question tag; indirect where dan whether/if. | Tiga Simple: 9 pola x 3 = 27 kombinasi. Pada indirect, tense untuk klausa di dalam pertanyaan. |
| Sentence Structure & Word Order | Pola struktur dan posisi keterangan dari bank. | Pilihan tense dan bentuk bergantung butir dan pola; tidak semua kombinasi tersedia. |
| There & It | Keberadaan, cuaca, waktu, evaluasi. | Bank per pola, dengan Present/Past dan bentuk yang tersedia pada masing-masing butir. |
| Quantifiers | Much, many, some/any, a few/a little. | Tiga Simple; verbal/nominal/passive dan P/N/Q bergantung pola. Some/any negatif dibatasi verbal. |
| Comparatives & Superlatives | Comparative dan superlative dari data pembanding. | Tiga Simple, nominal P/N/Q: 9 kombinasi per pola. |
| Adjectives & Adverbs | Frequency adverbs (usually/often/always), manner adverbs (-ly), dan urutan adjective. | Frequency (Simple & Perfect Simple, verbal/nominal P/N/Q); manner (Simple & Present Perfect, verbal P/N/Q); urutan adjective (tiga Simple, verbal/nominal P/N/Q). |
| Prepositions | Preposisi waktu (at/on/in/tanpa preposisi) dan preposisi tempat (at/on/in). | Tiga Simple, verbal P/N/Q bila bahan mendukung. |
| Gerund & Infinitive | Keluarga gerund, infinitive, perbandingan makna, dan pola lanjutan. | Pola, tense, jenis dan bentuk saling membatasi; gunakan inventaris rinci, bukan perkalian bebas. |
| Relative Clauses | Sisipan who/which dan bank defining clause. | Tense berlaku pada klausa utama; pilihan jenis dan bentuk bergantung pola serta pengecualian engine. |
| Modals | Enam fungsi, waktu/konteks, pola modal, dan bentuk. | Kombinasi fungsi/waktu/pola/bentuk dibatasi makna; bukan pilihan 12 tense bebas. |
| Conjunctions | Because, when, before, after, although dan pola bank. | Present/Past Simple; cakupan bentuk bergantung pola. Jalur because tanpa pola positif. |
| Conditionals | Zero, first, second, third. | Jenis menentukan pasangan tense; hasil positif/negatif/Yes-No sesuai pola. Mixed belum tersedia. |
| Used to, Would & Be Used to | Bank used to, be used to, get used to. | Tense/jenis/bentuk mengikuti butir; would untuk kebiasaan masih isian. |
| Causative Verbs | Bank have/get/make/let. | Kombinasi tense/jenis/bentuk mengikuti butir, tidak lengkap secara bebas. |
| Reported Speech | Bank pernyataan, pertanyaan, permintaan/larangan. | Pilihan mengikuti butir; transformasi dinamis menyeluruh belum tersedia. |
| Wishes & Unreal Past | Bank wish dan pola unreal past tertentu. | Pilihan mengikuti butir; bentuk lampau dapat menyatakan makna tidak nyata sekarang. |

## Urutan prioritas yang diusulkan

1. **Subject-Verb Agreement khusus**: dahulukan kasus seperti everyone, subjek majemuk, dan noun utama dalam frasa; agreement sederhana sudah muncul di Latihan Tense.
2. **Passive Voice khusus**: prioritaskan pola yang menambah manfaat di luar transformasi pasif yang sudah ada pada Latihan Tense.
3. **Participles & Reduced Clauses, Ellipsis & Substitution, Collocations & Chunks**: urutkan menurut kesiapan konteks, data, dan checker.

Prioritas perluasan fokus yang sudah ada: preposisi tempat; manner/place adverbs; zero article; possessive pronouns dan reflexives. Pengurutan ini usulan pembelajaran, bukan estimasi waktu atau komitmen bahwa semua kombinasi mudah digenerasikan.

## Sumber pemeriksaan

- `src/grammar/topicCatalog.ts`: daftar 28 topik, pemetaan fokus susun, dan catatan cakupan.
- `src/ui/GrammarPracticePicker.tsx`: pilihan jenis latihan dan hubungan ke latihan tense.
- `src/grammar/labels.ts`: nama topik yang ditampilkan.
