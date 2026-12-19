import { BASICS_LABELS } from "./grammar/labels";
import { DEFAULT_MULTI_FILTER, type MultiQuizFilter } from "./grammar/generator";
import { readSentenceFilter } from "./grammar/sentencePreferences";
import { selectSentenceFocus } from "./grammar/sentenceSettings";
import { QUESTION_PATTERNS, type QuestionPatternFilter } from "./grammar/basics/questionPatterns";
import { SENTENCE_TOPIC_BINDINGS, arrangeOnlyFocus, getGrammarTopic, type GrammarTopicId, type LegacySentenceFocus } from "./grammar/topicCatalog";
import type { SentencePracticeMode } from "./grammar/practiceMode";

export interface PracticeRouteOptions {
  view?: "guide";
  pattern?: QuestionPatternFilter;
  filter?: MultiQuizFilter;
  practiceMode?: SentencePracticeMode;
}

export const PRACTICE_QUERY_KEYS = ["view", "pattern", "tenses", "types", "forms", "rare", "family", "function", "time", "practice", "primary", "partner", "modifier"] as const;
export const grammarSlug = (value: string) => value.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
const topics = Object.keys(BASICS_LABELS) as GrammarTopicId[];
const focuses = Object.keys(SENTENCE_TOPIC_BINDINGS) as LegacySentenceFocus[];
const lookup = <T extends string>(values: readonly T[], segment?: string) => values.find(id => grammarSlug(id) === segment || id.toLowerCase() === segment);

export function practicePath(mode: "basics" | "sentences", detail?: string): string {
  if (mode === "basics") return topics.includes(detail as GrammarTopicId)
    ? `/sentences/${grammarSlug(detail!)}/fill-in` : "/sentences/mixed";
  if (detail === "combined") return "/sentences/combined-patterns/build";
  if (detail === "mixed") return "/sentences/mixed/build";
  const focus = focuses.find(id => id === detail);
  if (!focus) return "/";
  const binding = SENTENCE_TOPIC_BINDINGS[focus];
  const needsSubtopic = binding.scope === "subtopic" && focus !== binding.topicId;
  return `/sentences/${grammarSlug(binding.topicId)}/build${needsSubtopic ? `/${grammarSlug(focus)}` : ""}`;
}

/** A legacy focus without an exercise suffix retains its original full-sentence intent. */
type PracticePathTarget = { mode: "basics" | "sentences"; detail?: GrammarTopicId | LegacySentenceFocus | "mixed" | "combined" };

export function parsePracticePath(segments: string[]): PracticePathTarget {
  const target = parseRawPracticePath(segments);
  // Arrange-only topics have no fill-in page; send their topic routes to Build Sentence.
  const focus = target.mode === "basics" && target.detail ? arrangeOnlyFocus(target.detail as GrammarTopicId) : undefined;
  return focus ? { mode: "sentences", detail: focus } : target;
}

function parseRawPracticePath(segments: string[]): PracticePathTarget {
  const [entry, name, exercise, subtopic] = segments;
  if (entry === "topics" || entry === "basics") return { mode: "basics", detail: lookup(topics, name) };
  if (!name || name === "tenses" || name === "tense-practice") return { mode: "sentences" };
  if (name === "combined-patterns" && exercise === "build") return { mode: "sentences", detail: "combined" };
  if (name === "mixed") return exercise === "build" ? { mode: "sentences", detail: "mixed" } : { mode: "basics" };
  const topic = lookup(topics, name);
  if (topic && exercise === "fill-in") return { mode: "basics", detail: topic };
  if (topic && exercise === "build") {
    const focus = subtopic ? lookup(focuses, subtopic) : getGrammarTopic(topic).sentenceFocuses[0];
    return focus && SENTENCE_TOPIC_BINDINGS[focus].topicId === topic
      ? { mode: "sentences", detail: focus } : { mode: "basics", detail: topic };
  }
  const legacyFocus = !exercise ? lookup(focuses, name) : undefined;
  if (legacyFocus) return { mode: "sentences", detail: legacyFocus };
  if (topic) return { mode: "basics", detail: topic };
  return { mode: "sentences" };
}

export function practiceQuery(options: PracticeRouteOptions = {}): URLSearchParams {
  const params = new URLSearchParams();
  if (options.view === "guide") params.set("view", "guide");
  const filter = options.filter;
  if (filter?.focus === "combined") {
    if (filter.combined?.primary) params.set("primary", filter.combined.primary);
    if (filter.combined?.partner) params.set("partner", filter.combined.partner);
    if (filter.combined?.modifier) params.set("modifier", filter.combined.modifier);
  } else if (filter) {
    params.set("tenses", filter.tenses.join(","));
    params.set("types", filter.modes.join(","));
    params.set("forms", filter.forms.join(","));
    if (filter.includeRare) params.set("rare", "1");
    const pattern = filter.focus === "modals" ? filter.modalPattern : filter.focusPattern;
    if (pattern) params.set("pattern", pattern);
    if (filter.gerundFamily) params.set("family", filter.gerundFamily);
    if (filter.modalFunction) params.set("function", filter.modalFunction);
    if (filter.modalTime) params.set("time", filter.modalTime);
  } else if (options.pattern) params.set("pattern", options.pattern);
  if (options.practiceMode && options.practiceMode !== "arrange") params.set("practice", options.practiceMode);
  return params;
}

export function parsePracticeQuery(mode: string, detail: string | undefined, params: URLSearchParams): { options?: PracticeRouteOptions; invalid: boolean } {
  const options: PracticeRouteOptions = {};
  const isPractice = mode === "sentences" || mode === "basics";
  if (!isPractice) return { invalid: PRACTICE_QUERY_KEYS.some(key => params.has(key)) };
  if (params.get("view") === "guide") options.view = "guide";
  if (mode === "basics") {
    const pattern = params.get("pattern");
    if (detail === "questions" && (pattern === "all" || QUESTION_PATTERNS.some(p => p.id === pattern))) options.pattern = pattern as QuestionPatternFilter;
  } else {
    if (detail === "combined") {
      const defaults = selectSentenceFocus(DEFAULT_MULTI_FILTER, DEFAULT_MULTI_FILTER, "combined");
      options.filter = readSentenceFilter({ ...defaults, combined: {
        primary: params.get("primary") ?? undefined, partner: params.get("partner") ?? undefined,
        modifier: params.get("modifier") ?? undefined,
      } }) ?? defaults;
    }
    if (detail === "mixed" || detail === "combined") {
      const canonical = practiceQuery(options);
      const invalid = PRACTICE_QUERY_KEYS.some(key => params.getAll(key).length > 1 ||
        params.has(key) && params.get(key) !== canonical.get(key));
      return { options: Object.keys(options).length ? options : undefined, invalid };
    }
    const focus = focuses.find(id => id === detail);
    const filterKeys = ["pattern", "tenses", "types", "forms", "rare", "family", "function", "time"];
    if (filterKeys.some(key => params.has(key))) {
      const defaults = selectSentenceFocus(DEFAULT_MULTI_FILTER, DEFAULT_MULTI_FILTER, focus);
      const candidate: Record<string, unknown> = { ...defaults };
      for (const [query, field] of [["tenses", "tenses"], ["types", "modes"], ["forms", "forms"]]) {
        if (params.has(query)) candidate[field] = params.get(query) === "" ? [] : params.get(query)!.split(",");
      }
      if (params.has("rare")) candidate.includeRare = params.get("rare") === "1";
      if (params.has("pattern")) candidate[focus === "modals" ? "modalPattern" : "focusPattern"] = params.get("pattern");
      if (focus === "modals") {
        candidate.modalFunction = params.get("function") ?? undefined;
        candidate.modalTime = params.get("time") ?? undefined;
      }
      if (params.has("family")) candidate.gerundFamily = params.get("family");
      const filter = readSentenceFilter(candidate);
      if (filter) options.filter = filter;
    }
    const practice = params.get("practice");
    if (!focus && (practice === "context" || practice === "translate")) options.practiceMode = practice;
  }
  const canonical = practiceQuery(options);
  const invalid = PRACTICE_QUERY_KEYS.some(key => params.getAll(key).length > 1 ||
    params.has(key) && params.get(key) !== canonical.get(key));
  return { options: Object.keys(options).length ? options : undefined, invalid };
}
