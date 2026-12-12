import { COMPLEMENTS } from "./data/complements";
import { SUBJECTS } from "./data/subjects";
import { VERBS } from "./data/verbs";
import { conjugateNominal, conjugateVerbal, nominalClusters, verbalClusters } from "./engine";
import { FORM_LABELS, MODE_LABELS, TENSE_LABELS } from "./labels";
import type { Mode, Question, SentenceForm, Subject, Tense, Verb } from "./types";
import type { Locale } from "../i18n";

export const FREQUENCY_ADVERBS = ["usually", "often", "always"] as const;
export type FrequencyAdverb = typeof FREQUENCY_ADVERBS[number];

export const ADJECTIVE_ADVERB_PATTERNS = [
  { value: "usually", label: "usually", labelEn: "usually" },
  { value: "often", label: "often", labelEn: "often" },
  { value: "always", label: "always", labelEn: "always" },
  { value: "mannerAdverb", label: "Adverb cara (manner)", labelEn: "Manner adverbs (-ly)" },
  { value: "adjectiveOrder", label: "Urutan adjective", labelEn: "Adjective order" },
] as const;
export type AdjectiveAdverbPattern = typeof ADJECTIVE_ADVERB_PATTERNS[number]["value"];

export function adjectiveAdverbPatternLabel(value: string | undefined, locale: Locale = "id"): string {
  const found = ADJECTIVE_ADVERB_PATTERNS.find(p => p.value === value);
  if (!found) return locale === "en" ? "All patterns" : "Semua pola";
  return locale === "en" ? found.labelEn : found.label;
}

// Repeated actions/states: continuous forms need a separate context design.
export const FREQUENCY_TENSES: Tense[] = [
  "presentSimple", "pastSimple", "futureSimple",
  "presentPerfect", "pastPerfect", "futurePerfect",
];
export const MANNER_TENSES: Tense[] = ["presentSimple", "pastSimple", "futureSimple", "presentPerfect"];
export const ADJECTIVE_ORDER_TENSES: Tense[] = ["presentSimple", "pastSimple", "futureSimple"];
export const FREQUENCY_MODES: Mode[] = ["verbal", "nominal"];
export const FREQUENCY_FORMS: SentenceForm[] = ["positive", "negative", "yesNoQuestion"];

export function frequencyTensesForPattern(pattern?: string): Tense[] {
  if (pattern === "mannerAdverb") return [...MANNER_TENSES];
  if (pattern === "adjectiveOrder") return [...ADJECTIVE_ORDER_TENSES];
  return [...FREQUENCY_TENSES];
}

export function frequencyModesForPattern(pattern?: string): Mode[] {
  if (pattern === "mannerAdverb") return ["verbal"];
  return [...FREQUENCY_MODES];
}

export function supportsFrequencyCombination(pattern: string | undefined, tense: Tense, mode: Mode, form: SentenceForm): boolean {
  if (!FREQUENCY_FORMS.includes(form)) return false;
  if (pattern && !ADJECTIVE_ADVERB_PATTERNS.some(p => p.value === pattern)) return false;
  return frequencyTensesForPattern(pattern).includes(tense) && frequencyModesForPattern(pattern).includes(mode);
}

const subjects = SUBJECTS.filter(s => ["I", "you", "we", "they", "he", "she", "Emma", "the students"].includes(s.text));
const verbs = VERBS.filter(v => ["cook", "read", "eat", "help", "wash", "study", "play", "drink"].includes(v.base));
const complements = COMPLEMENTS.filter(c => ["ready", "busy", "polite", "careful", "at home"].includes(c.text));
const pick = <T,>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];

const makeVerb = (base: string, thirdSingular: string, past: string, participle: string, ing: string, object: string): Verb => ({
  base, thirdSingular, past, participle, ing, object,
  transitive: true, stative: false, objectNumber: "singular", oddPassive: true,
});

const mannerItems: readonly { verb: Verb; adverb: string }[] = [
  { verb: makeVerb("write", "writes", "wrote", "written", "writing", "the report"), adverb: "carefully" },
  { verb: makeVerb("explain", "explains", "explained", "explained", "explaining", "the plan"), adverb: "clearly" },
  { verb: makeVerb("answer", "answers", "answered", "answered", "answering", "the question"), adverb: "politely" },
  { verb: makeVerb("check", "checks", "checked", "checked", "checking", "the notes"), adverb: "carefully" },
  { verb: makeVerb("read", "reads", "read", "read", "reading", "the instructions"), adverb: "quietly" },
  { verb: makeVerb("finish", "finishes", "finished", "finished", "finishing", "the task"), adverb: "quickly" },
];

interface AdjOrderItem {
  article: "a" | "an";
  adj1: string;
  adj2: string;
  noun: string;
  ruleId: string;
  ruleEn: string;
  verbs: readonly Verb[];
}

const buyVerb = (obj: string) => makeVerb("buy", "buys", "bought", "bought", "buying", obj);
const carryVerb = (obj: string) => makeVerb("carry", "carries", "carried", "carried", "carrying", obj);
const cleanVerb = (obj: string) => makeVerb("clean", "cleans", "cleaned", "cleaned", "cleaning", obj);
const needVerb = (obj: string) => makeVerb("need", "needs", "needed", "needed", "needing", obj);

const adjOrderItems: readonly AdjOrderItem[] = [
  {
    article: "a", adj1: "small", adj2: "wooden", noun: "box",
    ruleId: "ukuran (small) sebelum bahan (wooden)",
    ruleEn: "size (small) before material (wooden)",
    verbs: [buyVerb("a small wooden box"), carryVerb("a small wooden box")],
  },
  {
    article: "a", adj1: "nice", adj2: "blue", noun: "coat",
    ruleId: "opini (nice) sebelum warna (blue)",
    ruleEn: "opinion (nice) before color (blue)",
    verbs: [buyVerb("a nice blue coat"), needVerb("a nice blue coat")],
  },
  {
    article: "a", adj1: "large", adj2: "round", noun: "table",
    ruleId: "ukuran (large) sebelum bentuk (round)",
    ruleEn: "size (large) before shape (round)",
    verbs: [cleanVerb("a large round table"), needVerb("a large round table")],
  },
  {
    article: "an", adj1: "old", adj2: "brown", noun: "bag",
    ruleId: "usia (old) sebelum warna (brown)",
    ruleEn: "age (old) before color (brown)",
    verbs: [carryVerb("an old brown bag"), cleanVerb("an old brown bag")],
  },
  {
    article: "a", adj1: "new", adj2: "white", noun: "shirt",
    ruleId: "usia (new) sebelum warna (white)",
    ruleEn: "age (new) before color (white)",
    verbs: [buyVerb("a new white shirt"), needVerb("a new white shirt")],
  },
  {
    article: "a", adj1: "clean", adj2: "glass", noun: "bottle",
    ruleId: "opini (clean) sebelum bahan (glass)",
    ruleEn: "opinion (clean) before material (glass)",
    verbs: [carryVerb("a clean glass bottle"), needVerb("a clean glass bottle")],
  },
];

const itSubject: Subject = { text: "it", person: 3, number: "singular", entity: "thing" };

function buildMannerQuestion(tense: Tense, form: SentenceForm, previousAnswer?: string): Question {
  const candidates = mannerItems.flatMap(item => subjects.map(subject => ({
    item,
    subject,
    answer: conjugateVerbal(tense, subject, item.verb, form, { tail: item.adverb }),
  })));
  const remaining = candidates.filter(c => c.answer !== previousAnswer);
  const pool = remaining.length ? remaining : candidates;
  const { item, subject, answer } = pick(pool);
  const clusters = verbalClusters(tense, subject, item.verb);
  type Part = NonNullable<NonNullable<Question["focused"]>["analysis"]>["parts"][number];
  const parts: Part[] = form === "positive"
    ? [{ text: subject.text, role: "Subjek" }, { text: clusters.positiveCluster, role: "Verb utama" }]
    : form === "negative"
      ? [{ text: subject.text, role: "Subjek" }, { text: clusters.aux, role: "Auxiliary" }, { text: "not", role: "Negasi" }, { text: clusters.afterAux, role: "Verb utama" }]
      : [{ text: clusters.aux, role: "Auxiliary" }, { text: subject.text, role: "Subjek" }, { text: clusters.afterAux, role: "Verb utama" }];
  parts.push({ text: item.verb.object, role: "Objek" }, { text: item.adverb, role: "Adverb of manner" });

  return {
    tense, mode: "verbal", form, subject, verb: item.verb, answer,
    focused: {
      label: "Adverbs of Manner",
      pattern: "mannerAdverb",
      instruction: "Susun kalimat dengan adverb cara (manner). Letakkan adverb setelah objek, bukan di antara verb dan objek.",
      rows: [{
        label: "Bahan kalimat",
        detail: `${TENSE_LABELS[tense]} · Verbal · ${FORM_LABELS[form]}`,
        cues: { subject: subject.text, verb: item.verb.base, complement: item.verb.object, manner: item.adverb },
      }],
      explanation: `Adverb of manner (${item.adverb}) menjelaskan cara melakukan tindakan dan diletakkan setelah verb + objek (${item.verb.base} ${item.verb.object} ${item.adverb}).`,
      alternatives: [],
      analysis: { parts },
      en: {
        label: "Adverbs of Manner",
        instruction: "Build a sentence with the manner adverb. Place the adverb after the object, not between the verb and its object.",
        rows: [{ label: "Sentence cues" }],
        explanation: `Manner adverbs like “${item.adverb}” describe how an action is done and go after the verb and direct object (${item.verb.base} ${item.verb.object} ${item.adverb}).`,
      },
    },
  };
}

function buildAdjectiveOrderQuestion(tense: Tense, mode: Mode, form: SentenceForm, previousAnswer?: string): Question {
  const candidates = adjOrderItems.flatMap(item => {
    const phrase = `${item.article} ${item.adj1} ${item.adj2} ${item.noun}`;
    if (mode === "nominal") {
      return [{
        item, subject: itSubject, verb: undefined as Verb | undefined, phrase,
        answer: conjugateNominal(tense, itSubject, { text: phrase, kind: "noun" }, form),
      }];
    }
    return subjects.flatMap(subject => item.verbs.map(verb => ({
      item, subject, verb, phrase,
      answer: conjugateVerbal(tense, subject, verb, form),
    })));
  });
  const remaining = candidates.filter(c => c.answer !== previousAnswer);
  const pool = remaining.length ? remaining : candidates;
  const { item, subject, verb, phrase, answer } = pick(pool);
  type Part = NonNullable<NonNullable<Question["focused"]>["analysis"]>["parts"][number];
  const parts: Part[] = [];
  if (verb) {
    const clusters = verbalClusters(tense, subject, verb);
    if (form === "positive") parts.push({ text: subject.text, role: "Subjek" }, { text: clusters.positiveCluster, role: "Verb utama" });
    else if (form === "negative") parts.push({ text: subject.text, role: "Subjek" }, { text: clusters.aux, role: "Auxiliary" }, { text: "not", role: "Negasi" }, { text: clusters.afterAux, role: "Verb utama" });
    else parts.push({ text: clusters.aux, role: "Auxiliary" }, { text: subject.text, role: "Subjek" }, { text: clusters.afterAux, role: "Verb utama" });
  } else {
    const clusters = nominalClusters(tense, subject, false);
    if (form === "positive") parts.push({ text: subject.text, role: "Subjek" }, { text: clusters.positiveCluster, role: "Be" });
    else if (form === "negative") parts.push({ text: subject.text, role: "Subjek" }, { text: clusters.aux, role: "Be / auxiliary" }, { text: "not", role: "Negasi" }, ...(clusters.afterAux ? [{ text: clusters.afterAux, role: "Be" }] : []));
    else parts.push({ text: clusters.aux, role: "Be / auxiliary" }, { text: subject.text, role: "Subjek" }, ...(clusters.afterAux ? [{ text: clusters.afterAux, role: "Be" }] : []));
  }
  parts.push(
    { text: item.article, role: "Article" },
    { text: item.adj1, role: "Adjective 1" },
    { text: item.adj2, role: "Adjective 2" },
    { text: item.noun, role: "Kata benda" },
  );

  return {
    tense, mode, form, subject, verb,
    complement: verb ? undefined : { text: phrase, kind: "noun" },
    answer,
    focused: {
      label: "Urutan Adjective",
      pattern: "adjectiveOrder",
      instruction: "Susun kalimat dan urutkan kedua kata sifat secara alami sebelum kata benda (opini → ukuran → usia → bentuk → warna → bahan).",
      rows: [{
        label: "Bahan kalimat",
        detail: `${TENSE_LABELS[tense]} · ${MODE_LABELS[mode]} · ${FORM_LABELS[form]}`,
        cues: {
          subject: subject.text,
          verb: verb?.base ?? "be",
          parts: [
            { text: subject.text, role: "subject" },
            { text: verb?.base ?? "be", role: "cue" },
            { text: item.article, role: "cue" },
            { text: `${item.adj2} / ${item.adj1}`, role: "cue" },
            { text: item.noun, role: "object" },
          ],
        },
      }],
      explanation: `Urutan adjective alami meletakkan ${item.ruleId}: "${phrase}".`,
      alternatives: [],
      analysis: { parts },
      en: {
        label: "Adjective Order",
        instruction: "Build the sentence and place the two adjectives in natural order before the noun (opinion → size → age → shape → color → material).",
        rows: [{ label: "Sentence cues" }],
        explanation: `Natural English adjective order places ${item.ruleEn}: "${phrase}".`,
      },
    },
  };
}

export function buildFrequencyQuestion(tense: Tense, mode: Mode, form: SentenceForm, pattern?: string, previousAnswer?: string): Question {
  if (!supportsFrequencyCombination(pattern, tense, mode, form)) {
    throw new RangeError("Unsupported frequency-adverb combination");
  }
  const chosenPattern: AdjectiveAdverbPattern = ADJECTIVE_ADVERB_PATTERNS.find(p => p.value === pattern)?.value
    ?? pick(ADJECTIVE_ADVERB_PATTERNS.filter(p => supportsFrequencyCombination(p.value, tense, mode, form))).value;

  if (chosenPattern === "mannerAdverb") return buildMannerQuestion(tense, form, previousAnswer);
  if (chosenPattern === "adjectiveOrder") return buildAdjectiveOrderQuestion(tense, mode, form, previousAnswer);

  const adverb: FrequencyAdverb = chosenPattern;
  const subject = pick(subjects);
  const verb = mode === "verbal" ? pick(verbs) : undefined;
  const complement = mode === "nominal" ? pick(complements) : undefined;
  const opts = { mid: adverb };
  const answer = verb ? conjugateVerbal(tense, subject, verb, form, opts)
    : conjugateNominal(tense, subject, complement!, form, opts);
  const alternatives: string[] = [];
  // Fronting a positive usually/often preserves the target meaning. Do not
  // move across negation: "not usually" and "usually not" differ in scope.
  if (form === "positive" && adverb !== "always") {
    const plain = verb ? conjugateVerbal(tense, subject, verb, form)
      : conjugateNominal(tense, subject, complement!, form);
    const clause = subject.text + plain.slice(subject.text.length);
    alternatives.push(`${adverb}, ${clause}`);
    if (adverb === "often") alternatives.push(`${plain.slice(0, -1)} often.`);
  }
  const meaning = { usually: "tidak biasanya", often: "tidak sering", always: "tidak selalu" }[adverb];
  const explanation = form === "negative"
    ? `Letakkan ${adverb} setelah not. Not ${adverb} berarti ${meaning}; jangan pindahkan adverb melewati not karena maknanya dapat berubah.`
    : `Letakkan ${adverb} sebelum verb utama tanpa auxiliary, atau setelah auxiliary pertama/be. Usually dan often juga dapat berada di awal kalimat positif; often dapat berada di akhir.`;
  const explanationEn = form === "negative"
    ? `Place “${adverb}” right after “not” (“not ${adverb}”). Moving the adverb before “not” changes the meaning.`
    : `Place “${adverb}” before the main verb (without an auxiliary) or after the first auxiliary / be. “Usually” and “often” can also start a positive sentence, and “often” can go at the end.`;
  type Part = NonNullable<NonNullable<Question["focused"]>["analysis"]>["parts"][number];
  const parts: Part[] = [];
  if (verb) {
    const clusters = verbalClusters(tense, subject, verb);
    if (form === "positive") {
      if (clusters.aux && clusters.positiveCluster.includes(" ")) {
        parts.push({ text: subject.text, role: "Subjek" }, { text: clusters.aux, role: "Auxiliary" }, { text: adverb, role: "Adverb of frequency" }, { text: clusters.afterAux, role: "Verb utama" });
      } else {
        parts.push({ text: subject.text, role: "Subjek" }, { text: adverb, role: "Adverb of frequency" }, { text: clusters.positiveCluster, role: "Verb utama" });
      }
    } else if (form === "negative") {
      parts.push({ text: subject.text, role: "Subjek" }, { text: clusters.aux, role: "Auxiliary" }, { text: "not", role: "Negasi" }, { text: adverb, role: "Adverb of frequency" }, { text: clusters.afterAux, role: "Verb utama" });
    } else {
      parts.push({ text: clusters.aux, role: "Auxiliary" }, { text: subject.text, role: "Subjek" }, { text: adverb, role: "Adverb of frequency" }, { text: clusters.afterAux, role: "Verb utama" });
    }
    if (verb.object) parts.push({ text: verb.object, role: "Objek" });
  } else {
    const clusters = nominalClusters(tense, subject, false);
    if (form === "positive") {
      if (clusters.afterAux) {
        parts.push({ text: subject.text, role: "Subjek" }, { text: clusters.aux, role: "Auxiliary" }, { text: adverb, role: "Adverb of frequency" }, { text: clusters.afterAux, role: "Be" });
      } else {
        parts.push({ text: subject.text, role: "Subjek" }, { text: clusters.positiveCluster, role: "Be" }, { text: adverb, role: "Adverb of frequency" });
      }
    } else if (form === "negative") {
      parts.push({ text: subject.text, role: "Subjek" }, { text: clusters.aux, role: "Be / auxiliary" }, { text: "not", role: "Negasi" }, { text: adverb, role: "Adverb of frequency" }, ...(clusters.afterAux ? [{ text: clusters.afterAux, role: "Be" }] : []));
    } else {
      parts.push({ text: clusters.aux, role: "Be / auxiliary" }, { text: subject.text, role: "Subjek" }, { text: adverb, role: "Adverb of frequency" }, ...(clusters.afterAux ? [{ text: clusters.afterAux, role: "Be" }] : []));
    }
    parts.push({ text: complement!.text, role: "Pelengkap subjek" });
  }
  return {
    tense, mode, form, subject, verb, complement, answer,
    focused: {
      label: "Adverbs of Frequency",
      pattern: adverb,
      instruction: "Susun kalimat dengan adverb frekuensi yang tersedia. Pada bentuk negatif, letakkan adverb setelah not.",
      rows: [{ label: "Bahan kalimat", detail: `${TENSE_LABELS[tense]} · ${MODE_LABELS[mode]} · ${FORM_LABELS[form]}`,
        cues: { subject: subject.text, verb: verb?.base ?? "be", complement: verb?.object ?? complement?.text, time: adverb } }],
      explanation, alternatives, analysis: { parts },
      en: {
        instruction: "Build a sentence with the given frequency adverb. In negative sentences, place the adverb after not.",
        rows: [{ label: "Sentence cues" }],
        explanation: explanationEn,
      },
    },
  };
}
