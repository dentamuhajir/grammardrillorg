import { SUBJECTS } from "./data/subjects";
import { VERBS } from "./data/verbs";
import { conjugateVerbal, verbalClusters } from "./engine";
import { FORM_LABELS, TENSE_LABELS } from "./labels";
import type { Question, SentenceForm, Tense } from "./types";

export const PLURAL_TENSES: Tense[] = ["presentSimple", "pastSimple", "futureSimple"];
export const PLURAL_FORMS: SentenceForm[] = ["positive", "negative", "yesNoQuestion"];

// Curated action-noun pairs: do not combine arbitrary verbs and objects.
const items = [
  ["read", "book", "books"], ["write", "letter", "letters"], ["watch", "movie", "movies"],
  ["draw", "picture", "pictures"], ["buy", "box", "boxes"], ["eat", "apple", "apples"],
  ["send", "email", "emails"], ["buy", "umbrella", "umbrellas"], ["wear", "watch", "watches"],
  ["buy", "dress", "dresses"], ["read", "story", "stories"], ["buy", "baby toy", "baby toys"],
  ["help", "child", "children"], ["help", "person", "people"], ["catch", "mouse", "mice"],
] as const;
const subjects = SUBJECTS.filter(s => ["I", "you", "we", "they", "he", "she", "Emma"].includes(s.text));

export function buildPluralQuestion(tense: Tense, form: SentenceForm, pattern?: string, previousAnswer?: string): Question {
  if (!PLURAL_TENSES.includes(tense) || !PLURAL_FORMS.includes(form)) throw new RangeError("Unsupported plural combination");
  if (pattern && pattern !== "nounSingular" && pattern !== "nounPlural") throw new RangeError("Unsupported noun number");
  const quantities = pattern === "nounSingular" ? [1] : pattern === "nounPlural" ? [2, 3] : [1, 2, 3];
  const candidates = items.flatMap(([action, singular, plural]) => subjects.flatMap(subject => quantities.map(quantity => {
    const source = VERBS.find(v => v.base === action);
    if (!source) throw new Error(`Missing verb: ${action}`);
    const numberWord = quantity === 1 ? "one" : quantity === 2 ? "two" : "three";
    const noun = quantity === 1 ? singular : plural;
    const verb = { ...source, object: `${numberWord} ${noun}`, objectNumber: quantity === 1 ? "singular" as const : "plural" as const };
    return { subject, verb, singular, noun, numberWord, quantity, answer: conjugateVerbal(tense, subject, verb, form) };
  })));
  const remaining = candidates.filter(item => item.answer !== previousAnswer);
  const pool = remaining.length ? remaining : candidates;
  const { subject, verb, singular, noun, numberWord, quantity, answer } = pool[Math.floor(Math.random() * pool.length)];
  const clusters = verbalClusters(tense, subject, verb);
  const detail = `${TENSE_LABELS[tense]} \u00b7 Verbal \u00b7 ${FORM_LABELS[form]}`;
  return {
    tense, mode: "verbal", form, subject, verb, answer,
    focused: {
      label: "Singular & Plural",
      instruction: "Susun kalimat sesuai tense dan bentuk pada label. Ubah noun sesuai jumlah pada bahan.",
      rows: [{ label: "Bahan kalimat", detail, cues: { subject: subject.text, verb: verb.base, complement: singular, parts: [{ text: subject.text, role: "subject" }, { text: verb.base, role: "cue" }, { text: numberWord, role: "cue" }, { text: singular, role: "object" }] } }],
      explanation: quantity === 1 ? `Jumlah satu memakai bentuk singular: ${numberWord} ${noun}.` : `Jumlah lebih dari satu memakai bentuk plural: ${numberWord} ${noun}.`,
      alternatives: [],
      analysis: { parts: [
        ...(form === "yesNoQuestion" ? [{ text: clusters.aux, role: "Auxiliary" }] : []),
        { text: subject.text, role: "Subjek" },
        ...(form === "negative" ? [{ text: clusters.aux, role: "Auxiliary" }, { text: "not", role: "Negasi" }] : []),
        { text: form === "positive" ? clusters.positiveCluster : clusters.afterAux, role: "Verb" },
        { text: numberWord, role: "Jumlah" }, { text: noun, role: "Noun" },
      ] },
      en: { label: "Singular & Plural", instruction: "Arrange the sentence using the tense and form shown. Change the noun to match the quantity.",
        rows: [{ label: "Sentence cues", detail }],
        explanation: quantity === 1 ? `Use the singular noun for one: ${numberWord} ${noun}.` : `Use the plural noun for more than one: ${numberWord} ${noun}.` },
    },
  };
}
