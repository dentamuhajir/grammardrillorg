import { conjugateNominal, conjugateVerbal, nominalClusters, verbalClusters } from "./engine";
import { FORM_LABELS, TENSE_LABELS } from "./labels";
import type { Question, SentenceForm, Subject, Tense, Verb } from "./types";

/**
 * Words that take a fixed preposition (depend on, interested in, reason for).
 * The cue hides the preposition ("interested ___"), so recalling it is the
 * graded skill; contrast items offer two prepositions and meaning decides.
 */
export const DEPENDENT_PREPOSITION_PATTERNS = [
  { value: "verbPrep", label: "Verb + preposisi (depend on)", labelEn: "Verb + preposition (depend on)" },
  { value: "adjectivePrep", label: "Adjective + preposisi (interested in)", labelEn: "Adjective + preposition (interested in)" },
  { value: "nounPrep", label: "Noun + preposisi (reason for)", labelEn: "Noun + preposition (reason for)" },
  { value: "prepGerund", label: "Preposisi + V-ing (good at cooking)", labelEn: "Preposition + V-ing (good at cooking)" },
  { value: "verbObjectPrep", label: "Verb + objek + preposisi (thank … for)", labelEn: "Verb + object + preposition (thank … for)" },
  { value: "contrast", label: "Pasangan yang sering tertukar (good at / good for)", labelEn: "Commonly confused pairs (good at / good for)" },
] as const;

export type DependentPrepositionPattern = typeof DEPENDENT_PREPOSITION_PATTERNS[number]["value"];
export const DEPENDENT_PREPOSITION_TENSES: Tense[] = ["presentSimple", "pastSimple", "futureSimple"];
export const DEPENDENT_PREPOSITION_FORMS: SentenceForm[] = ["positive", "negative", "yesNoQuestion"];

type VerbForms = readonly [base: string, thirdSingular: string, past: string, participle: string, ing: string];

interface Entry {
  pattern: DependentPrepositionPattern;
  subject: string;
  plural?: boolean;
  thing?: boolean;
  /** Verbal entries; nominal entries use be + adjective instead. */
  verb?: VerbForms;
  adjective?: string;
  /** Direct object between the verb and the preposition (find a solution to, thank Maya for). */
  object?: string;
  /** The word the preposition depends on, shown in explanations. */
  word: string;
  preposition: string;
  /** Other prepositions that are also correct here (angry with / at). */
  alsoAccepted?: string[];
  /** Phrase after the preposition, in its final form. */
  complement: string;
  /** For gerund entries: the base-form cue the learner must turn into V-ing. */
  gerundCue?: string;
  /** For contrast entries: the two prepositions offered in the cue. */
  choices?: string;
  note?: { id: string; en: string };
  tenses?: Tense[];
  forms?: SentenceForm[];
}

const v = (...forms: VerbForms) => forms;
const all = DEPENDENT_PREPOSITION_TENSES;
const positiveOnly: SentenceForm[] = ["positive"];

const ENTRIES: readonly Entry[] = [
  // Verb + preposition
  { pattern: "verbPrep", subject: "our plans", plural: true, thing: true, verb: v("depend", "depends", "depended", "depended", "depending"), word: "depend", preposition: "on", alsoAccepted: ["upon"], complement: "the weather" },
  { pattern: "verbPrep", subject: "the students", plural: true, verb: v("listen", "listens", "listened", "listened", "listening"), word: "listen", preposition: "to", complement: "the teacher" },
  { pattern: "verbPrep", subject: "we", plural: true, verb: v("wait", "waits", "waited", "waited", "waiting"), word: "wait", preposition: "for", complement: "the bus" },
  { pattern: "verbPrep", subject: "this bag", thing: true, verb: v("belong", "belongs", "belonged", "belonged", "belonging"), word: "belong", preposition: "to", complement: "my sister", tenses: ["presentSimple", "pastSimple"] },
  { pattern: "verbPrep", subject: "the team", verb: v("believe", "believes", "believed", "believed", "believing"), word: "believe", preposition: "in", complement: "the new plan" },
  { pattern: "verbPrep", subject: "Dimas", verb: v("agree", "agrees", "agreed", "agreed", "agreeing"), word: "agree", preposition: "with", complement: "his manager" },
  { pattern: "verbPrep", subject: "the driver", verb: v("apologize", "apologizes", "apologized", "apologized", "apologizing"), word: "apologize", preposition: "for", complement: "the delay" },

  // Adjective + preposition
  { pattern: "adjectivePrep", subject: "Maya", adjective: "interested", word: "interested", preposition: "in", complement: "science" },
  { pattern: "adjectivePrep", subject: "my little brother", adjective: "afraid", word: "afraid", preposition: "of", complement: "the dark" },
  { pattern: "adjectivePrep", subject: "Rina", adjective: "good", word: "good", preposition: "at", complement: "chess", tenses: ["presentSimple", "pastSimple"] },
  { pattern: "adjectivePrep", subject: "the coach", adjective: "proud", word: "proud", preposition: "of", complement: "the team" },
  { pattern: "adjectivePrep", subject: "Andi", adjective: "responsible", word: "responsible", preposition: "for", complement: "the budget" },
  { pattern: "adjectivePrep", subject: "the students", plural: true, adjective: "worried", word: "worried", preposition: "about", complement: "the exam" },
  { pattern: "adjectivePrep", subject: "this city", thing: true, adjective: "famous", word: "famous", preposition: "for", complement: "its food", tenses: ["presentSimple", "pastSimple"] },

  // Noun + preposition
  { pattern: "nounPrep", subject: "the engineers", plural: true, verb: v("find", "finds", "found", "found", "finding"), object: "a solution", word: "solution", preposition: "to", complement: "the problem" },
  { pattern: "nounPrep", subject: "the manager", verb: v("explain", "explains", "explained", "explained", "explaining"), object: "the reason", word: "reason", preposition: "for", complement: "the delay" },
  { pattern: "nounPrep", subject: "the company", thing: true, verb: v("report", "reports", "reported", "reported", "reporting"), object: "an increase", word: "increase", preposition: "in", complement: "sales" },
  { pattern: "nounPrep", subject: "Dimas", verb: v("have", "has", "had", "had", "having"), object: "a problem", word: "problem", preposition: "with", complement: "his laptop", tenses: ["presentSimple", "pastSimple"] },
  { pattern: "nounPrep", subject: "the children", plural: true, verb: v("show", "shows", "showed", "shown", "showing"), object: "an interest", word: "interest", preposition: "in", complement: "music" },
  { pattern: "nounPrep", subject: "the team", verb: v("discuss", "discusses", "discussed", "discussed", "discussing"), object: "the need", word: "need", preposition: "for", complement: "more time" },
  { pattern: "nounPrep", subject: "stress", thing: true, verb: v("have", "has", "had", "had", "having"), object: "an effect", word: "effect", preposition: "on", complement: "your sleep", tenses: ["presentSimple"], forms: ["positive", "yesNoQuestion"] },

  // Preposition + V-ing
  { pattern: "prepGerund", subject: "Maya", adjective: "interested", word: "interested", preposition: "in", complement: "learning Japanese", gerundCue: "learn Japanese", tenses: ["presentSimple", "pastSimple"] },
  { pattern: "prepGerund", subject: "my father", adjective: "good", word: "good", preposition: "at", complement: "cooking", gerundCue: "cook", tenses: ["presentSimple", "pastSimple"] },
  { pattern: "prepGerund", subject: "the passengers", plural: true, adjective: "tired", word: "tired", preposition: "of", complement: "waiting", gerundCue: "wait", tenses: ["presentSimple", "pastSimple"] },
  { pattern: "prepGerund", subject: "I", verb: v("look", "looks", "looked", "looked", "looking"), object: "forward", word: "look forward", preposition: "to", complement: "meeting you", gerundCue: "meet you", tenses: ["presentSimple"], forms: positiveOnly,
    note: { id: "To di sini adalah preposisi, bukan to-infinitive, jadi diikuti V-ing (✗ look forward to meet).", en: "Here to is a preposition, not a to-infinitive, so it takes V-ing (✗ look forward to meet)." } },
  { pattern: "prepGerund", subject: "Dimas", verb: v("apologize", "apologizes", "apologized", "apologized", "apologizing"), word: "apologize", preposition: "for", complement: "being late", gerundCue: "be late" },
  { pattern: "prepGerund", subject: "my friend", verb: v("insist", "insists", "insisted", "insisted", "insisting"), word: "insist", preposition: "on", complement: "paying for dinner", gerundCue: "pay for dinner", tenses: ["pastSimple"] },
  { pattern: "prepGerund", subject: "they", plural: true, verb: v("succeed", "succeeds", "succeeded", "succeeded", "succeeding"), word: "succeed", preposition: "in", complement: "finding a flat", gerundCue: "find a flat", tenses: ["pastSimple", "futureSimple"] },

  // Verb + object + preposition
  { pattern: "verbObjectPrep", subject: "Maya", verb: v("thank", "thanks", "thanked", "thanked", "thanking"), object: "her neighbor", word: "thank", preposition: "for", complement: "the cake", tenses: ["pastSimple", "futureSimple"] },
  { pattern: "verbObjectPrep", subject: "this song", thing: true, verb: v("remind", "reminds", "reminded", "reminded", "reminding"), object: "me", word: "remind", preposition: "of", complement: "my childhood", tenses: ["presentSimple"] },
  { pattern: "verbObjectPrep", subject: "sunscreen", thing: true, verb: v("protect", "protects", "protected", "protected", "protecting"), object: "your skin", word: "protect", preposition: "from", complement: "the sun", tenses: ["presentSimple"], forms: ["positive", "yesNoQuestion"] },
  { pattern: "verbObjectPrep", subject: "my brother", verb: v("spend", "spends", "spent", "spent", "spending"), object: "a lot of money", word: "spend", preposition: "on", complement: "games" },
  { pattern: "verbObjectPrep", subject: "you", verb: v("borrow", "borrows", "borrowed", "borrowed", "borrowing"), object: "a book", word: "borrow", preposition: "from", complement: "the library" },
  { pattern: "verbObjectPrep", subject: "the manager", verb: v("congratulate", "congratulates", "congratulated", "congratulated", "congratulating"), object: "the team", word: "congratulate", preposition: "on", complement: "their success", tenses: ["pastSimple", "futureSimple"] },
  { pattern: "verbObjectPrep", subject: "the teacher", verb: v("explain", "explains", "explained", "explained", "explaining"), object: "the rule", word: "explain", preposition: "to", complement: "the students" },

  // Commonly confused pairs
  { pattern: "contrast", subject: "fruit", thing: true, adjective: "good", word: "good", preposition: "for", complement: "your health", choices: "at / for", tenses: ["presentSimple"], forms: ["positive", "yesNoQuestion"],
    note: { id: "Good for berarti bermanfaat bagi sesuatu; good at berarti pandai melakukan sesuatu.", en: "Good for means beneficial to something; good at means skilled at something." } },
  { pattern: "contrast", subject: "Maya", adjective: "good", word: "good", preposition: "at", complement: "languages", choices: "at / for", tenses: ["presentSimple", "pastSimple"],
    note: { id: "Good at menyatakan kemampuan seseorang; good for menyatakan manfaat.", en: "Good at describes a person's skill; good for describes a benefit." } },
  { pattern: "contrast", subject: "my mother", adjective: "angry", word: "angry", preposition: "with", alsoAccepted: ["at"], complement: "my brother", choices: "with / about", tenses: ["pastSimple"],
    note: { id: "Angry with (atau at) + orang; angry about + hal atau kejadian.", en: "Angry with (or at) + a person; angry about + a thing or event." } },
  { pattern: "contrast", subject: "the customers", plural: true, adjective: "angry", word: "angry", preposition: "about", complement: "the delay", choices: "with / about", tenses: ["presentSimple", "pastSimple"],
    note: { id: "Angry about + hal atau kejadian; angry with + orang.", en: "Angry about + a thing or event; angry with + a person." } },
  { pattern: "contrast", subject: "we", plural: true, verb: v("arrive", "arrives", "arrived", "arrived", "arriving"), word: "arrive", preposition: "in", complement: "Bali", choices: "in / at", tenses: ["pastSimple", "futureSimple"],
    note: { id: "Arrive in + kota, negara, atau wilayah luas; arrive at + gedung atau titik tertentu.", en: "Arrive in + a city, country, or large area; arrive at + a building or specific point." } },
  { pattern: "contrast", subject: "we", plural: true, verb: v("arrive", "arrives", "arrived", "arrived", "arriving"), word: "arrive", preposition: "at", complement: "the airport", choices: "in / at", tenses: ["pastSimple", "futureSimple"],
    note: { id: "Arrive at + gedung atau titik tertentu; arrive in + kota atau negara. Jangan pakai arrive to.", en: "Arrive at + a building or specific point; arrive in + a city or country. Do not use arrive to." } },
];

const PATTERN_RULE: Record<DependentPrepositionPattern, { id: (e: Entry) => string; en: (e: Entry) => string }> = {
  verbPrep: {
    id: e => `Verb ${e.word} berpasangan dengan ${e.preposition}: ${e.word} ${e.preposition} + objek. Preposisi diletakkan tepat sebelum objeknya.`,
    en: e => `The verb ${e.word} takes ${e.preposition}: ${e.word} ${e.preposition} + object. The preposition goes right before its object.`,
  },
  adjectivePrep: {
    id: e => `Adjective ${e.word} berpasangan dengan ${e.preposition}: be ${e.word} ${e.preposition} + kata benda.`,
    en: e => `The adjective ${e.word} takes ${e.preposition}: be ${e.word} ${e.preposition} + noun.`,
  },
  nounPrep: {
    id: e => `Kata benda ${e.word} berpasangan dengan ${e.preposition}: ${e.object} ${e.preposition} + kata benda.`,
    en: e => `The noun ${e.word} takes ${e.preposition}: ${e.object} ${e.preposition} + noun.`,
  },
  prepGerund: {
    id: e => `${cap(e.word)} berpasangan dengan ${e.preposition}, dan kata kerja setelah preposisi berbentuk V-ing: ${e.preposition} ${e.complement}.`,
    en: e => `${cap(e.word)} takes ${e.preposition}, and a verb after a preposition takes the -ing form: ${e.preposition} ${e.complement}.`,
  },
  verbObjectPrep: {
    id: e => `Pola ${e.word} + objek + ${e.preposition}: objek langsung (${e.object}) diletakkan di antara verb dan ${e.preposition}.`,
    en: e => `Pattern ${e.word} + object + ${e.preposition}: the direct object (${e.object}) sits between the verb and ${e.preposition}.`,
  },
  contrast: {
    id: e => `Pilih preposisi berdasarkan makna: ${e.word} ${e.preposition} ${e.complement}.`,
    en: e => `Choose the preposition by meaning: ${e.word} ${e.preposition} ${e.complement}.`,
  },
};

const cap = (text: string) => text[0].toUpperCase() + text.slice(1);

function tensesOf(entry: Entry): Tense[] {
  return entry.tenses ?? all;
}

function formsOf(entry: Entry): SentenceForm[] {
  return entry.forms ?? DEPENDENT_PREPOSITION_FORMS;
}

function subjectOf(entry: Entry): Subject {
  const text = entry.subject;
  const person = text === "I" || text === "we" ? 1 : text === "you" ? 2 : 3;
  return { text, person, number: entry.plural || text === "you" ? "plural" : "singular", entity: entry.thing ? "thing" : "person" };
}

function verbOf(entry: Entry): Verb {
  const [base, thirdSingular, past, participle, ing] = entry.verb!;
  return { base, thirdSingular, past, participle, ing, object: entry.object ?? "",
    transitive: Boolean(entry.object), stative: false, objectNumber: "singular", oddPassive: true };
}

function sentence(entry: Entry, tense: Tense, form: SentenceForm, preposition = entry.preposition): string {
  const subject = subjectOf(entry);
  const tail = `${preposition} ${entry.complement}`;
  return entry.verb
    ? conjugateVerbal(tense, subject, verbOf(entry), form, { tail })
    : conjugateNominal(tense, subject, { kind: "adjective", text: `${entry.adjective} ${tail}` }, form);
}

/** The word chip with the preposition hidden (or offered as a choice). */
function blankCue(entry: Entry): string {
  const gap = entry.choices ? `(${entry.choices})` : "___";
  if (entry.pattern === "verbObjectPrep") return `${gap} ${entry.complement}`;
  if (entry.adjective) return `${entry.adjective} ${gap}`;
  if (entry.pattern === "nounPrep") return `${entry.object} ${gap}`;
  return `${[entry.verb![0], entry.object].filter(Boolean).join(" ")} ${gap}`;
}

function cueParts(entry: Entry) {
  const parts: { text: string; role: "subject" | "cue" | "object" }[] = [{ text: entry.subject, role: "subject" }];
  if (entry.adjective) parts.push({ text: "be", role: "cue" });
  else if (entry.pattern === "nounPrep" || entry.pattern === "verbObjectPrep") parts.push({ text: entry.verb![0], role: "cue" });
  if (entry.pattern === "verbObjectPrep") parts.push({ text: entry.object!, role: "object" });
  parts.push({ text: blankCue(entry), role: "cue" });
  if (entry.pattern !== "verbObjectPrep") parts.push({ text: entry.gerundCue ?? entry.complement, role: entry.gerundCue ? "cue" : "object" });
  return parts;
}

export function dependentPrepositionTensesForPattern(pattern?: string): Tense[] {
  const matching = pattern ? ENTRIES.filter(e => e.pattern === pattern) : ENTRIES;
  return DEPENDENT_PREPOSITION_TENSES.filter(tense => matching.some(e => tensesOf(e).includes(tense)));
}

export function dependentPrepositionFormsForPattern(pattern?: string): SentenceForm[] {
  const matching = pattern ? ENTRIES.filter(e => e.pattern === pattern) : ENTRIES;
  return DEPENDENT_PREPOSITION_FORMS.filter(form => matching.some(e => formsOf(e).includes(form)));
}

export function supportsDependentPreposition(pattern: string | undefined, tense: Tense, form: SentenceForm): boolean {
  return ENTRIES.some(e => (!pattern || e.pattern === pattern) && tensesOf(e).includes(tense) && formsOf(e).includes(form));
}

export function dependentPrepositionPatternLabel(pattern: string | undefined, locale: "id" | "en" = "id"): string {
  const found = DEPENDENT_PREPOSITION_PATTERNS.find(item => item.value === pattern);
  if (!found) return locale === "en" ? "All patterns" : "Semua pola";
  return locale === "en" ? found.labelEn : found.label;
}

/** Curated entries, exposed for tests. */
export function dependentPrepositionEntries(): readonly Entry[] {
  return ENTRIES;
}

export function buildDependentPrepositionQuestion(tense: Tense, form: SentenceForm, pattern: DependentPrepositionPattern, previousAnswer?: string): Question {
  const candidates = ENTRIES.filter(e => e.pattern === pattern && tensesOf(e).includes(tense) && formsOf(e).includes(form));
  if (!candidates.length) throw new RangeError("Unsupported dependent-preposition combination");
  const remaining = candidates.filter(e => sentence(e, tense, form) !== previousAnswer);
  const pool = remaining.length ? remaining : candidates;
  const entry = pool[Math.floor(Math.random() * pool.length)];
  const subject = subjectOf(entry);
  const answer = sentence(entry, tense, form);
  const alternatives = (entry.alsoAccepted ?? []).map(preposition => sentence(entry, tense, form, preposition));
  const nominal = !entry.verb;
  const clusters = nominal ? nominalClusters(tense, subject, false) : verbalClusters(tense, subject, verbOf(entry));
  const verbChunk = form === "positive" ? clusters.positiveCluster
    : [clusters.aux, form === "negative" ? "not" : "", clusters.afterAux].filter(Boolean).join(" ");
  const rule = PATTERN_RULE[pattern];
  const detail = `${TENSE_LABELS[tense]} · ${FORM_LABELS[form]}`;
  const gerundNoteId = entry.gerundCue ? ` Ubah “${entry.gerundCue}” menjadi V-ing.` : "";
  const gerundNoteEn = entry.gerundCue ? ` Turn “${entry.gerundCue}” into the -ing form.` : "";

  return {
    tense,
    // Matches the focus filter, which offers only the verbal mode (as in timePrepositions).
    mode: "verbal",
    form,
    subject,
    ...(entry.verb ? { verb: verbOf(entry) } : { complement: { kind: "adjective" as const, text: entry.adjective! } }),
    answer,
    focused: {
      label: "Dependent Prepositions",
      pattern,
      instruction: entry.choices
        ? `Pilih preposisi yang sesuai makna (${entry.choices}), lalu susun kalimat sesuai tense dan bentuk pada label.`
        : `Lengkapi pasangan kata pada bagian ___ dengan preposisi yang tepat, lalu susun kalimat sesuai tense dan bentuk pada label.${gerundNoteId}`,
      rows: [{ label: "Bahan kalimat", detail, cues: { subject: entry.subject, verb: entry.verb?.[0] ?? "be", parts: cueParts(entry) } }],
      explanation: `${rule.id(entry)}${entry.note ? ` ${entry.note.id}` : ""}`,
      alternatives,
      analysis: { parts: [
        { text: entry.subject, role: "Subjek" },
        { text: verbChunk, role: nominal ? "Be" : "Verb" },
        ...(entry.object ? [{ text: entry.object, role: entry.pattern === "nounPrep" ? "Kata benda" : "Objek" }] : []),
        ...(entry.adjective ? [{ text: entry.adjective, role: "Adjective" }] : []),
        { text: entry.preposition, role: "Preposisi pasangan" },
        { text: entry.complement, role: entry.gerundCue ? "Gerund (V-ing)" : "Objek preposisi" },
      ] },
      en: {
        label: "Dependent Prepositions",
        instruction: entry.choices
          ? `Choose the preposition that fits the meaning (${entry.choices}), then build the sentence in the tense and form shown.`
          : `Complete the word pair at ___ with the right preposition, then build the sentence in the tense and form shown.${gerundNoteEn}`,
        rows: [{ label: "Sentence cues", detail }],
        explanation: `${rule.en(entry)}${entry.note ? ` ${entry.note.en}` : ""}`,
      },
    },
  };
}
