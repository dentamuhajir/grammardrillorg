import { TENSE_LABELS } from "./labels";
import type { Question, SentenceForm, Subject, Tense } from "./types";

export const ELLIPSIS_PATTERNS = [
  { value: "soNeither", label: "So / Neither + aux + subjek", labelEn: "So / Neither + aux + subject" },
  { value: "substitutionSoNot", label: "Substitusi klausa (so / not)", labelEn: "Clause substitution (so / not)" },
  { value: "substitutionOne", label: "Substitusi benda (one / ones)", labelEn: "Noun substitution (one / ones)" },
  { value: "auxiliaryEllipsis", label: "Elipsis setelah auxiliary / to", labelEn: "Ellipsis after auxiliary / to" },
] as const;

export type EllipsisPattern = typeof ELLIPSIS_PATTERNS[number]["value"];
export const ELLIPSIS_TENSES: Tense[] = ["presentSimple", "pastSimple"];
export const ELLIPSIS_FORMS: SentenceForm[] = ["positive"];

interface EllipsisItem {
  pattern: EllipsisPattern;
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

const subj = (text: string, number: "singular" | "plural" = "singular", person: 1 | 2 | 3 = 1): Subject => ({
  text,
  person,
  number,
  entity: "person",
});

const ITEMS: readonly EllipsisItem[] = [
  // 1. So / Neither + auxiliary + subject
  {
    pattern: "soNeither", tense: "presentSimple",
    subject: subj("I", "singular", 1),
    answer: "So do I.",
    instructionId: "Pernyataan: “I enjoy reading.” Susun respons singkat positif dengan pola So + auxiliary + subjek.",
    instructionEn: "Statement: “I enjoy reading.” Build a short positive agreement using So + auxiliary + subject.",
    cues: [
      { text: "So + aux + subjek", role: "cue" },
      { text: "I", role: "subject" },
    ],
    explanationId: "Pernyataan memakai Present Simple verbal (“enjoy”), sehingga respons positifnya adalah “So do I.”",
    explanationEn: "The statement uses Present Simple (“enjoy”), so the positive agreement is “So do I.”",
    analysis: [
      { text: "So", role: "Penanda setuju" },
      { text: "do", role: "Auxiliary" },
      { text: "I", role: "Subjek" },
    ],
  },
  {
    pattern: "soNeither", tense: "presentSimple",
    subject: subj("I", "singular", 1),
    answer: "So am I.",
    instructionId: "Pernyataan: “She is tired today.” Susun respons singkat positif dengan pola So + be + subjek.",
    instructionEn: "Statement: “She is tired today.” Build a short positive agreement using So + be + subject.",
    cues: [
      { text: "So + be + subjek", role: "cue" },
      { text: "I", role: "subject" },
    ],
    explanationId: "Pernyataan memakai “be” (“is tired”), dan untuk subjek “I” bentuknya menjadi “So am I.”",
    explanationEn: "The statement uses “be” (“is tired”), which matches subject “I” as “So am I.”",
    analysis: [
      { text: "So", role: "Penanda setuju" },
      { text: "am", role: "Be" },
      { text: "I", role: "Subjek" },
    ],
  },
  {
    pattern: "soNeither", tense: "pastSimple",
    subject: subj("we", "plural", 1),
    answer: "So did we.",
    instructionId: "Pernyataan: “They arrived early yesterday.” Susun respons singkat positif dengan pola So + auxiliary + subjek.",
    instructionEn: "Statement: “They arrived early yesterday.” Build a short positive agreement using So + auxiliary + subject.",
    cues: [
      { text: "So + aux + subjek", role: "cue" },
      { text: "we", role: "subject" },
    ],
    explanationId: "Karena pernyataan berbentuk Past Simple (“arrived”), gunakan auxiliary lampau “did”: “So did we.”",
    explanationEn: "Because the statement is Past Simple (“arrived”), use past auxiliary “did”: “So did we.”",
    analysis: [
      { text: "So", role: "Penanda setuju" },
      { text: "did", role: "Auxiliary" },
      { text: "we", role: "Subjek" },
    ],
  },
  {
    pattern: "soNeither", tense: "presentSimple",
    subject: subj("I", "singular", 1),
    answer: "Neither can I.",
    alternatives: ["Nor can I."],
    instructionId: "Pernyataan: “I can't swim.” Susun respons setuju negatif dengan pola Neither + modal + subjek.",
    instructionEn: "Statement: “I can't swim.” Build a short negative agreement using Neither + modal + subject.",
    cues: [
      { text: "Neither + modal + subjek", role: "cue" },
      { text: "I", role: "subject" },
    ],
    explanationId: "“Neither” sudah bermakna negatif, jadi ikuti modal positif “can” (jangan pakai can't): “Neither can I.”",
    explanationEn: "“Neither” already carries negation, so follow it with positive “can” (not can't): “Neither can I.”",
    analysis: [
      { text: "Neither", role: "Penanda negatif" },
      { text: "can", role: "Modal" },
      { text: "I", role: "Subjek" },
    ],
  },
  {
    pattern: "soNeither", tense: "pastSimple",
    subject: subj("she", "singular", 3),
    answer: "Neither did she.",
    alternatives: ["Nor did she."],
    instructionId: "Pernyataan: “He didn't see the message.” Susun respons setuju negatif dengan pola Neither + auxiliary + subjek.",
    instructionEn: "Statement: “He didn't see the message.” Build a short negative agreement using Neither + auxiliary + subject.",
    cues: [
      { text: "Neither + aux + subjek", role: "cue" },
      { text: "she", role: "subject" },
    ],
    explanationId: "Pernyataan berbentuk Past Simple negatif (“didn't see”), sehingga responsnya “Neither did she.”",
    explanationEn: "The statement is negative Past Simple (“didn't see”), so the reply is “Neither did she.”",
    analysis: [
      { text: "Neither", role: "Penanda negatif" },
      { text: "did", role: "Auxiliary" },
      { text: "she", role: "Subjek" },
    ],
  },

  // 2. Clause substitution (so / not)
  {
    pattern: "substitutionSoNot", tense: "presentSimple",
    subject: subj("I", "singular", 1),
    answer: "I think so.",
    instructionId: "Pertanyaan: “Is the shop open?” Jawab singkat “Saya rasa begitu” menggunakan substitusi klausa (so).",
    instructionEn: "Question: “Is the shop open?” Reply briefly “I think so” using clause substitution.",
    cues: [
      { text: "I", role: "subject" },
      { text: "think", role: "cue" },
      { text: "so (menggantikan “the shop is open”)", role: "cue" },
    ],
    explanationId: "“So” menggantikan seluruh klausa sebelumnya (“that the shop is open”): “I think so.”",
    explanationEn: "“So” replaces the whole previous clause (“that the shop is open”): “I think so.”",
    analysis: [
      { text: "I", role: "Subjek" },
      { text: "think", role: "Verb" },
      { text: "so", role: "Substitusi klausa" },
    ],
  },
  {
    pattern: "substitutionSoNot", tense: "presentSimple",
    subject: subj("I", "singular", 1),
    answer: "I hope not.",
    instructionId: "Pertanyaan: “Will the flight be delayed?” Jawab singkat “Saya harap tidak” menggunakan substitusi klausa (not).",
    instructionEn: "Question: “Will the flight be delayed?” Reply briefly “I hope not” using clause substitution.",
    cues: [
      { text: "I", role: "subject" },
      { text: "hope", role: "cue" },
      { text: "not (menggantikan klausa negatif)", role: "cue" },
    ],
    explanationId: "Setelah “hope”, bentuk negatif singkat memakai “not” (bukan “I don't hope so”): “I hope not.”",
    explanationEn: "After “hope”, use “not” for a short negative reply (not “I don't hope so”): “I hope not.”",
    analysis: [
      { text: "I", role: "Subjek" },
      { text: "hope", role: "Verb" },
      { text: "not", role: "Substitusi negatif" },
    ],
  },
  {
    pattern: "substitutionSoNot", tense: "presentSimple",
    subject: subj("I", "singular", 1),
    answer: "I believe so.",
    instructionId: "Pertanyaan: “Did Maya finish the slides?” Jawab singkat “Saya yakin begitu” menggunakan substitusi klausa (so).",
    instructionEn: "Question: “Did Maya finish the slides?” Reply briefly using “believe” and clause substitution (so).",
    cues: [
      { text: "I", role: "subject" },
      { text: "believe", role: "cue" },
      { text: "so (menggantikan klausa positif)", role: "cue" },
    ],
    explanationId: "“I believe so.” menggantikan seluruh klausa “I believe that Maya finished the slides.”",
    explanationEn: "“I believe so.” replaces the full clause “I believe that Maya finished the slides.”",
    analysis: [
      { text: "I", role: "Subjek" },
      { text: "believe", role: "Verb" },
      { text: "so", role: "Substitusi klausa" },
    ],
  },

  // 3. Noun substitution (one / ones)
  {
    pattern: "substitutionOne", tense: "presentSimple",
    subject: subj("I", "singular", 1),
    answer: "I want the blue one.",
    instructionId: "Pertanyaan: “Which shirt do you want?” Susun jawaban singkat dengan mengganti “shirt” memakai “one”.",
    instructionEn: "Question: “Which shirt do you want?” Reply concisely by replacing “shirt” with “one”.",
    cues: [
      { text: "I", role: "subject" },
      { text: "want", role: "cue" },
      { text: "the blue + one (ganti “shirt”)", role: "cue" },
    ],
    explanationId: "“One” menggantikan kata benda tunggal yang dapat dihitung (“shirt”) agar tidak diulang.",
    explanationEn: "“One” replaces a singular countable noun (“shirt”) to avoid repetition.",
    analysis: [
      { text: "I", role: "Subjek" },
      { text: "want", role: "Verb" },
      { text: "the blue one", role: "Substitusi benda (tunggal)" },
    ],
  },
  {
    pattern: "substitutionOne", tense: "presentSimple",
    subject: subj("I", "singular", 1),
    answer: "I prefer the red ones.",
    instructionId: "Konteks: membandingkan beberapa kemeja (“shirts”). Susun kalimat dengan mengganti “shirts” memakai “ones”.",
    instructionEn: "Context: comparing shirts. Build the sentence by replacing plural “shirts” with “ones”.",
    cues: [
      { text: "I", role: "subject" },
      { text: "prefer", role: "cue" },
      { text: "the red + ones (ganti “shirts”)", role: "cue" },
    ],
    explanationId: "Untuk menggantikan kata benda jamak (“shirts”) setelah adjective, gunakan “ones”: “the red ones”.",
    explanationEn: "To replace a plural noun (“shirts”) after an adjective, use “ones”: “the red ones”.",
    analysis: [
      { text: "I", role: "Subjek" },
      { text: "prefer", role: "Verb" },
      { text: "the red ones", role: "Substitusi benda (jamak)" },
    ],
  },
  {
    pattern: "substitutionOne", tense: "pastSimple",
    subject: subj("she", "singular", 3),
    answer: "She bought a cheaper one.",
    instructionId: "Konteks: “Her old phone broke.” Susun kalimat Past Simple dengan mengganti “phone” memakai “one”.",
    instructionEn: "Context: “Her old phone broke.” Build a Past Simple sentence replacing “phone” with “one”.",
    cues: [
      { text: "she", role: "subject" },
      { text: "buy", role: "cue" },
      { text: "a cheaper + one (ganti “phone”)", role: "cue" },
    ],
    explanationId: "Gunakan “a cheaper one” untuk menggantikan “a cheaper phone” tanpa mengulang kata “phone”.",
    explanationEn: "Use “a cheaper one” to replace “a cheaper phone” without repeating “phone”.",
    analysis: [
      { text: "She", role: "Subjek" },
      { text: "bought", role: "Verb" },
      { text: "a cheaper one", role: "Substitusi benda (tunggal)" },
    ],
  },

  // 4. Ellipsis after auxiliary / modal / to
  {
    pattern: "auxiliaryEllipsis", tense: "pastSimple",
    subject: subj("I", "singular", 1),
    answer: "I wanted to, but I had no time.",
    instructionId: "Konteks: “Did you visit the museum?” Susun kalimat dengan elipsis setelah “to” (tanpa mengulang “visit the museum”).",
    instructionEn: "Context: “Did you visit the museum?” Build the reply using ellipsis after “to” (omitting “visit the museum”).",
    cues: [
      { text: "I want to (hilangkan verb ulang)", role: "cue" },
      { text: "but I have no time", role: "object" },
    ],
    explanationId: "Pertahankan kata “to” setelah “wanted” saat menghilangkan frasa kerja yang sudah jelas dari konteks.",
    explanationEn: "Keep “to” after “wanted” when omitting the repeated verb phrase.",
    analysis: [
      { text: "I wanted to,", role: "Elipsis setelah to" },
      { text: "but", role: "Penghubung" },
      { text: "I had no time", role: "Klausa kedua" },
    ],
  },
  {
    pattern: "auxiliaryEllipsis", tense: "presentSimple",
    subject: subj("he", "singular", 3),
    answer: "He cannot drive, but his sister can.",
    alternatives: ["He can't drive, but his sister can."],
    instructionId: "Susun kalimat kontras dengan menghilangkan kata kerja “drive” setelah modal “can” pada klausa kedua.",
    instructionEn: "Build a contrast sentence omitting “drive” after modal “can” in the second clause.",
    cues: [
      { text: "he cannot drive", role: "subject" },
      { text: "but his sister can (hilangkan “drive”)", role: "cue" },
    ],
    explanationId: "Setelah modal “can”, kata kerja “drive” tidak perlu diulang: “but his sister can.”",
    explanationEn: "After modal “can”, omit the repeated verb “drive”: “but his sister can.”",
    analysis: [
      { text: "He cannot drive,", role: "Klausa pertama" },
      { text: "but", role: "Penghubung" },
      { text: "his sister can", role: "Elipsis setelah modal" },
    ],
  },
  {
    pattern: "auxiliaryEllipsis", tense: "pastSimple",
    subject: subj("Maya", "singular", 3),
    answer: "Maya did not attend, but Rina did.",
    alternatives: ["Maya didn't attend, but Rina did."],
    instructionId: "Susun kalimat kontras Past Simple dengan menghilangkan “attend” setelah auxiliary “did” di klausa kedua.",
    instructionEn: "Build a Past Simple contrast sentence omitting “attend” after auxiliary “did” in the second clause.",
    cues: [
      { text: "Maya did not attend", role: "subject" },
      { text: "but Rina did (hilangkan “attend”)", role: "cue" },
    ],
    explanationId: "Auxiliary “did” di klausa kedua sudah mewakili “attended”, sehingga verb tidak perlu diulang.",
    explanationEn: "Auxiliary “did” in the second clause stands for “attended”, avoiding verb repetition.",
    analysis: [
      { text: "Maya did not attend,", role: "Klausa pertama" },
      { text: "but", role: "Penghubung" },
      { text: "Rina did", role: "Elipsis setelah auxiliary" },
    ],
  },
];

export function ellipsisTensesForPattern(pattern?: string): Tense[] {
  const matching = pattern ? ITEMS.filter(i => i.pattern === pattern) : ITEMS;
  return ELLIPSIS_TENSES.filter(t => matching.some(i => i.tense === t));
}

export function ellipsisPatternLabel(pattern: string | undefined, locale: "id" | "en" = "id"): string {
  const found = ELLIPSIS_PATTERNS.find(item => item.value === pattern);
  if (!found) return locale === "en" ? "All patterns" : "Semua pola";
  return locale === "en" ? found.labelEn : found.label;
}

export function buildEllipsisQuestion(
  tense: Tense,
  pattern: EllipsisPattern,
  previousAnswer?: string,
): Question {
  const candidates = ITEMS.filter(item => item.pattern === pattern && item.tense === tense);
  if (!candidates.length) throw new RangeError("Unsupported ellipsis combination");

  const remaining = candidates.filter(item => item.answer !== previousAnswer);
  const pool = remaining.length ? remaining : candidates;
  const item = pool[Math.floor(Math.random() * pool.length)];
  const patternInfo = ELLIPSIS_PATTERNS.find(p => p.value === pattern)!;

  return {
    tense,
    mode: "verbal",
    form: "positive",
    subject: item.subject,
    answer: item.answer,
    focused: {
      label: "Ellipsis & Substitution",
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
        label: "Ellipsis & Substitution",
        instruction: item.instructionEn,
        rows: [{ label: "Sentence cues", detail: `${patternInfo.labelEn} · ${TENSE_LABELS[tense]}` }],
        explanation: item.explanationEn,
      },
    },
  };
}
