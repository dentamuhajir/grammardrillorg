import type { BasicsTopic } from "./grammar/basics/engine";
import type { MultiQuizFilter } from "./grammar/generator";
import {
  BASICS_LABELS,
  getBasicsSublabel,
  TENSE_LABELS,
  TENSE_ORDER,
  type PRACTICE_LABELS,
} from "./grammar/labels";
import { getSentenceFocusGroups, SENTENCE_FOCUS_GROUPS } from "./grammar/sentenceSettings";
import { SENTENCE_TOPIC_BINDINGS, type LegacySentenceFocus } from "./grammar/topicCatalog";
import { getTenseGuide } from "./grammar/tenseGuides";
import type { Tense } from "./grammar/types";
import type { PlaybookId } from "./grammar/playbooks";
import { PLAYBOOK_META, getPlaybookMetaById } from "./grammar/playbookMeta";
import type { Locale, LocalizedText } from "./i18n";
import { CANONICAL_ORIGIN, getAboutMeta } from "./aboutContent";
import { buildRouteStructuredData, type BreadcrumbItem } from "./seoSchema";
import { getChangelogMeta } from "./changelog";
import { getPrivacyMeta } from "./privacyContent";
import { parsePracticePath, parsePracticeQuery, practicePath, practiceQuery, PRACTICE_QUERY_KEYS, type PracticeRouteOptions } from "./practiceRoutes";
export type { PracticeRouteOptions } from "./practiceRoutes";

export type PracticeMode = keyof typeof PRACTICE_LABELS;
export type SentenceFocus = NonNullable<MultiQuizFilter["focus"]>;
export type RouteDetail = Tense | BasicsTopic | SentenceFocus | PlaybookId;

export const DEFAULT_PRACTICE_MODE: PracticeMode = "sentences";

export const MODE_SLUGS: Record<PracticeMode, string> = {
  sentences: "sentences",
  basics: "topics",
  explorer: "tenses",
  playbooks: "playbooks",
  articles: "articles",
  story: "stories",
  qa: "chat",
  about: "about",
  changelog: "changelog",
  privacy: "privacy",
};

const SLUG_TO_MODE: Record<string, PracticeMode> = {
  "": "sentences",
  sentences: "sentences",
  topics: "basics",
  basics: "basics",
  tenses: "explorer",
  explorer: "explorer",
  playbooks: "playbooks",
  articles: "articles",
  stories: "story",
  story: "story",
  chat: "qa",
  qa: "qa",
  about: "about",
  changelog: "changelog",
  privacy: "privacy",
  "privacy-policy": "privacy",
};

function camelToKebab(value: string): string {
  return value.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

export const TENSE_SLUGS: Record<Tense, string> = Object.fromEntries(
  TENSE_ORDER.map((tense) => [tense, camelToKebab(tense)]),
) as Record<Tense, string>;

const BASICS_TOPICS = Object.keys(BASICS_LABELS) as BasicsTopic[];
export const TOPIC_SLUGS: Record<BasicsTopic, string> = Object.fromEntries(
  BASICS_TOPICS.map((topic) => [topic, camelToKebab(topic)]),
) as Record<BasicsTopic, string>;

export const SENTENCE_FOCUSES: LegacySentenceFocus[] = SENTENCE_FOCUS_GROUPS.flatMap((group) =>
  group.items
    .map((item) => item.value)
    .filter((value): value is LegacySentenceFocus => value !== undefined && value !== "mixed" && value !== "combined"),
);

export const FOCUS_SLUGS: Record<LegacySentenceFocus, string> = Object.fromEntries(
  SENTENCE_FOCUSES.map((focus) => [focus, camelToKebab(focus)]),
) as Record<LegacySentenceFocus, string>;

export const PLAYBOOK_SLUGS: Record<PlaybookId, string> = Object.fromEntries(
  PLAYBOOK_META.map((playbook) => [playbook.id, playbook.id]),
) as Record<PlaybookId, string>;

function buildSlugLookup<T extends string>(map: Record<T, string>): {
  canonical: Map<string, T>;
  aliases: Map<string, T>;
} {
  const canonical = new Map<string, T>();
  const aliases = new Map<string, T>();
  for (const [id, slug] of Object.entries(map) as [T, string][]) {
    canonical.set(slug, id);
    const lowerId = id.toLowerCase();
    if (lowerId !== slug) {
      aliases.set(lowerId, id);
    }
  }
  return { canonical, aliases };
}

const TENSE_LOOKUP = buildSlugLookup(TENSE_SLUGS);
const TOPIC_LOOKUP = buildSlugLookup(TOPIC_SLUGS);
const FOCUS_LOOKUP = buildSlugLookup(FOCUS_SLUGS);
const PLAYBOOK_LOOKUP = buildSlugLookup(PLAYBOOK_SLUGS);

export function isPlaybookId(value: unknown): value is PlaybookId {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(PLAYBOOK_SLUGS, value);
}

export function isTenseId(value: unknown): value is Tense {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(TENSE_SLUGS, value);
}

export function isBasicsTopicId(value: unknown): value is BasicsTopic {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(TOPIC_SLUGS, value);
}

export function isSentenceFocusId(value: unknown): value is SentenceFocus {
  return value === "combined" || value === "mixed" || typeof value === "string" && Object.prototype.hasOwnProperty.call(FOCUS_SLUGS, value);
}

export const ROUTE_SEO: Record<PracticeMode, { title: LocalizedText; description: LocalizedText }> = {
  changelog: {
    title: { en: getChangelogMeta("en").title, id: getChangelogMeta("id").title },
    description: { en: getChangelogMeta("en").description, id: getChangelogMeta("id").description },
  },
  about: {
    title: { en: getAboutMeta("en").title, id: getAboutMeta("id").title },
    description: { en: getAboutMeta("en").description, id: getAboutMeta("id").description },
  },
  privacy: {
    title: { en: getPrivacyMeta("en").title, id: getPrivacyMeta("id").title },
    description: { en: getPrivacyMeta("en").description, id: getPrivacyMeta("id").description },
  },
  sentences: {
    title: {
      en: "Grammar Drill — English Grammar Practice",
      id: "Grammar Drill — Latihan Grammar Bahasa Inggris",
    },
    description: {
      en: "Free English grammar practice with fill-in exercises, sentence building, 12 tenses, and connected patterns. An independent learning project by Denta Muhajir.",
      id: "Latihan grammar bahasa Inggris gratis dengan isian, susun kalimat, 12 tenses, dan pola yang terhubung. Proyek pembelajaran mandiri karya Denta Muhajir.",
    },
  },
  basics: {
    title: {
      en: "Mixed English Grammar Fill-in Practice | Grammar Drill",
      id: "Latihan Isian Grammar Bahasa Inggris | Grammar Drill",
    },
    description: {
      en: "Study 28 essential English grammar topics with visual guides and interactive quizzes, from articles and prepositions to conditionals and inversion.",
      id: "Pelajari 28 topik grammar bahasa Inggris dengan panduan visual dan kuis interaktif, mulai dari articles, prepositions, hingga conditionals dan inversion.",
    },
  },
  explorer: {
    title: {
      en: "12 English Tenses — Rules & Examples | Grammar Drill",
      id: "12 Tenses Bahasa Inggris — Rumus & Contoh | Grammar Drill",
    },
    description: {
      en: "Compare all 12 English tenses across verbal, nominal, passive, and question forms with verb changes, time signals, and a visual timeline.",
      id: "Bandingkan 12 tenses bahasa Inggris dalam bentuk verbal, nominal, pasif, dan kalimat tanya lengkap dengan perubahan verb, penanda waktu, dan garis waktu.",
    },
  },
  playbooks: {
    title: {
      en: "Grammar Playbooks — Real-Life Language Maps | Grammar Drill",
      id: "Grammar Playbooks — Pola Kalimat Sehari-hari | Grammar Drill",
    },
    description: {
      en: "Explore 25 real-life English playbooks with language patterns, common mistakes, and guided roleplay for work, travel, study, and daily conversations.",
      id: "Jelajahi 25 playbook bahasa Inggris situasi nyata dengan pola kalimat, kesalahan umum, dan latihan percakapan untuk kerja, perjalanan, studi, dan obrolan harian.",
    },
  },
  articles: {
    title: {
      en: "Reading Lab — English Grammar Analyzer | Grammar Drill",
      id: "Reading Lab — Bedah Grammar Bacaan | Grammar Drill",
    },
    description: {
      en: "Paste any English article to inspect each sentence's grammar structure, clauses, and tense patterns, or practice with curated reading quizzes.",
      id: "Tempel artikel bahasa Inggris untuk membedah struktur grammar, klausa, dan pola tenses tiap kalimat, atau kerjakan kuis bacaan pilihan.",
    },
  },
  story: {
    title: {
      en: "Story Challenge — English Writing Practice | Grammar Drill",
      id: "Story Challenge — Latihan Menulis Cerita | Grammar Drill",
    },
    description: {
      en: "Write short English stories around a guided prompt and grammar checklist, with instant color-coded feedback on every sentence you build.",
      id: "Rangkai cerita bahasa Inggris bebas sesuai topik dan checklist misi grammar dengan bedah paragraf warna-warni secara langsung.",
    },
  },
  qa: {
    title: {
      en: "Chat & Q&A — Everyday English Practice | Grammar Drill",
      id: "Chat & Q&A — Latihan Percakapan Inggris | Grammar Drill",
    },
    description: {
      en: "Practice answering everyday English Yes/No and WH-questions in natural chat dialogues with instant grammar guidance and example replies.",
      id: "Latihan merespons pertanyaan percakapan bahasa Inggris sehari-hari (Yes/No & WH-Questions) dalam dialog chat interaktif dengan panduan grammar.",
    },
  },
};

export interface ParsedRoute {
  locale: Locale;
  mode: PracticeMode;
  detail?: RouteDetail;
  needsNormalize: boolean;
  options?: PracticeRouteOptions;
}

export function normalizeBase(base = "/"): string {
  if (!base || base === "/") return "/";
  const withLeading = base.startsWith("/") ? base : `/${base}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

export function stripBase(pathname: string, base = "/"): string {
  const normalizedBase = normalizeBase(base);
  if (normalizedBase === "/") {
    return pathname.startsWith("/") ? pathname : `/${pathname}`;
  }
  const baseWithoutTrailing = normalizedBase.slice(0, -1);
  if (pathname === baseWithoutTrailing) return "/";
  if (pathname.startsWith(normalizedBase)) {
    return `/${pathname.slice(normalizedBase.length)}`;
  }
  return pathname.startsWith("/") ? pathname : `/${pathname}`;
}

function matchDetail(
  mode: PracticeMode,
  rawSegment: string | undefined,
): { detail?: RouteDetail; invalidOrAlias: boolean } {
  if (!rawSegment) return { detail: undefined, invalidOrAlias: false };
  const lookup =
    mode === "explorer"
      ? TENSE_LOOKUP
      : mode === "basics"
        ? TOPIC_LOOKUP
        : mode === "sentences"
          ? FOCUS_LOOKUP
          : mode === "playbooks"
            ? PLAYBOOK_LOOKUP
            : undefined;
  if (!lookup) return { detail: undefined, invalidOrAlias: true };

  const exact = lookup.canonical.get(rawSegment);
  if (exact) return { detail: exact, invalidOrAlias: false };

  const alias = lookup.aliases.get(rawSegment);
  if (alias) return { detail: alias, invalidOrAlias: true };

  return { detail: undefined, invalidOrAlias: true };
}

/**
 * Parse a pathname into `{ locale, mode, detail, needsNormalize }`.
 * - English examples: `/`, `/sentences/articles/fill-in`, `/sentences/modals/build`, `/tenses/present-perfect`.
 * - Indonesian lives under `/id`, including `/id/playbooks/shared-living`.
 * - Explicit `/en/...`, camelCase detail aliases, trailing slashes, or unknown segments mark `needsNormalize: true`.
 */
export function parseAppRoute(pathname: string, base = "/", search = ""): ParsedRoute {
  const [path, inlineSearch = ""] = pathname.split("?");
  const relative = stripBase(path.split("#")[0], base);
  const rawSegments = relative.split("/").filter(Boolean).map((segment) => segment.toLowerCase());

  let locale: Locale = "en";
  let index = 0;
  let needsNormalize = false;

  if (rawSegments[0] === "id") {
    locale = "id";
    index = 1;
  } else if (rawSegments[0] === "en") {
    locale = "en";
    index = 1;
    needsNormalize = true;
  }

  const modeSegment = rawSegments[index] ?? "";
  const matchedMode = Object.prototype.hasOwnProperty.call(SLUG_TO_MODE, modeSegment) ? SLUG_TO_MODE[modeSegment] : undefined;
  let mode: PracticeMode = matchedMode ?? DEFAULT_PRACTICE_MODE;

  if (!matchedMode && modeSegment !== "") {
    needsNormalize = true;
  }

  const detailSegment = matchedMode ? rawSegments[index + 1] : undefined;
  let { detail, invalidOrAlias } = matchDetail(mode, detailSegment);
  if (matchedMode && (mode === "sentences" || mode === "basics")) {
    const target = parsePracticePath(rawSegments.slice(index));
    mode = target.mode;
    detail = target.detail;
    invalidOrAlias = false;
  }
  if (invalidOrAlias) {
    needsNormalize = true;
  }
  if (mode !== "sentences" && mode !== "basics" && rawSegments.length > index + (detail ? 2 : 1)) {
    needsNormalize = true;
  }

  const canonical = buildAppPath(locale, mode, detail);
  if (relative !== canonical) {
    const isExplicitSentencesHub =
      mode === "sentences" &&
      !detail &&
      (relative === "/sentences" || relative === "/id/sentences");
    if (!isExplicitSentencesHub) {
      needsNormalize = true;
    }
  }

  const query = parsePracticeQuery(mode, detail, new URLSearchParams(search || inlineSearch.split("#")[0]));
  needsNormalize ||= query.invalid;
  const route: ParsedRoute = detail ? { locale, mode, detail, needsNormalize } : { locale, mode, needsNormalize };
  if (query.options) route.options = query.options;
  return route;
}

/** Build the app-relative canonical path (without Vite `base`). */
export function buildAppPath(locale: Locale, mode: PracticeMode, detail?: RouteDetail, options?: PracticeRouteOptions): string {
  const localePrefix = locale === "id" ? "/id" : "";
  let path: string;
  if (mode === "sentences" || mode === "basics") {
    const target = practicePath(mode, detail);
    path = target === "/" ? localePrefix || "/" : `${localePrefix}${target}`;
  } else if (mode === "explorer" && isTenseId(detail)) path = `${localePrefix}/tenses/${TENSE_SLUGS[detail]}`;
  else if (mode === "playbooks" && isPlaybookId(detail)) path = `${localePrefix}/playbooks/${PLAYBOOK_SLUGS[detail]}`;
  else path = `${localePrefix}/${MODE_SLUGS[mode]}`;
  const query = mode === "sentences" || mode === "basics" ? practiceQuery(options).toString() : "";
  return path + (query ? `?${query}` : "");
}

/** Build a browser-ready `href` including Vite `base`. */
export function buildAppHref(
  locale: Locale,
  mode: PracticeMode,
  base = "/",
  detail?: RouteDetail,
  options?: PracticeRouteOptions,
): string {
  const normalizedBase = normalizeBase(base);
  const appPath = buildAppPath(locale, mode, detail, options);
  if (normalizedBase === "/") return appPath;
  return appPath === "/" ? normalizedBase : `${normalizedBase}${appPath.slice(1)}`;
}

/**
 * The route search engines should index for a page. Sentence-builder pages reuse
 * their topic guide, so the topic's fill-in page is canonical to avoid duplicates.
 */
export function getCanonicalRoute(mode: PracticeMode, detail?: RouteDetail): { mode: PracticeMode; detail?: RouteDetail } {
  if (mode === "sentences" && typeof detail === "string" && Object.prototype.hasOwnProperty.call(SENTENCE_TOPIC_BINDINGS, detail)) {
    const topicId = SENTENCE_TOPIC_BINDINGS[detail as LegacySentenceFocus].topicId;
    if (isBasicsTopicId(topicId)) return { mode: "basics", detail: topicId };
  }
  return detail ? { mode, detail } : { mode };
}

export function getAppBase(): string {
  const env = (import.meta as { env?: { BASE_URL?: string } }).env;
  return normalizeBase(env?.BASE_URL ?? "/");
}

/** Restore a deep link after GitHub Pages' 404 fallback has loaded the app root. */
export function restoreStaticRoute(base = getAppBase()): void {
  if (typeof window === "undefined") return;
  const target = new URLSearchParams(window.location.search).get("__grammar_route");
  if (!target || !target.startsWith("/") || target.startsWith("//")) return;
  try {
    const url = new URL(target, window.location.origin);
    const scope = normalizeBase(base);
    if (url.origin !== window.location.origin || !(url.pathname.startsWith(scope) || url.pathname === scope.slice(0, -1))) return;
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  } catch { /* An invalid fallback URL must never stop the application loading. */ }
}

export function readCurrentRoute(base = getAppBase()): ParsedRoute {
  if (typeof window === "undefined") {
    return { locale: "en", mode: DEFAULT_PRACTICE_MODE, needsNormalize: false };
  }
  return parseAppRoute(window.location.pathname, base, window.location.search);
}

export function navigateAppRoute(
  locale: Locale,
  mode: PracticeMode,
  options?: { detail?: RouteDetail; replace?: boolean; base?: string; practice?: PracticeRouteOptions; historyState?: unknown },
): string {
  const base = options?.base ?? getAppBase();
  const nextHref = buildAppHref(locale, mode, base, options?.detail, options?.practice);
  if (typeof window !== "undefined") {
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    const [path, query = ""] = nextHref.split("?");
    const params = new URLSearchParams(window.location.search);
    PRACTICE_QUERY_KEYS.forEach(key => params.delete(key));
    new URLSearchParams(query).forEach((value, key) => params.set(key, value));
    const nextUrl = `${path}${params.size ? `?${params}` : ""}${window.location.hash}`;
    if (current !== nextUrl) {
      if (options?.replace) {
        window.history.replaceState(options.historyState ?? window.history.state ?? null, "", nextUrl);
      } else {
        window.history.pushState(options?.historyState ?? null, "", nextUrl);
      }
    }
  }
  return nextHref;
}

export function getRouteMeta(
  locale: Locale,
  mode: PracticeMode,
  detail?: RouteDetail,
): { title: string; description: string } {
  if (mode === "playbooks" && isPlaybookId(detail)) {
    const playbook = getPlaybookMetaById(detail)!;
    return {
      title: `${playbook.title[locale]} | Grammar Drill`,
      description: playbook.subtitle[locale],
    };
  }
  if (mode === "explorer" && isTenseId(detail)) {
    const label = TENSE_LABELS[detail];
    const guide = getTenseGuide(detail, locale);
    return locale === "en"
      ? {
          title: `${label} — Rules & Examples | Grammar Drill`,
          description: `${label}: ${guide.summary}`,
        }
      : {
          title: `${label} — Rumus & Contoh | Grammar Drill`,
          description: `${label}: ${guide.summary}`,
        };
  }

  if (mode === "basics" && isBasicsTopicId(detail)) {
    const label = BASICS_LABELS[detail];
    const sublabel = getBasicsSublabel(detail, locale);
    return locale === "en"
      ? {
          title: `${label} Quiz | Grammar Drill`,
          description: `Learn ${label} (${sublabel}) with visual grammar rules and interactive practice quizzes.`,
        }
      : {
          title: `Latihan ${label} | Grammar Drill`,
          description: `Pelajari ${label} (${sublabel}) dengan panduan visual dan kuis latihan interaktif.`,
        };
  }

  if (mode === "sentences" && detail === "combined") return locale === "en"
    ? { title: "Combined patterns | Grammar Drill", description: "Build sentences with two grammar patterns at a time." }
    : { title: "Gabungan Pola | Grammar Drill", description: "Susun kalimat dengan dua pola grammar sekaligus." };
  if (mode === "sentences" && detail === "mixed") {
    return locale === "en"
      ? {
          title: "Topic Shuffle — Sentence Practice | Grammar Drill",
          description: "Random sentence-building practice across 24 English grammar topics on Grammar Drill.",
        }
      : {
          title: "Acak Topik — Susun Kalimat | Grammar Drill",
          description: "Latihan susun kalimat acak lintas 24 topik grammar bahasa Inggris di Grammar Drill.",
        };
  }

  if (mode === "sentences" && isSentenceFocusId(detail)) {
    const focusItem = getSentenceFocusGroups(locale)
      .flatMap((group) => group.items)
      .find((item) => item.value === detail);
    if (focusItem) {
      return locale === "en"
        ? {
            title: `${focusItem.label} — Sentence Practice | Grammar Drill`,
            description: `${focusItem.sublabel}. Interactive English sentence building practice on Grammar Drill.`,
          }
        : {
            title: `${focusItem.label} — Susun Kalimat | Grammar Drill`,
            description: `${focusItem.sublabel}. Latihan menyusun kalimat bahasa Inggris interaktif di Grammar Drill.`,
          };
    }
  }

  const baseMeta = ROUTE_SEO[mode];
  return {
    title: baseMeta.title[locale],
    description: baseMeta.description[locale],
  };
}

export function getRouteStructuredData(
  locale: Locale,
  mode: PracticeMode,
  detail: RouteDetail | undefined,
  origin: string,
  base = "/",
) {
  const siteUrl = new URL(normalizeBase(base), origin).href;
  const toUrl = (targetMode: PracticeMode, targetDetail?: RouteDetail) =>
    new URL(buildAppHref(locale, targetMode, base, targetDetail), origin).href;
  const pageUrl = toUrl(mode, detail);
  const meta = getRouteMeta(locale, mode, detail);
  const homeLabel = locale === "en" ? "Home" : "Beranda";
  const breadcrumbs: BreadcrumbItem[] = [{ name: homeLabel, url: toUrl("sentences") }];
  let learningResourceType: string | undefined;

  if (mode === "explorer") {
    const hubLabel = locale === "en" ? "12 English Tenses" : "12 Tenses Bahasa Inggris";
    breadcrumbs.push({ name: hubLabel, url: toUrl("explorer") });
    learningResourceType = detail ? "Grammar Reference & Interactive Timeline" : "Interactive Grammar Explorer";
    if (isTenseId(detail)) {
      breadcrumbs.push({ name: TENSE_LABELS[detail], url: pageUrl });
    }
  } else if (mode === "playbooks") {
    breadcrumbs.push({ name: "Grammar Playbooks", url: toUrl("playbooks") });
    learningResourceType = detail ? "Real-Life Conversation Playbook" : "Conversation Playbooks Collection";
    if (isPlaybookId(detail)) {
      breadcrumbs.push({ name: getPlaybookMetaById(detail)!.title[locale], url: pageUrl });
    }
  } else if (mode === "basics") {
    const hubLabel = locale === "en" ? "Grammar Topics" : "Topik Grammar";
    breadcrumbs.push({ name: hubLabel, url: toUrl("basics") });
    learningResourceType = detail ? "Grammar Guide & Fill-in Practice" : "Mixed Grammar Practice";
    if (isBasicsTopicId(detail)) {
      breadcrumbs.push({ name: BASICS_LABELS[detail], url: pageUrl });
    }
  } else if (mode === "sentences" && isSentenceFocusId(detail)) {
    const hubLabel = locale === "en" ? "Sentence Builder" : "Susun Kalimat";
    const focusItem = getSentenceFocusGroups(locale)
      .flatMap((group) => group.items)
      .find((item) => item.value === detail);
    breadcrumbs.push({ name: hubLabel, url: toUrl("sentences") });
    if (detail === "combined") {
      breadcrumbs.push({ name: locale === "en" ? "Combined patterns" : "Gabungan Pola", url: pageUrl });
    } else if (detail === "mixed") {
      breadcrumbs.push({ name: locale === "en" ? "Topic shuffle" : "Acak Topik", url: pageUrl });
    } else if (focusItem) {
      breadcrumbs.push({ name: focusItem.label, url: pageUrl });
    }
    learningResourceType = "Interactive Sentence Builder";
  } else if (mode === "articles") {
    breadcrumbs.push({ name: "Reading Lab", url: pageUrl });
    learningResourceType = "Reading Grammar Analyzer";
  } else if (mode === "story") {
    breadcrumbs.push({ name: "Story Challenge", url: pageUrl });
    learningResourceType = "Guided Writing Practice";
  } else if (mode === "qa") {
    breadcrumbs.push({ name: "Chat & Q&A", url: pageUrl });
    learningResourceType = "Dialogue Practice";
  }

  return buildRouteStructuredData({
    locale,
    mode,
    siteUrl,
    pageUrl,
    title: meta.title,
    description: meta.description,
    breadcrumbs,
    learningResourceType,
  });
}

export function hasStaticGuide(mode: PracticeMode, detail?: RouteDetail): boolean {
  if (mode === "about" || mode === "privacy" || mode === "changelog") return false;
  return !detail || (mode !== "explorer" && mode !== "playbooks");
}

let pendingGuide: AbortController | undefined;

async function syncStaticGuide(locale: Locale, mode: PracticeMode, detail?: RouteDetail) {
  // The dev server and component tests do not serve prerendered documents.
  if (!import.meta.env?.PROD) return;
  pendingGuide?.abort();
  const current = document.getElementById("seo-guide");
  const path = buildAppHref(locale, mode, getAppBase(), detail);
  const matches = current?.dataset.path === path;
  if (current) current.hidden = !matches;
  document.body.classList.toggle("has-seo-guide", matches);
  if (matches || !hasStaticGuide(mode, detail)) return;

  const request = new AbortController();
  pendingGuide = request;
  try {
    const response = await fetch(path, { signal: request.signal });
    if (!response.ok) return;
    const html = await response.text();
    const page = new DOMParser().parseFromString(html, "text/html");
    const guide = page.getElementById("seo-guide");
    if (request.signal.aborted || guide?.dataset.path !== path) return;
    if (current) current.replaceWith(guide);
    else document.body.append(guide);
    document.body.classList.add("has-seo-guide");
  } catch {
    // Navigation can cancel this request. Offline practice remains available.
  }
}

export function applyRouteMeta(locale: Locale, mode: PracticeMode, detail?: RouteDetail): void {
  if (typeof document === "undefined") return;
  void syncStaticGuide(locale, mode, detail);
  const meta = getRouteMeta(locale, mode, detail);
  document.documentElement.lang = locale;
  document.title = meta.title;
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute("content", meta.description);
  if (typeof window === "undefined" || !window.location?.origin || typeof document.createElement !== "function" || !document.head) return;
  const base = getAppBase();
  const origin = base === "/" ? CANONICAL_ORIGIN : (window.location.origin || CANONICAL_ORIGIN);
  const siteUrl = new URL(base, origin).href;
  const canonicalRoute = getCanonicalRoute(mode, detail);
  const absolute = (targetLocale: Locale) => new URL(buildAppHref(targetLocale, canonicalRoute.mode, base, canonicalRoute.detail), origin).href;
  const pageUrl = absolute(locale);
  const upsertLink = (selector: string, attributes: Record<string, string>) => {
    let element = document.querySelector<HTMLLinkElement>(selector);
    if (!element) { element = document.createElement("link"); document.head.append(element); }
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  };
  const upsertMeta = (attr: "property" | "name", key: string, content: string) => {
    let element = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
    if (!element) { element = document.createElement("meta"); element.setAttribute(attr, key); document.head.append(element); }
    element.setAttribute("content", content);
  };
  upsertLink('link[rel="canonical"]', { rel: "canonical", href: pageUrl });
  for (const lang of ["en", "id", "x-default"] as const) {
    upsertLink(`link[rel="alternate"][hreflang="${lang}"]`, { rel: "alternate", hreflang: lang, href: absolute(lang === "id" ? "id" : "en") });
  }
  const ogImage = new URL("og-image.png", siteUrl).href;
  upsertMeta("property", "og:type", "website");
  upsertMeta("property", "og:locale", locale === "id" ? "id_ID" : "en_US");
  upsertMeta("property", "og:title", meta.title);
  upsertMeta("property", "og:description", meta.description);
  upsertMeta("property", "og:url", pageUrl);
  upsertMeta("property", "og:image", ogImage);
  upsertMeta("name", "twitter:card", "summary_large_image");
  upsertMeta("name", "twitter:title", meta.title);
  upsertMeta("name", "twitter:description", meta.description);
  upsertMeta("name", "twitter:image", ogImage);
  document.getElementById("grammar-drill-about-jsonld")?.remove();
  let schema = document.getElementById("grammar-drill-jsonld");
  if (!schema) {
    schema = document.createElement("script");
    schema.id = "grammar-drill-jsonld";
    schema.setAttribute("type", "application/ld+json");
    document.head.append(schema);
  }
  schema.textContent = JSON.stringify(getRouteStructuredData(locale, mode, detail, origin, base));
}
