import { sentenceVariants } from "./variants";
import type { Question } from "../types";
import { diffTokens, isPerfect, type DiffToken } from "./diff";
import { buildHint } from "./hints";
import { expandVariants, normalize, tokenize } from "./normalize";
import { resolveFocused } from "../focusedLocale";
import type { Locale } from "../../i18n";

export type { DiffToken } from "./diff";

export interface CheckResult {
  correct: boolean;
  /** A supported placement of the time phrase differs from the reference. */
  alternativeOrder?: boolean;
  /** token-level diff of the chosen variant against the answer */
  diff: DiffToken[];
  /** a single targeted hint (empty when correct) */
  hint: string;
  /** normalized correct answer, for display */
  normalizedAnswer: string;
  /** whether the user typed anything at all */
  empty: boolean;
}

/** Count matched tokens (for choosing the best variant). */
function matchScore(diff: DiffToken[]): number {
  return diff.reduce((n, d) => n + (d.op === "match" ? 1 : 0), 0);
}

/**
 * Check a user's answer against the question's correct sentence.
 * - Tolerant of case, spacing, punctuation, and contractions.
 * - Tries ambiguous contraction readings ('s = is/has) and keeps the best.
 * - Returns a word-level diff and one targeted hint when wrong.
 */
function focusedDiagnosticHint(q: Question, diff: DiffToken[], locale: Locale = "id"): string {
  const en = locale === "en";
  const base = resolveFocused(q.focused!, locale).explanation;
  const issues = diff.filter(d => d.op !== "match");
  if (!issues.length) return base;
  const missing = new Set(issues.filter(d => d.correct).map(d => d.correct));
  const moved = issues.map(d => d.user).find(word => word && missing.has(word));
  if (moved) {
    return en
      ? `${base} (Check word order: “${moved}” is in the wrong spot.)`
      : `${base} (Periksa urutan kata: posisi “${moved}” belum tepat.)`;
  }
  const first = issues[0];
  if (first.op === "missing" && first.correct === "not") {
    return en
      ? `${base} (Check the Negative label: add “not” after the auxiliary.)`
      : `${base} (Perhatikan label bentuk Negatif: tambahkan “not” setelah kata bantu.)`;
  }
  return base;
}

export function checkAnswer(q: Question, raw: string, locale: Locale = "id"): CheckResult {
  const canonical = checkReference(q, raw, locale);
  if (canonical.empty || canonical.correct) return canonical;
  for (const answer of q.answerVariants ?? []) {
    const result = checkReference({ ...q, answer }, raw, locale);
    if (result.correct) return result;
  }
  if (q.focused) {
    let closest = canonical;
    for (const answer of q.focused.alternatives) {
      const result = checkReference({ ...q, answer }, raw, locale);
      if (result.correct) return result;
      if (errorCount(result) < errorCount(closest)) closest = result;
    }
    return { ...closest, hint: focusedDiagnosticHint(q, closest.diff, locale) };
  }
  if (q.reasonClause) {
    const fronted = checkReference({ ...q, answer: q.reasonClause.frontedAnswer }, raw, locale);
    return fronted.correct || errorCount(fronted) < errorCount(canonical) ? fronted : canonical;
  }
  const relative = q.relativeClause;
  if (!relative) return canonical;
  let closest = canonical;
  let errors = errorCount(canonical);
  for (const clause of relative.alternatives) {
    const candidate = { ...q, answer: q.answer.replace(relative.clause, clause), relativeClause: { ...relative, clause } };
    const result = checkReference(candidate, raw, locale);
    if (result.correct) return result;
    const count = errorCount(result);
    if (count < errors) { closest = result; errors = count; }
  }
  return closest;
}

function errorCount(result: CheckResult): number {
  return result.diff.filter(token => token.op !== "match").length;
}

function checkReference(q: Question, raw: string, locale: Locale = "id"): CheckResult {
  const correctTokens = tokenize(normalize(q.answer));
  const trimmed = raw.trim();

  if (!trimmed) {
    return {
      correct: false,
      diff: correctTokens.map((t, i) => ({ op: "missing", correct: t, correctIndex: i })),
      hint: locale === "en"
        ? "Write your sentence first, then check your answer."
        : "Tulis kalimatmu terlebih dahulu, lalu periksa jawabannya.",
      normalizedAnswer: normalize(q.answer),
      empty: true,
    };
  }

  const userVariants = expandVariants(trimmed);
  const acceptedVariants = sentenceVariants(q);
  let best: DiffToken[] | null = null;
  let bestScore = -Infinity;
  let bestAccepted = acceptedVariants[0];
  for (const accepted of acceptedVariants) {
    const expectedTokens = tokenize(accepted);
    for (const variant of userVariants) {
      const userTokens = tokenize(variant);
      const d = diffTokens(userTokens, expectedTokens);
      const score = matchScore(d) - (userTokens.length - matchScore(d)) * 0.01;
      if (score > bestScore) {
        bestScore = score;
        bestAccepted = accepted;
        // Hints use roles from the reference sentence. Preserve those indices
        // even when the displayed diff uses a fronted time phrase.
        const timeLength = accepted !== acceptedVariants[0] ? tokenize(normalize(q.timeSignal!)).length : 0;
        best = d.map(token => ({ ...token, correctIndex: token.correctIndex === undefined ? undefined
          : timeLength ? token.correctIndex < timeLength
            ? correctTokens.length - timeLength + token.correctIndex
            : token.correctIndex - timeLength
          : token.correctIndex }));
      }
    }
  }

  const diff = best ?? [];
  const correct = isPerfect(diff) && diff.length === correctTokens.length;

  return {
    correct,
    alternativeOrder: correct && bestAccepted !== acceptedVariants[0] || undefined,
    diff,
    hint: correct ? "" : (q.focused ? resolveFocused(q.focused, locale).explanation : buildHint(q, diff, locale)),
    normalizedAnswer: bestAccepted,
    empty: false,
  };
}
