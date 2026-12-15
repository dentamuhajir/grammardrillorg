import type { BasicsFilter } from "../grammar/basics/engine";
import type { LegacySentenceFocus } from "../grammar/topicCatalog";
import type { Locale } from "../i18n";
import { buildAppHref, getAppBase } from "../routing";

/** Canonical URL fallback for standalone practice components; App supplies SPA callbacks. */
export function openClozePractice(locale: Locale, topic: BasicsFilter) {
  window.location.assign(buildAppHref(locale, "basics", getAppBase(), topic === "all" ? undefined : topic));
}

export function openSentencePractice(locale: Locale, focus?: LegacySentenceFocus | "mixed" | "combined") {
  window.location.assign(buildAppHref(locale, "sentences", getAppBase(), focus));
}
