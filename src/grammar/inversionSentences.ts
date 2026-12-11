import { SUBJECTS } from "./data/subjects";
import { FORM_LABELS, TENSE_LABELS } from "./labels";
import type { Question, Subject, Tense, Verb } from "./types";

export const INVERSION_PATTERNS = [
  { value: "negativeAdverbial", label: "Never / Rarely / Seldom", labelEn: "Never / Rarely / Seldom" },
  { value: "notOnly", label: "Not only … but also", labelEn: "Not only … but also" },
  { value: "cleftEmphasis", label: "It-cleft (penekanan)", labelEn: "It-cleft (emphasis)" },
] as const;
export type InversionPattern = typeof INVERSION_PATTERNS[number]["value"];
export const INVERSION_TENSES: Tense[] = ["presentSimple", "pastSimple", "presentPerfect"];

export function inversionTensesForPattern(pattern?: string): Tense[] {
  return pattern === "cleftEmphasis" ? ["presentSimple", "pastSimple"] : [...INVERSION_TENSES];
}

interface NegativeItem {
  tense: Tense;
  adverb: string;
  aux: string;
  subject: Subject;
  verbForm: string;
  verbBase: string;
  object: string;
}

interface NotOnlyItem {
  tense: Tense;
  aux: string;
  subject: Subject;
  pronoun: string;
  verb1: string;
  verb1Base: string;
  object1: string;
  verb2: string;
  verb2Base: string;
  object2: string;
  aux2?: string;
}

interface CleftItem {
  tense: "presentSimple" | "pastSimple";
  be: "is" | "was";
  focusPerson: string;
  verbForm: string;
  verbBase: string;
  object: string;
}

const sub = (text: string): Subject =>
  SUBJECTS.find(s => s.text.toLowerCase() === text.toLowerCase())
  ?? { text, person: 3, number: "singular", entity: "person" };

const negativeItems: readonly NegativeItem[] = [
  { tense: "presentSimple", adverb: "Rarely", aux: "does", subject: sub("Emma"), verbForm: "miss", verbBase: "miss", object: "a meeting" },
  { tense: "presentSimple", adverb: "Seldom", aux: "do", subject: sub("they"), verbForm: "watch", verbBase: "watch", object: "television" },
  { tense: "presentSimple", adverb: "Rarely", aux: "does", subject: sub("Daniel"), verbForm: "drink", verbBase: "drink", object: "coffee" },
  { tense: "pastSimple", adverb: "Never", aux: "did", subject: sub("Emma"), verbForm: "forget", verbBase: "forget", object: "that lesson" },
  { tense: "pastSimple", adverb: "Rarely", aux: "did", subject: sub("Daniel"), verbForm: "arrive", verbBase: "arrive", object: "late" },
  { tense: "pastSimple", adverb: "Seldom", aux: "did", subject: sub("they"), verbForm: "miss", verbBase: "miss", object: "a deadline" },
  { tense: "presentPerfect", adverb: "Never", aux: "have", subject: sub("I"), verbForm: "seen", verbBase: "see", object: "such a clear sky" },
  { tense: "presentPerfect", adverb: "Never", aux: "has", subject: sub("Emma"), verbForm: "visited", verbBase: "visit", object: "that island" },
  { tense: "presentPerfect", adverb: "Never", aux: "have", subject: sub("they"), verbForm: "heard", verbBase: "hear", object: "that story" },
];

const notOnlyItems: readonly NotOnlyItem[] = [
  { tense: "presentSimple", aux: "does", subject: sub("Emma"), pronoun: "she", verb1: "write", verb1Base: "write", object1: "reports", verb2: "leads", verb2Base: "lead", object2: "meetings" },
  { tense: "presentSimple", aux: "does", subject: sub("Daniel"), pronoun: "he", verb1: "speak", verb1Base: "speak", object1: "English", verb2: "speaks", verb2Base: "speak", object2: "Japanese" },
  { tense: "presentSimple", aux: "do", subject: sub("they"), pronoun: "they", verb1: "design", verb1Base: "design", object1: "apps", verb2: "test", verb2Base: "test", object2: "them" },
  { tense: "pastSimple", aux: "did", subject: sub("Emma"), pronoun: "she", verb1: "finish", verb1Base: "finish", object1: "the report", verb2: "fixed", verb2Base: "fix", object2: "the chart" },
  { tense: "pastSimple", aux: "did", subject: sub("Daniel"), pronoun: "he", verb1: "repair", verb1Base: "repair", object1: "the bike", verb2: "cleaned", verb2Base: "clean", object2: "it" },
  { tense: "pastSimple", aux: "did", subject: sub("they"), pronoun: "they", verb1: "book", verb1Base: "book", object1: "the hotel", verb2: "planned", verb2Base: "plan", object2: "the route" },
  { tense: "presentPerfect", aux: "has", subject: sub("Emma"), pronoun: "she", verb1: "finished", verb1Base: "finish", object1: "the report", aux2: "has", verb2: "sent", verb2Base: "send", object2: "the email" },
  { tense: "presentPerfect", aux: "have", subject: sub("they"), pronoun: "they", verb1: "built", verb1Base: "build", object1: "the site", aux2: "have", verb2: "tested", verb2Base: "test", object2: "every page" },
];

const cleftItems: readonly CleftItem[] = [
  { tense: "presentSimple", be: "is", focusPerson: "Emma", verbForm: "leads", verbBase: "lead", object: "the team" },
  { tense: "presentSimple", be: "is", focusPerson: "Daniel", verbForm: "teaches", verbBase: "teach", object: "this class" },
  { tense: "presentSimple", be: "is", focusPerson: "Maya", verbForm: "writes", verbBase: "write", object: "the weekly notes" },
  { tense: "pastSimple", be: "was", focusPerson: "Emma", verbForm: "found", verbBase: "find", object: "the keys" },
  { tense: "pastSimple", be: "was", focusPerson: "Daniel", verbForm: "repaired", verbBase: "repair", object: "the laptop" },
  { tense: "pastSimple", be: "was", focusPerson: "Maya", verbForm: "organized", verbBase: "organize", object: "the event" },
];

function dummyVerb(base: string, object: string): Verb {
  return { base, thirdSingular: base, past: base, participle: base, ing: base, object, transitive: true, stative: false, objectNumber: "singular", oddPassive: true };
}

export function buildInversionQuestion(
  tense: Tense,
  pattern: InversionPattern,
  previousAnswer?: string,
): Question {
  if (!inversionTensesForPattern(pattern).includes(tense)) {
    throw new RangeError("Unsupported inversion combination");
  }
  const detail = `${TENSE_LABELS[tense]} · ${FORM_LABELS.positive}`;

  if (pattern === "negativeAdverbial") {
    const candidates = negativeItems.filter(item => item.tense === tense).map(item => ({
      item,
      answer: `${item.adverb} ${item.aux} ${item.subject.text} ${item.verbForm} ${item.object}.`,
    }));
    const remaining = candidates.filter(c => c.answer !== previousAnswer);
    const pool = remaining.length ? remaining : candidates;
    const { item, answer } = pool[Math.floor(Math.random() * pool.length)];
    return {
      tense, mode: "verbal", form: "positive", subject: item.subject, verb: dummyVerb(item.verbBase, item.object), answer,
      focused: {
        label: "Inversion & Emphasis",
        instruction: `Awali kalimat dengan "${item.adverb}" lalu balik urutan auxiliary dan subjek (${item.adverb} + aux + Subjek + Verb).`,
        rows: [{
          label: "Bahan kalimat",
          detail: `Negative adverbial · ${detail}`,
          cues: {
            subject: item.subject.text,
            verb: item.verbBase,
            complement: item.object,
            parts: [
              { text: item.adverb, role: "cue" },
              { text: item.subject.text, role: "subject" },
              { text: item.verbBase, role: "cue" },
              { text: item.object, role: "object" },
            ],
          },
        }],
        explanation: `Saat ekspresi negatif "${item.adverb}" diletakkan di awal kalimat, gunakan inversi: ${item.adverb} ${item.aux} ${item.subject.text} ${item.verbForm} ${item.object}.`,
        alternatives: [],
        analysis: {
          parts: [
            { text: item.adverb, role: "Ungkapan penekanan" },
            { text: item.aux, role: "Auxiliary" },
            { text: item.subject.text, role: "Subjek" },
            { text: item.verbForm, role: "Verb" },
            { text: item.object, role: "Objek" },
          ],
        },
        en: {
          label: "Inversion & Emphasis",
          instruction: `Start the sentence with "${item.adverb}" and invert the auxiliary and subject (${item.adverb} + aux + Subject + Verb).`,
          rows: [{ label: "Sentence cues", detail: `Negative adverbial · ${detail}` }],
          explanation: `When a negative adverbial like "${item.adverb}" opens the sentence, invert the auxiliary and subject: ${item.adverb} ${item.aux} ${item.subject.text} ${item.verbForm} ${item.object}.`,
        },
      },
    };
  }

  if (pattern === "notOnly") {
    const candidates = notOnlyItems.filter(item => item.tense === tense).map(item => {
      const clause2Verb = item.aux2 ? `${item.aux2} also ${item.verb2}` : `also ${item.verb2}`;
      return {
        item,
        answer: `Not only ${item.aux} ${item.subject.text} ${item.verb1} ${item.object1}, but ${item.pronoun} ${clause2Verb} ${item.object2}.`,
      };
    });
    const remaining = candidates.filter(c => c.answer !== previousAnswer);
    const pool = remaining.length ? remaining : candidates;
    const { item, answer } = pool[Math.floor(Math.random() * pool.length)];
    return {
      tense, mode: "verbal", form: "positive", subject: item.subject, verb: dummyVerb(item.verb1Base, item.object1), answer,
      focused: {
        label: "Inversion & Emphasis",
        instruction: `Awali klausa pertama dengan "Not only" memakai inversi (Not only + aux + Subjek + Verb), lalu sambungkan dengan "but ${item.pronoun} also ...".`,
        rows: [
          {
            label: "Klausa utama",
            detail: `Not only · ${detail}`,
            cues: {
              subject: item.subject.text,
              verb: item.verb1Base,
              complement: item.object1,
              parts: [
                { text: "Not only", role: "cue" },
                { text: item.subject.text, role: "subject" },
                { text: item.verb1Base, role: "cue" },
                { text: item.object1, role: "object" },
              ],
            },
          },
          {
            label: "Tambahan",
            detail: `but … also · ${TENSE_LABELS[tense]}`,
            cues: {
              subject: item.pronoun,
              verb: item.verb2Base,
              complement: item.object2,
              parts: [
                { text: "but", role: "cue" },
                { text: item.pronoun, role: "subject" },
                { text: "also", role: "cue" },
                { text: item.verb2Base, role: "cue" },
                { text: item.object2, role: "object" },
              ],
            },
          },
        ],
        explanation: `Setelah "Not only" di awal kalimat, balik auxiliary dan subjek: Not only ${item.aux} ${item.subject.text} ${item.verb1} ${item.object1}. Klausa kedua tetap memakai urutan biasa.`,
        alternatives: [],
        analysis: {
          parts: [
            { text: "Not only", role: "Ungkapan penekanan" },
            { text: item.aux, role: "Auxiliary" },
            { text: item.subject.text, role: "Subjek utama" },
            { text: item.verb1, role: "Verb utama" },
            { text: item.object1, role: "Objek utama" },
            { text: "but", role: "Penghubung" },
            { text: item.pronoun, role: "Subjek kedua" },
            ...(item.aux2 ? [{ text: item.aux2, role: "Auxiliary" }] : []),
            { text: "also", role: "Keterangan" },
            { text: item.verb2, role: "Verb" },
            { text: item.object2, role: "Objek" },
          ],
        },
        en: {
          label: "Inversion & Emphasis",
          instruction: `Start the first clause with "Not only" using inversion (Not only + aux + Subject + Verb), then continue with "but ${item.pronoun} also ...".`,
          rows: [
            { label: "Main clause", detail: `Not only · ${detail}` },
            { label: "Second clause", detail: `but … also · ${TENSE_LABELS[tense]}` },
          ],
          explanation: `After "Not only" at the start of a sentence, invert the auxiliary and subject: Not only ${item.aux} ${item.subject.text} ${item.verb1} ${item.object1}. The second clause keeps normal word order.`,
        },
      },
    };
  }

  const candidates = cleftItems.filter(item => item.tense === tense).map(item => ({
    item,
    answer: `It ${item.be} ${item.focusPerson} who ${item.verbForm} ${item.object}.`,
    alternatives: [`It ${item.be} ${item.focusPerson} that ${item.verbForm} ${item.object}.`],
  }));
  const remaining = candidates.filter(c => c.answer !== previousAnswer);
  const pool = remaining.length ? remaining : candidates;
  const { item, answer, alternatives } = pool[Math.floor(Math.random() * pool.length)];
  return {
    tense, mode: "verbal", form: "positive", subject: sub("It"), verb: dummyVerb(item.verbBase, item.object), answer,
    focused: {
      label: "Inversion & Emphasis",
      instruction: `Tekankan pelaku (${item.focusPerson}) memakai It-cleft: It + ${item.be} + pelaku + who/that + verb.`,
      rows: [{
        label: "Bahan kalimat",
        detail: `It-cleft · ${detail}`,
        cues: {
          subject: item.focusPerson,
          verb: item.verbBase,
          complement: item.object,
          parts: [
            { text: "It + be", role: "cue" },
            { text: item.focusPerson, role: "subject" },
            { text: item.verbBase, role: "cue" },
            { text: item.object, role: "object" },
          ],
        },
      }],
      explanation: `It-cleft menekankan pelaku dengan pola It ${item.be} ${item.focusPerson} who/that ${item.verbForm} ${item.object}.`,
      alternatives,
      analysis: {
        parts: [
          { text: "It", role: "Subjek pengantar" },
          { text: item.be, role: "Be" },
          { text: item.focusPerson, role: "Ungkapan penekanan" },
          { text: "who", role: "Relative pronoun" },
          { text: item.verbForm, role: "Verb" },
          { text: item.object, role: "Objek" },
        ],
      },
      en: {
        label: "Inversion & Emphasis",
        instruction: `Emphasize the doer (${item.focusPerson}) using an It-cleft: It + ${item.be} + person + who/that + verb.`,
        rows: [{ label: "Sentence cues", detail: `It-cleft · ${detail}` }],
        explanation: `An It-cleft emphasizes the doer with the pattern: It ${item.be} ${item.focusPerson} who/that ${item.verbForm} ${item.object}.`,
      },
    },
  };
}
