import { MANNER_ADVERBS } from "../grammar/data/verbs";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { checkAnswer, type CheckResult } from "../grammar/check";
import {
  displayCap,
  createQuestionCycle,
  quizCombinations,
  type MultiQuizFilter,
} from "../grammar/generator";
import {
  BASICS_LABELS,
  FORM_LABELS,
  MODE_LABELS,
  TENSE_LABELS,
  TENSE_ORDER,
} from "../grammar/labels";
import { implicitContextCue } from "../grammar/explanations";
import type { ClauseCues, Question } from "../grammar/types";
import { SentenceFilters } from "./SentenceFilters";
import { SentenceSidebar } from "./SentenceSidebar";
import { timePrepositionPatternLabel } from "../grammar/timePrepositionSentences";
import { adjectiveAdverbPatternLabel } from "../grammar/frequencySentences";
import { passiveVoicePatternLabel } from "../grammar/passiveVoiceSentences";
import { agreementPatternLabel } from "../grammar/agreementSentences";
import { participlePatternLabel } from "../grammar/participleSentences";
import { ellipsisPatternLabel } from "../grammar/ellipsisSentences";
import { transitionPatternLabel } from "../grammar/transitionSentences";
import { dependentPrepositionPatternLabel } from "../grammar/dependentPrepositionSentences";
import { collocationPatternLabel } from "../grammar/collocationSentences";
import { SentenceExplanation } from "./SentenceExplanation";
import { BottomSheet } from "./BottomSheet";
import { useSwipeCard } from "./useSwipeCard";
import { useFeedbackScroll } from "./useFeedbackScroll";
import { DiffView } from "../ui/DiffView";
import { BookIcon, SuccessBadge, LightbulbIcon } from "./FeedbackIcons";
import { SentencePlayback } from "./SentencePlayback";
import { VoiceInputBar } from "./VoiceInputBar";
import { loadPracticeMode, savePracticeMode, type SentencePracticeMode } from "../grammar/practiceMode";
import { sentenceTranslation, checkTranslationAnswer } from "../grammar/translation";
import { copySentenceFilter, getSentenceFocusGroups, matchingSentencePreset, selectSentenceFocus } from "../grammar/sentenceSettings";
import { loadSentenceSettings, saveSentenceSettings, type SentenceSettings } from "../grammar/sentencePreferences";
import { useAutoResizeTextarea } from "./useAutoResizeTextarea";
import { SwipeGuide } from "./SwipeGuide";
import { SentenceMaterial } from "./SentenceMaterial";
import { structureLabel, structurePatternLabel, usesStructureBank, type StructureFocus } from "../grammar/structureSentences";
import { getBasicsTopicGuide } from "../grammar/basics/topicGuidesEn";
import { TopicGuide } from "./TopicGuide";
import { modalSummary } from "../grammar/modalSentences";
import { GERUND_PATTERNS, gerundFamilyInfo, gerundGuide, gerundPatternLabel } from "../grammar/gerundSentences";
import { matchingGuideRuleIndices } from "../grammar/guidePatternMatch";
import { focusesForMixedLevel, mixedTopicLevelInfo } from "../grammar/topicCatalog";
import { resolveFocused } from "../grammar/focusedLocale";
import { useDesktopLayout } from "./useDesktopLayout";
import { SentenceStudyPanel, type SentenceStudyView } from "./SentenceStudyPanel";
import { ApplyPractice } from "./ApplyPractice";
import { sentenceApplyFocus } from "../grammar/applyPractice";
import type { BasicsFilter } from "../grammar/basics/engine";
import { sentencePracticeKey, usePracticeProgress, usePracticeQuestionKey, usePracticeState, usePracticeWorkspace } from "./PracticeWorkspace";

import { useLocale } from "../i18n/LocaleContext";
import type { Locale } from "../i18n";
import type { PracticeRouteOptions } from "../practiceRoutes";
import { combinedCount } from "../grammar/combinedPatterns";

const SHUFFLE_KEY = "grammar-drill.shuffle-sentence-cues.v1";
type RememberedSettings = SentenceSettings & { generalPracticeMode: SentencePracticeMode };

type CueChip = { text?: string; role: string };
const InsertCueContext = createContext<((word: string) => void) | undefined>(undefined);

function CueList({ chips, seed }: { chips: CueChip[]; seed?: number }) {
  const insertCue = useContext(InsertCueContext);
  const ordered = chips.filter((chip): chip is CueChip & { text: string } => Boolean(chip.text));
  const shown = [...ordered];
  if (seed !== undefined && shown.length > 1) {
    let state = seed;
    for (let i = shown.length - 1; i > 0; i--) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      const j = Math.floor(state / 0x100000000 * (i + 1));
      [shown[i], shown[j]] = [shown[j], shown[i]];
    }
    if (shown.every((chip, i) => chip === ordered[i])) {
      [shown[0], shown[1]] = [shown[1], shown[0]];
    }
  }
  return <ul className="cue-strip" lang="en">{shown.map((chip, i) =>
    <li key={i}>
      {i > 0 && <span className="plus" aria-hidden="true">+</span>}
      {insertCue && chip.text !== "?" && !chip.text.endsWith("→ ?")
        ? <button type="button" className={`chip chip-${chip.role}`}
            onMouseDown={event => event.preventDefault()}
            onClick={() => insertCue(chip.text)}>{chip.text}</button>
        : <span className={`chip chip-${chip.role}`}>{chip.text}</span>}
    </li>
  )}</ul>;
}

/** The chips shown as the puzzle prompt. */
function PromptChips({ q, seed }: { q: Question; seed?: number }) {
  const { t } = useLocale();
  if (q.mode === "passive") {
    return (
      <div className="prompt">
        <span className="prompt-label">
          {q.whWord
            ? t({ en: "Form a passive voice question with this question word, without the doer:", id: "Buat pertanyaan passive voice dengan kata tanya berikut, tanpa menyebut pelaku:" })
            : q.agentOmitted
              ? t({ en: "Rewrite this sentence in the passive voice, leaving out the doer:", id: "Ubah kalimat ini menjadi passive voice tanpa menyebut pelaku:" })
              : t({ en: "Rewrite this sentence in the passive voice:", id: "Ubah kalimat ini menjadi passive voice:" })}
        </span>
        <CueList seed={seed} chips={[
          { role: "wh", text: q.whWord },
          { role: "active", text: q.activePrompt },
          { role: "time", text: q.timeSignal },
        ]} />
        {seed !== undefined && !q.whWord && !q.timeSignal && <small className="prompt-label">
          {t({ en: "One cue: the full active sentence.", id: "Satu bahan berupa kalimat aktif utuh." })}
        </small>}
      </div>
    );
  }

  const subject = q.subjectQuestion ? `${displayCap(q.subject.text)} → ?` : displayCap(q.subject.text);
  const rawCue =
    q.mode === "nominal" ? q.complement?.text ?? "" : q.verb?.base ?? "";
  const replacesComp =
    q.mode === "nominal" && ["What", "Where", "How"].includes(q.whWord ?? "");
  const cue = replacesComp ? `${rawCue} → ?` : rawCue;
  const object = q.mode === "verbal" ? q.verb?.object : undefined;
  const replacesObject =
    q.whWord === "What" ||
    (q.whWord === "How" && MANNER_ADVERBS.has(object ?? ""));

  return <div className="prompt"><CueList seed={seed} chips={[
    { role: "wh", text: q.whWord },
    { role: "subject", text: subject },
    { role: "cue", text: cue },
    { role: "object", text: object && (replacesObject ? "?" : object) },
    { role: "time", text: q.timeSignal },
  ]} /></div>;
}

const PRAISE: Record<Locale, readonly string[]> = {
  en: ["Correct!", "Spot on!", "Well done!"],
  id: ["Benar!", "Tepat!", "Jawabanmu sesuai!"],
};

function RelativePrompt({ q, relative, seed }: { seed?: number; q: Question; relative: NonNullable<Question["relativeClause"]> }) {
  const { locale, t } = useLocale();
  const mainCues: ClauseCues = {
    wh: q.whWord, subject: relative.antecedent,
    verb: q.mode === "nominal" ? "be" : q.verb!.base,
    complement: q.mode === "passive" ? `by ${q.subject.text}` : q.complement?.text ?? q.verb?.object,
    time: q.timeSignal,
  };
  const rows = [
    { label: t({ en: "Main clause", id: "Kalimat utama" }), detail: [TENSE_LABELS[q.tense], MODE_LABELS[q.mode].split(" (")[0], FORM_LABELS[q.form].split(" (")[0]].join(" · "), cues: mainCues },
    { label: t({ en: "Relative clause", id: "Sisipan" }), detail: TENSE_LABELS[relative.tense], cues: relative.cues },
  ];
  return <ClausePrompt seed={seed} rows={rows} instruction={locale === "en"
    ? <>Combine into one sentence. Set off the extra information about <strong lang="en">{relative.antecedent}</strong> with two commas.</>
    : <>Rangkai satu kalimat. Apit informasi tambahan tentang <strong lang="en">{relative.antecedent}</strong> dengan dua koma.</>} />;
}

function ClauseChips({ cues, seed }: { cues: ClauseCues; seed?: number }) {
  return <CueList seed={seed} chips={cues.parts ?? [
    { text: cues.wh, role: "wh" },
    { text: cues.subject, role: "subject" },
    { text: cues.modal, role: "cue" },
    { text: cues.verb, role: "cue" },
    { text: cues.secondaryVerb, role: "cue" },
    { text: cues.recipient, role: "object" },
    { text: cues.complement, role: "object" },
    { text: cues.comparison, role: "object" },
    { text: cues.objectComplement, role: "object" },
    { text: cues.manner, role: "object" },
    { text: cues.place, role: "object" },
    { text: cues.time, role: "time" },
  ]} />;
}

function ClausePrompt({ rows, instruction, seed }: { seed?: number; rows: { label: string; detail: string; cues: ClauseCues }[]; instruction: ReactNode }) {
  const { t } = useLocale();
  return <section aria-label={t({ en: "Sentence cues", id: "Bahan kalimat" })} className="relative-prompt">
    <p>{instruction}</p>
    {rows.map(row => <section key={row.label} aria-label={row.label}>
      <header><strong>{row.label}</strong><small>{row.detail}</small></header>
      <ClauseChips seed={seed} cues={row.cues} />
    </section>)}
  </section>;
}

function filterSummary(f: MultiQuizFilter, locale: Locale = "id"): string {
  const en = locale === "en";
  const formsText = en ? `${f.forms.length} ${f.forms.length === 1 ? "form" : "forms"}` : `${f.forms.length} bentuk`;
  const allPatterns = en ? "All patterns" : "Semua pola";
  if (f.focus === "combined") {
    const selection = f.combined;
    const count = combinedCount(selection).toLocaleString(locale);
    const focus = selection?.primary ? [BASICS_LABELS[selection.primary], selection.partner && BASICS_LABELS[selection.partner],
      selection.modifier && (selection.modifier === "presentSimple" || selection.modifier === "pastSimple" ? TENSE_LABELS[selection.modifier] : selection.modifier)]
      .filter(Boolean).join(" + ") : en ? "Automatic" : "Otomatis";
    return en ? `Combined patterns · ${focus} · ${count} sentences` : `Gabungan Pola · ${focus} · ${count} kalimat`;
  }
  if (f.focus === "mixed") {
    const level = f.mixedLevel ?? "all";
    const count = focusesForMixedLevel(level).length;
    if (level === "all") return en ? `Topic shuffle · ${count} topics (Build sentences)` : `Acak Topik · ${count} topik (Susun kalimat)`;
    const label = mixedTopicLevelInfo(level).label[locale];
    return en ? `Topic shuffle · ${label} (${count} topics)` : `Acak Topik · ${label} (${count} topik)`;
  }
  if (f.focus === "agreement") return `Subject–Verb Agreement · ${agreementPatternLabel(f.focusPattern, locale)} · Present Simple · ${formsText}`;
  if (f.focus === "participles") return `Participles & Reduced Clauses · ${participlePatternLabel(f.focusPattern, locale)} · ${f.tenses.map(t => TENSE_LABELS[t]).join(" / ")}`;
  if (f.focus === "ellipsis") return `Ellipsis & Substitution · ${ellipsisPatternLabel(f.focusPattern, locale)} · ${f.tenses.map(t => TENSE_LABELS[t]).join(" / ")}`;
  if (f.focus === "dependentPrepositions") return `Dependent Prepositions · ${dependentPrepositionPatternLabel(f.focusPattern, locale)} · ${f.tenses.map(t => TENSE_LABELS[t]).join(" / ")} · ${formsText}`;
  if (f.focus === "transitions") return `Linking Words & Transitions · ${transitionPatternLabel(f.focusPattern, locale)} · ${f.tenses.map(t => TENSE_LABELS[t]).join(" / ")}`;
  if (f.focus === "collocations") return `Collocations & Natural Chunks · ${collocationPatternLabel(f.focusPattern, locale)} · ${f.tenses.map(t => TENSE_LABELS[t]).join(" / ")} · ${formsText}`;
  if (f.focus === "passiveVoice") return `Passive Voice · ${passiveVoicePatternLabel(f.focusPattern, locale)} · ${f.tenses.map(t => TENSE_LABELS[t]).join(" / ")} · ${formsText}`;
  if (f.focus === "inversion") return `Inversion & Emphasis · ${f.focusPattern === "negativeAdverbial" ? "Never / Rarely / Seldom" : f.focusPattern === "notOnly" ? "Not only … but also" : f.focusPattern === "cleftEmphasis" ? "It-cleft" : allPatterns} · ${f.tenses.map(t => TENSE_LABELS[t]).join(" / ")}`;
  if (f.focus === "nounClauses") return `Noun Clauses · ${f.focusPattern === "thatClause" ? "that-clause" : f.focusPattern === "whetherClause" ? "whether / if" : f.focusPattern === "whClause" ? "wh-clause" : allPatterns} · ${f.tenses.map(t => TENSE_LABELS[t]).join(" / ")} · ${formsText}`;
  if (f.focus === "phrasalVerbs") return `Phrasal Verbs · ${f.focusPattern === "separableNoun" ? "Separable + noun" : f.focusPattern === "separablePronoun" ? "Separable + pronoun" : f.focusPattern === "inseparable" ? "Inseparable" : allPatterns} · ${f.tenses.map(t => TENSE_LABELS[t]).join(" / ")} · ${formsText}`;
  if (f.focus === "determiners") return `Demonstratives & Other Determiners · ${f.focusPattern === "demonstrativeNear" ? "this / these" : f.focusPattern === "demonstrativeFar" ? "that / those" : allPatterns} · ${f.tenses.map(t => TENSE_LABELS[t]).join(" / ")} · ${formsText}`;
  if (f.focus === "questions") return `Question Formation \u00b7 ${f.tenses.map(t => TENSE_LABELS[t]).join(" / ")} \u00b7 ${f.focusPattern === "tagPositive" || f.focusPattern === "tagNegative" ? "Question tag" : f.focusPattern === "indirectWh" || f.focusPattern === "indirectYesNo" ? "Indirect question" : f.focusPattern ? "WH-question" : allPatterns}`;
  if (f.focus === "pronouns") return `Pronouns & Possessives \u00b7 ${f.focusPattern === "pronounSubject" ? "Subject pronoun" : f.focusPattern === "pronounObject" ? "Object pronoun" : f.focusPattern === "pronounPossessive" ? "Possessive determiner" : allPatterns} \u00b7 ${f.tenses.map(t => TENSE_LABELS[t]).join(" / ")} \u00b7 ${formsText}`;
  if (f.focus === "plurals") return `Singular & Plural · ${f.focusPattern === "nounSingular" ? "Singular" : f.focusPattern === "nounPlural" ? "Plural" : allPatterns} · ${f.tenses.map(t => TENSE_LABELS[t]).join(" / ")} · ${formsText}`;
  if (f.focus === "articles") return `Articles · ${f.focusPattern === "articleIndefinite" ? "a / an" : f.focusPattern === "articleDefinite" ? "the" : allPatterns} · Present Simple · ${formsText}`;
  if (f.focus === "timePrepositions") return `${en ? "Prepositions (Time & Place)" : "Preposisi (Waktu & Tempat)"} · ${timePrepositionPatternLabel(f.focusPattern, locale)} · ${f.tenses.map(t => TENSE_LABELS[t]).join(" / ")} · ${formsText}`;
  if (f.focus === "comparisons") return `Comparatives & Superlatives · ${f.focusPattern ?? allPatterns} · ${f.tenses.map(t => TENSE_LABELS[t]).join(" / ")} · ${formsText}`;
  if (f.focus === "gerundInfinitive") return `Gerund & To-infinitive · ${f.gerundFamily ? gerundFamilyInfo(f.gerundFamily, locale).label : (en ? "Mixed" : "Campuran")} · ${gerundPatternLabel(f.focusPattern, locale)} · ${f.tenses.map(t => TENSE_LABELS[t]).join(" / ")} · ${formsText}`;
  if (usesStructureBank(f.focus, f.focusPattern)) {
    const focus = f.focus as StructureFocus;
    const pattern = structurePatternLabel(focus, f.focusPattern, locale);
    return `${structureLabel(focus, locale)} · ${pattern} · ${f.tenses.map(t => TENSE_LABELS[t]).join(" / ")} · ${formsText}`;
  }
  if (f.focus === "modals") return `Modals · ${modalSummary(f, locale)} · Verbal · ${formsText}`;
  if (f.focus === "reasonClause") return `${en ? "Cause & reason" : "Sebab dan alasan"} · ${f.tenses.map(tense => TENSE_LABELS[tense]).join(" / ")}`;
  if (f.focus === "quantifiers" || f.focus === "conditionals") return `${f.focus === "quantifiers" ? "Quantifiers" : "If / Conditionals"} · ${f.focusPattern ?? allPatterns} · ${formsText}${f.focus === "quantifiers" ? ` · ${f.tenses.map(tense => TENSE_LABELS[tense]).join(" / ")}` : ""}`;
  const parts = [
    f.tenses.length === TENSE_ORDER.length ? (en ? "All tenses" : "Semua tense")
      : f.tenses.length === 1 ? TENSE_LABELS[f.tenses[0]] : (en ? `${f.tenses.length} tenses` : `${f.tenses.length} tense`),
    f.modes.length === 3 ? (en ? "All types" : "Semua jenis")
      : f.modes.length === 1 ? MODE_LABELS[f.modes[0]].replace(/\s*\(.*\)/, "") : (en ? `${f.modes.length} types` : `${f.modes.length} jenis`),
    f.forms.length === 4 ? (en ? "All forms" : "Semua bentuk")
      : f.forms.length === 1 ? FORM_LABELS[f.forms[0]].replace(/\s*\(.*\)/, "") : formsText,
  ];
  if (f.focus) parts.unshift(f.focus === "frequencyAdverbs" ? `Adjectives & Adverbs · ${adjectiveAdverbPatternLabel(f.focusPattern, locale)}` : "Relative clause");
  return parts.join(" · ");
}

export function SentencePractice({
  onExplore,
  initialFilter,
  onBack,
  routeFocus,
  routeActive,
  onFocusChange,
  onOpenTopic,
  routeOptions, onGuideChange, onBeforeSettingsChange,
}: {
  onExplore: (question: Question) => void;
  initialFilter?: MultiQuizFilter;
  onBack?: () => void;
  routeFocus?: MultiQuizFilter["focus"];
  routeActive?: boolean;
  onFocusChange?: (focus: MultiQuizFilter["focus"], settings?: PracticeRouteOptions) => void;
  onOpenTopic?: (topic: BasicsFilter) => void;
  routeOptions?: PracticeRouteOptions; onGuideChange?: (open: boolean) => void;
  onBeforeSettingsChange?: (settings: PracticeRouteOptions) => void;
}) {
  const { locale, t } = useLocale();
  const workspace = usePracticeWorkspace();
  const [initialSettings] = useState(() => {
    const saved = loadSentenceSettings();
    const generalPracticeMode = saved.filter.focus ? loadPracticeMode() : saved.practiceMode;
    if (routeOptions?.filter) return {
      filter: copySentenceFilter(routeOptions.filter), practiceMode: routeOptions.practiceMode ?? "arrange" as const,
      generalFilter: routeOptions.filter.focus ? saved.generalFilter : copySentenceFilter(routeOptions.filter),
      generalPracticeMode: routeOptions.filter.focus ? generalPracticeMode : routeOptions.practiceMode ?? "arrange" as const,
    };
    const requestedFocus = routeActive !== undefined ? routeFocus : saved.filter.focus;
    const remembered = workspace?.read<RememberedSettings>(`settings:${requestedFocus ?? "general"}`);
    if (!initialFilter && remembered) return { ...remembered, practiceMode: routeOptions?.practiceMode ?? remembered.practiceMode, generalFilter: saved.generalFilter, generalPracticeMode };
    if (initialFilter) {
      return {
        filter: copySentenceFilter(initialFilter),
        practiceMode: initialFilter.focus ? "arrange" as const : generalPracticeMode,
        generalPracticeMode,
        generalFilter: initialFilter.focus ? saved.generalFilter : copySentenceFilter(initialFilter),
      };
    }
    if (routeActive !== undefined) {
      if (routeFocus) {
        const focusedFilter =
          saved.filter.focus === routeFocus
            ? copySentenceFilter(saved.filter)
            : selectSentenceFocus(saved.filter, saved.generalFilter, routeFocus);
        return {
          filter: focusedFilter,
          practiceMode: "arrange" as const,
          generalPracticeMode,
          generalFilter: copySentenceFilter(saved.generalFilter),
        };
      }
      return {
        filter: copySentenceFilter(saved.generalFilter),
        practiceMode: routeOptions?.practiceMode ?? generalPracticeMode,
        generalPracticeMode,
        generalFilter: copySentenceFilter(saved.generalFilter),
      };
    }
    return { ...saved, generalPracticeMode };
  });
  const [filter, setFilter] = useState<MultiQuizFilter>(initialSettings.filter);
  const generalFilter = useRef(initialSettings.generalFilter);
  const generalPracticeMode = useRef(initialSettings.generalPracticeMode);
  const [practiceMode, setPracticeMode] = useState<SentencePracticeMode>(initialSettings.practiceMode);
  const scope = sentencePracticeKey(filter, practiceMode);
  const [source, setSource] = usePracticeState(scope, "source", () => {
    const next = createQuestionCycle(filter);
    return { next, question: next(), seed: Math.floor(Math.random() * 0x100000000) };
  });
  const question = source.question;
  const applicationKey = usePracticeQuestionKey(question);
  const [input, setInput] = usePracticeState(scope, "input", "");
  const [storedResult, setResult] = usePracticeState<CheckResult | null>(scope, "result", null);
  const [revealed, setRevealed] = usePracticeState(scope, "revealed", false);
  const [, recordSession] = usePracticeProgress();
  const { feedbackRef, scrollToFeedback } = useFeedbackScroll();
  const celebratedQuestion = useRef<Question | null>(null);
  const successAudio = useRef<HTMLAudioElement>(null);
  const incorrectAudio = useRef<HTMLAudioElement>(null);
  const [praise, setPraise] = usePracticeState(scope, "praise", "");
  const [shuffle, setShuffle] = useState(() => {
    try { return localStorage.getItem(SHUFFLE_KEY) === "true"; }
    catch { return false; }
  });
  function changeShuffle(enabled: boolean) {
    setShuffle(enabled);
    try { localStorage.setItem(SHUFFLE_KEY, String(enabled)); }
    catch { /* Keep the choice for this session. */ }
  }
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [materialOpen, setMaterialOpen] = useState(false);
  const desktop = useDesktopLayout();
  const [studyOpen, setStudyOpen] = usePracticeState(scope, "studyOpen", false);
  const [studyView, setStudyView] = usePracticeState<SentenceStudyView>(scope, "studyView", "material");
  const [materialRequested, setMaterialRequested] = usePracticeState(scope, "materialRequested", false);
  const studyOpenButton = useRef<HTMLButtonElement>(null);
  const activePracticeMode: SentencePracticeMode = locale === "en" && practiceMode === "translate" ? "arrange" : practiceMode;
  const result = storedResult ? { ...storedResult, hint: (activePracticeMode === "translate"
    ? checkTranslationAnswer(question, input) : checkAnswer(question, input, locale)).hint } : null;
  const arrange = activePracticeMode === "arrange";
  const hasWordCues = activePracticeMode !== "translate";
  const questionSeed = source.seed;
  const seed = hasWordCues && shuffle && filter.focus !== "combined" ? questionSeed : undefined;
  const [hasIncorrectAttempt, setHasIncorrectAttempt] = usePracticeState(scope, "attempted", false);
  const answerRef = useAutoResizeTextarea(input);
  const relative = question.relativeClause;
  const reason = question.reasonClause;
  const focused = question.focused ? resolveFocused(question.focused, locale) : undefined;
  const focusLabel = relative ? "Relative clause" : reason ? t({ en: "Cause & reason", id: "Sebab dan alasan" }) : focused?.label;
  // Page heading names the chosen focus so each route has its own H1 (also for search engines).
  const routeFocusTitle = filter.focus
    ? getSentenceFocusGroups(locale).flatMap(group => group.items).find(item => item.value === filter.focus)?.label
    : undefined;
  const practiceTitle = t({ en: "Sentence practice", id: "Latihan kalimat" });
  const pageTitle = routeFocusTitle ? `${routeFocusTitle} · ${practiceTitle}` : practiceTitle;
  const activeFocus = filter.focus === "mixed" ? (question.mixedFocus as MultiQuizFilter["focus"]) : filter.focus;
  const structureFocus = usesStructureBank(activeFocus, filter.focusPattern) ? activeFocus as StructureFocus : undefined;
  const gerundGuideSelection = activeFocus === "gerundInfinitive"
    ? (() => {
        const explicitPattern = filter.focusPattern;
        const patternFamily = explicitPattern
          ? GERUND_PATTERNS.find(p => p.value === explicitPattern)?.family
          : undefined;
        return { gerundFamily: filter.gerundFamily ?? patternFamily };
      })()
    : undefined;
  const focusGuide = structureFocus
    ? getBasicsTopicGuide(structureFocus === "relativeClause" ? "relatives" : structureFocus === "reasonClause" ? "conjunctions" : structureFocus, locale)
    : activeFocus === "gerundInfinitive" ? gerundGuide(gerundGuideSelection, locale)
    : activeFocus === "comparisons" ? getBasicsTopicGuide("comparatives", locale)
    : activeFocus === "agreement" ? getBasicsTopicGuide("agreement", locale)
    : activeFocus === "participles" ? getBasicsTopicGuide("participles", locale)
    : activeFocus === "ellipsis" ? getBasicsTopicGuide("ellipsis", locale)
    : activeFocus === "transitions" ? getBasicsTopicGuide("transitions", locale)
    : activeFocus === "dependentPrepositions" ? getBasicsTopicGuide("dependentPrepositions", locale)
    : activeFocus === "collocations" ? getBasicsTopicGuide("collocations", locale)
    : activeFocus === "passiveVoice" ? getBasicsTopicGuide("passiveVoice", locale)
    : activeFocus === "inversion" ? getBasicsTopicGuide("inversion", locale)
    : activeFocus === "nounClauses" ? getBasicsTopicGuide("nounClauses", locale)
    : activeFocus === "phrasalVerbs" ? getBasicsTopicGuide("phrasalVerbs", locale)
    : activeFocus === "determiners" ? getBasicsTopicGuide("determiners", locale)
    : activeFocus === "questions" ? getBasicsTopicGuide("questions", locale)
    : activeFocus === "pronouns" ? getBasicsTopicGuide("pronouns", locale)
    : activeFocus === "plurals" ? getBasicsTopicGuide("plurals", locale)
    : activeFocus === "articles" ? getBasicsTopicGuide("articles", locale)
    : activeFocus === "timePrepositions" ? getBasicsTopicGuide("prepositions", locale)
    : activeFocus === "modals" ? getBasicsTopicGuide("modals", locale)
    : activeFocus === "conditionals" ? getBasicsTopicGuide("conditionals", locale)
    : activeFocus === "quantifiers" ? getBasicsTopicGuide("quantifiers", locale)
    : activeFocus === "frequencyAdverbs" ? getBasicsTopicGuide("adjectives", locale)
    : activeFocus === "relativeClause" ? getBasicsTopicGuide("relatives", locale)
    : activeFocus === "reasonClause" ? getBasicsTopicGuide("conjunctions", locale) : undefined;
  const translation = activePracticeMode === "translate" ? sentenceTranslation(question) : null;
  const relativeFeedback = relative && <p className="basics-explanation">
    {locale === "en" ? (
      <><strong lang="en">{relative.pronoun}</strong> refers to <strong lang="en">{relative.antecedent}</strong>, the {relative.pronoun === "who" ? "person" : "thing"} described in the relative clause.</>
    ) : (
      <><strong lang="en">{relative.pronoun}</strong> merujuk pada <strong lang="en">{relative.antecedent}</strong>, {relative.pronoun === "who" ? "orang" : "benda"} yang dijelaskan dalam sisipan.</>
    )}
  </p>;
  const acceptedClause = result?.correct && relative?.alternatives.find(clause => result.normalizedAnswer.includes(clause.toLowerCase()));
  const fronted = result?.correct && reason && result.normalizedAnswer.startsWith("because ");
  const reviewed = fronted ? { ...question, answer: reason.frontedAnswer } : acceptedClause && relative ? { ...question, answer: question.answer.replace(relative.clause, acceptedClause),
    relativeClause: { ...relative, clause: acceptedClause } } : result?.correct && question.focused?.analysis
      ? { ...question, answer: result.normalizedAnswer } : question;

  const next = useCallback(() => {
    onGuideChange?.(false);
    setSource(current => ({ ...current, question: current.next(), seed: Math.floor(Math.random() * 0x100000000) }));
    setInput("");
    setResult(null);
    setRevealed(false);
    setPraise("");
    setGuideOpen(false);
    setMaterialOpen(false);
    setStudyOpen(false);
    setStudyView("material");
    setMaterialRequested(false);
    setHasIncorrectAttempt(false);
  }, [onGuideChange, setSource, setInput, setResult, setRevealed, setPraise, setStudyOpen, setStudyView, setMaterialRequested, setHasIncorrectAttempt]);

  const solved = revealed || result?.correct === true;
  function insertCue(word: string) {
    const field = answerRef.current;
    if (!field || solved) return;
    const start = field.selectionStart;
    const end = field.selectionEnd;
    const before = field.value.slice(0, start);
    const after = field.value.slice(end);
    const prefix = before && !/[\s([{]$/.test(before) ? " " : "";
    const suffix = after && !/^[\s.,!?;:)\]}]/.test(after) ? " " : "";
    field.setRangeText(prefix + word + suffix, start, end, "end");
    field.focus();
    const caret = start + prefix.length + word.length;
    field.setSelectionRange(caret, caret);
    setInput(field.value);
    if (result) setResult(null);
    setPraise("");
  }
  const showBadges = arrange || solved;
  const showFormBadges = activePracticeMode !== "translate" || solved;

  function openMaterial() {
    onGuideChange?.(true);
    if (desktop) {
      setStudyOpen(true);
      setStudyView("material");
      setMaterialRequested(true);
    } else setMaterialOpen(true);
  }

  const previousRouteGuide = useRef(false);
  useEffect(() => {
    if (routeOptions?.view === "guide") {
      setStudyView("material"); setMaterialRequested(true);
      setStudyOpen(desktop); setMaterialOpen(!desktop);
    } else if (previousRouteGuide.current) { setStudyOpen(false); setMaterialOpen(false); }
    previousRouteGuide.current = routeOptions?.view === "guide";
  }, [routeOptions?.view, desktop, scope]);

  function openGuide() {
    if (desktop) {
      setStudyOpen(true);
      setStudyView("analysis");
    } else setGuideOpen(true);
  }

  // An open mobile sheet becomes a supporting pane when the window grows.
  // Shrinking the window never opens a modal automatically.
  useEffect(() => {
    if (!desktop || (!materialOpen && !guideOpen)) return;
    setStudyOpen(true);
    setStudyView(guideOpen ? "analysis" : "material");
    setMaterialRequested(materialOpen);
    setMaterialOpen(false);
    setGuideOpen(false);
  }, [desktop, materialOpen, guideOpen]);

  const activeGuidePattern = activeFocus === "modals"
    ? (filter.modalPattern ?? (solved ? question.focused?.pattern : undefined))
    : (filter.focusPattern ?? (solved ? (question.focused?.pattern ?? relative?.pronoun) : undefined));
  const activeGuideRuleIndices = focusGuide && activeFocus && activeFocus !== "mixed" && activeFocus !== "combined"
    ? matchingGuideRuleIndices(activeFocus, activeGuidePattern, focusGuide.rules)
    : [];
  const guideScrollKey = `${activeFocus ?? ""}:${activeGuidePattern ?? ""}:${materialOpen ? 1 : 0}:${studyOpen ? 1 : 0}:${studyView}`;
  const material = (focused?.analysis || relative || reason) && focusGuide
    ? <TopicGuide guide={focusGuide} activeRuleIndices={activeGuideRuleIndices} scrollKey={guideScrollKey} />
    : focused ? <p className="note">{focused.explanation}</p>
    : <SentenceMaterial question={reviewed} solved={solved} attempted={hasIncorrectAttempt}
      onExplore={selected => { setMaterialOpen(false); onExplore(selected); }} />;
  const explanation = <SentenceExplanation key={applicationKey} question={reviewed} solved={solved}
    onExplore={() => { setGuideOpen(false); onExplore(question); }} />;
  const hideStudyMaterial = !solved && (question.focused
    ? !question.focused.analysis || !focusGuide
    : (relative || reason) ? !focusGuide
    : activePracticeMode !== "arrange" && !materialRequested);

  const check = useCallback(() => {
    if (solved) {
      next();
      return;
    }
    const r = activePracticeMode === "translate" ? checkTranslationAnswer(question, input) : checkAnswer(question, input, locale);
    if (r.empty) {
      setResult(r);
      return;
    }
    setResult(r);
    scrollToFeedback();
    recordSession({ type: r.correct ? "correct" : "incorrect", question });
    if (!r.correct) {
      setHasIncorrectAttempt(true);
      successAudio.current?.pause();
      const audio = incorrectAudio.current;
      if (audio) {
        audio.currentTime = 0;
        // Audio may be blocked by the browser; keep answer feedback working.
        void audio.play().catch(() => {});
      }
    }
    if (r.correct && celebratedQuestion.current !== question) {
      celebratedQuestion.current = question;
      const praisePool = PRAISE[locale];
      setPraise(praisePool[Math.floor(Math.random() * praisePool.length)]);
      incorrectAudio.current?.pause();
      const audio = successAudio.current;
      if (audio) {
        audio.currentTime = 0;
        // Audio may be blocked by the browser; keep answer feedback working.
        void audio.play().catch(() => {});
      }
    }
  }, [activePracticeMode, input, locale, next, question, solved, recordSession, setResult, setHasIncorrectAttempt, setPraise, scrollToFeedback]);

  function selectPracticeMode(mode: SentencePracticeMode, rememberGeneral = true) {
    setPracticeMode(mode);
    if (rememberGeneral) generalPracticeMode.current = mode;
    savePracticeMode(generalPracticeMode.current);
  }

  useEffect(() => {
    if (!routeActive) return;
    if (!routeOptions?.filter && filter.focus === routeFocus && !routeOptions?.practiceMode) return;
    const remembered = workspace?.read<RememberedSettings>(`settings:${routeFocus ?? "general"}`);
    const nextFilter = routeOptions?.filter ?? remembered?.filter ?? (routeFocus
      ? selectSentenceFocus(filter, generalFilter.current, routeFocus)
      : copySentenceFilter(generalFilter.current));
    const nextMode: SentencePracticeMode = routeOptions?.practiceMode ?? (routeOptions?.filter ? "arrange" : remembered?.practiceMode ?? (routeFocus ? "arrange" : generalPracticeMode.current));
    if (!nextFilter.focus) { generalFilter.current = copySentenceFilter(nextFilter); generalPracticeMode.current = nextMode; }
    setFilter(nextFilter);
    if (nextMode !== practiceMode) {
      setPracticeMode(nextMode);
    }
    if (routeOptions?.view !== "guide") setMaterialOpen(false);
    setGuideOpen(false);
    setFiltersOpen(false);
  }, [routeActive, routeFocus, routeOptions?.filter, routeOptions?.practiceMode]);

  useEffect(() => {
    workspace?.write<RememberedSettings>(`settings:${filter.focus ?? "general"}`, {
      filter, practiceMode, generalFilter: generalFilter.current, generalPracticeMode: generalPracticeMode.current,
    });
  }, [workspace, filter, practiceMode]);

  function applyFilter(selected: MultiQuizFilter, mode: SentencePracticeMode, general?: MultiQuizFilter, nextShuffle?: boolean) {
    onBeforeSettingsChange?.({ filter, practiceMode });
    const activeFilter = mode === "arrange" ? selected : { ...selected, focus: undefined };
    if (!activeFilter.focus || activeFilter.focus === "relativeClause" && !usesStructureBank(activeFilter.focus, activeFilter.focusPattern)) generalFilter.current = { ...activeFilter, focus: undefined, focusPattern: undefined };
    else if (general && quizCombinations(general).length) generalFilter.current = general;
    saveSentenceSettings({ filter: activeFilter, generalFilter: generalFilter.current, practiceMode: mode });
    setFilter(activeFilter);
    selectPracticeMode(mode, !activeFilter.focus);
    if (typeof nextShuffle === "boolean") changeShuffle(nextShuffle);
    onFocusChange?.(activeFilter.focus, { filter: activeFilter, practiceMode: mode });
    setGuideOpen(false);
    setMaterialOpen(false);
    setFiltersOpen(false);
  }

  function skip() {
    recordSession({ type: "skipped", question });
    next();
  }

  function selectSidebarFilter(selected: MultiQuizFilter, mode: SentencePracticeMode, general: MultiQuizFilter) {
    const remembered = selected.focus && selected.focus !== filter.focus
      ? workspace?.read<RememberedSettings>(`settings:${selected.focus}`) : undefined;
    applyFilter(remembered?.filter ?? selected, remembered?.practiceMode ?? mode, general);
  }

  const { swipeHandlers, cardStyle, cardClass, swipeDirection, swipeProgress, swipeBlocked } = useSwipeCard({
    animated: true,
    questionKey: applicationKey,
    canSkip: !input.trim() || solved,
    onSwipeLeft: skip,
    onSwipeRight: openMaterial,
  });

  const fullSummary = activePracticeMode === "context"
    ? t({ en: "Context · tense and sentence type hidden", id: "Konteks · tense dan jenis kalimat disembunyikan" })
    : `${!filter.focus ? `${matchingSentencePreset(filter, locale)?.label ?? t({ en: "Custom", id: "Kustom" })} · ` : ""}${filterSummary(filter, locale)}${activePracticeMode === "translate" ? t({ en: " · Translate", id: " · Terjemahkan" }) : ""}`;

  return (
    <>
      <audio ref={successAudio} src={new URL("../assets/sentence-success.mp3", import.meta.url).href} preload="auto" />
      <audio ref={incorrectAudio} src={new URL("../assets/sentence-incorrect.mp3", import.meta.url).href} preload="auto" />
      {onBack && <button type="button" className="inline-popup-link" onClick={onBack}>{t({ en: "← Back to Practice", id: "← Kembali ke Practice" })}</button>}

      <section className="sentence-workspace" aria-label={t({ en: "Sentence practice", id: "Latihan kalimat" })}>
      {desktop && <SentenceSidebar
        filter={filter}
        generalFilter={generalFilter.current}
        practiceMode={activePracticeMode}
        generalPracticeMode={generalPracticeMode.current}
        summaryText={fullSummary}
        onSelect={selectSidebarFilter}
        onOpenSettings={() => setFiltersOpen(true)}
        onOpenTopic={onOpenTopic}
      />}
      <div className="sentence-practice-column">
      <div className="sentence-workspace-toolbar">
      {desktop ? <h1 className="sentence-question-title">{pageTitle}</h1> : <><h1 className="visually-hidden">{pageTitle}</h1><button
        type="button"
        className="filter-pill-bar"
        onClick={() => setFiltersOpen(true)}
      >
        <span className="filter-toggle-text">
          <span className="filter-toggle-label">{t({ en: "Practice settings", id: "Pengaturan latihan" })}</span>
          <span className="filter-toggle-summary">{fullSummary}</span>
        </span>
        <span className="filter-pill-action">{t({ en: "Change", id: "Ubah" })}</span>
      </button></>}
      </div>

      <div className="swipe-card-surface" {...(desktop ? {} : swipeHandlers)}>
        <main
          key={scope}
          className={`card ${cardClass || "content-swap-enter"}`}
          style={cardStyle}
        >
          <div className="sentence-exercise-header">
          <div className="tags">
            {focusLabel && ((question.focused?.analysis || relative || reason) && focusGuide ? <button type="button" className="tag tag-tense tag-clickable"
              onClick={openMaterial} title={t({ en: "Open focus guide", id: "Buka materi fokus latihan" })}>{focusLabel}</button>
              : <span className="tag tag-tense">{focusLabel}</span>)}
            {showBadges && !focusLabel && (
              <button
                type="button"
                className="tag tag-tense tag-clickable"
                onClick={openMaterial}
                title={t({ en: "Open tense & pattern guide", id: "Buka materi tense dan pola kalimat" })}
              >
                {TENSE_LABELS[question.tense]}
              </button>
            )}
            {showBadges && !focusLabel && (
              <span className="tag tag-mode">
                {MODE_LABELS[question.mode].replace(/\s*\(.*\)/, "")}
              </span>
            )}
            {showFormBadges && !focusLabel && (
              <span className="tag tag-form">
                {FORM_LABELS[question.form].replace(/\s*\(.*\)/, "")}
              </span>
            )}
            {showBadges && question.rare && (
              <span className="tag tag-rare">{t({ en: "⚠ rarely used", id: "⚠ jarang digunakan" })}</span>
            )}

          </div>
          </div>

          {activePracticeMode === "context" && (
            <p className="implicit-context-box">
              <strong>{implicitContextCue(question, locale)}</strong>
            </p>
          )}

          {question.combinedPatterns && (solved || (result && !result.empty) ? <p className="basics-context"><strong>{question.combinedPatterns.join(" · ")}</strong></p> : <details key={question.answer} className="basics-context">
            <summary>{t({ en: "Show patterns", id: "Lihat pola" })}</summary>
            <p>{question.combinedPatterns.join(" · ")}</p>
          </details>)}
          {focused?.context && <p className="basics-context"><strong>{t({ en: "Context: ", id: "Konteks: " })}</strong>{focused.context}</p>}
          <InsertCueContext.Provider value={arrange && !solved ? insertCue : undefined}>
          {focused ? <ClausePrompt seed={seed} instruction={focused.instruction} rows={focused.rows} /> : reason ? <ClausePrompt seed={seed} instruction={locale === "en"
            ? <>Connect the event and its reason using <strong lang="en">because</strong>.</>
            : <>Hubungkan kejadian dan alasannya dengan <strong lang="en">because</strong>.</>} rows={[
            { label: t({ en: "Event", id: "Kejadian" }), detail: TENSE_LABELS[question.tense], cues: { subject: question.subject.text, verb: question.verb!.base, complement: question.verb!.object } },
            { label: t({ en: "Reason", id: "Alasan" }), detail: TENSE_LABELS[question.tense], cues: reason.cues },
          ]} /> : relative ? <RelativePrompt seed={seed} q={question} relative={relative} /> : activePracticeMode === "translate" ? <section className="translation-prompt" aria-label="Terjemahkan ke bahasa Inggris">
            <p className="basics-prompt" lang="id">
              {translation?.text ?? "Terjemahan soal ini belum tersedia. Lewati soal untuk melanjutkan latihan."}
            </p>
            <p className="note">{translation?.context ?? implicitContextCue(question, locale)}</p>
            <p className="note">Gunakan {question.mode === "nominal" ? "be" : question.verb?.base} sesuai konteks kalimat.</p>
          </section> : <PromptChips q={question} seed={seed} />}
          </InsertCueContext.Provider>

          <div className="sentence-answer-block">
            <label className="sentence-answer-label" htmlFor="sentence-answer">{t({ en: "Your answer", id: "Jawaban Anda" })}</label>
            <form className={`qa-composer sentence-composer ${result && !result.empty ? result.correct ? "is-correct" : "is-incorrect" : ""}`}
              onSubmit={event => { event.preventDefault(); check(); }}>
              <textarea
                ref={answerRef}
                rows={2}
                wrap="soft"
                value={input}
                id="sentence-answer"
                aria-label={t({ en: "Your answer", id: "Jawabanmu" })}
                placeholder={t({ en: "Write the sentence in English…", id: "Tulis kalimat dalam bahasa Inggris…" })}
                readOnly={solved}
                aria-invalid={Boolean(result && !result.correct && !result.empty)}
                aria-describedby={result?.empty ? "sentence-empty-error" : undefined}
                spellCheck={false}
                autoComplete="off"
                autoCapitalize="off"
                onChange={(e) => {
                  setInput(e.target.value);
                  if (result) setResult(null);
                  setPraise("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    check();
                  }
                }}
              />
              {!solved && <div className="qa-composer-tools">
                <VoiceInputBar
                compact
                value={input}
                disabled={solved}
                onChange={(nextVal) => {
                  setInput(nextVal);
                  if (result) setResult(null);
                  setPraise("");
                }}
                />
                {desktop && <button type="button" className="sentence-skip-action" disabled={Boolean(input.trim())}
                  onClick={skip}>{t({ en: "Skip", id: "Lewati soal" })}</button>}
                <button type="submit" className="btn btn-primary qa-send" title={t({ en: "Check answer", id: "Periksa jawaban" })}>
                  <span lang="en">Check</span>
                </button>
              </div>}
            </form>
          </div>

          {result?.correct && (
            <div ref={feedbackRef} className="feedback feedback-ok" role="status">
              <span className="feedback-title">
                <SuccessBadge />
                <span>{praise}</span>
              </span>
              <SentencePlayback text={question.focused || activePracticeMode === "translate" ? input.trim() : reviewed.answer} question={question.focused ? undefined : reviewed} />
              {focused && <p className="basics-explanation">{focused.explanation}</p>}
              {relativeFeedback}
              {reason && <p className="basics-explanation">
                {locale === "en" ? (
                  <><strong lang="en">Because {reason.clause}</strong> explains why the event happened.{fronted && !input.includes(",") && " When the reason clause comes first, add a comma before the main clause."}</>
                ) : (
                  <><strong lang="en">Because {reason.clause}</strong> menjelaskan mengapa kejadian itu terjadi.{fronted && !input.includes(",") && " Saat alasan ditulis di awal, tambahkan koma sebelum klausa utama."}</>
                )}
              </p>}
              {relative && input.split(",").length < 3 && <p className="basics-explanation">
                {t({
                  en: "The word order is right. In writing, set off the relative clause with two commas as shown above.",
                  id: "Susunan katanya tepat. Saat menulis, apit sisipan dengan dua koma seperti pada contoh di atas.",
                })}
              </p>}
              {result.alternativeOrder && (
                <p className="basics-explanation">
                  {t({
                    en: "Placing the time expression at the start of the sentence is also accepted. Above is the reference order.",
                    id: "Letak keterangan waktu di awal kalimat juga diterima. Di atas adalah susunan acuan.",
                  })}
                </p>
              )}
              {(!question.focused || question.focused.analysis) && <button
                type="button"
                className="inline-popup-link"
                onClick={openGuide}
              >
                <BookIcon />
                <span>{t({ en: "View analysis & sentence parts →", id: "Lihat analisis & bagian kalimat →" })}</span>
              </button>}
            </div>
          )}

          {!revealed && result && !result.correct && !result.empty && (
            <div ref={feedbackRef} className="feedback feedback-bad" role="status">
              <strong className="feedback-title">{t({ en: "Not quite — try again.", id: "Belum tepat — coba lagi." })}</strong>
              <DiffView diff={result.diff} />
              {question.combinedPatterns && <p>{focused?.explanation}</p>}
            </div>
          )}

          {result?.empty && (
            <p id="sentence-empty-error" className="hint hint-plain" role="status">
              {t({ en: "Write your sentence first, then check your answer.", id: "Tulis kalimatmu terlebih dahulu, lalu periksa jawabannya." })}
            </p>
          )}

          {revealed && !result?.correct && (
            <div ref={feedbackRef} className="feedback feedback-reveal" role="status">
              <strong className="feedback-title">{t({ en: "Suggested answer", id: "Saran jawaban" })}</strong>
              <SentencePlayback text={question.answer} question={question.focused ? undefined : question} />
              {focused && <p className="basics-explanation">{focused.explanation}</p>}
              {relativeFeedback}
              {(!question.focused || question.focused.analysis) && <button
                type="button"
                className="inline-popup-link"
                onClick={openGuide}
              >
                <BookIcon />
                <span>{t({ en: "View answer analysis →", id: "Lihat analisis jawaban →" })}</span>
              </button>}
            </div>
          )}

          {!solved && hasIncorrectAttempt && <button type="button" className="inline-popup-link show-answer-action"
            onClick={() => { recordSession({ type: "revealed", question }); setRevealed(true); scrollToFeedback(); }}>{t({ en: "Show answer", id: "Lihat jawaban" })}</button>}
          {solved && <div className="actions">
            <button type="button" className="btn btn-primary" onClick={next}>{t({ en: "Next exercise →", id: "Soal berikutnya →" })}</button>
            <ApplyPractice key={applicationKey} sessionKey={applicationKey} focus={sentenceApplyFocus(question)} />
          </div>}

        </main>
        {!desktop && <SwipeGuide direction={swipeDirection} progress={swipeProgress} blocked={swipeBlocked} />}
      </div>
      </div>
      {desktop && <SentenceStudyPanel key={applicationKey} open={studyOpen} onOpen={openMaterial} openButtonRef={studyOpenButton}
        view={studyView} onViewChange={setStudyView} solved={solved}
        supportsAnalysis={!question.focused || Boolean(question.focused.analysis)}
        onClose={() => { setStudyOpen(false); onGuideChange?.(false); requestAnimationFrame(() => studyOpenButton.current?.focus()); }}>
        {studyView === "analysis" && solved ? explanation : hideStudyMaterial
          ? <div className="sentence-study-placeholder">
            <LightbulbIcon />
            <h3>{t({ en: "Try solving with the available cues", id: "Kerjakan soal dengan petunjuk yang tersedia" })}</h3>
            <p>{question.focused
              ? t({ en: "The explanation unlocks after you answer or reveal the example answer.", id: "Penjelasan soal ini tersedia setelah Anda menjawab atau membuka contoh jawaban." })
              : t({ en: "Try identifying the pattern from context. You can open the guide if you need help.", id: "Coba tentukan pola dari konteks kalimat. Materi dapat dibuka bila Anda membutuhkan bantuan." })}</p>
            {!question.focused && <button type="button" className="btn btn-ghost" onClick={openMaterial}>{t({ en: "Open guide for help", id: "Buka materi sebagai bantuan" })}</button>}
          </div>
          : material}
      </SentenceStudyPanel>}
      </section>

      {filtersOpen && <SentenceFilters
        filter={filter}
        generalFilter={generalFilter.current}
        practiceMode={activePracticeMode}
        generalPracticeMode={generalPracticeMode.current}
        shuffle={shuffle}
        variant="dialog"
        onClose={() => setFiltersOpen(false)}
        onApply={applyFilter}
        onOpenTopic={onOpenTopic}
      />}

      <BottomSheet
        open={!desktop && materialOpen}
        closeButtonOnly
        panelClassName="sheet-panel-fullscreen"
        onClose={() => { setMaterialOpen(false); onGuideChange?.(false); }}
        title={t({ en: "Sentence guide", id: "Materi kalimat" })}
      >
        {material}
      </BottomSheet>

      <BottomSheet
        open={!desktop && guideOpen}
        closeButtonOnly
        panelClassName="sheet-panel-fullscreen"
        onClose={() => setGuideOpen(false)}
        title={solved
          ? t({ en: "Formula & Answer Explanation", id: "Rumus & Penjelasan Jawaban" })
          : t({ en: "Formula & Sentence Pattern", id: "Rumus & Pola Kalimat" })}
      >
        {explanation}
      </BottomSheet>

    </>
  );
}
