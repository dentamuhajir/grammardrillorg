import { BASICS_LABELS } from "../labels";
import { TRANSITION_GUIDE_ID } from "./transitionGuides";
import { DEPENDENT_PREPOSITION_GUIDE_ID } from "./dependentPrepositionGuides";
import type { Locale } from "../../i18n";
import { ARTICLE_OVERRIDES, CURATED_QUESTIONS } from "./curated";
import { EXPANSION_GUIDES, EXPANSION_QUESTIONS } from "./topicExpansion";
import { EXTENDED_GUIDES, EXTENDED_QUESTIONS } from "./extended";
import { STRUCTURE_GUIDES, STRUCTURE_QUESTIONS } from "./structures";
import { QUESTION_GUIDE_ADDITIONS, QUESTION_PATTERN_QUESTIONS, type QuestionPattern } from "./questionPatterns";
import { GERUND_GUIDE_VISUALS, type GuideVisual } from "./guideVisuals";
import { MODAL_GUIDE_VISUALS, QUESTION_GUIDE_VISUALS } from "./foundationGuideVisuals";
import { CONDITIONAL_GUIDE_VISUALS, CONJUNCTION_GUIDE_VISUALS, RELATIVE_GUIDE_VISUALS } from "./clauseGuideVisuals";
import { ADJECTIVE_GUIDE_VISUALS, ARTICLE_GUIDE_VISUALS, PREPOSITION_GUIDE_VISUALS, PRONOUN_GUIDE_VISUALS, QUANTIFIER_GUIDE_VISUALS } from "./wordChoiceGuideVisuals";
import { COMPARATIVE_GUIDE_VISUALS, HABIT_GUIDE_VISUALS, PLURAL_GUIDE_VISUALS } from "./formsGuideVisuals";
import { CAUSATIVE_GUIDE_VISUALS, COLLOCATION_GUIDE_VISUALS, PHRASAL_GUIDE_VISUALS } from "./expressionGuideVisuals";

export type BasicsTopic = keyof typeof BASICS_LABELS;
export type BasicsFilter = BasicsTopic | "all";
export const NO_WORD = "∅";

export interface BasicsQuestion {
  id: string;
  topic: BasicsTopic;
  questionPattern?: QuestionPattern;
  rule: string;
  prompt: string;
  context?: string;
  cue?: string;
  hint: string;
  answer: string;
  acceptedAnswers?: readonly string[];
  explanation: string;
  /** Template feedback for generated questions; prompt and answer stay unchanged. */
  localizations?: Readonly<Record<Locale, { rule: string; hint: string; explanation: string }>>;
}

/** Explicit sound/article metadata avoids guessing pronunciation from spelling. */
const ROLES = [
  { noun: "doctor", article: "a" },
  { noun: "teacher", article: "a" },
  { noun: "engineer", article: "an" },
  { noun: "artist", article: "an" },
  { noun: "university student", article: "a" },
  { noun: "honest person", article: "an" },
];

const NOUNS: Array<{
  singular: string;
  plural: string;
  pluralCount: "two" | "three" | "five";
  reason: string;
}> = [
  { singular: "book", plural: "books", pluralCount: "two", reason: "Tambahkan -s pada book." },
  { singular: "desk", plural: "desks", pluralCount: "three", reason: "Tambahkan -s pada desk." },
  { singular: "box", plural: "boxes", pluralCount: "two", reason: "Kata berakhiran -x mendapat -es." },
  { singular: "bus", plural: "buses", pluralCount: "three", reason: "Kata berakhiran -s ini mendapat -es." },
  { singular: "baby", plural: "babies", pluralCount: "three", reason: "Konsonan + y berubah menjadi -ies." },
  { singular: "toy", plural: "toys", pluralCount: "two", reason: "Vokal + y cukup ditambah -s: toys." },
  { singular: "child", plural: "children", pluralCount: "two", reason: "Child memiliki bentuk jamak tidak beraturan: children." },
  { singular: "person", plural: "people", pluralCount: "five", reason: "Untuk menghitung orang dalam konteks ini, gunakan people." },
  { singular: "mouse", plural: "mice", pluralCount: "three", reason: "Mouse memiliki bentuk jamak tidak beraturan: mice." },
  { singular: "sheep", plural: "sheep", pluralCount: "five", reason: "Bentuk tunggal dan jamak sheep sama." },
];

/** Generate only curated, compatible combinations; no arbitrary phrase pairing. */
export function buildQuestionPool(): BasicsQuestion[] {
  const pool: BasicsQuestion[] = [];
  const add = (q: BasicsQuestion) => pool.push(q);

  // 1. Articles (a / an / the / - )
  const articleHint = "Ketik a, an, the, atau - jika tidak memerlukan artikel. Perhatikan bunyi awal kata dan apakah benda sudah spesifik.";
  function addArticle(question: BasicsQuestion) {
    return add({ ...question, ...ARTICLE_OVERRIDES[question.id] });
  }
  for (const name of ["Maya", "Rina"]) {
    for (const role of ROLES) {
      addArticle({
        id: `article-role-${name}-${role.noun}`,
        topic: "articles",
        rule: "A / an · bunyi awal",
        prompt: `${name} is ___ ${role.noun}.`,
        hint: `Perkenalkan profesi atau identitas orang ini untuk pertama kali. ${articleHint}`,
        answer: role.article,
        explanation: `Gunakan ${role.article} untuk menyebut satu ${role.noun} secara umum. A/an mengikuti bunyi awal: ${
          role.noun === "university student"
            ? "university dimulai dengan bunyi /y/, jadi a."
            : role.noun === "honest person"
              ? "h pada honest tidak dibunyikan, jadi an."
              : role.article === "an"
                ? "bunyi vokal memakai an."
                : "bunyi konsonan memakai a."
        }`,
      });
    }
  }
  for (const noun of ["book", "bag", "phone", "camera", "bicycle", "watch"]) {
    addArticle({
      id: `article-known-${noun}`,
      topic: "articles",
      rule: "The · sudah disebut",
      context: `I bought a ${noun} yesterday.`,
      prompt: `___ ${noun} I bought is expensive.`,
      hint: articleHint,
      answer: "the",
      explanation: `Gunakan the: ${noun} yang dimaksud sudah disebut dan diperjelas oleh “I bought”.`,
    });
  }
  for (const unique of [
    { key: "sun", prompt: "___ sun rises in the east.", label: "matahari (sun)" },
    { key: "moon", prompt: "___ moon looks very bright tonight.", label: "bulan (moon)" },
    { key: "sky", prompt: "Dark clouds covered ___ sky this afternoon.", label: "langit (sky)" },
  ]) {
    add({
      id: `article-unique-${unique.key}`,
      topic: "articles",
      rule: "The · satu-satunya (unik)",
      prompt: unique.prompt,
      hint: `Benda ini hanya ada satu di dunia atau lingkungan kita. ${articleHint}`,
      answer: "the",
      explanation: `Gunakan “the” untuk objek yang unik atau satu-satunya seperti ${unique.label}.`,
    });
  }
  for (const language of ["English", "Japanese", "Spanish", "French"]) {
    add({
      id: `article-language-${language}`,
      topic: "articles",
      rule: "Tanpa artikel · bahasa",
      prompt: `We speak ___ ${language} at home.`,
      hint: `Nama bahasa digunakan secara umum. ${articleHint}`,
      answer: NO_WORD,
      explanation: `Nama bahasa ${language} dalam penggunaan umum tidak memerlukan a, an, atau the (ketik -).`,
    });
  }
  for (const noun of ["Cats", "Dogs", "Birds", "Elephants"]) {
    add({
      id: `article-general-${noun}`,
      topic: "articles",
      rule: "Tanpa artikel · jamak umum",
      prompt: `___ ${noun.toLowerCase()} need water.`,
      hint: `Pernyataan ini membahas jenis hewan secara umum, bukan kelompok tertentu. ${articleHint}`,
      answer: NO_WORD,
      explanation: "Kata benda jamak yang membahas suatu jenis secara umum tidak memerlukan artikel (ketik -).",
    });
  }

  // 2. Prepositions (in / on / at / - )
  const prepHint = "Ketik in, on, at, atau - jika tidak memerlukan preposisi. Ingat: on = hari/permukaan, in = bulan/tahun/ruang, at = jam/titik lokasi.";
  const times: Array<{ values: string[]; answer: string; rule: string; reason: string; pattern: string }> = [
    { values: ["Monday", "Tuesday", "Wednesday", "Friday", "Sunday"], answer: "on", rule: "Hari", reason: "Gunakan on sebelum nama hari.", pattern: "The meeting is ___ $time." },
    { values: ["January", "April", "July", "December"], answer: "in", rule: "Bulan", reason: "Gunakan in sebelum nama bulan tanpa tanggal tertentu.", pattern: "The festival takes place ___ $time." },
    { values: ["2020", "2022", "2024"], answer: "in", rule: "Tahun", reason: "Gunakan in sebelum tahun.", pattern: "The shop opened ___ $time." },
    { values: ["nine o'clock", "7 a.m.", "noon", "midnight"], answer: "at", rule: "Jam / titik waktu", reason: "Gunakan at untuk jam atau titik waktu seperti noon dan midnight.", pattern: "The train leaves ___ $time." },
    { values: ["tomorrow", "next Monday", "next week", "next month"], answer: NO_WORD, rule: "Tanpa preposisi", reason: "Tomorrow serta ungkapan waktu dengan next tidak memakai in/on/at (ketik -).", pattern: "The meeting is ___ $time." },
  ];
  for (const group of times) {
    for (const time of group.values) {
      add({
        id: `prep-time-${time}`,
        topic: "prepositions",
        rule: `Waktu · ${group.rule}`,
        prompt: group.pattern.replace("$time", time),
        hint: prepHint,
        answer: group.answer,
        explanation: group.reason,
      });
    }
  }
  for (const place of ["box", "bag", "drawer"]) {
    add({
      id: `prep-inside-${place}`,
      topic: "prepositions",
      rule: "Tempat · di dalam",
      prompt: `The keys are ___ the ${place}.`,
      hint: `Kunci berada di bagian dalam ${place}, bukan di permukaannya. ${prepHint}`,
      answer: "in",
      explanation: "Gunakan in untuk posisi di dalam suatu ruang atau wadah.",
    });
  }
  for (const place of ["table", "desk", "shelf"]) {
    add({
      id: `prep-surface-${place}`,
      topic: "prepositions",
      rule: "Tempat · permukaan",
      prompt: `The book is ___ the ${place}.`,
      hint: `Buku terletak menyentuh permukaan atas ${place}. ${prepHint}`,
      answer: "on",
      explanation: "Gunakan on untuk benda yang berada di atas dan menyentuh permukaan.",
    });
  }
  for (const point of [
    { key: "bus-stop", prompt: "She is waiting ___ the bus stop.", label: "halte bus (titik lokasi)" },
    { key: "door", prompt: "Someone is knocking ___ the front door.", label: "pintu depan (titik lokasi)" },
    { key: "station", prompt: "Let's meet ___ the train station at five.", label: "stasiun kereta (titik temu)" },
    { key: "home", prompt: "We decided to stay ___ home this weekend.", label: "ungkapan tetap at home" },
  ]) {
    add({
      id: `prep-point-${point.key}`,
      topic: "prepositions",
      rule: "Tempat · titik lokasi (at)",
      prompt: point.prompt,
      hint: `Menunjuk ${point.label}. ${prepHint}`,
      answer: "at",
      explanation: `Gunakan “at” untuk titik lokasi spesifik atau ungkapan lokasi seperti ${point.label}.`,
    });
  }
  const advancedPreps: Array<{
    key: string;
    rule: string;
    hintDetail?: string;
    cue: string;
    prompt: string;
    answer: string;
    explanation: string;
  }> = [
    {
      key: "to-for-send",
      rule: "Arah/penerima · to vs for",
      cue: "to / for",
      prompt: "Please send this report ___ the manager.",
      answer: "to",
      explanation: "Gunakan “to” untuk menunjukkan arah perpindahan atau penerima langsung (send to).",
    },
    {
      key: "to-for-benefit",
      rule: "Tujuan/manfaat · to vs for",
      cue: "to / for",
      prompt: "I bought these flowers ___ my mother.",
      answer: "for",
      explanation: "Gunakan “for” ketika melakukan sesuatu demi manfaat atau untuk diberikan kepada seseorang (buy for).",
    },
    {
      key: "adj-good-at",
      rule: "Adjective + Preposition · good at",
      cue: "in / on / at",
      prompt: "My brother is really good ___ solving math problems.",
      answer: "at",
      explanation: "Untuk menyatakan keahlian dalam suatu bidang, gunakan “good at”.",
    },
    {
      key: "adj-afraid-of",
      rule: "Adjective + Preposition · afraid of",
      cue: "of / from / at",
      prompt: "Many children are afraid ___ the dark.",
      answer: "of",
      explanation: "Pasangan preposisi tetap untuk kata sifat takut adalah “afraid of”.",
    },
    {
      key: "adj-responsible-for",
      rule: "Adjective + Preposition · responsible for",
      cue: "for / to / of",
      prompt: "Our team is responsible ___ testing the new software.",
      answer: "for",
      explanation: "Gunakan “responsible for” untuk menyatakan tanggung jawab atas suatu tugas.",
    },
  ];
  for (const item of advancedPreps) {
    add({
      id: `prep-${item.key}`,
      topic: "prepositions",
      rule: item.rule,
      cue: item.cue,
      prompt: item.prompt,
      hint: `${item.hintDetail ? `${item.hintDetail} ` : ""}Perhatikan pasangan preposisi: for (durasi) vs since (titik awal), to (arah) vs for (manfaat), interested in, good at, atau responsible for.`,
      answer: item.answer,
      explanation: item.explanation,
    });
  }

  const habitQuestions: Array<{
    key: string;
    rule: string;
    hintDetail: string;
    cue: string;
    prompt: string;
    answer: string;
    accepted?: string[];
    explanation: string;
  }> = [
    {
      key: "used-to-past",
      rule: "Kebiasaan masa lalu · used to + V1",
      hintDetail: "Kebiasaan di masa lalu yang sekarang sudah tidak dilakukan lagi (diikuti V1).",
      cue: "used to / am used to",
      prompt: "I ___ wake up late, but now I wake up at 5 a.m.",
      answer: "used to",
      explanation: "Gunakan “used to + V1” untuk kebiasaan masa lalu yang sudah berhenti.",
    },
    {
      key: "be-used-to-ing",
      rule: "Terbiasa dengan · be used to + V-ing",
      hintDetail: "Sudah terbiasa dengan kondisi saat ini (perhatikan kata kerja sesudahnya berbentuk V-ing).",
      cue: "used to / am used to",
      prompt: "After living here for two years, I ___ driving in heavy traffic.",
      answer: "am used to",
      explanation: "Jika diikuti V-ing (driving) dan bermakna “sudah terbiasa”, gunakan “be used to” (am used to).",
    },
    {
      key: "used-to-state-live",
      rule: "Keadaan masa lalu · used to + V1",
      hintDetail: "Menyatakan keadaan tempat tinggal di masa lalu yang sekarang sudah berubah.",
      cue: "used to / is used to",
      prompt: "Maya ___ live in a small village before moving to Jakarta.",
      answer: "used to",
      explanation: "Setelah bagian kosong adalah V1 murni “live” yang menyatakan keadaan masa lalu: gunakan “used to”.",
    },
    {
      key: "didnt-use-to",
      rule: "Negatif masa lalu · didn't use to + V1",
      hintDetail: "Dulu tidak menyukai sesuatu, tetapi sekarang suka (perhatikan sudah ada did not / didn't).",
      cue: "use to / used to",
      prompt: "I didn't ___ drink black coffee, but now I drink it every morning.",
      answer: "use to",
      accepted: ["use to"],
      explanation: "Setelah “didn't” (did not), kata kerja kembali ke bentuk dasar tanpa -d: “didn't use to + V1”.",
    },
    {
      key: "did-you-use-to",
      rule: "Pertanyaan masa lalu · Did + S + use to + V1?",
      hintDetail: "Menanyakan kebiasaan di masa kecil dengan kata bantu Did di awal kalimat.",
      cue: "use to / used to",
      prompt: "Did you ___ play badminton when you were in elementary school?",
      answer: "use to",
      explanation: "Dalam kalimat tanya dengan “Did”, gunakan bentuk dasar “use to” (bukan used to).",
    },
    {
      key: "be-used-to-noun",
      rule: "Terbiasa dengan kata benda · be used to + noun",
      hintDetail: "Sudah terbiasa dengan cuaca dingin (diikuti frasa kata benda “the cold weather”).",
      cue: "is used to / used to",
      prompt: "Rina has lived in Sapporo for five years, so she ___ the cold weather.",
      answer: "is used to",
      explanation: "Ketika diikuti kata benda (“the cold weather”) untuk menyatakan sudah terbiasa, gunakan “be used to” (“is used to”).",
    },
    {
      key: "be-used-to-verb-form",
      rule: "Bentuk verb setelah be used to · V-ing",
      hintDetail: "Perhatikan ada “are used to” sebelum bagian kosong; “to” di sini adalah preposisi.",
      cue: "work / working",
      prompt: "The nurses are used to ___ night shifts at the hospital.",
      answer: "working",
      explanation: "Pada “be used to”, kata “to” adalah preposisi, sehingga kata kerja sesudahnya wajib berbentuk V-ing (“working”).",
    },
    {
      key: "used-to-verb-form",
      rule: "Bentuk verb setelah used to · V1",
      hintDetail: "Subjek langsung diikuti “used to” (tanpa be/get) untuk menceritakan kebiasaan masa lalu.",
      cue: "ride / riding",
      prompt: "My grandfather used to ___ a bicycle to his office every day.",
      answer: "ride",
      explanation: "“Used to” (kebiasaan masa lalu) selalu diikuti kata kerja dasar V1 (“ride”).",
    },
    {
      key: "get-used-to-ing",
      rule: "Proses beradaptasi · get used to + V-ing",
      hintDetail: "Masih dalam proses membiasakan diri dengan lingkungan atau rutinitas baru.",
      cue: "wake / waking",
      prompt: "It took me a few weeks to get used to ___ up at 5 a.m.",
      answer: "waking",
      explanation: "Sama seperti “be used to”, ungkapan “get used to” (menjadi terbiasa) wajib diikuti V-ing (“waking”).",
    },
    {
      key: "getting-used-to-noun",
      rule: "Proses beradaptasi · getting used to + noun",
      hintDetail: "Sedang beradaptasi dengan sistem perangkat lunak yang baru.",
      cue: "getting used to / used to",
      prompt: "The new employees are still ___ the company's software system.",
      answer: "getting used to",
      explanation: "Karena ada “are still ___” dan diikuti kata benda, gunakan “getting used to” (sedang membiasakan diri).",
    },
    {
      key: "would-repeated-action",
      rule: "Kebiasaan berulang masa lalu · would + V1",
      hintDetail: "Tindakan berulang penuh nostalgia di masa lalu (every summer when we were kids).",
      cue: "would / am used to",
      prompt: "Every summer when we were kids, we ___ visit our grandparents by the lake.",
      answer: "would",
      accepted: ["would", "used to"],
      explanation: "Untuk kegiatan berulang di masa lalu dengan konteks waktu yang sudah jelas, kita dapat memakai “would + V1” (atau “used to”).",
    },
    {
      key: "used-to-vs-would-state",
      rule: "Keadaan masa lalu (State) · used to (bukan would)",
      hintDetail: "“Have/own” atau “be” adalah keadaan (stative verb), bukan tindakan berulang.",
      cue: "used to / would",
      prompt: "We ___ have a large mango tree in front of our old house.",
      answer: "used to",
      explanation: "Untuk keadaan masa lalu (state) seperti memiliki pohon (“have”), wajib gunakan “used to” — “would” tidak bisa dipakai untuk past states.",
    },
    {
      key: "used-to-vs-would-be",
      rule: "Keadaan masa lalu (State) · used to be (bukan would be)",
      hintDetail: "Menyatakan kondisi gedung di masa lalu sebelum berubah fungsi.",
      cue: "used to / would",
      prompt: "This bookstore ___ be a cinema thirty years ago.",
      answer: "used to",
      explanation: "“Be a cinema” adalah keadaan (state) yang berlangsung lama di masa lalu, sehingga wajib memakai “used to”, bukan “would”.",
    },
    {
      key: "cant-get-used-to",
      rule: "Sulit terbiasa · cannot get used to + V-ing",
      hintDetail: "Tidak bisa membiasakan diri dengan suatu kegiatan.",
      cue: "eat / eating",
      prompt: "He has lived in Europe for a year, but he still can't get used to ___ dinner so late.",
      answer: "eating",
      explanation: "Setelah “get used to”, gunakan gerund V-ing (“eating”).",
    },
    {
      key: "present-habit-usually",
      rule: "Kebiasaan sekarang vs masa lalu · usually vs used to",
      hintDetail: "Perhatikan keterangan waktu “nowadays” (sekarang ini). “Used to” hanya untuk masa lalu!",
      cue: "usually go / used to go",
      prompt: "Nowadays, I ___ to the gym three times a week.",
      answer: "usually go",
      explanation: "Untuk kebiasaan di masa sekarang (“Nowadays”), gunakan Present Simple + adverb of frequency (“usually go”), bukan “used to”.",
    },
    {
      key: "passive-tool-used-to-inf",
      rule: "Benda digunakan untuk · be used to + V1 (pasif dari use)",
      hintDetail: "Hati-hati: subjeknya adalah alat (“A thermometer”) yang dipakai untuk tujuan mengukur suhu.",
      cue: "measure / measuring",
      prompt: "A thermometer is used to ___ temperature.",
      answer: "measure",
      explanation: "Jika subjeknya benda/alat dan bermakna “digunakan untuk (tujuan)”, itu adalah bentuk pasif dari use + to-infinitive: “is used to measure” (V1).",
    },
  ];
  for (const item of habitQuestions) {
    add({
      id: `habit-${item.key}`,
      topic: "habits",
      rule: item.rule,
      cue: item.cue,
      prompt: item.prompt,
      hint: `${item.hintDetail} Bedakan: used to + V1 (dulu biasa), didn't use to + V1, would + V1 (aksi berulang lampau, bukan state), dan be/get used to + V-ing/noun (terbiasa dengan).`,
      answer: item.answer,
      acceptedAnswers: item.accepted,
      explanation: item.explanation,
    });
  }

  // 3. Singular & Plural
  for (const noun of NOUNS) {
    for (const count of ["one", noun.pluralCount] as const) {
      add({
        id: `plural-${noun.singular}-${count}`,
        topic: "plurals",
        rule: count === "one" ? "Tunggal" : "Jamak",
        prompt: `There ${count === "one" ? "is" : "are"} ${count} ___ in the picture.`,
        cue: noun.singular,
        hint: `Perhatikan jumlah “${count}” di depan bagian kosong. Apakah kata benda “${noun.singular}” tetap tunggal atau berubah menjadi jamak?`,
        answer: count === "one" ? noun.singular : noun.plural,
        explanation:
          count === "one"
            ? `One berarti satu, jadi gunakan bentuk tunggal ${noun.singular}.`
            : `${count[0].toUpperCase() + count.slice(1)} berarti lebih dari satu. ${noun.reason}`,
      });
    }
  }

  // 4. Pronouns & Possessives (object / possessive adjective / possessive pronoun / reflexive)
  const pronounHint = "Ubah kata ganti dasar menjadi bentuk yang tepat: objek (me/him/her/us/them), kepemilikan + benda (my/your/his/her/our/their), kepemilikan mandiri (mine/yours/his/hers/ours/theirs), atau diri sendiri (-self/-selves).";
  const pronounItems: Array<{
    key: string;
    rule: string;
    cue: string;
    prompt: string;
    answer: string;
    explanation: string;
  }> = [
    {
      key: "obj-me",
      rule: "Object pronoun · setelah kata kerja",
      cue: "I",
      prompt: "Rina called ___ last night to ask about the schedule.",
      answer: "me",
      explanation: "Setelah kata kerja “called”, gunakan object pronoun “me” (bukan subjek “I”).",
    },
    {
      key: "obj-him",
      rule: "Object pronoun · setelah kata kerja",
      cue: "he",
      prompt: "Mr. Budi is our new neighbor. Do you know ___?",
      answer: "him",
      explanation: "Sebagai objek dari kata kerja “know”, kata ganti “he” berubah menjadi “him”.",
    },
    {
      key: "obj-her",
      rule: "Object pronoun · setelah kata kerja",
      cue: "she",
      prompt: "Maya is carrying heavy boxes. Let's help ___.",
      answer: "her",
      explanation: "Sebagai objek setelah kata kerja “help”, kata ganti “she” berubah menjadi “her”.",
    },
    {
      key: "obj-us",
      rule: "Object pronoun · setelah preposisi",
      cue: "we",
      prompt: "The teacher explained the grammar rule clearly to ___.",
      answer: "us",
      explanation: "Setelah preposisi “to”, gunakan object pronoun “us” (bukan “we”).",
    },
    {
      key: "obj-them",
      rule: "Object pronoun · setelah kata kerja",
      cue: "they",
      prompt: "Where are my glasses? I cannot find ___ anywhere.",
      answer: "them",
      explanation: "Sebagai objek dari kata kerja “find”, kata ganti “they” berubah menjadi “them”.",
    },
    {
      key: "posadj-my",
      rule: "Possessive adjective · sebelum benda",
      cue: "I",
      prompt: "I forgot to bring ___ umbrella this morning.",
      answer: "my",
      explanation: "Di depan kata benda “umbrella”, gunakan possessive adjective “my” (bukan “me” atau “mine”).",
    },
    {
      key: "posadj-her",
      rule: "Possessive adjective · sebelum benda",
      cue: "she",
      prompt: "She always parks ___ bicycle in front of the library.",
      answer: "her",
      explanation: "Di depan kata benda “bicycle”, gunakan possessive adjective “her” (bukan “hers”).",
    },
    {
      key: "posadj-his",
      rule: "Possessive adjective · sebelum benda",
      cue: "he",
      prompt: "Alex washed ___ hands before eating lunch.",
      answer: "his",
      explanation: "Di depan kata benda “hands”, gunakan bentuk kepemilikan “his”.",
    },
    {
      key: "posadj-our",
      rule: "Possessive adjective · sebelum benda",
      cue: "we",
      prompt: "We need to submit ___ report before Friday.",
      answer: "our",
      explanation: "Di depan kata benda “report”, gunakan possessive adjective “our” (bukan “ours”).",
    },
    {
      key: "posadj-their",
      rule: "Possessive adjective · sebelum benda",
      cue: "they",
      prompt: "The students left ___ bags in the classroom.",
      answer: "their",
      explanation: "Di depan kata benda “bags”, gunakan possessive adjective “their” (bukan “theirs”).",
    },
    {
      key: "pospro-mine",
      rule: "Possessive pronoun · berdiri sendiri",
      cue: "I",
      prompt: "That black umbrella is yours, and this blue one is ___.",
      answer: "mine",
      explanation: "Karena tidak diikuti kata benda lagi di belakangnya, gunakan possessive pronoun “mine” (bukan “my”).",
    },
    {
      key: "pospro-hers",
      rule: "Possessive pronoun · berdiri sendiri",
      cue: "she",
      prompt: "This notebook belongs to Rina. It is ___.",
      answer: "hers",
      explanation: "Tanpa kata benda sesudahnya, kepemilikan untuk “she” menggunakan possessive pronoun “hers”.",
    },
    {
      key: "pospro-ours",
      rule: "Possessive pronoun · berdiri sendiri",
      cue: "we",
      prompt: "Their house is on Maple Street, while ___ is on Oak Street.",
      answer: "ours",
      explanation: "Kata ganti ini berdiri sendiri menggantikan “our house”, jadi gunakan “ours”.",
    },
    {
      key: "pospro-theirs",
      rule: "Possessive pronoun · berdiri sendiri",
      cue: "they",
      prompt: "We brought our own rackets, and they brought ___.",
      answer: "theirs",
      explanation: "Tanpa kata benda di belakangnya (“their rackets”), gunakan possessive pronoun “theirs”.",
    },
    {
      key: "pospro-yours",
      rule: "Possessive pronoun · berdiri sendiri",
      cue: "you",
      prompt: "I have my ticket right here. Do you have ___?",
      answer: "yours",
      explanation: "Untuk menggantikan “your ticket” tanpa mengulang kata bendanya, gunakan “yours”.",
    },
    {
      key: "refl-myself",
      rule: "Reflexive pronoun · diri sendiri",
      cue: "I",
      prompt: "I taught ___ how to play the guitar from online videos.",
      answer: "myself",
      explanation: "Subjek dan objek kalimat adalah orang yang sama (“I”), jadi gunakan reflexive pronoun “myself”.",
    },
    {
      key: "refl-himself",
      rule: "Reflexive pronoun · diri sendiri",
      cue: "he",
      prompt: "He accidentally cut ___ while slicing onions.",
      answer: "himself",
      explanation: "Karena subjek “He” melukai dirinya sendiri, gunakan reflexive pronoun “himself”.",
    },
    {
      key: "refl-herself",
      rule: "Reflexive pronoun · diri sendiri",
      cue: "she",
      prompt: "She made ___ a cup of hot tea before going to bed.",
      answer: "herself",
      explanation: "Subjek “She” membuat teh untuk dirinya sendiri: gunakan “herself”.",
    },
    {
      key: "refl-yourself",
      rule: "Reflexive pronoun · diri sendiri",
      cue: "you",
      prompt: "Be careful with that hot pan so you don't burn ___.",
      answer: "yourself",
      explanation: "Subjek tunggal “you” merujuk pada diri sendiri: gunakan “yourself”.",
    },
    {
      key: "refl-themselves",
      rule: "Reflexive pronoun · diri sendiri",
      cue: "they",
      prompt: "The children prepared the school performance all by ___.",
      answer: "themselves",
      explanation: "Ungkapan “by + reflexive pronoun” berarti sendirian/mandiri; untuk “they” gunakan “themselves”.",
    },
  ];
  for (const item of pronounItems) {
    add({
      id: `pronoun-${item.key}`,
      topic: "pronouns",
      rule: item.rule,
      prompt: item.prompt,
      cue: item.cue,
      hint: pronounHint,
      answer: item.answer,
      explanation: item.explanation,
    });
  }

  // 5. Quantifiers (much / many / some / any / a few / a little)
  const quantifierHint = "Perhatikan apakah kata benda setelah bagian kosong dapat dihitung (countable jamak: many / a few) atau tidak dapat dihitung (uncountable: much / a little), serta apakah kalimatnya positif/tawaran (some) atau negatif/tanya (any).";
  const quantifierItems: Array<{
    key: string;
    rule: string;
    cue: string;
    prompt: string;
    answer: string;
    accepted?: string[];
    explanation: string;
  }> = [
    {
      key: "much-water",
      rule: "Much vs Many · uncountable",
      cue: "much / many",
      prompt: "How ___ water do you drink every day?",
      answer: "much",
      explanation: "“Water” adalah uncountable noun (tidak dapat dihitung satuan), jadi gunakan “much”.",
    },
    {
      key: "much-time",
      rule: "Much vs Many · uncountable",
      cue: "much / many",
      prompt: "Hurry up! We don't have ___ time before the train leaves.",
      answer: "much",
      explanation: "“Time” (waktu) tidak dapat dihitung secara langsung, sehingga memakai “much”.",
    },
    {
      key: "much-sugar",
      rule: "Much vs Many · uncountable",
      cue: "much / many",
      prompt: "She doesn't put ___ sugar in her coffee.",
      answer: "much",
      explanation: "“Sugar” adalah uncountable noun, jadi gunakan “much” pada kalimat negatif ini.",
    },
    {
      key: "much-money",
      rule: "Much vs Many · uncountable",
      cue: "much / many",
      prompt: "How ___ money did you spend on the tickets?",
      answer: "much",
      explanation: "Kata “money” termasuk uncountable noun dalam bahasa Inggris, jadi wajib memakai “much”.",
    },
    {
      key: "many-books",
      rule: "Much vs Many · countable jamak",
      cue: "much / many",
      prompt: "How ___ books did you borrow from the library?",
      answer: "many",
      explanation: "“Books” adalah kata benda jamak yang dapat dihitung (countable), jadi gunakan “many”.",
    },
    {
      key: "many-chairs",
      rule: "Much vs Many · countable jamak",
      cue: "much / many",
      prompt: "There aren't ___ chairs in the meeting room.",
      answer: "many",
      explanation: "“Chairs” dapat dihitung dan berbentuk jamak, sehingga memakai “many”.",
    },
    {
      key: "many-emails",
      rule: "Much vs Many · countable jamak",
      cue: "much / many",
      prompt: "How ___ emails do you receive every morning?",
      answer: "many",
      explanation: "“Emails” adalah countable noun jamak, jadi gunakan “many”.",
    },
    {
      key: "many-people",
      rule: "Much vs Many · countable jamak",
      cue: "much / many",
      prompt: "Were there ___ people at the concert last night?",
      answer: "many",
      explanation: "“People” adalah bentuk jamak dari person (dapat dihitung), jadi gunakan “many”.",
    },
    {
      key: "some-milk",
      rule: "Some vs Any · kalimat positif",
      cue: "some / any",
      prompt: "There is ___ fresh milk in the refrigerator.",
      answer: "some",
      explanation: "Gunakan “some” pada kalimat berita positif.",
    },
    {
      key: "some-friends",
      rule: "Some vs Any · kalimat positif",
      cue: "some / any",
      prompt: "I met ___ old friends at the bookstore yesterday.",
      answer: "some",
      explanation: "Kalimat ini berbentuk positif (+), jadi gunakan “some”.",
    },
    {
      key: "some-offer",
      rule: "Some vs Any · tawaran sopan",
      cue: "some / any",
      prompt: "Would you like ___ hot tea or coffee?",
      answer: "some",
      explanation: "Meskipun berbentuk kalimat tanya, untuk menawarkan sesuatu (Would you like…?) gunakan “some”.",
    },
    {
      key: "any-bread",
      rule: "Some vs Any · kalimat negatif",
      cue: "some / any",
      prompt: "We don't have ___ bread left for breakfast.",
      answer: "any",
      explanation: "Pada kalimat negatif (don't have), gunakan “any” (bukan “some”).",
    },
    {
      key: "any-questions",
      rule: "Some vs Any · kalimat negatif",
      cue: "some / any",
      prompt: "He didn't ask ___ questions during the presentation.",
      answer: "any",
      explanation: "Gunakan “any” setelah kata kerja negatif (didn't ask).",
    },
    {
      key: "any-stamps",
      rule: "Some vs Any · kalimat tanya",
      cue: "some / any",
      prompt: "Do you have ___ envelopes in your desk drawer?",
      answer: "any",
      explanation: "Untuk pertanyaan umum yang menanyakan ketersediaan, gunakan “any”.",
    },
    {
      key: "afew-minutes",
      rule: "A few vs A little · countable jamak",
      cue: "a few / a little",
      prompt: "Please wait here; I only need ___ minutes to get ready.",
      answer: "a few",
      accepted: ["a few", "few"],
      explanation: "“Minutes” dapat dihitung dan jamak (-s), jadi gunakan “a few” (beberapa).",
    },
    {
      key: "afew-mistakes",
      rule: "A few vs A little · countable jamak",
      cue: "a few / a little",
      prompt: "She made only ___ mistakes on the grammar test.",
      answer: "a few",
      accepted: ["a few", "few"],
      explanation: "“Mistakes” adalah countable noun jamak, sehingga memakai “a few”.",
    },
    {
      key: "afew-days",
      rule: "A few vs A little · countable jamak",
      cue: "a few / a little",
      prompt: "We are going to stay in Yogyakarta for ___ days.",
      answer: "a few",
      explanation: "“Days” dapat dihitung dan berbentuk jamak, jadi gunakan “a few”.",
    },
    {
      key: "alittle-salt",
      rule: "A few vs A little · uncountable",
      cue: "a few / a little",
      prompt: "This soup needs ___ salt to taste better.",
      answer: "a little",
      accepted: ["a little", "little"],
      explanation: "“Salt” (garam) tidak dapat dihitung satuan (uncountable), jadi gunakan “a little” (sedikit).",
    },
    {
      key: "alittle-rest",
      rule: "A few vs A little · uncountable",
      cue: "a few / a little",
      prompt: "You look pale. You should get ___ rest before driving.",
      answer: "a little",
      accepted: ["a little", "little"],
      explanation: "“Rest” (istirahat) adalah uncountable noun, sehingga memakai “a little”.",
    },
    {
      key: "alittle-patience",
      rule: "A few vs A little · uncountable",
      cue: "a few / a little",
      prompt: "Learning a new skill takes ___ patience and practice.",
      answer: "a little",
      accepted: ["a little", "little"],
      explanation: "“Patience” (kesabaran) adalah uncountable noun, jadi gunakan “a little”.",
    },
  ];
  for (const item of quantifierItems) {
    add({
      id: `quant-${item.key}`,
      topic: "quantifiers",
      rule: item.rule,
      cue: item.cue,
      prompt: item.prompt,
      hint: quantifierHint,
      answer: item.answer,
      acceptedAnswers: item.accepted,
      explanation: item.explanation,
    });
  }

  // 6. Comparatives & Superlatives
  const compHint = "Perhatikan penanda di kalimat: jika ada “than”, gunakan bentuk comparative (-er / more ...). Jika ada “the” di depan bagian kosong untuk membandingkan banyak hal, gunakan superlative (-est / most ...). Waspadai kata tidak beraturan (good/bad/far).";
  const compItems: Array<{
    key: string;
    rule: string;
    cue: string;
    prompt: string;
    answer: string;
    accepted?: string[];
    explanation: string;
  }> = [
    {
      key: "comp-taller",
      rule: "Comparative · 1 suku kata (-er)",
      cue: "tall",
      prompt: "My younger brother is now ___ than me.",
      answer: "taller",
      explanation: "Ada kata “than” (lebih ... daripada) dan “tall” hanya 1 suku kata: tambahkan -er menjadi “taller”.",
    },
    {
      key: "comp-cheaper",
      rule: "Comparative · 1 suku kata (-er)",
      cue: "cheap",
      prompt: "Taking the train is ___ than flying.",
      answer: "cheaper",
      explanation: "Kata sifat 1 suku kata “cheap” ditambah -er saat membandingkan dua hal (than): “cheaper”.",
    },
    {
      key: "comp-bigger",
      rule: "Comparative · konsonan ganda (-er)",
      cue: "big",
      prompt: "Jakarta is ___ than Bandung.",
      answer: "bigger",
      explanation: "“Big” berpola konsonan-vokal-konsonan pendek, sehingga huruf g digandakan sebelum -er: “bigger”.",
    },
    {
      key: "comp-heavier",
      rule: "Comparative · akhiran -y (-ier)",
      cue: "heavy",
      prompt: "This wooden table is ___ than the plastic one.",
      answer: "heavier",
      explanation: "Kata sifat berakhiran konsonan + y mengubah y menjadi -ier pada bentuk comparative: “heavier”.",
    },
    {
      key: "sup-fastest",
      rule: "Superlative · 1 suku kata (-est)",
      cue: "fast",
      prompt: "The cheetah is the ___ land animal in the world.",
      answer: "fastest",
      accepted: ["fastest", "the fastest"],
      explanation: "Ada “the ___ in the world” (paling): tambahkan -est pada kata sifat pendek “fast” → “fastest”.",
    },
    {
      key: "sup-oldest",
      rule: "Superlative · 1 suku kata (-est)",
      cue: "old",
      prompt: "This is the ___ building in our town.",
      answer: "oldest",
      accepted: ["oldest", "the oldest"],
      explanation: "Untuk menyatakan “paling tua” di suatu kota, tambahkan -est pada “old” → “oldest”.",
    },
    {
      key: "sup-easiest",
      rule: "Superlative · akhiran -y (-iest)",
      cue: "easy",
      prompt: "Question number one was the ___ part of the test.",
      answer: "easiest",
      accepted: ["easiest", "the easiest"],
      explanation: "Akhiran -y pada “easy” berubah menjadi -iest untuk bentuk superlative (paling mudah): “easiest”.",
    },
    {
      key: "sup-hottest",
      rule: "Superlative · konsonan ganda (-est)",
      cue: "hot",
      prompt: "October is usually the ___ month of the year here.",
      answer: "hottest",
      accepted: ["hottest", "the hottest"],
      explanation: "Gandakan konsonan akhir t pada “hot” sebelum menambahkan -est: “hottest”.",
    },
    {
      key: "comp-expensive",
      rule: "Comparative · kata panjang (more)",
      cue: "expensive",
      prompt: "This leather jacket is ___ than the canvas one.",
      answer: "more expensive",
      explanation: "“Expensive” memiliki 3 suku kata, jadi gunakan “more expensive” (bukan expensiver).",
    },
    {
      key: "comp-important",
      rule: "Comparative · kata panjang (more)",
      cue: "important",
      prompt: "Good health is ___ than money.",
      answer: "more important",
      explanation: "Untuk kata sifat panjang seperti “important” sebelum “than”, gunakan “more important”.",
    },
    {
      key: "comp-comfortable",
      rule: "Comparative · kata panjang (more)",
      cue: "comfortable",
      prompt: "The sofa is ___ than that wooden chair.",
      answer: "more comfortable",
      explanation: "Kata sifat panjang “comfortable” memakai “more” untuk menyatakan “lebih nyaman”: “more comfortable”.",
    },
    {
      key: "sup-interesting",
      rule: "Superlative · kata panjang (most)",
      cue: "interesting",
      prompt: "That was the ___ documentary I have ever seen.",
      answer: "most interesting",
      accepted: ["most interesting", "the most interesting"],
      explanation: "Untuk bentuk superlative (paling) pada kata sifat panjang, gunakan “most interesting”.",
    },
    {
      key: "sup-difficult",
      rule: "Superlative · kata panjang (most)",
      cue: "difficult",
      prompt: "The final chapter was the ___ part of the book.",
      answer: "most difficult",
      accepted: ["most difficult", "the most difficult"],
      explanation: "Kata sifat panjang “difficult” setelah “the” memakai “most”: “most difficult”.",
    },
    {
      key: "sup-popular",
      rule: "Superlative · kata panjang (most)",
      cue: "popular",
      prompt: "Football is the ___ sport in our country.",
      answer: "most popular",
      accepted: ["most popular", "the most popular"],
      explanation: "Gunakan “most popular” untuk menyatakan “paling populer”.",
    },
    {
      key: "comp-better",
      rule: "Comparative tidak beraturan · good",
      cue: "good",
      prompt: "Her homemade soup tastes ___ than the restaurant's.",
      answer: "better",
      explanation: "“Good” memiliki bentuk comparative tidak beraturan: “better” (bukan gooder atau more good).",
    },
    {
      key: "sup-best",
      rule: "Superlative tidak beraturan · good",
      cue: "good",
      prompt: "Maya is the ___ chess player in our school.",
      answer: "best",
      accepted: ["best", "the best"],
      explanation: "Bentuk superlative (paling baik) dari “good” adalah “best”.",
    },
    {
      key: "comp-worse",
      rule: "Comparative tidak beraturan · bad",
      cue: "bad",
      prompt: "The traffic today is ___ than it was yesterday.",
      answer: "worse",
      explanation: "Bentuk comparative (lebih buruk) dari “bad” adalah “worse” (bukan badder atau more bad).",
    },
    {
      key: "sup-worst",
      rule: "Superlative tidak beraturan · bad",
      cue: "bad",
      prompt: "That storm was the ___ weather we had all year.",
      answer: "worst",
      accepted: ["worst", "the worst"],
      explanation: "Bentuk superlative (paling buruk) dari “bad” adalah “worst”.",
    },
    {
      key: "comp-farther",
      rule: "Comparative tidak beraturan · far",
      cue: "far",
      prompt: "The airport is ___ from here than the train station.",
      answer: "farther",
      accepted: ["farther", "further"],
      explanation: "Bentuk comparative dari “far” (lebih jauh) adalah “farther” atau “further”.",
    },
    {
      key: "sup-farthest",
      rule: "Superlative tidak beraturan · far",
      cue: "far",
      prompt: "Neptune is the ___ planet from the sun.",
      answer: "farthest",
      accepted: ["farthest", "furthest", "the farthest", "the furthest"],
      explanation: "Bentuk superlative dari “far” (paling jauh) adalah “farthest” atau “furthest”.",
    },
  ];
  for (const item of compItems) {
    add({
      id: `comp-${item.key}`,
      topic: "comparatives",
      rule: item.rule,
      prompt: item.prompt,
      cue: item.cue,
      hint: compHint,
      answer: item.answer,
      acceptedAnswers: item.accepted,
      explanation: item.explanation,
    });
  }

  // 7. Adjectives & Adverbs (-ly vs adjective, good vs well, -ed vs -ing adjectives)
  const adjAdvHint = "Perhatikan fungsi katanya: gunakan adverb (-ly / well) untuk menerangkan cara melakukan kata kerja, adjective biasa setelah kata kerja penghubung (look/smell/be) atau sebelum benda, serta bedakan -ed (perasaan orang) vs -ing (sifat penyebabnya).";
  const adjAdvItems: Array<{
    key: string;
    rule: string;
    cue: string;
    prompt: string;
    answer: string;
    explanation: string;
  }> = [
    {
      key: "adv-fluently",
      rule: "Adverb (-ly) · menerangkan kata kerja",
      cue: "fluent",
      prompt: "She speaks English and Japanese very ___.",
      answer: "fluently",
      explanation: "Kata ini menerangkan cara dia berbicara (“speaks”), jadi gunakan adverb “fluently”.",
    },
    {
      key: "adv-carefully",
      rule: "Adverb (-ly) · menerangkan kata kerja",
      cue: "careful",
      prompt: "Please read the instructions ___ before starting.",
      answer: "carefully",
      explanation: "Untuk menerangkan kata kerja “read” (membaca dengan hati-hati), ubah “careful” menjadi adverb “carefully”.",
    },
    {
      key: "adv-quietly",
      rule: "Adverb (-ly) · menerangkan kata kerja",
      cue: "quiet",
      prompt: "He closed the door ___ so he wouldn't wake the baby.",
      answer: "quietly",
      explanation: "Menerangkan cara menutup pintu (“closed”): tambahkan -ly menjadi “quietly”.",
    },
    {
      key: "adv-easily",
      rule: "Adverb (-ily) · menerangkan kata kerja",
      cue: "easy",
      prompt: "They solved the math problem ___.",
      answer: "easily",
      explanation: "Menerangkan kata kerja “solved”: akhiran -y pada “easy” berubah menjadi -ily → “easily”.",
    },
    {
      key: "adj-careful",
      rule: "Adjective · menerangkan kata benda",
      cue: "careful",
      prompt: "My father is a very ___ driver.",
      answer: "careful",
      explanation: "Kata ini diletakkan sebelum kata benda “driver” untuk menerangkan orangnya, jadi tetap adjective “careful”.",
    },
    {
      key: "adj-delicious",
      rule: "Adjective · setelah linking verb",
      cue: "delicious",
      prompt: "This homemade soup smells ___.",
      answer: "delicious",
      explanation: "Setelah kata kerja panca indra / linking verb seperti “smells”, gunakan adjective “delicious” (bukan deliciously).",
    },
    {
      key: "irreg-well",
      rule: "Adverb tidak beraturan · good → well",
      cue: "good",
      prompt: "Rina played the violin very ___ at the concert.",
      answer: "well",
      explanation: "Untuk menerangkan kata kerja aksi “played”, bentuk adverb dari “good” adalah “well”.",
    },
    {
      key: "irreg-good",
      rule: "Adjective · setelah linking verb (look)",
      cue: "good",
      prompt: "Your new haircut looks really ___.",
      answer: "good",
      explanation: "Setelah linking verb “looks” (terlihat), gunakan adjective “good”.",
    },
    {
      key: "irreg-hard",
      rule: "Adverb tanpa -ly · hard",
      cue: "hard",
      prompt: "The team worked very ___ to finish the project on time.",
      answer: "hard",
      explanation: "Bentuk adverb dari “hard” (dengan giat/keras) tetap “hard”. (“Hardly” justru berarti “hampir tidak”).",
    },
    {
      key: "irreg-fast",
      rule: "Adverb tanpa -ly · fast",
      cue: "fast",
      prompt: "He can run very ___ when he plays football.",
      answer: "fast",
      explanation: "Kata “fast” berfungsi sebagai adjective sekaligus adverb tanpa tambahan -ly (tidak ada kata “fastly”).",
    },
    {
      key: "ed-bored",
      rule: "Adjective -ed · perasaan orang",
      cue: "bore",
      prompt: "I felt ___ because the movie was three hours long.",
      answer: "bored",
      explanation: "Untuk menggambarkan perasaan seseorang (merasa bosan), gunakan akhiran -ed: “bored”.",
    },
    {
      key: "ing-boring",
      rule: "Adjective -ing · sifat penyebab",
      cue: "bore",
      prompt: "The lecture was so ___ that several students yawned.",
      answer: "boring",
      explanation: "Yang dijelaskan adalah kuliahnya (“The lecture”) yang menimbulkan rasa bosan (membosankan): gunakan “boring”.",
    },
    {
      key: "ed-tired",
      rule: "Adjective -ed · perasaan orang",
      cue: "tire",
      prompt: "She was very ___ after working all day.",
      answer: "tired",
      explanation: "Menggambarkan perasaan/kondisi orang (“She” merasa lelah): gunakan bentuk -ed “tired”.",
    },
    {
      key: "ing-tiring",
      rule: "Adjective -ing · sifat penyebab",
      cue: "tire",
      prompt: "Moving all the furniture upstairs was a ___ job.",
      answer: "tiring",
      explanation: "Menerangkan sifat pekerjaan (“job”) yang membuat lelah (melelahkan): gunakan “tiring”.",
    },
    {
      key: "ed-interested",
      rule: "Adjective -ed · perasaan orang",
      cue: "interest",
      prompt: "Are you ___ in joining the photography club?",
      answer: "interested",
      explanation: "Menanyakan perasaan/ketertarikan orang (“you” tertarik): gunakan “interested”.",
    },
    {
      key: "ing-interesting",
      rule: "Adjective -ing · sifat penyebab",
      cue: "interest",
      prompt: "She shared an ___ story about her trip to Maluku.",
      answer: "interesting",
      explanation: "Menerangkan sifat cerita (“story”) yang menarik: gunakan bentuk -ing “interesting”.",
    },
    {
      key: "ed-confused",
      rule: "Adjective -ed · perasaan orang",
      cue: "confuse",
      prompt: "The tourists looked ___ when they read the map.",
      answer: "confused",
      explanation: "Menggambarkan perasaan para turis (merasa bingung): gunakan “confused”.",
    },
    {
      key: "ing-confusing",
      rule: "Adjective -ing · sifat penyebab",
      cue: "confuse",
      prompt: "The road signs at the intersection are quite ___.",
      answer: "confusing",
      explanation: "Menerangkan rambu jalan (“road signs”) yang membingungkan: gunakan “confusing”.",
    },
    {
      key: "ed-excited",
      rule: "Adjective -ed · perasaan orang",
      cue: "excite",
      prompt: "The children are ___ about going to the zoo tomorrow.",
      answer: "excited",
      explanation: "Menggambarkan perasaan anak-anak (merasa bersemangat): gunakan “excited”.",
    },
    {
      key: "ing-exciting",
      rule: "Adjective -ing · sifat penyebab",
      cue: "excite",
      prompt: "The final match was ___ from start to finish.",
      answer: "exciting",
      explanation: "Menerangkan sifat pertandingan (“The final match”) yang seru/menegangkan: gunakan “exciting”.",
    },
  ];
  for (const item of adjAdvItems) {
    add({
      id: `adjadv-${item.key}`,
      topic: "adjectives",
      rule: item.rule,
      prompt: item.prompt,
      cue: item.cue,
      hint: adjAdvHint,
      answer: item.answer,
      explanation: item.explanation,
    });
  }

  // 8. Gerund & Infinitive
  const gerundSubjects = [
    { base: "swim", ing: "swimming", tail: "every morning is good for your health." },
    { base: "read", ing: "reading", tail: "books every day expands your vocabulary." },
    { base: "drink", ing: "drinking", tail: "enough water keeps your body hydrated." },
    { base: "learn", ing: "learning", tail: "a new language takes patience." },
    { base: "wake", ing: "waking", tail: "up early gives you more time to prepare." },
    { base: "exercise", ing: "exercising", tail: "regularly helps reduce stress." },
  ];
  for (const item of gerundSubjects) {
    add({
      id: `gerund-subject-${item.base}`,
      topic: "gerunds",
      rule: "Gerund · subjek kalimat",
      prompt: `___ ${item.tail}`,
      cue: item.base,
      hint: "Kata kerja ini menempati posisi subjek di awal kalimat. Gunakan bentuk gerund (V-ing).",
      answer: item.ing,
      explanation: `Kata kerja yang menjadi subjek kalimat diubah ke bentuk gerund (-ing): ${item.base} → ${item.ing}.`,
    });
  }
  const gerundPreps = [
    { prep: "at", base: "solve", ing: "solving", prompt: "She is very good at ___ problems." },
    { prep: "for", base: "help", ing: "helping", prompt: "Thank you for ___ me yesterday." },
    { prep: "without", base: "say", ing: "saying", prompt: "He left the room without ___ goodbye." },
    { prep: "about", base: "start", ing: "starting", prompt: "They talked about ___ a new business." },
    { prep: "before", base: "eat", ing: "eating", prompt: "Wash your hands before ___ dinner." },
    { prep: "after", base: "finish", ing: "finishing", prompt: "She went home after ___ her work." },
    { prep: "by", base: "practice", ing: "practicing", prompt: "You can improve by ___ every day." },
  ];
  for (const item of gerundPreps) {
    add({
      id: `gerund-prep-${item.prep}-${item.base}`,
      topic: "gerunds",
      rule: `Setelah preposisi (${item.prep} + V-ing)`,
      prompt: item.prompt,
      cue: item.base,
      hint: `Kata setelah “${item.prep}” menyatakan kegiatan. Pakai bentuk -ing dari kata dasar yang diberikan.`,
      answer: item.ing,
      explanation: `Setelah preposisi “${item.prep}”, kata kerja wajib berbentuk gerund (-ing): ${item.ing}.`,
    });
  }
  const verbGerunds = [
    { main: "enjoy", base: "read", ing: "reading", prompt: "I enjoy ___ novels in my free time." },
    { main: "finish", base: "write", ing: "writing", prompt: "She finished ___ the report at noon." },
    { main: "avoid", base: "drive", ing: "driving", prompt: "He avoids ___ late at night." },
    { main: "keep", base: "try", ing: "trying", prompt: "Please keep ___ until you succeed." },
    { main: "mind", base: "open", ing: "opening", prompt: "Would you mind ___ the window?" },
    { main: "suggest", base: "take", ing: "taking", prompt: "They suggested ___ the morning train." },
    { main: "miss", base: "play", ing: "playing", prompt: "We miss ___ football together." },
    { main: "practice", base: "speak", ing: "speaking", prompt: "She practices ___ English every day." },
  ];
  for (const item of verbGerunds) {
    add({
      id: `gerund-verb-${item.main}-${item.base}`,
      topic: "gerunds",
      rule: `Verb + Gerund (${item.main} + V-ing)`,
      prompt: item.prompt,
      cue: item.base,
      hint: `Kata kerja utama “${item.main}” termasuk kelompok kata kerja yang wajib diikuti gerund (V-ing).`,
      answer: item.ing,
      explanation: `Kata kerja “${item.main}” diikuti oleh gerund (-ing), bukan to + V1: gunakan “${item.ing}”.`,
    });
  }
  const verbInfinitives = [
    { main: "decide", base: "buy", prompt: "She decided ___ a new laptop." },
    { main: "plan", base: "visit", prompt: "We plan ___ Bandung next month." },
    { main: "promise", base: "arrive", prompt: "He promised ___ on time." },
    { main: "hope", base: "see", prompt: "I hope ___ you again soon." },
    { main: "agree", base: "help", prompt: "They agreed ___ the team." },
    { main: "want", base: "learn", prompt: "I want ___ how to cook." },
    { main: "need", base: "check", prompt: "You need ___ the schedule carefully." },
    { main: "refuse", base: "sign", prompt: "He refused ___ the document." },
  ];
  for (const item of verbInfinitives) {
    add({
      id: `infinitive-verb-${item.main}-${item.base}`,
      topic: "gerunds",
      rule: `Verb + To-Infinitive (${item.main} + to V1)`,
      prompt: item.prompt,
      cue: item.base,
      hint: `Kata kerja utama “${item.main}” diikuti oleh to-infinitive (to + V1).`,
      answer: `to ${item.base}`,
      explanation: `Kata kerja “${item.main}” diikuti oleh to-infinitive (to + V1): gunakan “to ${item.base}”.`,
    });
  }

  // 5. Relative Pronouns (that / which / who / whose)
  const relNonDefining = [
    { key: "laptop", prompt: "My laptop, ___ I bought in 2022, still works well." },
    { key: "car", prompt: "His car, ___ was parked outside, is electric." },
    { key: "museum", prompt: "The city museum, ___ opened last year, is free to enter." },
    { key: "hotel", prompt: "The hotel, ___ overlooks the beach, is fully booked." },
    { key: "camera", prompt: "This camera, ___ belongs to my sister, takes sharp photos." },
  ];
  for (const item of relNonDefining) {
    add({
      id: `rel-nondef-which-${item.key}`,
      topic: "relatives",
      rule: "Klausa dengan koma · which",
      cue: "who / which",
      prompt: item.prompt,
      hint: "Pilih kata ganti penghubung (that / which / who / whose). Perhatikan subjeknya adalah benda dan ada tanda koma di depannya.",
      answer: "which",
      explanation: "Klausa yang diapit koma (non-defining clause / informasi tambahan) untuk benda wajib memakai “which”, tidak boleh “that”.",
    });
  }
  const relThatOnly = [
    { key: "best-movie", prompt: "This is the best movie ___ I have ever watched." },
    { key: "only-key", prompt: "This is the only key ___ opens the cabinet." },
    { key: "first-book", prompt: "It was the first novel ___ she wrote." },
    { key: "everything", prompt: "She explained everything ___ happened at the office." },
    { key: "something", prompt: "There is something ___ you need to know." },
  ];
  for (const item of relThatOnly) {
    add({
      id: `rel-that-only-${item.key}`,
      topic: "relatives",
      rule: "Superlatif & tak tentu · that",
      prompt: item.prompt,
      hint: "Pilih antara that / which / who / whose. Perhatikan adanya superlatif (the best/only/first) atau kata everything/something.",
      answer: "that",
      explanation: "Setelah bentuk superlatif (the best / the first / the only) atau kata seperti everything / something, gunakan “that” (bukan “which”).",
    });
  }
  const relDefiningThing = [
    { key: "book", prompt: "The book ___ is on the desk belongs to Rina." },
    { key: "bag", prompt: "I found the bag ___ you lost yesterday." },
    { key: "bus", prompt: "The bus ___ goes to the airport leaves every hour." },
    { key: "cake", prompt: "The cake ___ she baked was delicious." },
  ];
  for (const item of relDefiningThing) {
    add({
      id: `rel-def-thing-${item.key}`,
      topic: "relatives",
      rule: "Benda tanpa koma · that / which",
      prompt: item.prompt,
      hint: "Kata ganti penghubung untuk benda pada klausa penjelas tanpa koma (that / which).",
      answer: "that",
      acceptedAnswers: ["that", "which"],
      explanation: "Pada klausa penjelas benda tanpa koma (defining clause), baik “that” maupun “which” dapat digunakan.",
    });
  }
  const relWho = [
    { key: "doctor", prompt: "The doctor ___ treated my mother was very kind." },
    { key: "woman", prompt: "Do you know the woman ___ is speaking on stage?" },
    { key: "teacher", prompt: "My teacher, ___ lives near the school, walks to work." },
    { key: "engineer", prompt: "The engineer ___ designed the bridge won an award." },
  ];
  for (const item of relWho) {
    const hasComma = item.prompt.includes(",");
    add({
      id: `rel-who-${item.key}`,
      topic: "relatives",
      rule: "Orang · who",
      cue: hasComma ? "who / which" : undefined,
      prompt: item.prompt,
      hint: "Kata ganti penghubung untuk orang yang menjadi subjek kata kerja berikutnya.",
      answer: "who",
      acceptedAnswers: hasComma ? ["who"] : ["who", "that"],
      explanation: hasComma
        ? "Untuk orang pada klausa dengan koma (informasi tambahan), wajib gunakan “who” (tidak boleh “that”)."
        : "Untuk merujuk pada orang sebagai pelaku/subjek klausa, gunakan “who” (pada klausa tanpa koma, “that” juga diterima).",
    });
  }
  const relWhose = [
    { key: "student", prompt: "The student ___ phone rang in class apologized." },
    { key: "man", prompt: "I helped a man ___ car broke down on the road." },
    { key: "writer", prompt: "She is the writer ___ novel won the prize." },
    { key: "neighbor", prompt: "That is the neighbor ___ dog barks every night." },
  ];
  for (const item of relWhose) {
    add({
      id: `rel-whose-${item.key}`,
      topic: "relatives",
      rule: "Kepemilikan · whose",
      prompt: item.prompt,
      hint: "Perhatikan kata benda tepat setelah bagian kosong. Gunakan relative pronoun kepemilikan (“yang …-nya”).",
      answer: "whose",
      explanation: "Gunakan “whose” sebelum kata benda untuk menyatakan kepemilikan (“yang …-nya”).",
    });
  }
  const relWhere = [
    { key: "cafe", prompt: "The cafe ___ we first met is now a bookstore." },
    { key: "hotel", prompt: "That is the hotel ___ we stayed during our holiday." },
    { key: "town", prompt: "She visited the small town ___ her grandfather was born." },
    { key: "office", prompt: "This is the office ___ my brother works." },
  ];
  for (const item of relWhere) {
    add({
      id: `rel-where-${item.key}`,
      topic: "relatives",
      rule: "Tempat · where",
      prompt: item.prompt,
      hint: "Kata benda di depan bagian kosong adalah tempat, dan klausa sesudahnya menjelaskan kejadian di tempat itu (“tempat di mana”).",
      answer: "where",
      explanation: "Gunakan “where” untuk menerangkan tempat terjadinya suatu kegiatan (setara dengan in/at which).",
    });
  }

  // 10. Modals (can / could / should / must / might / may)
  const modalItems: Array<{
    key: string;
    rule: string;
    hintDetail: string;
    cue: string;
    prompt: string;
    answer: string;
    accepted?: string[];
    explanation: string;
  }> = [
    {
      key: "ability-now-swim",
      rule: "Kemampuan sekarang · can",
      hintDetail: "Menyatakan kemampuan saat ini.",
      cue: "can / should / must",
      prompt: "She ___ speak three languages fluently.",
      answer: "can",
      explanation: "Gunakan “can” + V1 untuk menyatakan kemampuan di masa sekarang.",
    },
    {
      key: "ability-now-drive",
      rule: "Kemampuan sekarang · can",
      hintDetail: "Menyatakan kemampuan saat ini.",
      cue: "can / must / should",
      prompt: "I ___ drive a manual car.",
      answer: "can",
      explanation: "Gunakan “can” + V1 untuk menyatakan kemampuan saat ini.",
    },
    {
      key: "ability-neg-now",
      rule: "Ketidakmampuan sekarang · cannot",
      hintDetail: "Menyatakan ketidakmampuan/tidak bisa hadir malam ini.",
      cue: "cannot / must / should",
      prompt: "I'm sorry, I ___ come to the dinner tonight.",
      answer: "cannot",
      accepted: ["cannot", "can't", "can not"],
      explanation: "Gunakan “cannot” (can't) untuk menyatakan tidak bisa melakukan sesuatu saat ini.",
    },
    {
      key: "ability-past-run",
      rule: "Kemampuan masa lalu · could",
      hintDetail: "Menyatakan kemampuan umum di masa lalu (when he was young).",
      cue: "can / could / should",
      prompt: "When he was young, he ___ run very fast.",
      answer: "could",
      explanation: "Gunakan “could” (bentuk lampau dari can) untuk kemampuan di masa lalu.",
    },
    {
      key: "ability-past-read",
      rule: "Kemampuan masa lalu · could",
      hintDetail: "Menyatakan kemampuan di masa lalu (before she started school).",
      cue: "can / could / must",
      prompt: "She ___ read before she started school.",
      answer: "could",
      explanation: "Karena klausa berikutnya berbentuk lampau (started), gunakan “could”.",
    },
    {
      key: "advice-rest",
      rule: "Saran · should",
      hintDetail: "Memberikan saran atau anjuran yang baik.",
      cue: "should / can / might",
      prompt: "You look very tired. You ___ take a rest.",
      answer: "should",
      explanation: "Gunakan “should” + V1 untuk memberikan saran atau nasihat.",
    },
    {
      key: "advice-doctor",
      rule: "Saran · should",
      hintDetail: "Memberikan saran kepada orang yang sedang sakit.",
      cue: "should / could / might",
      prompt: "He has a high fever. He ___ see a doctor.",
      answer: "should",
      explanation: "Gunakan “should” untuk menyarankan tindakan yang sebaiknya dilakukan.",
    },
    {
      key: "advice-neg-late",
      rule: "Saran negatif · should not",
      hintDetail: "Memberikan saran agar tidak begadang sebelum ujian.",
      cue: "should not / can / might",
      prompt: "You ___ stay up too late before the exam.",
      answer: "should not",
      accepted: ["should not", "shouldn't"],
      explanation: "Gunakan “should not” (shouldn't) untuk menyarankan agar seseorang tidak melakukan sesuatu.",
    },
    {
      key: "advice-neg-skip",
      rule: "Saran negatif · should not",
      hintDetail: "Saran kesehatan agar tidak melewatkan sarapan.",
      cue: "should not / can / might",
      prompt: "Children ___ skip breakfast before going to school.",
      answer: "should not",
      accepted: ["should not", "shouldn't"],
      explanation: "Gunakan “should not” (shouldn't) untuk nasihat atau anjuran negatif.",
    },
    {
      key: "obligation-seatbelt",
      rule: "Kewajiban · must",
      hintDetail: "Aturan wajib demi keselamatan.",
      cue: "must / can / might",
      prompt: "All passengers ___ wear a seatbelt during the flight.",
      answer: "must",
      explanation: "Gunakan “must” untuk kewajiban kuat atau peraturan resmi.",
    },
    {
      key: "obligation-passport",
      rule: "Kewajiban · must",
      hintDetail: "Syarat wajib perjalanan internasional.",
      cue: "must / could / might",
      prompt: "You ___ show your passport at the immigration counter.",
      answer: "must",
      explanation: "Gunakan “must” untuk menyatakan keharusan atau aturan wajib.",
    },
    {
      key: "obligation-helmet",
      rule: "Kewajiban · must",
      hintDetail: "Aturan wajib keselamatan lalu lintas.",
      cue: "must / can / might",
      prompt: "Motorcycle riders ___ wear a helmet on the road.",
      answer: "must",
      explanation: "Gunakan “must” untuk menyatakan kewajiban sesuai aturan keselamatan.",
    },
    {
      key: "prohibition-smoke",
      rule: "Larangan · must not / cannot",
      hintDetail: "Larangan keras di area rumah sakit.",
      cue: "must not / should / might",
      prompt: "Visitors ___ smoke inside the hospital.",
      answer: "must not",
      accepted: ["must not", "mustn't", "cannot", "can't", "can not"],
      explanation: "Gunakan “must not” (mustn't) atau “cannot” untuk menyatakan larangan.",
    },
    {
      key: "prohibition-park",
      rule: "Larangan · must not / cannot",
      hintDetail: "Larangan memarkir kendaraan di depan pintu darurat.",
      cue: "must not / could / might",
      prompt: "Drivers ___ park in front of the emergency exit.",
      answer: "must not",
      accepted: ["must not", "mustn't", "cannot", "can't", "can not"],
      explanation: "Gunakan “must not” (mustn't) atau “cannot” untuk larangan resmi.",
    },
    {
      key: "possibility-rain",
      rule: "Kemungkinan · might / may",
      hintDetail: "Kemungkinan yang belum pasti terjadi.",
      cue: "might / must / should",
      prompt: "Take an umbrella with you. It ___ rain later this evening.",
      answer: "might",
      accepted: ["might", "may"],
      explanation: "Gunakan “might” atau “may” untuk menyatakan kemungkinan yang belum pasti.",
    },
    {
      key: "possibility-late",
      rule: "Kemungkinan · might / may",
      hintDetail: "Kemungkinan karena jalanan macet (belum pasti).",
      cue: "might / must / should",
      prompt: "The traffic is heavy, so I ___ arrive a little late.",
      answer: "might",
      accepted: ["might", "may"],
      explanation: "Gunakan “might” atau “may” ketika sesuatu mungkin terjadi tetapi belum pasti.",
    },
    {
      key: "possibility-asleep",
      rule: "Kemungkinan · might / may",
      hintDetail: "Perkiraan yang belum pasti karena lampu rumah sudah mati.",
      cue: "might / should / can",
      prompt: "All the lights are off. They ___ be asleep already.",
      answer: "might",
      accepted: ["might", "may", "could"],
      explanation: "Gunakan “might” atau “may” untuk menyatakan tebakan atau kemungkinan saat ini.",
    },
    {
      key: "request-help",
      rule: "Permintaan sopan · could / would",
      hintDetail: "Meminta bantuan dengan sopan.",
      cue: "could / must / should",
      prompt: "___ you help me carry this heavy box, please?",
      answer: "could",
      accepted: ["could", "would", "can"],
      explanation: "Gunakan “Could” atau “Would” (atau “Can”) di awal kalimat tanya untuk meminta bantuan dengan sopan.",
    },
    {
      key: "request-window",
      rule: "Permintaan sopan · could / would",
      hintDetail: "Meminta tolong dengan sopan kepada seseorang.",
      cue: "could / must / should",
      prompt: "___ you please open the window a little?",
      answer: "could",
      accepted: ["could", "would", "can"],
      explanation: "Gunakan “Could” atau “Would” untuk permintaan sopan.",
    },
    {
      key: "permission-borrow",
      rule: "Meminta izin · may / can / could",
      hintDetail: "Meminta izin dengan sopan untuk meminjam pena.",
      cue: "may / must / should",
      prompt: "___ I borrow your pen for a moment?",
      answer: "may",
      accepted: ["may", "could", "can"],
      explanation: "Gunakan “May I…”, “Could I…”, atau “Can I…” untuk meminta izin dengan sopan.",
    },
  ];
  for (const item of modalItems) {
    add({
      id: `modal-${item.key}`,
      topic: "modals",
      rule: item.rule,
      cue: item.cue,
      prompt: item.prompt,
      hint: `${item.hintDetail} Pilih modal auxiliary yang sesuai berdasarkan makna kalimat.`,
      answer: item.answer,
      acceptedAnswers: item.accepted,
      explanation: item.explanation,
    });
  }

  // 11. Conjunctions (because / although / but / so / if / unless / while / until / or)
  const conjunctionItems: Array<{
    key: string;
    rule: string;
    prompt: string;
    answer: string;
    accepted?: string[];
    explanation: string;
  }> = [
    {
      key: "contrast-but",
      rule: "Pertentangan setara · but",
      prompt: "The jacket was warm, ___ it was too expensive.",
      answer: "but",
      accepted: ["but", "yet"],
      explanation: "Gunakan “but” setelah koma untuk menghubungkan dua klausa setara yang berlawanan makna.",
    },
    {
      key: "contrast-but-small",
      rule: "Pertentangan setara · but",
      prompt: "The apartment is quite small, ___ the location is very strategic.",
      answer: "but",
      accepted: ["but", "yet"],
      explanation: "Kedua klausa memiliki makna yang berlawanan dan dipisahkan koma: gunakan “but”.",
    },
    {
      key: "contrast-although-front",
      rule: "Pertentangan bertingkat · although",
      prompt: "___ it was raining heavily, they continued the match.",
      answer: "although",
      accepted: ["although", "even though", "though"],
      explanation: "Di awal kalimat sebelum anak kalimat pertentangan, gunakan “Although” / “Even though” (bukan “but”).",
    },
    {
      key: "contrast-although-tired",
      rule: "Pertentangan bertingkat · although",
      prompt: "___ she was very tired, she finished helping her sister.",
      answer: "although",
      accepted: ["although", "even though", "though"],
      explanation: "Gunakan “Although” / “Even though” di awal anak kalimat pertentangan.",
    },
    {
      key: "contrast-although-mid",
      rule: "Pertentangan bertingkat · although",
      prompt: "He went to the office ___ he was feeling unwell.",
      answer: "although",
      accepted: ["although", "even though", "though"],
      explanation: "Gunakan “although” / “even though” untuk menggabungkan klausa pertentangan tanpa koma.",
    },
    {
      key: "reason-because",
      rule: "Sebab / alasan · because",
      prompt: "She stayed at home ___ she had a high fever.",
      answer: "because",
      accepted: ["because", "since", "as"],
      explanation: "Klausa kedua menjelaskan penyebab: gunakan “because” (karena).",
    },
    {
      key: "reason-because-late",
      rule: "Sebab / alasan · because",
      prompt: "He missed the morning bus ___ he woke up late.",
      answer: "because",
      accepted: ["because", "since", "as"],
      explanation: "“He woke up late” adalah alasan ia ketinggalan bus: gunakan “because”.",
    },
    {
      key: "result-so",
      rule: "Akibat / hasil · so",
      prompt: "The restaurant was full, ___ we cooked dinner at home.",
      answer: "so",
      explanation: "Klausa kedua adalah akibat/hasil dari klausa pertama: gunakan “so” (jadi/sehingga).",
    },
    {
      key: "result-so-rain",
      rule: "Akibat / hasil · so",
      prompt: "It started to rain heavily, ___ we ran inside the cafe.",
      answer: "so",
      explanation: "Klausa setelah koma menyatakan hasil/tindakan akibat hujan: gunakan “so”.",
    },
    {
      key: "condition-if",
      rule: "Syarat · if",
      prompt: "We will catch the early train ___ we leave right now.",
      answer: "if",
      explanation: "Gunakan “if” (jika) untuk menyatakan syarat terjadinya sesuatu.",
    },
    {
      key: "condition-if-rain",
      rule: "Syarat · if",
      prompt: "We will move the party indoors ___ it rains tomorrow.",
      answer: "if",
      explanation: "Gunakan “if” untuk menyatakan kondisi atau syarat di masa depan.",
    },
    {
      key: "condition-unless",
      rule: "Syarat negatif · unless",
      prompt: "You will miss the flight ___ you hurry up.",
      answer: "unless",
      explanation: "“Unless” berarti “kecuali jika / jika tidak” (if you do not hurry up).",
    },
    {
      key: "condition-unless-ticket",
      rule: "Syarat negatif · unless",
      prompt: "You cannot enter the concert hall ___ you have a ticket.",
      answer: "unless",
      explanation: "Gunakan “unless” (kecuali jika / jika tidak punya tiket).",
    },
    {
      key: "time-until",
      rule: "Batas waktu · until",
      prompt: "Please wait in the lobby ___ the manager calls your name.",
      answer: "until",
      accepted: ["until", "till"],
      explanation: "Gunakan “until” (sampai/hingga) untuk menunjukkan batas waktu suatu tindakan berlangsung.",
    },
    {
      key: "time-until-stop",
      rule: "Batas waktu · until",
      prompt: "They stayed under the shelter ___ the rain stopped.",
      answer: "until",
      accepted: ["until", "till"],
      explanation: "Gunakan “until” (sampai) untuk batas waktu berhentinya hujan.",
    },
    {
      key: "time-while",
      rule: "Kejadian bersamaan · while",
      prompt: "She listened to a podcast ___ she was driving to work.",
      answer: "while",
      accepted: ["while", "as", "when"],
      explanation: "Gunakan “while” ketika dua kegiatan sedang berlangsung bersamaan.",
    },
    {
      key: "time-while-cook",
      rule: "Kejadian bersamaan · while",
      prompt: "He set the dining table ___ his wife was cooking soup.",
      answer: "while",
      accepted: ["while", "as"],
      explanation: "Gunakan “while” untuk menghubungkan dua aktivitas yang berlangsung bersamaan.",
    },
    {
      key: "choice-or",
      rule: "Pilihan · or",
      prompt: "Would you like hot tea ___ iced coffee?",
      answer: "or",
      explanation: "Gunakan “or” (atau) untuk menawarkan pilihan.",
    },
  ];
  for (const item of conjunctionItems) {
    add({
      id: `conj-${item.key}`,
      topic: "conjunctions",
      rule: item.rule,
      prompt: item.prompt,
      hint: "Perhatikan hubungan logika antar dua bagian kalimat (pertentangan: but/although, sebab: because, akibat: so, syarat: if/unless, waktu: while/until, pilihan: or).",
      answer: item.answer,
      acceptedAnswers: item.accepted,
      explanation: item.explanation,
    });
  }

  // 12. Conditionals (Zero, First, Second, Third, Mixed)
  const conditionalItems: Array<{
    key: string;
    rule: string;
    context: string;
    cue: string;
    prompt: string;
    answer: string;
    accepted?: string[];
    explanation: string;
  }> = [
    {
      key: "zero-boil",
      rule: "Zero Conditional · fakta ilmiah",
      context: "Fakta umum/ilmiah yang selalu benar (If + Present Simple, Present Simple).",
      cue: "boil",
      prompt: "If you heat water to 100 degrees, it ___.",
      answer: "boils",
      explanation: "Pada Zero Conditional (fakta ilmiah), kedua klausa memakai Present Simple: “it boils”.",
    },
    {
      key: "zero-melt",
      rule: "Zero Conditional · fakta ilmiah",
      context: "Fakta alam yang selalu terjadi (If + Present Simple, Present Simple).",
      cue: "melt",
      prompt: "If ice stays under the hot sun, it ___ quickly.",
      answer: "melts",
      explanation: "Subjek tunggal “it” pada Zero Conditional menggunakan V1+s: “melts”.",
    },
    {
      key: "zero-mix",
      rule: "Zero Conditional · fakta umum",
      context: "Fakta pasti saat mencampur warna (If + Present Simple, Present Simple).",
      cue: "mix",
      prompt: "If you ___ red and blue, you get purple.",
      answer: "mix",
      explanation: "Pada klausa If untuk fakta umum dengan subjek “you”, gunakan Present Simple “mix”.",
    },
    {
      key: "zero-plants",
      rule: "Zero Conditional · fakta ilmiah",
      context: "Fakta biologis (Present Simple + if + Present Simple negatif).",
      cue: "not get",
      prompt: "Plants die if they ___ enough water.",
      answer: "do not get",
      accepted: ["do not get", "don't get"],
      explanation: "Untuk bentuk negatif Present Simple dengan subjek “they”, gunakan “do not get” / “don't get”.",
    },
    {
      key: "first-study",
      rule: "First Conditional · rencana/kemungkinan nyata",
      context: "Kemungkinan nyata di masa depan (If + Present Simple, will + V1).",
      cue: "study",
      prompt: "If I have free time tonight, I ___ English.",
      answer: "will study",
      accepted: ["will study", "'ll study"],
      explanation: "Pada First Conditional, klausa hasil menggunakan “will + V1”: “will study”.",
    },
    {
      key: "first-rain",
      rule: "First Conditional · klausa If",
      context: "Kemungkinan nyata besok (If + Present Simple, will + V1).",
      cue: "rain",
      prompt: "If it ___ tomorrow morning, we will stay at home.",
      answer: "rains",
      explanation: "Hati-hati: klausa “If” pada First Conditional tidak boleh memakai “will”, melainkan Present Simple (“rains”).",
    },
    {
      key: "first-hurry",
      rule: "First Conditional · klausa hasil",
      context: "Peringatan nyata saat ini (If + Present Simple, will + V1).",
      cue: "miss",
      prompt: "If we do not hurry now, we ___ the train.",
      answer: "will miss",
      explanation: "Klausa hasil pada First Conditional memakai “will + V1”: “will miss”.",
    },
    {
      key: "first-ask",
      rule: "First Conditional · klausa If",
      context: "Kemungkinan nyata di masa depan (will + V1 + if + Present Simple).",
      cue: "ask",
      prompt: "She will help you if you ___ her nicely.",
      answer: "ask",
      explanation: "Setelah “if” pada First Conditional, gunakan Present Simple “ask” (bukan will ask).",
    },
    {
      key: "second-money",
      rule: "Second Conditional · pengandaian masa kini",
      context: "Khayalan/pengandaian yang berlawanan dengan kenyataan saat ini (If + Past Simple, would + V1).",
      cue: "buy",
      prompt: "If I had enough money now, I ___ a house.",
      answer: "would buy",
      accepted: ["would buy", "'d buy"],
      explanation: "Klausa If memakai V2 (“had”), sehingga klausa hasil memakai “would + V1”: “would buy”.",
    },
    {
      key: "second-know",
      rule: "Second Conditional · klausa If (V2)",
      context: "Pengandaian saat ini — faktanya saya tidak tahu nomornya (If + Past Simple, would + V1).",
      cue: "know",
      prompt: "If I ___ her phone number, I would call her right now.",
      answer: "knew",
      explanation: "Pada Second Conditional, klausa If menggunakan Past Simple (V2 dari know adalah “knew”).",
    },
    {
      key: "second-were",
      rule: "Second Conditional · If I were you",
      context: "Pengandaian memberi saran (If + Subject + were, would + V1).",
      cue: "be",
      prompt: "If I ___ you, I would accept that job offer.",
      answer: "were",
      accepted: ["were", "was"],
      explanation: "Dalam bahasa Inggris standar untuk pengandaian Second Conditional, semua subjek memakai “were” (“If I were you”).",
    },
    {
      key: "second-read",
      rule: "Second Conditional · klausa hasil",
      context: "Pengandaian saat ini (Subject + would + V1 + if + Past Simple).",
      cue: "read",
      prompt: "He ___ more books if he had more free time.",
      answer: "would read",
      explanation: "Karena klausa If memakai Past Simple (“had”), klausa hasil memakai “would + V1” (“would read”).",
    },
    {
      key: "second-fly",
      rule: "Second Conditional · klausa If (V2)",
      context: "Pengandaian imajiner saat ini (If + Past Simple, would + V1).",
      cue: "have",
      prompt: "If birds did not have wings, they ___ not be able to fly.",
      answer: "would",
      explanation: "Klausa hasil pada Second Conditional menggunakan modal lampau “would”.",
    },
    {
      key: "third-study",
      rule: "Third Conditional · penyesalan masa lalu",
      context: "Kejadian di masa lalu yang sudah terlambat diubah (If + had + V3, would have + V3).",
      cue: "pass",
      prompt: "If I had studied harder, I ___ the exam.",
      answer: "would have passed",
      explanation: "Pada Third Conditional, klausa hasil memakai rumus “would have + V3”: “would have passed”.",
    },
    {
      key: "third-leave",
      rule: "Third Conditional · klausa If (had + V3)",
      context: "Penyesalan masa lalu — faktanya kami berangkat terlambat (If + had + V3, would have + V3).",
      cue: "leave",
      prompt: "If we ___ earlier, we would not have missed the flight.",
      answer: "had left",
      explanation: "Klausa If pada Third Conditional wajib memakai Past Perfect (“had + V3”): “had left”.",
    },
    {
      key: "third-invite",
      rule: "Third Conditional · klausa If (had + V3)",
      context: "Penyesalan masa lalu (would have + V3 + if + had + V3).",
      cue: "invite",
      prompt: "She would have come to the party if you ___ her.",
      answer: "had invited",
      explanation: "Karena klausa utama memakai “would have come”, klausa If memakai “had + V3” (“had invited”).",
    },
    {
      key: "third-rain",
      rule: "Third Conditional · klausa hasil",
      context: "Kejadian masa lalu yang batal karena hujan (If + had + V3, would have + V3).",
      cue: "play",
      prompt: "If it had not rained heavily yesterday, we ___ football outside.",
      answer: "would have played",
      explanation: "Untuk hasil yang batal terjadi di masa lalu (Third Conditional), gunakan “would have + V3”: “would have played”.",
    },
    {
      key: "third-alarm",
      rule: "Third Conditional · klausa If (had + V3)",
      context: "Penyesalan tadi pagi (would have + V3 + if + had + V3).",
      cue: "set",
      prompt: "I would have woken up on time if I ___ my alarm last night.",
      answer: "had set",
      explanation: "Gunakan Past Perfect “had set” pada klausa If untuk pengandaian masa lampau.",
    },
    {
      key: "mixed-sleep",
      rule: "Mixed Conditional · sebab lampau, akibat sekarang",
      context: "Penyebab di masa lalu (last night), tetapi hasilnya dirasakan SEKARANG (right now).",
      cue: "not be",
      prompt: "If I had slept earlier last night, I ___ so tired right now.",
      answer: "would not be",
      accepted: ["would not be", "wouldn't be"],
      explanation: "Ini Mixed Conditional: karena ada penanda “right now”, hasilnya memakai “would + V1” (“would not be”), bukan would have been.",
    },
    {
      key: "mixed-map",
      rule: "Mixed Conditional · sebab lampau, akibat sekarang",
      context: "Penyebab terjadi kemarin (yesterday), akibatnya kami tersesat sekarang (now).",
      cue: "bring",
      prompt: "If we ___ the map yesterday, we would not be lost now.",
      answer: "had brought",
      explanation: "Penyebab di masa lampau (“yesterday”) tetap memakai Past Perfect “had brought”.",
    },
  ];
  for (const item of conditionalItems) {
    add({
      id: `cond-${item.key}`,
      topic: "conditionals",
      rule: item.rule,
      cue: item.cue,
      prompt: item.prompt,
      hint: `${item.context} Ingat rumus Conditional: Zero (V1, V1), Type 1 (V1, will + V1), Type 2 (V2/were, would + V1), Type 3 (had + V3, would have + V3), Mixed (had + V3, would + V1 now).`,
      answer: item.answer,
      acceptedAnswers: item.accepted,
      explanation: item.explanation,
    });
  }

  // 13. Collocations (Natural Word Combinations)
  const collocationItems: Array<{
    key: string;
    rule: string;
    cue: string;
    prompt: string;
    answer: string;
    accepted?: string[];
    explanation: string;
  }> = [
    {
      key: "give-feedback",
      rule: "Collocation · give feedback",
      cue: "give / make / do",
      prompt: "The manager promised to ___ constructive feedback after our presentation.",
      answer: "give",
      explanation: "Pasangan kata alami (collocation) untuk “feedback” adalah “give feedback” (bukan make/do feedback).",
    },
    {
      key: "make-decision",
      rule: "Collocation · make a decision",
      cue: "make / do / take",
      prompt: "We need to ___ a final decision before Friday.",
      answer: "make",
      explanation: "Dalam bahasa Inggris alami, gunakan “make a decision” (membuat keputusan).",
    },
    {
      key: "make-progress",
      rule: "Collocation · make progress",
      cue: "make / do / get",
      prompt: "You will ___ great progress if you practice speaking every day.",
      answer: "make",
      explanation: "Pasangan kata alami untuk kemajuan adalah “make progress” (bukan do progress).",
    },
    {
      key: "pay-attention",
      rule: "Collocation · pay attention",
      cue: "pay / give / take",
      prompt: "Please ___ attention to the safety instructions.",
      answer: "pay",
      explanation: "Ungkapan baku untuk memperhatikan adalah “pay attention (to)”.",
    },
    {
      key: "gain-experience",
      rule: "Collocation · gain experience",
      cue: "gain / make / do",
      prompt: "Internships help students ___ valuable work experience.",
      answer: "gain",
      accepted: ["gain", "get"],
      explanation: "Pasangan kata alami untuk memperoleh pengalaman adalah “gain experience” (atau get experience).",
    },
    {
      key: "take-responsibility",
      rule: "Collocation · take responsibility",
      cue: "take / make / do",
      prompt: "A good leader must ___ responsibility for the team's results.",
      answer: "take",
      explanation: "Ungkapan alami untuk memikul tanggung jawab adalah “take responsibility”.",
    },
    {
      key: "make-mistake",
      rule: "Collocation · make a mistake",
      cue: "make / do / take",
      prompt: "Don't be afraid to ___ mistakes when learning a new language.",
      answer: "make",
      explanation: "Untuk melakukan kesalahan, selalu gunakan “make a mistake / make mistakes” (bukan do mistakes).",
    },
    {
      key: "do-homework",
      rule: "Collocation · do homework/assignments",
      cue: "done / made / taken",
      prompt: "Have you ___ your English assignment yet?",
      answer: "done",
      explanation: "Untuk tugas atau pekerjaan rumah (homework/assignment), gunakan kata kerja “do” (V3: “done”).",
    },
    {
      key: "do-favor",
      rule: "Collocation · do someone a favor",
      cue: "do / make / give",
      prompt: "Could you please ___ me a small favor?",
      answer: "do",
      explanation: "Ungkapan meminta bantuan adalah “do someone a favor” (bukan make a favor).",
    },
    {
      key: "do-best",
      rule: "Collocation · do your best",
      cue: "do / make / give",
      prompt: "Just ___ your best in the interview tomorrow.",
      answer: "do",
      explanation: "Ungkapan melakukan yang terbaik adalah “do your best”.",
    },
    {
      key: "make-effort",
      rule: "Collocation · make an effort",
      cue: "makes / does / takes",
      prompt: "She always ___ an effort to speak English at the office.",
      answer: "makes",
      explanation: "Pasangan kata untuk berusaha adalah “make an effort” (subjek She → “makes”).",
    },
    {
      key: "take-break",
      rule: "Collocation · take a break",
      cue: "take / make / do",
      prompt: "You have worked for four hours; let's ___ a short break.",
      answer: "take",
      explanation: "Untuk beristirahat sejenak, gunakan “take a break”.",
    },
    {
      key: "take-notes",
      rule: "Collocation · take notes",
      cue: "take / make / do",
      prompt: "Students should ___ notes during the lecture.",
      answer: "take",
      accepted: ["take", "make"],
      explanation: "Ungkapan paling umum untuk mencatat saat kuliah/rapat adalah “take notes”.",
    },
    {
      key: "take-risk",
      rule: "Collocation · take a risk",
      cue: "take / make / do",
      prompt: "Successful entrepreneurs are willing to ___ calculated risks.",
      answer: "take",
      explanation: "Pasangan kata alami untuk mengambil risiko adalah “take a risk / take risks”.",
    },
    {
      key: "keep-promise",
      rule: "Collocation · keep a promise",
      cue: "keep / hold / make",
      prompt: "You should always ___ your promise to your friends.",
      answer: "keep",
      explanation: "Untuk menepati janji, gunakan “keep a promise” (bukan hold a promise).",
    },
    {
      key: "catch-cold",
      rule: "Collocation · catch a cold",
      cue: "catch / take / make",
      prompt: "Wear a warm jacket so you don't ___ a cold.",
      answer: "catch",
      accepted: ["catch", "get"],
      explanation: "Ungkapan alami untuk terkena flu/masuk angin adalah “catch a cold”.",
    },
    {
      key: "save-time",
      rule: "Collocation · save time",
      cue: "save / keep / spend",
      prompt: "Using keyboard shortcuts will ___ you a lot of time.",
      answer: "save",
      explanation: "Untuk menghemat waktu, gunakan “save time” (bukan keep time).",
    },
    {
      key: "break-habit",
      rule: "Collocation · break a habit",
      cue: "break / stop / lose",
      prompt: "It is hard to ___ a bad habit without daily discipline.",
      answer: "break",
      explanation: "Pasangan kata alami untuk menghentikan kebiasaan buruk adalah “break a habit”.",
    },
    {
      key: "reach-goal",
      rule: "Collocation · reach/achieve a goal",
      cue: "reach / arrive / get",
      prompt: "Consistent daily practice will help you ___ your fluency goal.",
      answer: "reach",
      accepted: ["reach", "achieve"],
      explanation: "Gunakan “reach a goal” atau “achieve a goal” untuk mencapai tujuan.",
    },
    {
      key: "meet-deadline",
      rule: "Collocation · meet a deadline",
      cue: "meet / catch / do",
      prompt: "Our developers worked hard to ___ the project deadline.",
      answer: "meet",
      explanation: "Ungkapan bisnis baku untuk memenuhi tenggat waktu adalah “meet a deadline”.",
    },
  ];
  for (const item of collocationItems) {
    add({
      id: `colloc-${item.key}`,
      topic: "collocations",
      rule: item.rule,
      cue: item.cue,
      prompt: item.prompt,
      hint: "Pilih kata kerja yang membentuk pasangan kata alami (natural collocation) dengan kata benda sesudahnya.",
      answer: item.answer,
      acceptedAnswers: item.accepted,
      explanation: item.explanation,
    });
  }

  const foundationQuestions: BasicsQuestion[] = [
    { id: "foundation-agreement-everyone", topic: "plurals", rule: "Subject–verb agreement", prompt: "Everyone in the class ___ ready.", cue: "is / are", answer: "is", hint: "Everyone adalah subjek tunggal. Pilih bentuk be yang sesuai.", explanation: "Everyone diperlakukan sebagai subjek tunggal, sehingga memakai is." },
    { id: "foundation-agreement-students", topic: "plurals", rule: "Subject–verb agreement", prompt: "The students in the classroom ___ ready.", cue: "is / are", answer: "are", hint: "Cari kata inti subjek sebelum memilih bentuk be.", explanation: "Kata inti subjek adalah students, yang jamak, sehingga memakai are." },
    { id: "foundation-agreement-basket", topic: "plurals", rule: "Subject–verb agreement", prompt: "The basket of apples ___ on the table.", cue: "is / are", answer: "is", hint: "Cari benda utama yang dibicarakan, bukan kata benda setelah of.", explanation: "Kata inti subjek adalah basket yang tunggal, sehingga memakai is." },
    { id: "foundation-agreement-works", topic: "plurals", rule: "Subject–verb agreement", prompt: "My sister ___ at a hospital.", cue: "work / works", answer: "works", hint: "Subjek tunggal orang ketiga memerlukan bentuk present simple yang sesuai.", explanation: "My sister adalah subjek tunggal orang ketiga, sehingga work menjadi works." },
    { id: "foundation-count-books", topic: "quantifiers", rule: "Countable nouns", prompt: "There are three ___ on the shelf.", cue: "book / books", answer: "books", hint: "Book dapat dihitung dan jumlahnya lebih dari satu.", explanation: "Book dapat dihitung. Setelah three gunakan bentuk jamak books." },
    { id: "foundation-count-water", topic: "quantifiers", rule: "Uncountable nouns", prompt: "Please give me a glass of ___.", cue: "water / waters", answer: "water", hint: "Water biasanya tidak dihitung langsung. Glass menyatakan satuannya.", explanation: "Water biasanya uncountable. Jumlahnya dapat dinyatakan dengan satuan a glass of water." },
    { id: "foundation-count-advice", topic: "quantifiers", rule: "Uncountable nouns", prompt: "She gave me a piece of ___.", cue: "advice / advices", answer: "advice", hint: "Advice adalah uncountable noun. Piece menyatakan satuannya.", explanation: "Advice tidak memakai bentuk jamak advices. Gunakan a piece of advice." },
    { id: "foundation-frequency-verb", topic: "adjectives", rule: "Adverbs of frequency", prompt: "She ___ breakfast before work.", cue: "usually eats / eats usually", answer: "usually eats", hint: "Usually umumnya diletakkan sebelum kata kerja utama.", explanation: "Usually biasanya berada sebelum kata kerja utama eats." },
    { id: "foundation-frequency-be", topic: "adjectives", rule: "Adverbs of frequency", prompt: "He ___ for class.", cue: "is always / always is", answer: "is always", hint: "Always umumnya diletakkan setelah bentuk be.", explanation: "Always biasanya diletakkan setelah kata kerja be, seperti is always." },
    { id: "foundation-frequency-aux", topic: "adjectives", rule: "Adverbs of frequency", prompt: "They have ___ finished their work on time.", cue: "often / oftens", answer: "often", hint: "Pilih bentuk adverb yang tepat setelah kata bantu have.", explanation: "Often tidak berubah mengikuti subjek dan dapat berada setelah kata bantu have." },
    { id: "foundation-possessive-singular", topic: "pronouns", rule: "Possessive nouns", prompt: "This is ___ book.", cue: "Rina's / Rinas", answer: "Rina's", acceptedAnswers: ["Rina's", "Rina’s"], hint: "Tambahkan apostrof dan s pada nama pemilik tunggal.", explanation: "Tambahkan 's pada Rina untuk menunjukkan bahwa buku itu miliknya." },
    { id: "foundation-possessive-plural", topic: "pronouns", rule: "Possessive nouns", prompt: "The ___ room is next to the library.", context: "Ruangan ini milik beberapa siswa.", cue: "students' / student's", answer: "students'", acceptedAnswers: ["students'", "students’"], hint: "Ruangan ini milik beberapa students. Letakkan apostrof setelah s jamak.", explanation: "Untuk pemilik jamak berakhiran s, tambahkan apostrof setelah s: students'." },
    { id: "foundation-possessive-irregular", topic: "pronouns", rule: "Possessive nouns", prompt: "The ___ toys are in the box.", cue: "children's / childrens'", answer: "children's", acceptedAnswers: ["children's", "children’s"], hint: "Children sudah jamak dan tidak berakhir dengan s.", explanation: "Children adalah bentuk jamak tidak beraturan, sehingga bentuk kepemilikannya children's." },
  ];
  foundationQuestions.forEach(add);
  EXTENDED_QUESTIONS.forEach(add);
  STRUCTURE_QUESTIONS.forEach(add);

  CURATED_QUESTIONS.forEach(add);
  EXPANSION_QUESTIONS.forEach(add);
  QUESTION_PATTERN_QUESTIONS.forEach(add);
  return pool;
}

export const BASICS_POOL = buildQuestionPool();

/** Shuffle a complete cycle, without repeating its last item at the next boundary. */
export function createDeck(filter: BasicsFilter, previousId?: string): BasicsQuestion[] {
  const deck = BASICS_POOL.filter((q) => filter === "all" || q.topic === filter);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  if (deck.length > 1 && deck[0].id === previousId) [deck[0], deck[1]] = [deck[1], deck[0]];
  return deck;
}

export function checkBasicsAnswer(q: BasicsQuestion, input: string): "empty" | "correct" | "incorrect" {
  const clean = (value: string) => value.trim().toLowerCase().replace(/[\u2018\u2019\u02bc]/g, "'")
    .replace(/[.!?]+$/, "").trim().replace(/\s+/g, " ");
  const normalized = clean(input);
  if (!normalized) return "empty";
  if (q.answer === NO_WORD && (normalized === "-" || normalized === "none" || normalized === NO_WORD)) {
    return "correct";
  }
  const accepted = q.acceptedAnswers ?? [q.answer];
  return accepted.some((ans) => clean(ans) === normalized) ? "correct" : "incorrect";
}

export function completedSentence(q: BasicsQuestion): string {
  const sentence = q.prompt.replace("___", q.answer === NO_WORD ? "" : q.answer).replace(/\s+/g, " ").trim();
  return sentence[0].toUpperCase() + sentence.slice(1);
}

export function mistakeHint(q: BasicsQuestion, input: string, locale: Locale = "id"): string {
  const en = locale === "en";
  if (q.id.startsWith("foundation-") || q.id.startsWith("ext-") || q.id.startsWith("structure-") || q.id.startsWith("there-it-") || q.id.startsWith("relative-") || q.id.startsWith("conjunction-")) return q.hint;
  if (q.id.startsWith("write-") || q.id.startsWith("question-formation-") || q.id.startsWith("topic-")) return q.hint;
  const word = input.trim().toLowerCase().replace(/\s+/g, " ");
  if (q.topic === "articles") {
    if (word === "the") return en
      ? "“The” points to something specific or already identified. Check whether the noun here is general."
      : "The menunjuk sesuatu yang sudah spesifik/dapat diidentifikasi. Periksa apakah konteks ini menyebut sesuatu secara umum.";
    if (word === NO_WORD || word === "-" || word === "none") return en
      ? "This blank requires an article (a / an / the). Check the context and the starting sound of the next word."
      : "Bagian ini membutuhkan artikel (a / an / the). Periksa konteks dan bunyi awal kata berikutnya.";
    if (word === "a" || word === "an") return en
      ? "Use a/an for singular countable nouns based on the starting sound (vowel vs consonant), not just spelling."
      : "A/an digunakan untuk kata benda tunggal yang dapat dihitung. Pilih berdasarkan konteks dan bunyi awal (vokal vs konsonan), bukan hanya huruf.";
    return en
      ? "Type a, an, the, or - if no article is needed."
      : "Ketik a, an, the, atau - jika tidak memerlukan artikel.";
  }
  if (q.topic === "prepositions") {
    if (q.answer === "for" && word === "since") return en
      ? "The phrase after the blank states a length of time (duration), so use “for”, not “since”."
      : "Setelah bagian kosong adalah rentang/durasi waktu (berapa lama), jadi gunakan “for”, bukan “since”.";
    if (q.answer === "since" && word === "for") return en
      ? "The phrase after the blank is a starting point in time, so use “since”, not “for”."
      : "Setelah bagian kosong adalah titik awal waktu (sejak kapan), jadi gunakan “since”, bukan “for”.";
    return en
      ? `${word === NO_WORD || word === "-" || word === "none" ? "Leaving out the preposition" : `“${word}”`} does not fit this time, place, or fixed phrase context.`
      : `Pilihan ${word === NO_WORD || word === "-" || word === "none" ? "tanpa preposisi" : `“${word}”`} belum sesuai dengan keterangan waktu, posisi, atau pasangan kata pada konteks ini.`;
  }
  if (q.topic === "habits") {
    if (q.answer === "used to" && word === "am used to") return en
      ? "Followed by a base verb (V1) for a discontinued past habit: use “used to”, not “am used to”."
      : "Diikuti V1 murni (kebiasaan masa lalu yang sudah berhenti): gunakan “used to”, bukan “am used to”.";
    if (q.answer === "am used to" && word === "used to") return en
      ? "Followed by V-ing meaning “already accustomed now”: use “am used to”, not “used to”."
      : "Diikuti V-ing dan bermakna “sudah terbiasa sekarang”: gunakan “am used to”, bukan “used to”.";
    return en
      ? `“${input.trim()}” does not fit here. Check whether the next verb is V1 (used to) or V-ing (be used to).`
      : `Pilihan “${input.trim()}” belum sesuai. Perhatikan apakah kata kerja sesudahnya berbentuk V1 (used to) atau V-ing (be used to).`;
  }
  if (q.topic === "conditionals") {
    if (q.prompt.startsWith("If ") && q.prompt.indexOf("___") < q.prompt.indexOf(",") && (word.startsWith("will ") || word.startsWith("would "))) {
      return en
        ? `Inside an “If …” clause, do not use “will” or “would”. Use the condition tense (“${q.answer}”).`
        : "Di dalam anak kalimat “If ...”, jangan gunakan “will” atau “would”. Gunakan tense kondisinya (“" + q.answer + "”).";
    }
    if (q.answer.startsWith("would have ") && word.startsWith("would ") && !word.startsWith("would have ")) {
      return en
        ? `This is a Third Conditional (past unreal with “had + V3”): use “${q.answer}”, not “${word}”.`
        : `Ini Third Conditional (penyesalan masa lalu dengan “had + V3”): gunakan “${q.answer}”, bukan “${word}”.`;
    }
    if (q.answer === "would not be" && word.includes("have been")) {
      return en
        ? "Notice “right now” at the end (Mixed Conditional — present result): use “would not be”."
        : "Perhatikan kata “right now” di ujung kalimat (Mixed Conditional — akibat dirasakan sekarang): gunakan “would not be”.";
    }
    return en
      ? `“${input.trim()}” does not match this conditional type. Check the tense in the other clause.`
      : `Bentuk “${input.trim()}” belum sesuai dengan tipe Conditional pada kalimat ini. Periksa klausa pasangan di sebelahnya.`;
  }
  if (q.topic === "collocations") {
    return en
      ? `In natural English, this noun collocates with “${q.answer}” rather than “${input.trim()}” (${q.rule.replace("Collocation · ", "")}).`
      : `Dalam bahasa Inggris alami, kata benda pada kalimat ini tidak berpasangan dengan “${input.trim()}”, melainkan “${q.answer}” (${q.rule.replace("Collocation · ", "")}).`;
  }
  if (q.topic === "pronouns") {
    const posAdjs = ["my", "your", "his", "her", "our", "their"];
    const posPros = ["mine", "yours", "his", "hers", "ours", "theirs"];
    if (posPros.includes(q.answer) && posAdjs.includes(word)) {
      return en
        ? `There is no noun after the blank, so use the standalone possessive pronoun “${q.answer}”, not “${word}”.`
        : `Tidak ada kata benda setelah bagian kosong, jadi gunakan possessive pronoun mandiri (“${q.answer}”), bukan “${word}”.`;
    }
    if (posAdjs.includes(q.answer) && posPros.includes(word)) {
      return en
        ? `A noun follows right after the blank, so use the possessive adjective “${q.answer}”, not “${word}”.`
        : `Ada kata benda tepat setelah bagian kosong, jadi gunakan possessive adjective (“${q.answer}”), bukan “${word}”.`;
    }
    if (q.answer.endsWith("self") || q.answer.endsWith("selves")) {
      return en
        ? `Subject and object refer to the same person: use the reflexive pronoun “${q.answer}”.`
        : `Subjek dan objek merujuk pada orang yang sama (diri sendiri): gunakan reflexive pronoun “${q.answer}”.`;
    }
    if (word === q.cue?.toLowerCase()) {
      return en
        ? `“${q.cue}” is the subject form. Change it to match its grammatical role here (“${q.answer}”).`
        : `“${q.cue}” adalah bentuk subjek. Ubah menjadi bentuk yang sesuai dengan posisinya di kalimat (“${q.answer}”).`;
    }
    return en
      ? `“${input.trim()}” is not the right pronoun form for “${q.cue}” in this position.`
      : `Bentuk kata ganti “${input.trim()}” belum tepat untuk kata dasar “${q.cue}” pada posisi ini.`;
  }
  if (q.topic === "quantifiers") {
    if (q.answer === "much" && word === "many") return en ? "The noun after the blank is uncountable, so use “much”, not “many”." : "Kata benda setelah bagian kosong tidak dapat dihitung (uncountable), jadi gunakan “much”, bukan “many”.";
    if (q.answer === "many" && word === "much") return en ? "The noun after the blank is plural countable, so use “many”, not “much”." : "Kata benda setelah bagian kosong dapat dihitung dan jamak (countable), jadi gunakan “many”, bukan “much”.";
    if (q.answer === "some" && word === "any") return en ? "For positive sentences or polite offers (Would you like…?), use “some”, not “any”." : "Untuk kalimat positif atau tawaran sopan (Would you like…?), gunakan “some”, bukan “any”.";
    if (q.answer === "any" && word === "some") return en ? "For negatives or neutral questions, use “any”, not “some”." : "Untuk kalimat negatif atau pertanyaan umum, gunakan “any”, bukan “some”.";
    if (q.answer === "a few" && (word === "a little" || word === "little")) return en ? "The noun is plural countable: use “a few”, not “a little”." : "Kata benda sesudahnya dapat dihitung (countable jamak): gunakan “a few”, bukan “a little”.";
    if (q.answer === "a little" && (word === "a few" || word === "few")) return en ? "The noun is uncountable: use “a little”, not “a few”." : "Kata benda sesudahnya tidak dapat dihitung (uncountable): gunakan “a little”, bukan “a few”.";
    return en
      ? `“${input.trim()}” does not fit here. Check whether the noun is countable/uncountable and whether the clause is positive/negative.`
      : `Pilihan quantifier “${input.trim()}” belum sesuai. Perhatikan apakah bendanya countable/uncountable atau kalimatnya positif/negatif.`;
  }
  if (q.topic === "comparatives") {
    if (word === `more ${q.cue}` && !q.answer.startsWith("more ")) {
      return en ? `“${q.cue}” does not take “more”. Use “${q.answer}”.` : `Kata sifat “${q.cue}” tidak memakai “more”. Gunakan bentuk “${q.answer}”.`;
    }
    if (word === `most ${q.cue}` && !q.answer.startsWith("most ")) {
      return en ? `“${q.cue}” does not take “most”. Use “${q.answer}”.` : `Kata sifat “${q.cue}” tidak memakai “most”. Gunakan bentuk “${q.answer}”.`;
    }
    if (word === "gooder" || word === "badder" || word === "goodest" || word === "baddest") {
      return en ? `“${q.cue}” is an irregular adjective: use “${q.answer}”.` : `“${q.cue}” adalah kata sifat tidak beraturan (irregular): gunakan “${q.answer}”.`;
    }
    const isComp = q.prompt.includes(" than ");
    if (isComp && (word.endsWith("est") || word.startsWith("most "))) {
      return en ? `“than” compares two items: use the comparative (“${q.answer}”), not superlative.` : `Ada kata “than” (membandingkan dua hal): gunakan bentuk comparative (“${q.answer}”), bukan superlative.`;
    }
    if (!isComp && (word.endsWith("er") || word.startsWith("more "))) {
      return en ? `With “the” before the blank, use the superlative (“${q.answer}”).` : `Kalimat ini menyatakan “paling …” (ada “the” sebelum bagian kosong): gunakan bentuk superlative (“${q.answer}”).`;
    }
    return en ? `“${input.trim()}” is not the right comparison form for “${q.cue}”.` : `Bentuk perbandingan “${input.trim()}” belum tepat untuk kata dasar “${q.cue}”.`;
  }
  if (q.topic === "adjectives") {
    if (q.answer.endsWith("ed") && word.endsWith("ing")) {
      return en ? `-ing (“${word}”) describes the cause; for a person's feeling, use -ed (“${q.answer}”).` : `Akhiran -ing (“${word}”) menggambarkan sifat penyebabnya, sedangkan untuk perasaan orang gunakan akhiran -ed (“${q.answer}”).`;
    }
    if (q.answer.endsWith("ing") && word.endsWith("ed")) {
      return en ? `-ed (“${word}”) describes a person's feeling; for the cause/thing, use -ing (“${q.answer}”).` : `Akhiran -ed (“${word}”) hanya untuk perasaan orang; untuk sifat benda/situasi penyebabnya gunakan -ing (“${q.answer}”).`;
    }
    if (q.answer === "hard" && word === "hardly") {
      return en ? "Watch out: “hardly” means “almost not”. For “with great effort”, the adverb is “hard”." : "Hati-hati: “hardly” berarti “hampir tidak”. Untuk arti “dengan giat/keras”, adverb-nya tetap “hard”.";
    }
    if (q.answer === "fast" && word === "fastly") {
      return en ? "“fastly” is not a standard word; both adjective and adverb are “fast”." : "Dalam bahasa Inggris tidak ada kata “fastly”; baik adjective maupun adverb tetap “fast”.";
    }
    if (q.answer === "well" && word === "good") {
      return en ? "To describe how an action is done, change adjective “good” to adverb “well”." : "Untuk menerangkan cara melakukan kata kerja aksi, ubah adjective “good” menjadi adverb “well”.";
    }
    if (q.answer.endsWith("ly") && word === q.cue) {
      return en ? `This blank modifies a verb, so change adjective “${q.cue}” to adverb (-ly): “${q.answer}”.` : `Bagian ini menerangkan kata kerja, jadi ubah adjective “${q.cue}” menjadi adverb (-ly): “${q.answer}”.`;
    }
    if (!q.answer.endsWith("ly") && word.endsWith("ly")) {
      return en ? `After a linking verb (look/smell/be) or before a noun, use adjective “${q.answer}”, not adverb “${word}”.` : `Setelah linking verb (look/smell/be) atau sebelum kata benda, gunakan adjective “${q.answer}”, bukan adverb “${word}”.`;
    }
    return en ? `“${input.trim()}” doesn't fit here. Check whether an adjective or adverb is needed.` : `Bentuk “${input.trim()}” belum tepat. Perhatikan apakah posisi ini membutuhkan adjective atau adverb.`;
  }
  if (q.topic === "gerunds") {
    const expectsInfinitive = q.answer.startsWith("to ");
    if (expectsInfinitive && word.endsWith("ing") && !word.startsWith("to ")) return en ? `The word before the blank requires a to-infinitive (“${q.answer}”), not a gerund (“${word}”).` : `Kata kerja sebelum bagian kosong ini membutuhkan to-infinitive (“${q.answer}”), bukan gerund (“${word}”).`;
    if (expectsInfinitive && word === q.cue) return en ? `Add “to” before the base verb: “${q.answer}”.` : `Tambahkan “to” sebelum kata kerja dasar: “${q.answer}”.`;
    if (expectsInfinitive && word.startsWith("to ") && word.endsWith("ing")) return en ? `After infinitive “to”, use the base verb V1 (“${q.answer}”), not -ing.` : `Setelah “to” pada infinitive, gunakan bentuk dasar V1 (“${q.answer}”), bukan -ing.`;
    if (!expectsInfinitive && word.startsWith("to ")) return en ? `This position requires a gerund (-ing) “${q.answer}”, not a to-infinitive.` : `Posisi ini membutuhkan gerund (-ing) “${q.answer}”, bukan to-infinitive.`;
    if (!expectsInfinitive && word === q.cue) return en ? `Change the base verb “${q.cue}” to its gerund (-ing) form: “${q.answer}”.` : `Ubah kata dasar “${q.cue}” menjadi bentuk gerund (-ing): “${q.answer}”.`;
    return en ? `“${input.trim()}” doesn't fit. Check whether this pattern needs a gerund (-ing) or to-infinitive (to + V1).` : `Bentuk “${input.trim()}” belum tepat. Perhatikan apakah posisi ini membutuhkan gerund (-ing) atau to-infinitive (to + V1).`;
  }
  if (q.topic === "relatives") {
    if (q.answer === "which" && word === "that") return en ? "There is a comma before the blank (non-defining clause): never use “that”; use “which”." : "Ada tanda koma sebelum bagian kosong (non-defining clause): tidak boleh memakai “that”, gunakan “which”.";
    if (q.answer === "that" && !q.acceptedAnswers && word === "which") return en ? "After superlatives (the best/first/only) or everything/something, use “that”, not “which”." : "Setelah superlatif (the best/first/only) atau everything/something, gunakan “that”, bukan “which”.";
    if (q.answer === "who" && (word === "which" || word === "that")) return q.prompt.includes(",")
      ? (en ? "A non-defining clause between commas referring to a person requires “who”, not “that” or “which”." : "Klausa dengan koma yang merujuk pada orang wajib memakai “who”, bukan “that” atau “which”.")
      : (en ? "This refers to a person, not a thing: use “who”." : "Yang dijelaskan adalah orang, bukan benda: gunakan “who”.");
    if (q.answer === "whose") return en ? "The word after the blank is a possessed noun: use “whose” to show possession." : "Kata setelah bagian kosong adalah benda yang dimiliki: gunakan “whose” untuk menyatakan kepemilikan.";
    if (q.answer === "where" && (word === "which" || word === "that")) return en ? "This clause describes the place where an action happens: use “where”." : "Klausa ini menjelaskan tempat terjadinya suatu aktivitas (di mana): gunakan “where”.";
    if (word === "who" && (q.answer === "that" || q.answer === "which")) return en ? "“Who” is only for people; for things use “that” or “which”." : "“Who” hanya untuk orang; untuk benda gunakan “that” atau “which”.";
    return en ? `“${input.trim()}” doesn't fit here. Choose between that, which, who, whose, or where based on the noun.` : `Kata penghubung “${input.trim()}” belum sesuai. Pilih antara that, which, who, whose, atau where sesuai konteks kalimat.`;
  }
  if (q.topic === "modals") {
    if (word.includes(" to")) return en ? "Core modals (can, could, should, must, might) take a bare V1 without “to”." : "Modal auxiliary (can, could, should, must, might) langsung diikuti V1 murni tanpa “to”.";
    if (q.answer === "could" && word === "can" && (q.rule.includes("masa lalu") || q.rule.toLowerCase().includes("past"))) return en ? "The context is in the past: use “could”, not “can”." : "Konteks kalimat ini berada di masa lalu: gunakan bentuk lampau “could”, bukan “can”.";
    if (q.answer === "can" && word === "could") return en ? "This describes present ability: use “can”." : "Konteks ini menyatakan kemampuan saat ini (fakta sekarang): gunakan “can”.";
    return en ? `“${input.trim()}” doesn't match the intended modal meaning (${q.rule.toLowerCase()}).` : `Modal “${input.trim()}” belum sesuai dengan makna pada konteks ini (${q.rule.toLowerCase()}).`;
  }
  if (q.topic === "conjunctions") {
    if (q.answer === "although" && word === "but") return en ? "“But” cannot open a subordinate clause like this; use “although”." : "“But” tidak diletakkan di awal kalimat seperti ini atau tanpa koma di tengah klausa bertingkat; gunakan “although”.";
    if (q.answer === "but" && (word === "although" || word === "because")) return en ? "These two contrasting main clauses are joined after a comma: use “but”." : "Dua klausa utama ini berlawanan dan dipisahkan koma: gunakan “but”.";
    if (q.answer === "because" && word === "so") return en ? "The clause after the blank gives the reason, not the result: use “because”." : "Klausa setelah bagian kosong adalah penyebab (alasan), bukan akibat: gunakan “because”.";
    if (q.answer === "so" && word === "because") return en ? "The clause after the blank gives the result of the first clause: use “so”." : "Klausa setelah bagian kosong adalah hasil/akibat dari klausa pertama: gunakan “so”.";
    if (q.answer === "unless" && word === "if") return en ? "Using “if” reverses the meaning here. Use “unless” (= if … not)." : "Menggunakan “if” di sini membuat maknanya terbalik dari konteks kalimat. Gunakan “unless” (kecuali jika).";
    return en ? `“${input.trim()}” does not fit the logical relationship between the two clauses.` : `Kata sambung “${input.trim()}” belum sesuai dengan hubungan logika antar kedua klausa.`;
  }
  if (q.topic === "plurals") {
    return en ? `“${input.trim()}” doesn't fit here. Check whether the noun is singular, plural, or always plural.` : `Bentuk “${input.trim()}” belum sesuai. Perhatikan jumlah atau ciri kata bendanya (tunggal, jamak, atau selalu jamak).`;
  }
  return q.hint;
}

export interface BasicsTopicGuide {
  summary: string;
  rules: Array<{ label: string; detail: string; visual?: GuideVisual; pattern?: string }>;
  examples: string[];
}

export const BASICS_TOPIC_GUIDES: Record<BasicsTopic, BasicsTopicGuide> = {
  ...EXTENDED_GUIDES,
  ...EXPANSION_GUIDES,
  ...STRUCTURE_GUIDES,
  transitions: TRANSITION_GUIDE_ID,
  dependentPrepositions: DEPENDENT_PREPOSITION_GUIDE_ID,
  articles: {
    summary: "Articles (a, an, the, atau tanpa artikel) menentukan apakah suatu kata benda bersifat umum (belum spesifik) atau sudah spesifik/diketahui bersama.",
    rules: [
      { visual: ARTICLE_GUIDE_VISUALS.a, label: "a + bunyi konsonan", detail: "Gunakan a sebelum frasa benda tunggal yang dapat dihitung dan belum spesifik, jika bunyi awal kata sesudahnya konsonan: a doctor, a university. Pilih berdasarkan bunyi, bukan huruf; university dimulai dengan bunyi /y/." },
      { visual: ARTICLE_GUIDE_VISUALS.an, label: "an + bunyi vokal", detail: "Gunakan an sebelum frasa benda tunggal yang dapat dihitung dan belum spesifik, jika bunyi awal kata sesudahnya vokal: an engineer, an honest person. Huruf h pada honest tidak dibunyikan; karena itu gunakan an honest person." },
      { visual: ARTICLE_GUIDE_VISUALS.the, label: "the (spesifik, unik, alat musik & kelompok)", detail: "Untuk benda yang sudah disebut sebelumnya, spesifik, atau hanya ada satu (the sun, the book I bought). Gunakan the juga untuk alat musik (play the piano), samudra/sungai/pegunungan (the Atlantic Ocean, the Alps), serta the + adjective untuk kelompok orang (the elderly, the poor)." },
      { visual: ARTICLE_GUIDE_VISUALS.zero, label: "Tanpa artikel (-)", detail: "Untuk nama bahasa, olahraga, gunung/danau tunggal (Mount Rinjani, Lake Toba), kata benda jamak/uncountable secara umum (Cats need water), serta institusi yang digunakan sesuai fungsi utamanya (in hospital, at school, go to bed)." },
    ],
    examples: [
      "Rina is an engineer at a technology company.",
      "I bought a book yesterday. The book is very interesting.",
      "Maya plays the piano, while her brother plays badminton.",
      "We speak English at the office.",
    ],
  },
  prepositions: {
    summary: "Prepositions (kata depan) menghubungkan waktu, tempat/posisi, arah, maupun pasangan kata sifat, kata benda, dan kata kerja tertentu.",
    rules: [
      { visual: PREPOSITION_GUIDE_VISUALS.time, label: "in / on / at · on time vs in time", detail: "in = bulan/tahun (in July, in 2024) · on = hari/tanggal (on Monday) · at = jam/titik waktu (at 7 a.m., at noon). Bedakan: on time = tepat jadwal (punctual), sedangkan in time = cukup awal / masih sempat (in time to catch the flight)." },
      { visual: PREPOSITION_GUIDE_VISUALS.place, label: "in / on / at (Tempat)", detail: "in = di dalam ruang/wadah (in the box) · on = menempel di permukaan (on the table) · at = titik spesifik (at the bus stop)." },
      { visual: PREPOSITION_GUIDE_VISUALS.duration, label: "for vs since vs during · by vs until", detail: "for + durasi angka (for three hours) · since + titik awal (since 2022) · during + kata benda kegiatan (during the flight). Gunakan by untuk batas tenggat (submitted by Friday) dan until untuk kegiatan yang terus berlangsung hingga titik tersebut (waited until Friday)." },
      { visual: PREPOSITION_GUIDE_VISUALS.pairs, label: "Fungsi: with, for, of, from", detail: "with = alat (write with a pen) · for = penerima (a gift for Emma) · of = bagian atau judul (the title of the book) · from = asal atau pengirim (a letter from Emma). Pasangan tetap seperti interested in dan depend on dibahas di topik Dependent Prepositions." },
      { visual: PREPOSITION_GUIDE_VISUALS.questions, label: "Verb + preposition dalam pertanyaan", detail: "wait for, listen to, talk about, look at, shop for. Saat objek preposisi ditanyakan, preposisi sering berada di akhir: Who are you waiting for? Bentuk formal For whom are you waiting? juga benar." },
      { visual: PREPOSITION_GUIDE_VISUALS.noPreposition, label: "Waktu tanpa in/on/at", detail: "Ungkapan waktu dengan next, last, this, atau every biasanya langsung dipakai tanpa in/on/at: next Monday, last week, this morning, every day. Tomorrow dan yesterday juga langsung dipakai." },
    ],
    examples: [
      "The meeting is on Monday at 9 a.m., and the report is due by Friday.",
      "She has lived in Jakarta since 2022.",
      "We arrived at the airport just in time to catch our flight.",
      "Who are you waiting for?",
    ],
  },
  habits: {
    summary: "“Used to”, “would”, dan “be/get used to” sama-sama membahas kebiasaan, tetapi berbeda waktu, cakupan makna, serta bentuk kata kerja sesudahnya.",
    rules: [
      { visual: HABIT_GUIDE_VISUALS.past, label: "used to + V1", detail: "Kebiasaan atau keadaan di masa lalu yang sekarang sudah tidak terjadi lagi. Diikuti kata kerja dasar (V1): I used to smoke. · She used to live in Bali." },
      { visual: HABIT_GUIDE_VISUALS.wouldVsUsedTo, label: "would + V1 vs used to + V1", detail: "Untuk tindakan berulang di masa lalu (repeated actions), baik would + V1 maupun used to + V1 dapat digunakan (Every summer, we would visit the lake). Namun untuk keadaan masa lalu (past states seperti be, live, have, own), wajib gunakan used to + V1 (This shop used to be a cinema, bukan would be)." },
      { visual: HABIT_GUIDE_VISUALS.accustomed, label: "be used to + V-ing / kata benda", detail: "Berarti “sudah terbiasa (dengan)” sekarang. “be” menyesuaikan subjek (am/is/are/was), diikuti V-ing atau kata benda: I am used to waking up early. · He is used to the noise." },
      { visual: HABIT_GUIDE_VISUALS.negativeQuestion, label: "Bentuk negatif & tanya (used to)", detail: "Masa lalu: didn't use to + V1 (I didn't use to like coffee) dan Did you use to …? (perhatikan “use”, bukan “used”)." },
      { visual: HABIT_GUIDE_VISUALS.gettingAccustomed, label: "Get used to: proses menjadi terbiasa", detail: "Get used to + V-ing/kata benda menyatakan proses menjadi terbiasa. I am getting used to waking up early berarti masih beradaptasi; I am used to waking up early berarti sudah terbiasa. To pada kedua ungkapan ini adalah preposisi, bukan penanda to-infinitive." },
    ],
    examples: [
      "I used to wake up late, but now I am used to waking up early.",
      "Every summer when we were kids, we would visit our grandparents.",
      "This bookstore used to be a cinema thirty years ago.",
      "Did you use to play football at school?",
      "I am getting used to waking up early.",
    ],
  },
  questions: {
    summary: "Pilih cara bertanya sesuai maksud: meminta informasi, memeriksa dugaan, meminta pendapat, atau mengonfirmasi kabar. Mulai dari pertanyaan langsung, lalu pelajari pola negatif, indirect questions, tags, dan konfirmasi dalam percakapan.",
    rules: [
      { visual: QUESTION_GUIDE_VISUALS.direct, label: "Yes/No dan Wh-", detail: "Letakkan kata bantu sebelum subjek: Does she work? Where does she work? Setelah do, does, dan did gunakan kata kerja dasar." },
      { visual: QUESTION_GUIDE_VISUALS.beModal, label: "Be dan modal", detail: "Letakkan be atau modal sebelum subjek: Are they ready? What can you do?" },
      { visual: QUESTION_GUIDE_VISUALS.who, label: "Who sebagai subjek", detail: "Who called you? menanyakan pelaku. Who did you call? menanyakan orang yang dihubungi." },
      { visual: QUESTION_GUIDE_VISUALS.prepositions, label: "Preposisi dan jumlah", detail: "Who are you waiting for? How many books? How much water?" },
      { visual: QUESTION_GUIDE_VISUALS.indirect, label: "Indirect question", detail: "Setelah Could you tell me atau Do you know, klausa di dalamnya memakai urutan pernyataan: where she works, bukan where does she work. Untuk pertanyaan yes/no gunakan if atau whether: Do you know if she is coming?" },
      { visual: QUESTION_GUIDE_VISUALS.tags, label: "Question tags & pengecualian khusus", detail: "Pada pola konfirmasi awal, pernyataan positif diikuti tag negatif (She's ready, isn't she?) dan pernyataan negatif diikuti tag positif (They don't drive, do they?). Perhatikan bentuk khusus: I am → aren't I?, Let's → shall we?, Everyone/Someone → they (Everyone is here, aren't they?), serta never/hardly/rarely memakai tag positif (He never complains, does he?). Pola tag lain dalam percakapan dapat membawa makna berbeda." },
      ...QUESTION_GUIDE_ADDITIONS.id,
    ],
    examples: ["Where did she go?", "Who called you?", "Isn't she coming?", "Do you know if she is coming?", "Do you think she will join us?", "I'm on the list, aren't I?", "Let's take a break, shall we?", "Could you tell me where she works?", "You're moving to Bali?", "Are you going to apply for the job?"],
  },
  plurals: {
    summary: "Singular & Plural mengatur perubahan kata benda dari tunggal menjadi jamak, termasuk kata benda tak terhitung (uncountable) dan kata benda yang selalu jamak.",
    rules: [
      { visual: PLURAL_GUIDE_VISUALS.agreement, label: "Subject–verb agreement", detail: "Kata kerja mengikuti kata inti subjek: Everyone is ready dan the students are ready. Dalam the basket of apples is, basket adalah inti tunggalnya. Pada Present Simple positif verbal, he/she/it memakai V1-s/-es, sedangkan I/you/we/they memakai V1. Untuk be, gunakan I am, he/she/it is, dan you/we/they are." },
      { visual: PLURAL_GUIDE_VISUALS.regular, label: "Reguler (+s / +es)", detail: "Umumnya ditambah -s (books, desks). Kata berakhiran -s, -x, -ch, -sh ditambah -es (boxes, buses)." },
      { visual: PLURAL_GUIDE_VISUALS.y, label: "Akhiran huruf -y", detail: "Konsonan + y berubah menjadi -ies (baby → babies). Vokal + y cukup ditambah -s (toy → toys)." },
      { visual: PLURAL_GUIDE_VISUALS.irregular, label: "Irregular (Tidak beraturan)", detail: "Berubah bentuk atau tetap sama: child → children, person → people, mouse → mice, sheep → sheep." },
      { visual: PLURAL_GUIDE_VISUALS.specialNouns, label: "Uncountable, selalu jamak, -ics & compound modifier", detail: "Furniture, luggage, information, dan advice adalah uncountable tunggal (tanpa -s). Police serta benda berpasangan (scissors, trousers, glasses) memakai verb jamak. Nama ilmu berakhiran -ics (Mathematics, Physics) memakai verb tunggal. Kata benda berangka dengan tanda hubung sebelum noun tetap tunggal (a fifteen-minute break)." },
    ],
    examples: [
      "There is one book on the desk, and there are three boxes on the floor.",
      "All the furniture in this room is new.",
      "The police are investigating the case.",
      "We had a fifteen-minute break.",
    ],
  },
  pronouns: {
    summary: "Pronouns & Possessives menggantikan kata benda sesuai posisinya (subjek, objek, kepemilikan, refleksif, timbal balik, atau kata ganti tak tentu).",
    rules: [
      { visual: PRONOUN_GUIDE_VISUALS.owners, label: "Possessive nouns & double possessive (of mine)", detail: "Tambahkan 's pada pemilik tunggal (Rina's book), apostrof setelah s jamak (students' room), dan 's pada jamak tak beraturan (children's toys). Pada pola a friend/colleague of ..., gunakan possessive pronoun mandiri: a colleague of mine (bukan of me)." },
      { visual: PRONOUN_GUIDE_VISUALS.subjectObject, label: "Subject vs Object", detail: "Pilih bentuk sesuai fungsi: I/she/they untuk subjek; me/her/them untuk objek verb atau preposisi. She called me dan This gift is for them menunjukkan perbedaannya. Posisi subjek mengikuti struktur kalimat; pertanyaan seperti Did she call? tetap memakai she, bukan her." },
      { visual: PRONOUN_GUIDE_VISUALS.possessiveAdjective, label: "Possessive Adjective", detail: "Penentu kepemilikan diikuti kata benda: my, your, his, her, its, our, their (my bag, her laptop). Its tidak memakai apostrof: its paw. It’s dengan apostrof adalah singkatan it is atau it has, bukan penentu kepemilikan." },
      { visual: PRONOUN_GUIDE_VISUALS.possessivePronoun, label: "Possessive Pronoun", detail: "Berdiri sendiri tanpa kata benda sesudahnya: mine, yours, his, hers, ours, theirs (This bag is mine)." },
      { visual: PRONOUN_GUIDE_VISUALS.reflexive, label: "Reflexive (-self/-selves) vs Reciprocal (each other) & Indefinite", detail: "Gunakan -self/-selves ketika subjek dan objek adalah orang yang sama (taught himself), tetapi gunakan each other / one another untuk aksi timbal balik (saling mengenal: known each other). Untuk indefinite pronouns (something, anything, nothing), letakkan adjective sesudahnya: something important, anything new." },
    ],
    examples: [
      "She called me yesterday to borrow my notebook.",
      "This umbrella is hers, and that one is mine.",
      "Maya and Rina have known each other for years.",
      "Did you learn anything new at the workshop?",
    ],
  },
  quantifiers: {
    summary: "Quantifiers menyatakan jumlah atau kuantitas benda berdasarkan apakah benda tersebut dapat dihitung (countable) atau tidak (uncountable), serta umum atau spesifik.",
    rules: [
      { visual: QUANTIFIER_GUIDE_VISUALS.countability, label: "Countable vs uncountable nouns", detail: "Countable nouns dapat dihitung: one book, three books. Uncountable nouns seperti water dan advice biasanya memakai satuan: a glass of water, a piece of advice." },
      { visual: QUANTIFIER_GUIDE_VISUALS.manyMuch, label: "many vs much vs plenty of / a lot of", detail: "many + benda jamak countable (many books) · much + uncountable terutama pada kalimat negatif/tanya (much water, much time). Pada kalimat positif, a lot of / lots of / plenty of dapat dipakai untuk countable maupun uncountable (plenty of time, a lot of books)." },
      { visual: QUANTIFIER_GUIDE_VISUALS.fewLittle, label: "a few vs a little", detail: "a few = beberapa (+ countable jamak: a few minutes) · a little = sedikit (+ uncountable: a little sugar, a little patience)." },
      { visual: QUANTIFIER_GUIDE_VISUALS.someAny, label: "some vs any · most vs most of the", detail: "Some lazim dalam pernyataan positif dan tawaran (Would you like some tea?); any lazim pada negatif dan pertanyaan netral. Gunakan Most + noun langsung untuk makna umum (Most tourists), tetapi wajib gunakan Most of + the/these/my + noun untuk kelompok spesifik (Most of the participants)." },
      { visual: QUANTIFIER_GUIDE_VISUALS.smallAmount, label: "A few / a little vs few / little", detail: "A few dan a little menekankan adanya sejumlah kecil benda (bermakna positif/cukup). Few dan little tanpa a menekankan sedikitnya jumlah (hampir tidak ada / dirasa kurang)." },
    ],
    examples: [
      "How much money and how many books did you bring?",
      "I only need a few minutes and a little rest.",
      "Most tourists love Bali, and most of the hotels are full.",
    ],
  },
  comparatives: {
    summary: "Comparatives membandingkan dua hal (lebih ... daripada), sedangkan Superlatives menyatakan yang paling ... di antara banyak hal.",
    rules: [
      { visual: COMPARATIVE_GUIDE_VISUALS.comparative, label: "Comparative (... than)", detail: "Comparative membandingkan satu hal dengan hal lain. Banyak adjective satu suku kata memakai -er: taller, faster. Kata lebih panjang umumnya memakai more: more expensive, more interesting. Banyak kata dua suku kata berakhiran -y memakai -ier: happier, heavier. Gunakan than untuk menyebut pembanding, dan jangan gabungkan more dengan -er." },
      { visual: COMPARATIVE_GUIDE_VISUALS.superlative, label: "Superlative (the ... in / of)", detail: "Superlative memilih yang paling dalam suatu kelompok: the tallest student in the class, the most expensive bag in the shop. Gunakan preposisi in untuk tempat/kelompok (in the world, in our team) dan of untuk periode waktu atau jumlah (the happiest day of my life)." },
      { visual: COMPARATIVE_GUIDE_VISUALS.irregular, label: "Irregular (Tidak beraturan)", detail: "good → better → the best · bad → worse → the worst · far → farther/further → the farthest/furthest." },
      { visual: COMPARATIVE_GUIDE_VISUALS.spelling, label: "Perubahan ejaan", detail: "Beberapa pola umum: big menggandakan g menjadi bigger/biggest; happy mengubah y menjadi i pada happier/happiest; nice yang sudah berakhiran e cukup ditambah -r/-st menjadi nicer/nicest." },
      { visual: COMPARATIVE_GUIDE_VISUALS.modifiersDouble, label: "Modifiers (much/far), The ... the ... & the same as", detail: "Gunakan much, far, a lot, atau a bit sebelum comparative (much faster, bukan very faster). Gunakan The + comparative ..., the + comparative ... untuk menyatakan semakin ..., semakin ... . Untuk kesetaraan, gunakan as ... as dan the same ... as (bukan the same like)." },
    ],
    examples: [
      "This laptop is much faster than my old one.",
      "The more you practice, the more confident you will become.",
      "Finishing her thesis was the happiest moment of her university life.",
    ],
  },
  adjectives: {
    summary: "Adjective menerangkan kata benda atau keadaan subjek setelah linking verb. Adverb dapat menerangkan verb, adjective, atau adverb lain, misalnya cara atau frekuensi. Pilih dari fungsi dan makna dalam kalimat; akhiran -ly, -ed, atau -ing saja belum cukup untuk menentukan penggunaannya.",
    rules: [
      { visual: ADJECTIVE_GUIDE_VISUALS.order, label: "Word order (OSASCOMP), too/enough & so/such", detail: "Too mendahului adjective (too hot), sedangkan enough mengikutinya (light enough). Urutan adjective mengikuti Opinion → Size → Age → Shape → Color → Origin → Material (a beautiful old house, a small round wooden table). Gunakan so + adjective/adverb (so clear) dan such + (a/an) + adj + noun (such a good movie)." },
      { visual: ADJECTIVE_GUIDE_VISUALS.frequency, label: "Posisi adverbs of frequency", detail: "Usually dan always umumnya berada sebelum kata kerja utama (she usually eats), setelah be (he is always late), atau setelah kata bantu pertama (they have often finished early)." },
      { visual: ADJECTIVE_GUIDE_VISUALS.adjectiveAdverb, label: "Adjective vs Adverb (-ly) & posisi manner", detail: "Maya is careful menjelaskan sifat Maya melalui linking verb be; careful adalah adjective. Maya drives carefully menjelaskan cara melakukan tindakan; carefully adalah adverb. Jika verb memiliki objek langsung, letakkan adverb of manner setelah objek (Emma writes the report carefully, bukan Emma writes carefully the report)." },
      { visual: ADJECTIVE_GUIDE_VISUALS.irregular, label: "Irregular Adverb & pasangan berbeda makna", detail: "good → well · fast → fast · hard → hard (giat) vs hardly (hampir tidak) · late (terlambat) vs lately (akhir-akhir ini) · near (dekat) vs nearly (hampir/nyaris)." },
      { visual: ADJECTIVE_GUIDE_VISUALS.feelings, label: "Adjective -ed vs -ing", detail: "Pada pasangan adjective perasaan ini, -ed menggambarkan yang dirasakan (bored, tired, interested); -ing menggambarkan sifat penyebab perasaan (boring, tiring, interesting). Maya is bored berarti Maya merasa bosan; Maya is boring berarti Maya membuat orang lain bosan." },
    ],
    examples: [
      "She is a fluent speaker and she speaks English fluently.",
      "It was such a good movie that we watched it twice.",
      "He worked very hard and performed well in the interview.",
      "The long meeting was exhausting, so everyone felt exhausted.",
    ],
  },
  gerunds: {
    summary: "Gerund (V-ing) menyebut kegiatan dan dapat berfungsi sebagai subjek atau pelengkap preposisi. To-infinitive berbentuk to + kata kerja dasar (V1). Pilih bentuk berdasarkan fungsi dalam kalimat, pola kata sebelumnya, dan makna yang ingin disampaikan; jangan hanya melihat akhiran -ing atau kata to.",
    rules: [
      { visual: GERUND_GUIDE_VISUALS.subject, label: "Gerund sebagai subjek", detail: "Swimming is healthy berarti kegiatan berenang itu sehat. Swimming menjadi subjek; bukan orang yang sedang berenang. Bentuk V1 saja tidak tepat untuk pola ini: gunakan Swimming is healthy, bukan Swim is healthy." },
      { visual: GERUND_GUIDE_VISUALS.continuous, label: "Bedakan gerund dari continuous", detail: "Dalam Swimming is healthy, swimming menyebut kegiatan sebagai subjek. Dalam She is swimming, is swimming adalah rangkaian verb Present Continuous: dia sedang berenang. Jadi tidak semua bentuk -ing adalah gerund." },
      { visual: GERUND_GUIDE_VISUALS.preposition, label: "Preposition + gerund (V-ing)", detail: "Jika kata kerja langsung menjadi pelengkap preposisi untuk menyebut kegiatan, gunakan V-ing: for improving customer engagement, interested in learning, without checking, dan by practising. Gunakan for improving, bukan for improve atau for to improve. Preposisi juga bisa diikuti frasa benda atau kata ganti: for the team, for them." },
      { visual: GERUND_GUIDE_VISUALS.twoTo, label: "Dua fungsi to", detail: "Pada want to learn, to menandai infinitive sehingga diikuti V1. Pada look forward to meeting you, to adalah preposisi sehingga kegiatan sesudahnya memakai V-ing. Gunakan look forward to meeting, bukan look forward to meet. Pelajari to bersama ungkapannya; tidak semua to harus diikuti V1." },
      { visual: GERUND_GUIDE_VISUALS.verbGerund, label: "Verb + gerund (V-ing)", detail: "Jika enjoy, finish, avoid, mind, keep, atau suggest langsung diikuti kata kerja lain sebagai kegiatan, gunakan V-ing: enjoy reading, finish working, suggest checking. Enjoy to read tidak tepat. Ini aturan untuk pola verb + verb tersebut; suggest juga dapat diikuti klausa: I suggest that we check the data." },
      { visual: GERUND_GUIDE_VISUALS.verbInfinitive, label: "Verb + to-infinitive (to + V1)", detail: "Pola umum setelah want, decide, plan, hope, promise, agree, dan need adalah to + V1: want to learn, decide to buy, plan to visit. Gunakan decide to buy, bukan decide buying. Beberapa verb memiliki pola lain dengan makna berbeda: The car needs cleaning berarti mobil perlu dibersihkan, setara dengan needs to be cleaned." },
      { visual: GERUND_GUIDE_VISUALS.person, label: "Verb + orang + to V1", detail: "Orang yang melakukan kegiatan dapat disebut di antara dua verb: She asked me to wait dan I want him to help. Me adalah orang yang diminta menunggu; him adalah orang yang diharapkan membantu. Jika memakai kata ganti, gunakan bentuk objek: me/him/her/us/them, bukan I/he/she/we/they." },
      { visual: GERUND_GUIDE_VISUALS.purpose, label: "To-infinitive untuk tujuan tindakan", detail: "I called her to confirm the meeting menjawab mengapa saya menelepon: untuk mengonfirmasi rapat. Untuk menyatakan tujuan tindakan ini, gunakan to confirm, bukan for confirm. Bedakan dengan frasa setelah preposisi, misalnya a tool for improving customer engagement, yang menjelaskan fungsi alat." },
      { visual: GERUND_GUIDE_VISUALS.responsibility, label: "Tugas atau sasaran + be + to V1", detail: "My responsibility was to ensure the data was accurate menjelaskan isi tanggung jawab saya. My job is to build websites menyebut tugas, sedangkan My goal is to finish the course menyebut sasaran. To-infinitive di sini melengkapi makna subjek setelah be; berbeda dari tujuan tindakan pada I called her to confirm the meeting." },
      { visual: GERUND_GUIDE_VISUALS.adjective, label: "Adjective + to V1", detail: "Kata sifat tertentu dapat dilengkapi to-infinitive: happy to help menyatakan kesediaan, easy to follow menyatakan tingkat kesulitan, dan important to check menyatakan penilaian. Contoh: It is important to check the data. Namun adjective yang diikuti preposisi memakai pola preposition + V-ing, seperti interested in learning." },
      { visual: GERUND_GUIDE_VISUALS.both, label: "Verb yang menerima kedua bentuk", detail: "Like, love, hate, dan prefer dapat diikuti V-ing atau to V1. I like reading dan I like to read sama-sama benar. Perbedaannya sering kecil: V-ing cenderung menyoroti kegiatan atau pengalaman; to-infinitive dapat menyoroti pilihan atau kebiasaan. Jangan menganggap semua verb mengikuti pola enjoy atau want." },
      { visual: GERUND_GUIDE_VISUALS.stop, label: "Stop: kegiatan berakhir atau jeda untuk tujuan lain", detail: "We stopped talking berarti kami berhenti mengobrol; kegiatan talking berakhir. We stopped to talk berarti kami menjeda kegiatan lain untuk mengobrol. Bentuk setelah stop mengubah kegiatan mana yang dihentikan dan apa tujuannya." },
      { visual: GERUND_GUIDE_VISUALS.remember, label: "Remember: ingatan atau tugas yang perlu dilakukan", detail: "I remember locking the door berarti saya ingat pernah mengunci pintu; tindakannya sudah terjadi sebelum diingat. Remember to lock the door mengingatkan agar pintu dikunci; tugasnya perlu dilakukan setelah pengingat." },
      { visual: GERUND_GUIDE_VISUALS.try, label: "Try: mencoba cara atau berusaha", detail: "Try restarting the app menyarankan memulai ulang sebagai cara yang mungkin menyelesaikan masalah. Try to restart the app meminta seseorang berusaha memulai ulang; keberhasilannya belum pasti. V-ing menyoroti cara yang dicoba, sedangkan to V1 menyoroti upaya." },
      { label: "Verbs of perception: see / hear / watch + O + V1 vs V-ing", detail: "Setelah see, hear, watch, atau feel + objek: gunakan V1 jika menyaksikan aksi dari awal sampai selesai (We watched the sun set), dan gunakan V-ing jika melihat aksi yang sedang berlangsung (I saw her crossing the street)." },
      { label: "Go + V-ing & ungkapan khusus + V-ing", detail: "Kegiatan rekreasi memakai go + V-ing (go shopping, go hiking, go swimming). Ungkapan have fun/trouble/a hard time dan spend/waste time/money juga selalu diikuti V-ing (spent two hours preparing; had trouble finding the address)." },
    ],
    examples: [
      "Swimming every morning keeps my body fit.",
      "She is swimming in the pool now. (Present Continuous)",
      "This tool is useful for improving customer engagement.",
      "I look forward to meeting you.",
      "I was responsible for ensuring the data was accurate.",
      "My responsibility was to ensure the data was accurate.",
      "I enjoy learning English, and I have finished reading this chapter.",
      "They decided to move to a bigger office next month.",
      "She asked me to wait outside.",
      "I called her to confirm the meeting.",
      "It is important to check the data.",
      "I like reading. / I like to read.",
    ],
  },
  relatives: {
    summary: "Relative Clauses (who, whom, which, that, whose, where, when) menggabungkan dan memperjelas informasi tentang orang, benda, kepemilikan, tempat, waktu, atau keseluruhan klausa.",
    rules: [
      { visual: RELATIVE_GUIDE_VISUALS.who, label: "who & preposition + whom (Orang)", detail: "Menjelaskan manusia sebagai subjek/objek klausa (The doctor who treated me). Jika didahului langsung oleh preposisi secara formal, gunakan whom untuk orang dan which untuk benda (the professor to whom I wrote; the company for which she works — tidak boleh memakai that setelah preposisi)." },
      { visual: RELATIVE_GUIDE_VISUALS.whichThat, label: "which dan that · quantifier + of whom/which", detail: "Dalam defining clause tanpa koma, that atau which boleh digunakan untuk benda. Pada sisipan berkoma (non-defining), wajib gunakan which (untuk benda/keseluruhan klausa) atau who/whom (untuk orang), termasuk pola three of whom / none of which." },
      { visual: RELATIVE_GUIDE_VISUALS.object, label: "Pronoun objek boleh dihilangkan", detail: "Dalam defining relative clause tanpa koma, pronoun yang menjadi objek boleh dihilangkan: The book (that/which) I bought is expensive. I adalah subjek bought; the book adalah objek yang dijelaskan. Jadi The book I bought is expensive juga benar." },
      { visual: RELATIVE_GUIDE_VISUALS.subject, label: "Pronoun subjek wajib ditulis", detail: "The woman who called me lives next door: who adalah subjek called, sehingga tidak boleh dihilangkan. Dalam defining clause tentang orang ini, that juga dapat menggantikan who." },
      { visual: RELATIVE_GUIDE_VISUALS.whoseWhere, label: "whose (Kepemilikan), where (Tempat) & when (Waktu)", detail: "whose + benda milik (the student whose laptop was lost) · where untuk tempat terjadinya aksi (the cafe where we met) · when setelah kata benda waktu (the day when we moved)." },
    ],
    examples: [
      "The woman who called you earlier is our new project manager.",
      "My laptop, which I bought three years ago, still works well.",
      "We interviewed ten candidates, three of whom had great experience.",
      "This is the quiet cafe where I usually study on weekends.",
    ],
  },
  modals: {
    summary: "Modal inti seperti can, could, should, had better, must, might, may, dan would menambahkan makna kemampuan, saran, kewajiban, larangan, kemungkinan, atau deduksi logis.",
    rules: [
      { visual: MODAL_GUIDE_VISUALS.base, label: "Modal / had better + V1", detail: "Gunakan She can swim dan We'd better leave, tanpa to atau akhiran -s. Bentuk dasar setelah modal juga bisa be atau have: can be ready dan should have studied." },
      { visual: MODAL_GUIDE_VISUALS.past, label: "Past modals & deduksi lampau", detail: "Should have + V3 menyatakan saran atau penyesalan masa lalu. Might have + V3 menyatakan kemungkinan masa lalu. Must have + V3 menyatakan kesimpulan kuat bahwa sesuatu pasti terjadi, sedangkan can't / couldn't have + V3 menyatakan tidak mungkin terjadi di masa lalu." },
      { visual: MODAL_GUIDE_VISUALS.ability, label: "can vs could vs was/were able to", detail: "can = kemampuan saat ini · could = kemampuan umum masa lalu (when I was young) atau permintaan sopan. Untuk satu keberhasilan spesifik dalam situasi sulit di masa lalu (= managed to), gunakan was/were able to (everyone was able to escape), bukan could positif." },
      { label: "Izin (Permission): can / may / could & be allowed to", detail: "Gunakan can, may (lebih formal), atau could (lebih sopan untuk bertanya) untuk izin sekarang. Untuk izin di masa lalu atau masa depan, gunakan was/were allowed to atau will be allowed to (We were allowed to leave early; You will be allowed to enter)." },
      { visual: MODAL_GUIDE_VISUALS.advice, label: "should / had better (Saran)", detail: "Digunakan untuk memberi nasihat (You should take a rest). Had better + V1 digunakan untuk saran mendesak yang memiliki konsekuensi jika diabaikan." },
      { visual: MODAL_GUIDE_VISUALS.obligation, label: "must vs must not · deduksi must be vs can't be", detail: "Untuk aturan: must = wajib, must not = dilarang. Untuk deduksi logis (kesimpulan): must be = pasti, sedangkan lawannya adalah can't be = tidak mungkin (She just ate; she can't be hungry!)." },
      { visual: MODAL_GUIDE_VISUALS.noObligation, label: "Kewajiban (have to / had to / will have to) vs must not", detail: "Must not menyatakan larangan (tidak boleh), sedangkan do/does not have to berarti tidak wajib (boleh saja). Untuk kewajiban masa lalu gunakan had to (did not have to), dan untuk masa depan gunakan will have to." },
      { visual: MODAL_GUIDE_VISUALS.possibility, label: "might / may / could (Kemungkinan)", detail: "Menyatakan kemungkinan yang belum pasti terjadi di masa kini atau mendatang (It might rain later; She may join us tomorrow)." },
      { label: "Ekspektasi (be supposed to) & permintaan sopan (Would you mind)", detail: "Be supposed to + V1 menyatakan hal yang diharapkan atau dijadwalkan (The meeting is supposed to start at 9; He was supposed to call yesterday). Untuk permintaan sopan: Would you mind + V-ing meminta orang lain melakukan sesuatu (Would you mind closing the window?), sedangkan Would you mind if I + V2 meminta izin melakukan sesuatu (Would you mind if I borrowed your pen?)." },
      { label: "Progressive modals (modal + be + V-ing)", detail: "Gunakan modal + be + V-ing untuk deduksi atau kemungkinan tentang kegiatan yang sedang berlangsung sekarang (She must be sleeping; He might be working late), dan modal + have been + V-ing untuk kegiatan yang sedang berlangsung di masa lalu (They must have been waiting for hours)." },
    ],
    examples: [
      "She can speak three languages, and everyone was able to escape the fire.",
      "You look tired; you should get some sleep.",
      "She just ate lunch, so she can't be hungry already.",
      "Take an umbrella because it might rain this evening.",
    ],
  },
  conjunctions: {
    summary: "Conjunctions & Connectors menyambungkan klausa atau frasa berdasarkan hubungan logika: pertentangan, sebab-akibat, tujuan, syarat, atau waktu.",
    rules: [
      { visual: CONJUNCTION_GUIDE_VISUALS.contrast, label: "Pertentangan: but vs although vs despite / in spite of", detail: "but menghubungkan dua klausa setara setelah koma · although / even though diikuti klausa lengkap (S + V) · despite / in spite of diikuti frasa kata benda atau V-ing (Despite the heavy traffic, we arrived on time)." },
      { visual: CONJUNCTION_GUIDE_VISUALS.cause, label: "Sebab, Akibat & Tujuan: because vs because of/due to · so vs so that", detail: "because + klausa alasan (S + V), sedangkan because of / due to + frasa kata benda (delayed because of the fog). So memperkenalkan akibat, sedangkan so that + S + can/could/will/would menyatakan tujuan (spoke clearly so that everyone could understand)." },
      { visual: CONJUNCTION_GUIDE_VISUALS.unless, label: "Syarat & Konjungsi Berpasangan", detail: "if = jika · unless = kecuali jika (if ... not). Konjungsi berpasangan (correlative): not only ... but also, both ... and, either ... or, neither ... nor." },
      { visual: CONJUNCTION_GUIDE_VISUALS.whileUntil, label: "Waktu: while vs until", detail: "while = sementara/ketika dua aksi berlangsung bersamaan · until = sampai batas waktu tertentu." },
      { visual: CONJUNCTION_GUIDE_VISUALS.time, label: "When, before, after", detail: "When menyatakan ketika, before sebelum, dan after sesudah. Contoh: Maya washed her hands before she ate lunch. Pertahankan hubungan waktu saat menukar urutan klausa: Before she ate lunch, Maya washed her hands." },
      { visual: CONJUNCTION_GUIDE_VISUALS.order, label: "Urutan klausa dan koma", detail: "Anak kalimat dengan because, when, before, after, atau although dapat berada di awal atau akhir. Jika di awal, pisahkan dengan koma: Although it rained, Maya went out. Jangan tambahkan but pada pola although ini." },
      { label: "Transitions & tanda baca: therefore, however, otherwise", detail: "Bedakan tiga keluarga penghubung: Conjunction (because, although) diikuti klausa S+V; Preposition (because of, despite) diikuti frasa benda/V-ing; Transition (therefore, consequently = akibat; however, nevertheless = pertentangan; otherwise = jika tidak) menghubungkan dua kalimat penuh dan dipisahkan titik (.) atau titik koma (;) lalu diikuti koma (,): It rained heavily; therefore, the match was canceled." },
    ],
    examples: [
      "Although it was raining heavily, they continued the match.",
      "Despite the heavy traffic, we arrived at the conference center on time.",
      "She spoke slowly so that all the guests could understand her.",
      "You will miss the morning train unless you leave right now.",
    ],
  },
  conditionals: {
    summary: "Conditionals (Kalimat Pengandaian If & konektor syarat lainnya) menyatakan hubungan syarat dan hasil berdasarkan tingkat kemungkinannya.",
    rules: [
      { visual: CONDITIONAL_GUIDE_VISUALS.zero, label: "Zero Conditional (Fakta & Kebiasaan)", detail: "If + Present Simple, Present Simple menyatakan hubungan yang umumnya berlaku atau kebiasaan: If I feel tired, I take a break. Gunakan bentuk Present Simple yang sesuai subjek, termasuk -s/-es untuk he/she/it." },
      { visual: CONDITIONAL_GUIDE_VISUALS.first, label: "First Conditional & konektor syarat (in case, as long as)", detail: "If + Present Simple, will + V1 menyatakan kemungkinan nyata masa depan. Gunakan as long as / provided that untuk syarat tegas ('asalkan'), dan gunakan in case untuk tindakan antisipasi/berjaga-jaga sebelum sesuatu terjadi (Write it down in case your battery dies)." },
      { visual: CONDITIONAL_GUIDE_VISUALS.second, label: "Second Conditional (Pengandaian Kini / Mendatang)", detail: "If + Past Simple, would + V1 membayangkan keadaan kini atau masa depan yang tidak nyata atau kecil kemungkinannya. Were lazim untuk pengandaian seperti If I were you." },
      { visual: CONDITIONAL_GUIDE_VISUALS.third, label: "Third Conditional (Pengandaian Masa Lalu)", detail: "If + had + V3, would have + V3 membayangkan syarat dan hasil masa lalu yang berbeda dari kejadian sebenarnya. Contoh: If I had studied harder, I would have passed the exam." },
      { visual: CONDITIONAL_GUIDE_VISUALS.mixed, label: "Mixed Conditional (Sebab Lampau, Hasil Sekarang)", detail: "Salah satu pola mixed adalah If + had + V3, would + V1 now. Syarat membayangkan masa lalu yang berbeda, sedangkan hasilnya tentang sekarang: If I had slept well, I would not be tired now." },
      { visual: CONDITIONAL_GUIDE_VISUALS.order, label: "Urutan syarat, hasil, dan koma", detail: "Klausa if boleh di awal atau akhir. Jika syarat di awal, gunakan koma sebelum hasil: If I have time, I will study. Jika syarat di akhir, biasanya tanpa koma: I will study if I have time." },
      { label: "Progressive & implied conditionals", detail: "Progressive conditional menggambarkan situasi yang sedang berlangsung saat ini (If it weren't raining right now, we would eat outside). Syarat juga dapat tersirat tanpa kata if, misalnya lewat Without… atau but… (Without your help, I would have missed the deadline; I would have gone, but I had to work late)." },
    ],
    examples: [
      "Zero: If you heat ice, it melts.",
      "Type 1: If I have time tonight, I will study English.",
      "In case: Take an umbrella in case it rains later.",
      "Type 2: If I had enough money now, I would buy a house.",
      "Type 3: If I had studied harder, I would have passed the exam.",
      "Mixed: If I had slept well, I would not be tired now.",
    ],
  },
  collocations: {
    summary: "Pelajari kata yang sering muncul bersama dan potongan kalimat yang bisa dipakai kembali. Saat menemukan get, have, take, atau go, lihat seluruh frasa dan konteksnya. Pasangan seperti make a decision dan do homework perlu dipelajari bersama; jangan menganggap semua kata benda tentang hasil selalu memakai make atau semua kegiatan selalu memakai do.",
    rules: [
      { visual: COLLOCATION_GUIDE_VISUALS.make, label: "make + hasil / keputusan / kemajuan", detail: "make a decision, make progress, make a mistake, make an effort." },
      { visual: COLLOCATION_GUIDE_VISUALS.do, label: "do + tugas / aktivitas / bantuan", detail: "do homework, do an assignment, do your best, do someone a favor." },
      { visual: COLLOCATION_GUIDE_VISUALS.take, label: "take + tindakan / jeda / tanggung jawab", detail: "take responsibility, take a break, take notes, take a risk." },
      { visual: COLLOCATION_GUIDE_VISUALS.other, label: "Ungkapan penting lainnya", detail: "give feedback, pay attention, gain experience, keep a promise, meet a deadline, break a habit, save time." },
      { visual: COLLOCATION_GUIDE_VISUALS.responses, label: "Chunks untuk merespons", detail: "It depends on the weather menyebut faktor penentu. Would you mind closing the door? meminta bantuan dengan sopan. Ganti kegiatan setelah mind untuk membuat permintaan baru." },
      { visual: COLLOCATION_GUIDE_VISUALS.get, label: "Common Verbs in Context · get", detail: "Get tired berarti menjadi lelah, get home berarti sampai di rumah, dan I get it berarti saya paham. Dalam I got a ticket at the station, get bisa berarti memperoleh atau membeli." },
      { visual: COLLOCATION_GUIDE_VISUALS.everyday, label: "Common Verbs in Context · have, take, go", detail: "Pada have a chat dan take a look, kata benda menyebut tindakan utamanya. Go for a walk berarti pergi berjalan kaki. Pelajari seluruh frasa agar bisa memakainya dalam situasi baru." },
      { label: "Verb sering tertukar: raise/rise, set/sit, lay/lie", detail: "Raise, set, dan lay adalah transitive (wajib diikuti objek): raise your hand, set the book down, lay the keys on the table (V2: laid). Rise, sit, dan lie adalah intransitive (tanpa objek): the sun rises, sit down, lie on the sofa (V2: lay)." },
    ],
    examples: [
      "You will make great progress if you practice every day.",
      "Our team worked hard to meet the project deadline.",
      "Please pay attention and take notes during the presentation.",
    ],
  },
  phrasalVerbs: {
    summary: "Pelajari phrasal verbs dan ungkapan percakapan sebagai satu kesatuan. Perhatikan apakah partikelnya dapat dipisah oleh objek (separable) atau tidak dapat dipisah (inseparable). Partikel di sini mengubah arti verb (give up = menyerah); verb yang hanya meminta preposisi tetap seperti depend on dibahas di topik Dependent Prepositions.",
    rules: [
      { visual: PHRASAL_GUIDE_VISUALS.figureFind, label: "Figure out dan find out (Separable)", detail: "Figure out berarti menemukan solusi lewat pemikiran; find out berarti memperoleh informasi. Dengan separable phrasal verb (figure out, turn down, look up, put off, call off), objek kata ganti (it/them) wajib diletakkan di tengah: figure it out, turn it down, look it up." },
      { visual: PHRASAL_GUIDE_VISUALS.separableThreeWord, label: "Inseparable & Three-Word Phrasal Verbs", detail: "Look after (merawat) adalah inseparable: objek selalu di belakang (look after our cat). Phrasal verb tiga kata tidak dapat dipisah: look forward to + V-ing (menantikan), put up with (mentoleransi), come up with (menemukan ide), get along with (rukun), cut down on (mengurangi)." },
      { visual: PHRASAL_GUIDE_VISUALS.runOut, label: "Run out of + benda", detail: "We ran out of milk berarti persediaan susu habis. Seluruh rangkaian run out of mendahului bendanya. Dengan kata ganti, gunakan run out of it." },
      { visual: PHRASAL_GUIDE_VISUALS.goAhead, label: "Go ahead", detail: "Saat seseorang meminta izin, Go ahead berarti silakan. Dalam Go ahead and start, pembicara mempersilakan orang lain untuk mulai." },
      { visual: PHRASAL_GUIDE_VISUALS.intoUpTo, label: "Be into dan be up to", detail: "I’m into jazz menyatakan minat. What are you up to? menanyakan kegiatan seseorang. Dalam It’s up to you, up to menyatakan siapa yang menentukan pilihan." },
      { visual: PHRASAL_GUIDE_VISUALS.aboutTo, label: "Be about to + V1", detail: "The train is about to leave berarti kereta akan segera berangkat. Tindakan itu belum dimulai." },
    ],
    examples: ["I figured it out on the bus.", "We ran out of milk this morning.", "They put off the concert because of the storm.", "We look forward to hearing from you."],
  },
  causatives: {
    summary: "Untuk menceritakan pekerjaan yang dilakukan orang lain, perhatikan apakah yang mengikuti kata kerja kausatif adalah pelakunya (orang) atau benda yang dikerjakan, serta apakah kalimatnya aktif atau pasif.",
    rules: [
      { visual: CAUSATIVE_GUIDE_VISUALS.havePerson, label: "Have + orang + V1", detail: "I’ll have IT check the laptop berarti meminta/menugaskan tim IT memeriksa laptop. Sesudah pelaku, gunakan kata kerja dasar V1 tanpa to." },
      { visual: CAUSATIVE_GUIDE_VISUALS.getPerson, label: "Get + orang + to V1", detail: "I’ll get IT to check the laptop menyatakan membujuk/mengusahakan agar tim IT memeriksanya. Setelah orang yang diminta, gunakan to + kata kerja dasar (to V1)." },
      { visual: CAUSATIVE_GUIDE_VISUALS.object, label: "Have atau get + benda + V3", detail: "I had my bike repaired, I got my passport renewed, dan we are having the walls painted menceritakan layanan pada benda (atau musibah seperti had his wallet stolen). Bendanya menerima tindakan sehingga wajib diikuti V3." },
      { visual: CAUSATIVE_GUIDE_VISUALS.makeLetHelp, label: "Make, let, help & bentuk pasif (be made to V1)", detail: "Dalam kalimat aktif, make + orang + V1 (memaksa/menyebabkan: made me wait) dan let + orang + V1 (mengizinkan: let me leave) tidak memakai to. Namun dalam kalimat pasif, wajib gunakan to: were made to wait dan are allowed to take. Help menerima V1 maupun to V1." },
    ],
    examples: ["I’ll have IT check the laptop.", "I’ll get IT to check the laptop.", "I’ll have the laptop checked.", "The passengers were made to wait for two hours."],
  },
};
