import { useId, useState } from "react";
import type { MultiQuizFilter } from "../grammar/generator";
import type { SentencePracticeMode } from "../grammar/practiceMode";
import {
  copySentenceFilter,
  getSentencePresets,
  matchingSentencePreset,
  selectSentenceFocus,
  selectGeneralTopic,
  STARTER_SENTENCE_FILTER,
} from "../grammar/sentenceSettings";
import { useLocale } from "../i18n/LocaleContext";
import type { BasicsFilter } from "../grammar/basics/engine";
import { topicForSentenceFocus } from "../grammar/topicCatalog";
import { GrammarPracticePicker } from "./GrammarPracticePicker";
import { CombinedSettings } from "./CombinedSettings";
import { openClozePractice } from "./practiceNavigation";

export function SentenceSidebar({
  filter,
  generalFilter,
  practiceMode,
  generalPracticeMode = practiceMode,
  summaryText,
  onSelect,
  onOpenSettings,
  onOpenTopic,
}: {
  filter: MultiQuizFilter;
  generalFilter: MultiQuizFilter;
  practiceMode: SentencePracticeMode;
  generalPracticeMode?: SentencePracticeMode;
  summaryText: string;
  onSelect: (filter: MultiQuizFilter, mode: SentencePracticeMode, general: MultiQuizFilter) => void;
  onOpenSettings: () => void;
  onOpenTopic?: (topic: BasicsFilter) => void;
}) {
  const { locale, t } = useLocale();
  const [search, setSearch] = useState("");
  const presetGroupName = useId();
  const presets = getSentencePresets(locale);
  const activePreset = matchingSentencePreset(filter, locale);
  const isDefault = activePreset?.id === "basic" && practiceMode === "arrange";

  function chooseFocus(focus: MultiQuizFilter["focus"]) {
    const general = filter.focus ? generalFilter : { ...filter, focus: undefined, focusPattern: undefined };
    const next = selectSentenceFocus(filter, general, focus);
    onSelect(next, focus ? "arrange" : generalPracticeMode, general);
  }

  function choosePreset(presetFilter: MultiQuizFilter) {
    const next = copySentenceFilter(presetFilter);
    onSelect(next, practiceMode, next);
  }

  function resetAll() {
    const starter = copySentenceFilter(STARTER_SENTENCE_FILTER);
    onSelect(starter, "arrange", starter);
  }

  return (
    <aside className="sentence-settings-sidebar sentence-nav-sidebar" aria-labelledby="sentence-nav-title">
      <div className="sentence-settings-header">
        <div className="sentence-settings-title-row">
          <h2 id="sentence-nav-title">{t({ en: "Practice focus", id: "Fokus latihan" })}</h2>
          {!isDefault && (
            <button
              type="button"
              className="sentence-settings-reset"
              title={t({ en: "Reset to Starter pack", id: "Reset ke paket Dasar" })}
              onClick={resetAll}
            >
              Reset
            </button>
          )}
        </div>
        <p>{t({ en: "Choose tense practice or a grammar topic.", id: "Pilih Latihan Tense atau topik grammar." })}</p>
        <div className="topics-search-box">
          <input
            type="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder={t({ en: "Search topics (e.g. articles, modal, if)…", id: "Cari topik (mis. articles, modal, if)…" })}
            aria-label={t({ en: "Search grammar topics", id: "Cari topik grammar" })}
          />
          {search && (
            <button
              type="button"
              className="topics-search-clear"
              onClick={() => setSearch("")}
              aria-label={t({ en: "Clear search", id: "Bersihkan pencarian" })}
            >
              ×
            </button>
          )}
        </div>
      </div>

      <div className="sentence-settings-body">
          <GrammarPracticePicker
            selection={filter.focus === "combined" ? { entry: "combined" } : filter.focus === "mixed"
              ? { entry: "mixedTopics", exercise: "arrange" }
              : filter.focus
                ? { entry: "topic", topicId: topicForSentenceFocus(filter.focus), exercise: "arrange" }
                : { entry: "tensePractice" }}
            tenseOptions={<fieldset className="sentence-filter-group sentence-sidebar-presets">
              <legend className="sentence-sidebar-subhead">{t({ en: "Quick packs", id: "Paket cepat" })}</legend>
              <div className="sentence-sidebar-preset-grid" role="radiogroup" aria-label={t({ en: "Practice packs", id: "Paket latihan" })}>
                {presets.map(preset => (
                  <label
                    key={preset.id}
                    className={`sentence-sidebar-preset-chip ${activePreset?.id === preset.id ? "active" : ""}`}
                    title={preset.description}
                  >
                    <input
                      type="radio"
                      name={presetGroupName}
                      value={preset.id}
                      checked={activePreset?.id === preset.id}
                      onChange={() => choosePreset(preset.filter)}
                    />
                    <span>{preset.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>}
            combinedOptions={<CombinedSettings
              compact
              selection={filter.combined}
              onChange={combined => onSelect({ ...filter, focus: "combined", combined }, "arrange", generalFilter)}
            />}
            query={search}
            onTensePractice={() => chooseFocus(undefined)}
            onCloze={topic => onOpenTopic ? onOpenTopic(topic) : openClozePractice(locale, topic)}
            onArrange={chooseFocus}
            onCombined={() => chooseFocus("combined")}
            onMixedArrange={() => chooseFocus("mixed")}
            mixedLevel={filter.mixedLevel ?? "all"}
            onMixedLevel={mixedLevel => onSelect({ ...filter, focus: "mixed", mixedLevel }, "arrange", generalFilter)}
            onGeneralTopic={topic => {
              const next = selectGeneralTopic(generalFilter, topic);
              onSelect(next, "arrange", next);
            }}
          />
      </div>

      <div className="sentence-sidebar-footer">
        <div className="sentence-sidebar-summary">
          <span className="sentence-sidebar-summary-label">{t({ en: "Active filter", id: "Filter aktif" })}</span>
          <span className="sentence-sidebar-summary-text" title={summaryText}>{summaryText}</span>
        </div>
        {filter.focus !== "mixed" && filter.focus !== "combined" && <button
          type="button"
          className="sentence-sidebar-customize-btn"
          onClick={onOpenSettings}
        >
          <span>{t({ en: "⚙ Patterns & filters…", id: "⚙ Atur pola & filter…" })}</span>
        </button>}
      </div>
    </aside>
  );
}
