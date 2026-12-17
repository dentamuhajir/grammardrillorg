import { availableModifiers, combinedCount, combinedPartners, combinedTopics, type CombinedModifier, type CombinedSelection, type CombinedTopic } from "../grammar/combinedPatterns";
import { BASICS_LABELS } from "../grammar/labels";
import { useLocale } from "../i18n/LocaleContext";

const modifierLabels = {
  presentSimple: { en: "Present Simple", id: "Present Simple" },
  pastSimple: { en: "Past Simple", id: "Past Simple" },
  should: { en: "Advice · should", id: "Saran · should" },
  can: { en: "Ability or permission · can", id: "Kemampuan atau izin · can" },
  must: { en: "Necessity · must", id: "Keharusan · must" },
};

export function CombinedSettings({ selection = {}, onChange, compact = false }: {
  selection?: CombinedSelection;
  onChange: (selection?: CombinedSelection) => void;
  compact?: boolean;
}) {
  const { t, locale } = useLocale();
  const { primary, partner, modifier } = selection;
  const count = combinedCount(selection).toLocaleString(locale);
  const modifiers = availableModifiers(selection);
  const hasTense = modifiers.includes("pastSimple") || modifiers.includes("presentSimple");
  const hasModal = modifiers.includes("should");
  return <fieldset className={`sentence-filter-group combined-settings${compact ? " sentence-sidebar-presets" : ""}`}>
    <legend className={compact ? "sentence-sidebar-subhead" : undefined}>{t({ en: "Pattern pair", id: "Pasangan pola" })}</legend>
    <div className="combined-settings-fields">
      <label className="combined-settings-field">
        <span className="combined-settings-label">{t({ en: "Main focus", id: "Fokus utama" })}</span>
        <select value={primary ?? ""} onChange={e => onChange(e.target.value ? { primary: e.target.value as CombinedTopic } : undefined)}>
          <option value="">{t({ en: "Automatic (all pairs)", id: "Otomatis (semua pasangan)" })}</option>
          {combinedTopics.map(topic => <option key={topic} value={topic}>{BASICS_LABELS[topic]}</option>)}
        </select>
      </label>
      {primary && <>
        <label className="combined-settings-field">
          <span className="combined-settings-label">{t({ en: "Combine with", id: "Gabungkan dengan" })}</span>
          <select value={partner ?? ""} onChange={e => onChange({ primary, partner: e.target.value as CombinedTopic || undefined })}>
            <option value="">{t({ en: "Any available partner", id: "Semua pasangan yang cocok" })}</option>
            {combinedPartners(primary).map(topic => <option key={topic} value={topic}>
              {topic === primary ? t({ en: "Another pattern in this topic", id: "Pola lain dalam topik ini" }) : BASICS_LABELS[topic]}
            </option>)}
          </select>
        </label>
        <label className="combined-settings-field">
          <span className="combined-settings-label">{hasTense && hasModal ? t({ en: "Tense or modal function", id: "Tense atau fungsi modal" })
            : hasTense ? "Tense" : t({ en: "Modal function", id: "Fungsi modal" })}</span>
          <select value={modifier ?? ""} onChange={e => onChange({ primary, partner, modifier: e.target.value as CombinedModifier || undefined })}>
            <option value="">{t({ en: "All available", id: "Semua yang cocok" })}</option>
            {modifiers.map(value => <option key={value} value={value}>{t(modifierLabels[value])}</option>)}
          </select>
        </label>
      </>}
    </div>
    <small className="combined-settings-count" aria-live="polite">{t({ en: `${count} sentences available`, id: `${count} kalimat tersedia` })}</small>
  </fieldset>;
}
