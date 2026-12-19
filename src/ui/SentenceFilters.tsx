import { CombinedSettings } from "./CombinedSettings";
import { copySentenceFilter, getSentenceFocusGroups, getSentencePresets, matchingSentencePreset, selectGerundSettings, selectGeneralTopic, selectSentenceFocus, STARTER_SENTENCE_FILTER } from "../grammar/sentenceSettings";
import { passiveVoiceFormsForPattern, passiveVoiceTensesForPattern } from "../grammar/passiveVoiceSentences";
import { AGREEMENT_FORMS, AGREEMENT_MODES, AGREEMENT_TENSES } from "../grammar/agreementSentences";
import { participleTensesForPattern } from "../grammar/participleSentences";
import { ellipsisTensesForPattern } from "../grammar/ellipsisSentences";
import { transitionTensesForPattern } from "../grammar/transitionSentences";
import { dependentPrepositionFormsForPattern, dependentPrepositionTensesForPattern } from "../grammar/dependentPrepositionSentences";
import { COLLOCATION_FORMS, COLLOCATION_TENSES } from "../grammar/collocationSentences";
import { inversionTensesForPattern } from "../grammar/inversionSentences";
import { NOUN_CLAUSE_FORMS, NOUN_CLAUSE_TENSES } from "../grammar/nounClauseSentences";
import { PHRASAL_VERB_FORMS, PHRASAL_VERB_TENSES } from "../grammar/phrasalVerbSentences";
import { DETERMINER_FORMS, DETERMINER_MODES, DETERMINER_TENSES } from "../grammar/determinerSentences";
import { QUESTION_TENSES } from "../grammar/questionSentences";
import { PRONOUN_FORMS, PRONOUN_TENSES } from "../grammar/pronounSentences";
import { PLURAL_FORMS, PLURAL_TENSES } from "../grammar/pluralSentences";
import { TIME_PREPOSITION_TENSES, supportsTimePreposition } from "../grammar/timePrepositionSentences";
import { COMPARISON_TENSES } from "../grammar/comparisonSentences";
import { GERUND_FAMILIES, gerundCombinations, gerundFamilyInfo, gerundPatternLabel, gerundPatternRule, gerundPatterns, type GerundFamily } from "../grammar/gerundSentences";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { quizCombinations, REASON_TENSES, type MultiQuizFilter } from "../grammar/generator";
import { FORM_LABELS, MODE_LABELS, TENSE_LABELS, TENSE_ORDER } from "../grammar/labels";
import type { Mode, SentenceForm, Tense } from "../grammar/types";
import { BottomSheet } from "./BottomSheet";
import type { SentencePracticeMode } from "../grammar/practiceMode";
import { PracticeModePicker } from "./PracticeModePicker";
import { FOCUSED_FORMS, FOCUS_PATTERNS, QUANTIFIER_TENSES, supportsQuantifier, type FocusPattern } from "../grammar/focusedSentences";
import { ADJECTIVE_ADVERB_PATTERNS, frequencyModesForPattern, frequencyTensesForPattern } from "../grammar/frequencySentences";
import { MODAL_FUNCTIONS, MODAL_TIMES, modalForms, modalPatternLabel, modalPatterns, type ModalSelection } from "../grammar/modalSentences";
import { STRUCTURE_PATTERNS, structureItems, structurePatternLabel, usesStructureBank, type StructureFocus, type StructurePattern } from "../grammar/structureSentences";
import { useDesktopLayout } from "./useDesktopLayout";
import { useLocale } from "../i18n/LocaleContext";
import type { BasicsFilter } from "../grammar/basics/engine";
import { topicForSentenceFocus } from "../grammar/topicCatalog";
import { GrammarPracticePicker } from "./GrammarPracticePicker";
import { openClozePractice } from "./practiceNavigation";
import { usePracticeWorkspace } from "./PracticeWorkspace";
import { runViewTransition } from "./viewTransition";

function toggle<T>(selected: T[], value: T): T[] {
  return selected.includes(value) ? selected.filter(item => item !== value) : [...selected, value];
}

function FilterSection({ title, accordion, disabled, children }: {
  title: string;
  accordion: boolean;
  disabled?: boolean;
  children: ReactNode;
}) {
  const fields = <fieldset className="sentence-filter-group" disabled={disabled} aria-label={title}>
    {!accordion && <legend>{title}</legend>}{children}
  </fieldset>;
  return accordion ? <details className="sentence-filter-section" open>
    <summary>{title}</summary>{fields}
  </details> : fields;
}

export function SentenceFilters({ filter, generalFilter, practiceMode, generalPracticeMode = practiceMode, shuffle = false, onClose, onApply, onOpenTopic, variant = "dialog" }: {
  filter: MultiQuizFilter;
  generalFilter: MultiQuizFilter;
  practiceMode: SentencePracticeMode;
  generalPracticeMode?: SentencePracticeMode;
  shuffle?: boolean;
  onClose: () => void;
  onApply: (filter: MultiQuizFilter, practiceMode: SentencePracticeMode, generalFilter: MultiQuizFilter, shuffle?: boolean) => void;
  variant?: "dialog" | "sidebar";
  onOpenTopic?: (topic: BasicsFilter) => void;
}) {
  const { locale, t } = useLocale();
  const workspace = usePracticeWorkspace();
  const presets = getSentencePresets(locale);
  const focusGroups = getSentenceFocusGroups(locale);
  const [draft, setDraft] = useState<MultiQuizFilter>(() => copySentenceFilter(filter));
  const [topicQuery, setTopicQuery] = useState("");
  const [mode, setMode] = useState(practiceMode);
  const [shuffleDraft, setShuffleDraft] = useState(shuffle);
  const generalMode = useRef(generalPracticeMode);
  const presetGroup = useId();
  const desktop = useDesktopLayout();
  const [tenseExpanded, setTenseExpanded] = useState(desktop);
  useEffect(() => { setTenseExpanded(desktop); }, [desktop]);
  const [generalDraft, setGeneralDraft] = useState(filter.focus ? generalFilter : filter);
  function resetSettings() {
    setDraft(copySentenceFilter(STARTER_SENTENCE_FILTER));
    setGeneralDraft(copySentenceFilter(STARTER_SENTENCE_FILTER));
    setMode("arrange");
    setShuffleDraft(false);
    generalMode.current = "arrange";
    setReasonTenses(undefined);
    setTenseExpanded(true);
  }
  function chooseFocus(focus: MultiQuizFilter["focus"]) {
    setTopicQuery("");
    if (!draft.focus) generalMode.current = mode;
    const general = draft.focus ? generalDraft : { ...draft, focus: undefined, focusPattern: undefined };
    setGeneralDraft(general);
    const remembered = focus ? workspace?.read<{ filter: MultiQuizFilter }>(`settings:${focus}`) : undefined;
    setDraft(remembered ? copySentenceFilter(remembered.filter) : selectSentenceFocus(draft, general, focus));
    setMode(focus ? "arrange" : generalMode.current);
    setReasonTenses(undefined);
  }

  const [reasonTenses, setReasonTenses] = useState<Tense[] | undefined>(
    filter.focus === "reasonClause" ? filter.tenses : undefined);
  const compatible = REASON_TENSES.filter(tense => draft.tenses.includes(tense));
  const reasonFocus = mode === "arrange" && draft.focus === "reasonClause" && !usesStructureBank(draft.focus, draft.focusPattern);
  const articleFocus = mode === "arrange" && draft.focus === "articles";
  const pluralFocus = mode === "arrange" && draft.focus === "plurals";
  const pronounFocus = mode === "arrange" && draft.focus === "pronouns";
  const mixedFocus = mode === "arrange" && (draft.focus === "mixed" || draft.focus === "combined");
  const agreementFocus = mode === "arrange" && draft.focus === "agreement";
  const participleFocus = mode === "arrange" && draft.focus === "participles";
  const ellipsisFocus = mode === "arrange" && draft.focus === "ellipsis";
  const transitionFocus = mode === "arrange" && draft.focus === "transitions";
  const dependentPrepositionFocus = mode === "arrange" && draft.focus === "dependentPrepositions";
  const collocationFocus = mode === "arrange" && draft.focus === "collocations";
  const passiveVoiceFocus = mode === "arrange" && draft.focus === "passiveVoice";
  const inversionFocus = mode === "arrange" && draft.focus === "inversion";
  const nounClauseFocus = mode === "arrange" && draft.focus === "nounClauses";
  const phrasalVerbFocus = mode === "arrange" && draft.focus === "phrasalVerbs";
  const determinerFocus = mode === "arrange" && draft.focus === "determiners";
  const questionFocus = mode === "arrange" && draft.focus === "questions";
  const fixedNounFocus = articleFocus || pluralFocus || pronounFocus || questionFocus || phrasalVerbFocus || nounClauseFocus || inversionFocus || participleFocus || ellipsisFocus || transitionFocus || dependentPrepositionFocus || collocationFocus;
  const patternFocus = mode === "arrange" && (draft.focus === "agreement" || draft.focus === "participles" || draft.focus === "ellipsis" || draft.focus === "transitions" || draft.focus === "dependentPrepositions" || draft.focus === "collocations" || draft.focus === "passiveVoice" || draft.focus === "inversion" || draft.focus === "nounClauses" || draft.focus === "phrasalVerbs" || draft.focus === "determiners" || draft.focus === "questions" || draft.focus === "pronouns" || draft.focus === "plurals" || draft.focus === "articles" || draft.focus === "timePrepositions" || draft.focus === "comparisons" || draft.focus === "quantifiers" || draft.focus === "conditionals");
  const timePrepositionFocus = mode === "arrange" && draft.focus === "timePrepositions";
  const comparisonFocus = mode === "arrange" && draft.focus === "comparisons";
  const gerundFocus = mode === "arrange" && draft.focus === "gerundInfinitive";
  const gerundPool = gerundFocus ? gerundCombinations(draft) : [];
  function changeGerund(gerundFamily?: GerundFamily, focusPattern?: string) {
    setDraft(selectGerundSettings(draft, { gerundFamily, focusPattern }));
  }
  const quantifierFocus = mode === "arrange" && draft.focus === "quantifiers";
  const conditionalFocus = mode === "arrange" && draft.focus === "conditionals";
  const frequencyFocus = mode === "arrange" && draft.focus === "frequencyAdverbs";
  const modalFocus = mode === "arrange" && draft.focus === "modals";
  const topicDialog = desktop && variant === "dialog" && mode === "arrange" && Boolean(draft.focus);
  const modalDialog = topicDialog && modalFocus;
  const structureFocus = mode === "arrange" && usesStructureBank(draft.focus, draft.focusPattern);
  const structurePool = structureFocus ? structureItems(draft.focus as StructureFocus, draft.focusPattern) : [];
  const limitedForms = patternFocus || frequencyFocus || modalFocus || structureFocus;
  const availableForms = gerundFocus ? [...new Set(gerundPool.filter(c => (!draft.tenses.length || draft.tenses.includes(c.tense))
    && (!draft.modes.length || draft.modes.includes(c.mode))).map(c => c.form))]
    : agreementFocus ? AGREEMENT_FORMS : (participleFocus || ellipsisFocus || transitionFocus) ? ["positive"] as SentenceForm[] : dependentPrepositionFocus ? dependentPrepositionFormsForPattern(draft.focusPattern) : collocationFocus ? COLLOCATION_FORMS : passiveVoiceFocus ? passiveVoiceFormsForPattern(draft.focusPattern) : inversionFocus ? ["positive"] as SentenceForm[] : nounClauseFocus ? NOUN_CLAUSE_FORMS : phrasalVerbFocus ? PHRASAL_VERB_FORMS : determinerFocus ? DETERMINER_FORMS : questionFocus ? ["whQuestion"] as SentenceForm[] : articleFocus ? ["positive"] as SentenceForm[] : pronounFocus ? PRONOUN_FORMS : pluralFocus ? PLURAL_FORMS : structureFocus ? [...new Set(structurePool.map(item => item.form))] : modalFocus ? modalForms(draft)
    : quantifierFocus ? FOCUSED_FORMS.filter(form => !draft.modes.length || draft.modes.some(mode => supportsQuantifier(draft.focusPattern, mode, form)))
    : limitedForms ? FOCUSED_FORMS : ["positive", "negative", "yesNoQuestion", "whQuestion"] as SentenceForm[];
  function changeStructure(focus: StructureFocus, pattern?: StructurePattern) {
    const pool = structureItems(focus, pattern);
    const tenses = [...new Set(pool.map(item => item.tense))];
    const modes = [...new Set(pool.map(item => item.mode))];
    const forms = [...new Set(pool.map(item => item.form))];
    const retainedTenses = draft.tenses.filter(t => tenses.includes(t));
    const retainedForms = draft.forms.filter(f => forms.includes(f));
    const next: MultiQuizFilter = { ...draft, focus, focusPattern: pattern,
      tenses: retainedTenses.length ? retainedTenses : tenses,
      modes, forms: retainedForms.length ? retainedForms : forms };
    if (!pool.some(i => next.tenses.includes(i.tense) && next.modes.includes(i.mode) && next.forms.includes(i.form))) {
      next.tenses = [pool[0].tense]; next.modes = [pool[0].mode]; next.forms = [pool[0].form];
    }
    setDraft(next);
  }
  function changeModal(selection: ModalSelection) {
    const next = { ...draft, ...selection };
    const supportedForms = modalForms(next);
    const retained = draft.forms.filter(f => supportedForms.includes(f));
    setDraft({ ...next, focusPattern: undefined, forms: retained.length ? retained : supportedForms });
  }
  const activeDraft: MultiQuizFilter = reasonFocus
    ? { ...draft, tenses: reasonTenses ?? (compatible.length ? compatible : [...REASON_TENSES]), modes: ["verbal"], forms: ["positive"] }
    : { ...draft, focus: mode === "arrange" ? draft.focus : undefined, focusPattern: mode === "arrange" ? draft.focusPattern : undefined };
  const availableTenses: readonly Tense[] = agreementFocus ? AGREEMENT_TENSES : participleFocus ? participleTensesForPattern(draft.focusPattern) : ellipsisFocus ? ellipsisTensesForPattern(draft.focusPattern) : transitionFocus ? transitionTensesForPattern(draft.focusPattern) : dependentPrepositionFocus ? dependentPrepositionTensesForPattern(draft.focusPattern) : collocationFocus ? COLLOCATION_TENSES : passiveVoiceFocus ? passiveVoiceTensesForPattern(draft.focusPattern) : inversionFocus ? inversionTensesForPattern(draft.focusPattern) : nounClauseFocus ? NOUN_CLAUSE_TENSES : phrasalVerbFocus ? PHRASAL_VERB_TENSES : determinerFocus ? DETERMINER_TENSES : questionFocus ? QUESTION_TENSES : articleFocus ? ["presentSimple"] : pronounFocus ? PRONOUN_TENSES : pluralFocus ? PLURAL_TENSES : gerundFocus ? [...new Set(gerundPool.map(c => c.tense))] : structureFocus ? [...new Set(structurePool.map(item => item.tense))] : reasonFocus ? REASON_TENSES : timePrepositionFocus ? TIME_PREPOSITION_TENSES.filter(tense => supportsTimePreposition(draft.focusPattern, tense)) : comparisonFocus ? COMPARISON_TENSES : quantifierFocus ? QUANTIFIER_TENSES : frequencyFocus ? frequencyTensesForPattern(draft.focusPattern) : TENSE_ORDER;
  const availableModes: Mode[] = agreementFocus ? AGREEMENT_MODES : passiveVoiceFocus ? ["passive"] : determinerFocus ? DETERMINER_MODES : fixedNounFocus ? ["verbal"] : gerundFocus ? [...new Set(gerundPool.filter(c => !draft.tenses.length || draft.tenses.includes(c.tense)).map(c => c.mode))] : structureFocus ? [...new Set(structurePool.map(item => item.mode))] : timePrepositionFocus ? ["verbal"] : comparisonFocus ? ["nominal"] : frequencyFocus ? frequencyModesForPattern(draft.focusPattern)
    : quantifierFocus ? (["verbal", "nominal", "passive"] as Mode[]).filter(mode => !draft.forms.length || draft.forms.some(form => supportsQuantifier(draft.focusPattern, mode, form)))
    : ["verbal", "nominal", "passive"];
  function setForms(forms: SentenceForm[]) {
    const modes = quantifierFocus && forms.length
      ? draft.modes.filter(mode => forms.some(form => supportsQuantifier(draft.focusPattern, mode, form))) : draft.modes;
    setDraft({ ...draft, forms, modes });
  }
  function setModes(modes: Mode[]) {
    const forms = quantifierFocus && modes.length
      ? draft.forms.filter(form => modes.some(mode => supportsQuantifier(draft.focusPattern, mode, form))) : draft.forms;
    setDraft({ ...draft, modes, forms });
  }
  function setPattern(focusPattern?: FocusPattern) {
    const allowedModes = frequencyFocus ? frequencyModesForPattern(focusPattern) : undefined;
    const keptModes = allowedModes ? draft.modes.filter(m => allowedModes.includes(m)) : draft.modes;
    const modes = allowedModes ? (keptModes.length ? keptModes : allowedModes)
      : quantifierFocus && focusPattern === "some" && draft.forms.length
        && draft.forms.every(form => form === "negative") && draft.modes.length ? ["verbal"] as Mode[] : draft.modes;
    const allowedTenses = participleFocus ? participleTensesForPattern(focusPattern)
      : ellipsisFocus ? ellipsisTensesForPattern(focusPattern)
      : transitionFocus ? transitionTensesForPattern(focusPattern)
      : dependentPrepositionFocus ? dependentPrepositionTensesForPattern(focusPattern)
      : passiveVoiceFocus ? passiveVoiceTensesForPattern(focusPattern)
      : inversionFocus ? inversionTensesForPattern(focusPattern)
      : frequencyFocus ? frequencyTensesForPattern(focusPattern) : timePrepositionFocus ? TIME_PREPOSITION_TENSES.filter(tense => supportsTimePreposition(focusPattern, tense)) : undefined;
    const keptTenses = allowedTenses ? draft.tenses.filter(t => allowedTenses.includes(t)) : draft.tenses;
    const tenses = allowedTenses ? (keptTenses.length ? keptTenses : allowedTenses) : draft.tenses;
    const allowedForms = passiveVoiceFocus ? passiveVoiceFormsForPattern(focusPattern)
      : dependentPrepositionFocus ? dependentPrepositionFormsForPattern(focusPattern) : undefined;
    const keptForms = allowedForms ? draft.forms.filter(f => allowedForms.includes(f)) : draft.forms;
    const forms = allowedForms ? (keptForms.length ? keptForms : allowedForms) : draft.forms;
    setDraft({ ...draft, focusPattern, modes, tenses, forms });
  }
  const allTenses = availableTenses.every(tense => activeDraft.tenses.includes(tense));
  function setTenses(tenses: Tense[]) {
    if (reasonFocus) setReasonTenses(tenses);
    else setDraft({ ...draft, tenses });
  }
  const empty = !mixedFocus && ((!conditionalFocus && !modalFocus && !activeDraft.tenses.length) || !activeDraft.modes.length || !activeDraft.forms.length);
  const supported = quizCombinations(activeDraft).length;
  const validationMessage = empty
    ? modalFocus
      ? t({ en: "Select at least one sentence form.", id: "Pilih minimal satu bentuk kalimat." })
      : reasonFocus
        ? t({ en: "Select at least one tense.", id: "Pilih minimal satu tense." })
        : t({ en: "Select at least one tense, one sentence type, and one sentence form.", id: "Pilih minimal satu tense, satu jenis, dan satu bentuk kalimat." })
    : !supported
      ? modalFocus
        ? t({ en: "This combination of modal function, time, pattern, and form is not supported yet. Adjust your choices to continue.", id: "Kombinasi fungsi, waktu, pola, dan bentuk ini belum didukung. Sesuaikan pilihan untuk melanjutkan." })
        : t({ en: "This combination is not supported yet. Pick another tense or sentence type to continue.", id: "Kombinasi ini belum didukung. Pilih tense atau jenis kalimat lain untuk melanjutkan." })
      : undefined;

  const nextGeneral = draft.focus ? generalDraft : { ...activeDraft, focus: undefined, focusPattern: undefined };
  const selectionKey = JSON.stringify([activeDraft, mode, nextGeneral, shuffleDraft]);
  const appliedSelection = useRef(selectionKey);
  useEffect(() => {
    // Keep incomplete selections editable without replacing the current exercise.
    if (variant !== "sidebar" || validationMessage || appliedSelection.current === selectionKey) return;
    appliedSelection.current = selectionKey;
    onApply(activeDraft, mode, nextGeneral, shuffleDraft);
  }, [variant, validationMessage, selectionKey, onApply, activeDraft, mode, nextGeneral, shuffleDraft]);

  const feedback = <div id="sentence-filter-feedback" className="sentence-filter-feedback" aria-live="polite">
    {validationMessage && <p className="hint">{validationMessage}</p>}
  </div>;
  const footer = <>
    {feedback}
    <button type="button" className="btn btn-primary" disabled={empty || !supported}
      aria-describedby={validationMessage ? "sentence-filter-feedback" : undefined}
      onClick={() => runViewTransition(() => onApply(activeDraft, mode, nextGeneral, shuffleDraft), "subtle")}>{t({ en: "Apply", id: "Terapkan" })}</button>
  </>;
  const fields = <div className="sheet-form sentence-filter-layout">
      <div className="sentence-filter-column">
      {!topicDialog && <fieldset className="sentence-filter-group">
        <legend>{t({ en: "Practice focus", id: "Fokus latihan" })}</legend>
        {variant === "sidebar" ? <select aria-label={t({ en: "Practice focus", id: "Fokus latihan" })} value={draft.focus ?? "general"}
          onChange={event => chooseFocus(event.target.value === "general" ? undefined : event.target.value as MultiQuizFilter["focus"])}>
          {focusGroups.map(group => <optgroup key={group.label} label={group.label}>
            {group.items.map(item => <option key={item.value ?? "general"} value={item.value ?? "general"}>{item.label}</option>)}
          </optgroup>)}
        </select> : <>
        <div className="grammar-practice-search">
          <input type="search" value={topicQuery} onChange={event => setTopicQuery(event.target.value)}
            aria-label={t({ en: "Search grammar topics", id: "Cari topik grammar" })}
            placeholder={t({ en: "Search topics…", id: "Cari topik…" })} />
        </div>
        <GrammarPracticePicker
          query={topicQuery}
          selection={draft.focus === "combined" ? { entry: "combined" } : draft.focus === "mixed"
            ? { entry: "mixedTopics", exercise: "arrange" }
            : draft.focus
              ? { entry: "topic", topicId: topicForSentenceFocus(draft.focus), exercise: "arrange" }
              : { entry: "tensePractice" }}
          onTensePractice={() => chooseFocus(undefined)}
          onArrange={chooseFocus}
          onCombined={() => chooseFocus("combined")}
            onMixedArrange={() => chooseFocus("mixed")}
          combinedOptions={<CombinedSettings selection={draft.combined} onChange={combined => setDraft({ ...draft, focus: "combined", combined })} />}
          descriptiveLevels
          mixedLevel={draft.mixedLevel ?? "all"}
          onMixedLevel={mixedLevel => setDraft({ ...selectSentenceFocus(draft, generalDraft, "mixed"), mixedLevel })}
          onGeneralTopic={topic => {
            const next = selectGeneralTopic(generalDraft, topic);
            setDraft(next); setGeneralDraft(next); setMode("arrange"); generalMode.current = "arrange";
          }}
          onCloze={topic => { onClose(); if (onOpenTopic) onOpenTopic(topic); else openClozePractice(locale, topic); }}
        /></>}
      </fieldset>}
      {topicDialog && draft.focus === "combined" && <CombinedSettings selection={draft.combined} onChange={combined => setDraft({ ...draft, combined })} />}
      {draft.focus === "relativeClause" && <fieldset className="sentence-filter-group content-swap-enter">
        <legend>{t({ en: "Relative clause pattern", id: "Pola relative clause" })}</legend>
        {draft.focus === "relativeClause" && <small>{t({ en: "Selected tenses apply to the main clause.", id: "Tense yang dipilih berlaku untuk kalimat utama." })}</small>}
        {draft.focus === "relativeClause" && <div className="tenses-pill-row" aria-label={t({ en: "Relative pronoun", id: "Kata penghubung" })}>
          {([["Semua", undefined], ["who", "who"], ["which", "which"]] as const).map(([label, value]) =>
            <button key={label} type="button" aria-pressed={draft.focusPattern === value}
              className={`tenses-option-pill ${draft.focusPattern === value ? "active" : ""}`}
              onClick={() => setDraft({ ...(structureFocus ? generalFilter : draft), focus: "relativeClause", focusPattern: value })}>
              {label === "Semua" ? t({ en: "Non-defining · all", id: "Sisipan berkoma · semua" }) : label}
            </button>)}
          {STRUCTURE_PATTERNS.relativeClause.map(item => <button key={item.value} type="button"
            aria-pressed={draft.focusPattern === item.value} className={`tenses-option-pill ${draft.focusPattern === item.value ? "active" : ""}`}
            onClick={() => changeStructure("relativeClause", item.value)}>{structurePatternLabel("relativeClause", item.value, locale)}</button>)}
        </div>}
      </fieldset>}
      {reasonFocus && <small>{t({ en: "Choose Present Simple, Past Simple, or both. The main clause uses positive verbal form.", id: "Pilih Present Simple, Past Simple, atau keduanya. Klausa utama memakai bentuk verbal positif." })}</small>}
      {!draft.focus && <fieldset className="sentence-filter-group content-swap-enter">
        <legend>{t({ en: "Practice pack", id: "Paket latihan" })}</legend>
        {variant === "sidebar" ? <div className="sentence-preset-options" role="radiogroup" aria-label={t({ en: "Practice pack", id: "Paket latihan" })}>
          {presets.map(preset => <label key={preset.id} className="sentence-compact-choice" title={preset.description}>
            <input type="radio" name={presetGroup} value={preset.id} checked={matchingSentencePreset(draft, locale)?.id === preset.id}
              onChange={() => { setDraft(copySentenceFilter(preset.filter)); setReasonTenses(undefined); }} />
            <span>{preset.label}</span>
          </label>)}
        </div> : <div className="sentence-preset-grid">
          {presets.map(preset => <button key={preset.id} type="button"
            aria-pressed={matchingSentencePreset(draft, locale)?.id === preset.id}
            className={`sentence-preset ${matchingSentencePreset(draft, locale)?.id === preset.id ? "active" : ""}`}
            onClick={() => { setDraft(copySentenceFilter(preset.filter)); setReasonTenses(undefined); }}>
            <strong>{preset.label}</strong><small>{preset.description}</small>
          </button>)}
        </div>}
        {!matchingSentencePreset(draft, locale) && <small>{t({ en: "Custom selection. Adjust tense, sentence type, and form below.", id: "Pilihan kustom. Atur tense, jenis, dan bentuk di bawah." })}</small>}
      </fieldset>}
      {structureFocus && draft.focus !== "relativeClause" && <fieldset key={draft.focus} className="sentence-filter-group content-swap-enter">
        <legend>{t({ en: "Practice pattern", id: "Pola latihan" })}</legend>
        <div className="tenses-pill-row" aria-label={t({ en: "Sentence structure pattern", id: "Pola struktur kalimat" })}>
          {draft.focus !== "reasonClause" && <button type="button" aria-pressed={!draft.focusPattern} className={`tenses-option-pill ${!draft.focusPattern ? "active" : ""}`}
            onClick={() => changeStructure(draft.focus as StructureFocus)}>{t({ en: "All patterns", id: "Semua pola" })}</button>}
          {STRUCTURE_PATTERNS[draft.focus as StructureFocus].map(item => <button key={item.value} type="button"
            aria-pressed={draft.focusPattern === item.value} className={`tenses-option-pill ${draft.focusPattern === item.value ? "active" : ""}`}
            onClick={() => changeStructure(draft.focus as StructureFocus, item.value)}>{structurePatternLabel(draft.focus as StructureFocus, item.value, locale)}</button>)}
        </div>
        <small>{draft.focus === "thereIt"
          ? t({ en: "Present/Past Simple with be; positive, negative, and yes/no questions.", id: "Present/Past Simple dengan be; positif, negatif, dan pertanyaan yes/no." })
          : draft.focus === "reasonClause"
            ? t({ en: "Present/Past Simple. Positive, negative, or Yes/No applies to the main clause; the connector clause stays positive.", id: "Present/Past Simple. Bentuk positif, negatif, atau Yes/No berlaku pada klausa utama; klausa penghubung tetap positif." })
            : t({ en: "Positive statement practice. Tense and sentence type follow the selected pattern.", id: "Latihan pernyataan positif. Tense dan jenis mengikuti pola yang dipilih." })}</small>
      </fieldset>}
      {frequencyFocus && <fieldset className="sentence-filter-group content-swap-enter">
          <legend>{t({ en: "Practice pattern", id: "Pola latihan" })}</legend>
          <div className="tenses-pill-row" aria-label={t({ en: "Adjectives and adverbs", id: "Adjective dan adverb" })}>
            <button type="button" aria-pressed={!draft.focusPattern} className={`tenses-option-pill ${!draft.focusPattern ? "active" : ""}`}
              onClick={() => setPattern()}>{t({ en: "All patterns", id: "Semua pola" })}</button>
            {ADJECTIVE_ADVERB_PATTERNS.map(item => <button key={item.value} type="button" aria-pressed={draft.focusPattern === item.value}
              className={`tenses-option-pill ${draft.focusPattern === item.value ? "active" : ""}`}
              onClick={() => setPattern(item.value)}>{locale === "en" ? item.labelEn : item.label}</button>)}
          </div>
          <small>{t({ en: "Practice frequency adverbs (after not in negatives), manner adverbs (after verb + object), and natural adjective order before nouns.", id: "Latih adverb frekuensi (setelah not pada negatif), adverb cara (setelah verb + objek), dan urutan kata sifat alami sebelum kata benda." })}</small>
      </fieldset>}
      {modalFocus && <>
      <fieldset className="sentence-filter-group">
        <legend>{t({ en: "Modal function", id: "Fungsi modal" })}</legend>
        <div className="tenses-pill-row">
          <button type="button" aria-pressed={!draft.modalFunction} className={`tenses-option-pill ${!draft.modalFunction ? "active" : ""}`}
            onClick={() => changeModal({ modalFunction: undefined, modalPattern: undefined })}>{t({ en: "All functions", id: "Semua fungsi" })}</button>
          {MODAL_FUNCTIONS.map(item => <button key={item.value} type="button" aria-pressed={draft.modalFunction === item.value}
            className={`tenses-option-pill ${draft.modalFunction === item.value ? "active" : ""}`}
            onClick={() => changeModal({ modalFunction: item.value, modalPattern: undefined,
              modalTime: modalPatterns({ modalFunction: item.value, modalTime: draft.modalTime }).length ? draft.modalTime : "present" })}>{locale === "en" ? item.labelEn : item.label}</button>)}
        </div>
      </fieldset>
      <fieldset className="sentence-filter-group">
        <legend>{t({ en: "Time / context", id: "Waktu / konteks" })}</legend>
        <div className="tenses-pill-row">
          <button type="button" aria-pressed={!draft.modalTime} className={`tenses-option-pill ${!draft.modalTime ? "active" : ""}`}
            onClick={() => changeModal({ modalTime: undefined, modalPattern: undefined })}>{t({ en: "All times", id: "Semua waktu" })}</button>
          {MODAL_TIMES.map(item => <button key={item.value} type="button" aria-pressed={draft.modalTime === item.value}
            disabled={!modalPatterns({ modalFunction: draft.modalFunction, modalTime: item.value }).length}
            className={`tenses-option-pill ${draft.modalTime === item.value ? "active" : ""}`}
            onClick={() => changeModal({ modalTime: item.value, modalPattern: undefined })}>{locale === "en" ? item.labelEn : item.label}</button>)}
        </div>
        <small>{t({ en: "Time follows the modal meaning. Past obligation uses had to; must have + V3 expresses a past deduction.", id: "Waktu mengikuti makna modal. Kewajiban masa lalu memakai had to; must have + V3 menyatakan kesimpulan." })}</small>
      </fieldset>
      <fieldset className="sentence-filter-group">
        <legend>{t({ en: "Practice pattern", id: "Pola latihan" })}</legend>
        <div className="tenses-pill-row" aria-label="Modal">
          <button type="button" aria-pressed={!draft.modalPattern} className={`tenses-option-pill ${!draft.modalPattern ? "active" : ""}`}
            onClick={() => changeModal({ modalPattern: undefined })}>{t({ en: "All patterns", id: "Semua pola" })}</button>
          {modalPatterns({ ...draft, modalPattern: undefined }).map(item => <button key={item.value} type="button" aria-pressed={draft.modalPattern === item.value}
            className={`tenses-option-pill ${draft.modalPattern === item.value ? "active" : ""}`}
            onClick={() => changeModal({ modalPattern: item.value })}>{modalPatternLabel(item, locale)}</button>)}
        </div>
        <small>{t({ en: "Build sentences with the selected pattern. Must not means prohibition; do not have to means no obligation.", id: "Susun sesuai pola yang dipilih. Must not berarti tidak boleh; do not have to berarti tidak perlu." })}</small>
      </fieldset>
      </>}
      {patternFocus && <fieldset className="sentence-filter-group">
        <legend>{t({ en: "Practice pattern", id: "Pola latihan" })}</legend>
        <div className="tenses-pill-row">
          <button type="button" className={`tenses-option-pill ${!draft.focusPattern ? "active" : ""}`}
            aria-pressed={!draft.focusPattern} onClick={() => setPattern()}>{t({ en: "All patterns", id: "Semua pola" })}</button>
          {FOCUS_PATTERNS[draft.focus as "agreement" | "participles" | "ellipsis" | "transitions" | "dependentPrepositions" | "collocations" | "passiveVoice" | "inversion" | "nounClauses" | "phrasalVerbs" | "determiners" | "questions" | "pronouns" | "plurals" | "articles" | "timePrepositions" | "comparisons" | "gerundInfinitive" | "quantifiers" | "conditionals"].map(item =>
            <button key={item.value} type="button" aria-pressed={draft.focusPattern === item.value}
              className={`tenses-option-pill ${draft.focusPattern === item.value ? "active" : ""}`}
              onClick={() => setPattern(item.value as FocusPattern)}>
              {locale === "en" && "labelEn" in item ? item.labelEn : item.label}
            </button>)}
        </div>
        {agreementFocus && <small>{t({ en: "Match the verb or be to the true head of the subject: intervening phrases, everyone/each of, a/the number of, and either…or / neither…nor.", id: "Sesuaikan verb atau be dengan inti subjek: frasa penyela, everyone/each of, a/the number of, serta either…or / neither…nor." })}</small>}
        {participleFocus && <small>{t({ en: "Condense active clauses with V-ing, passive clauses with V3, and earlier completed actions with Having + V3.", id: "Ringkas klausa aktif dengan V-ing, klausa pasif dengan V3, dan kejadian yang selesai lebih dulu dengan Having + V3." })}</small>}
        {ellipsisFocus && <small>{t({ en: "Use the context sentence to build short agreements (So/Neither), clause substitutions (so/not), noun substitutions (one/ones), or ellipsis after auxiliaries and to.", id: "Gunakan kalimat konteks untuk menyusun respons singkat (So/Neither), substitusi klausa (so/not), substitusi benda (one/ones), atau elipsis setelah auxiliary dan to." })}</small>}
        {dependentPrepositionFocus && <small>{t({ en: "The preposition is hidden at ___: recall which one the verb, adjective, or noun always takes. After a preposition, verbs take the -ing form; in contrast items, choose by meaning.", id: "Preposisi disembunyikan pada ___: ingat preposisi yang selalu mengikuti verb, adjective, atau noun tersebut. Setelah preposisi, kata kerja berbentuk V-ing; pada pasangan yang sering tertukar, pilih berdasarkan makna." })}</small>}
        {transitionFocus && <small>{t({ en: "Choose the connector that fits how the second sentence relates to the first (contrast, result, addition, or alternative). Start the sentence with it and add a comma; in one sentence, use a semicolon before it.", id: "Pilih penghubung sesuai hubungan kalimat kedua dengan kalimat pertama (pertentangan, akibat, tambahan, atau alternatif). Letakkan di awal kalimat lalu beri koma; dalam satu kalimat, pakai titik koma sebelumnya." })}</small>}
        {collocationFocus && <small>{t({ en: "Choose the natural verb collocation (the verb is hidden in the cue) and conjugate it in the selected tense and form.", id: "Pilih kata kerja pasangan yang alami (kata kerja disembunyikan pada cue) lalu konjugasikan sesuai tense dan bentuk pilihan." })}</small>}
        {passiveVoiceFocus && <small>{t({ en: "Practice core passive (be + V3), modal passive (modal + be + V3), get-passive, and reporting passive (It is said / Subject is expected to).", id: "Latih pasif dasar (be + V3), modal passive (modal + be + V3), get-passive, dan reporting passive (It is said / Subjek + be + V3 + to V1)." })}</small>}
        {inversionFocus && <small>{t({ en: "Place the negative expression first and invert auxiliary + subject, or emphasize the doer with It is/was … who/that.", id: "Tempatkan ekspresi negatif di awal lalu balik auxiliary + subjek, atau tekankan pelaku dengan It is/was … who/that." })}</small>}
        {nounClauseFocus && <small>{t({ en: "Practice that-clauses, whether/if, and statement-order wh-clauses. The chosen tense applies to the noun clause; positive, negative, or Yes/No applies to the main clause.", id: "Latih that-clause, whether/if, dan wh-clause berurutan pernyataan. Tense pilihan berlaku pada noun clause; bentuk positif, negatif, atau Yes/No berlaku pada klausa utama." })}</small>}
        {phrasalVerbFocus && <small>{t({ en: "Practice separable phrasal verbs with nouns or pronouns (pronouns must go in the middle) and inseparable or three-word phrasal verbs.", id: "Latih phrasal verb separable dengan benda atau pronoun (pronoun wajib di tengah) serta phrasal verb inseparable dan tiga kata." })}</small>}
        {determinerFocus && <small>{t({ en: "Choose this/these for near items and that/those for far items. Match singular or plural nouns and be in nominal sentences.", id: "Pilih this/these untuk benda dekat dan that/those untuk benda jauh. Sesuaikan benda tunggal/jamak serta bentuk be pada kalimat nominal." })}</small>}
        {questionFocus && <small>{t({ en: "Practice direct WH questions, question tags, or indirect questions. For indirect questions, the chosen tense applies to the embedded clause.", id: "Latih WH langsung, question tag, atau indirect question. Pada indirect question, tense pilihan berlaku untuk klausa di dalamnya." })}</small>}
        {pronounFocus && <small>{t({ en: "Replace the named person or owner with a subject pronoun, object pronoun, or possessive determiner.", id: "Ganti nama orang atau pemilik dengan subject pronoun, object pronoun, atau possessive determiner." })}</small>}
        {pluralFocus && <small>{t({ en: "Choose singular or plural nouns using the given quantity. Both regular and irregular plurals appear.", id: "Tentukan bentuk noun dari jumlah yang diberikan. Plural regular dan irregular tersedia." })}</small>}
        {articleFocus && <small>{t({ en: "Choose a or an for a non-specific singular noun, or the for a specific one.", id: "Pilih a atau an untuk satu benda yang tidak spesifik, atau the untuk benda tertentu." })}</small>}
        {conditionalFocus && <small>{t({ en: "The conditional type determines the tense combination in the condition and result clauses.", id: "Jenis conditional menentukan kombinasi tense pada syarat dan hasil." })}</small>}
        {comparisonFocus && <small>{t({ en: "Choose comparisons of two items or a group. The data and target subject determine the answer direction.", id: "Pilih perbandingan dua hal atau anggota dalam kelompok. Data dan subjek target menentukan arah jawaban." })}</small>}
        {timePrepositionFocus && <small>{t({ en: "Time and place cues omit the preposition. Use the selected pattern to complete the sentence.", id: "Bahan waktu dan tempat belum berisi preposisi. Gunakan pola yang dipilih untuk melengkapi kalimat." })}</small>}
      </fieldset>}
      {gerundFocus && <>
        <fieldset className="sentence-filter-group">
          <legend>{t({ en: "Pattern group", id: "Kelompok pola" })}</legend>
          <div className="tenses-pill-row" aria-label={t({ en: "Gerund and to-infinitive groups", id: "Kelompok gerund dan to-infinitive" })}>
            <button type="button" aria-pressed={!draft.gerundFamily} className={`tenses-option-pill ${!draft.gerundFamily ? "active" : ""}`}
              onClick={() => changeGerund()}>{t({ en: "Mix all groups", id: "Campuran semua kelompok" })}</button>
            {GERUND_FAMILIES.map(family => <button key={family.value} type="button" aria-pressed={draft.gerundFamily === family.value}
              className={`tenses-option-pill ${draft.gerundFamily === family.value ? "active" : ""}`}
              onClick={() => changeGerund(family.value)}>{gerundFamilyInfo(family.value, locale).label}</button>)}
          </div>
          <small>{draft.gerundFamily ? gerundFamilyInfo(draft.gerundFamily, locale).description : t({ en: "Cycles through patterns matching your tense, type, and form filters.", id: "Latihan bergiliran melalui pola dan makna yang sesuai pilihan tense, jenis, serta bentuk." })}</small>
        </fieldset>
        <fieldset className="sentence-filter-group">
          <legend>{t({ en: "Practice pattern", id: "Pola latihan" })}</legend>
          <div className="tenses-pill-row" aria-label={t({ en: "Gerund and to-infinitive patterns", id: "Pola gerund dan to-infinitive" })}>
            <button type="button" aria-pressed={!draft.focusPattern} className={`tenses-option-pill ${!draft.focusPattern ? "active" : ""}`}
              onClick={() => changeGerund(draft.gerundFamily)}>{t({ en: "All patterns in group", id: "Semua pola dalam kelompok" })}</button>
            {gerundPatterns({ gerundFamily: draft.gerundFamily }).map(pattern => <button key={pattern.value} type="button"
              aria-pressed={draft.focusPattern === pattern.value} className={`tenses-option-pill ${draft.focusPattern === pattern.value ? "active" : ""}`}
              onClick={() => changeGerund(draft.gerundFamily, pattern.value)}>{gerundPatternLabel(pattern.value, locale)}</button>)}
          </div>
          <small>{gerundPatterns(draft).length === 1 ? gerundPatternRule(gerundPatterns(draft)[0].value, locale) : t({ en: "The verb form depends on pattern and context. Some items accept multiple valid answers.", id: "Bentuk kegiatan ditentukan pola dan konteks. Beberapa soal menerima lebih dari satu jawaban." })}</small>
        </fieldset>
      </>}
      </div>
      {!mixedFocus && <div className="sentence-filter-column">
      {!conditionalFocus && !modalFocus && <>
      <details className="sentence-tense-picker" open={tenseExpanded}
        onToggle={event => setTenseExpanded(event.currentTarget.open)}>
        <summary>Tense · {reasonFocus && activeDraft.tenses.length === 1 ? TENSE_LABELS[activeDraft.tenses[0]] :
          !reasonFocus && allTenses
            ? t({ en: "All tenses", id: "Semua tense" })
            : t({ en: `${activeDraft.tenses.length} tenses selected`, id: `${activeDraft.tenses.length} tense dipilih` })}</summary>
        <fieldset className="sentence-filter-group" aria-label="Tense">
          <button type="button" className="inline-popup-link" onClick={() => setTenses(allTenses ? [] : [...availableTenses])}>
            {allTenses
              ? t({ en: "Clear all tenses", id: "Kosongkan pilihan tense" })
              : t({ en: "Select all tenses", id: "Pilih semua tense" })}</button>
          {(["present", "past", "future"] as const).filter(time => availableTenses.some(tense => tense.startsWith(time))).map(time => {
            const label = time === "present" ? "Present" : time === "past" ? "Past" : "Future";
            const options = availableTenses.filter(tense => tense.startsWith(time)).map(tense =>
              <label key={tense} className="rare-toggle">
                <input type="checkbox" disabled={!availableTenses.includes(tense)} checked={activeDraft.tenses.includes(tense)}
                  onChange={() => setTenses(toggle(activeDraft.tenses, tense))} />
                <span>{TENSE_LABELS[tense]}</span>
              </label>);
            return variant === "sidebar" ? <details key={time} className="sentence-tense-section"
              open={activeDraft.tenses.some(tense => tense.startsWith(time))}>
              <summary>{label}</summary><div className="sentence-tense-options">{options}</div>
            </details> : <div key={time} className="sentence-tense-options"><strong>{label}</strong>{options}</div>;
          })}
        </fieldset>
      </details>
      </>}
      {quantifierFocus && <p className="note">{t({ en: "Quantifiers support Present, Past, and Future Simple. Negative some/any is available for Verbal sentences so any stays in object position.", id: "Quantifiers mendukung Present, Past, dan Future Simple. Some / any negatif tersedia untuk jenis Verbal agar any tetap menjadi objek." })}</p>}
      {!modalDialog && <FilterSection title={t({ en: "Sentence type", id: "Jenis kalimat" })} accordion={variant === "sidebar"}
        disabled={reasonFocus || conditionalFocus || modalFocus || comparisonFocus || timePrepositionFocus || fixedNounFocus}>
        {!reasonFocus && !conditionalFocus && !modalFocus && !comparisonFocus && !timePrepositionFocus && !fixedNounFocus && <button type="button" className="inline-popup-link"
          onClick={() => setModes(availableModes.every(m => draft.modes.includes(m)) ? [] : [...availableModes])}>
          {availableModes.every(m => draft.modes.includes(m))
            ? t({ en: "Clear sentence types", id: "Kosongkan pilihan jenis" })
            : t({ en: "Select all types", id: "Pilih semua jenis" })}</button>}
        <div className="tenses-pill-row">
          {(["verbal", "nominal", "passive"] as Mode[]).map(mode =>
            <button key={mode} type="button" disabled={!availableModes.includes(mode)} aria-pressed={activeDraft.modes.includes(mode)}
              className={`tenses-option-pill ${activeDraft.modes.includes(mode) ? "active" : ""}`}
              onClick={() => setModes(toggle(draft.modes, mode))}>
              {MODE_LABELS[mode].replace(/\s*\(.*\)/, "")}
            </button>)}
        </div>
      </FilterSection>}
      {conditionalFocus && <small>{t({ en: "This focus uses verbal result clauses.", id: "Latihan ini menggunakan klausa hasil verbal." })}</small>}
      {gerundFocus && <small>{t({ en: "Tense, type, and form follow the main predicate. Passive gerund/infinitive forms are practiced under advanced patterns.", id: "Tense, jenis, dan bentuk mengikuti predikat utama. Passive pada kegiatan (being invited / to be invited) dilatih di Bentuk lanjutan. Ketersediaan pilihan mengikuti pola yang dipilih." })}</small>}
      {comparisonFocus && <small>{t({ en: "Nominal practice with be in Present, Past, or Future Simple. Positive, negative, and Yes/No are supported.", id: "Latihan nominal dengan be dalam Present, Past, atau Future Simple. Positif, negatif, dan Yes/No tersedia." })}</small>}
      {timePrepositionFocus && <small>{t({ en: "Verbal Simple and Present Perfect; positive, negative, and Yes/No. Available combinations depend on the pattern.", id: "Simple dan Present Perfect verbal; positif, negatif, dan Yes/No. Kombinasi tersedia mengikuti pola." })}</small>}
      {modalFocus && !modalDialog && <small>{t({ en: "Modals use verbal actions, including be able to and be allowed to.", id: "Modals menggunakan tindakan verbal, termasuk pola be able to dan be allowed to." })}</small>}
      {!questionFocus && <fieldset className="sentence-filter-group" disabled={reasonFocus}>
        <legend>{t({ en: "Sentence form", id: "Bentuk kalimat" })}</legend>
        {!reasonFocus && <button type="button" className="inline-popup-link" onClick={() => {
          const forms = availableForms;
          setForms(forms.every(form => draft.forms.includes(form)) ? [] : [...forms]);
        }}>{availableForms.every(form => draft.forms.includes(form))
          ? t({ en: "Clear sentence forms", id: "Kosongkan pilihan bentuk" })
          : t({ en: "Select all forms", id: "Pilih semua bentuk" })}</button>}
        <div className="tenses-pill-row">
          {(["positive", "negative", "yesNoQuestion", "whQuestion"] as SentenceForm[]).map(form =>
            <button key={form} type="button" disabled={!availableForms.includes(form)} aria-pressed={activeDraft.forms.includes(form)}
              className={`tenses-option-pill ${activeDraft.forms.includes(form) ? "active" : ""}`}
              onClick={() => setForms(toggle(draft.forms, form))}>
              {FORM_LABELS[form]}
            </button>)}
        </div>
      </fieldset>}
      {limitedForms && !articleFocus && !questionFocus && <small>{t({ en: "WH-questions are not yet available for this focus.", id: "WH-question belum tersedia untuk fokus ini." })}</small>}
      {modalFocus && <small>{t({ en: "Forms that don't fit the selected function or pattern are disabled. Possibility and deduction use statements.", id: "Bentuk yang tidak sesuai fungsi/pola dinonaktifkan. Latihan kemungkinan dan kesimpulan memakai pernyataan." })}</small>}

      {!draft.focus && <details className="sentence-extra-settings" open={mode !== "arrange"}>
        <summary>{t({ en: "Hints & practice modes", id: "Bantuan & latihan lainnya" })}</summary>
        <PracticeModePicker value={mode} onChange={setMode} compact={variant === "sidebar"} />
      </details>}
      {mode !== "translate" && <fieldset className="sentence-filter-group">
        <legend>{t({ en: "Word cues", id: "Bahan kata" })}</legend>
        <button type="button" className="cue-switch cue-switch-setting" role="switch"
          aria-checked={shuffleDraft} onClick={() => setShuffleDraft(value => !value)}>
          <span>{t({ en: "Shuffle cues", id: "Acak bahan" })}</span>
          <span aria-hidden="true" className="cue-switch-track" />
        </button>
        <small>{t({ en: "Randomize the order of word cues so you build sentences without relying on the shown sequence.", id: "Acak urutan bahan kata agar menyusun kalimat tidak bergantung pada urutan tampilan." })}</small>
      </fieldset>}
      </div>}
    </div>;

  if (variant === "sidebar") return <aside className="sentence-settings-sidebar" aria-labelledby="sentence-settings-title">
    <div className="sentence-settings-header">
      <div className="sentence-settings-title-row">
        <h2 id="sentence-settings-title">{t({ en: "Practice settings", id: "Pengaturan latihan" })}</h2>
        <button type="button" className="sentence-settings-reset" title={t({ en: "Reset to Starter pack", id: "Reset ke paket Dasar" })} onClick={resetSettings}>Reset</button>
      </div>
      <p>{t({ en: "Changes apply immediately.", id: "Pilihan langsung diterapkan ke soal." })}</p>
    </div>
    <div className="sentence-settings-body">{fields}</div>
    {validationMessage && <div className="sentence-settings-feedback">{feedback}</div>}
  </aside>;

  return <BottomSheet open swipeToClose={false} onClose={onClose} title={modalDialog ? t({ en: "Modal practice settings", id: "Pengaturan latihan modal" }) : t({ en: "Practice settings", id: "Pengaturan latihan" })}
    panelClassName="sentence-settings-panel" footer={footer}>
    {fields}
  </BottomSheet>;
}
