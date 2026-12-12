import { useEffect, useRef } from "react";
import type { BasicsTopicGuide } from "../grammar/basics/engine";
import type { GuideToken } from "../grammar/basics/guideVisuals";
import { useLocale } from "../i18n/LocaleContext";
import type { Locale } from "../i18n";

const TOKEN_LABELS: Record<Locale, Record<NonNullable<GuideToken["kind"]>, string>> = {
  id: {
    preposition: "Preposisi", gerund: "Gerund · V-ing", infinitive: "To-infinitive", continuous: "Continuous",
    error: "Bentuk kurang tepat", subject: "Subjek", verb: "Verb / kata bantu", object: "Objek / pelengkap",
    adverb: "Keterangan", wh: "Kata tanya", clause: "Klausa", connector: "Penghubung",
    condition: "Syarat", result: "Hasil / kejadian utama",
    determiner: "Penentu / jumlah", noun: "Kata benda", adjective: "Kata sifat",
    chunk: "Ungkapan",
  },
  en: {
    preposition: "Preposition", gerund: "Gerund · V-ing", infinitive: "To-infinitive", continuous: "Continuous",
    error: "Incorrect form", subject: "Subject", verb: "Verb / auxiliary", object: "Object / complement",
    adverb: "Adverbial", wh: "Question word", clause: "Clause", connector: "Connector",
    condition: "Condition", result: "Result / main clause",
    determiner: "Determiner / quantifier", noun: "Noun", adjective: "Adjective",
    chunk: "Expression",
  },
};

function HighlightedText({ tokens, locale }: { tokens: GuideToken[]; locale: Locale }) {
  const labels = TOKEN_LABELS[locale];
  return <>{tokens.map((token, i) => token.kind
    ? <mark key={i} title={labels[token.kind]} className={`guide-token guide-token-${token.kind}`}>{token.text}</mark>
    : <span key={i}>{token.text}</span>)}</>;
}

export function TopicGuide({
  guide,
  activeRuleIndices = [],
  scrollKey,
}: {
  guide: BasicsTopicGuide;
  activeRuleIndices?: number[];
  scrollKey?: string | number;
}) {
  const { locale, t } = useLocale();
  const labels = TOKEN_LABELS[locale];
  const firstActiveRef = useRef<HTMLElement | null>(null);
  const activeSet = new Set(activeRuleIndices);
  const firstActiveIdx = activeRuleIndices[0];
  const activeSignature = activeRuleIndices.join(",");

  useEffect(() => {
    if (firstActiveIdx === undefined) return;
    const el = firstActiveRef.current;
    if (!el || typeof el.scrollIntoView !== "function") return;
    const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" });
  }, [firstActiveIdx, activeSignature, scrollKey]);

  const visual = guide.rules.some(rule => rule.visual);
  const kinds = [...new Set(guide.rules.flatMap(rule => rule.visual
    ? [...rule.visual.formula, ...rule.visual.examples.flatMap(example => [...example.tokens,
      ...(example.groups?.flatMap(group => group.tokens) ?? [])])] : [])
    .flatMap(token => token.kind && token.kind !== "error" ? [token.kind] : []))];
  const defaultFormulaLabel = t({ en: "Formula", id: "Rumus" });
  const activeBadgeLabel = t({ en: "Active pattern", id: "Pola aktif" });
  return <div className={`sheet-content-stack topic-guide-stack${visual ? " topic-guide-visual" : ""}`}>
    <p className="note">{guide.summary}</p>
    {visual && <div className="guide-legend" aria-label={t({ en: "Color key", id: "Arti warna kata" })}>
      {kinds.map(kind => <span key={kind} className={`guide-token guide-token-${kind}`}>{labels[kind]}</span>)}
    </div>}
    <section className="topic-guide-section" aria-label={t({ en: "Rules and usage patterns", id: "Aturan dan pola penggunaan" })}>
      <h4 className="topic-guide-heading">{t({ en: "Rules & Usage Patterns", id: "Aturan & Pola Penggunaan" })}</h4>
      <div className="topic-guide-rules">
        {guide.rules.map((rule, index) => {
          const isActive = activeSet.has(index);
          const isFirstActive = index === firstActiveIdx;
          const formulaLabel = rule.visual?.formulaLabel ?? defaultFormulaLabel;
          const content = <>
            {rule.visual && <div className="guide-formula" aria-label={formulaLabel}>
              <span className="guide-formula-label">{formulaLabel}</span>
              <p><HighlightedText tokens={rule.visual.formula} locale={locale} /></p>
            </div>}
            <p className="guide-rule-detail">{rule.detail}</p>
            {rule.visual && <ul className="guide-comparisons" aria-label={t({ en: `Examples: ${rule.label}`, id: `Contoh: ${rule.label}` })}>
              {rule.visual.examples.map((example, i) => <li key={i} className={`guide-example guide-example-${example.status}`}>
                <span className="guide-example-status">
                  {example.status === "correct"
                    ? t({ en: "✓ Correct", id: "✓ Benar" })
                    : example.status === "incorrect"
                      ? t({ en: "✕ Incorrect", id: "✕ Kurang tepat" })
                      : t({ en: "Compare meaning", id: "Bandingkan makna" })}
                </span>
                {example.context && <p className="guide-example-context"><span>{t({ en: "Context: ", id: "Konteks: " })}</span>{example.context}</p>}
                {example.groups ? <div className="guide-clause-groups">
                  {example.groups.map((group, j) => <div className="guide-clause-group" key={j}>
                    <span className="guide-clause-label">{group.label}</span>
                    <p lang="en" className="guide-example-sentence"><HighlightedText tokens={group.tokens} locale={locale} /></p>
                  </div>)}
                </div> : <p lang="en" className="guide-example-sentence"><HighlightedText tokens={example.tokens} locale={locale} /></p>}
                <p className="guide-example-note">{example.note}</p>
              </li>)}
            </ul>}
          </>;
          const activeClass = isActive ? " is-active-pattern" : "";
          return rule.visual?.collapsible
            ? <details
                ref={isFirstActive ? (node) => { firstActiveRef.current = node; } : undefined}
                className={`topic-guide-rule-card guide-disclosure${activeClass}`}
                data-active-pattern={isActive ? "true" : undefined}
                open={isActive || undefined}
                key={rule.label}
              >
              <summary>
                <span className="guide-rule-title-row">
                  <span>{rule.label}</span>
                  {isActive && <span className="guide-active-badge">{activeBadgeLabel}</span>}
                </span>
                <span className="guide-disclosure-hint">{t({ en: "View comparison", id: "Buka perbandingan" })}</span>
              </summary>
              <div className="guide-rule-content">{content}</div>
            </details>
            : <div
                ref={isFirstActive ? (node) => { firstActiveRef.current = node; } : undefined}
                className={`topic-guide-rule-card${activeClass}`}
                data-active-pattern={isActive ? "true" : undefined}
                key={rule.label}
              >
              <div className="guide-rule-title-row">
                <strong>{rule.label}</strong>
                {isActive && <span className="guide-active-badge">{activeBadgeLabel}</span>}
              </div>
              <div className="guide-rule-content">{content}</div>
            </div>;
        })}
      </div>
    </section>
    {guide.examples.length > 0 && <section className="topic-guide-section" aria-label={t({ en: "Example sentences", id: "Contoh kalimat" })}>
      <h4 className="topic-guide-heading">{t({ en: "Example Sentences", id: "Contoh Kalimat" })}</h4>
      <ul className="topic-guide-examples">
        {guide.examples.map(ex => <li key={ex} className="topic-guide-example-item" lang="en">{ex}</li>)}
      </ul>
    </section>}
  </div>;
}
