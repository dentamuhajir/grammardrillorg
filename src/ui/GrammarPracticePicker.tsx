import { useId, type ReactNode } from "react";
import type { BasicsFilter } from "../grammar/basics/engine";
import { BASICS_LABELS, getBasicsSublabel } from "../grammar/labels";
import { GENERAL_TOPIC_CONNECTIONS, GRAMMAR_PRACTICE_ENTRIES, GRAMMAR_TOPIC_CATEGORIES, MIXED_TOPIC_LEVELS, getGrammarTopic, hasFillInExercises,
  type GeneralGrammarTopic, type GrammarTopicId, type LegacySentenceFocus, type MixedTopicLevel } from "../grammar/topicCatalog";
import { getSentenceFocusGroups } from "../grammar/sentenceSettings";
import { useLocale } from "../i18n/LocaleContext";

export type GrammarPracticeSelection =
  | { entry: "combined" }
  | { entry: "tensePractice" }
  | { entry: "mixedTopics"; exercise?: "cloze" | "arrange" }
  | { entry: "topic"; topicId: GrammarTopicId; exercise: "cloze" | "arrange" };

export const SHOW_FILL_IN_OPTION = false;

/** Shared topic navigation. Each choice still opens an existing exercise provider. */
export function GrammarPracticePicker({ selection, query = "", onTensePractice, onCloze, onArrange, onMixedArrange, onCombined, mixedLevel = "all", onMixedLevel, onGeneralTopic, tenseOptions, combinedOptions, descriptiveLevels = false, showFillIn = SHOW_FILL_IN_OPTION }: {
  selection: GrammarPracticeSelection;
  query?: string;
  onTensePractice: () => void;
  onCloze: (topic: BasicsFilter) => void;
  onArrange: (focus: LegacySentenceFocus) => void;
  onCombined: () => void;
  onMixedArrange?: () => void;
  mixedLevel?: MixedTopicLevel;
  onMixedLevel?: (level: MixedTopicLevel) => void;
  onGeneralTopic?: (topic: GeneralGrammarTopic) => void;
  tenseOptions?: ReactNode;
  combinedOptions?: ReactNode;
  descriptiveLevels?: boolean;
  showFillIn?: boolean;
}) {
  const { locale, t } = useLocale();
  const name = useId();
  const normalized = query.trim().toLowerCase();
  const activeTopic = selection.entry === "topic" ? selection.topicId : undefined;
  const activeFocus = activeTopic ? getGrammarTopic(activeTopic).sentenceFocuses[0] : undefined;
  const focusLabels = getSentenceFocusGroups(locale).flatMap(group => group.items);
  const matches = (topic: GrammarTopicId, categoryLabel: string) => !normalized ||
    [BASICS_LABELS[topic], getBasicsSublabel(topic, locale), topic, categoryLabel,
      ...getGrammarTopic(topic).sentenceFocuses.flatMap(focus => [focus, focusLabels.find(item => item.value === focus)?.label ?? ""])]
      .some(value => value.toLowerCase().includes(normalized));
  const groups = GRAMMAR_TOPIC_CATEGORIES.map(group => ({ ...group,
    topics: group.topics.filter(topic => matches(topic, group.label[locale])) })).filter(group => group.topics.length);
  const entries = (["tensePractice", "mixedTopics", "combined"] as const).filter(entry => !normalized ||
    [GRAMMAR_PRACTICE_ENTRIES[entry].label[locale], entry, entry === "tensePractice" ? "general" : "all"]
      .some(value => value.toLowerCase().includes(normalized)));

  function chooseTopic(topic: GrammarTopicId) {
    const focus = getGrammarTopic(topic).sentenceFocuses[0];
    const preferArrange = selection.entry === "tensePractice" || selection.entry === "combined"
      || selection.entry === "mixedTopics" && selection.exercise === "arrange"
      || selection.entry === "topic" && selection.exercise === "arrange";
    if (focus && (preferArrange || !hasFillInExercises(topic))) onArrange(focus);
    else onCloze(topic);
  }

  const showTopics = Boolean(normalized) || selection.entry === "mixedTopics" || selection.entry === "topic";
  const inTopicsMode = selection.entry === "mixedTopics" || selection.entry === "topic";

  return <div className="grammar-practice-picker sheet-form topics-filter-list">
    {entries.length > 0 && <fieldset className="sentence-filter-group grammar-practice-entries">
      <legend className="topics-nav-legend">{t({ en: "Practice", id: "Latihan" })}</legend>
      {entries.map(entry => <label key={entry} className={`sentence-compact-choice topics-nav-choice${entry === "mixedTopics" && selection.entry === "topic" ? " is-mode-active" : ""}`}>
        <input type="radio" name={name} value={entry === "tensePractice" ? "general" : entry === "combined" ? "combined" : "all"}
          checked={selection.entry === entry} onChange={() => entry === "tensePractice" ? onTensePractice() : entry === "combined" ? onCombined() : (onMixedArrange ? onMixedArrange() : onCloze("all"))} />
        <span className="topics-nav-text"><strong>{GRAMMAR_PRACTICE_ENTRIES[entry].label[locale]}</strong>
          <small>{entry === "tensePractice"
            ? t({ en: "Build sentences by tense and form", id: "Susun kalimat berdasarkan tense dan bentuk" })
            : entry === "combined" ? t({ en: "Use two patterns in one sentence", id: "Gunakan dua pola dalam satu kalimat" })
            : t({ en: "Shuffle all topics or pick one to focus on", id: "Acak semua topik atau pilih satu topik" })}</small>
        </span>
      </label>)}
    </fieldset>}

    {selection.entry === "tensePractice" && !normalized && tenseOptions && <div className="content-swap-enter">{tenseOptions}</div>}

    {selection.entry === "combined" && !normalized && combinedOptions && <div className="content-swap-enter">{combinedOptions}</div>}

    {selection.entry === "mixedTopics" && (showFillIn || selection.exercise === "cloze") && <fieldset className="sentence-filter-group grammar-exercise-picker content-swap-enter">
      <legend>{t({ en: "Exercise type", id: "Jenis latihan" })}</legend>
      <div className="tenses-pill-row">
        {onMixedArrange && <button type="button" className={`tenses-option-pill ${(selection.exercise ?? "cloze") === "arrange" ? "active" : ""}`}
          aria-pressed={(selection.exercise ?? "cloze") === "arrange"} onClick={() => { if ((selection.exercise ?? "cloze") !== "arrange") onMixedArrange(); }}>{t({ en: "Build sentences", id: "Susun kalimat" })}</button>}
        {showFillIn && <button type="button" className={`tenses-option-pill ${(selection.exercise ?? "cloze") === "cloze" ? "active" : ""}`}
          aria-pressed={(selection.exercise ?? "cloze") === "cloze"} onClick={() => { if ((selection.exercise ?? "cloze") !== "cloze") onCloze("all"); }}>{t({ en: "Fill in", id: "Isian" })}</button>}
      </div>
    </fieldset>}

    {inTopicsMode && !normalized && onMixedLevel && <fieldset className="sentence-filter-group sentence-sidebar-presets mixed-level-presets content-swap-enter">
      <legend className={descriptiveLevels ? undefined : "sentence-sidebar-subhead"}>{t({ en: "Shuffle topics", id: "Acak topik" })}</legend>
      {descriptiveLevels ? (
        <div className="sentence-preset-grid" role="group" aria-label={t({ en: "Mixed topics level", id: "Level campuran topik" })}>
          {MIXED_TOPIC_LEVELS.map(level => {
            const isActive = selection.entry === "mixedTopics" && mixedLevel === level.id;
            return <button key={level.id} type="button"
              className={`sentence-preset ${isActive ? "active" : ""}${level.id === "all" ? " is-full-span" : ""}`}
              aria-pressed={isActive}
              onClick={() => onMixedLevel(level.id)}>
              <strong>{level.label[locale]}</strong>
              <small>{level.description[locale]}</small>
            </button>;
          })}
        </div>
      ) : (
        <>
          <div className="sentence-sidebar-preset-grid" role="group" aria-label={t({ en: "Mixed topics level", id: "Level campuran topik" })}>
            {MIXED_TOPIC_LEVELS.map(level => {
              const isActive = selection.entry === "mixedTopics" && mixedLevel === level.id;
              return <button key={level.id} type="button"
                title={level.description[locale]}
                className={`sentence-sidebar-preset-chip ${isActive ? "active" : ""}${level.id === "all" ? " is-full-span" : ""}`}
                aria-pressed={isActive}
                onClick={() => onMixedLevel(level.id)}><span>{level.label[locale]}</span></button>;
            })}
          </div>
          {selection.entry === "mixedTopics" && (
            <small className="mixed-level-desc">
              {(MIXED_TOPIC_LEVELS.find(item => item.id === mixedLevel) ?? MIXED_TOPIC_LEVELS[2]).description[locale]}
            </small>
          )}
        </>
      )}
    </fieldset>}

    {activeTopic && (showFillIn || selection.entry === "topic" && selection.exercise === "cloze") && <fieldset key={activeTopic} className="sentence-filter-group grammar-exercise-picker content-swap-enter">
      <legend>{t({ en: "Exercise type", id: "Jenis latihan" })}</legend>
      <div className="tenses-pill-row">
        {activeFocus && <button type="button" className={`tenses-option-pill ${selection.entry === "topic" && selection.exercise === "arrange" ? "active" : ""}`}
          aria-pressed={selection.entry === "topic" && selection.exercise === "arrange"} onClick={() => { if (selection.entry === "topic" && selection.exercise !== "arrange") onArrange(activeFocus); }}>{t({ en: "Build sentences", id: "Susun kalimat" })}</button>}
        {showFillIn && <button type="button" className={`tenses-option-pill ${selection.entry === "topic" && selection.exercise === "cloze" ? "active" : ""}`}
          aria-pressed={selection.entry === "topic" && selection.exercise === "cloze"} onClick={() => { if (selection.entry === "topic" && selection.exercise !== "cloze") onCloze(activeTopic); }}>{t({ en: "Fill in", id: "Isian" })}</button>}
        {!activeFocus && activeTopic in GENERAL_TOPIC_CONNECTIONS && onGeneralTopic && <button type="button" className="tenses-option-pill grammar-related-practice"
          onClick={() => onGeneralTopic(activeTopic as GeneralGrammarTopic)}>{t({ en: "Build sentences", id: "Susun kalimat" })}</button>}
      </div>
    </fieldset>}

    {showTopics && <fieldset className="sentence-filter-group content-swap-enter">
      <legend className="topics-nav-legend">{t({ en: "Choose a topic", id: "Pilih satu topik" })}</legend>
      {!groups.length && !entries.length && <p className="topics-search-empty">{t({ en: "No matching topic found.", id: "Topik tidak ditemukan." })}</p>}
      {groups.map(group => {
        const active = group.topics.some(topic => topic === activeTopic);
        return <details key={group.id} className={`topics-filter-group${active ? " has-active" : ""}`}
          open={Boolean(normalized) || active}>
          <summary>
            <span className="topics-group-title"><span>{group.label[locale]}</span>
              {active && <span className="topics-group-active-dot" aria-hidden="true" />}</span>
            <span className="topics-group-meta"><span className="topics-group-count">{group.topics.length}</span>
              <svg className="topics-group-chevron" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m3 4.5 3 3 3-3" /></svg>
            </span>
          </summary>
          <div className="topics-group-items" role="radiogroup" aria-label={group.label[locale]}>
            {group.topics.map(topic => <label key={topic} className="sentence-compact-choice topics-nav-choice">
              <input type="radio" name={name} value={topic} checked={activeTopic === topic} onChange={() => chooseTopic(topic)} />
              <span className="topics-nav-text"><strong>{BASICS_LABELS[topic]}</strong><small>{getBasicsSublabel(topic, locale)}</small></span>
            </label>)}
          </div>
        </details>;
      })}
    </fieldset>}
  </div>;
}
