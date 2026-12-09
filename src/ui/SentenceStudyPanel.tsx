import type { ReactNode, Ref } from "react";
import { useLocale } from "../i18n/LocaleContext";

export type SentenceStudyView = "material" | "analysis";

export function SentenceStudyPanel({ open, onOpen, openButtonRef, view, onViewChange, onClose, solved, supportsAnalysis,
  title, emptyTitle, emptyDescription, children }: {
  open: boolean;
  onOpen: () => void;
  openButtonRef?: Ref<HTMLButtonElement>;
  view: SentenceStudyView;
  onViewChange: (view: SentenceStudyView) => void;
  onClose: () => void;
  solved: boolean;
  supportsAnalysis: boolean;
  title?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  children: ReactNode;
}) {
  const { t } = useLocale();
  const resolvedTitle = title ?? t({ en: "Sentence guide", id: "Materi kalimat" });
  const resolvedEmptyTitle = emptyTitle ?? t({ en: "Study sentence pattern", id: "Pelajari pola kalimat" });
  const resolvedEmptyDesc = emptyDescription ?? t({
    en: "View the formula, explanation, and examples to help with this exercise.",
    id: "Lihat rumus, penjelasan, dan contoh untuk membantu mengerjakan soal ini.",
  });

  if (!open) return <aside className="sentence-study-panel is-collapsed" id="sentence-study-panel"
    aria-labelledby="sentence-study-empty-title">
    <div className="sentence-study-empty view-panel-enter">
      <h2 id="sentence-study-empty-title">{resolvedEmptyTitle}</h2>
      <p>{resolvedEmptyDesc}</p>
      <button type="button" ref={openButtonRef} className="sentence-study-open" onClick={onOpen}
        aria-expanded="false" aria-controls="sentence-study-panel">{t({ en: "Open guide", id: "Buka materi" })}</button>
    </div>
  </aside>;

  return <aside className="sentence-study-panel" id="sentence-study-panel" aria-labelledby="sentence-study-title">
    <div className="sentence-study-header">
      <h2 id="sentence-study-title">{resolvedTitle}</h2>
      <button type="button" className="sheet-close" onClick={onClose} aria-label={t({ en: "Close study panel", id: "Tutup panel materi" })}>×</button>
    </div>
    <div className={`sentence-study-views${supportsAnalysis ? "" : " is-single-view"}`} role="group" aria-label={t({ en: `${resolvedTitle} sections`, id: `Isi ${resolvedTitle.toLowerCase()}` })}>
      <button type="button" aria-pressed={view === "material"} onClick={() => onViewChange("material")}>{t({ en: "Guide", id: "Materi" })}</button>
      {supportsAnalysis && <button type="button" aria-pressed={view === "analysis"} disabled={!solved}
        onClick={() => onViewChange("analysis")}>{t({ en: "Answer analysis", id: "Analisis jawaban" })}</button>}
    </div>
    <div className="sentence-study-body view-panel-enter" key={view}>
      {children}
      {!solved && supportsAnalysis && <p className="sentence-study-note">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
        <span>{t({ en: "Answer analysis unlocks once you complete this item.", id: "Analisis jawaban tersedia setelah soal selesai." })}</span>
      </p>}
    </div>
  </aside>;
}
