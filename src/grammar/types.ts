// ---------- Core domain types for the grammar engine ----------

/** The 12 English tenses covered by the app. */
export type Tense =
  | "presentSimple"
  | "presentContinuous"
  | "presentPerfect"
  | "presentPerfectContinuous"
  | "pastSimple"
  | "pastContinuous"
  | "pastPerfect"
  | "pastPerfectContinuous"
  | "futureSimple"
  | "futureContinuous"
  | "futurePerfect"
  | "futurePerfectContinuous";

/** Sentence construction the learner must produce. */
export type SentenceForm =
  | "positive"
  | "negative"
  | "yesNoQuestion"
  | "whQuestion";

/** Verbal (action verb) vs nominal (to be + complement) vs passive voice. */
export type Mode = "verbal" | "nominal" | "passive";

/** What kind of real-world thing a subject is, used to avoid nonsense pairings. */
export type Entity = "person" | "animal" | "thing";

/** Semantic role/age tag for natural pairings (persons only). */
export type SubjectRole = "child" | "student" | "profession" | "indefinite";

/** Grammatical person + number drives subject-verb agreement. */
export interface Subject {
  /** Display text. Preserves capitalization for proper names and "I". */
  text: string;
  /** 1 = I/we, 2 = you, 3 = he/she/it/they/nouns. */
  person: 1 | 2 | 3;
  number: "singular" | "plural";
  entity: Entity;
  /** Semantic role/age tag to prevent awkward pairings (e.g. "the pilot is a doctor"). */
  role?: SubjectRole;
  /** Head noun in a subject with a modifying phrase, used in explanations. */
  head?: string;
  /**
   * Object pronoun for the passive "by ..." phrase (pronoun subjects only).
   * e.g. He -> "him". Noun subjects reuse their own text.
   */
  objectForm?: string;
}

export interface Verb {
  /** Base form (V1), e.g. "work", "go". */
  base: string;
  /** Simple past (V2), e.g. "worked", "went". */
  past: string;
  /** Past participle (V3), e.g. "worked", "gone". */
  participle: string;
  /** -ing form, e.g. "working", "going". */
  ing: string;
  /** 3rd person singular present, e.g. "works", "goes". */
  thirdSingular: string;
  /** Can take a direct object -> eligible for passive voice. */
  transitive: boolean;
  /** Stative verbs reject -ing (continuous) forms. */
  stative: boolean;
  /** Direct object phrase (empty for intransitive verbs). */
  object: string;
  /**
   * Agreement data for the object when it becomes a passive subject.
   * Only meaningful for transitive verbs.
   */
  objectNumber: "singular" | "plural";
  /**
   * Some transitive verbs sound odd in the passive with these objects
   * (e.g. "take the bus" -> "the bus is taken"). Excluded from passive.
   */
  oddPassive: boolean;
  /** Punctual/achievement verbs (find, win, open, sign) sound odd with Perfect Continuous durations. */
  punctual?: boolean;
  /** Achievement verbs (like "find the keys") that also sound awkward in Simple Continuous. */
  noContinuous?: boolean;
  /** Long-term activities/careers compatible with multi-year durations ("for ten years by 2028"). */
  longTerm?: boolean;
  /** Adult/workplace activities that sound odd with child subjects (e.g. "sign the contract"). */
  adultOnly?: boolean;
  /** Possession/state verbs kept in general Simple/Perfect practice without action time signals or Where/When WH. */
  stateLike?: boolean;
  /**
   * The object is a fixed chunk with the verb (keep a diary, take the bus, speak English),
   * so "What" cannot replace it ("What does James keep?" asks about nothing).
   */
  noWhatObject?: boolean;
  /** Broad ongoing habits/initiatives (save money, keep a diary) that clash with narrow clock moments or single-day durations. */
  broadActivity?: boolean;
  /**
   * Curated alternative objects that keep every other flag of the verb true
   * (cook dinner / rice / pasta). Only the tense drill rotates through them;
   * `object` stays the default everywhere else.
   */
  altObjects?: ReadonlyArray<VerbObject>;
}

export interface VerbObject {
  text: string;
  number: "singular" | "plural";
}

export type ComplementKind = "noun" | "adjective" | "adverb";

export interface Complement {
  /** Singular display text, e.g. "a doctor", "happy", "at home". */
  text: string;
  kind: ComplementKind;
  /**
   * Plural form for plural subjects (nouns only), e.g. "doctors".
   * Non-noun complements leave this undefined.
   */
  plural?: string;
  /**
   * Adjectives only: behavioral adjectives (rude, careful) work with the
   * continuous "being" form; state adjectives (happy, tired) do not.
   */
  behavioral?: boolean;
}

export type WhWord = "What" | "Where" | "When" | "Why" | "How" | "How long" | "Who";

export interface ClauseCues {
  /** Ordered meaningful phrases for constructions with embedded activities. */
  parts?: { text: string; role: "subject" | "cue" | "object" | "time" | "wh" }[];
  comparison?: string;
  secondaryVerb?: string;
  modal?: string;
  wh?: string;
  subject?: string;
  verb: string;
  complement?: string;
  recipient?: string;
  objectComplement?: string;
  manner?: string;
  place?: string;
  time?: string;
}

export interface FocusedLocaleOverlay {
  label?: string;
  context?: string;
  instruction?: string;
  rows?: { label: string; detail?: string }[];
  explanation?: string;
}

/** A single generated quiz question. */
export interface Question {
  focused?: {
    label: string;
    pattern?: string;
    family?: string;
    variant?: string;
    context?: string;
    instruction: string;
    rows: { label: string; detail: string; cues: ClauseCues }[];
    explanation: string;
    alternatives: string[];
    analysis?: { parts: { text: string; role: string; alternatives?: string[] }[] };
    en?: FocusedLocaleOverlay;
  };
  reasonClause?: {
    cues: ClauseCues & { subject: string };
    clause: string;
    frontedAnswer: string;
  };
  relativeClause?: {
    pronoun: "who" | "which";
    tense: "presentSimple" | "pastSimple";
    antecedent: string;
    clause: string;
    alternatives: string[];
    meaning: string;
    cues: ClauseCues;
    mainSentence: string;
  };
  tense: Tense;
  mode: Mode;
  form: SentenceForm;
  subject: Subject;
  verb?: Verb;
  complement?: Complement;
  whWord?: WhWord;
  /** Optional time expression shown with the sentence, e.g. "yesterday". */
  timeSignal?: string;
  /** The correct, fully conjugated sentence (the answer). */
  answer: string;
  /**
   * For passive questions: the equivalent active sentence shown as the prompt
   * so the learner practices the active -> passive transformation.
   */
  activePrompt?: string;
  /**
   * Passive only: the answer leaves out the "by ..." agent. Used for pronoun
   * agents (by me/him/them adds nothing) and for WH questions, where native
   * speakers ask about the action, not the doer.
   */
  agentOmitted?: boolean;
  /** Other complete sentences also accepted as correct (e.g. passive with/without the agent). */
  answerVariants?: string[];
  /** True for grammatically valid but rarely-used forms (hidden from "All"). */
  rare?: boolean;
  /**
   * Verbal WH only: a subject question ("Who cooks dinner?"). "Who" replaces the
   * subject, so there is no do/does/did and no inversion; the verb is 3rd singular.
   */
  subjectQuestion?: boolean;
  /** Source topic focus when generated inside Mixed Build Sentences. */
  mixedFocus?: string;
  combinedPatterns?: [string, string];
}
