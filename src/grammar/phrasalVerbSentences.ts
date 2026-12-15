import { SUBJECTS } from "./data/subjects";
import { conjugateVerbal, verbalClusters } from "./engine";
import { FORM_LABELS, TENSE_LABELS } from "./labels";
import type { Question, SentenceForm, Tense, Verb } from "./types";

export const PHRASAL_VERB_PATTERNS = [
  { value: "separableNoun", label: "Separable + noun", labelEn: "Separable + noun" },
  { value: "separablePronoun", label: "Separable + pronoun", labelEn: "Separable + pronoun" },
  { value: "inseparable", label: "Inseparable", labelEn: "Inseparable" },
] as const;
export type PhrasalVerbPattern = typeof PHRASAL_VERB_PATTERNS[number]["value"];
export const PHRASAL_VERB_TENSES: Tense[] = ["presentSimple", "pastSimple", "futureSimple"];
export const PHRASAL_VERB_FORMS: SentenceForm[] = ["positive", "negative", "yesNoQuestion"];

interface PhrasalVerbEntry {
  base: string;
  thirdSingular: string;
  past: string;
  participle: string;
  ing: string;
  particle: string;
  noun: string;
  pronoun: "it" | "them" | "him" | "her";
  objectNumber: "singular" | "plural";
  meaningId: string;
  meaningEn: string;
}

export const separableEntries: readonly PhrasalVerbEntry[] = [
  { base: "turn", thirdSingular: "turns", past: "turned", participle: "turned", ing: "turning", particle: "off", noun: "the light", pronoun: "it", objectNumber: "singular", meaningId: "mematikan", meaningEn: "switch off" },
  { base: "turn", thirdSingular: "turns", past: "turned", participle: "turned", ing: "turning", particle: "on", noun: "the radio", pronoun: "it", objectNumber: "singular", meaningId: "menyalakan", meaningEn: "switch on" },
  { base: "pick", thirdSingular: "picks", past: "picked", participle: "picked", ing: "picking", particle: "up", noun: "the package", pronoun: "it", objectNumber: "singular", meaningId: "mengambil", meaningEn: "collect" },
  { base: "put", thirdSingular: "puts", past: "put", participle: "put", ing: "putting", particle: "off", noun: "the meeting", pronoun: "it", objectNumber: "singular", meaningId: "menunda", meaningEn: "postpone" },
  { base: "call", thirdSingular: "calls", past: "called", participle: "called", ing: "calling", particle: "off", noun: "the trip", pronoun: "it", objectNumber: "singular", meaningId: "membatalkan", meaningEn: "cancel" },
  { base: "look", thirdSingular: "looks", past: "looked", participle: "looked", ing: "looking", particle: "up", noun: "the words", pronoun: "them", objectNumber: "plural", meaningId: "mencari arti", meaningEn: "search for in a dictionary" },
  { base: "fill", thirdSingular: "fills", past: "filled", participle: "filled", ing: "filling", particle: "out", noun: "the forms", pronoun: "them", objectNumber: "plural", meaningId: "mengisi", meaningEn: "complete" },
  { base: "set", thirdSingular: "sets", past: "set", participle: "set", ing: "setting", particle: "up", noun: "the tent", pronoun: "it", objectNumber: "singular", meaningId: "mendirikan", meaningEn: "erect / arrange" },
];

const inseparableEntries: readonly PhrasalVerbEntry[] = [
  { base: "look", thirdSingular: "looks", past: "looked", participle: "looked", ing: "looking", particle: "after", noun: "the dog", pronoun: "it", objectNumber: "singular", meaningId: "menjaga", meaningEn: "take care of" },
  { base: "look", thirdSingular: "looks", past: "looked", participle: "looked", ing: "looking", particle: "for", noun: "the keys", pronoun: "them", objectNumber: "plural", meaningId: "mencari", meaningEn: "search for" },
  { base: "get", thirdSingular: "gets", past: "got", participle: "gotten", ing: "getting", particle: "over", noun: "the flu", pronoun: "it", objectNumber: "singular", meaningId: "pulih dari", meaningEn: "recover from" },
  { base: "run", thirdSingular: "runs", past: "ran", participle: "run", ing: "running", particle: "into", noun: "an old friend", pronoun: "her", objectNumber: "singular", meaningId: "bertemu tanpa sengaja dengan", meaningEn: "meet by chance" },
  { base: "wait", thirdSingular: "waits", past: "waited", participle: "waited", ing: "waiting", particle: "for", noun: "the bus", pronoun: "it", objectNumber: "singular", meaningId: "menunggu", meaningEn: "wait for" },
  { base: "look", thirdSingular: "looks", past: "looked", participle: "looked", ing: "looking", particle: "forward to", noun: "the weekend", pronoun: "it", objectNumber: "singular", meaningId: "menantikan", meaningEn: "feel excited about" },
  { base: "come", thirdSingular: "comes", past: "came", participle: "come", ing: "coming", particle: "up with", noun: "a plan", pronoun: "it", objectNumber: "singular", meaningId: "menemukan ide", meaningEn: "think of" },
  { base: "run", thirdSingular: "runs", past: "ran", participle: "run", ing: "running", particle: "out of", noun: "coffee", pronoun: "it", objectNumber: "singular", meaningId: "kehabisan", meaningEn: "have none left of" },
];

const subjects = SUBJECTS.filter(s => ["I", "you", "we", "they", "he", "she", "Emma"].includes(s.text));

function toVerb(entry: PhrasalVerbEntry, object: string): Verb {
  return {
    base: entry.base,
    thirdSingular: entry.thirdSingular,
    past: entry.past,
    participle: entry.participle,
    ing: entry.ing,
    object,
    transitive: true,
    stative: false,
    objectNumber: entry.objectNumber,
    oddPassive: true,
  };
}

export function buildPhrasalVerbQuestion(
  tense: Tense,
  form: SentenceForm,
  pattern: PhrasalVerbPattern,
  previousAnswer?: string,
): Question {
  if (!PHRASAL_VERB_TENSES.includes(tense) || !PHRASAL_VERB_FORMS.includes(form)
    || !PHRASAL_VERB_PATTERNS.some(p => p.value === pattern)) {
    throw new RangeError("Unsupported phrasal verb combination");
  }

  const entries = pattern === "inseparable" ? inseparableEntries : separableEntries;
  const candidates = entries.flatMap(entry => subjects.flatMap(subject => {
    const objectChoices = pattern === "inseparable" ? [entry.noun, entry.pronoun] : [pattern === "separablePronoun" ? entry.pronoun : entry.noun];
    return objectChoices.map(obj => {
      const split = pattern === "separablePronoun";
      const primaryObject = split ? `${obj} ${entry.particle}` : `${entry.particle} ${obj}`;
      const verb = toVerb(entry, primaryObject);
      const answer = conjugateVerbal(tense, subject, verb, form);
      const alternatives = pattern === "separableNoun"
        ? [conjugateVerbal(tense, subject, toVerb(entry, `${obj} ${entry.particle}`), form)]
        : [];
      return { entry, subject, verb, obj, split, answer, alternatives };
    });
  }));

  const remaining = candidates.filter(item => item.answer !== previousAnswer);
  const pool = remaining.length ? remaining : candidates;
  const { entry, subject, verb, obj, split, answer, alternatives } = pool[Math.floor(Math.random() * pool.length)];
  const clusters = verbalClusters(tense, subject, verb);
  const patternLabel = PHRASAL_VERB_PATTERNS.find(p => p.value === pattern)!.label;
  const detail = `${patternLabel} · ${TENSE_LABELS[tense]} · Verbal · ${FORM_LABELS[form]}`;
  const phrasalCue = `${entry.base} ${entry.particle}`;

  const instructionId = pattern === "separablePronoun"
    ? `Makna: ${entry.meaningId} (${entry.noun} → ${obj}). Karena objek berupa pronoun, tempatkan ${obj} di antara verb dan partikel.`
    : pattern === "separableNoun"
      ? `Makna: ${entry.meaningId}. Phrasal verb ini separable; susun kalimat sesuai tense dan bentuk pada label.`
      : `Makna: ${entry.meaningId}. Phrasal verb ini inseparable (tidak dipisah); letakkan objek setelah partikel.`;

  const instructionEn = pattern === "separablePronoun"
    ? `Meaning: ${entry.meaningEn} (${entry.noun} → ${obj}). Because the object is a pronoun, place ${obj} between the verb and the particle.`
    : pattern === "separableNoun"
      ? `Meaning: ${entry.meaningEn}. This phrasal verb is separable; arrange the sentence using the tense and form shown.`
      : `Meaning: ${entry.meaningEn}. This phrasal verb is inseparable; keep the object after the particle.`;

  const explanationId = pattern === "separablePronoun"
    ? `Pada separable phrasal verb, pronoun (${obj}) wajib berada di tengah: ${entry.base} ${obj} ${entry.particle}.`
    : pattern === "separableNoun"
      ? `Phrasal verb ${phrasalCue} bersifat separable, sehingga kedua urutan benar: "${phrasalCue} ${obj}" atau "${entry.base} ${obj} ${entry.particle}".`
      : `Phrasal verb ${phrasalCue} bersifat inseparable, sehingga objek (${obj}) selalu berada setelah "${entry.particle}".`;

  const explanationEn = pattern === "separablePronoun"
    ? `With a separable phrasal verb, a pronoun object (${obj}) must go in the middle: ${entry.base} ${obj} ${entry.particle}.`
    : pattern === "separableNoun"
      ? `${phrasalCue} is separable, so both orders are valid: "${phrasalCue} ${obj}" or "${entry.base} ${obj} ${entry.particle}".`
      : `${phrasalCue} is inseparable, so the object (${obj}) always follows "${entry.particle}".`;

  return {
    tense, mode: "verbal", form, subject, verb, answer,
    focused: {
      label: "Phrasal Verbs & Everyday Expressions",
      instruction: instructionId,
      rows: [{
        label: "Bahan kalimat",
        detail,
        cues: {
          subject: subject.text,
          verb: phrasalCue,
          complement: obj,
          parts: [
            { text: subject.text, role: "subject" },
            { text: phrasalCue, role: "cue" },
            { text: obj, role: "object" },
          ],
        },
      }],
      explanation: explanationId,
      alternatives,
      analysis: {
        parts: [
          ...(form === "yesNoQuestion" ? [{ text: clusters.aux, role: "Auxiliary" }] : []),
          { text: subject.text, role: "Subjek" },
          ...(form === "negative" ? [{ text: clusters.aux, role: "Auxiliary" }, { text: "not", role: "Negasi" }] : []),
          { text: form === "positive" ? clusters.positiveCluster : clusters.afterAux, role: "Verb" },
          ...(split
            ? [{ text: obj, role: "Objek" }, { text: entry.particle, role: "Partikel" }]
            : [{ text: entry.particle, role: "Partikel" }, { text: obj, role: "Objek" }]),
        ],
      },
      en: {
        label: "Phrasal Verbs & Everyday Expressions",
        instruction: instructionEn,
        rows: [{ label: "Sentence cues", detail }],
        explanation: explanationEn,
      },
    },
  };
}
