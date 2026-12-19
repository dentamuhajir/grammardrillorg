import type { Mode, SentenceForm, Tense } from "./types";
import type { Locale } from "../i18n";

export const PRACTICE_LABELS = {
  sentences: "Practice",
  basics: "Practice",
  articles: "Reading Lab",
  story: "Story Challenge",
  qa: "Question & Answer",
  explorer: "Tenses",
  playbooks: "Playbooks",
  about: "About Grammar Drill",
  changelog: "Changelog",
  privacy: "Privacy Policy",
};

export const BASICS_LABELS = {
  sentenceStructure: "Sentence Structure & Word Order",
  thereIt: "There & It",
  articles: "Articles",
  prepositions: "Prepositions",
  questions: "Question Formation",
  plurals: "Singular & Plural",
  pronouns: "Pronouns & Possessives",
  quantifiers: "Quantifiers",
  comparatives: "Comparatives & Superlatives",
  adjectives: "Adjectives & Adverbs",
  gerunds: "Gerund & Infinitive",
  relatives: "Relative Clauses",
  agreement: "Subject–Verb Agreement",
  passiveVoice: "Passive Voice",
  wishes: "Wishes & Unreal Past",
  ellipsis: "Ellipsis & Substitution",
  modals: "Modals",
  conjunctions: "Conjunctions",
  conditionals: "Conditionals (If)",
  habits: "Used to, Would & Be Used to",
  collocations: "Collocations & Chunks",
  phrasalVerbs: "Phrasal Verbs & Everyday Expressions",
  causatives: "Causative Verbs",
  determiners: "Demonstratives & Other Determiners",
  reportedSpeech: "Reported Speech",
  nounClauses: "Noun Clauses",
  participles: "Participles & Reduced Clauses",
  inversion: "Inversion & Emphasis",
  transitions: "Linking Words & Transitions",
  dependentPrepositions: "Dependent Prepositions",
};

export const BASICS_SUBLABELS: Record<keyof typeof BASICS_LABELS, string> = {
  sentenceStructure: "Susunan kata & posisi keterangan",
  thereIt: "Subjek semu (ada & cuaca/waktu)",
  articles: "Kata sandang (a, an, the)",
  prepositions: "Kata depan waktu & tempat (in, on, at)",
  questions: "Kalimat tanya & question tags",
  plurals: "Kata benda tunggal, jamak & tak terhitung",
  pronouns: "Kata ganti & kepemilikan (my, mine)",
  quantifiers: "Jumlah (much, many, some, a few)",
  comparatives: "Perbandingan (-er, more, the -est)",
  adjectives: "Kata sifat vs keterangan (-ed/-ing, -ly)",
  gerunds: "Pola V-ing vs to + V1",
  relatives: "Klausa penjelas (who, which, that)",
  agreement: "Kesesuaian subjek tunggal/jamak & verb",
  passiveVoice: "Kalimat pasif (di- / be + V3)",
  wishes: "Harapan & situasi tak nyata (wish, as if)",
  ellipsis: "Penyingkatan & pengganti (so do I, one)",
  modals: "Kata bantu sikap (can, must, should)",
  conjunctions: "Kata hubung (because, although, unless)",
  conditionals: "Kalimat pengandaian (If tipe 0–3)",
  habits: "Kebiasaan dulu vs terbiasa sekarang",
  collocations: "Pasangan kata alami (make vs do)",
  phrasalVerbs: "Kata kerja + partikel & ungkapan harian (turn off, give up)",
  causatives: "Menyuruh / meminta (have, get, make)",
  determiners: "Penunjuk & penentu (this, another, the other)",
  reportedSpeech: "Kalimat tidak langsung (he said that…)",
  nounClauses: "Anak kalimat benda (what/whether + S + V)",
  participles: "Klausa ringkas V-ing / V3",
  inversion: "Pembalikan untuk penekanan (hardly, not only)",
  transitions: "Penghubung antarkalimat (however, therefore)",
  dependentPrepositions: "Pasangan kata + preposisi (interested in, depend on)",
};

export const BASICS_SUBLABELS_EN: Record<keyof typeof BASICS_LABELS, string> = {
  sentenceStructure: "Word order & adverb placement",
  thereIt: "Dummy subjects (existence, weather & time)",
  articles: "Definite, indefinite & zero article (a, an, the)",
  prepositions: "Time, place & fixed pairs (in, on, at)",
  questions: "Direct/indirect questions & question tags",
  plurals: "Singular, plural & uncountable nouns",
  pronouns: "Pronouns, possessives & reflexives (my, mine)",
  quantifiers: "Amounts (much, many, some, a few)",
  comparatives: "Comparing items (-er, more, the -est)",
  adjectives: "Adjectives vs adverbs (-ed/-ing, -ly)",
  gerunds: "V-ing vs to + V1 patterns",
  relatives: "Defining & non-defining clauses (who, which, that)",
  agreement: "Matching singular/plural subjects & verbs",
  passiveVoice: "Passive forms (be + V3 & reporting passive)",
  wishes: "Wishes, regrets & unreal past (wish, as if)",
  ellipsis: "Shortening & substitution (so do I, one)",
  modals: "Ability, advice, obligation & deduction",
  conjunctions: "Connectors (because, although, unless)",
  conditionals: "If-clauses & conditional types 0–3",
  habits: "Past habits vs being accustomed now",
  collocations: "Natural word pairings (make vs do)",
  phrasalVerbs: "Verb + particle & everyday expressions (turn off, give up)",
  causatives: "Arranging or causing actions (have, get, make)",
  determiners: "Demonstratives & distributives (this, another)",
  reportedSpeech: "Indirect statements, questions & requests",
  nounClauses: "Clauses acting as nouns (what/whether + S + V)",
  participles: "Reduced & participle clauses (V-ing / V3)",
  inversion: "Negative inversion & cleft emphasis",
  transitions: "Sentence connectors (however, therefore, otherwise)",
  dependentPrepositions: "Word + preposition pairs (interested in, depend on)",
};

export function getBasicsSublabel(topic: keyof typeof BASICS_LABELS, locale: Locale = "id"): string {
  return locale === "en" ? BASICS_SUBLABELS_EN[topic] : BASICS_SUBLABELS[topic];
}

export const TENSE_LABELS: Record<Tense, string> = {
  presentSimple: "Present Simple",
  presentContinuous: "Present Continuous",
  presentPerfect: "Present Perfect",
  presentPerfectContinuous: "Present Perfect Continuous",
  pastSimple: "Past Simple",
  pastContinuous: "Past Continuous",
  pastPerfect: "Past Perfect",
  pastPerfectContinuous: "Past Perfect Continuous",
  futureSimple: "Future Simple",
  futureContinuous: "Future Continuous",
  futurePerfect: "Future Perfect",
  futurePerfectContinuous: "Future Perfect Continuous",
};

export const TENSE_ORDER: Tense[] = [
  "presentSimple",
  "presentContinuous",
  "presentPerfect",
  "presentPerfectContinuous",
  "pastSimple",
  "pastContinuous",
  "pastPerfect",
  "pastPerfectContinuous",
  "futureSimple",
  "futureContinuous",
  "futurePerfect",
  "futurePerfectContinuous",
];

export const FORM_LABELS: Record<SentenceForm, string> = {
  positive: "Positive (+)",
  negative: "Negative (−)",
  yesNoQuestion: "Yes/No Question (?)",
  whQuestion: "WH- Question",
};

export const MODE_LABELS: Record<Mode, string> = {
  verbal: "Verbal (action verb)",
  nominal: "Nominal (to be)",
  passive: "Passive Voice",
};

/** Continuous family (verbal uses -ing; rejects stative verbs). */
export const CONTINUOUS_TENSES: Tense[] = [
  "presentContinuous",
  "pastContinuous",
  "futureContinuous",
  "presentPerfectContinuous",
  "pastPerfectContinuous",
  "futurePerfectContinuous",
];

/** Perfect-continuous family: no true nominal; nominal falls back to perfect. */
export const PERFECT_CONTINUOUS_TENSES: Tense[] = [
  "presentPerfectContinuous",
  "pastPerfectContinuous",
  "futurePerfectContinuous",
];

/** Perfect family (uses "How long" naturally; supports duration signals). */
export const PERFECT_TENSES: Tense[] = [
  "presentPerfect",
  "pastPerfect",
  "futurePerfect",
  ...PERFECT_CONTINUOUS_TENSES,
];

/**
 * Passive forms that are grammatically valid but rarely used by native
 * speakers (per the PDF). Hidden from the random "All" pool; still reachable
 * by explicitly filtering to the tense.
 */
export const RARE_PASSIVE_TENSES: Tense[] = [
  "futureContinuous",
  "presentPerfectContinuous",
  "pastPerfectContinuous",
  "futurePerfectContinuous",
];

export function isContinuous(t: Tense): boolean {
  return CONTINUOUS_TENSES.includes(t);
}
export function isPerfectContinuous(t: Tense): boolean {
  return PERFECT_CONTINUOUS_TENSES.includes(t);
}
export function isPerfect(t: Tense): boolean {
  return PERFECT_TENSES.includes(t);
}
export function isRarePassive(t: Tense): boolean {
  return RARE_PASSIVE_TENSES.includes(t);
}
