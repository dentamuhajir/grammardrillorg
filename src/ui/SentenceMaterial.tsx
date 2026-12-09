import { SUBJECTS } from "../grammar/data/subjects";
import { effectiveTense, sentenceGuide } from "../grammar/explanations";
import { changeExplorerQuestion, EXPLORER_VERBS, initialExplorerQuestion } from "../grammar/explorer";
import { isContinuous, MODE_LABELS, TENSE_LABELS } from "../grammar/labels";
import { getPassiveNote } from "../grammar/tenseGuides";
import { buildAppHref, getAppBase } from "../routing";
import type { Question } from "../grammar/types";
import { TenseGuideCard } from "./TenseGuideCard";
import { useLocale } from "../i18n/LocaleContext";

export function SentenceMaterial({question, solved, attempted, onExplore}: {
  question: Question;
  solved: boolean;
  attempted: boolean;
  onExplore: (question: Question) => void;
}) {
  const { locale, t } = useLocale();
  const tense = effectiveTense(question);
  const example = solved ? question : changeExplorerQuestion(initialExplorerQuestion(), {
    mode: question.mode, tense, form: question.form,
    subject: SUBJECTS.find(subject => subject.text === (question.subject.text === "Emma" ? "Daniel" : "Emma"))!,
    verb: EXPLORER_VERBS.find(verb => verb.base === (question.verb?.base === "write" ? "eat" : "write"))!,
    complement: isContinuous(tense)
      ? {text: "careful", kind: "adjective", behavioral: true}
      : {text: "ready", kind: "adjective"},
  });
  const guide = sentenceGuide(example, locale);
  return <div className="sheet-content-stack sentence-material-content">
    <div className="tags">
      <span className="tag tag-tense">{TENSE_LABELS[tense]}</span>
      <span className="tag">{MODE_LABELS[question.mode]}</span>
    </div>
    <section aria-label={t({ en: "Sentence formula", id: "Rumus kalimat" })}>
      <h3 className="sheet-section-label">{t({ en: "Formula", id: "Rumus" })}</h3>
      <p className="sentence-formula">{guide.formula}</p>
    </section>
    {question.mode === "passive" && <p className="note">{getPassiveNote(locale)}</p>}
    <section aria-label={t({ en: "Example sentence", id: "Contoh materi" })}>
      <h3>{solved ? t({ en: "Example sentence", id: "Contoh kalimat" }) : t({ en: "Another example", id: "Contoh lain" })}</h3>
      <p lang="en">{example.answer}</p>
    </section>
    <section aria-label={t({ en: "Tense guide", id: "Panduan tense" })}>
      <h3 className="sheet-section-label">{t({ en: `${TENSE_LABELS[tense]} Guide`, id: `Panduan ${TENSE_LABELS[tense]}` })}</h3>
      <TenseGuideCard tense={tense} activeSignal={question.timeSignal} compact />
    </section>
    {["presentSimple", "presentContinuous", "futureSimple"].includes(tense) && <p className="note">
      {t({ en: "Tomorrow indicates future time, but does not automatically require will. Context can also call for going to, Present Continuous, or Present Simple for a timetable. ", id: "Tomorrow menunjukkan waktu mendatang, tetapi tidak otomatis harus memakai will. Sesuai konteks, kita juga dapat memakai going to, Present Continuous, atau Present Simple untuk jadwal. " })}
      <a href={buildAppHref(locale, "playbooks", getAppBase(), "plans-advice")}>{t({ en: "Compare future forms in Plans & Advice", id: "Bandingkan bentuk masa depan di Bikin Rencana & Kasih Saran" })}</a>
    </p>}
    <button type="button" className="btn btn-ghost"
      onClick={() => onExplore(solved || attempted ? question : example)}>
      {t({ en: "Explore further in Tenses Explorer", id: "Pelajari lebih lanjut di Tenses Explorer" })}
    </button>
  </div>;
}
