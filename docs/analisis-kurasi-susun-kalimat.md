# Analisis Kurasi Lanjutan — Sentence Building (Susun Kalimat)

Audit lanjutan pada **13 Desember 2026** setelah Fase 1–3 selesai di Latihan Tense. Pemeriksaan mencakup:
1. **Latihan Tense (General Tenses)** — sisa kombinasi yang masih terasa janggal atau kaku.
2. **24 Fokus Topik Grammar** — pemeriksaan seluruh generator fokus (`*Sentences.ts`).

---

## Ringkasan Cepat

- **Latihan Tense (pasca Fase 1–3):** masalah besar sudah nol, tetapi masih ada **7 pola janggal tingkat sedang–kecil** (terutama pasif bersubjek *indefinite* `A ...`, *punctual verb* di Future Continuous, tautologi kata benda, dan beberapa terjemahan Indonesia).
- **24 Fokus Topik Grammar:** **17 dari 24 topik sudah sangat rapi dan natural** (`passiveVoice`, `inversion`, `phrasalVerbs`, `determiners`, `questions`, `pronouns`, `articles`, `timePrepositions`, `comparisons`, `reasonClause`, `sentenceStructure`, `thereIt`, `habits`, `causatives`, `reportedSpeech`, `wishes`, `nounClauses`). Namun **7 topik masih punya kombinasi janggal/kurang idiomatik** — terutama **`quantifiers`**, **`gerundInfinitive`**, **`frequencyAdverbs`**, dan **`modals`**.

---

## Bagian A — Sisa Temuan di Latihan Tense

### 1. Subjek Pasif *Indefinite* Tunggal (`A ...` / `An ...`) — *Prioritas Tinggi*
Objek aktif yang memakai `a`/`an` langsung diangkat menjadi subjek pasif, sehingga terdengar kaku terutama bersama rutinitas (`every day`, `usually`):
- `A book is read by Emma every day.`
- `A picture is usually drawn by her.`
- `An email is not sent by Daniel every day.`
- `A bridge is built by James and Olivia.`
- `A truck is driven by my parents.`

**Saran kurasi:** Pada mode Passive, ubah artikel objek `a`/`an` → `the` (mis. `The book is read by Emma`, `The bridge is built by the workers`) atau pakai objek yang memang *definite*/jamak agar kalimat pasif jauh lebih alami.

### 2. Aksi Sesaat (*Punctual*) di Future Continuous (`will be + V-ing`) — *Prioritas Tinggi*
Saat ini `punctual: true` hanya memblokir Perfect Continuous, belum Future Continuous (`at 8 p.m. tomorrow`, `this time next week`):
- `The workers will be kicking the ball at 8 p.m. tomorrow.`
- `Nobody will be catching the ball.`
- `The phone will be working well at 8 p.m. tomorrow.` *(perangkat + Future Continuous terasa artifisial)*

**Saran kurasi:** Kecualikan aksi sesaat (`kick`, `throw`, `catch`, `open`, `close`, `start`, `give`, `buy`, `win`, `lose`, `leave`, `sign`, `return`, `answer`, `ask`, `choose`, `pay`) dari `futureContinuous` (dan idealnya juga dari `pastContinuous` untuk aksi instan seperti `win`/`lose`/`catch`/`find`).

### 3. Sisa Verb Kaku di Passive Voice — *Prioritas Sedang*
Beberapa verb aksi fisik ringan masih terasa seperti kalimat buku teks kaku saat dipasifkan dengan `by + pronoun` dan rutinitas:
- `The rope is not pulled by us.`
- `Is the ball thrown by the children on Mondays?`
- `The ball is not always kicked by Olivia.`
- `The door is often opened by us.`
- `The cart is not often pushed by the girl with the red bag.`
- `The museum is not usually visited by the boy with two dogs.`

**Saran kurasi:** Tandai `odd: true` untuk `pull`, `push`, `kick`, `throw`, `catch`, `visit` (masih tersisa ~44 verb pasif yang jauh lebih natural seperti `clean the room`, `cook dinner`, `repair the road`, `send an email`, `solve the problem`, `test the software`, dll.).

### 4. Tautologi & Ketidakcocokan Subjek–Objek — *Prioritas Sedang*
- **Pengulangan kata benda:** `The children near the door open the door.` (`near the door` + `open the door`).
- **Tanya `Where` pada subjek yang sudah menyebut lokasi:** `Where are the workers in the office carrying the boxes right now?`
- **Objek pakaian tunggal untuk subjek jamak:** `The students in this class are not wearing a jacket right now.` / `The workers in the office did not wear a jacket.` (terkesan satu jaket dipakai ramai-ramai).
- **Proyek besar + satu orang / durasi 1 pagi:**
  - `A bridge is not being built by Emma.` (membangun jembatan oleh satu individu)
  - `We have been building a bridge since 7 a.m.` / `Have Emma and James been repairing the road for two hours?`
- **Aktivitas dewasa/mandiri masih lolos ke `role: "child"`:**
  - `The children are preparing the meal right now.`
  - `The girl with the red bag has not been cooking dinner all day.`
  - `Where are the children spending the money right now?`
  - `Has the boy with two dogs been visiting the museum all day?`
  - `Has the boy with two dogs been calling a friend for two hours?` (`call a friend` lebih cocok dianggap *punctual* daripada durasi 2 jam).

**Saran kurasi:**
- Cegah kata benda di subjek berulang di objek (`door`/`window`).
- Blokir WH `Where` untuk subjek dengan `hasPlaceModifier`.
- Batasi `wear a jacket` untuk subjek tunggal (atau ubah objek jamak `jackets` jika subjek jamak).
- Tambahkan `adultOnly: true` pada `cook`, `prepare`, `plan`, `spend`, dan `punctual: true` pada `call`; khusus `build a bridge` / `repair the road` batasi subjek ke `the workers` / `the engineer` / `they` / `we`.

### 5. Pertanyaan Orang Pertama (`I`) di Verbal & Passive — *Prioritas Rendah (Opsional)*
Di Nominal sudah dibatasi, tapi di Verbal & Passive masih muncul:
- `What do I pull?` / `When am I throwing the ball?` / `Do I always finish the project?`
- `Is the project finished by me?` / `Why is the lesson explained by me?` / `Is the store being managed by me?`

**Saran kurasi:** Opsional — bisa dibatasi agar `I` di pertanyaan Verbal/Passive hanya muncul pada pola yang wajar, atau dibiarkan jika tetap ingin melatih inversi `Do I ...?` / `by me`.

### 6. Polesan Terjemahan Indonesia ([translation.ts](file:///D:/project/english/grammar-app/src/grammar/translation.ts)) — *Prioritas Sedang*
- `is being helpful` → **`sedang bersikap suka membantu`** (terasa berbelit; lebih alami **`sedang bersikap ringan tangan`** atau **`sedang berusaha membantu`**).
- Negatif Perfect Continuous → **`tidak terus ...`** (mis. *`Dia laki-laki tidak terus mengecat rumah itu sejak pukul tujuh pagi`*; bisa diperhalus menjadi **`tidak sedang terus ...`** atau **`belum terus ...`**).
- Future Simple + behavioral adjective positif → *`Why will my parents be nice?`* → **`Mengapa orang tua saya akan baik?`** (lebih jelas jika **`akan bersikap baik`** untuk behavioral adjective di Future Simple).

---

## Bagian B — Temuan di 24 Fokus Topik Grammar (`*Sentences.ts`)

### 1. `quantifiers` ([focusedSentences.ts](file:///D:/project/english/grammar-app/src/grammar/focusedSentences.ts)) — *Prioritas Tinggi (Aturan Grammar)*
- **`James and Olivia will need much time.`** — Dalam bahasa Inggris modern, `much` di kalimat **positif** tidak alami (seharusnya `a lot of time`; `much` lazim di negatif & tanya).
- **`Much sugar is not used.`** — Pasif dengan subjek `Much ...` di awal kalimat kaku; naturalnya `Not much sugar is used` atau aktif `They do not use much sugar`.
- **`A little time was not available.`** — `a little` di kalimat negatif terasa aneh secara semantik.
- **`The workers needed a few apples.`** — Pasangan subjek–objek agak random.

**Saran kurasi:** Batasi pola `much` ke `negative` & `yesNoQuestion` (jangan `positive` verbal atau subjek pasif `Much ... is not ...`), dan batasi `a few`/`a little` ke `positive` (atau kalimat aktif yang wajar).

### 2. `gerundInfinitive` ([gerundSentences.ts](file:///D:/project/english/grammar-app/src/grammar/gerundSentences.ts)) — *Prioritas Tinggi (Aturan Grammar)*
- **`He did not want to read some books.`** — Memakai **`some`** di kalimat **negatif** (seharusnya `any books` atau objek netral seperti `the book` / `books`).
- **`Does he love reading some books?`** — Hobi umum dengan `some books` terasa tidak alami (seharusnya `reading books` / `reading novels`).
- **`I will hope to see you soon.`** — `will hope` tidak idiomatik dalam bahasa Inggris (native memakai `I hope to see you soon`).
- **`Why have we wanted to buy a new book?`** — `want` + Present Perfect + `Why` + `we` terdengar artifisial.

**Saran kurasi:** Ganti objek `"some books"` menjadi `"books"` atau `"the book"`, dan kecualikan `hope` dari `futureSimple` (`will hope`).

### 3. `frequencyAdverbs` ([frequencySentences.ts](file:///D:/project/english/grammar-app/src/grammar/frequencySentences.ts)) — *Prioritas Tinggi*
- **`Will we usually drink coffee?`**
- **`Will Emma often have been ready?`**
- **`Will he usually have studied English?`**
- **`You had often been ready.`**

**Saran kurasi:** Adverb frekuensi (`usually`, `often`, `always`) paling alami di **`presentSimple`**, **`pastSimple`**, dan **`presentPerfect`**. Sebaiknya hapus `futureSimple`, `pastPerfect`, dan `futurePerfect` dari `FREQUENCY_TENSES` (atau minimal buang `futurePerfect` & `futureSimple`).

### 4. `modals` ([modalSentences.ts](file:///D:/project/english/grammar-app/src/grammar/modalSentences.ts)) — *Prioritas Sedang*
- **`I might have liked tea yesterday.`** / **`I must have known him yesterday.`** — Kata kerja preferensi/kenal (`like tea`, `know him`) dipasangkan dengan *past deduction + `yesterday`* terdengar aneh.
- **`Emma might not know the teacher tomorrow.`** — Stative `know` + `tomorrow` janggal.
- **`The students are not able to cook dinner now.`** — Kombinasi `students` + `cook dinner` + `be able to ... now` agak kaku.

**Saran kurasi:** Untuk fungsi `possibility` dan `deduction` (terutama *past modal + have + V3*), gunakan verb kejadian yang masuk akal untuk dugaan, misalnya `miss the bus`, `forget the keys`, `leave early`, `finish the work`, `stay at home`, bukan `like tea` / `know him yesterday`.

### 5. `relativeClause` ([relativeSentences.ts](file:///D:/project/english/grammar-app/src/grammar/relativeSentences.ts)) — *Prioritas Sedang*
- **`Had my bike, which Dad cleans every week, been working again all morning?`** — `working again` bentrok dengan durasi `all morning`.
- **`Why is my brother, who loves music, helped by the engineer?`** — Pasif `helped by the engineer` terasa dipaksakan.

**Saran kurasi:** Jangan gabungkan `object: "again"` dengan Perfect Continuous (`all morning` / `for two hours` / `for three hours by 5 p.m.`); pakai `object: "well"` saja untuk durasi.

### 6. `conditionals` ([focusedSentences.ts](file:///D:/project/english/grammar-app/src/grammar/focusedSentences.ts)) & `plurals` ([pluralSentences.ts](file:///D:/project/english/grammar-app/src/grammar/pluralSentences.ts)) — *Prioritas Rendah*
- `conditionals`: **`If it rains, will I stay home?`** — Pertanyaan Yes/No orang pertama (`will I ...?`) kurang natural; ganti ke `you`/`we`/`she`/`they`.
- `plurals`: **`Did we catch one mouse?`** / **`She wears three watches.`** — Pasangan `catch mouse` dan `wear watches` dalam jumlah 2–3 agak lucu secara makna; bisa diganti noun irregular/es lain yang lebih realistis (mis. `carry two boxes`, `buy three watches`, `see two mice`).

---

## Usulan Urutan Eksekusi (Jika Mau Dikerjakan)

1. **Batch 1 — Perbaikan Aturan Grammar di Fokus Topik (Dampak Paling Penting):**
   - `quantifiers` (`much` positif/pasif, `a little` negatif)
   - `gerundInfinitive` (`some books` di negatif/tanya, `will hope`)
   - `frequencyAdverbs` (buang tense Future/Past Perfect yang aneh)
   - `modals` (ganti pasangan verb untuk `possibility`/`deduction` masa lalu)
2. **Batch 2 — Poles Lanjutan Latihan Tense:**
   - Subjek pasif indefinite (`A ...` → `The ...`), blokir *punctual* di `futureContinuous`, tautologi `door`/`Where`, `wear a jacket` untuk jamak, `child` vs `cook`/`prepare`/`plan`/`spend`, dan polesan terjemahan Indonesia.
3. **Batch 3 — Minor & UX Kapitalisasi (Opsional):**
   - Rapikan `relativeClause` (`working again` + durasi), `conditionals` (`will I`), `plurals` (`wear watches` / `catch mouse`), plus *soft nudge* kapitalisasi jika diinginkan.
