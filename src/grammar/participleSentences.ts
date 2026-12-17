import { TENSE_LABELS } from "./labels";
import type { Question, SentenceForm, Subject, Tense } from "./types";

export const PARTICIPLE_PATTERNS = [
  { value: "reducedActive", label: "Reduced relative aktif (V-ing)", labelEn: "Reduced relative active (V-ing)" },
  { value: "reducedPassive", label: "Reduced relative pasif (V3)", labelEn: "Reduced relative passive (V3)" },
  { value: "adverbialParticiple", label: "Klausa participle di awal", labelEn: "Opening participle clause" },
  { value: "perfectParticiple", label: "Perfect participle (Having + V3)", labelEn: "Perfect participle (Having + V3)" },
] as const;

export type ParticiplePattern = typeof PARTICIPLE_PATTERNS[number]["value"];
export const PARTICIPLE_TENSES: Tense[] = ["presentSimple", "pastSimple"];
export const PARTICIPLE_FORMS: SentenceForm[] = ["positive"];

interface ParticipleItem {
  pattern: ParticiplePattern;
  tense: Tense;
  subject: Subject;
  answer: string;
  alternatives?: string[];
  instructionId: string;
  instructionEn: string;
  cues: { text: string; role: "subject" | "object" | "cue" | "time" | "wh" }[];
  explanationId: string;
  explanationEn: string;
  analysis: { text: string; role: string }[];
}

const subj = (text: string, number: "singular" | "plural" = "singular", person: 1 | 2 | 3 = 3): Subject => ({
  text,
  person,
  number,
  entity: "person",
});

const ITEMS: readonly ParticipleItem[] = [
  // 1. Reduced relative active (V-ing)
  {
    pattern: "reducedActive", tense: "presentSimple",
    subject: subj("the woman"),
    answer: "The woman standing near the door is my aunt.",
    instructionId: "Ringkas klausa relatif aktif (who is standing) menggunakan V-ing lalu lengkapi predikat utamanya.",
    instructionEn: "Condense the active relative clause (who is standing) with V-ing and complete the main predicate.",
    cues: [
      { text: "the woman", role: "subject" },
      { text: "stand near the door (aktif → V-ing)", role: "cue" },
      { text: "be my aunt", role: "object" },
    ],
    explanationId: "“Standing near the door” meringkas “who is standing near the door”; predikat utamanya adalah “is my aunt”.",
    explanationEn: "“Standing near the door” condenses “who is standing near the door”; the main predicate is “is my aunt”.",
    analysis: [
      { text: "The woman", role: "Subjek" },
      { text: "standing near the door", role: "Participle aktif (V-ing)" },
      { text: "is", role: "Verb utama" },
      { text: "my aunt", role: "Pelengkap" },
    ],
  },
  {
    pattern: "reducedActive", tense: "presentSimple",
    subject: subj("passengers", "plural"),
    answer: "Passengers traveling to Bali board at Gate 5.",
    alternatives: ["Passengers travelling to Bali board at Gate 5."],
    instructionId: "Ringkas klausa relatif aktif (who are traveling) dengan V-ing lalu susun kalimat Present Simple.",
    instructionEn: "Condense the active relative clause (who are traveling) with V-ing in a Present Simple sentence.",
    cues: [
      { text: "passengers", role: "subject" },
      { text: "travel to Bali (aktif → V-ing)", role: "cue" },
      { text: "board at Gate 5", role: "cue" },
    ],
    explanationId: "Karena penumpang melakukan tindakan bepergian (aktif), gunakan V-ing “traveling to Bali” sebelum verb utama “board”.",
    explanationEn: "Because passengers perform the action (active), use V-ing “traveling to Bali” before the main verb “board”.",
    analysis: [
      { text: "Passengers", role: "Subjek" },
      { text: "traveling to Bali", role: "Participle aktif (V-ing)" },
      { text: "board", role: "Verb utama" },
      { text: "at Gate 5", role: "Keterangan" },
    ],
  },
  {
    pattern: "reducedActive", tense: "pastSimple",
    subject: subj("the students", "plural"),
    answer: "The students waiting outside entered the hall.",
    instructionId: "Ringkas klausa relatif aktif (who were waiting) dengan V-ing lalu susun predikat Past Simple.",
    instructionEn: "Condense the active relative clause (who were waiting) with V-ing and use a Past Simple main verb.",
    cues: [
      { text: "the students", role: "subject" },
      { text: "wait outside (aktif → V-ing)", role: "cue" },
      { text: "enter the hall", role: "cue" },
    ],
    explanationId: "“Waiting outside” menerangkan “the students” secara aktif; verb utamanya berbentuk Past Simple (“entered”).",
    explanationEn: "“Waiting outside” modifies “the students” actively; the main verb is Past Simple (“entered”).",
    analysis: [
      { text: "The students", role: "Subjek" },
      { text: "waiting outside", role: "Participle aktif (V-ing)" },
      { text: "entered", role: "Verb utama" },
      { text: "the hall", role: "Objek" },
    ],
  },

  // 2. Reduced relative passive (V3)
  {
    pattern: "reducedPassive", tense: "pastSimple",
    subject: subj("the package"),
    answer: "The package sent yesterday arrived today.",
    instructionId: "Ringkas klausa relatif pasif (that was sent yesterday) dengan V3 lalu susun predikat Past Simple.",
    instructionEn: "Condense the passive relative clause (that was sent yesterday) with V3 and a Past Simple main verb.",
    cues: [
      { text: "the package", role: "subject" },
      { text: "send yesterday (pasif → V3)", role: "cue" },
      { text: "arrive today", role: "cue" },
    ],
    explanationId: "Paket menerima tindakan pengiriman (pasif), sehingga memakai V3 “sent yesterday” dengan verb utama “arrived”.",
    explanationEn: "The package received the action (passive), so use V3 “sent yesterday” with main verb “arrived”.",
    analysis: [
      { text: "The package", role: "Subjek" },
      { text: "sent yesterday", role: "Participle pasif (V3)" },
      { text: "arrived", role: "Verb utama" },
      { text: "today", role: "Waktu" },
    ],
  },
  {
    pattern: "reducedPassive", tense: "presentSimple",
    subject: subj("the documents", "plural"),
    answer: "The documents signed by the manager are on the desk.",
    instructionId: "Ringkas klausa relatif pasif (that were signed by the manager) dengan V3 lalu susun predikat Present Simple.",
    instructionEn: "Condense the passive relative clause (that were signed by the manager) with V3 and a Present Simple main verb.",
    cues: [
      { text: "the documents", role: "subject" },
      { text: "sign by the manager (pasif → V3)", role: "cue" },
      { text: "be on the desk", role: "object" },
    ],
    explanationId: "“Signed by the manager” adalah penjelas pasif untuk “the documents”, sedangkan predikat utamanya adalah “are on the desk”.",
    explanationEn: "“Signed by the manager” passively modifies “the documents”, while “are on the desk” is the main predicate.",
    analysis: [
      { text: "The documents", role: "Subjek" },
      { text: "signed by the manager", role: "Participle pasif (V3)" },
      { text: "are", role: "Verb utama" },
      { text: "on the desk", role: "Pelengkap" },
    ],
  },
  {
    pattern: "reducedPassive", tense: "presentSimple",
    subject: subj("products", "plural"),
    answer: "Products purchased online arrive within three days.",
    instructionId: "Ringkas klausa relatif pasif (that are purchased online) dengan V3 lalu susun predikat Present Simple.",
    instructionEn: "Condense the passive relative clause (that are purchased online) with V3 and a Present Simple main verb.",
    cues: [
      { text: "products", role: "subject" },
      { text: "purchase online (pasif → V3)", role: "cue" },
      { text: "arrive within three days", role: "cue" },
    ],
    explanationId: "Karena produk dibeli (pasif), gunakan V3 “purchased online” sebelum verb utama “arrive”.",
    explanationEn: "Because products are bought (passive), use V3 “purchased online” before the main verb “arrive”.",
    analysis: [
      { text: "Products", role: "Subjek" },
      { text: "purchased online", role: "Participle pasif (V3)" },
      { text: "arrive", role: "Verb utama" },
      { text: "within three days", role: "Keterangan" },
    ],
  },

  // 3. Adverbial participle clause at the front (V-ing / V3 / Not + V-ing)
  {
    pattern: "adverbialParticiple", tense: "pastSimple",
    subject: subj("Maya"),
    answer: "Feeling tired after the flight, Maya went straight to bed.",
    instructionId: "Awali kalimat dengan participle aktif (V-ing) untuk menyatakan alasan, diikuti koma dan klausa utama Past Simple.",
    instructionEn: "Open with an active participle (V-ing) for reason, followed by a comma and the Past Simple main clause.",
    cues: [
      { text: "feel tired after the flight (alasan → V-ing)", role: "cue" },
      { text: "Maya", role: "subject" },
      { text: "go straight to bed", role: "cue" },
    ],
    explanationId: "“Feeling tired after the flight,” meringkas “Because she felt tired after the flight,” dengan subjek yang sama (“Maya”).",
    explanationEn: "“Feeling tired after the flight,” condenses “Because she felt tired after the flight,” sharing the subject “Maya”.",
    analysis: [
      { text: "Feeling tired after the flight,", role: "Participle clause (V-ing)" },
      { text: "Maya", role: "Subjek" },
      { text: "went", role: "Verb utama" },
      { text: "straight to bed", role: "Keterangan" },
    ],
  },
  {
    pattern: "adverbialParticiple", tense: "pastSimple",
    subject: subj("I", "singular", 1),
    answer: "Walking down the street, I met an old friend.",
    instructionId: "Awali dengan participle aktif (V-ing) untuk kejadian bersamaan, diikuti koma dan klausa utama Past Simple.",
    instructionEn: "Open with an active participle (V-ing) for a simultaneous action, followed by a comma and the Past Simple main clause.",
    cues: [
      { text: "walk down the street (bersamaan → V-ing)", role: "cue" },
      { text: "I", role: "subject" },
      { text: "meet an old friend", role: "cue" },
    ],
    explanationId: "“Walking down the street,” meringkas “While I was walking down the street,”.",
    explanationEn: "“Walking down the street,” condenses “While I was walking down the street,”.",
    analysis: [
      { text: "Walking down the street,", role: "Participle clause (V-ing)" },
      { text: "I", role: "Subjek" },
      { text: "met", role: "Verb utama" },
      { text: "an old friend", role: "Objek" },
    ],
  },
  {
    pattern: "adverbialParticiple", tense: "pastSimple",
    subject: subj("he"),
    answer: "Not knowing what to do, he asked his supervisor for advice.",
    instructionId: "Susun participle clause negatif (Not + V-ing) di awal kalimat, diikuti koma dan klausa utama Past Simple.",
    instructionEn: "Build a negative participle clause (Not + V-ing) at the start, followed by a comma and the Past Simple main clause.",
    cues: [
      { text: "not know what to do (negatif → Not + V-ing)", role: "cue" },
      { text: "he", role: "subject" },
      { text: "ask his supervisor for advice", role: "cue" },
    ],
    explanationId: "Untuk participle clause negatif, letakkan “Not” sebelum V-ing: “Not knowing what to do,”.",
    explanationEn: "For a negative participle clause, place “Not” before V-ing: “Not knowing what to do,”.",
    analysis: [
      { text: "Not knowing what to do,", role: "Participle negatif (Not + V-ing)" },
      { text: "he", role: "Subjek" },
      { text: "asked", role: "Verb utama" },
      { text: "his supervisor for advice", role: "Objek" },
    ],
  },
  {
    pattern: "adverbialParticiple", tense: "presentSimple",
    subject: subj("the historic library"),
    answer: "Built in 1920, the historic library still attracts thousands of visitors.",
    instructionId: "Awali dengan participle pasif (V3) di depan, diikuti koma dan klausa utama Present Simple.",
    instructionEn: "Open with a passive participle (V3), followed by a comma and the Present Simple main clause.",
    cues: [
      { text: "build in 1920 (pasif → V3)", role: "cue" },
      { text: "the historic library", role: "subject" },
      { text: "still attract thousands of visitors", role: "cue" },
    ],
    explanationId: "Karena perpustakaan dibangun (pasif), gunakan V3 “Built in 1920,” sebelum subjek “the historic library”.",
    explanationEn: "Because the library was built (passive), use V3 “Built in 1920,” before “the historic library”.",
    analysis: [
      { text: "Built in 1920,", role: "Participle pasif (V3)" },
      { text: "the historic library", role: "Subjek" },
      { text: "still attracts", role: "Verb utama" },
      { text: "thousands of visitors", role: "Objek" },
    ],
  },

  // 4. Perfect participle (Having + V3 / Having been + V3)
  {
    pattern: "perfectParticiple", tense: "pastSimple",
    subject: subj("Rina"),
    answer: "Having finished her assignments, Rina turned off her laptop.",
    instructionId: "Gunakan perfect participle (Having + V3) untuk aksi yang selesai lebih dulu, diikuti koma dan klausa utama Past Simple.",
    instructionEn: "Use a perfect participle (Having + V3) for the earlier completed action, followed by a comma and the Past Simple main clause.",
    cues: [
      { text: "finish her assignments (selesai dulu → Having + V3)", role: "cue" },
      { text: "Rina", role: "subject" },
      { text: "turn off her laptop", role: "cue" },
    ],
    explanationId: "“Having finished her assignments,” menekankan bahwa tugas selesai lebih dulu sebelum Rina mematikan laptop.",
    explanationEn: "“Having finished her assignments,” emphasizes that the assignments were completed before Rina turned off her laptop.",
    analysis: [
      { text: "Having finished her assignments,", role: "Perfect participle (Having + V3)" },
      { text: "Rina", role: "Subjek" },
      { text: "turned off", role: "Verb utama" },
      { text: "her laptop", role: "Objek" },
    ],
  },
  {
    pattern: "perfectParticiple", tense: "pastSimple",
    subject: subj("the team"),
    answer: "Having checked the data, the team published the report.",
    instructionId: "Gunakan perfect participle (Having + V3) untuk aksi yang selesai lebih dulu, diikuti koma dan klausa utama Past Simple.",
    instructionEn: "Use a perfect participle (Having + V3) for the earlier completed action, followed by a comma and the Past Simple main clause.",
    cues: [
      { text: "check the data (selesai dulu → Having + V3)", role: "cue" },
      { text: "the team", role: "subject" },
      { text: "publish the report", role: "cue" },
    ],
    explanationId: "Gunakan “Having + V3” (“Having checked the data,”) untuk menyatakan urutan kejadian yang sudah tuntas sebelumnya.",
    explanationEn: "Use “Having + V3” (“Having checked the data,”) to show an action completed prior to the main clause.",
    analysis: [
      { text: "Having checked the data,", role: "Perfect participle (Having + V3)" },
      { text: "the team", role: "Subjek" },
      { text: "published", role: "Verb utama" },
      { text: "the report", role: "Objek" },
    ],
  },
  {
    pattern: "perfectParticiple", tense: "pastSimple",
    subject: subj("the fishermen", "plural"),
    answer: "Having been warned about the storm, the fishermen stayed at the harbor.",
    instructionId: "Gunakan perfect passive participle (Having been + V3) untuk aksi pasif yang terjadi lebih dulu, lalu klausa utama Past Simple.",
    instructionEn: "Use a perfect passive participle (Having been + V3) for an earlier passive action, followed by the Past Simple main clause.",
    cues: [
      { text: "warn about the storm (pasif, lebih dulu → Having been + V3)", role: "cue" },
      { text: "the fishermen", role: "subject" },
      { text: "stay at the harbor", role: "cue" },
    ],
    explanationId: "Karena para nelayan diperingatkan terlebih dahulu (pasif + selesai lebih dulu), gunakan “Having been warned”.",
    explanationEn: "Because the fishermen were warned beforehand (passive + earlier), use “Having been warned”.",
    analysis: [
      { text: "Having been warned about the storm,", role: "Perfect passive participle" },
      { text: "the fishermen", role: "Subjek" },
      { text: "stayed", role: "Verb utama" },
      { text: "at the harbor", role: "Keterangan" },
    ],
  },
];

export function participleTensesForPattern(pattern?: string): Tense[] {
  const matching = pattern ? ITEMS.filter(i => i.pattern === pattern) : ITEMS;
  return PARTICIPLE_TENSES.filter(t => matching.some(i => i.tense === t));
}

export function participlePatternLabel(pattern: string | undefined, locale: "id" | "en" = "id"): string {
  const found = PARTICIPLE_PATTERNS.find(item => item.value === pattern);
  if (!found) return locale === "en" ? "All patterns" : "Semua pola";
  return locale === "en" ? found.labelEn : found.label;
}

export function buildParticipleQuestion(
  tense: Tense,
  pattern: ParticiplePattern,
  previousAnswer?: string,
): Question {
  const candidates = ITEMS.filter(item => item.pattern === pattern && item.tense === tense);
  if (!candidates.length) throw new RangeError("Unsupported participle combination");

  const remaining = candidates.filter(item => item.answer !== previousAnswer);
  const pool = remaining.length ? remaining : candidates;
  const item = pool[Math.floor(Math.random() * pool.length)];
  const patternInfo = PARTICIPLE_PATTERNS.find(p => p.value === pattern)!;

  return {
    tense,
    mode: "verbal",
    form: "positive",
    subject: item.subject,
    answer: item.answer,
    focused: {
      label: "Participles & Reduced Clauses",
      instruction: item.instructionId,
      rows: [{
        label: "Bahan kalimat",
        detail: `${patternInfo.label} · ${TENSE_LABELS[tense]}`,
        cues: {
          subject: item.subject.text,
          verb: "",
          parts: item.cues,
        },
      }],
      explanation: item.explanationId,
      alternatives: item.alternatives ?? [],
      analysis: { parts: item.analysis },
      en: {
        label: "Participles & Reduced Clauses",
        instruction: item.instructionEn,
        rows: [{ label: "Sentence cues", detail: `${patternInfo.labelEn} · ${TENSE_LABELS[tense]}` }],
        explanation: item.explanationEn,
      },
    },
  };
}
