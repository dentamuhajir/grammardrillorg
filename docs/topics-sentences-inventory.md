# Inventaris Topics - Sentences (tahap 1)

Dokumen ini dihasilkan dari kode aktif dengan `npm run topics:audit -- --write`.
Jalankan `npm run topics:audit` untuk memeriksa kesesuaiannya. Keputusan migrasi dan batas tahap ada di [rencana migrasi](migrasi-topics-sentences.md).

Cakupan: **30 topik**, **8 kategori**, **30 fokus Sentence**, **771 soal bank tersimpan**, **770 soal bank aktif**.

Soal dinamis dihitung terpisah; jumlah kombinasi filter bukan jumlah soal unik. Bank mencakup template yang dibentuk saat modul dimuat dan soal terkurasi.

## Ringkasan pemetaan

Semua ID topik dipertahankan. `frequencyAdverbs` dan `timePrepositions` menjadi subtopik, bukan topik baru. Kolom terkait Latihan Tense tidak berarti seluruh topik sudah didukung oleh generator umum.

| Kategori | ID topik | Isian bank aktif/tersimpan | Variasi isian dinamis | Fokus Sentence lama | Terkait Latihan Tense |
| --- | --- | --- | --- | --- | --- |
| Fondasi kalimat & pertanyaan | `sentenceStructure` | 14/14 | - | `sentenceStructure` | - |
| Fondasi kalimat & pertanyaan | `thereIt` | 12/12 | - | `thereIt` | - |
| Fondasi kalimat & pertanyaan | `questions` | 36/36 | - | `questions` | assembly |
| Fondasi kalimat & pertanyaan | `agreement` | 21/22 | 276 | `agreement` | - |
| Kata benda & penentu | `articles` | 36/36 | - | `articles` | - |
| Kata benda & penentu | `plurals` | 34/34 | - | `plurals` | - |
| Kata benda & penentu | `pronouns` | 34/34 | - | `pronouns` | - |
| Kata benda & penentu | `determiners` | 18/18 | - | `determiners` | - |
| Kata benda & penentu | `quantifiers` | 35/35 | - | `quantifiers` | - |
| Kata kerja & pola verb | `modals` | 39/39 | - | `modals` | - |
| Kata kerja & pola verb | `gerunds` | 54/54 | - | `gerundInfinitive` | - |
| Kata kerja & pola verb | `passiveVoice` | 24/24 | - | `passiveVoice` | transformation |
| Kata kerja & pola verb | `causatives` | 17/17 | - | `causatives` | - |
| Kata kerja & pola verb | `habits` | 16/16 | - | `habits` | - |
| Kata sifat, keterangan & preposisi | `adjectives` | 34/34 | - | `frequencyAdverbs` | - |
| Kata sifat, keterangan & preposisi | `comparatives` | 29/29 | - | `comparisons` | - |
| Kata sifat, keterangan & preposisi | `prepositions` | 49/49 | - | `timePrepositions` | - |
| Kata sifat, keterangan & preposisi | `dependentPrepositions` | 0/0 | - | `dependentPrepositions` | - |
| Klausa & kalimat kompleks | `conjunctions` | 35/35 | - | `reasonClause` | - |
| Klausa & kalimat kompleks | `transitions` | 0/0 | - | `transitions` | - |
| Klausa & kalimat kompleks | `relatives` | 39/39 | - | `relativeClause` | - |
| Klausa & kalimat kompleks | `participles` | 15/15 | - | `participles` | - |
| Klausa & kalimat kompleks | `nounClauses` | 22/22 | - | `nounClauses` | - |
| Klausa & kalimat kompleks | `reportedSpeech` | 17/17 | - | `reportedSpeech` | - |
| Pengandaian & harapan | `conditionals` | 32/32 | - | `conditionals` | - |
| Pengandaian & harapan | `wishes` | 16/16 | - | `wishes` | - |
| Struktur lanjutan & penekanan | `inversion` | 16/16 | - | `inversion` | - |
| Struktur lanjutan & penekanan | `ellipsis` | 19/19 | - | `ellipsis` | - |
| Pola kosakata & ungkapan | `collocations` | 36/36 | - | `collocations` | - |
| Pola kosakata & ungkapan | `phrasalVerbs` | 21/21 | - | `phrasalVerbs` | - |

## Entri Latihan Tense dan Campuran Topik

Latihan Tense (General Practice lama): arrange, context, translate; 111 kombinasi umum, 125 jika kombinasi langka disertakan.

Provider: [generator.ts](../src/grammar/generator.ts), [engine.ts](../src/grammar/engine.ts). Materi: [tenseGuides.ts#getTenseGuide](../src/grammar/tenseGuides.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

Paket yang tersedia: `basic` (Dasar: 2 kombinasi), `everyday` (Sehari-hari: 24 kombinasi), `extended` (Lebih lengkap: 36 kombinasi), `all` (Semua tense: 111 kombinasi). Paket awal: Dasar, bukan semua tense.

Campuran Topik (Topics all lama): isian dengan penjadwalan merata per topik. Ini berbeda dari mengacak seluruh kombinasi tense dan tidak otomatis menyertakan soal susun.

## Cara membaca filter

- Tabel menunjukkan dukungan pola yang tersedia di engine saat ini, bukan pilihan navigasi baru yang sudah aktif.
- Tense/jenis/bentuk pada satu baris adalah ringkasan kombinasi yang sah; jangan menganggap semua nilainya bisa dikalikan bebas.
- `engineSelectionCount` mencakup varian template; hitungan filter pada tabel menghapus duplikasi tense/jenis/bentuk.
- Modals menggunakan fungsi dan waktu/konteks. Conditionals menggunakan jenis conditional. Keduanya tidak menawarkan tense bebas; `presentSimple` pada penjadwalan internal bukan cakupan tense materinya.
- Baris `(tanpa pola)` adalah jalur engine tanpa `focusPattern`, bukan janji bahwa semua subpola ikut pada sesi itu. Pilihan awal UI dapat berbeda, misalnya because pada Conjunctions.
- Kombinasi langka hanya tersedia melalui `includeRare`; dihitung terpisah. Filter rinci dapat diperiksa dengan `getSentenceFocusInventory()` di `src/grammar/topicInventory.ts`.
- Isian selain Question Formation belum memiliki filter pola di UI. Label aturan materi/isian di bawah bukan ID filter baru.
- Fokus Sentence khusus menggunakan mode Susun. Konteks dan Terjemahkan saat ini hanya tersedia pada Latihan Tense; transformasi pasif berada pada mode Susun, belum merupakan mode UI terpisah.

## Sentence Structure & Word Order (`sentenceStructure`)

Bank kalimat lengkap per pola; pilihan tense/jenis/bentuk mengikuti item yang tersedia.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): Subjek, verb, objek, pelengkap; S–V dan S–V–O; S–V–C: pelengkap subjek; S–V–O–O: dua objek; S–V–O–C: pelengkap objek; Posisi keterangan; Cara → tempat → waktu; Klausa waktu; Parallel structure (kesetaraan bentuk).

Sumber isian: [basics/structures.ts](../src/grammar/basics/structures.ts) (14). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Subjek + verb; Pelengkap subjek; Objek setelah verb; Penerima lalu benda; Benda + to + penerima; Pelengkap objek; Keterangan di awal; Cara, tempat, waktu; Klausa waktu; Fungsi pelengkap; Parallel structure · gerund; Parallel structure · verb; Parallel structure · adjective; Parallel structure · not only … but also.

### Fokus `sentenceStructure`

Sumber: Bank melalui [structureSentences.ts](../src/grammar/structureSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Bank | - | presentSimple, pastSimple | verbal, nominal | positive | 4 | 0 |
| sv | Bank | - | presentSimple, pastSimple | verbal | positive | 2 | 0 |
| svc | Bank | - | presentSimple, pastSimple | nominal | positive | 2 | 0 |
| svo | Bank | - | presentSimple, pastSimple | verbal | positive | 2 | 0 |
| svoo | Bank | - | presentSimple, pastSimple | verbal | positive | 2 | 0 |
| svoc | Bank | - | presentSimple, pastSimple | verbal | positive | 2 | 0 |
| timePosition | Bank | - | presentSimple, pastSimple | verbal | positive | 2 | 0 |
| adverbOrder | Bank | - | presentSimple, pastSimple | verbal | positive | 2 | 0 |
| timeClause | Bank | - | pastSimple | verbal | positive | 1 | 0 |

## There & It (`thereIt`)

Bank keberadaan, cuaca, jam, dan evaluasi; bukan seluruh kombinasi there/it lintas tense.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): There: keberadaan; Negatif dan pertanyaan; It: cuaca dan waktu; It + be + adjective + to V1; Bedakan dari it yang merujuk benda; Bedakan dari there sebagai tempat.

Sumber isian: [basics/structures.ts](../src/grammar/basics/structures.ts) (12). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: There + benda tunggal; There + benda jamak; Keberadaan masa lalu; Keberadaan jamak masa lalu; Pertanyaan keberadaan; Negatif keberadaan; It untuk cuaca; Cuaca dengan continuous; It untuk jam; Penilaian kegiatan; It yang merujuk benda; There sebagai tempat.

### Fokus `thereIt`

Sumber: Bank melalui [structureSentences.ts](../src/grammar/structureSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Bank | - | presentSimple, pastSimple | nominal | positive, negative, yesNoQuestion | 6 | 0 |
| existence | Bank | - | presentSimple, pastSimple | nominal | positive, negative, yesNoQuestion | 6 | 0 |
| weather | Bank | - | presentSimple, pastSimple | nominal | positive, negative, yesNoQuestion | 6 | 0 |
| clockTime | Bank | - | presentSimple, pastSimple | nominal | positive, negative, yesNoQuestion | 6 | 0 |
| evaluation | Bank | - | presentSimple, pastSimple | nominal | positive, negative, yesNoQuestion | 6 | 0 |

## Question Formation (`questions`)

Susun WH langsung, question tags verbal, serta indirect where dan whether/if pada tiga Simple tense.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): Yes/No dan Wh-; Be dan modal; Who sebagai subjek; Preposisi dan jumlah; Indirect question; Question tags & pengecualian khusus; Pertanyaan negatif · dugaan, rasa heran, dan tawaran; Pengantar opini berbeda dari pertanyaan informasi; Konfirmasi dengan urutan pernyataan; Rencana masa depan · be going to.

Sumber isian: [basics/extended.ts](../src/grammar/basics/extended.ts) (8), [basics/curated.ts](../src/grammar/basics/curated.ts) (12), [basics/questionPatterns.ts](../src/grammar/basics/questionPatterns.ts) (16). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Question tags; Question tag khusus · I am → aren't I?; Question tag khusus · Let's → shall we?; Question tag dengan kata bermakna negatif (never/hardly); Question tag untuk Everyone / Somebody → they; Question tag untuk kalimat perintah (Imperative); Question Formation; Pertanyaan negatif; Pertanyaan tidak langsung; Pengantar opini · Do you think…?; Konfirmasi · You’re leaving?; Rencana · be going to.

Pilihan pola isian: `direct` (11), `negative` (4), `indirect` (4), `opinion` (3), `tags` (8), `confirmation` (3), `plans` (3).

### Fokus `questions`

Sumber: Generator melalui [questionSentences.ts](../src/grammar/questionSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | presentSimple, pastSimple, futureSimple | verbal | whQuestion | 3 | 0 |
| questionWhat | Generator | - | presentSimple, pastSimple, futureSimple | verbal | whQuestion | 3 | 0 |
| questionWhere | Generator | - | presentSimple, pastSimple, futureSimple | verbal | whQuestion | 3 | 0 |
| questionWhen | Generator | - | presentSimple, pastSimple, futureSimple | verbal | whQuestion | 3 | 0 |
| questionWhoSubject | Generator | - | presentSimple, pastSimple, futureSimple | verbal | whQuestion | 3 | 0 |
| questionWhoObject | Generator | - | presentSimple, pastSimple, futureSimple | verbal | whQuestion | 3 | 0 |
| tagPositive | Generator | - | presentSimple, pastSimple, futureSimple | verbal | whQuestion | 3 | 0 |
| tagNegative | Generator | - | presentSimple, pastSimple, futureSimple | verbal | whQuestion | 3 | 0 |
| indirectWh | Generator | - | presentSimple, pastSimple, futureSimple | verbal | whQuestion | 3 | 0 |
| indirectYesNo | Generator | - | presentSimple, pastSimple, futureSimple | verbal | whQuestion | 3 | 0 |

Kaitan Latihan Tense: **assembly**, 55 kombinasi umum; 61 bila kombinasi langka disertakan. Ini bukan fokus khusus untuk seluruh aturan topik.

## Subject–Verb Agreement (`agreement`)

Susun kalimat Present Simple dengan subjek jebakan (head noun + frasa, everyone/each of, a/the number of, either/neither) pada bentuk positif, negatif, dan Yes/No.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): Dasar · orang, jumlah, dan bentuk verb; Dasar · inti subjek dan frasa penyela; Dasar · each, every, dan indefinite pronouns; Lanjutan · either … or dan neither … nor; Lanjutan · a number of dan the number of; Lanjutan · uncountable, kegiatan, klausa, dan jumlah; Lanjutan · collective nouns dan variasi penggunaan.

Sumber isian: [basics/topicExpansion.ts](../src/grammar/basics/topicExpansion.ts) (22). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Dasar · orang ketiga tunggal; Dasar · indefinite pronoun; Dasar · inti subjek; Dasar · klausa penyela; Dasar · each of; Dasar · every; Dasar · either + noun; Dasar · neither + noun; Lanjutan · neither of; Lanjutan · either … or; Lanjutan · neither … nor; Lanjutan · a number of; Lanjutan · the number of; Lanjutan · frasa tambahan; Dasar · uncountable noun; Dasar · bentuk berakhiran s; Lanjutan · subjek kegiatan; Lanjutan · subjek klausa; Lanjutan · collective noun; Lanjutan · variasi collective noun; Lanjutan · more than one; Lanjutan · jumlah sebagai satu nilai.

Isian dinamis: [basics/agreementGenerator.ts](../src/grammar/basics/agreementGenerator.ts), 276 variasi. Bergantian dengan bank terkurasi; satu soal bank lama digantikan pada stream aktif.

- `be-present`: presentSimple; positive, negative, yesNoQuestion; 78 variasi.
- `verb-present`: presentSimple; positive, negative, yesNoQuestion; 132 variasi.
- `have-present`: presentSimple; positive, negative, yesNoQuestion; 66 variasi.

### Fokus `agreement`

Sumber: Generator melalui [agreementSentences.ts](../src/grammar/agreementSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | presentSimple | verbal, nominal | positive, negative, yesNoQuestion | 6 | 0 |
| headNoun | Generator | - | presentSimple | verbal, nominal | positive, negative, yesNoQuestion | 6 | 0 |
| indefinite | Generator | - | presentSimple | verbal, nominal | positive, negative, yesNoQuestion | 6 | 0 |
| numberOf | Generator | - | presentSimple | verbal, nominal | positive, negative, yesNoQuestion | 6 | 0 |
| eitherOr | Generator | - | presentSimple | verbal, nominal | positive, negative, yesNoQuestion | 6 | 0 |

## Articles (`articles`)

Susun a/an/the untuk noun tunggal dengan konteks; Present Simple verbal positif. Tanpa artikel dan penggunaan lain tetap pada isian.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): a + bunyi konsonan; an + bunyi vokal; the (spesifik, unik, alat musik & kelompok); Tanpa artikel (-).

Sumber isian: [basics/engine.ts](../src/grammar/basics/engine.ts) (29), [basics/extended.ts](../src/grammar/basics/extended.ts) (7). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: A / an · bunyi awal; The · sudah disebut; The · satu-satunya (unik); Tanpa artikel · bahasa; Tanpa artikel · jamak umum; Institutional noun · in hospital / at school (fungsi utama); Institutional noun · the hospital (sebagai gedung spesifik); Alat musik · play the + instrument; Nama olahraga · tanpa artikel; Geografi · sungai, samudra & pegunungan (the); Geografi · gunung tunggal & danau tunggal (-); The + Adjective · kelompok masyarakat (jamak).

### Fokus `articles`

Sumber: Generator melalui [articleSentences.ts](../src/grammar/articleSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | presentSimple | verbal | positive | 1 | 0 |
| articleIndefinite | Generator | - | presentSimple | verbal | positive | 1 | 0 |
| articleDefinite | Generator | - | presentSimple | verbal | positive | 1 | 0 |

## Singular & Plural (`plurals`)

Susun noun singular/plural sebagai objek berdasarkan jumlah; Present/Past/Future Simple verbal positif, negatif, dan Yes/No. Agreement subjek tetap pada latihan lain.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): Subject–verb agreement; Reguler (+s / +es); Akhiran huruf -y; Irregular (Tidak beraturan); Uncountable, selalu jamak, -ics & compound modifier.

Sumber isian: [basics/engine.ts](../src/grammar/basics/engine.ts) (24), [basics/extended.ts](../src/grammar/basics/extended.ts) (6), [basics/curated.ts](../src/grammar/basics/curated.ts) (4). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Tunggal; Jamak; Subject–verb agreement; Uncountable noun · furniture / luggage / equipment; Uncountable noun · luggage / baggage; Always-plural noun · police; Benda berpasangan (-s) · scissors / trousers / glasses; Nama bidang ilmu berakhiran -ics · tunggal; Compound adjective berangka · selalu tunggal; Singular & Plural.

### Fokus `plurals`

Sumber: Generator melalui [pluralSentences.ts](../src/grammar/pluralSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| nounSingular | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| nounPlural | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |

## Pronouns & Possessives (`pronouns`)

Susun subject/object pronoun dan possessive determiner dengan rujukan orang; tiga Simple tense verbal positif/negatif/Yes-No. Reflexive tetap pada isian.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): Possessive nouns & double possessive (of mine); Subject vs Object; Possessive Adjective; Possessive Pronoun; Reflexive (-self/-selves) vs Reciprocal (each other) & Indefinite.

Sumber isian: [basics/engine.ts](../src/grammar/basics/engine.ts) (23), [basics/extended.ts](../src/grammar/basics/extended.ts) (4), [basics/curated.ts](../src/grammar/basics/curated.ts) (7). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Object pronoun · setelah kata kerja; Object pronoun · setelah preposisi; Possessive adjective · sebelum benda; Possessive pronoun · berdiri sendiri; Reflexive pronoun · diri sendiri; Possessive nouns; Reciprocal pronoun · each other vs themselves; Double possessive · a friend of mine; Indefinite pronoun + adjective (urutan kata); No one / Nothing + kata kerja positif; Pronouns & Possessives.

### Fokus `pronouns`

Sumber: Generator melalui [pronounSentences.ts](../src/grammar/pronounSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| pronounSubject | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| pronounObject | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| pronounPossessive | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |

## Demonstratives & Other Determiners (`determiners`)

Susun demonstrative this/that/these/those dengan konteks jarak dan jumlah; tiga Simple tense verbal/nominal positif, negatif, dan Yes/No. Determiner lain tetap pada isian.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): This / these; That / those; Each / every; Both / either / neither; Another, other, others, the other(s); All vs whole · no vs none.

Sumber isian: [basics/extended.ts](../src/grammar/basics/extended.ts) (18). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: This / these; That / those; Every + singular noun; Each vs Every · dua benda; Both; Neither + singular noun; Either + singular noun; Another + singular noun; Other + plural noun; Others · berdiri sendiri; The other · sisa dari dua; The others · sisa kelompok spesifik; Another + jarak/waktu/uang sebagai satu kesatuan; The whole vs All the; All the vs The whole; No + noun vs None; None of + the/possessive.

### Fokus `determiners`

Sumber: Generator melalui [determinerSentences.ts](../src/grammar/determinerSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | presentSimple, pastSimple, futureSimple | verbal, nominal | positive, negative, yesNoQuestion | 18 | 0 |
| demonstrativeNear | Generator | - | presentSimple, pastSimple, futureSimple | verbal, nominal | positive, negative, yesNoQuestion | 18 | 0 |
| demonstrativeFar | Generator | - | presentSimple, pastSimple, futureSimple | verbal, nominal | positive, negative, yesNoQuestion | 18 | 0 |

## Quantifiers (`quantifiers`)

Susun much/many/some-any/a few-a little; filter bergantung pola, jenis, dan bentuk. Frasa kuantitas pada cue bukan selalu target pemilihan kata.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): Countable vs uncountable nouns; many vs much vs plenty of / a lot of; a few vs a little; some vs any · most vs most of the; A few / a little vs few / little.

Sumber isian: [basics/engine.ts](../src/grammar/basics/engine.ts) (23), [basics/extended.ts](../src/grammar/basics/extended.ts) (3), [basics/curated.ts](../src/grammar/basics/curated.ts) (7), [basics/topicExpansion.ts](../src/grammar/basics/topicExpansion.ts) (2). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Much vs Many · uncountable; Much vs Many · countable jamak; Some vs Any · kalimat positif; Some vs Any · tawaran sopan; Some vs Any · kalimat negatif; Some vs Any · kalimat tanya; A few vs A little · countable jamak; A few vs A little · uncountable; Countable nouns; Uncountable nouns; Most + noun (umum) vs Most of the + noun (spesifik); Most of + the/these/my + noun (kelompok spesifik); Plenty of / A lot of (cukup/banyak untuk countable & uncountable); Quantifiers; Dasar · hindari double negative.

### Fokus `quantifiers`

Sumber: Generator melalui [focusedSentences.ts](../src/grammar/focusedSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | presentSimple, pastSimple, futureSimple | verbal, nominal, passive | positive, negative, yesNoQuestion | 27 | 0 |
| much | Generator | - | presentSimple, pastSimple, futureSimple | verbal, nominal, passive | positive, negative, yesNoQuestion | 27 | 0 |
| many | Generator | - | presentSimple, pastSimple, futureSimple | verbal, nominal, passive | positive, negative, yesNoQuestion | 27 | 0 |
| some | Generator | - | presentSimple, pastSimple, futureSimple | verbal, nominal, passive | positive, negative, yesNoQuestion | 21 | 0 |
| few | Generator | - | presentSimple, pastSimple, futureSimple | verbal, nominal, passive | positive, negative, yesNoQuestion | 27 | 0 |

## Modals (`modals`)

Fungsi dan waktu/konteks menentukan pola serta bentuk; presentSimple pada kombinasi internal bukan pilihan tense bebas.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): Modal / had better + V1; Past modals & deduksi lampau; can vs could vs was/were able to; Izin (Permission): can / may / could & be allowed to; should / had better (Saran); must vs must not · deduksi must be vs can't be; Kewajiban (have to / had to / will have to) vs must not; might / may / could (Kemungkinan); Ekspektasi (be supposed to) & permintaan sopan (Would you mind); Progressive modals (modal + be + V-ing).

Sumber isian: [basics/engine.ts](../src/grammar/basics/engine.ts) (20), [basics/extended.ts](../src/grammar/basics/extended.ts) (7), [basics/curated.ts](../src/grammar/basics/curated.ts) (7), [basics/topicExpansion.ts](../src/grammar/basics/topicExpansion.ts) (5). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Kemampuan sekarang · can; Ketidakmampuan sekarang · cannot; Kemampuan masa lalu · could; Saran · should; Saran negatif · should not; Kewajiban · must; Larangan · must not / cannot; Kemungkinan · might / may; Permintaan sopan · could / would; Meminta izin · may / can / could; Should have + V3; Might have + V3; Must have + V3; Deduction negatif masa lalu · can't / couldn't have + V3; Deduction negatif sekarang · can't be (bukan mustn't be); Keberhasilan spesifik masa lalu · was/were able to (bukan could); Saran mendesak / peringatan · had better + V1; Modals; Pengembangan · ekspektasi (be supposed to); Pengembangan · ekspektasi lampau (was supposed to); Pengembangan · permintaan sopan (Would you mind + V-ing); Pengembangan · minta izin sopan (Would you mind if I + V2); Pengembangan · progressive modal (deduksi sedang berlangsung).

### Fokus `modals`

Sumber: Generator melalui [modalSentences.ts](../src/grammar/modalSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

Pilihan fungsi: `ability` (Kemampuan), `permission` (Izin), `advice` (Saran), `obligation` (Kewajiban), `possibility` (Kemungkinan), `deduction` (Kesimpulan kuat).

Pilihan waktu/konteks: `present` (Sekarang), `past` (Masa lalu), `future` (Masa depan).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | Konteks sesuai modal | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| can | Generator | ability | Konteks present | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| beAble | Generator | ability | Konteks present | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| could | Generator | ability | Konteks past | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| wasAble | Generator | ability | Konteks past | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| willAble | Generator | ability | Konteks future | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| canPermission | Generator | permission | Konteks present | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| mayPermission | Generator | permission | Konteks present | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| couldPermission | Generator | permission | Konteks present | verbal | yesNoQuestion | 1 | 0 |
| wasAllowed | Generator | permission | Konteks past | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| willAllowed | Generator | permission | Konteks future | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| should | Generator | advice | Konteks present | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| shouldHave | Generator | advice | Konteks past | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| shouldFuture | Generator | advice | Konteks future | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| must | Generator | obligation | Konteks present | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| haveTo | Generator | obligation | Konteks present | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| hadTo | Generator | obligation | Konteks past | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| willHaveTo | Generator | obligation | Konteks future | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| may | Generator | possibility | Konteks present | verbal | positive, negative | 2 | 0 |
| might | Generator | possibility | Konteks present | verbal | positive, negative | 2 | 0 |
| couldPossibility | Generator | possibility | Konteks present | verbal | positive | 1 | 0 |
| mayHave | Generator | possibility | Konteks past | verbal | positive, negative | 2 | 0 |
| mightHave | Generator | possibility | Konteks past | verbal | positive, negative | 2 | 0 |
| couldHave | Generator | possibility | Konteks past | verbal | positive | 1 | 0 |
| mayFuture | Generator | possibility | Konteks future | verbal | positive, negative | 2 | 0 |
| mightFuture | Generator | possibility | Konteks future | verbal | positive, negative | 2 | 0 |
| couldFuture | Generator | possibility | Konteks future | verbal | positive | 1 | 0 |
| mustDeduction | Generator | deduction | Konteks present | verbal | positive | 1 | 0 |
| cannotDeduction | Generator | deduction | Konteks present | verbal | negative | 1 | 0 |
| mustHave | Generator | deduction | Konteks past | verbal | positive | 1 | 0 |
| cannotHave | Generator | deduction | Konteks past | verbal | negative | 1 | 0 |

## Gerund & Infinitive (`gerunds`)

Generator konstruksi khusus dengan keluarga, pola, template, konteks, dan alternatif; tense berlaku pada predikat utama.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): Gerund sebagai subjek; Bedakan gerund dari continuous; Preposition + gerund (V-ing); Dua fungsi to; Verb + gerund (V-ing); Verb + to-infinitive (to + V1); Verb + orang + to V1; To-infinitive untuk tujuan tindakan; Tugas atau sasaran + be + to V1; Adjective + to V1; Verb yang menerima kedua bentuk; Stop: kegiatan berakhir atau jeda untuk tujuan lain; Remember: ingatan atau tugas yang perlu dilakukan; Try: mencoba cara atau berusaha; Verbs of perception: see / hear / watch + O + V1 vs V-ing; Go + V-ing & ungkapan khusus + V-ing.

Sumber isian: [basics/engine.ts](../src/grammar/basics/engine.ts) (29), [basics/extended.ts](../src/grammar/basics/extended.ts) (3), [basics/curated.ts](../src/grammar/basics/curated.ts) (18), [basics/topicExpansion.ts](../src/grammar/basics/topicExpansion.ts) (4). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Gerund · subjek kalimat; Setelah preposisi (at + V-ing); Setelah preposisi (for + V-ing); Setelah preposisi (without + V-ing); Setelah preposisi (about + V-ing); Setelah preposisi (before + V-ing); Setelah preposisi (after + V-ing); Setelah preposisi (by + V-ing); Verb + Gerund (enjoy + V-ing); Verb + Gerund (finish + V-ing); Verb + Gerund (avoid + V-ing); Verb + Gerund (keep + V-ing); Verb + Gerund (mind + V-ing); Verb + Gerund (suggest + V-ing); Verb + Gerund (miss + V-ing); Verb + Gerund (practice + V-ing); Verb + To-Infinitive (decide + to V1); Verb + To-Infinitive (plan + to V1); Verb + To-Infinitive (promise + to V1); Verb + To-Infinitive (hope + to V1); Verb + To-Infinitive (agree + to V1); Verb + To-Infinitive (want + to V1); Verb + To-Infinitive (need + to V1); Verb + To-Infinitive (refuse + to V1); Passive Gerund · being + V3; Passive Infinitive · to be + V3; Regret + V-ing (menyesali perbuatan masa lalu); Bentuk kata kerja setelah preposisi; Gerund & Infinitive; Pengembangan · verb of perception (sedang berlangsung); Pengembangan · verb of perception (selesai utuh); Pengembangan · go + V-ing; Pengembangan · spend time + V-ing.

### Fokus `gerundInfinitive`

Sumber: Generator melalui [gerundSentences.ts](../src/grammar/gerundSentences.ts), [gerundSentenceData.ts](../src/grammar/gerundSentenceData.ts). Materi: [gerundSentences.ts#gerundGuide](../src/grammar/gerundSentences.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

Pilihan keluarga: `gerund` (Gerund), `infinitive` (To-infinitive), `contrast` (Perbandingan & makna), `advanced` (Bentuk lanjutan).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | presentSimple, presentPerfect, pastSimple, futureSimple | verbal, nominal | positive, negative, yesNoQuestion, whQuestion | 32 | 0 |
| enjoy | Generator | gerund | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |
| avoid | Generator | gerund | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |
| verbGerund | Generator | gerund | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |
| gerundSubject | Generator | gerund | presentSimple, presentPerfect, pastSimple, futureSimple | verbal, nominal | positive, negative, yesNoQuestion, whQuestion | 32 | 0 |
| gerundComplement | Generator | gerund | presentSimple, presentPerfect, pastSimple, futureSimple | nominal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |
| prepositionGerund | Generator | gerund | presentSimple, presentPerfect, pastSimple, futureSimple | nominal, verbal | positive, negative, yesNoQuestion, whQuestion | 32 | 0 |
| prepositionalTo | Generator | gerund | presentSimple, presentPerfect, pastSimple, futureSimple | verbal, nominal | positive, negative, yesNoQuestion, whQuestion | 32 | 0 |
| want | Generator | infinitive | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |
| infinitiveSubject | Generator | infinitive | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |
| verbInfinitive | Generator | infinitive | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |
| objectInfinitive | Generator | infinitive | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |
| purposeInfinitive | Generator | infinitive | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |
| adjectiveInfinitive | Generator | infinitive | presentSimple, presentPerfect, pastSimple, futureSimple | nominal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |
| complementInfinitive | Generator | infinitive | presentSimple, presentPerfect, pastSimple, futureSimple | nominal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |
| nounInfinitive | Generator | infinitive | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |
| tooEnough | Generator | infinitive | presentSimple, presentPerfect, pastSimple, futureSimple | nominal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |
| bothForms | Generator | contrast | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |
| wouldLike | Generator | contrast | presentSimple | verbal | positive, negative, yesNoQuestion, whQuestion | 4 | 0 |
| stopMeaning | Generator | contrast | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |
| rememberMeaning | Generator | contrast | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |
| tryMeaning | Generator | contrast | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |
| forgetMeaning | Generator | contrast | presentSimple, pastSimple, futureSimple | verbal | negative, positive, yesNoQuestion, whQuestion | 9 | 0 |
| regretMeaning | Generator | contrast | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |
| meanMeaning | Generator | contrast | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |
| goOnMeaning | Generator | contrast | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |
| needPassive | Generator | contrast | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |
| negativeInfinitive | Generator | advanced | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive | 4 | 0 |
| negativeGerund | Generator | advanced | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive | 4 | 0 |
| passiveNonfinite | Generator | advanced | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |
| perfectNonfinite | Generator | advanced | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |
| continuousInfinitive | Generator | advanced | presentSimple, pastSimple | verbal | positive, negative, yesNoQuestion, whQuestion | 8 | 0 |
| perfectPassive | Generator | advanced | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion, whQuestion | 16 | 0 |

## Passive Voice (`passiveVoice`)

Susun pasif dasar (be + V3), modal passive, get-passive, dan reporting passive; transformasi aktif-pasif penuh juga tersedia pada Latihan Tense.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): Dasar · fokus dan perubahan peran; Dasar · tense dan agreement ada pada be; Dasar · negatif, pertanyaan, dan pelaku; Pengembangan · continuous, perfect, dan modal; Pengembangan · get-passive dan causative; Pengembangan · stative passive dan preposisi pasangan; Pengembangan · objek tidak langsung sebagai subjek pasif; Lanjutan · reporting passive dengan it; Lanjutan · reporting passive dengan subjek.

Sumber isian: [basics/topicExpansion.ts](../src/grammar/basics/topicExpansion.ts) (24). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Dasar · be + V3; Dasar · agreement dalam passive; Dasar · Past Simple passive; Dasar · negasi passive; Dasar · pertanyaan passive; Pengembangan · continuous passive; Pengembangan · perfect passive; Pengembangan · future passive; Pengembangan · modal passive; Dasar · by + pelaku; Dasar · alat tindakan; Dasar · pelaku boleh dihilangkan; Pengembangan · get-passive; Lanjutan · reporting passive: it; Lanjutan · reporting passive: subjek; Lanjutan · kejadian sebelum laporan; Lanjutan · kegiatan sedang berlangsung; Lanjutan · perfect passive infinitive; Dasar · verb yang bisa dipasifkan; Pengembangan · stative passive (keadaan); Pengembangan · stative passive + preposisi; Pengembangan · objek tidak langsung sebagai subjek pasif.

### Fokus `passiveVoice`

Sumber: Generator melalui [passiveVoiceSentences.ts](../src/grammar/passiveVoiceSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | presentSimple, presentContinuous, presentPerfect, pastSimple, futureSimple | passive | positive, negative, yesNoQuestion | 15 | 0 |
| corePassive | Generator | - | presentSimple, presentContinuous, presentPerfect, pastSimple, futureSimple | passive | positive, negative, yesNoQuestion | 15 | 0 |
| modalPassive | Generator | - | presentSimple | passive | positive, negative, yesNoQuestion | 3 | 0 |
| getPassive | Generator | - | presentSimple, pastSimple, futureSimple | passive | positive, negative, yesNoQuestion | 9 | 0 |
| reportingPassive | Generator | - | presentSimple, pastSimple | passive | positive | 2 | 0 |

Kaitan Latihan Tense: **transformation**, 31 kombinasi umum; 45 bila kombinasi langka disertakan. Ini bukan fokus khusus untuk seluruh aturan topik.

## Causative Verbs (`causatives`)

Bank have/get/make/let; cakupan tense/jenis/bentuk mengikuti item, bukan perkalian semua filter.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): Have + orang + V1; Get + orang + to V1; Have atau get + benda + V3; Make, let, help & bentuk pasif (be made to V1).

Sumber isian: [basics/extended.ts](../src/grammar/basics/extended.ts) (10), [basics/curated.ts](../src/grammar/basics/curated.ts) (7). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Passive of Make · be made to + V1; Passive of Let · be allowed to + V1; Have + object + V3 (Irregular V3); Continuous Causative · having + object + V3; Get + person + to V1 (membujuk/mengusahakan); Have + person + V1 (meminta/menugaskan); Make + person + V1 (menyebabkan reaksi); Let + person + V1 (mengizinkan); Get + object + V3 (mengurus layanan); Have + object + V3 (kejadian tak diinginkan); Causative Verbs.

### Fokus `causatives`

Sumber: Bank melalui [structureSentences.ts](../src/grammar/structureSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Bank | - | presentSimple, pastSimple | verbal | positive, negative, yesNoQuestion | 6 | 0 |
| havePerson | Bank | - | presentSimple, pastSimple | verbal | positive, negative, yesNoQuestion | 6 | 0 |
| getPerson | Bank | - | presentSimple, pastSimple | verbal | positive, negative, yesNoQuestion | 6 | 0 |
| haveThingDone | Bank | - | presentSimple, pastSimple | verbal | positive, negative, yesNoQuestion | 6 | 0 |
| makeLetPerson | Bank | - | presentSimple, pastSimple | verbal | positive, negative, yesNoQuestion | 6 | 0 |

## Used to, Would & Be Used to (`habits`)

Bank susun used to/be used to/get used to; would untuk kebiasaan masih pada isian.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): used to + V1; would + V1 vs used to + V1; be used to + V-ing / kata benda; Bentuk negatif & tanya (used to); Get used to: proses menjadi terbiasa.

Sumber isian: [basics/engine.ts](../src/grammar/basics/engine.ts) (16). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Kebiasaan masa lalu · used to + V1; Terbiasa dengan · be used to + V-ing; Keadaan masa lalu · used to + V1; Negatif masa lalu · didn't use to + V1; Pertanyaan masa lalu · Did + S + use to + V1?; Terbiasa dengan kata benda · be used to + noun; Bentuk verb setelah be used to · V-ing; Bentuk verb setelah used to · V1; Proses beradaptasi · get used to + V-ing; Proses beradaptasi · getting used to + noun; Kebiasaan berulang masa lalu · would + V1; Keadaan masa lalu (State) · used to (bukan would); Keadaan masa lalu (State) · used to be (bukan would be); Sulit terbiasa · cannot get used to + V-ing; Kebiasaan sekarang vs masa lalu · usually vs used to; Benda digunakan untuk · be used to + V1 (pasif dari use).

### Fokus `habits`

Sumber: Bank melalui [structureSentences.ts](../src/grammar/structureSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Bank | - | presentSimple, pastSimple | verbal, nominal | positive, negative, yesNoQuestion | 12 | 0 |
| usedToPast | Bank | - | pastSimple | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| beUsedTo | Bank | - | presentSimple, pastSimple | nominal | positive, negative, yesNoQuestion | 6 | 0 |
| getUsedTo | Bank | - | presentSimple, pastSimple | verbal | positive, negative, yesNoQuestion | 6 | 0 |

## Adjectives & Adverbs (`adjectives`)

Susun frequency adverbs (usually/often/always), manner adverbs (-ly), dan urutan adjective; pola adjective/adverb lain tetap pada isian.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): Word order (OSASCOMP), too/enough & so/such; Posisi adverbs of frequency; Adjective vs Adverb (-ly) & posisi manner; Irregular Adverb & pasangan berbeda makna; Adjective -ed vs -ing.

Sumber isian: [basics/engine.ts](../src/grammar/basics/engine.ts) (23), [basics/extended.ts](../src/grammar/basics/extended.ts) (8), [basics/curated.ts](../src/grammar/basics/curated.ts) (3). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Adverb (-ly) · menerangkan kata kerja; Adverb (-ily) · menerangkan kata kerja; Adjective · menerangkan kata benda; Adjective · setelah linking verb; Adverb tidak beraturan · good → well; Adjective · setelah linking verb (look); Adverb tanpa -ly · hard; Adverb tanpa -ly · fast; Adjective -ed · perasaan orang; Adjective -ing · sifat penyebab; Adverbs of frequency; Enough; Too + adjective; Adjective order; Adjective order · Size + Color + Material; So vs Such · so + adjective/adverb; So vs Such · such + (a/an) + adj + noun; Adverb bentuk sama vs -ly · late vs lately; Adverb bentuk sama vs -ly · near vs nearly; Adjectives & Adverbs.

### Fokus `frequencyAdverbs`

Sumber: Generator melalui [frequencySentences.ts](../src/grammar/frequencySentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | presentSimple, presentPerfect, pastSimple, pastPerfect, futureSimple, futurePerfect | verbal, nominal | positive, negative, yesNoQuestion | 36 | 0 |
| usually | Generator | - | presentSimple, presentPerfect, pastSimple, pastPerfect, futureSimple, futurePerfect | verbal, nominal | positive, negative, yesNoQuestion | 36 | 0 |
| often | Generator | - | presentSimple, presentPerfect, pastSimple, pastPerfect, futureSimple, futurePerfect | verbal, nominal | positive, negative, yesNoQuestion | 36 | 0 |
| always | Generator | - | presentSimple, presentPerfect, pastSimple, pastPerfect, futureSimple, futurePerfect | verbal, nominal | positive, negative, yesNoQuestion | 36 | 0 |
| mannerAdverb | Generator | - | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 12 | 0 |
| adjectiveOrder | Generator | - | presentSimple, pastSimple, futureSimple | verbal, nominal | positive, negative, yesNoQuestion | 18 | 0 |

## Comparatives & Superlatives (`comparatives`)

Susun comparative/superlative dari data pembanding; cakupan isian lebih luas daripada dua pola susun.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): Comparative (... than); Superlative (the ... in / of); Irregular (Tidak beraturan); Perubahan ejaan; Modifiers (much/far), The ... the ... & the same as.

Sumber isian: [basics/engine.ts](../src/grammar/basics/engine.ts) (20), [basics/extended.ts](../src/grammar/basics/extended.ts) (4), [basics/curated.ts](../src/grammar/basics/curated.ts) (5). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Comparative · 1 suku kata (-er); Comparative · konsonan ganda (-er); Comparative · akhiran -y (-ier); Superlative · 1 suku kata (-est); Superlative · akhiran -y (-iest); Superlative · konsonan ganda (-est); Comparative · kata panjang (more); Superlative · kata panjang (most); Comparative tidak beraturan · good; Superlative tidak beraturan · good; Comparative tidak beraturan · bad; Superlative tidak beraturan · bad; Comparative tidak beraturan · far; Superlative tidak beraturan · far; Comparative modifier · much / far + comparative; Double comparative · The + comparative ..., the + comparative ...; The same ... as (bukan like/than); Preposisi setelah Superlative · in (tempat/kelompok) vs of (periode/jumlah); Comparatives & Superlatives.

### Fokus `comparisons`

Sumber: Generator melalui [comparisonSentences.ts](../src/grammar/comparisonSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | presentSimple, pastSimple, futureSimple | nominal | positive, negative, yesNoQuestion | 9 | 0 |
| comparative | Generator | - | presentSimple, pastSimple, futureSimple | nominal | positive, negative, yesNoQuestion | 9 | 0 |
| superlative | Generator | - | presentSimple, pastSimple, futureSimple | nominal | positive, negative, yesNoQuestion | 9 | 0 |

## Prepositions (`prepositions`)

Susun preposisi waktu (at/on/in/tanpa preposisi) dan preposisi tempat (at/on/in); durasi, arah, dan pasangan tetap masih ditangani bank isian.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): in / on / at · on time vs in time; in / on / at (Tempat); for vs since vs during · by vs until; Fungsi: with, for, of, from; Verb + preposition dalam pertanyaan; Waktu tanpa in/on/at.

Sumber isian: [basics/engine.ts](../src/grammar/basics/engine.ts) (35), [basics/extended.ts](../src/grammar/basics/extended.ts) (5), [basics/curated.ts](../src/grammar/basics/curated.ts) (9). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Waktu · Hari; Waktu · Bulan; Waktu · Tahun; Waktu · Jam / titik waktu; Waktu · Tanpa preposisi; Tempat · di dalam; Tempat · permukaan; Tempat · titik lokasi (at); Arah/penerima · to vs for; Tujuan/manfaat · to vs for; Adjective + Preposition · good at; Adjective + Preposition · afraid of; Adjective + Preposition · responsible for; Batas tenggat (by) vs durasi berlangsung (until); During + noun vs While + clause vs For + duration; On time (tepat jadwal) vs In time (masih sempat); In time (for / to V1) · cukup awal / masih sempat; Noun + Preposition · solution to / reason for / increase in; Durasi dan titik awal; Kata depan setelah interested.

### Fokus `timePrepositions`

Sumber: Generator melalui [timePrepositionSentences.ts](../src/grammar/timePrepositionSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | presentSimple, presentPerfect, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 12 | 0 |
| timeClock | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| timeDay | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| timePeriod | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| timeBare | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| placeAt | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| placeOn | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| placeIn | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| timeFor | Generator | - | presentPerfect | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| timeSince | Generator | - | presentPerfect | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| timeBy | Generator | - | futureSimple | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| timeDuring | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| placeUnder | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| placeBehind | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| placeBetween | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| placeNextTo | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| placeTo | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| placeInto | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| placeOutOf | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| placeAcross | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| placeThrough | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| meansBy | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| meansWith | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| purposeFor | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| relationOf | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| relationFrom | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| phraseHome | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| phraseWork | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| phraseOnTime | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| phraseAdvance | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| phraseMistake | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| phraseFront | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |

## Dependent Prepositions (`dependentPrepositions`)

Hanya Susun kalimat (tanpa bank isian): verb/adjective/noun + preposisi, preposisi + V-ing, verb + objek + preposisi, dan pasangan yang sering tertukar pada Present/Past/Future Simple P/N/Q. Preposisi disembunyikan pada cue. Soal isian pasangan tetap lama tetap berada di topik prepositions.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): Verb + preposisi; Adjective + preposisi; Noun + preposisi; Preposisi + V-ing; Verb + objek + preposisi; Pasangan yang sering tertukar.

Sumber isian: . Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: .

### Fokus `dependentPrepositions`

Sumber: Bank melalui [dependentPrepositionSentences.ts](../src/grammar/dependentPrepositionSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| verbPrep | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| adjectivePrep | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| nounPrep | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| prepGerund | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| verbObjectPrep | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| contrast | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |

## Conjunctions (`conjunctions`)

Bank penghubung yang dipilih dan generator because tanpa pola; batas bentuk klausa mengikuti jalur yang digunakan.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): Pertentangan: but vs although vs despite / in spite of; Sebab, Akibat & Tujuan: because vs because of/due to · so vs so that; Syarat & Konjungsi Berpasangan; Waktu: while vs until; When, before, after; Urutan klausa dan koma; Transitions & tanda baca: therefore, however, otherwise.

Sumber isian: [basics/engine.ts](../src/grammar/basics/engine.ts) (18), [basics/extended.ts](../src/grammar/basics/extended.ts) (4), [basics/structures.ts](../src/grammar/basics/structures.ts) (3), [basics/curated.ts](../src/grammar/basics/curated.ts) (5), [basics/topicExpansion.ts](../src/grammar/basics/topicExpansion.ts) (5). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Pertentangan setara · but; Pertentangan bertingkat · although; Sebab / alasan · because; Akibat / hasil · so; Syarat · if; Syarat negatif · unless; Batas waktu · until; Kejadian bersamaan · while; Pilihan · or; Despite / In spite of + noun/V-ing (vs Although + klausa); Because of / Due to + noun (vs Because + klausa); Klausa tujuan · so that + S + can/could/will/would; Correlative conjunction · not only ... but also; Before; After; When; Conjunctions; Pengembangan · transition akibat (therefore); Pengembangan · transition pertentangan (however); Pengembangan · transition syarat negatif (otherwise); Pengembangan · transition akibat (consequently); Pengembangan · preposition vs transition.

### Fokus `reasonClause`

Sumber: Campuran melalui [reasonSentences.ts](../src/grammar/reasonSentences.ts), [structureSentences.ts](../src/grammar/structureSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | presentSimple, pastSimple | verbal | positive | 2 | 0 |
| because | Bank | - | presentSimple, pastSimple | verbal | positive, negative, yesNoQuestion | 6 | 0 |
| so | Bank | - | presentSimple, pastSimple | verbal | positive, negative, yesNoQuestion | 6 | 0 |
| when | Bank | - | presentSimple, pastSimple | verbal | positive, negative, yesNoQuestion | 6 | 0 |
| while | Bank | - | presentSimple, pastSimple | verbal | positive, negative, yesNoQuestion | 6 | 0 |
| before | Bank | - | presentSimple, pastSimple | verbal | positive, negative, yesNoQuestion | 6 | 0 |
| after | Bank | - | presentSimple, pastSimple | verbal | positive, negative, yesNoQuestion | 6 | 0 |
| until | Bank | - | presentSimple, pastSimple | verbal | positive, negative, yesNoQuestion | 6 | 0 |
| although | Bank | - | presentSimple, pastSimple | verbal | positive, negative, yesNoQuestion | 6 | 0 |

## Linking Words & Transitions (`transitions`)

Hanya Susun kalimat (tanpa bank isian): pilih penghubung antarkalimat (however, therefore, in addition, otherwise, ; however,) dan susun kalimat kedua pada Present/Past/Future Simple. Pemeriksa mengabaikan tanda baca; aturan koma dan titik koma diajarkan lewat instruksi dan penjelasan.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): However / nevertheless · pertentangan; Therefore / as a result / consequently · akibat; In addition / moreover / furthermore · tambahan; Otherwise · kalau tidak; Tanda baca: titik, titik koma, dan koma.

Sumber isian: . Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: .

### Fokus `transitions`

Sumber: Bank melalui [transitionSentences.ts](../src/grammar/transitionSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive | 3 | 0 |
| contrast | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive | 3 | 0 |
| result | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive | 3 | 0 |
| addition | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive | 3 | 0 |
| alternative | Generator | - | presentSimple, futureSimple | verbal | positive | 2 | 0 |
| semicolon | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive | 3 | 0 |

## Relative Clauses (`relatives`)

Generator sisipan who/which dan bank defining clause; tense pilihan pada generator sisipan berlaku pada klausa utama.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): who & preposition + whom (Orang); which dan that · quantifier + of whom/which; Pronoun objek boleh dihilangkan; Pronoun subjek wajib ditulis; whose (Kepemilikan), where (Tempat) & when (Waktu).

Sumber isian: [basics/engine.ts](../src/grammar/basics/engine.ts) (26), [basics/extended.ts](../src/grammar/basics/extended.ts) (5), [basics/structures.ts](../src/grammar/basics/structures.ts) (3), [basics/curated.ts](../src/grammar/basics/curated.ts) (5). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Klausa dengan koma · which; Superlatif & tak tentu · that; Benda tanpa koma · that / which; Orang · who; Kepemilikan · whose; Tempat · where; Preposition + which (formal); Preposition + whom (orang dalam posisi objek preposisi); Quantifier + of whom / of which; Relative adverb waktu · when; Sentential relative clause · , which (merujuk seluruh kejadian); Zero relative pronoun; Pronoun subjek wajib; Sisipan berkoma wajib pronoun; Relative Clauses.

### Fokus `relativeClause`

Sumber: Campuran melalui [relativeSentences.ts](../src/grammar/relativeSentences.ts), [structureSentences.ts](../src/grammar/structureSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | presentSimple, presentContinuous, presentPerfect, presentPerfectContinuous, pastSimple, pastContinuous, pastPerfect, pastPerfectContinuous, futureSimple, futureContinuous, futurePerfect, futurePerfectContinuous | verbal, nominal, passive | positive, negative, yesNoQuestion, whQuestion | 112 | 16 |
| who | Generator | - | presentSimple, presentContinuous, presentPerfect, presentPerfectContinuous, pastSimple, pastContinuous, pastPerfect, pastPerfectContinuous, futureSimple, futureContinuous, futurePerfect, futurePerfectContinuous | verbal, nominal, passive | positive, negative, yesNoQuestion, whQuestion | 112 | 16 |
| which | Generator | - | presentSimple, presentContinuous, presentPerfect, presentPerfectContinuous, pastSimple, pastContinuous, pastPerfect, pastPerfectContinuous, futureSimple, futureContinuous, futurePerfect, futurePerfectContinuous | verbal, nominal, passive | positive, negative, yesNoQuestion, whQuestion | 104 | 16 |
| definingSubject | Bank | - | presentSimple, pastSimple | verbal | positive | 2 | 0 |
| definingObject | Bank | - | presentSimple, pastSimple | nominal | positive | 2 | 0 |
| definingWhere | Bank | - | presentSimple, pastSimple | nominal | positive | 2 | 0 |
| definingWhose | Bank | - | presentSimple, pastSimple | verbal | positive | 2 | 0 |

## Participles & Reduced Clauses (`participles`)

Susun reduced relative aktif (V-ing) dan pasif (V3), klausa participle di awal kalimat, serta perfect participle (Having + V3).

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): Reduced relative clause · aktif (V-ing); Reduced relative clause · pasif (V3); Periksa makna dan predikat utama; Adverbial participle clauses (Alasan, Waktu & Urutan).

Sumber isian: [basics/extended.ts](../src/grammar/basics/extended.ts) (15). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Reduced passive clause; Reduced active clause; Passive meaning; Participle clause · alasan (V-ing di awal); Participle clause · kejadian bersamaan; Perfect participle · Having + V3 (selesai lebih dulu); Passive participle clause di awal (V3); Negative participle clause · Not + V-ing; Reduced adverbial clause · While + V-ing; Reduced time clause · After + V-ing; Conditional/Passive Participle · If/When + V3; Reduced relative clause · ciri aktif (V-ing); Reduced relative clause · ciri pasif (V3); Perfect passive participle · Having been + V3; With + noun + participle.

### Fokus `participles`

Sumber: Bank melalui [participleSentences.ts](../src/grammar/participleSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | presentSimple, pastSimple | verbal | positive | 2 | 0 |
| reducedActive | Generator | - | presentSimple, pastSimple | verbal | positive | 2 | 0 |
| reducedPassive | Generator | - | presentSimple, pastSimple | verbal | positive | 2 | 0 |
| adverbialParticiple | Generator | - | presentSimple, pastSimple | verbal | positive | 2 | 0 |
| perfectParticiple | Generator | - | pastSimple | verbal | positive | 1 | 0 |

## Noun Clauses (`nounClauses`)

Susun that-clause, whether/if, dan wh-clause dengan urutan pernyataan pada tiga Simple tense; mandative subjunctive tetap pada isian.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): Fungsi seluruh klausa; That clause; Pertanyaan tidak langsung (Embedded question); Whether / if: apakah; What, whatever, whoever; Question words + to-infinitive; Lanjutan · mandative subjunctive; Lanjutan · negasi, passive, dan perbedaan makna.

Sumber isian: [basics/extended.ts](../src/grammar/basics/extended.ts) (11), [basics/topicExpansion.ts](../src/grammar/basics/topicExpansion.ts) (11). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Indirect question; Whether; What clause; Urutan kata dalam Noun Clause; That-clause sebagai subjek kalimat; What-clause sebagai subjek kalimat; Whether setelah preposisi (bukan if); Whether + to-infinitive; Whoever · siapa pun yang (subjek); Whatever · apa pun yang; How + adjective/adverb dalam Noun Clause; Pengembangan · question word + to-infinitive; Lanjutan · mandative subjunctive; Lanjutan · subjunctive be; Lanjutan · reporting verb lampau; Lanjutan · subjunctive negatif; Lanjutan · subjunctive passive; Lanjutan · suggest sebagai bukti; Lanjutan · demand + that-clause; Lanjutan · V1 tanpa s.

### Fokus `nounClauses`

Sumber: Generator melalui [nounClauseSentences.ts](../src/grammar/nounClauseSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| thatClause | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| whetherClause | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| whClause | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |

## Reported Speech (`reportedSpeech`)

Bank pernyataan, pertanyaan, dan permintaan/larangan; belum ada transformasi dinamis untuk seluruh konteks pelaporan.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): Pernyataan & pergeseran tense (backshift); Say dan tell; Pertanyaan yang dilaporkan; Permintaan dan larangan; Kata ganti, tempat, dan waktu; Reporting verbs dengan pola khusus.

Sumber isian: [basics/extended.ts](../src/grammar/basics/extended.ts) (17). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Reported statement; Tell + person; Say to + person; Reported questions; Reported Yes/No question · if / whether; Reported requests; Reported negative command · not to + V1; Tense backshift · Past Simple → Past Perfect; Modal backshift · will → would; Modal backshift · can → could; Perubahan keterangan waktu · tomorrow; Perubahan keterangan waktu · yesterday; Reporting verb · suggest + V-ing; Reporting verb · advise + person + to V1; Reporting verb · deny + V-ing; Reporting verb · apologize for + V-ing; Reporting verb · remind + person + to V1.

### Fokus `reportedSpeech`

Sumber: Bank melalui [structureSentences.ts](../src/grammar/structureSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Bank | - | presentSimple, pastSimple | verbal | negative, positive | 3 | 0 |
| reportedStatement | Bank | - | pastSimple | verbal | positive | 1 | 0 |
| reportedQuestion | Bank | - | presentSimple, pastSimple | verbal | negative, positive | 2 | 0 |
| reportedRequest | Bank | - | pastSimple | verbal | positive, negative | 2 | 0 |

## Conditionals (If) (`conditionals`)

Generator zero/first/second/third dengan pasangan situasi terkurasi; tense internal pada penjadwalan bukan tense kedua klausa.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): Zero Conditional (Fakta & Kebiasaan); First Conditional & konektor syarat (in case, as long as); Second Conditional (Pengandaian Kini / Mendatang); Third Conditional (Pengandaian Masa Lalu); Mixed Conditional (Sebab Lampau, Hasil Sekarang); Urutan syarat, hasil, dan koma; Progressive & implied conditionals.

Sumber isian: [basics/engine.ts](../src/grammar/basics/engine.ts) (20), [basics/extended.ts](../src/grammar/basics/extended.ts) (2), [basics/curated.ts](../src/grammar/basics/curated.ts) (7), [basics/topicExpansion.ts](../src/grammar/basics/topicExpansion.ts) (3). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Zero Conditional · fakta ilmiah; Zero Conditional · fakta umum; First Conditional · rencana/kemungkinan nyata; First Conditional · klausa If; First Conditional · klausa hasil; Second Conditional · pengandaian masa kini; Second Conditional · klausa If (V2); Second Conditional · If I were you; Second Conditional · klausa hasil; Third Conditional · penyesalan masa lalu; Third Conditional · klausa If (had + V3); Third Conditional · klausa hasil; Mixed Conditional · sebab lampau, akibat sekarang; In case (antisipasi/persiapan) vs If (syarat setelah kejadian); Syarat tegas · as long as / provided that; Conditionals (If); Pengembangan · progressive conditional; Pengembangan · implied condition (Without…); Pengembangan · implied condition (but…).

### Fokus `conditionals`

Sumber: Generator melalui [focusedSentences.ts](../src/grammar/focusedSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | Mengikuti jenis conditional | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| zero | Generator | - | Mengikuti jenis conditional | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| first | Generator | - | Mengikuti jenis conditional | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| second | Generator | - | Mengikuti jenis conditional | verbal | positive, negative, yesNoQuestion | 3 | 0 |
| third | Generator | - | Mengikuti jenis conditional | verbal | positive, negative, yesNoQuestion | 3 | 0 |

## Wishes & Unreal Past (`wishes`)

Bank wish sekarang/lampau dan would rather/high time; bentuk lampau dapat menyatakan makna tidak nyata sekarang.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): Dasar · wish / if only untuk keadaan sekarang; Dasar · kemampuan, harapan, dan keinginan formal; Pengembangan · penyesalan atas masa lalu; Pengembangan · wish + would untuk perubahan; Pengembangan · it's time / high time; Lanjutan · would rather dan pelaku tindakan; Lanjutan · as if / as though.

Sumber isian: [basics/topicExpansion.ts](../src/grammar/basics/topicExpansion.ts) (16). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Dasar · wish untuk keadaan sekarang; Dasar · wish + were / was; Dasar · kemampuan yang diinginkan; Pengembangan · penyesalan masa lalu; Pengembangan · wish + Past Perfect negatif; Pengembangan · perubahan yang diinginkan; Pengembangan · harapan perubahan negatif; Dasar · hope untuk kemungkinan masa depan; Pengembangan · it's high time; Pengembangan · it's time; Pengembangan · would rather: pelaku sama; Lanjutan · would rather: pelaku berbeda; Lanjutan · would rather untuk masa lalu; Lanjutan · as if: tidak dianggap nyata; Lanjutan · as if: kemungkinan nyata; Lanjutan · wish to: keinginan formal.

### Fokus `wishes`

Sumber: Bank melalui [structureSentences.ts](../src/grammar/structureSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Bank | - | pastSimple | verbal, nominal | positive, negative | 3 | 0 |
| wishPresent | Bank | - | pastSimple | verbal, nominal | positive | 2 | 0 |
| wishPast | Bank | - | pastSimple | verbal | positive, negative | 2 | 0 |
| wouldRatherTime | Bank | - | pastSimple | verbal | positive | 1 | 0 |

## Inversion & Emphasis (`inversion`)

Susun negative adverbial (Never/Rarely/Seldom), Not only … but also, dan It-cleft; conditional inversion dan pola lain tetap pada isian.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): Negative adverbials (Never, Seldom, Rarely, Little); Not only & Under no circumstances; Only then, Only after … & Not until …; Hardly … when & No sooner … than; Conditional Inversion, Cleft Sentences & Emphatic Do.

Sumber isian: [basics/extended.ts](../src/grammar/basics/extended.ts) (16). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Negative adverbial · Never; Negative adverbial · Not only; Only then; Negative adverbial · Seldom / Rarely; Hardly ... when (Past Perfect inversion); No sooner ... than; Negative adverbial · Little did + S + V1; Only after + clause → inversi di klausa utama; Not until ... → inversi di klausa utama; Under no circumstances; Conditional Inversion · Type 3 (Had + S + V3); Conditional Inversion · Type 1 (Should + S + V1); Conditional Inversion · Type 2 (Were + S); It-Cleft Sentence · penekanan pelaku; What-Cleft Sentence (Pseudo-cleft); Emphatic Do / Does / Did.

### Fokus `inversion`

Sumber: Generator melalui [inversionSentences.ts](../src/grammar/inversionSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | presentSimple, presentPerfect, pastSimple | verbal | positive | 3 | 0 |
| negativeAdverbial | Generator | - | presentSimple, presentPerfect, pastSimple | verbal | positive | 3 | 0 |
| notOnly | Generator | - | presentSimple, presentPerfect, pastSimple | verbal | positive | 3 | 0 |
| cleftEmphasis | Generator | - | presentSimple, pastSimple | verbal | positive | 2 | 0 |

## Ellipsis & Substitution (`ellipsis`)

Susun respons singkat So/Neither, substitusi klausa so/not, substitusi one/ones, serta elipsis setelah auxiliary/modal/to.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): Dasar · so + auxiliary + subjek; Dasar · neither / nor dan not … either; Dasar · so / not menggantikan isi klausa; Dasar · one / ones menggantikan countable nouns; Pengembangan · ellipsis setelah auxiliary atau modal; Pengembangan · ellipsis setelah to; Pengembangan · penghilangan setelah and, but, or; Lanjutan · so do I berbeda dari so I do.

Sumber isian: [basics/topicExpansion.ts](../src/grammar/basics/topicExpansion.ts) (19). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Dasar · persetujuan positif; Dasar · persetujuan dengan be; Pengembangan · persetujuan perfect; Pengembangan · persetujuan lampau; Dasar · persetujuan negatif; Pengembangan · persetujuan negatif lampau; Dasar · negatif dengan either; Dasar · so menggantikan klausa; Dasar · harapan negatif; Dasar · one untuk noun tunggal; Dasar · ones untuk noun jamak; Pengembangan · pengganti jamak tanpa penjelas; Pengembangan · pengganti uncountable noun; Pengembangan · ellipsis setelah to; Pengembangan · ellipsis setelah auxiliary; Pengembangan · ellipsis setelah modal; Pengembangan · subjek bersama; Lanjutan · batas penghilangan; Lanjutan · persetujuan atau konfirmasi.

### Fokus `ellipsis`

Sumber: Bank melalui [ellipsisSentences.ts](../src/grammar/ellipsisSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | presentSimple, pastSimple | verbal | positive | 2 | 0 |
| soNeither | Generator | - | presentSimple, pastSimple | verbal | positive | 2 | 0 |
| substitutionSoNot | Generator | - | presentSimple | verbal | positive | 1 | 0 |
| substitutionOne | Generator | - | presentSimple, pastSimple | verbal | positive | 2 | 0 |
| auxiliaryEllipsis | Generator | - | presentSimple, pastSimple | verbal | positive | 2 | 0 |

## Collocations & Chunks (`collocations`)

Susun kalimat pasangan kata alami (make vs do, take & have, ungkapan umum, raise/rise, set/sit, lay/lie) dengan verb disembunyikan pada cue di tiga Simple tense.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): make + hasil / keputusan / kemajuan; do + tugas / aktivitas / bantuan; take + tindakan / jeda / tanggung jawab; Ungkapan penting lainnya; Chunks untuk merespons; Common Verbs in Context · get; Common Verbs in Context · have, take, go; Verb sering tertukar: raise/rise, set/sit, lay/lie.

Sumber isian: [basics/engine.ts](../src/grammar/basics/engine.ts) (20), [basics/curated.ts](../src/grammar/basics/curated.ts) (13), [basics/topicExpansion.ts](../src/grammar/basics/topicExpansion.ts) (3). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Collocation · give feedback; Collocation · make a decision; Collocation · make progress; Collocation · pay attention; Collocation · gain experience; Collocation · take responsibility; Collocation · make a mistake; Collocation · do homework/assignments; Collocation · do someone a favor; Collocation · do your best; Collocation · make an effort; Collocation · take a break; Collocation · take notes; Collocation · take a risk; Collocation · keep a promise; Collocation · catch a cold; Collocation · save time; Collocation · break a habit; Collocation · reach/achieve a goal; Collocation · meet a deadline; Collocations & Chunks; Pengembangan · verb sering tertukar (raise vs rise); Pengembangan · verb sering tertukar (lay vs lie).

### Fokus `collocations`

Sumber: Generator melalui [collocationSentences.ts](../src/grammar/collocationSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| makeDo | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| takeHave | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| highFrequency | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| troublesomeVerbs | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |

## Phrasal Verbs & Everyday Expressions (`phrasalVerbs`)

Susun phrasal verb separable (objek noun atau pronoun di tengah) dan inseparable/three-word pada tiga Simple tense verbal P/N/Q. Ungkapan harian lain tetap pada isian.

Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts) (ID/EN).

Aturan materi (ID): Figure out dan find out (Separable); Inseparable & Three-Word Phrasal Verbs; Run out of + benda; Go ahead; Be into dan be up to; Be about to + V1.

Sumber isian: [basics/extended.ts](../src/grammar/basics/extended.ts) (14), [basics/curated.ts](../src/grammar/basics/curated.ts) (7). Pemeriksa: [basics/engine.ts#checkBasicsAnswer](../src/grammar/basics/engine.ts).

Aturan pada bank isian: Separable phrasal verb · pronoun di tengah; Inseparable phrasal verb · look after; Phrasal verb · put off (menunda); Phrasal verb · call off (membatalkan); Phrasal verb · give up + V-ing (berhenti / menyerah); Phrasal verb · look up (mencari informasi di kamus/daftar); Three-word phrasal verb · look forward to + V-ing; Three-word phrasal verb · put up with (mentoleransi); Three-word phrasal verb · come up with (menemukan ide/solusi); Intransitive phrasal verb · break down (mogok/rusak); Three-word phrasal verb · get along with (akrab/rukun); Three-word phrasal verb · cut down on (mengurangi konsumsi); Phrasal verb · bring up (mengangkat topik / membesarkan anak); Phrasal verb · set up (mendirikan / mengatur); Phrasal Verbs & Everyday Expressions.

### Fokus `phrasalVerbs`

Sumber: Generator melalui [phrasalVerbSentences.ts](../src/grammar/phrasalVerbSentences.ts). Materi: [basics/topicGuidesEn.ts#getBasicsTopicGuide](../src/grammar/basics/topicGuidesEn.ts). Pemeriksa: [check/index.ts#checkAnswer](../src/grammar/check/index.ts).

| Pola | Sumber | Keluarga/fungsi | Tense yang dapat dipilih | Jenis | Bentuk | Kombinasi filter | Tambahan langka |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (tanpa pola) | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| separableNoun | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| separablePronoun | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
| inseparable | Generator | - | presentSimple, pastSimple, futureSimple | verbal | positive, negative, yesNoQuestion | 9 | 0 |
