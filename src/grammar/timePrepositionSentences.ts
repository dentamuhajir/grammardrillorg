import { SUBJECTS } from "./data/subjects";
import { VERBS } from "./data/verbs";
import { conjugateVerbal, verbalClusters } from "./engine";
import { FORM_LABELS, TENSE_LABELS } from "./labels";
import type { Question, SentenceForm, Tense, Verb } from "./types";
import type { Locale } from "../i18n";

export const TIME_PREPOSITION_PATTERNS = [
  { value: "timeClock", label: "Waktu · jam & titik (at)", labelEn: "Time · clock & moments (at)" },
  { value: "timeDay", label: "Waktu · hari & tanggal (on)", labelEn: "Time · days & dates (on)" },
  { value: "timePeriod", label: "Waktu · bulan & bagian hari (in)", labelEn: "Time · months & parts of day (in)" },
  { value: "timeBare", label: "Waktu · tanpa preposisi", labelEn: "Time · no preposition" },
  { value: "placeAt", label: "Tempat · titik & lokasi (at)", labelEn: "Place · points & spots (at)" },
  { value: "placeOn", label: "Tempat · permukaan & lantai (on)", labelEn: "Place · surfaces & floors (on)" },
  { value: "placeIn", label: "Tempat · ruang & wilayah (in)", labelEn: "Place · enclosed spaces & areas (in)" },
] as const;

export function timePrepositionPatternLabel(value: string | undefined, locale: Locale = "id"): string {
  const found = TIME_PREPOSITION_PATTERNS.find(p => p.value === value);
  if (!found) return locale === "en" ? "All patterns" : "Semua pola";
  return locale === "en" ? found.labelEn : found.label;
}
export const TIME_PREPOSITION_TENSES: Tense[] = ["presentSimple", "pastSimple", "futureSimple"];
export const TIME_PREPOSITION_FORMS: SentenceForm[] = ["positive", "negative", "yesNoQuestion"];
type Pattern = typeof TIME_PREPOSITION_PATTERNS[number]["value"];
type PrepKind = "time" | "place";
type PrepItem = {
  pattern: Pattern;
  kind: PrepKind;
  cue: string;
  preposition: "" | "at" | "on" | "in";
  tenses: Tense[];
  verbs?: Verb[];
};
const all = TIME_PREPOSITION_TENSES;
const subjects = SUBJECTS.filter(s => ["I", "you", "we", "they", "he", "she", "Emma", "the students"].includes(s.text));
const actions = VERBS.filter(v => ["work", "study", "read"].includes(v.base)).map(v => ({
  ...v, object: v.base === "work" ? "" : v.base === "read" ? "some books" : "English",
}));
const makeVerb = (base: string, thirdSingular: string, past: string, participle: string, ing: string, object = ""): Verb => ({
  base, thirdSingular, past, participle, ing, object,
  transitive: Boolean(object), stative: false, objectNumber: "singular", oddPassive: true,
});
const waitVerb = makeVerb("wait", "waits", "waited", "waited", "waiting");
const workVerb = actions.find(v => v.base === "work")!;
const studyVerb = actions.find(v => v.base === "study")!;
const readVerb = actions.find(v => v.base === "read")!;
const cookVerb = makeVerb("cook", "cooks", "cooked", "cooked", "cooking", "dinner");
const leaveKeysVerb = makeVerb("leave", "leaves", "left", "left", "leaving", "the keys");
const putBookVerb = makeVerb("put", "puts", "put", "put", "putting", "the book");

const items: PrepItem[] = [
  ...["7 a.m.", "9 p.m.", "noon", "midnight"].map(cue => ({ pattern: "timeClock" as const, kind: "time" as const, cue, preposition: "at" as const, tenses: all })),
  { pattern: "timeDay", kind: "time", cue: "Mondays", preposition: "on", tenses: ["presentSimple"] },
  { pattern: "timeDay", kind: "time", cue: "Friday mornings", preposition: "on", tenses: ["presentSimple"] },
  ...["Monday", "May 20"].map(cue => ({ pattern: "timeDay" as const, kind: "time" as const, cue, preposition: "on" as const, tenses: ["pastSimple", "futureSimple"] as Tense[] })),
  ...["March", "July", "the morning", "the afternoon", "the evening"].map(cue => ({ pattern: "timePeriod" as const, kind: "time" as const, cue, preposition: "in" as const, tenses: all })),
  { pattern: "timePeriod", kind: "time", cue: "2020", preposition: "in", tenses: ["pastSimple"] },
  { pattern: "timeBare", kind: "time", cue: "today", preposition: "", tenses: all },
  { pattern: "timeBare", kind: "time", cue: "this week", preposition: "", tenses: all },
  ...["every Monday", "every evening"].map(cue => ({ pattern: "timeBare" as const, kind: "time" as const, cue, preposition: "" as const, tenses: ["presentSimple"] as Tense[] })),
  ...["yesterday", "last night", "last week"].map(cue => ({ pattern: "timeBare" as const, kind: "time" as const, cue, preposition: "" as const, tenses: ["pastSimple"] as Tense[] })),
  ...["tomorrow", "next Monday", "next year"].map(cue => ({ pattern: "timeBare" as const, kind: "time" as const, cue, preposition: "" as const, tenses: ["futureSimple"] as Tense[] })),
  // Prepositions of place
  { pattern: "placeAt", kind: "place", cue: "the bus stop", preposition: "at", tenses: all, verbs: [waitVerb] },
  { pattern: "placeAt", kind: "place", cue: "the station", preposition: "at", tenses: all, verbs: [waitVerb] },
  { pattern: "placeAt", kind: "place", cue: "the entrance", preposition: "at", tenses: all, verbs: [waitVerb] },
  { pattern: "placeAt", kind: "place", cue: "the office", preposition: "at", tenses: all, verbs: [workVerb] },
  { pattern: "placeOn", kind: "place", cue: "the second floor", preposition: "on", tenses: all, verbs: [workVerb, studyVerb] },
  { pattern: "placeOn", kind: "place", cue: "the table", preposition: "on", tenses: all, verbs: [leaveKeysVerb, putBookVerb] },
  { pattern: "placeOn", kind: "place", cue: "the desk", preposition: "on", tenses: all, verbs: [leaveKeysVerb, putBookVerb] },
  { pattern: "placeOn", kind: "place", cue: "the shelf", preposition: "on", tenses: all, verbs: [putBookVerb] },
  { pattern: "placeIn", kind: "place", cue: "the library", preposition: "in", tenses: all, verbs: [studyVerb, readVerb] },
  { pattern: "placeIn", kind: "place", cue: "the kitchen", preposition: "in", tenses: all, verbs: [cookVerb] },
  { pattern: "placeIn", kind: "place", cue: "Jakarta", preposition: "in", tenses: all, verbs: [workVerb, studyVerb] },
  { pattern: "placeIn", kind: "place", cue: "the park", preposition: "in", tenses: all, verbs: [readVerb] },
];

export function supportsTimePreposition(pattern: string | undefined, tense: Tense): boolean {
  return items.some(item => (!pattern || item.pattern === pattern) && item.tenses.includes(tense));
}

export function buildTimePrepositionQuestion(tense: Tense, form: SentenceForm, pattern?: string, previousAnswer?: string): Question {
  if (!TIME_PREPOSITION_FORMS.includes(form) || !supportsTimePreposition(pattern, tense)) {
    throw new RangeError("Unsupported time-preposition combination");
  }
  const candidates = items.filter(item => (!pattern || item.pattern === pattern) && item.tenses.includes(tense))
    .flatMap(item => subjects.flatMap(subject => (item.verbs ?? actions).map(verb => {
      const phrase = [item.preposition, item.cue].filter(Boolean).join(" ");
      return { item, subject, verb, phrase, answer: conjugateVerbal(tense, subject, verb, form, { tail: phrase }) };
    })));
  const remaining = candidates.filter(entry => entry.answer !== previousAnswer);
  const pool = remaining.length ? remaining : candidates;
  const { item, subject, verb, phrase, answer } = pool[Math.floor(Math.random() * pool.length)];
  const clusters = verbalClusters(tense, subject, verb);

  const isPlace = item.kind === "place";
  const alternatives: string[] = [];
  if (!isPlace) {
    const plain = conjugateVerbal(tense, subject, verb, form);
    const embedded = form === "yesNoQuestion" || subject.text[0] === subject.text[0].toLowerCase()
      ? plain[0].toLowerCase() + plain.slice(1) : plain;
    alternatives.push(`${phrase[0].toUpperCase() + phrase.slice(1)}, ${embedded}`);
  }

  const explanation = isPlace
    ? item.preposition === "at" ? "Gunakan at untuk titik atau lokasi spesifik seperti the bus stop, the station, atau the office."
      : item.preposition === "on" ? "Gunakan on untuk permukaan (the table, the desk, the shelf) atau lantai gedung (the second floor)."
      : "Gunakan in untuk ruang tertutup atau wilayah yang lebih luas seperti the library, the kitchen, the park, atau nama kota."
    : item.preposition === "at" ? "Gunakan at untuk jam atau titik waktu seperti noon dan midnight."
      : item.preposition === "on" ? "Gunakan on untuk hari, tanggal, dan bagian hari yang menyebut hari tertentu."
      : item.preposition === "in" ? "Gunakan in untuk bulan, tahun, dan bagian hari seperti the morning."
      : "Today, yesterday, dan tomorrow serta frasa waktu dengan this, last, next, atau every tidak memakai at/on/in.";

  const explanationEn = isPlace
    ? item.preposition === "at" ? "Use “at” for a specific point or location such as the bus stop, the station, or the office."
      : item.preposition === "on" ? "Use “on” for a surface (the table, the desk, the shelf) or a building floor (the second floor)."
      : "Use “in” for enclosed spaces or larger areas like the library, the kitchen, the park, or a city."
    : item.preposition === "at" ? "Use “at” for exact clock times and specific moments like noon or midnight."
      : item.preposition === "on" ? "Use “on” for days, dates, and specific parts of named days."
      : item.preposition === "in" ? "Use “in” for months, years, and parts of the day like the morning."
      : "Do not use at/on/in before today, yesterday, tomorrow, or time phrases starting with this, last, next, or every.";

  return {
    tense, mode: "verbal", form, subject, verb, timeSignal: isPlace ? undefined : phrase, answer,
    focused: {
      label: isPlace ? "Preposisi tempat" : "Preposisi waktu",
      pattern: item.pattern,
      instruction: isPlace
        ? "Susun kalimat sesuai tense dan bentuk pada label. Pilih preposisi tempat at, on, atau in untuk lokasi yang diberikan."
        : "Susun kalimat sesuai tense dan bentuk pada label. Pilih at, on, in, atau tanpa preposisi untuk bahan waktu. Keterangan waktu boleh di awal atau akhir.",
      rows: [{
        label: "Bahan kalimat",
        detail: `${TENSE_LABELS[tense]} · Verbal · ${FORM_LABELS[form]}`,
        cues: {
          subject: subject.text,
          verb: verb.base,
          complement: verb.object || undefined,
          ...(isPlace ? { place: item.cue } : { time: item.cue }),
        },
      }],
      explanation,
      alternatives,
      analysis: { parts: [
        { text: subject.text, role: "Subjek" },
        ...(form === "positive" ? [{ text: clusters.positiveCluster, role: "Verb utama" }]
          : [{ text: clusters.aux, role: "Auxiliary" }, { text: clusters.afterAux, role: "Verb utama" },
            ...(form === "negative" ? [{ text: "not", role: "Negasi" }] : [])]),
        ...(verb.object ? [{ text: verb.object, role: "Objek" }] : []),
        ...(item.preposition ? [{ text: item.preposition, role: isPlace ? "Preposisi tempat" : "Preposisi waktu" }] : []),
        { text: item.cue, role: isPlace ? "Keterangan tempat" : "Keterangan waktu" },
      ] },
      en: {
        label: isPlace ? "Prepositions of Place" : "Time Prepositions",
        instruction: isPlace
          ? "Build a sentence matching the tense and form labels. Choose at, on, or in for the given place cue."
          : "Build a sentence matching the tense and form labels. Choose at, on, in, or no preposition for the time cue. Time expressions may go at the start or end.",
        rows: [{ label: "Sentence cues" }],
        explanation: explanationEn,
      },
    },
  };
}
