import { SUBJECTS } from "./data/subjects";
import { VERBS } from "./data/verbs";
import { conjugateVerbal, verbalClusters } from "./engine";
import { FORM_LABELS, TENSE_LABELS } from "./labels";
import type { Question, SentenceForm, Tense } from "./types";

export const PRONOUN_PATTERNS = [
  { value: "pronounSubject", label: "Subject pronoun" },
  { value: "pronounObject", label: "Object pronoun" },
  { value: "pronounPossessive", label: "Possessive determiner" },
] as const;
export type PronounPattern = typeof PRONOUN_PATTERNS[number]["value"];
export const PRONOUN_TENSES: Tense[] = ["presentSimple", "pastSimple", "futureSimple"];
export const PRONOUN_FORMS: SentenceForm[] = ["positive", "negative", "yesNoQuestion"];
const people = [
  { name: "Emma", description: "Emma (perempuan)", descriptionEn: "Emma (a woman)", subject: "she", object: "her", possessive: "her", owner: "Emma's" },
  { name: "Daniel", description: "Daniel (laki-laki)", descriptionEn: "Daniel (a man)", subject: "he", object: "him", possessive: "his", owner: "Daniel's" },
  { name: "Maya and Leo", description: "Maya dan Leo (dua orang)", descriptionEn: "Maya and Leo (two people)", subject: "they", object: "them", possessive: "their", owner: "Maya and Leo's" },
] as const;
const actions = {
  pronounSubject: [["read", "a book"], ["watch", "a movie"], ["wear", "a jacket"]],
  pronounObject: [["help", ""], ["call", ""], ["invite", ""]],
  pronounPossessive: [["repair", "bike"], ["read", "book"], ["wash", "car"]],
} as const;

export function buildPronounQuestion(tense: Tense, form: SentenceForm, pattern: PronounPattern, previousAnswer?: string): Question {
  if (!PRONOUN_TENSES.includes(tense) || !PRONOUN_FORMS.includes(form) || !PRONOUN_PATTERNS.some(p => p.value === pattern)) throw new RangeError("Unsupported pronoun combination");
  const candidates = people.flatMap(person => actions[pattern].map(([action, object]) => {
    const subjectText = pattern === "pronounSubject" ? person.subject : "I";
    const subject = SUBJECTS.find(s => s.text.toLowerCase() === subjectText.toLowerCase())!;
    const source = VERBS.find(v => v.base === action);
    if (!source) throw new Error(`Missing verb: ${action}`);
    const target = pattern === "pronounSubject" ? person.subject : pattern === "pronounObject" ? person.object : person.possessive;
    const verb = { ...source, object: pattern === "pronounObject" ? target : pattern === "pronounPossessive" ? `${target} ${object}` : object };
    return { person, subject, verb, target, object, answer: conjugateVerbal(tense, subject, verb, form) };
  }));
  const remaining = candidates.filter(c => c.answer !== previousAnswer);
  const pool = remaining.length ? remaining : candidates;
  const { person, subject, verb, target, object, answer } = pool[Math.floor(Math.random() * pool.length)];
  const clusters = verbalClusters(tense, subject, verb);
  const patternLabel = PRONOUN_PATTERNS.find(p => p.value === pattern)!.label;
  const detail = `${patternLabel} \u00b7 ${TENSE_LABELS[tense]} \u00b7 Verbal \u00b7 ${FORM_LABELS[form]}`;
  const subjectCue = pattern === "pronounSubject" ? person.name : "I";
  const objectCue = pattern === "pronounObject" ? person.name : pattern === "pronounPossessive" ? `${person.owner} ${object}` : object;
  const roleId = pattern === "pronounSubject" ? "pelaku" : pattern === "pronounObject" ? "penerima tindakan" : "pemilik";
  const roleEn = pattern === "pronounSubject" ? "person doing the action" : pattern === "pronounObject" ? "person receiving the action" : "owner";
  return { tense, mode: "verbal", form, subject, verb, answer,
    focused: { label: "Pronouns & Possessives",
      instruction: `Rujukan ${roleId}: ${person.description}. Ganti nama atau pemilik dengan bentuk pronoun yang sesuai; susun sesuai label.`,
      rows: [{ label: "Bahan kalimat", detail, cues: { subject: subjectCue, verb: verb.base, complement: objectCue } }],
      explanation: `${person.name} sebagai ${roleId} menjadi ${target}. Sesuaikan verb dengan tense dan bentuk kalimat.`, alternatives: [],
      analysis: { parts: [
        ...(form === "yesNoQuestion" ? [{ text: clusters.aux, role: "Auxiliary" }] : []),
        { text: subject.text, role: "Subjek" },
        ...(form === "negative" ? [{ text: clusters.aux, role: "Auxiliary" }, { text: "not", role: "Negasi" }] : []),
        { text: form === "positive" ? clusters.positiveCluster : clusters.afterAux, role: "Verb" },
        { text: verb.object, role: "Objek" },
      ] },
      en: { label: "Pronouns & Possessives", instruction: `Reference for the ${roleEn}: ${person.descriptionEn}. Replace the name or owner with the correct pronoun form, then follow the labels.`,
        rows: [{ label: "Sentence cues", detail }], explanation: `Use ${target} for ${person.name} as the ${roleEn}. Match the verb to the tense and form.` },
    },
  };
}
