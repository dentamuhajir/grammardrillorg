import { SUBJECTS } from "./data/subjects";
import { VERBS } from "./data/verbs";
import { conjugateNominal, conjugateVerbal, nominalClusters, verbalClusters } from "./engine";
import { FORM_LABELS, MODE_LABELS, TENSE_LABELS } from "./labels";
import type { Complement, Mode, Question, SentenceForm, Subject, Tense } from "./types";

export const DETERMINER_PATTERNS = [
  { value: "demonstrativeNear", label: "this / these (dekat)", labelEn: "this / these (near)" },
  { value: "demonstrativeFar", label: "that / those (jauh)", labelEn: "that / those (far)" },
] as const;
export type DeterminerPattern = typeof DETERMINER_PATTERNS[number]["value"];
export const DETERMINER_TENSES: Tense[] = ["presentSimple", "pastSimple", "futureSimple"];
export const DETERMINER_MODES: Mode[] = ["verbal", "nominal"];
export const DETERMINER_FORMS: SentenceForm[] = ["positive", "negative", "yesNoQuestion"];

// Curated pairs so every verbal and nominal demonstrative sentence reads naturally.
const verbalItems = [
  ["read", "book", "books"], ["write", "letter", "letters"], ["watch", "movie", "movies"],
  ["draw", "picture", "pictures"], ["buy", "box", "boxes"], ["eat", "apple", "apples"],
  ["send", "email", "emails"], ["buy", "umbrella", "umbrellas"], ["wear", "jacket", "jackets"],
  ["wash", "car", "cars"],
] as const;

const nominalItems = [
  ["book", "books", "interesting"], ["box", "boxes", "heavy"], ["apple", "apples", "fresh"],
  ["jacket", "jackets", "warm"], ["picture", "pictures", "clear"], ["chair", "chairs", "comfortable"],
  ["watch", "watches", "new"], ["umbrella", "umbrellas", "useful"],
] as const;

const subjects = SUBJECTS.filter(s => ["I", "you", "we", "they", "he", "she", "Emma"].includes(s.text));

export function buildDeterminerQuestion(
  tense: Tense,
  mode: Mode,
  form: SentenceForm,
  pattern?: string,
  previousAnswer?: string,
): Question {
  if (!DETERMINER_TENSES.includes(tense) || !DETERMINER_MODES.includes(mode) || !DETERMINER_FORMS.includes(form)) {
    throw new RangeError("Unsupported determiner combination");
  }
  if (pattern && !DETERMINER_PATTERNS.some(p => p.value === pattern)) {
    throw new RangeError("Unsupported determiner pattern");
  }
  const distances: DeterminerPattern[] = pattern
    ? [pattern as DeterminerPattern]
    : ["demonstrativeNear", "demonstrativeFar"];
  const numbers = ["singular", "plural"] as const;

  if (mode === "verbal") {
    const candidates = verbalItems.flatMap(([action, singular, plural]) => subjects.flatMap(subject =>
      distances.flatMap(distance => numbers.map(number => {
        const source = VERBS.find(v => v.base === action);
        if (!source) throw new Error(`Missing verb: ${action}`);
        const determiner = distance === "demonstrativeNear"
          ? (number === "singular" ? "this" : "these")
          : (number === "singular" ? "that" : "those");
        const noun = number === "singular" ? singular : plural;
        const verb = { ...source, object: `${determiner} ${noun}`, objectNumber: number };
        return { subject, verb, noun, determiner, distance, number, answer: conjugateVerbal(tense, subject, verb, form) };
      }))));
    const remaining = candidates.filter(item => item.answer !== previousAnswer);
    const pool = remaining.length ? remaining : candidates;
    const { subject, verb, noun, determiner, distance, number, answer } = pool[Math.floor(Math.random() * pool.length)];
    const clusters = verbalClusters(tense, subject, verb);
    const near = distance === "demonstrativeNear";
    const singular = number === "singular";
    const detail = `${TENSE_LABELS[tense]} · ${MODE_LABELS[mode]} · ${FORM_LABELS[form]}`;
    const nearId = near ? "dekat pembicara" : "jauh dari pembicara";
    const nearEn = near ? "near the speaker" : "far from the speaker";
    const countId = singular ? "tunggal (1 benda)" : "jamak (lebih dari satu)";
    const countEn = singular ? "singular (one)" : "plural (more than one)";
    return {
      tense, mode, form, subject, verb, answer,
      focused: {
        label: "Demonstratives & Other Determiners",
        instruction: `Benda berada ${nearId} dan berbentuk ${countId}. Tambahkan demonstrative yang tepat dan susun kalimat sesuai label.`,
        rows: [{ label: "Bahan kalimat", detail, cues: { subject: subject.text, verb: verb.base, complement: noun } }],
        explanation: `Gunakan ${determiner} untuk benda ${singular ? "tunggal" : "jamak"} yang ${nearId}: ${determiner} ${noun}.`,
        alternatives: [],
        analysis: {
          parts: [
            ...(form === "yesNoQuestion" ? [{ text: clusters.aux, role: "Auxiliary" }] : []),
            { text: subject.text, role: "Subjek" },
            ...(form === "negative" ? [{ text: clusters.aux, role: "Auxiliary" }, { text: "not", role: "Negasi" }] : []),
            { text: form === "positive" ? clusters.positiveCluster : clusters.afterAux, role: "Verb" },
            { text: determiner, role: "Determiner" },
            { text: noun, role: "Noun" },
          ],
        },
        en: {
          label: "Demonstratives & Other Determiners",
          instruction: `The item is ${nearEn} and ${countEn}. Add the right demonstrative and arrange the sentence using the labels.`,
          rows: [{ label: "Sentence cues", detail }],
          explanation: `Use ${determiner} for a ${singular ? "singular" : "plural"} noun ${nearEn}: ${determiner} ${noun}.`,
        },
      },
    };
  }

  const candidates = nominalItems.flatMap(([singular, plural, adjective]) =>
    distances.flatMap(distance => numbers.map(number => {
      const determiner = distance === "demonstrativeNear"
        ? (number === "singular" ? "this" : "these")
        : (number === "singular" ? "that" : "those");
      const noun = number === "singular" ? singular : plural;
      const subject: Subject = { text: `${determiner} ${noun}`, person: 3, number, entity: "thing" };
      const complement: Complement = { text: adjective, kind: "adjective" };
      return { subject, complement, noun, adjective, determiner, distance, number, answer: conjugateNominal(tense, subject, complement, form) };
    })));
  const remaining = candidates.filter(item => item.answer !== previousAnswer);
  const pool = remaining.length ? remaining : candidates;
  const { subject, complement, noun, adjective, determiner, distance, number, answer } = pool[Math.floor(Math.random() * pool.length)];
  const clusters = nominalClusters(tense, subject, false);
  const near = distance === "demonstrativeNear";
  const singular = number === "singular";
  const detail = `${TENSE_LABELS[tense]} · ${MODE_LABELS[mode]} · ${FORM_LABELS[form]}`;
  const nearId = near ? "dekat pembicara" : "jauh dari pembicara";
  const nearEn = near ? "near the speaker" : "far from the speaker";
  const countId = singular ? "tunggal (1 benda)" : "jamak (lebih dari satu)";
  const countEn = singular ? "singular (one)" : "plural (more than one)";
  return {
    tense, mode, form, subject, complement, answer,
    focused: {
      label: "Demonstratives & Other Determiners",
      instruction: `Benda berada ${nearId} dan berbentuk ${countId}. Tambahkan demonstrative yang tepat dan sesuaikan bentuk be sesuai label.`,
      rows: [{
        label: "Bahan kalimat",
        detail,
        cues: {
          subject: noun,
          verb: "be",
          complement: adjective,
          parts: [
            { text: noun, role: "subject" },
            { text: "be", role: "cue" },
            { text: adjective, role: "object" },
          ],
        },
      }],
      explanation: `Gunakan ${determiner} untuk benda ${singular ? "tunggal" : "jamak"} yang ${nearId}: ${determiner} ${noun}. Sesuaikan bentuk be dengan subjek ${singular ? "tunggal" : "jamak"}.`,
      alternatives: [],
      analysis: {
        parts: [
          ...(form === "yesNoQuestion" ? [{ text: clusters.aux, role: clusters.afterAux ? "Auxiliary" : "Be" }] : []),
          { text: determiner, role: "Determiner" },
          { text: noun, role: "Noun" },
          ...(form === "positive" ? [{ text: clusters.positiveCluster, role: "Be" }] : []),
          ...(form === "negative" ? [
            { text: clusters.aux, role: clusters.afterAux ? "Auxiliary" : "Be" },
            { text: "not", role: "Negasi" },
            ...(clusters.afterAux ? [{ text: clusters.afterAux, role: "Be" }] : []),
          ] : []),
          ...(form === "yesNoQuestion" && clusters.afterAux ? [{ text: clusters.afterAux, role: "Be" }] : []),
          { text: adjective, role: "Pelengkap" },
        ],
      },
      en: {
        label: "Demonstratives & Other Determiners",
        instruction: `The item is ${nearEn} and ${countEn}. Add the right demonstrative and match the form of be using the labels.`,
        rows: [{ label: "Sentence cues", detail }],
        explanation: `Use ${determiner} for a ${singular ? "singular" : "plural"} noun ${nearEn}: ${determiner} ${noun}. Match be to the ${singular ? "singular" : "plural"} subject.`,
      },
    },
  };
}
