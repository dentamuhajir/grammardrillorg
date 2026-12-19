import { buildPassiveVoiceQuestion, PASSIVE_VOICE_PATTERNS, passiveVoiceFormsForPattern, passiveVoiceTensesForPattern, type PassiveVoicePattern } from "./passiveVoiceSentences";
import { AGREEMENT_FORMS, AGREEMENT_MODES, AGREEMENT_PATTERNS as AGREEMENT_SENTENCE_PATTERNS, AGREEMENT_TENSES, buildAgreementQuestion, type AgreementSentencePattern } from "./agreementSentences";
import { buildParticipleQuestion, PARTICIPLE_PATTERNS, participleTensesForPattern, type ParticiplePattern } from "./participleSentences";
import { buildEllipsisQuestion, ELLIPSIS_PATTERNS, ellipsisTensesForPattern, type EllipsisPattern } from "./ellipsisSentences";
import { buildTransitionQuestion, TRANSITION_PATTERNS, transitionTensesForPattern, type TransitionPattern } from "./transitionSentences";
import { buildDependentPrepositionQuestion, DEPENDENT_PREPOSITION_PATTERNS, supportsDependentPreposition, type DependentPrepositionPattern } from "./dependentPrepositionSentences";
import { buildCollocationQuestion, COLLOCATION_FORMS, COLLOCATION_PATTERNS, COLLOCATION_TENSES, type CollocationPattern } from "./collocationSentences";
import { combinedCount, type CombinedSelection, createCombinedPatternCycle } from "./combinedPatterns";
import { focusesForMixedLevel, type MixedTopicLevel } from "./topicCatalog";
import { buildInversionQuestion, INVERSION_PATTERNS, inversionTensesForPattern, type InversionPattern } from "./inversionSentences";
import { buildNounClauseQuestion, NOUN_CLAUSE_FORMS, NOUN_CLAUSE_PATTERNS, NOUN_CLAUSE_TENSES, type NounClausePattern } from "./nounClauseSentences";
import { buildPhrasalVerbQuestion, PHRASAL_VERB_FORMS, PHRASAL_VERB_PATTERNS, PHRASAL_VERB_TENSES, type PhrasalVerbPattern } from "./phrasalVerbSentences";
import { buildDeterminerQuestion, DETERMINER_FORMS, DETERMINER_MODES, DETERMINER_PATTERNS, DETERMINER_TENSES } from "./determinerSentences";
import { buildDirectQuestion, QUESTION_PATTERNS, QUESTION_TENSES, type QuestionPattern } from "./questionSentences";
import { buildPronounQuestion, PRONOUN_FORMS, PRONOUN_PATTERNS, PRONOUN_TENSES, type PronounPattern } from "./pronounSentences";
import { buildPluralQuestion, PLURAL_FORMS, PLURAL_TENSES } from "./pluralSentences";
import { buildArticleQuestion } from "./articleSentences";
import { BEHAVIORAL_ADJECTIVES, COMPLEMENTS } from "./data/complements";
import { buildRelativeQuestion } from "./relativeSentences";
import { buildGerundQuestion, gerundCombinations, type GerundFamily, type GerundPattern } from "./gerundSentences";
import { buildComparisonQuestion, COMPARISON_FORMS, COMPARISON_TENSES, supportsComparison } from "./comparisonSentences";
import { buildTimePrepositionQuestion, TIME_PREPOSITION_FORMS, supportsTimePreposition } from "./timePrepositionSentences";
import { buildStructureQuestion, structureItems, usesStructureBank, type StructureFocus } from "./structureSentences";
import { buildReasonQuestion } from "./reasonSentences";
import { buildModalQuestion, modalPatterns, type ModalSelection } from "./modalSentences";
import { buildFrequencyQuestion, frequencyModesForPattern, frequencyTensesForPattern, FREQUENCY_FORMS } from "./frequencySentences";
import { buildFocusedQuestion, supportsConditional, supportsQuantifier, QUANTIFIER_TENSES, type FocusPattern } from "./focusedSentences";
import { INDEFINITE_PERSONS, PERSON_SUBJECTS, SUBJECTS } from "./data/subjects";
import { TIME_SIGNALS, type TimeSignal } from "./data/timeSignals";
import { DURATIVE_VERBS, DYNAMIC_VERBS, MANNER_ADVERBS, PASSIVE_VERBS, STATIVE_VERBS, VERBS } from "./data/verbs";
import {
  conjugateNominal,
  conjugatePassive,
  conjugateSubjectQuestion,
  definiteObjectVerb,
  passiveOmitsAgent,
  conjugateVerbal,
  type TimeOpts,
} from "./engine";
import {
  PERFECT_TENSES,
  TENSE_ORDER,
  isContinuous,
  isPerfectContinuous,
  isRarePassive,
} from "./labels";
import type {
  Complement,
  Mode,
  Question,
  SentenceForm,
  Subject,
  Tense,
  Verb,
  WhWord,
} from "./types";

const FORMS: SentenceForm[] = [
  "positive",
  "negative",
  "yesNoQuestion",
  "whQuestion",
];

export interface QuizFilter {
  tense: Tense | "all";
  mode: Mode | "all";
  form: SentenceForm | "all";
  /** Include rarely-used forms and the stative-verb trap drill. */
  includeRare: boolean;
}

export const DEFAULT_FILTER: QuizFilter = {
  tense: "all",
  mode: "all",
  form: "all",
  includeRare: false,
};

export const MIXED_SENTENCE_FOCUSES = [
  "agreement", "participles", "ellipsis", "collocations",
  "passiveVoice", "inversion", "nounClauses", "phrasalVerbs", "determiners", "questions", "pronouns",
  "plurals", "articles", "timePrepositions", "comparisons", "gerundInfinitive", "relativeClause",
  "reasonClause", "quantifiers", "conditionals", "frequencyAdverbs", "modals", "sentenceStructure",
  "thereIt", "habits", "causatives", "reportedSpeech", "wishes", "transitions", "dependentPrepositions",
] as const;

export interface MultiQuizFilter extends ModalSelection {
  gerundFamily?: GerundFamily;
  focus?: "combined" | "mixed" | typeof MIXED_SENTENCE_FOCUSES[number];
  focusPattern?: FocusPattern;
  combined?: CombinedSelection;
  mixedLevel?: MixedTopicLevel;
  tenses: Tense[];
  modes: Mode[];
  forms: SentenceForm[];
  includeRare: boolean;
}

export const DEFAULT_MULTI_FILTER: MultiQuizFilter = {
  tenses: [...TENSE_ORDER],
  modes: ["verbal", "nominal", "passive"],
  forms: [...FORMS],
  includeRare: false,
};

export const BEGINNER_FILTER: MultiQuizFilter = {
  tenses: ["presentSimple"],
  modes: ["verbal", "nominal"],
  forms: ["positive", "negative", "yesNoQuestion", "whQuestion"],
  includeRare: false,
};

export const REASON_TENSES = ["presentSimple", "pastSimple"] as const;

interface QuizCombination { tense: Tense; mode: Mode; form: SentenceForm; modalPattern?: string; gerundPattern?: GerundPattern; gerundVariant?: string; pronounPattern?: PronounPattern; questionPattern?: QuestionPattern; phrasalVerbPattern?: PhrasalVerbPattern; nounClausePattern?: NounClausePattern; inversionPattern?: InversionPattern; passiveVoicePattern?: PassiveVoicePattern; agreementPattern?: AgreementSentencePattern; participlePattern?: ParticiplePattern; ellipsisPattern?: EllipsisPattern; transitionPattern?: TransitionPattern; dependentPrepositionPattern?: DependentPrepositionPattern; collocationPattern?: CollocationPattern }
export function quizCombinations(filter: MultiQuizFilter): QuizCombination[] {
  if (filter.focus === "combined" && !combinedCount(filter.combined)) return [];
  if (filter.focus === "mixed" || filter.focus === "combined") {
    return [{ tense: "presentSimple", mode: "verbal", form: "positive" }];
  }
  if (filter.focus === "agreement") {
    const patterns = AGREEMENT_SENTENCE_PATTERNS.filter(p => !filter.focusPattern || p.value === filter.focusPattern);
    return patterns.flatMap(pattern =>
      filter.tenses.filter(t => AGREEMENT_TENSES.includes(t)).flatMap(tense =>
        filter.modes.filter(m => AGREEMENT_MODES.includes(m)).flatMap(mode =>
          filter.forms.filter(f => AGREEMENT_FORMS.includes(f))
            .map(form => ({ tense, mode, form, agreementPattern: pattern.value })))));
  }
  if (filter.focus === "participles") {
    if (!filter.modes.includes("verbal") || !filter.forms.includes("positive")) return [];
    const patterns = PARTICIPLE_PATTERNS.filter(p => !filter.focusPattern || p.value === filter.focusPattern);
    return patterns.flatMap(pattern =>
      filter.tenses.filter(t => participleTensesForPattern(pattern.value).includes(t))
        .map(tense => ({ tense, mode: "verbal" as const, form: "positive" as const, participlePattern: pattern.value })));
  }
  if (filter.focus === "ellipsis") {
    if (!filter.modes.includes("verbal") || !filter.forms.includes("positive")) return [];
    const patterns = ELLIPSIS_PATTERNS.filter(p => !filter.focusPattern || p.value === filter.focusPattern);
    return patterns.flatMap(pattern =>
      filter.tenses.filter(t => ellipsisTensesForPattern(pattern.value).includes(t))
        .map(tense => ({ tense, mode: "verbal" as const, form: "positive" as const, ellipsisPattern: pattern.value })));
  }
  if (filter.focus === "dependentPrepositions") {
    if (!filter.modes.includes("verbal")) return [];
    const patterns = DEPENDENT_PREPOSITION_PATTERNS.filter(p => !filter.focusPattern || p.value === filter.focusPattern);
    return patterns.flatMap(pattern => filter.tenses.flatMap(tense => filter.forms
      .filter(form => supportsDependentPreposition(pattern.value, tense, form))
      .map(form => ({ tense, mode: "verbal" as const, form, dependentPrepositionPattern: pattern.value }))));
  }
  if (filter.focus === "transitions") {
    if (!filter.modes.includes("verbal") || !filter.forms.includes("positive")) return [];
    const patterns = TRANSITION_PATTERNS.filter(p => !filter.focusPattern || p.value === filter.focusPattern);
    return patterns.flatMap(pattern =>
      filter.tenses.filter(t => transitionTensesForPattern(pattern.value).includes(t))
        .map(tense => ({ tense, mode: "verbal" as const, form: "positive" as const, transitionPattern: pattern.value })));
  }
  if (filter.focus === "collocations") {
    if (!filter.modes.includes("verbal")) return [];
    const patterns = COLLOCATION_PATTERNS.filter(p => !filter.focusPattern || p.value === filter.focusPattern);
    return patterns.flatMap(pattern =>
      filter.tenses.filter(t => COLLOCATION_TENSES.includes(t)).flatMap(tense =>
        filter.forms.filter(f => COLLOCATION_FORMS.includes(f))
          .map(form => ({ tense, mode: "verbal" as const, form, collocationPattern: pattern.value }))));
  }
  if (filter.focus === "passiveVoice") {
    if (!filter.modes.includes("passive")) return [];
    const patterns = PASSIVE_VOICE_PATTERNS.filter(p => !filter.focusPattern || p.value === filter.focusPattern);
    return patterns.flatMap(pattern =>
      filter.tenses.filter(t => passiveVoiceTensesForPattern(pattern.value).includes(t)).flatMap(tense =>
        filter.forms.filter(f => passiveVoiceFormsForPattern(pattern.value).includes(f))
          .map(form => ({ tense, mode: "passive" as const, form, passiveVoicePattern: pattern.value }))));
  }
  if (filter.focus === "inversion") {
    if (!filter.modes.includes("verbal") || !filter.forms.includes("positive")) return [];
    const patterns = INVERSION_PATTERNS.filter(p => !filter.focusPattern || p.value === filter.focusPattern);
    return patterns.flatMap(pattern =>
      filter.tenses.filter(t => inversionTensesForPattern(pattern.value).includes(t))
        .map(tense => ({ tense, mode: "verbal" as const, form: "positive" as const, inversionPattern: pattern.value })));
  }
  if (filter.focus === "nounClauses") {
    if (!filter.modes.includes("verbal")) return [];
    const patterns = NOUN_CLAUSE_PATTERNS.filter(p => !filter.focusPattern || p.value === filter.focusPattern);
    return patterns.flatMap(pattern => filter.tenses.filter(t => NOUN_CLAUSE_TENSES.includes(t)).flatMap(tense =>
      filter.forms.filter(f => NOUN_CLAUSE_FORMS.includes(f)).map(form => ({ tense, mode: "verbal" as const, form, nounClausePattern: pattern.value }))));
  }
  if (filter.focus === "phrasalVerbs") {
    if (!filter.modes.includes("verbal")) return [];
    const patterns = PHRASAL_VERB_PATTERNS.filter(p => !filter.focusPattern || p.value === filter.focusPattern);
    return patterns.flatMap(pattern => filter.tenses.filter(t => PHRASAL_VERB_TENSES.includes(t)).flatMap(tense =>
      filter.forms.filter(f => PHRASAL_VERB_FORMS.includes(f)).map(form => ({ tense, mode: "verbal" as const, form, phrasalVerbPattern: pattern.value }))));
  }
  if (filter.focus === "determiners") {
    if (filter.focusPattern && !DETERMINER_PATTERNS.some(p => p.value === filter.focusPattern)) return [];
    return filter.tenses.filter(t => DETERMINER_TENSES.includes(t)).flatMap(tense =>
      filter.modes.filter(m => DETERMINER_MODES.includes(m)).flatMap(mode =>
        filter.forms.filter(f => DETERMINER_FORMS.includes(f)).map(form => ({ tense, mode, form }))));
  }
  if (filter.focus === "questions") {
    if (!filter.modes.includes("verbal") || !filter.forms.includes("whQuestion")) return [];
    return QUESTION_PATTERNS.filter(p => !filter.focusPattern || p.value === filter.focusPattern).flatMap(pattern =>
      filter.tenses.filter(t => QUESTION_TENSES.includes(t)).map(tense => ({ tense, mode: "verbal" as const, form: "whQuestion" as const, questionPattern: pattern.value })));
  }
  if (filter.focus === "pronouns") {
    if (!filter.modes.includes("verbal")) return [];
    const patterns = PRONOUN_PATTERNS.filter(p => !filter.focusPattern || p.value === filter.focusPattern);
    return patterns.flatMap(pattern => filter.tenses.filter(t => PRONOUN_TENSES.includes(t)).flatMap(tense =>
      filter.forms.filter(f => PRONOUN_FORMS.includes(f)).map(form => ({ tense, mode: "verbal" as const, form, pronounPattern: pattern.value }))));
  }
  if (filter.focus === "plurals") {
    if (!filter.modes.includes("verbal") || (filter.focusPattern && filter.focusPattern !== "nounSingular" && filter.focusPattern !== "nounPlural")) return [];
    return filter.tenses.filter(tense => PLURAL_TENSES.includes(tense)).flatMap(tense =>
      filter.forms.filter(form => PLURAL_FORMS.includes(form)).map(form => ({ tense, mode: "verbal" as const, form })));
  }
  if (filter.focus === "articles") {
    return (!filter.focusPattern || filter.focusPattern === "articleIndefinite" || filter.focusPattern === "articleDefinite") && filter.tenses.includes("presentSimple") && filter.modes.includes("verbal") && filter.forms.includes("positive")
      ? [{ tense: "presentSimple", mode: "verbal", form: "positive" }] : [];
  }
  if (filter.focus === "timePrepositions") {
    if (!filter.modes.includes("verbal")) return [];
    return filter.tenses.filter(tense => supportsTimePreposition(filter.focusPattern, tense)).flatMap(tense =>
      filter.forms.filter(form => TIME_PREPOSITION_FORMS.includes(form)).map(form => ({ tense, mode: "verbal" as const, form })));
  }
  if (filter.focus === "comparisons") {
    if (!filter.modes.includes("nominal") || !supportsComparison(filter.focusPattern)) return [];
    return filter.tenses.filter(tense => COMPARISON_TENSES.includes(tense)).flatMap(tense =>
      filter.forms.filter(form => COMPARISON_FORMS.includes(form)).map(form => ({ tense, mode: "nominal" as const, form })));
  }
  if (filter.focus === "gerundInfinitive") {
    return gerundCombinations(filter).filter(c => filter.tenses.includes(c.tense)
      && filter.modes.includes(c.mode) && filter.forms.includes(c.form));
  }
  if (usesStructureBank(filter.focus, filter.focusPattern)) {
    const items = structureItems(filter.focus as StructureFocus, filter.focusPattern);
    return filter.tenses.flatMap(tense => filter.modes.flatMap(mode => filter.forms
      .filter(form => items.some(item => item.tense === tense && item.mode === mode && item.form === form))
      .map(form => ({ tense, mode, form }))));
  }
  if (filter.focus === "modals") {
    if (!filter.modes.includes("verbal")) return [];
    return modalPatterns({ ...filter, modalPattern: filter.modalPattern ?? filter.focusPattern }).flatMap(pattern =>
      filter.forms.filter(form => pattern.forms.includes(form))
        .map(form => ({ tense: "presentSimple", mode: "verbal", form, modalPattern: pattern.value })));
  }
  if (filter.focus === "frequencyAdverbs") {
    const allowedTenses = frequencyTensesForPattern(filter.focusPattern);
    const allowedModes = frequencyModesForPattern(filter.focusPattern);
    return filter.tenses.filter(t => allowedTenses.includes(t)).flatMap(tense =>
      filter.modes.filter(m => allowedModes.includes(m)).flatMap(mode =>
        filter.forms.filter(f => FREQUENCY_FORMS.includes(f)).map(form => ({ tense, mode, form }))));
  }
  if (filter.focus === "quantifiers") {
    return filter.tenses.filter(tense => QUANTIFIER_TENSES.includes(tense)).flatMap(tense =>
      filter.modes.flatMap(mode => filter.forms.filter(form => supportsQuantifier(filter.focusPattern, mode, form)).map(form => ({ tense, mode, form }))));
  }
  if (filter.focus === "conditionals") {
    if (!filter.modes.includes("verbal")) return [];
    return filter.forms.filter(form => supportsConditional(filter.focusPattern, form))
      .map(form => ({ tense: "presentSimple" as const, mode: "verbal" as const, form }));
  }
  if (filter.focus === "reasonClause") {
    if (!filter.modes.includes("verbal") || !filter.forms.includes("positive")) return [];
    return REASON_TENSES.filter(tense => filter.tenses.includes(tense))
      .map(tense => ({ tense, mode: "verbal" as const, form: "positive" as const }));
  }
  return filter.tenses.flatMap(tense => filter.modes.flatMap(mode => {
    if (mode === "nominal" && (isPerfectContinuous(tense) || tense === "futureContinuous")) return [];
    if (filter.focus === "relativeClause" && filter.focusPattern === "which" && mode === "nominal" && isContinuous(tense)) return [];
    if (mode === "passive" && isRarePassive(tense) && !filter.includeRare) return [];
    return filter.forms
      .filter(form => filter.focus || !(mode === "passive" && form === "whQuestion" && PASSIVE_NO_WH_TENSES.includes(tense)))
      .map(form => ({tense, mode, form}));
  }));
}

/** Every supported combination appears once per cycle, in a shuffled order. */
export function createQuestionCycle(filter: MultiQuizFilter): () => Question {
  if (filter.focus === "combined") return createCombinedPatternCycle(filter.combined);
  if (filter.focus === "mixed") {
    const activeFocuses = focusesForMixedLevel(filter.mixedLevel);
    const subCycles = new Map<typeof MIXED_SENTENCE_FOCUSES[number], () => Question>();
    let remainingFocuses: (typeof MIXED_SENTENCE_FOCUSES[number])[] = [];
    let previousFocus: typeof MIXED_SENTENCE_FOCUSES[number] | undefined;
    return () => {
      if (!remainingFocuses.length) {
        remainingFocuses = [...activeFocuses];
        for (let i = remainingFocuses.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [remainingFocuses[i], remainingFocuses[j]] = [remainingFocuses[j], remainingFocuses[i]];
        }
        if (remainingFocuses.length > 1 && remainingFocuses[remainingFocuses.length - 1] === previousFocus) {
          [remainingFocuses[0], remainingFocuses[remainingFocuses.length - 1]] = [remainingFocuses[remainingFocuses.length - 1], remainingFocuses[0]];
        }
      }
      const nextFocus = remainingFocuses.pop()!;
      previousFocus = nextFocus;
      let nextForFocus = subCycles.get(nextFocus);
      if (!nextForFocus) {
        nextForFocus = createQuestionCycle({ ...DEFAULT_MULTI_FILTER, focus: nextFocus });
        subCycles.set(nextFocus, nextForFocus);
      }
      return { ...nextForFocus(), mixedFocus: nextFocus };
    };
  }
  const combinations = quizCombinations(filter);
  if (!combinations.length) throw new RangeError("Filter has no supported combinations");
  let remaining: typeof combinations = [];
  let previous: typeof combinations[number] | undefined;
  let previousNoun: string | undefined;
  let previousReasonVerb: string | undefined;
  let previousFocusedAnswer: string | undefined;
  return () => {
    if (!remaining.length) {
      remaining = [...combinations];
      for (let i = remaining.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
      }
      if (remaining.length > 1 && remaining[remaining.length - 1] === previous) {
        [remaining[0], remaining[remaining.length - 1]] = [remaining[remaining.length - 1], remaining[0]];
      }
    }
    const combination = remaining.pop()!;
    previous = combination;
    const {tense, mode, form} = combination;
    if (filter.focus === "agreement") {
      const question = buildAgreementQuestion(mode, form, combination.agreementPattern!, previousFocusedAnswer);
      previousFocusedAnswer = question.answer;
      return question;
    }
    if (filter.focus === "participles") {
      const question = buildParticipleQuestion(tense, combination.participlePattern!, previousFocusedAnswer);
      previousFocusedAnswer = question.answer;
      return question;
    }
    if (filter.focus === "ellipsis") {
      const question = buildEllipsisQuestion(tense, combination.ellipsisPattern!, previousFocusedAnswer);
      previousFocusedAnswer = question.answer;
      return question;
    }
    if (filter.focus === "dependentPrepositions") {
      const question = buildDependentPrepositionQuestion(tense, form, combination.dependentPrepositionPattern!, previousFocusedAnswer);
      previousFocusedAnswer = question.answer;
      return question;
    }
    if (filter.focus === "transitions") {
      const question = buildTransitionQuestion(tense, combination.transitionPattern!, previousFocusedAnswer);
      previousFocusedAnswer = question.answer;
      return question;
    }
    if (filter.focus === "collocations") {
      const question = buildCollocationQuestion(tense, form, combination.collocationPattern!, previousFocusedAnswer);
      previousFocusedAnswer = question.answer;
      return question;
    }
    if (filter.focus === "passiveVoice") {
      const question = buildPassiveVoiceQuestion(tense, form, combination.passiveVoicePattern!, previousFocusedAnswer);
      previousFocusedAnswer = question.answer;
      return question;
    }
    if (filter.focus === "inversion") {
      const question = buildInversionQuestion(tense, combination.inversionPattern!, previousFocusedAnswer);
      previousFocusedAnswer = question.answer;
      return question;
    }
    if (filter.focus === "nounClauses") {
      const question = buildNounClauseQuestion(tense, form, combination.nounClausePattern!, previousFocusedAnswer);
      previousFocusedAnswer = question.answer;
      return question;
    }
    if (filter.focus === "phrasalVerbs") {
      const question = buildPhrasalVerbQuestion(tense, form, combination.phrasalVerbPattern!, previousFocusedAnswer);
      previousFocusedAnswer = question.answer;
      return question;
    }
    if (filter.focus === "determiners") {
      const question = buildDeterminerQuestion(tense, mode, form, filter.focusPattern, previousFocusedAnswer);
      previousFocusedAnswer = question.answer;
      return question;
    }
    if (filter.focus === "questions") {
      const question = buildDirectQuestion(tense, combination.questionPattern!, previousFocusedAnswer);
      previousFocusedAnswer = question.answer;
      return question;
    }
    if (filter.focus === "pronouns") {
      const question = buildPronounQuestion(tense, form, combination.pronounPattern!, previousFocusedAnswer);
      previousFocusedAnswer = question.answer;
      return question;
    }
    if (filter.focus === "plurals") {
      const question = buildPluralQuestion(tense, form, filter.focusPattern, previousFocusedAnswer);
      previousFocusedAnswer = question.answer;
      return question;
    }
    if (filter.focus === "articles") {
      const question = buildArticleQuestion(filter.focusPattern, previousFocusedAnswer);
      previousFocusedAnswer = question.answer;
      return question;
    }
    if (filter.focus === "timePrepositions") {
      const question = buildTimePrepositionQuestion(tense, form, filter.focusPattern, previousFocusedAnswer);
      previousFocusedAnswer = question.answer;
      return question;
    }
    if (filter.focus === "comparisons") {
      const question = buildComparisonQuestion(tense, form, filter.focusPattern, previousFocusedAnswer);
      previousFocusedAnswer = question.answer;
      return question;
    }
    if (filter.focus === "gerundInfinitive") {
      const question = buildGerundQuestion(tense, form, combination.gerundPattern, previousFocusedAnswer,
        { mode, family: filter.gerundFamily, variant: combination.gerundVariant });
      previousFocusedAnswer = question.answer;
      return question;
    }
    if (usesStructureBank(filter.focus, filter.focusPattern)) {
      const question = buildStructureQuestion(filter.focus as StructureFocus, filter.focusPattern, tense, mode, form, previousFocusedAnswer);
      previousFocusedAnswer = question.answer;
      return question;
    }
    if (filter.focus === "modals") return buildModalQuestion(form, combination.modalPattern, filter);
    if (filter.focus === "frequencyAdverbs") {
      const question = buildFrequencyQuestion(tense, mode, form, filter.focusPattern, previousFocusedAnswer);
      previousFocusedAnswer = question.answer;
      return question;
    }
    if (filter.focus === "quantifiers" || filter.focus === "conditionals") {
      const question = buildFocusedQuestion(filter.focus, filter.focusPattern, tense, mode, form, previousFocusedAnswer);
      previousFocusedAnswer = question.answer;
      return question;
    }
    if (filter.focus === "reasonClause" && (tense === "presentSimple" || tense === "pastSimple")) {
      const question = buildReasonQuestion(tense, previousReasonVerb);
      previousReasonVerb = question.verb!.base;
      return question;
    }
    if (filter.focus === "relativeClause") {
      const pronoun = filter.focusPattern === "who" || filter.focusPattern === "which" ? filter.focusPattern : undefined;
      const question = buildRelativeQuestion(tense, mode, form, previousNoun, pronoun);
      previousNoun = question.relativeClause!.antecedent;
      return question;
    }
    if (mode === "verbal") return buildVerbal(tense, form, filter.includeRare);
    if (mode === "nominal") return buildNominal(tense, form);
    return buildPassive(tense, form);
  };
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Capitalize a display chip (subjects are stored lowercase). */
export function displayCap(s: string): string {
  return s === "i" ? "I" : s.charAt(0).toUpperCase() + s.slice(1);
}

// ---------- grammar rule tables ----------

/**
 * "When" isn't offered with these. Present/past perfect can't take "When"
 * ("When have you seen him?" is wrong), and the perfect-continuous tenses are
 * about duration, which "When" can't ask about.
 */
const NO_WHEN_TENSES: Tense[] = [
  "presentPerfect",
  "presentPerfectContinuous",
  "pastPerfect",
  "pastPerfectContinuous",
  "futurePerfect", // "When will she have finished?" -> the deadline is the point ("by Friday")
  "futurePerfectContinuous",
];

/** Simple tenses: the only ones where nominal "What is she?" reads naturally. */
const SIMPLE_TENSES: Tense[] = ["presentSimple", "pastSimple", "futureSimple"];

/** Nominal continuous = temporary behavior: always "being + behavioral adjective". */
const BEING_TENSES: Tense[] = ["presentContinuous", "pastContinuous"];

/** People-objects take "Who", not "What" (What is she helping? -> wrong). */
const PERSON_OBJECTS = new Set([
  "the children",
  "a friend",
  "the guests",
  "the manager",
  "the team",
  "him",
]);

/** Verbs an animal subject can plausibly do (the dog eats breakfast). */
const ANIMAL_VERBS = new Set(["sleep", "run", "swim", "eat", "catch", "pull"]);

/** Complements that fit animal subjects. */
const ANIMAL_COMPLEMENTS = new Set(["happy", "tired", "sick", "noisy", "calm", "hungry", "here", "at home"]);

/** Negative behavioral adjectives that sound unnatural in Future Simple / Future Perfect. */
const NEGATIVE_BEHAVIORAL = new Set(["rude", "noisy", "impatient", "selfish"]);

/** States and places that read naturally with Future Perfect deadlines ("by December", "for a week by Friday"). */
const FUTURE_PERFECT_STATE_COMPLEMENTS = new Set(["busy", "at home", "in the office", "here"]);

/** Manner-adverb action verbs ("run fast", "swim well") that sound unnatural in Perfect / Perfect Continuous. */
const MANNER_NO_PERF = new Set(["run", "swim"]);

/** Punctual/single-instance events that sound awkward with "everyone/everybody". */
const SINGULAR_EVENT_VERBS = new Set(["open", "close", "start", "catch", "throw", "kick", "win", "lose", "find", "sign", "build", "buy", "hide", "forget"]);

/** Activities that clash with fixed indoor/room location modifiers ("in the office", "in this class", "near the ..."). */
const OUTDOOR_OR_HOME_VERBS = new Set([
  "swim", "drive", "ride", "cook", "wash", "paint", "repair", "build", "grow",
  "wait", "play", "visit", "take", "sleep", "run", "train", "push", "pull",
  "throw", "kick", "catch", "eat", "make", "deliver", "move", "plan", "fly", "feed", "sing",
]);

/** Big/one-off tasks that clash with daily/weekly routine signals ("every day", "every Sunday", "on Mondays"). */
const NO_DAILY_ROUTINE_VERBS = new Set([
  "buy", "build", "paint", "move", "find", "sign", "plan", "finish",
  "repair", "develop", "choose", "give", "invite", "produce", "win", "lose",
]);

/** Truly one-off tasks that also clash with frequency adverbs ("usually", "often", "always"). */
const NO_HABIT_ADVERB_VERBS = new Set(["buy", "build", "paint", "move", "find"]);

/** Multi-week projects/activities that clash with same-day deadlines ("by 9 p.m.", "by tomorrow"). */
const NO_SHORT_DEADLINE_VERBS = new Set(["build", "develop", "learn", "paint", "repair"]);

/** Short daily actions/chores that clash with "by next year". */
const SHORT_CHORE_VERBS = new Set([
  "eat", "cook", "wash", "open", "close", "call", "make", "take",
  "catch", "throw", "kick", "answer", "ask", "wait", "sleep",
  "push", "pull", "cut", "hold", "carry", "wear", "drink",
  "feed", "hide", "forget", "sing", "tell", "fly", "break", "review",
]);

/** Human weekly/office/event schedules that sound unnatural for animals or devices. */
const HUMAN_SCHEDULE_SIGNALS = new Set([
  "every Sunday", "on Mondays", "when I called",
  "before the meeting", "before she arrived", "before the bus arrived",
]);

/** Specialist verbs paired only with compatible profession subjects/agents. */
const SPECIALIST_EXCLUDED_SUBJECTS: Record<string, ReadonlySet<string>> = {
  teach: new Set(["the pilot", "the engineer", "the workers", "the workers in the office"]),
  develop: new Set(["the pilot", "the teacher", "the teacher near the windows"]),
  test: new Set(["the pilot", "the teacher", "the teacher near the windows"]),
  design: new Set(["the pilot", "the teacher", "the teacher near the windows"]),
  repair: new Set(["the pilot", "the teacher", "the teacher near the windows", "the workers in the office"]),
  build: new Set(["the pilot", "the teacher", "the teacher near the windows", "the workers in the office"]),
  drive: new Set(["the pilot", "the teacher", "the teacher near the windows", "the engineer", "the workers in the office"]),
  deliver: new Set(["the pilot", "the teacher", "the teacher near the windows", "the engineer", "the workers in the office"]),
  manage: new Set(["the pilot", "the teacher", "the teacher near the windows", "the engineer", "the workers in the office"]),
};

function hasPlaceModifier(subject: Subject): boolean {
  return /(?:in the office|in this class|near the windows|near the door)$/.test(subject.text);
}

function subjectMatchesVerbRole(subject: Subject, verb: Verb): boolean {
  if (verb.base === "produce" && verb.object === "goods") {
    return subject.text === "the workers" || subject.text === "they" || subject.text === "we";
  }
  if (verb.base === "do" && verb.object === "the homework") {
    return subject.role !== "profession" && subject.text !== "my parents";
  }
  const excluded = SPECIALIST_EXCLUDED_SUBJECTS[verb.base];
  return !excluded?.has(subject.text);
}

function thingFitsComplement(subject: Subject, comp: Complement): boolean {
  if (subject.text === "it") return comp.text === "ready" || comp.text === "here";
  if (subject.text === "the machines") return comp.text === "ready" || comp.text === "here" || comp.text === "noisy";
  return comp.text === "ready" || comp.text === "here" || comp.text === "in the office";
}

function excludeTimeForVerb(verb: Verb, subject: Subject): (signal: TimeSignal) => boolean {
  return (signal) => {
    const t = signal.text;
    if ((subject.entity === "animal" || subject.entity === "thing") && HUMAN_SCHEDULE_SIGNALS.has(t)) return true;
    if (t === "when I called" && (subject.text === "I" || verb.base === "call")) return true;
    // "Emma had left before she arrived" — is "she" Emma? Avoid with singular third-person people.
    if (t === "before she arrived" && isSingularThirdPerson(subject)) return true;
    if (t === "before the bus arrived" && verb.object.includes("the bus")) return true;
    if (verb.base === "eat" && /p\.m\./.test(t)) return true;
    if (verb.base === "cook" && (t === "all morning" || t === "since 7 a.m.")) return true;
    if (verb.base === "cook" && verb.object === "lunch" && /p\.m\./.test(t)) return true;
    if (NO_DAILY_ROUTINE_VERBS.has(verb.base) && (t === "every day" || t === "every Sunday" || t === "on Mondays")) return true;
    if (NO_HABIT_ADVERB_VERBS.has(verb.base) && signal.pos === "mid" && (t === "usually" || t === "often" || t === "always")) return true;
    if ((verb.broadActivity || NO_SHORT_DEADLINE_VERBS.has(verb.base)) && (t === "by 9 p.m." || t === "by tomorrow" || t === "before the bus arrived" || t === "before the lights went out" || t === "just")) return true;
    if (SHORT_CHORE_VERBS.has(verb.base) && t === "by next year") return true;
    return false;
  };
}

function isSingularThirdPerson(subject: Subject): boolean {
  return subject.entity === "person" && subject.person === 3 && subject.number === "singular";
}

function excludeTimeForNominal(comp: Complement, subject: Subject): (signal: TimeSignal) => boolean {
  return (signal) => {
    const t = signal.text;
    if (t === "before she moved" && isSingularThirdPerson(subject)) return true;
    if (comp.text === "ready" && (signal.duration || t === "lately" || t === "recently")) return true;
    if (comp.text === "hungry" && (t === "last week" || t === "two days ago" || t === "next week")) return true;
    if (comp.text === "nervous" && t === "next week") return true;
    if (subject.text === "it" && signal.pos === "mid") return true;
    // "Is anybody usually confident?" / "Everyone is often happy" — no frequency adverbs.
    if (subject.role === "indefinite" && signal.pos === "mid") return true;
    return false;
  };
}

// These objects suit devices as well as the unspecified thing referred to by it.
const THING_OBJECTS: Record<string, string> = {
  work: "well",
  run: "smoothly",
  make: "a noise",
  produce: "heat",
  show: "the results",
};
const THING_ACTIONS = VERBS.filter(verb => verb.base in THING_OBJECTS)
  .map(verb => ({ ...verb, object: THING_OBJECTS[verb.base] }));
const IT_SUBJECT = SUBJECTS.find(subject => subject.text === "it")!;
const DEVICE_SUBJECTS = SUBJECTS.filter(subject => subject.entity === "thing" && subject.text !== "it");

// ---------- time signals ----------

interface PickedTime {
  signal?: TimeSignal;
  opts: TimeOpts;
}

/**
 * Choose a time signal that fits the sentence form and WH word.
 * - "When" asks for the time itself -> no time signal.
 * - "How long" asks for the duration -> only anchors (by 2028, before ...).
 * - Perfect-continuous tenses are about duration -> always get a duration.
 */
/**
 * Vocabulary phase 2: rotate the object among the verb's curated alternatives
 * (cook dinner / rice / pasta) so regular learners see fewer repeated sentences.
 * Only the tense drill does this; every other module keeps the default object.
 */
function withObjectVariant(verb: Verb): Verb {
  if (!verb.altObjects?.length) return verb;
  const choice = pick([{ text: verb.object, number: verb.objectNumber }, ...verb.altObjects]);
  return choice.text === verb.object ? verb : { ...verb, object: choice.text, objectNumber: choice.number };
}

/** Non-stative verbs for Simple & Perfect tenses (includes punctual verbs like "find"). */
const ACTION_VERBS = VERBS.filter((verb) => !verb.stative);

/**
 * Passive WH words follow how native speakers ask about an action whose doer
 * is left out: "When was the bridge built?", "Where are the packages delivered?".
 * - Where: only for verbs whose result has a natural place (built, grown, sold),
 *   in Simple and Continuous tenses.
 * - When: only Simple tenses (Perfect excludes When; continuous When is odd).
 * - Future Continuous / Future Perfect (Continuous) passive questions are not drilled.
 */
const PASSIVE_WHERE_VERBS = new Set([
  "build", "cook", "prepare", "make", "sell", "grow", "produce", "write", "draw",
  "deliver", "sign", "test", "develop", "design", "teach", "repair", "carry",
]);
/** Quick physical actions: "Why was the ball caught?" / "When was the cart pushed?" ask about nothing. */
const PASSIVE_NO_WH_VERBS = new Set(["catch", "throw", "kick", "push", "pull", "cut"]);
export const PASSIVE_NO_WH_TENSES: readonly Tense[] = ["futureContinuous", "futurePerfect", "futurePerfectContinuous"];

function pickTime(
  list: TimeSignal[],
  form: SentenceForm,
  wh: WhWord | undefined,
  opts: {
    requireDuration?: boolean;
    requireLongTerm?: boolean;
    /** Always add a signal when one fits (the sentence is empty without it). */
    always?: boolean;
    chance?: number;
    noMid?: boolean;
    allowLongTerm?: boolean;
    exclude?: (signal: TimeSignal) => boolean;
  } = {},
): PickedTime {
  const none: PickedTime = { opts: {} };
  if (wh === "When") return none;

  let pool = list.filter(
    (s) =>
      (!s.forms || s.forms.includes(form)) &&
      !(opts.noMid && s.pos === "mid") &&
      !(s.longTerm && opts.allowLongTerm === false) &&
      !(opts.requireLongTerm && !s.longTerm) &&
      !(opts.exclude && opts.exclude(s)),
  );
  if (wh === "How long") {
    pool = pool.filter((s) => s.anchor);
    if (!pool.length) return none;
  } else if (opts.requireDuration) {
    pool = pool.filter((s) => s.duration);
    if (!pool.length) return none;
  } else {
    if (!pool.length) return none;
    if (!opts.always && Math.random() >= (opts.chance ?? 0.55)) return none;
  }

  const signal = pick(pool);
  return {
    signal,
    opts: signal.pos === "mid" ? { mid: signal.text } : { tail: signal.text },
  };
}

// ---------- WH-word selection ----------

interface WhChoice {
  wh: WhWord;
  dropObject?: boolean;
  /** "Who" replaces the subject: "Who cooks dinner?" */
  subjectQuestion?: boolean;
}

/** Pick from [value, weight] pairs. */
function weightedPick<T>(options: Array<[T, number]>): T {
  const total = options.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = Math.random() * total;
  for (const [value, weight] of options) {
    roll -= weight;
    if (roll < 0) return value;
  }
  return options[options.length - 1][0];
}

function whForVerbal(tense: Tense, verb: Verb, subject: Subject): WhChoice {
  // Devices: ask how it works ("How is the computer running?"), why something is wrong
  // ("Why is the phone making a noise?"), or what it shows ("What is it showing?").
  if (subject.entity === "thing") {
    if (MANNER_ADVERBS.has(verb.object)) return { wh: "How", dropObject: true };
    return verb.base === "show" ? { wh: "What" } : { wh: "Why" };
  }
  // Possession: "Who has two phones?" — not "Why does she have two phones?"
  if (verb.stateLike && subject.entity === "person") return { wh: "Who", subjectQuestion: true };
  const options: WhChoice[] = [{ wh: "Why" }];
  const stateVerb = Boolean(verb.stative || verb.stateLike);
  if (!NO_WHEN_TENSES.includes(tense) && !stateVerb) options.push({ wh: "When" });
  if (!MANNER_ADVERBS.has(verb.object) && !stateVerb && !FUTURE_PERFECTS.includes(tense)) options.push({ wh: "Where" });
  if (
    verb.transitive &&
    verb.object &&
    !verb.noWhatObject &&
    !PERSON_OBJECTS.has(verb.object) &&
    !(verb.base === "make" && verb.object === "a noise")
  ) {
    options.push({ wh: "What" }); // replaces the object
  }
  if (MANNER_ADVERBS.has(verb.object)) {
    options.push({ wh: "How", dropObject: true }); // replaces "fast/well/hard"
  }
  if (isPerfectContinuous(tense)) options.push({ wh: "How long" });
  // Subject question: only people are asked about with "Who".
  if (subject.entity === "person") options.push({ wh: "Who", subjectQuestion: true });
  return pick(options);
}

/** "Where will she have been by Friday?" sounds unnatural. */
const FUTURE_PERFECTS: Tense[] = ["futurePerfect", "futurePerfectContinuous"];

/** Lasting states whose duration is worth asking about ("How long has she been sick?"). */
const HOW_LONG_STATES = new Set(["busy", "sick", "tired"]);

function whForNominal(tense: Tense, comp: Complement, being: boolean, subject: Subject): WhWord {
  // PDF pattern for temporary behavior: "Why is he being so rude?"
  if (being) return "Why";
  const simple = SIMPLE_TENSES.includes(tense);
  const behavioral = comp.kind === "adjective" && Boolean(comp.behavioral);
  const options: Array<[WhWord, number]> = [];
  // "Why is she a teacher?" is possible but odd: rare, and only in Simple tenses.
  if (comp.kind !== "noun") options.push(["Why", 2]);
  else if (simple) options.push(["Why", 1]);
  if (!NO_WHEN_TENSES.includes(tense) && (comp.kind === "adverb" || comp.text === "ready")) options.push(["When", 2]);
  if (comp.kind === "noun" && simple && subject.role !== "child" && subject.text !== "I") options.push(["What", 3]); // What is she?
  if (comp.kind === "adverb" && !FUTURE_PERFECTS.includes(tense)) options.push(["Where", 3]); // Where is he?
  // "How is she?" asks about a state (tired, happy), not behaviour, and not about "we".
  if (comp.kind === "adjective" && !behavioral && (simple || tense === "presentPerfect") &&
      subject.entity === "person" && (subject.person === 3 || subject.text === "you")) {
    options.push(["How", 2]);
  }
  // How long: roles, places and lasting states — never behaviour ("How long has he been careful?").
  if (PERFECT_TENSES.includes(tense) && (comp.kind === "noun" || comp.kind === "adverb" || HOW_LONG_STATES.has(comp.text))) {
    options.push(["How long", 3]);
  }
  return options.length ? weightedPick(options) : "Why";
}

function whForPassive(tense: Tense, verb: Verb): WhWord {
  const options: WhWord[] = ["Why"];
  const simple = SIMPLE_TENSES.includes(tense);
  if (simple) options.push("When");
  if ((simple || tense === "presentContinuous" || tense === "pastContinuous") && PASSIVE_WHERE_VERBS.has(verb.base)) {
    options.push("Where");
  }
  return pick(options);
}

// ---------- subject selection ----------

/** Match the subject to the verb: no "the dog develops the app", no "the children help the children". */
export function subjectFitsForm(subject: Subject, form: SentenceForm): boolean {
  if (subject.text === "anyone" || subject.text === "anybody") return form === "yesNoQuestion";
  // Questions use anyone/anybody: "Does anybody test the software?", not "Does somebody …?"
  if ((subject.text === "someone" || subject.text === "somebody") && form !== "positive") return false;
  if (subject.text === "nobody" || subject.text === "no one") return form === "positive";
  if (subject.role === "indefinite" && form === "negative") return false;
  return true;
}

/** Shared activities a speaker naturally asks about with "we" ("Are we cooking dinner?"). */
const GROUP_ACTIVITY_VERBS = new Set([
  "plan", "play", "cook", "make", "visit", "wait", "clean", "organize", "invite", "prepare",
  "move", "paint", "build", "watch", "finish", "eat", "leave", "wash", "train", "practice",
  "deliver", "sell", "develop", "design", "test", "solve", "take", "sing", "review",
]);

/**
 * Asking about yourself is odd ("Have I opened the door yet?", "Why will I move
 * the furniture?"), and "we" only fits shared activities.
 */
function selfQuestionFits(subject: Subject, verb: Verb, form: SentenceForm): boolean {
  if (form !== "yesNoQuestion" && form !== "whQuestion") return true;
  if (subject.text === "I") return false;
  if (subject.text === "we") return GROUP_ACTIVITY_VERBS.has(verb.base);
  return true;
}

function pickSubjectFor(verb: Verb, form: SentenceForm, noChild = false): Subject {
  const pool = SUBJECTS.filter((s) => {
    if (!subjectFitsForm(s, form)) return false;
    if (!selfQuestionFits(s, verb, form)) return false;
    if (s.text === verb.object) return false;
    if (s.role === "indefinite" && form === "whQuestion") return false;
    if ((s.text === "everyone" || s.text === "everybody") && SINGULAR_EVENT_VERBS.has(verb.base)) return false;
    if (noChild && s.role === "child") return false;
    if (verb.adultOnly && (s.role === "child" || s.role === "student")) return false;
    if (hasPlaceModifier(s) && OUTDOOR_OR_HOME_VERBS.has(verb.base)) return false;
    if (!subjectMatchesVerbRole(s, verb)) return false;
    if (s.entity === "person") return true;
    if (s.entity === "animal") return ANIMAL_VERBS.has(verb.base);
    return false; // things don't perform actions in this drill
  });
  return pick(pool);
}

function pickSubjectForComplement(comp: Complement, being: boolean, form: SentenceForm, tense: Tense): Subject {
  const root = comp.text.replace(/^(a|an|the) /, "").replace(/^good /, "");
  const isFuturePerf = tense === "futurePerfect" || tense === "futurePerfectContinuous";
  const pool = SUBJECTS.filter((s) => {
    if (!subjectFitsForm(s, form)) return false;
    if (s.text.includes(root)) return false; // the engineer is an engineer
    if (s.role === "indefinite" && (comp.kind === "noun" || being || form === "whQuestion" || isFuturePerf)) return false;
    if (comp.kind === "noun") {
      if (s.role === "profession" || s.role === "student") return false;
      if (s.role === "child" && comp.text !== "a student") return false;
      if (s.text === "my parents" && comp.text === "a student") return false;
    }
    if (comp.kind === "adverb") {
      if (hasPlaceModifier(s)) return false;
      if (comp.text === "in the office" && (s.role === "child" || s.role === "student")) return false;
    }
    // Self-questions only where they are natural: "Am I ready?", "Are we being too noisy?"
    if (s.text === "I" || s.text === "we") {
      if (form === "yesNoQuestion" && !being && comp.text !== "ready") return false;
      if (form === "yesNoQuestion" && being && !NEGATIVE_BEHAVIORAL.has(comp.text)) return false; // Am I being rude?
      if (form === "whQuestion") return false;
    }
    if (s.role === "indefinite" && comp.kind === "adjective") {
      // "Somebody is nervous" / "Has anyone been selfish for three days?" read oddly.
      if (s.text === "someone" || s.text === "somebody") return false;
      if (!SIMPLE_TENSES.includes(tense)) return false;
    }
    if (s.entity === "person") return true;
    if (being) return s.entity === "animal" && comp.text === "noisy"; // the dog is being noisy
    if (s.entity === "animal") return !isFuturePerf && ANIMAL_COMPLEMENTS.has(comp.text);
    return thingFitsComplement(s, comp);
  });
  return pick(pool.length ? pool : PERSON_SUBJECTS);
}

function complementsForNominal(tense: Tense, being: boolean): Complement[] {
  if (being) return BEHAVIORAL_ADJECTIVES; // only behavioral adjectives take "being"
  if (tense === "futureContinuous") return COMPLEMENTS.filter((c) => c.kind !== "noun");
  if (tense === "futureSimple") {
    return COMPLEMENTS.filter((c) => c.text !== "sick" && !NEGATIVE_BEHAVIORAL.has(c.text));
  }
  if (tense === "presentPerfect" || tense === "pastPerfect") {
    return COMPLEMENTS.filter((c) => c.text !== "hungry");
  }
  if (tense === "futurePerfect" || tense === "futurePerfectContinuous") {
    return COMPLEMENTS.filter((c) => c.kind === "noun" || FUTURE_PERFECT_STATE_COMPLEMENTS.has(c.text));
  }
  return COMPLEMENTS;
}

// ---------- builders per mode ----------

/** Tenses where device subjects read naturally ("It worked well yesterday", "The phone is producing heat"). */
const THING_TENSES: Tense[] = ["presentSimple", "pastSimple", "presentContinuous", "pastContinuous", "presentPerfectContinuous"];

/** One-off tasks with no natural routine signal: "Emma finds the keys." has no habit meaning. */
const NO_PRESENT_SIMPLE_VERBS = new Set(["buy", "build", "paint", "move", "find"]);

function verbFitsTense(verb: Verb, tense: Tense): boolean {
  if (tense === "presentSimple" && NO_PRESENT_SIMPLE_VERBS.has(verb.base)) return false;
  // Possession ("have two phones") stays in Present/Past Simple.
  if (verb.stateLike && tense !== "presentSimple" && tense !== "pastSimple") return false;
  return true;
}

/**
 * Sentences that mean nothing without a time signal:
 * - Present Simple with a one-off/punctual action needs a habit ("Emma often opens the door").
 * - Present Simple with a device needs one too ("The computer usually makes a noise").
 * - Future Perfect needs its deadline ("by 9 p.m.").
 */
function needsTimeSignal(tense: Tense, verb: Verb, thing: boolean): boolean {
  if (tense === "futurePerfect") return true;
  if (tense === "presentSimple") return thing || Boolean(verb.punctual) || NO_DAILY_ROUTINE_VERBS.has(verb.base);
  return false;
}

function buildVerbal(tense: Tense, form: SentenceForm, allowStative: boolean): Question {
  const pool = isPerfectContinuous(tense)
    ? DURATIVE_VERBS.filter((v) => !MANNER_NO_PERF.has(v.base) && !(tense === "pastPerfectContinuous" && v.broadActivity))
    : isContinuous(tense)
      ? DYNAMIC_VERBS.filter((v) => !v.broadActivity)
      : PERFECT_TENSES.includes(tense)
        ? (allowStative ? VERBS : ACTION_VERBS).filter((v) => !MANNER_NO_PERF.has(v.base))
        : allowStative
          ? VERBS
          : ACTION_VERBS;
  // Device subjects ("The computer is making a noise") are kept rare and limited to
  // tenses where they read naturally.
  const useThing = THING_TENSES.includes(tense) && Math.random() < 0.07;
  const verb = useThing ? pick(THING_ACTIONS) : withObjectVariant(pick(pool.filter((v) => verbFitsTense(v, tense))));
  let subject: Subject;
  if (useThing) {
    subject = Math.random() < 0.5 ? IT_SUBJECT : pick(DEVICE_SUBJECTS);
  } else {
    subject = pickSubjectFor(verb, form, tense === "futurePerfectContinuous" && Boolean(verb.broadActivity));
  }
  const choice = form === "whQuestion" ? whForVerbal(tense, verb, subject) : undefined;
  const wh = choice?.wh;

  // Stative / possession verbs describe states: no action frequency/time signal
  // ("She usually knows him" or "She has just had two phones" sounds unnatural).
  const time = verb.stative || verb.stateLike
    ? { opts: {} }
    : pickTime(TIME_SIGNALS[tense].action, form, wh, {
        requireDuration: isPerfectContinuous(tense),
        requireLongTerm: isPerfectContinuous(tense) && Boolean(verb.broadActivity),
        allowLongTerm: !useThing && Boolean(verb.longTerm) && !(tense === "futurePerfectContinuous" && subject.role === "child"),
        always: needsTimeSignal(tense, verb, useThing),
        exclude: excludeTimeForVerb(verb, subject),
      });

  const answer = choice?.subjectQuestion
    ? conjugateSubjectQuestion(tense, verb, time.opts)
    : conjugateVerbal(tense, subject, verb, form, {
        wh,
        dropObject: choice?.dropObject,
        ...time.opts,
      });
  return {
    tense,
    mode: "verbal",
    form,
    subject,
    verb,
    whWord: wh,
    timeSignal: time.signal?.text,
    answer,
    ...(choice?.subjectQuestion ? { subjectQuestion: true } : {}),
  };
}

function buildNominal(tense: Tense, form: SentenceForm): Question {
  const being = BEING_TENSES.includes(tense);
  const comp = pick(complementsForNominal(tense, being));

  const subject = pickSubjectForComplement(comp, being, form, tense);
  const wh = form === "whQuestion" ? whForNominal(tense, comp, being, subject) : undefined;
  const signals = TIME_SIGNALS[tense];
  // When What/Where/How replaces the complement, a mid adverb would end the
  // sentence ("How are you often?"), so only end-position signals are used.
  const replacesComp = wh === "What" || wh === "Where" || wh === "How";
  // Perfect be-sentences need a time frame: "Emma has been a teacher" says little,
  // "Emma has been a teacher since 2015" says something. Future Perfect needs "by …".
  const perfect = PERFECT_TENSES.includes(tense);
  const time = pickTime(comp.kind === "noun" ? signals.role : signals.state, form, wh, {
    noMid: replacesComp,
    requireDuration: perfect && tense !== "futurePerfect" && comp.kind === "noun",
    always: perfect,
    exclude: excludeTimeForNominal(comp, subject),
  });

  const answer = conjugateNominal(tense, subject, comp, form, {
    wh,
    being,
    ...time.opts,
  });

  return {
    tense,
    mode: "nominal",
    form,
    subject,
    complement: comp,
    whWord: wh,
    timeSignal: time.signal?.text,
    answer,
  };
}

function buildPassive(tense: Tense, form: SentenceForm): Question {
  const passivePool = isPerfectContinuous(tense)
    ? PASSIVE_VERBS.filter((item) => !item.punctual && !item.noContinuous && !(tense === "pastPerfectContinuous" && item.broadActivity))
    : isContinuous(tense)
      ? PASSIVE_VERBS.filter((item) => !item.noContinuous && !item.broadActivity)
      : PASSIVE_VERBS.filter((item) => tense !== "presentSimple" || !NO_PRESENT_SIMPLE_VERBS.has(item.base));
  const verb = definiteObjectVerb(withObjectVariant(pick(form === "whQuestion"
    ? passivePool.filter((item) => !PASSIVE_NO_WH_VERBS.has(item.base))
    : passivePool)));
  // Active doer (agent) is a person; passive subject is the verb's object.
  // Avoid the agent coinciding with the object (children helped by children),
  // child/student agents doing adult-only verbs, or mismatched professions/locations.
  const objRoot = verb.object.replace(/^(a|an|the) /, "");
  const agentPool = PERSON_SUBJECTS.filter(
    (s) =>
      !INDEFINITE_PERSONS.includes(s.text) &&
      !s.text.includes(objRoot) &&
      !(tense === "futurePerfectContinuous" && verb.broadActivity && s.role === "child") &&
      !(verb.adultOnly && (s.role === "child" || s.role === "student")) &&
      !(hasPlaceModifier(s) && OUTDOOR_OR_HOME_VERBS.has(verb.base)) &&
      subjectMatchesVerbRole(s, verb),
  );
  const agent = pick(agentPool.length ? agentPool : PERSON_SUBJECTS);
  const passiveSubject = {
    text: verb.object, // e.g. "the lesson"
    person: 3 as const,
    number: verb.objectNumber,
  };
  const wh = form === "whQuestion" ? whForPassive(tense, verb) : undefined;
  // Native passive usually drops the doer. Pronoun agents ("by me", "by them")
  // add nothing, and WH questions ask about the action, not who did it.
  const agentOmitted = passiveOmitsAgent(form, agent);
  const time = pickTime(TIME_SIGNALS[tense].action, form, wh, {
    requireDuration: isPerfectContinuous(tense),
    requireLongTerm: isPerfectContinuous(tense) && Boolean(verb.broadActivity),
    allowLongTerm: Boolean(verb.longTerm) && !(tense === "futurePerfectContinuous" && agent.role === "child"),
    // A bare agentless present-simple statement ("The room is cleaned.") needs a routine signal.
    always: needsTimeSignal(tense, verb, false) || (agentOmitted && tense === "presentSimple" && form !== "whQuestion"),
    exclude: excludeTimeForVerb(verb, agent),
  });

  // The prompt is the active sentence WITHOUT the time signal; the time signal
  // is shown as its own chip (so the learner knows it belongs in the answer).
  const activePrompt = conjugateVerbal(tense, agent, verb, "positive").replace(/\.$/, "");

  // Name the doer with its object pronoun (by him) or noun text (by the teacher).
  const byAgent = agent.objectForm ?? agent.text;
  const withAgent = conjugatePassive(tense, passiveSubject, verb, form, { wh, byAgent, ...time.opts });
  const withoutAgent = conjugatePassive(tense, passiveSubject, verb, form, { wh, ...time.opts });

  return {
    tense,
    mode: "passive",
    form,
    subject: agent,
    verb,
    whWord: wh,
    timeSignal: time.signal?.text,
    answer: agentOmitted ? withoutAgent : withAgent,
    // Both are grammatical: the textbook "by + agent" and the natural agentless form.
    answerVariants: [agentOmitted ? withAgent : withoutAgent],
    agentOmitted,
    activePrompt,
    rare: isRarePassive(tense),
  };
}

// ---------- stative-verb trap ----------

/** Perfect continuous -> the perfect tense a stative verb falls back to. */
const STATIVE_FALLBACK: Record<string, { tense: Tense; label: string; tail: string }> = {
  presentPerfectContinuous: { tense: "presentPerfect", label: "Present Perfect (have/has + V3)", tail: "for years" },
  pastPerfectContinuous: { tense: "pastPerfect", label: "Past Perfect (had + V3)", tail: "for years" },
  futurePerfectContinuous: { tense: "futurePerfect", label: "Future Perfect (will have + V3)", tail: "for five years by next month" },
};

/**
 * Stative-verb trap (PDF: "I have been knowing him" is wrong -> "I have known him").
 * The question is labeled with the perfect-continuous tense, but the correct
 * answer falls back to the perfect.
 */
export function generateStativeTrap(tense: Tense = "presentPerfectContinuous"): Question {
  const fallback = STATIVE_FALLBACK[tense] ?? STATIVE_FALLBACK.presentPerfectContinuous;
  const labelTense = STATIVE_FALLBACK[tense] ? tense : "presentPerfectContinuous";
  const verb = withObjectVariant(pick(STATIVE_VERBS));
  const subject = pick(
    PERSON_SUBJECTS.filter(
      (s) => s.text !== verb.object && !INDEFINITE_PERSONS.includes(s.text) && !(verb.adultOnly && (s.role === "child" || s.role === "student")),
    ),
  );
  const answer = conjugateVerbal(fallback.tense, subject, verb, "positive", {
    tail: fallback.tail,
  });
  return {
    tense: labelTense,
    mode: "verbal",
    form: "positive",
    subject,
    verb,
    timeSignal: fallback.tail,
    answer,
    rare: true,
  };
}

// ---------- public generator ----------

/** Generate one random question honoring the filter and grammar rules. */
export function generateQuestion(filter: QuizFilter = DEFAULT_FILTER): Question {
  for (let attempt = 0; attempt < 80; attempt++) {
    const tense: Tense = filter.tense === "all" ? pick(TENSE_ORDER) : filter.tense;
    const mode: Mode =
      filter.mode === "all" ? pick<Mode>(["verbal", "nominal", "passive"]) : filter.mode;
    const form: SentenceForm = filter.form === "all" ? pick(FORMS) : filter.form;

    // Rare passive tenses are excluded from the random pool unless opted in
    // or the user explicitly selected that tense.
    if (mode === "passive" && isRarePassive(tense) && !filter.includeRare && filter.tense === "all") {
      continue;
    }

    // Perfect-continuous has no real nominal; only shown when the tense is
    // explicitly selected, to keep "All" free of fallback sentences.
    if (mode === "nominal" && isPerfectContinuous(tense) && filter.tense === "all") {
      continue;
    }

    if (mode === "verbal") {
      // Stative-verb trap: only with the rare toggle on, perfect continuous, positive.
      if (filter.includeRare && isPerfectContinuous(tense) && form === "positive" && Math.random() < 0.35) {
        return generateStativeTrap(tense);
      }
      return buildVerbal(tense, form, filter.includeRare);
    }
    if (mode === "nominal") return buildNominal(tense, form);
    return buildPassive(tense, form);
  }

  // Fallback: a guaranteed-valid simple question.
  return buildVerbal("presentSimple", "positive", false);
}
