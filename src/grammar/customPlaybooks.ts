import {
  normalizeMaterialReferences,
  type ArticleTenseId,
  type ArticleTopicId,
} from "./articles/materialCatalog";
import type {
  Playbook,
  PlaybookExampleSegment,
  PlaybookGrammarLink,
  PlaybookHighlightTone,
  PlaybookId,
  PlaybookPatternLayer,
} from "./playbooks";

export interface CustomPlaybookSupportingData {
  tense: string;
  formula: string;
  use: string;
}

export interface CustomPlaybookHighlightData {
  phrase: string;
  tone: PlaybookHighlightTone;
  grammarLabel: string;
}

export interface CustomPlaybookSituationData {
  title: string;
  layer: PlaybookPatternLayer;
  mainTense: string;
  mainFormula: string;
  purpose: string;
  supporting?: CustomPlaybookSupportingData[];
  example: string;
  highlights?: CustomPlaybookHighlightData[];
  translation: string;
  wrong: string;
  right: string;
  mistakeNote: string;
  tenseIds?: ArticleTenseId[];
  topicIds?: ArticleTopicId[];
}

export interface CustomPlaybookData {
  id: string;
  prompt: string;
  title: string;
  subtitle: string;
  openingQuestion: string;
  situations: CustomPlaybookSituationData[];
  tips: Array<{ title: string; detail: string }>;
  createdAt: number;
}

export type CustomPlaybook = Playbook & {
  customId: string;
  isCustom: true;
};

const STORAGE_KEY = "grammar-drill:custom-playbooks";
const MAX_SAVED = 5;
const VALID_TONES = new Set<PlaybookHighlightTone>(["primary", "secondary", "tertiary"]);

const text = (value: string) => ({ en: value, id: value });

export function buildCustomExampleSegments(
  example: string,
  highlights?: readonly CustomPlaybookHighlightData[],
): PlaybookExampleSegment[] {
  if (!highlights?.length) return [{ text: example }];
  const matches: Array<{ start: number; end: number; tone: PlaybookHighlightTone; grammarLabel: string }> = [];
  for (const item of highlights) {
    if (!item || typeof item.phrase !== "string" || !item.phrase || !VALID_TONES.has(item.tone)) continue;
    const start = example.indexOf(item.phrase);
    if (start < 0) continue;
    const end = start + item.phrase.length;
    if (matches.some(span => start < span.end && end > span.start)) continue;
    matches.push({ start, end, tone: item.tone, grammarLabel: item.grammarLabel });
  }
  if (!matches.length) return [{ text: example }];
  matches.sort((a, b) => a.start - b.start);
  const segments: PlaybookExampleSegment[] = [];
  let cursor = 0;
  for (const span of matches) {
    if (span.start > cursor) segments.push({ text: example.slice(cursor, span.start) });
    segments.push({
      text: example.slice(span.start, span.end),
      tone: span.tone,
      grammarLabel: span.grammarLabel,
    });
    cursor = span.end;
  }
  if (cursor < example.length) segments.push({ text: example.slice(cursor) });
  return segments;
}

export function buildCustomGrammarLinks(
  tenseIds?: readonly string[],
  topicIds?: readonly string[],
): PlaybookGrammarLink[] | undefined {
  const refs = normalizeMaterialReferences({ tenseIds, topicIds });
  const maxTenses = refs.topicIds.length ? 2 : 3;
  const links: PlaybookGrammarLink[] = [
    ...refs.tenseIds.slice(0, maxTenses).map((id): PlaybookGrammarLink => ({ kind: "tense", id })),
    ...refs.topicIds.map((id): PlaybookGrammarLink => ({ kind: "topic", id })),
  ].slice(0, 3);
  return links.length ? links : undefined;
}

export function toPlaybook(item: CustomPlaybookData): CustomPlaybook {
  return {
    id: item.id as PlaybookId,
    customId: item.id,
    isCustom: true,
    category: "daily",
    icon: "✨",
    badge: { en: "Custom AI Scenario", id: "Skenario Custom AI" },
    title: text(item.title),
    subtitle: text(item.subtitle),
    situations: item.situations.map((sit, index) => {
      const supporting = Array.isArray(sit.supporting)
        ? sit.supporting
            .filter(sup => sup && typeof sup.tense === "string" && typeof sup.formula === "string" && typeof sup.use === "string")
            .map(sup => ({ tense: sup.tense, formula: sup.formula, use: text(sup.use) }))
        : [];
      const links = buildCustomGrammarLinks(sit.tenseIds, sit.topicIds);
      const cheatSupportText = supporting.length
        ? supporting.map(sup => sup.tense).join(", ")
        : sit.purpose;
      return {
        id: `${item.id}-sit-${index + 1}`,
        mainLayer: sit.layer,
        title: text(sit.title),
        mainTense: sit.mainTense,
        mainFormula: sit.mainFormula,
        purpose: text(sit.purpose),
        supporting,
        exampleSegments: buildCustomExampleSegments(sit.example, sit.highlights),
        exampleTranslation: sit.translation,
        cheatLabel: text(sit.title),
        cheatSupport: text(cheatSupportText),
        commonMistake: {
          wrong: sit.wrong,
          right: sit.right,
          note: text(sit.mistakeNote),
        },
        ...(links ? { links } : {}),
      };
    }),
    mentalModel: item.situations.map(sit => ({
      cue: text(sit.title),
      pattern: `${sit.mainTense} · ${sit.mainFormula}`,
    })),
    tips: item.tips.map(tip => ({
      title: text(tip.title),
      detail: text(tip.detail),
    })),
    quiz: [
      {
        id: `${item.id}-open`,
        kind: "response",
        prompt: item.openingQuestion,
        promptTranslation: "",
        situationCue: text(item.title),
        options: [],
        answer: "",
        explanation: text(""),
      },
    ],
  };
}

export function loadCustomPlaybooks(): CustomPlaybookData[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CustomPlaybookData =>
        item && typeof item.id === "string" && typeof item.title === "string"
        && typeof item.subtitle === "string" && typeof item.openingQuestion === "string"
        && Array.isArray(item.situations) && item.situations.length > 0
        && Array.isArray(item.tips),
    ).slice(0, MAX_SAVED);
  } catch {
    return [];
  }
}

export function saveCustomPlaybook(data: Omit<CustomPlaybookData, "id" | "createdAt">): CustomPlaybookData[] {
  const entry: CustomPlaybookData = {
    ...data,
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: Date.now(),
  };
  const next = [entry, ...loadCustomPlaybooks()].slice(0, MAX_SAVED);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* Session fallback only. */ }
  return next;
}

export function deleteCustomPlaybook(id: string): CustomPlaybookData[] {
  const next = loadCustomPlaybooks().filter(item => item.id !== id);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* Ignore. */ }
  return next;
}
