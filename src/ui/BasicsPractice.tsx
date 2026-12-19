import { useEffect, useId, useMemo, useRef, useState } from "react";
import { BASICS_LABELS, getBasicsSublabel } from "../grammar/labels";
import {
  checkBasicsAnswer,
  completedSentence,
  NO_WORD,
  type BasicsFilter,
  type BasicsTopic,
} from "../grammar/basics/engine";
import { getBasicsTopicGuide } from "../grammar/basics/topicGuidesEn";
import { resolveBasicsQuestion } from "../grammar/basics/questionsEn";
import { getPracticeCue } from "../grammar/basics/practiceCues";
import { createTopicQuestionCycle } from "../grammar/basics/topicCycle";
import { BottomSheet } from "./BottomSheet";
import { SuccessBadge } from "./FeedbackIcons";
import { SentencePlayback } from "./SentencePlayback";
import { useSwipeCard } from "./useSwipeCard";
import { SwipeGuide } from "./SwipeGuide";
import { TopicGuide } from "./TopicGuide";
import { useDesktopLayout } from "./useDesktopLayout";
import { useFeedbackScroll } from "./useFeedbackScroll";
import { SentenceStudyPanel, type SentenceStudyView } from "./SentenceStudyPanel";
import { usePracticeProgress, usePracticeQuestionKey, usePracticeState, usePracticeWorkspace } from "./PracticeWorkspace";
import { useLocale } from "../i18n/LocaleContext";
import type { Locale } from "../i18n";
import { ApplyPractice } from "./ApplyPractice";
import { topicApplyFocus } from "../grammar/applyPractice";
import { questionPattern, questionPatternGuide, questionPatternLabel, type QuestionPatternFilter } from "../grammar/basics/questionPatterns";
import { GRAMMAR_TOPIC_CATEGORIES, hasFillInExercises, mixedTopicLevelInfo, topicsForMixedLevel, type LegacySentenceFocus, type MixedTopicLevel } from "../grammar/topicCatalog";
import { GrammarPracticePicker } from "./GrammarPracticePicker";
import { openSentencePractice } from "./practiceNavigation";
import { selectGeneralTopic } from "../grammar/sentenceSettings";
import { loadSentenceSettings, saveSentenceSettings } from "../grammar/sentencePreferences";
import { savePracticeMode } from "../grammar/practiceMode";

// Fill-in menus list only topics with a fill-in bank; arrange-only topics live in Build Sentence.
export const TOPIC_GROUPS: { label: string; topics: BasicsTopic[] }[] = GRAMMAR_TOPIC_CATEGORIES
  .map(group => ({ label: group.label.id, topics: group.topics.filter(hasFillInExercises) }));

export const TOPIC_GROUPS_EN: { label: string; topics: BasicsTopic[] }[] = GRAMMAR_TOPIC_CATEGORIES
  .map(group => ({ label: group.label.en, topics: group.topics.filter(hasFillInExercises) }));

/** Topics included in the fill-in shuffle (arrange-only topics are excluded). */
export const FILL_IN_TOPIC_COUNT = TOPIC_GROUPS.reduce((sum, group) => sum + group.topics.length, 0);

export function getTopicGroups(locale: Locale = "id") {
  return locale === "en" ? TOPIC_GROUPS_EN : TOPIC_GROUPS;
}

export function BasicsSession({ filter, mixedLevel = "all", routePattern, routeGuide, onPatternRoute, onGuideChange }: {
  filter: BasicsFilter; mixedLevel?: MixedTopicLevel; routePattern?: QuestionPatternFilter; routeGuide?: boolean;
  onPatternRoute?: (pattern: QuestionPatternFilter, replace?: boolean) => void; onGuideChange?: (open: boolean) => void;
}) {
  useEffect(() => {
    if (filter === "questions" && routePattern && routePattern !== "all") onPatternRoute?.("all", true);
  }, [routePattern]);
  return <BasicsSessionContent key={`${filter}:${mixedLevel}`} filter={filter} mixedLevel={mixedLevel} routeGuide={routeGuide} onGuideChange={onGuideChange} />;
}

function BasicsSessionContent({ filter, mixedLevel = "all", routeGuide, onGuideChange }: {
  filter: BasicsFilter;
  mixedLevel?: MixedTopicLevel;
  routeGuide?: boolean; onGuideChange?: (open: boolean) => void;
}) {
  const desktop = useDesktopLayout();
  const { locale, t } = useLocale();
  const pattern = "all";
  const scope = filter === "all" ? `cloze:all:${mixedLevel}` : `cloze:${filter}:${pattern}`;
  const [source, setSource] = usePracticeState(scope, "source", () => {
    const next = createTopicQuestionCycle(filter, Math.random, pattern, mixedLevel);
    return { next, question: next() };
  });
  const [input, setInput] = usePracticeState(scope, "input", "");
  const [status, setStatus] = usePracticeState<
    "empty" | "correct" | "incorrect" | "revealed" | null
  >(scope, "status", null);
  const [topicGuideOpen, setTopicGuideOpen] = useState(false);
  const [hasIncorrectAttempt, setHasIncorrectAttempt] = usePracticeState(scope, "attempted", false);
  const [studyOpen, setStudyOpen] = usePracticeState(scope, "studyOpen", false);
  const [studyView, setStudyView] = usePracticeState<SentenceStudyView>(scope, "studyView", "material");
  const studyOpenButton = useRef<HTMLButtonElement>(null);
  const [, recordSession] = usePracticeProgress();
  const applicationKey = usePracticeQuestionKey(source.question);
  const question = useMemo(() => resolveBasicsQuestion(source.question, locale), [source.question, locale]);
  const practiceCue = getPracticeCue(question, locale);
  const currentPattern = questionPattern(source.question);
  const fullGuide = getBasicsTopicGuide(question.topic, locale);
  const topicGuide = currentPattern ? questionPatternGuide(fullGuide, currentPattern, locale) : fullGuide;
  const guideLabel = currentPattern ? questionPatternLabel(currentPattern, locale) : BASICS_LABELS[question.topic];
  const finished = status === "correct" || status === "revealed";
  const { feedbackRef, scrollToFeedback } = useFeedbackScroll();

  function record(outcome: "correct" | "incorrect" | "revealed") {
    setStatus(outcome);
    scrollToFeedback();
    recordSession({ type: outcome, question: source.question });
    if (outcome === "incorrect") setHasIncorrectAttempt(true);
  }

  function openMaterial() {
    onGuideChange?.(true);
    if (desktop) {
      setStudyOpen(true);
      setStudyView("material");
    } else setTopicGuideOpen(true);
  }

  const previousGuide = useRef(false);
  useEffect(() => {
    if (routeGuide) {
      setStudyView("material");
      setStudyOpen(desktop);
      setTopicGuideOpen(!desktop);
    } else if (previousGuide.current) { setStudyOpen(false); setTopicGuideOpen(false); }
    previousGuide.current = !!routeGuide;
  }, [routeGuide, desktop]);

  useEffect(() => {
    if (!desktop || !topicGuideOpen) return;
    setStudyOpen(true);
    setStudyView("material");
    setTopicGuideOpen(false);
  }, [desktop, topicGuideOpen]);

  function next() {
    onGuideChange?.(false);
    setSource({ next: source.next, question: source.next() });
    setInput("");
    setStatus(null);
    setTopicGuideOpen(false);
    setStudyOpen(false);
    setStudyView("material");
    setHasIncorrectAttempt(false);
  }

  function change(value: string) {
    setInput(value);
    setStatus(null);
  }

  function skip() {
    recordSession({ type: "skipped", question: source.question });
    next();
  }

  const { swipeHandlers, cardStyle, cardClass, swipeDirection, swipeProgress, swipeBlocked } = useSwipeCard({
    animated: true,
    questionKey: applicationKey,
    canSkip: !input.trim() || finished,
    onSwipeLeft: skip,
    onSwipeRight: openMaterial,
  });

  return (
    <>
      <div className="sentence-practice-column">
      <div className="sentence-workspace-toolbar">
        <h1 className="sentence-question-title">{filter === "all"
          ? t({ en: "Sentence practice · Fill in", id: "Latihan kalimat · Isian" })
          : `${BASICS_LABELS[filter]} · ${t({ en: "Fill-in practice", id: "Latihan isian" })}`}</h1>
      </div>
      <div className="swipe-card-surface" {...(desktop ? {} : swipeHandlers)}>
        <main
          className={`card basics-card ${cardClass || "content-swap-enter"}`}
          style={cardStyle}
        >
          <div className="tags">
            <button
              type="button"
              className="tag tag-tense tag-clickable"
              onClick={openMaterial}
              title={t({ en: "View rules & examples for this topic", id: "Klik untuk melihat penjelasan & contoh topik ini" })}
            >
              {BASICS_LABELS[question.topic]}
            </button>
            {currentPattern && <button type="button" className="tag tag-mode tag-clickable" onClick={openMaterial}
              title={t({ en: "View this pattern's guide", id: "Lihat materi pola ini" })}>
              {questionPatternLabel(currentPattern, locale)}
            </button>}

          </div>

          {question.context && (
            <p className="basics-context">{question.context}</p>
          )}
          <p className="basics-prompt" id="basics-question">
            {question.prompt}
          </p>
          {practiceCue && practiceCue.kind !== "context" && (
            <p className="basics-cue">
              {practiceCue.kind === "words" ? t({ en: "Words to use:", id: "Kata yang digunakan:" })
                : practiceCue.kind === "baseVerb" ? t({ en: "Base verb:", id: "Kata kerja dasar:" })
                  : t({ en: "Base word:", id: "Kata dasar:" })}{" "}
              <strong>{practiceCue.text}</strong>
            </p>
          )}

          <form
            className="basics-answer-form"
            onSubmit={(event) => {
              event.preventDefault();
              if (finished) next();
              else {
                const result = checkBasicsAnswer(question, input);
                if (result === "empty") setStatus(result);
                else record(result);
              }
            }}
          >
            <div className="sentence-answer-block">
              <label className="sentence-answer-label" htmlFor="basics-answer">{t({ en: "Your answer", id: "Jawaban Anda" })}</label>
              <div className={`qa-composer basics-composer ${status === "correct" ? "is-correct" : status === "incorrect" ? "is-incorrect" : ""}`}>
                <input
                  id="basics-answer"
                  value={input}
                  readOnly={finished}
                  aria-label={t({ en: "Answer", id: "Jawaban" })}
                  onChange={(event) => change(event.target.value)}
                  placeholder={t({ en: "Type a word or phrase…", id: "Ketik kata atau frasa…" })}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  aria-describedby="basics-question"
                  aria-invalid={status === "incorrect"}
                />
                {!finished && <div className="qa-composer-tools">
                  {desktop && <button type="button" className="sentence-skip-action" disabled={Boolean(input.trim())}
                    onClick={skip}>{t({ en: "Skip", id: "Lewati soal" })}</button>}
                  <button className="btn btn-primary qa-send" type="submit" title={t({ en: "Check answer", id: "Periksa jawaban" })}>
                    <span lang="en">Check</span>
                  </button>
                </div>}
              </div>
            </div>
            <div aria-live="polite" aria-atomic="true">
              {status === "empty" && (
                <p className="hint hint-plain basics-feedback">
                  {t({ en: "Type your answer first.", id: "Ketik jawaban terlebih dahulu." })}
                </p>
              )}
              {status === "incorrect" && (
                <div ref={feedbackRef} className="feedback feedback-bad basics-feedback">
                  <strong>{t({ en: "Not quite — try again.", id: "Belum tepat — coba lagi." })}</strong>
                </div>
              )}
              {finished && (
                <div
                  ref={feedbackRef}
                  className={`feedback basics-feedback ${
                    status === "correct" ? "feedback-ok" : "feedback-reveal"
                  }`}
                >
                  {status === "correct" ? (
                    <span className="feedback-title">
                      <SuccessBadge />
                      <span>{t({ en: "Correct!", id: "Benar!" })}</span>
                    </span>
                  ) : (
                    <strong className="feedback-title">{t({ en: "Answer", id: "Jawaban" })}</strong>
                  )}
                  <SentencePlayback text={completedSentence(question)} />
                  {question.answer === NO_WORD && (
                    <span>{t({ en: "No extra word needed (type -).", id: "Tanpa kata tambahan (ketik -)." })}</span>
                  )}
                  <p className="basics-explanation">{question.explanation}</p>
                </div>
              )}
            </div>
            {!finished && hasIncorrectAttempt && <button type="button" className="inline-popup-link show-answer-action"
              onClick={() => record("revealed")}>{t({ en: "Show answer", id: "Lihat jawaban" })}</button>}
          </form>
          {finished && <div className="actions basics-actions">
              <button className="btn btn-primary" type="button" onClick={next}>
                {t({ en: "Next exercise →", id: "Soal berikutnya →" })}
              </button>
              <ApplyPractice key={applicationKey} sessionKey={applicationKey} focus={topicApplyFocus(source.question)} />
            </div>}
        </main>
        {!desktop && <SwipeGuide direction={swipeDirection} progress={swipeProgress} blocked={swipeBlocked} />}
      </div>
      </div>
      {desktop && <SentenceStudyPanel key={applicationKey} open={studyOpen} onOpen={openMaterial} openButtonRef={studyOpenButton}
        view={studyView} onViewChange={setStudyView} solved={finished} supportsAnalysis
        title={t({ en: "Topic guide", id: "Materi topik" })}
        emptyTitle={t({ en: "Study this topic", id: "Pelajari topik ini" })}
        emptyDescription={t({ en: "View rules, explanations, and examples for this topic.", id: "Lihat aturan, penjelasan, dan contoh untuk topik pada soal ini." })}
        onClose={() => { setStudyOpen(false); onGuideChange?.(false); requestAnimationFrame(() => studyOpenButton.current?.focus()); }}>
        <div className="sheet-content-stack">
          <div className="tags"><span className="tag tag-tense">{guideLabel}</span></div>
          {studyView === "analysis" && finished ? <div className="topics-answer-analysis">
            <span className="sheet-section-label">{question.rule}</span>
            <section><h3>{t({ en: "Complete sentence", id: "Kalimat lengkap" })}</h3><SentencePlayback text={completedSentence(question)} /></section>
            {question.answer === NO_WORD && <p className="note">{t({ en: "No extra word needed (type -).", id: "Tanpa kata tambahan (ketik -)." })}</p>}
            <section><h3>{t({ en: "Why is it formed this way?", id: "Mengapa bentuknya begitu?" })}</h3><p>{question.explanation}</p></section>
          </div> : <>
            <TopicGuide guide={topicGuide} />
          </>}
        </div>
      </SentenceStudyPanel>}

      <BottomSheet
        open={!desktop && topicGuideOpen}
        closeButtonOnly
        panelClassName="sheet-panel-fullscreen"
        onClose={() => { setTopicGuideOpen(false); onGuideChange?.(false); }}
        title={t({ en: `Guide: ${guideLabel}`, id: `Panduan: ${guideLabel}` })}
      >
        <TopicGuide guide={topicGuide} />
      </BottomSheet>
    </>
  );
}

export function BasicsTopicPicker({ filter, onChange, compact = false, query = "" }: {
  filter: BasicsFilter;
  onChange: (filter: BasicsFilter) => void;
  compact?: boolean;
  query?: string;
}) {
  const { locale, t } = useLocale();
  const groupName = useId();
  const normalizedQuery = query.trim().toLowerCase();
  const matchesTopic = (topic: BasicsTopic) => !normalizedQuery
    || BASICS_LABELS[topic].toLowerCase().includes(normalizedQuery)
    || getBasicsSublabel(topic, locale).toLowerCase().includes(normalizedQuery)
    || topic.toLowerCase().includes(normalizedQuery);
  const visibleGroups = getTopicGroups(locale)
    .map(group => ({ ...group, topics: group.topics.filter(matchesTopic) }))
    .filter(group => group.topics.length > 0);

  if (compact) return <div className="sheet-form topics-filter-list">
    <fieldset className="sentence-filter-group">
      <legend className="topics-nav-legend">{t({ en: "Practice focus", id: "Fokus latihan" })}</legend>
      {!normalizedQuery && <label className="sentence-compact-choice topics-nav-choice topics-nav-all">
        <input type="radio" name={groupName} value="all" checked={filter === "all"} onChange={() => onChange("all")} />
        <span className="topics-nav-text">
          <strong>{t({ en: "Topic shuffle · all topics", id: "Acak Topik · semua topik" })}</strong>
          <small>{t({ en: `All ${FILL_IN_TOPIC_COUNT} grammar topics shuffled`, id: `${FILL_IN_TOPIC_COUNT} topik grammar secara acak` })}</small>
        </span>
      </label>}
      {visibleGroups.length === 0 && <p className="topics-search-empty">{t({ en: "No matching topic found.", id: "Topik tidak ditemukan." })}</p>}
      {visibleGroups.map(group => {
        const hasActive = filter !== "all" && group.topics.includes(filter);
        return <details className={`topics-filter-group${hasActive ? " has-active" : ""}`} key={group.label}
          open={Boolean(normalizedQuery) || hasActive}>
          <summary>
            <span className="topics-group-title">
              <span>{group.label}</span>
              {hasActive && <span className="topics-group-active-dot" aria-hidden="true" />}
            </span>
            <span className="topics-group-meta">
              <span className="topics-group-count">{group.topics.length}</span>
              <svg className="topics-group-chevron" width="12" height="12" viewBox="0 0 12 12" fill="none"
                stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m3 4.5 3 3 3-3" />
              </svg>
            </span>
          </summary>
          <fieldset className="sentence-filter-group topics-group-items" aria-label={group.label}>
            {group.topics.map(topic => <label key={topic} className="sentence-compact-choice topics-nav-choice">
              <input type="radio" name={groupName} value={topic} checked={filter === topic} onChange={() => onChange(topic)} />
              <span className="topics-nav-text">
                <strong>{BASICS_LABELS[topic]}</strong>
                <small>{getBasicsSublabel(topic, locale)}</small>
              </span>
            </label>)}
          </fieldset>
        </details>;
      })}
    </fieldset>
  </div>;

  return <>
    {!normalizedQuery && <div className="topic-grid">
      <button type="button" className={`topic-pill ${filter === "all" ? "active" : ""}`} onClick={() => onChange("all")}>
        {t({ en: "Topic shuffle · all topics", id: "Acak Topik · semua topik" })}
      </button>
    </div>}
    {visibleGroups.length === 0 && <p className="topics-search-empty">{t({ en: "No matching topic found.", id: "Topik tidak ditemukan." })}</p>}
    {visibleGroups.map(group => <section key={group.label} className="topic-group">
      <h3 className="topic-group-heading">{group.label}</h3>
      <div className="topic-grid">
        {group.topics.map(topic => <button type="button" key={topic}
          className={`topic-pill ${filter === topic ? "active" : ""}`} onClick={() => onChange(topic)}>
          <span className="topic-pill-title">{BASICS_LABELS[topic]}</span>
          <small className="topic-pill-sub">{getBasicsSublabel(topic, locale)}</small>
        </button>)}
      </div>
    </section>)}
  </>;
}

export function BasicsPractice({
  routeTopic,
  onTopicChange,
  onOpenSentences,
  routePattern, routeGuide, onPatternRoute, onGuideChange,
}: {
  routeTopic?: BasicsFilter;
  onTopicChange?: (topic: BasicsFilter) => void;
  onOpenSentences?: (focus?: LegacySentenceFocus | "mixed" | "combined") => void;
  routePattern?: QuestionPatternFilter; routeGuide?: boolean;
  onPatternRoute?: (pattern: QuestionPatternFilter, replace?: boolean) => void; onGuideChange?: (open: boolean) => void;
} = {}) {
  const desktop = useDesktopLayout();
  const { locale, t } = useLocale();
  const [filter, setFilter] = useState<BasicsFilter>(routeTopic ?? "all");
  const [mixedLevel, setMixedLevel] = useState<MixedTopicLevel>("all");
  const workspace = usePracticeWorkspace();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [search, setSearch] = useState("");
  useEffect(() => { if (desktop) setFiltersOpen(false); }, [desktop]);
  useEffect(() => {
    if (routeTopic !== undefined) {
      setFilter((current) => (current === routeTopic ? current : routeTopic));
    }
  }, [routeTopic]);

  function selectTopic(topic: BasicsFilter) {
    setFilter(topic);
    setFiltersOpen(false);
    onTopicChange?.(topic);
  }

  const summary = filter === "all"
    ? (mixedLevel === "all"
      ? t({ en: "Topic shuffle · all topics", id: "Acak Topik · semua topik" })
      : t({
          en: `Topic shuffle · ${mixedTopicLevelInfo(mixedLevel).label.en} (${topicsForMixedLevel(mixedLevel).length} topics)`,
          id: `Acak Topik · ${mixedTopicLevelInfo(mixedLevel).label.id} (${topicsForMixedLevel(mixedLevel).length} topik)`,
        }))
    : BASICS_LABELS[filter];
  const searchPlaceholder = t({ en: "Search topics (e.g. modals, passive, if)…", id: "Cari topik (mis. modal, pasif, if)…" });
  const searchAria = t({ en: "Search grammar topics", id: "Cari topik grammar" });
  const picker = <GrammarPracticePicker
    selection={filter === "all" ? { entry: "mixedTopics", exercise: "cloze" } : { entry: "topic", topicId: filter, exercise: "cloze" }}
    query={search}
    onCloze={topic => { selectTopic(topic); setSearch(""); }}
    onTensePractice={() => onOpenSentences ? onOpenSentences() : openSentencePractice(locale)}
    onArrange={focus => onOpenSentences ? onOpenSentences(focus) : openSentencePractice(locale, focus)}
    onCombined={() => onOpenSentences ? onOpenSentences("combined") : openSentencePractice(locale, "combined")}
    onMixedArrange={() => onOpenSentences ? onOpenSentences("mixed") : openSentencePractice(locale, "mixed")}
    mixedLevel={mixedLevel}
    onMixedLevel={setMixedLevel}
    onGeneralTopic={topic => {
      const next = selectGeneralTopic(loadSentenceSettings().generalFilter, topic);
      saveSentenceSettings({ filter: next, generalFilter: next, practiceMode: "arrange" });
      savePracticeMode("arrange");
      workspace?.write("settings:general", { filter: next, generalFilter: next, practiceMode: "arrange", generalPracticeMode: "arrange" });
      if (onOpenSentences) onOpenSentences(); else openSentencePractice(locale);
    }}
  />;

  return (
    <>
      {!desktop && <button
        type="button"
        className="filter-pill-bar"
        onClick={() => setFiltersOpen(true)}
      >
        <span className="filter-toggle-text">
          <span className="filter-toggle-label">Practice · {t({ en: "Fill in", id: "Isian" })}</span>
          <span className="filter-toggle-summary">{summary}</span>
        </span>
        <span className="filter-pill-action">{t({ en: "Choose Topic", id: "Pilih Topik" })}</span>
      </button>}
      <section className="sentence-workspace topics-workspace" aria-label={t({ en: "Sentence practice: fill in", id: "Latihan kalimat: isian" })}>
        {desktop && <aside className="sentence-settings-sidebar topics-settings-sidebar" aria-labelledby="topics-settings-title">
          <div className="sentence-settings-header">
            <div className="sentence-settings-title-row">
              <h2 id="topics-settings-title">{t({ en: "Practice focus", id: "Fokus latihan" })}</h2>
              {filter !== "all" && <button type="button" className="sentence-settings-reset" title={t({ en: "Reset to all topics", id: "Reset ke semua topik" })}
                onClick={() => selectTopic("all")}>Reset</button>}
            </div>
            <p>{t({ en: "Choose tense practice or a grammar topic.", id: "Pilih Latihan Tense atau topik grammar." })}</p>
            <div className="topics-search-box">
              <input
                type="search"
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchAria}
              />
              {search && <button type="button" className="topics-search-clear" onClick={() => setSearch("")}
                aria-label={t({ en: "Clear search", id: "Bersihkan pencarian" })}>×</button>}
            </div>
          </div>
          <div className="sentence-settings-body">
            {picker}
          </div>
        </aside>}
        <BasicsSession key={`${filter}:${mixedLevel}`} filter={filter} mixedLevel={mixedLevel} routePattern={routePattern} routeGuide={routeGuide} onPatternRoute={onPatternRoute} onGuideChange={onGuideChange} />
      </section>

      <BottomSheet
        open={!desktop && filtersOpen}
        panelClassName="sheet-panel-fullscreen"
        onClose={() => { setFiltersOpen(false); setSearch(""); }}
        title={t({ en: "Choose Grammar Topic", id: "Pilih Topik Grammar" })}
      >
        <div className="topics-mobile-search">
          <input
            type="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchAria}
          />
        </div>
        {picker}
      </BottomSheet>
    </>
  );
}
