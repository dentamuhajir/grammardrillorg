/** Read-only inventory for migration planning; not imported by the exercise UI. */
import { BASICS_POOL, type BasicsQuestion } from "./basics/engine";
import { CURATED_QUESTIONS } from "./basics/curated";
import { EXTENDED_QUESTIONS } from "./basics/extended";
import { STRUCTURE_QUESTIONS } from "./basics/structures";
import { EXPANSION_QUESTIONS } from "./basics/topicExpansion";
import { QUESTION_PATTERNS, QUESTION_PATTERN_QUESTIONS, questionPattern } from "./basics/questionPatterns";
import { agreementSelections } from "./basics/agreementGenerator";
import { AGREEMENT_PATTERNS } from "./basics/agreementBlueprint";
import { REPLACED_AGREEMENT_IDS } from "./basics/topicCycle";
import { getBasicsTopicGuide } from "./basics/topicGuidesEn";
import { FOCUS_PATTERNS } from "./focusedSentences";
import { ADJECTIVE_ADVERB_PATTERNS } from "./frequencySentences";
import { GERUND_FAMILIES, GERUND_PATTERNS, type GerundFamily } from "./gerundSentences";
import { MODAL_FUNCTIONS, MODAL_TIMES, MODAL_PATTERNS, type ModalSelection } from "./modalSentences";
import { STRUCTURE_PATTERNS, usesStructureBank } from "./structureSentences";
import { DEFAULT_MULTI_FILTER, quizCombinations, type MultiQuizFilter } from "./generator";
import { BASICS_LABELS, TENSE_ORDER } from "./labels";
import { SENTENCE_FOCUS_GROUPS, SENTENCE_PRESETS } from "./sentenceSettings";
import { GENERAL_TOPIC_CONNECTIONS, GRAMMAR_PRACTICE_ENTRIES, GRAMMAR_TOPIC_CATEGORIES, SENTENCE_TOPIC_BINDINGS, getGrammarTopic,
  type GrammarTopicId, type LegacySentenceFocus } from "./topicCatalog";
import type { Mode, SentenceForm, Tense } from "./types";

const unique = <T,>(items: readonly T[]): T[] => [...new Set(items)];

interface PatternSelection extends ModalSelection {
  id: string | null;
  label: string;
  focusPattern?: MultiQuizFilter["focusPattern"];
  gerundFamily?: GerundFamily;
}

function sentencePatterns(focus: LegacySentenceFocus): PatternSelection[] {
  const patterns = (() => {
    switch (focus) {
      case "sentenceStructure": case "thereIt": case "habits": case "causatives": case "reportedSpeech": case "wishes": case "reasonClause":
        return STRUCTURE_PATTERNS[focus].map(p => ({ id: p.value, label: p.label, focusPattern: p.value }));
      case "relativeClause":
        return [
          { id: "who", label: "Sisipan who", focusPattern: "who" as const },
          { id: "which", label: "Sisipan which", focusPattern: "which" as const },
          ...STRUCTURE_PATTERNS.relativeClause.map(p => ({ id: p.value, label: p.label, focusPattern: p.value })),
        ];
      case "gerundInfinitive":
        return GERUND_PATTERNS.map(p => ({ id: p.value, label: p.label, focusPattern: p.value, gerundFamily: p.family }));
      case "agreement": case "participles": case "ellipsis": case "transitions": case "dependentPrepositions": case "collocations": case "passiveVoice": case "inversion": case "nounClauses": case "phrasalVerbs": case "determiners": case "questions": case "pronouns": case "plurals": case "articles": case "timePrepositions": case "comparisons": case "quantifiers": case "conditionals":
        return FOCUS_PATTERNS[focus].map(p => ({ id: p.value, label: p.label, focusPattern: p.value }));
      case "frequencyAdverbs":
        return ADJECTIVE_ADVERB_PATTERNS.map(p => ({ id: p.value, label: p.label, focusPattern: p.value }));
      case "modals":
        return MODAL_PATTERNS.map(p => ({ id: p.value, label: p.label, modalPattern: p.value, modalFunction: p.function, modalTime: p.time }));
    }
  })();
  return [{ id: null, label: "Tanpa pilihan pola (jalur engine)" }, ...patterns];
}

export interface FilterCombination { tense: Tense; mode: Mode; form: SentenceForm }

function distinctCombinations(filter: MultiQuizFilter): FilterCombination[] {
  const combinations = new Map<string, FilterCombination>();
  for (const { tense, mode, form } of quizCombinations(filter)) combinations.set(`${tense}:${mode}:${form}`, { tense, mode, form });
  return [...combinations.values()];
}

export function getSentenceFocusInventory(focus: LegacySentenceFocus) {
  const binding = SENTENCE_TOPIC_BINDINGS[focus];
  return {
    focus,
    ...binding,
    guideProvider: focus === "gerundInfinitive" ? "gerundSentences.ts#gerundGuide" : "basics/topicGuidesEn.ts#getBasicsTopicGuide",
    practiceModes: ["arrange"] as const,
    gerundFamilies: focus === "gerundInfinitive" ? GERUND_FAMILIES.map(f => ({ id: f.value, label: f.label })) : [],
    modalFunctions: focus === "modals" ? MODAL_FUNCTIONS.map(f => ({ id: f.value, label: f.label })) : [],
    modalTimes: focus === "modals" ? MODAL_TIMES.map(t => ({ id: t.value, label: t.label })) : [],
    patterns: sentencePatterns(focus).map(selection => {
      const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus, focusPattern: selection.focusPattern,
        gerundFamily: selection.gerundFamily, modalFunction: selection.modalFunction, modalTime: selection.modalTime, modalPattern: selection.modalPattern };
      const combinations = distinctCombinations(filter);
      const keys = new Set(combinations.map(c => `${c.tense}:${c.mode}:${c.form}`));
      const rareCombinations = distinctCombinations({ ...filter, includeRare: true })
        .filter(c => !keys.has(`${c.tense}:${c.mode}:${c.form}`));
      return {
        ...selection,
        source: usesStructureBank(focus, selection.focusPattern) ? "bank" as const : "generator" as const,
        // This count may include template variants. It is not a count of unique questions.
        engineSelectionCount: quizCombinations(filter).length,
        combinations,
        rareCombinations,
        selectableTenses: binding.tenseControl === "selectable" ? TENSE_ORDER.filter(t => combinations.some(c => c.tense === t)) : [],
        modes: unique(combinations.map(c => c.mode)),
        forms: unique(combinations.map(c => c.form)),
      };
    }),
  };
}

/** Source attribution follows actual question IDs, not ID-prefix guesses. */
const bankProviders: readonly [string, readonly BasicsQuestion[]][] = [
  ["basics/curated.ts", CURATED_QUESTIONS], ["basics/extended.ts", EXTENDED_QUESTIONS],
  ["basics/structures.ts", STRUCTURE_QUESTIONS], ["basics/topicExpansion.ts", EXPANSION_QUESTIONS],
  ["basics/questionPatterns.ts", QUESTION_PATTERN_QUESTIONS],
];
const questionSources = new Map(bankProviders.flatMap(([source, questions]) => questions.map(q => [q.id, source] as const)));

export function getTopicInventory(topicId: GrammarTopicId) {
  const topic = getGrammarTopic(topicId);
  const bank = BASICS_POOL.filter(q => q.topic === topicId);
  const activeBank = bank.filter(q => topicId !== "agreement" || !REPLACED_AGREEMENT_IDS.has(q.id));
  const sources = unique(bank.map(q => questionSources.get(q.id) ?? "basics/engine.ts"));
  const connection = topicId in GENERAL_TOPIC_CONNECTIONS
    ? GENERAL_TOPIC_CONNECTIONS[topicId as keyof typeof GENERAL_TOPIC_CONNECTIONS] : undefined;
  const generalFilter: MultiQuizFilter | undefined = connection ? { ...DEFAULT_MULTI_FILTER, modes: [...connection.modes], forms: [...connection.forms] } : undefined;
  return {
    ...topic,
    guide: {
      provider: "basics/topicGuidesEn.ts#getBasicsTopicGuide",
      rules: { id: getBasicsTopicGuide(topicId, "id").rules.map(r => r.label), en: getBasicsTopicGuide(topicId, "en").rules.map(r => r.label) },
    },
    cloze: {
      source: topicId === "agreement" ? "mixed" as const : "bank" as const,
      bankCount: bank.length,
      activeBankCount: activeBank.length,
      bankSources: sources.map(provider => ({ provider, count: bank.filter(q => (questionSources.get(q.id) ?? "basics/engine.ts") === provider).length })),
      // Rule labels describe legacy teaching coverage; they are not stable filter IDs.
      bankRules: unique(bank.map(q => q.rule)),
      selectablePatterns: topicId === "questions" ? QUESTION_PATTERNS.map(p => ({ id: p.id, label: p.idLabel,
        bankCount: bank.filter(q => questionPattern(q) === p.id).length })) : [],
      dynamic: topicId === "agreement" ? {
        provider: "basics/agreementGenerator.ts",
        variationCount: agreementSelections({ form: "all" }).length,
        schedule: "alternate-generated-and-curated" as const,
        patterns: AGREEMENT_PATTERNS.map(p => ({ id: p.id, tense: p.tense, forms: [...p.forms],
          variationCount: agreementSelections({ patternId: p.id, form: "all" }).length })),
      } : null,
      checker: "basics/engine.ts#checkBasicsAnswer",
    },
    sentence: {
      focuses: topic.sentenceFocuses.map(getSentenceFocusInventory),
      generalConnection: generalFilter && connection ? {
        kind: connection.kind,
        combinations: distinctCombinations(generalFilter),
        includingRare: distinctCombinations({ ...generalFilter, includeRare: true }),
        // A related general exercise is not a dedicated focus for every rule of this topic.
        dedicatedFocus: false as const,
      } : null,
      checker: "check/index.ts#checkAnswer",
    },
  };
}

export function getGrammarInventory() {
  const topics = GRAMMAR_TOPIC_CATEGORIES.flatMap(group => group.topics.map(getTopicInventory));
  return {
    topicCount: topics.length,
    categoryCount: GRAMMAR_TOPIC_CATEGORIES.length,
    legacyFocusCount: Object.keys(SENTENCE_TOPIC_BINDINGS).length,
    bankQuestionCount: BASICS_POOL.length,
    activeBankQuestionCount: topics.reduce((sum, t) => sum + t.cloze.activeBankCount, 0),
    categories: GRAMMAR_TOPIC_CATEGORIES,
    entryPoints: GRAMMAR_PRACTICE_ENTRIES,
    tensePractice: {
      providers: ["generator.ts", "engine.ts"],
      guideProvider: "tenseGuides.ts#getTenseGuide",
      checker: "check/index.ts#checkAnswer",
      combinations: distinctCombinations(DEFAULT_MULTI_FILTER),
      includingRare: distinctCombinations({ ...DEFAULT_MULTI_FILTER, includeRare: true }),
      presets: SENTENCE_PRESETS.map(p => ({ id: p.id, label: p.label, combinations: distinctCombinations(p.filter) })),
    },
    topics,
  };
}

/** Useful for the audit and tests; neither changes the existing sidebar. */
export function getUnmappedLegacyTopics() {
  const topics = new Set(GRAMMAR_TOPIC_CATEGORIES.flatMap(group => [...group.topics]));
  const focuses = new Set(Object.keys(SENTENCE_TOPIC_BINDINGS));
  return {
    topics: (Object.keys(BASICS_LABELS) as GrammarTopicId[]).filter(t => !topics.has(t)),
    focuses: SENTENCE_FOCUS_GROUPS.flatMap(group => group.items).map(item => item.value)
      .filter((focus): focus is LegacySentenceFocus => focus !== undefined && !focuses.has(focus)),
  };
}
