import { combinedTopics, combinedModifiers } from "./combinedPatterns";
import { quizCombinations, type MultiQuizFilter } from "./generator";
import { TENSE_ORDER } from "./labels";
import { copySentenceFilter, SENTENCE_FOCUS_GROUPS, STARTER_SENTENCE_FILTER } from "./sentenceSettings";
import { loadPracticeMode, type SentencePracticeMode } from "./practiceMode";
import { FOCUS_PATTERNS } from "./focusedSentences";
import { ADJECTIVE_ADVERB_PATTERNS } from "./frequencySentences";
import { GERUND_FAMILIES } from "./gerundSentences";
import { MODAL_FUNCTIONS, MODAL_TIMES, MODAL_PATTERNS } from "./modalSentences";
import { STRUCTURE_PATTERNS } from "./structureSentences";
import { MIXED_TOPIC_LEVELS, type MixedTopicLevel } from "./topicCatalog";

export const SENTENCE_SETTINGS_STORAGE_KEY = "grammar-drill.sentence-settings.v1";
export interface SentenceSettings {
  filter: MultiQuizFilter;
  /** Restore the general package when leaving a specialized focus. */
  generalFilter: MultiQuizFilter;
  practiceMode: SentencePracticeMode;
}

const modes = ["verbal", "nominal", "passive"] as const;
const forms = ["positive", "negative", "yesNoQuestion", "whQuestion"] as const;
const practiceModes = ["arrange", "context", "translate"] as const;
const focuses = [...SENTENCE_FOCUS_GROUPS.flatMap(group => group.items.map(item => item.value)), "mixed" as const, "combined" as const];
const patternValues = (items: readonly { value: string }[]) => items.map(item => item.value);
const patterns: Record<NonNullable<MultiQuizFilter["focus"]>, readonly string[]> = {
  mixed: [],
  combined: [],
  agreement: patternValues(FOCUS_PATTERNS.agreement),
  participles: patternValues(FOCUS_PATTERNS.participles),
  ellipsis: patternValues(FOCUS_PATTERNS.ellipsis),
  transitions: patternValues(FOCUS_PATTERNS.transitions),
  dependentPrepositions: patternValues(FOCUS_PATTERNS.dependentPrepositions),
  collocations: patternValues(FOCUS_PATTERNS.collocations),
  passiveVoice: patternValues(FOCUS_PATTERNS.passiveVoice),
  inversion: patternValues(FOCUS_PATTERNS.inversion),
  nounClauses: patternValues(FOCUS_PATTERNS.nounClauses),
  phrasalVerbs: patternValues(FOCUS_PATTERNS.phrasalVerbs),
  determiners: patternValues(FOCUS_PATTERNS.determiners),
  questions: patternValues(FOCUS_PATTERNS.questions),
  pronouns: patternValues(FOCUS_PATTERNS.pronouns),
  plurals: patternValues(FOCUS_PATTERNS.plurals),
  articles: patternValues(FOCUS_PATTERNS.articles),
  timePrepositions: patternValues(FOCUS_PATTERNS.timePrepositions),
  comparisons: patternValues(FOCUS_PATTERNS.comparisons),
  gerundInfinitive: patternValues(FOCUS_PATTERNS.gerundInfinitive),
  quantifiers: patternValues(FOCUS_PATTERNS.quantifiers),
  conditionals: patternValues(FOCUS_PATTERNS.conditionals),
  frequencyAdverbs: patternValues(ADJECTIVE_ADVERB_PATTERNS),
  sentenceStructure: patternValues(STRUCTURE_PATTERNS.sentenceStructure),
  thereIt: patternValues(STRUCTURE_PATTERNS.thereIt),
  reasonClause: patternValues(STRUCTURE_PATTERNS.reasonClause),
  relativeClause: ["who", "which", ...patternValues(STRUCTURE_PATTERNS.relativeClause)],
  habits: patternValues(STRUCTURE_PATTERNS.habits),
  causatives: patternValues(STRUCTURE_PATTERNS.causatives),
  reportedSpeech: patternValues(STRUCTURE_PATTERNS.reportedSpeech),
  wishes: patternValues(STRUCTURE_PATTERNS.wishes),
  modals: patternValues(MODAL_PATTERNS),
};
function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function choices<T extends string>(value: unknown, allowed: readonly T[], allowEmpty = false): T[] | undefined {
  if (!Array.isArray(value) || !value.length && !allowEmpty || value.length > allowed.length
    || !value.every((item): item is T => typeof item === "string" && allowed.includes(item as T))) return;
  return [...new Set(value)];
}
function optionalChoice<T extends string>(value: unknown, allowed: readonly T[]): value is T | undefined {
  return value === undefined || typeof value === "string" && allowed.includes(value as T);
}

/** Stored settings are untrusted and may refer to patterns removed by an update.
 * Check both their shape and the engine's currently supported combinations. */
export function readSentenceFilter(value: unknown): MultiQuizFilter | undefined {
  if (!record(value)) return;
  const tenses = choices(value.tenses, TENSE_ORDER, value.focus === "modals" || value.focus === "conditionals" || value.focus === "mixed");
  const selectedModes = choices(value.modes, modes);
  const selectedForms = choices(value.forms, forms);
  if (!tenses || !selectedModes || !selectedForms || typeof value.includeRare !== "boolean"
    || !optionalChoice(value.focus, focuses.filter((focus): focus is NonNullable<typeof focus> => focus !== undefined))) return;
  const filter: MultiQuizFilter = { tenses, modes: selectedModes, forms: selectedForms, includeRare: value.includeRare };
  if (value.focus) {
    filter.focus = value.focus;
    if (!optionalChoice(value.focusPattern, patterns[filter.focus])) return;
    filter.focusPattern = value.focusPattern as MultiQuizFilter["focusPattern"];
  }
  if (filter.focus === "combined" && value.combined !== undefined) {
    const c = value.combined;
    if (!record(c) || !optionalChoice(c.primary, combinedTopics) || !optionalChoice(c.partner, combinedTopics)
      || !optionalChoice(c.modifier, combinedModifiers) || (!c.primary && (c.partner || c.modifier))) return;
    if (c.primary) filter.combined = { primary: c.primary, partner: c.partner, modifier: c.modifier };
  }
  if (filter.focus === "mixed") {
    if (!optionalChoice(value.mixedLevel, MIXED_TOPIC_LEVELS.map(level => level.id))) return;
    if (value.mixedLevel) filter.mixedLevel = value.mixedLevel as MixedTopicLevel;
  }
  if (filter.focus === "gerundInfinitive") {
    if (!optionalChoice(value.gerundFamily, GERUND_FAMILIES.map(family => family.value))) return;
    filter.gerundFamily = value.gerundFamily;
  }
  if (filter.focus === "modals") {
    if (!optionalChoice(value.modalFunction, MODAL_FUNCTIONS.map(item => item.value))
      || !optionalChoice(value.modalTime, MODAL_TIMES.map(item => item.value))
      || !optionalChoice(value.modalPattern, patternValues(MODAL_PATTERNS))) return;
    filter.modalFunction = value.modalFunction;
    filter.modalTime = value.modalTime;
    filter.modalPattern = value.modalPattern;
  }
  return quizCombinations(filter).length ? filter : undefined;
}

function readSettings(value: unknown): SentenceSettings | undefined {
  if (!record(value) || !optionalChoice(value.practiceMode, practiceModes) || value.practiceMode === undefined) return;
  const filter = readSentenceFilter(value.filter);
  if (!filter || filter.focus && value.practiceMode !== "arrange") return;
  const general = readSentenceFilter(value.generalFilter);
  const generalFilter = general && !general.focus ? general
    : !filter.focus ? copySentenceFilter(filter) : copySentenceFilter(STARTER_SENTENCE_FILTER);
  return { filter, generalFilter, practiceMode: value.practiceMode };
}

export function loadSentenceSettings(): SentenceSettings {
  try {
    const raw = localStorage.getItem(SENTENCE_SETTINGS_STORAGE_KEY);
    if (raw) {
      const saved = readSettings(JSON.parse(raw));
      if (saved) return saved;
    }
  } catch { /* Missing, corrupt or blocked storage must not prevent practice. */ }
  return { filter: copySentenceFilter(STARTER_SENTENCE_FILTER), generalFilter: copySentenceFilter(STARTER_SENTENCE_FILTER),
    practiceMode: loadPracticeMode() };
}

/** Called only when the learner applies the settings, never for draft edits. */
export function saveSentenceSettings(settings: SentenceSettings): void {
  try {
    const valid = readSettings(settings);
    if (valid) localStorage.setItem(SENTENCE_SETTINGS_STORAGE_KEY, JSON.stringify(valid));
  } catch { /* The applied settings still work for the current session. */ }
}
