import { TENSE_LABELS } from "./labels";
import type { Question, SentenceForm, Subject, Tense } from "./types";

/**
 * Linking words between sentences (however, therefore, in addition, otherwise).
 * The checker ignores punctuation, so the comma/semicolon rule is taught in the
 * instruction and explanation; the graded skill is choosing the connector and
 * building the second clause in the requested tense.
 */
export const TRANSITION_PATTERNS = [
  { value: "contrast", label: "Pertentangan (however / nevertheless)", labelEn: "Contrast (however / nevertheless)" },
  { value: "result", label: "Akibat (therefore / as a result)", labelEn: "Result (therefore / as a result)" },
  { value: "addition", label: "Tambahan (in addition / moreover)", labelEn: "Addition (in addition / moreover)" },
  { value: "alternative", label: "Jika tidak (otherwise)", labelEn: "Alternative (otherwise)" },
  { value: "semicolon", label: "Satu kalimat dengan titik koma (; however,)", labelEn: "One sentence with a semicolon (; however,)" },
] as const;

export type TransitionPattern = typeof TRANSITION_PATTERNS[number]["value"];
export const TRANSITION_TENSES: Tense[] = ["presentSimple", "pastSimple", "futureSimple"];
export const TRANSITION_FORMS: SentenceForm[] = ["positive"];

type Connector = "however" | "nevertheless" | "nonetheless" | "on the other hand" | "therefore" | "as a result"
  | "consequently" | "in addition" | "moreover" | "furthermore" | "also" | "otherwise";

const MEANING: Record<Connector, { id: string; en: string }> = {
  however: { id: "pertentangan", en: "contrast" },
  nevertheless: { id: "pertentangan: hal di kalimat kedua tetap terjadi meskipun ada keadaan di kalimat pertama", en: "concession: the second sentence still happens despite the first" },
  nonetheless: { id: "pertentangan: tetap terjadi meskipun demikian", en: "concession: it still happens despite that" },
  "on the other hand": { id: "perbandingan dua sisi yang berbeda", en: "a comparison of two different sides" },
  therefore: { id: "akibat atau kesimpulan", en: "result or conclusion" },
  "as a result": { id: "akibat dari kalimat pertama", en: "a result of the first sentence" },
  consequently: { id: "akibat (lebih formal)", en: "result (more formal)" },
  "in addition": { id: "tambahan informasi yang searah", en: "extra information in the same direction" },
  moreover: { id: "tambahan alasan yang lebih kuat", en: "an extra, stronger point" },
  furthermore: { id: "tambahan informasi (formal)", en: "extra information (formal)" },
  also: { id: "tambahan informasi (santai)", en: "extra information (informal)" },
  otherwise: { id: "“kalau tidak”: akibat jika saran di kalimat pertama tidak dilakukan", en: "“if not”: what happens if the first sentence is not followed" },
};

const PATTERN_TRAP: Record<TransitionPattern, { id: string; en: string }> = {
  contrast: {
    id: "Jangan gabungkan dengan but (✗ But however). However memulai kalimat baru; but menghubungkan dua klausa dalam satu kalimat.",
    en: "Do not combine it with but (✗ But however). However starts a new sentence; but joins two clauses in one sentence.",
  },
  result: {
    id: "Therefore/as a result bukan kata hubung seperti so: jangan hanya memakai koma di antara dua kalimat (✗ …late, therefore we…).",
    en: "Therefore/as a result are not conjunctions like so: do not join two sentences with only a comma (✗ …late, therefore we…).",
  },
  addition: {
    id: "In addition/moreover menambah informasi yang searah, bukan pertentangan.",
    en: "In addition/moreover add a point in the same direction, not a contrast.",
  },
  alternative: {
    id: "Kalimat kedua menyatakan akibat jika kalimat pertama tidak dilakukan; jangan tambahkan if (✗ Otherwise if).",
    en: "The second sentence says what happens if the first is not done; do not add if (✗ Otherwise if).",
  },
  semicolon: {
    id: "Dalam satu kalimat, tulis titik koma sebelum penghubung dan koma sesudahnya: …; however, …. Koma saja tidak cukup (comma splice).",
    en: "Inside one sentence, put a semicolon before the connector and a comma after it: …; however, …. A comma alone is not enough (comma splice).",
  },
};

interface Clause {
  subject: string;
  plural?: boolean;
  /** Base-form cue shown to the learner. */
  verb: string;
  /** Conjugated verb phrase used in the answer. */
  predicate: string;
  rest?: string;
}

interface TransitionItem {
  pattern: TransitionPattern;
  tense: Tense;
  connector: Connector;
  /** Other connectors that keep the same meaning in this context. */
  synonyms?: Connector[];
  choices: string;
  /** First sentence; for the semicolon pattern it is built by the learner too. */
  context?: string;
  first?: Clause;
  second: Clause;
}

const c = (subject: string, verb: string, predicate: string, rest?: string, plural = false): Clause =>
  ({ subject, verb, predicate, rest, plural });

const ITEMS: readonly TransitionItem[] = [
  // Contrast
  { pattern: "contrast", tense: "presentSimple", connector: "however", choices: "however / therefore",
    context: "The hotel is very small.", second: c("the rooms", "be", "are", "clean and comfortable", true) },
  { pattern: "contrast", tense: "presentSimple", connector: "however", synonyms: ["on the other hand"], choices: "however / therefore",
    context: "My brother loves football.", second: c("I", "prefer", "prefer", "tennis") },
  { pattern: "contrast", tense: "pastSimple", connector: "however", synonyms: ["nevertheless", "nonetheless"], choices: "however / therefore",
    context: "It rained all morning.", second: c("we", "go", "went", "to the beach in the afternoon", true) },
  { pattern: "contrast", tense: "pastSimple", connector: "however", synonyms: ["nevertheless", "nonetheless"], choices: "however / in addition",
    context: "The test was very difficult.", second: c("most students", "pass", "passed", "it", true) },
  { pattern: "contrast", tense: "futureSimple", connector: "however", synonyms: ["nevertheless"], choices: "however / therefore",
    context: "The flight leaves very early.", second: c("I", "be", "will be", "at the airport on time") },
  { pattern: "contrast", tense: "futureSimple", connector: "however", choices: "however / moreover",
    context: "The main road is closed today.", second: c("the bus", "take", "will take", "a different route") },

  // Result
  { pattern: "result", tense: "presentSimple", connector: "therefore", synonyms: ["as a result", "consequently"], choices: "therefore / however",
    context: "Rina lives near her office.", second: c("she", "walk", "walks", "to work every day") },
  { pattern: "result", tense: "presentSimple", connector: "therefore", synonyms: ["as a result"], choices: "therefore / however",
    context: "This phone has a large battery.", second: c("it", "last", "lasts", "for two days") },
  { pattern: "result", tense: "pastSimple", connector: "as a result", synonyms: ["therefore", "consequently"], choices: "as a result / in addition",
    context: "The train was forty minutes late.", second: c("we", "miss", "missed", "the meeting", true) },
  { pattern: "result", tense: "pastSimple", connector: "therefore", synonyms: ["as a result", "consequently"], choices: "therefore / moreover",
    context: "Dimas did not study for the exam.", second: c("he", "fail", "failed", "it") },
  { pattern: "result", tense: "futureSimple", connector: "therefore", choices: "therefore / however",
    context: "The shop closes early on Sunday.", second: c("we", "go", "will go", "there on Saturday", true) },
  { pattern: "result", tense: "futureSimple", connector: "as a result", synonyms: ["therefore", "consequently"], choices: "as a result / moreover",
    context: "Our teacher is sick today.", second: c("the lesson", "be", "will be", "online") },

  // Addition
  { pattern: "addition", tense: "presentSimple", connector: "in addition", synonyms: ["moreover", "furthermore", "also"], choices: "in addition / however",
    context: "This apartment is close to the station.", second: c("it", "have", "has", "a large kitchen") },
  { pattern: "addition", tense: "presentSimple", connector: "moreover", synonyms: ["in addition", "furthermore", "also"], choices: "moreover / however",
    context: "Cycling is good for your health.", second: c("it", "save", "saves", "money") },
  { pattern: "addition", tense: "pastSimple", connector: "in addition", synonyms: ["moreover", "furthermore", "also"], choices: "in addition / therefore",
    context: "The restaurant served delicious food.", second: c("the waiters", "be", "were", "very friendly", true) },
  { pattern: "addition", tense: "pastSimple", connector: "in addition", synonyms: ["moreover", "furthermore", "also"], choices: "in addition / however",
    context: "Maya finished her report on Monday.", second: c("she", "prepare", "prepared", "the slides for the meeting") },
  { pattern: "addition", tense: "futureSimple", connector: "in addition", synonyms: ["moreover", "furthermore", "also"], choices: "in addition / otherwise",
    context: "The new library will open in May.", second: c("it", "offer", "will offer", "free English classes") },
  { pattern: "addition", tense: "futureSimple", connector: "moreover", synonyms: ["in addition", "furthermore", "also"], choices: "moreover / however",
    context: "This course will improve your speaking.", second: c("it", "help", "will help", "you write better emails") },

  // Alternative
  { pattern: "alternative", tense: "futureSimple", connector: "otherwise", choices: "otherwise / therefore",
    context: "Take an umbrella.", second: c("you", "get", "will get", "wet") },
  { pattern: "alternative", tense: "futureSimple", connector: "otherwise", choices: "otherwise / in addition",
    context: "We need to leave now.", second: c("we", "miss", "will miss", "the train", true) },
  { pattern: "alternative", tense: "futureSimple", connector: "otherwise", choices: "otherwise / however",
    context: "Please save your work often.", second: c("you", "lose", "will lose", "your changes") },
  { pattern: "alternative", tense: "futureSimple", connector: "otherwise", choices: "otherwise / therefore",
    context: "Book the tickets today.", second: c("they", "sell", "will sell", "out", true) },
  { pattern: "alternative", tense: "presentSimple", connector: "otherwise", choices: "otherwise / moreover",
    context: "I always set two alarms.", second: c("I", "not + wake up", "do not wake up", "on time") },
  { pattern: "alternative", tense: "presentSimple", connector: "otherwise", choices: "otherwise / therefore",
    context: "She writes everything in her planner.", second: c("she", "forget", "forgets", "her appointments") },

  // One sentence with a semicolon
  { pattern: "semicolon", tense: "presentSimple", connector: "however", synonyms: ["nevertheless"], choices: "however / therefore",
    first: c("the car", "be", "is", "old"), second: c("it", "run", "runs", "well") },
  { pattern: "semicolon", tense: "presentSimple", connector: "therefore", synonyms: ["as a result", "consequently"], choices: "therefore / however",
    first: c("Andi", "train", "trains", "every day"), second: c("he", "run", "runs", "very fast") },
  { pattern: "semicolon", tense: "pastSimple", connector: "as a result", synonyms: ["therefore", "consequently"], choices: "as a result / however",
    first: c("the meeting", "run", "ran", "late"), second: c("I", "miss", "missed", "my bus") },
  { pattern: "semicolon", tense: "pastSimple", connector: "nevertheless", synonyms: ["however", "nonetheless"], choices: "nevertheless / therefore",
    first: c("we", "be", "were", "very tired", true), second: c("we", "finish", "finished", "the project", true) },
  { pattern: "semicolon", tense: "futureSimple", connector: "therefore", synonyms: ["consequently"], choices: "therefore / however",
    first: c("the museum", "be", "will be", "closed on Monday"), second: c("we", "visit", "will visit", "it on Tuesday", true) },
  { pattern: "semicolon", tense: "futureSimple", connector: "however", choices: "however / therefore",
    first: c("the hotel", "be", "will be", "expensive"), second: c("it", "be", "will be", "close to the beach") },
];

const cap = (text: string) => text[0].toUpperCase() + text.slice(1);
const body = (clause: Clause) => [clause.subject, clause.predicate, clause.rest].filter(Boolean).join(" ");
// Mid-sentence position is natural for however/therefore: "We, however, went out."
const MID_POSITION: readonly Connector[] = ["however", "therefore"];

function subjectOf(clause: Clause): Subject {
  const text = clause.subject;
  const person = text === "I" || text === "we" ? 1 : text === "you" ? 2 : 3;
  return { text, person, number: clause.plural || text === "you" ? "plural" : "singular", entity: "person" };
}

function answers(item: TransitionItem): { answer: string; alternatives: string[] } {
  const connectors = [item.connector, ...(item.synonyms ?? [])];
  const second = body(item.second);
  if (item.first) {
    const first = cap(body(item.first));
    const [answer, ...alternatives] = connectors.map(word => `${first}; ${word}, ${second}.`);
    return { answer, alternatives };
  }
  const [answer, ...alternatives] = connectors.map(word => `${cap(word)}, ${second}.`);
  for (const word of connectors.filter(word => MID_POSITION.includes(word))) {
    alternatives.push(`${cap(item.second.subject)}, ${word}, ${[item.second.predicate, item.second.rest].filter(Boolean).join(" ")}.`);
  }
  return { answer, alternatives };
}

const clauseParts = (clause: Clause) => [
  { text: clause.subject, role: "subject" as const },
  { text: clause.verb, role: "cue" as const },
  ...(clause.rest ? [{ text: clause.rest, role: "object" as const }] : []),
];

export function transitionTensesForPattern(pattern?: string): Tense[] {
  const matching = pattern ? ITEMS.filter(item => item.pattern === pattern) : ITEMS;
  return TRANSITION_TENSES.filter(tense => matching.some(item => item.tense === tense));
}

export function transitionPatternLabel(pattern: string | undefined, locale: "id" | "en" = "id"): string {
  const found = TRANSITION_PATTERNS.find(item => item.value === pattern);
  if (!found) return locale === "en" ? "All patterns" : "Semua pola";
  return locale === "en" ? found.labelEn : found.label;
}

/** Curated items, exposed for tests and the naturalness audit. */
export function transitionItems(): readonly TransitionItem[] {
  return ITEMS;
}

export function buildTransitionQuestion(tense: Tense, pattern: TransitionPattern, previousAnswer?: string): Question {
  const candidates = ITEMS.filter(item => item.pattern === pattern && item.tense === tense);
  if (!candidates.length) throw new RangeError("Unsupported transition combination");
  const remaining = candidates.filter(item => answers(item).answer !== previousAnswer);
  const pool = remaining.length ? remaining : candidates;
  const item = pool[Math.floor(Math.random() * pool.length)];
  const { answer, alternatives } = answers(item);
  const connector = cap(item.connector);
  const meaning = MEANING[item.connector];
  const trap = PATTERN_TRAP[pattern];
  const tenseLabel = TENSE_LABELS[tense];
  const joined = pattern === "semicolon";
  // The pattern name would reveal the connector, so the cue row shows only the tense.
  const detail = tenseLabel;
  const detailEn = tenseLabel;

  const rows = joined
    ? [
        { label: "Kalimat 1", detail, cues: { subject: item.first!.subject, verb: item.first!.verb, parts: clauseParts(item.first!) } },
        { label: "Kalimat 2", detail, cues: { subject: item.second.subject, verb: item.second.verb,
          parts: [{ text: item.choices, role: "cue" as const }, ...clauseParts(item.second)] } },
      ]
    : [{ label: "Kalimat kedua", detail, cues: { subject: item.second.subject, verb: item.second.verb,
        parts: [{ text: item.choices, role: "cue" as const }, ...clauseParts(item.second)] } }];

  const analysis = joined
    ? [
        { text: cap(body(item.first!)), role: "Kalimat 1" },
        { text: `; ${item.connector},`, role: `Penghubung: ${meaning.id}` },
        { text: body(item.second), role: "Kalimat 2" },
      ]
    : [
        { text: `${connector},`, role: `Penghubung: ${meaning.id}` },
        { text: item.second.subject, role: "Subjek" },
        { text: item.second.predicate, role: "Verb" },
        ...(item.second.rest ? [{ text: item.second.rest, role: "Pelengkap" }] : []),
      ];

  return {
    tense,
    // Matches the focus filter, which offers only the verbal mode (as in ellipsis).
    mode: "verbal",
    form: "positive",
    subject: subjectOf(item.second),
    answer,
    focused: {
      label: "Linking Words & Transitions",
      pattern,
      context: item.context,
      instruction: joined
        ? `Gabungkan kedua kalimat menjadi satu kalimat. Pilih penghubung yang sesuai makna (${item.choices}), lalu tulis: kalimat 1 ; penghubung , kalimat 2. Kedua kalimat memakai ${tenseLabel}.`
        : `Pilih penghubung yang sesuai makna (${item.choices}), lalu susun kalimat kedua dalam ${tenseLabel}. Letakkan penghubung di awal kalimat dan beri koma setelahnya.`,
      rows,
      explanation: `${connector} menyatakan ${meaning.id}. ${trap.id} Kalimat kedua memakai ${tenseLabel}.`,
      alternatives,
      analysis: { parts: analysis },
      en: {
        label: "Linking Words & Transitions",
        instruction: joined
          ? `Join both sentences into one. Choose the connector that fits the meaning (${item.choices}), then write: sentence 1 ; connector , sentence 2. Both sentences use ${tenseLabel}.`
          : `Choose the connector that fits the meaning (${item.choices}), then build the second sentence in ${tenseLabel}. Put the connector at the start of the sentence, followed by a comma.`,
        rows: joined
          ? [{ label: "Sentence 1", detail: detailEn }, { label: "Sentence 2", detail: detailEn }]
          : [{ label: "Second sentence", detail: detailEn }],
        explanation: `${connector} shows ${meaning.en}. ${trap.en} The second sentence uses ${tenseLabel}.`,
      },
    },
  };
}
