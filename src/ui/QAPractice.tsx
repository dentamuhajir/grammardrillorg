import { useEffect, useState } from "react";
import {
  checkQA,
  INTENT_LABELS,
  QA_POOL,
  qaDeck,
  QA_TENSE_LABELS,
  type Intent,
  type QAFilter,
  type QAResult,
  type QATense,
} from "../grammar/qa/engine";
import { QADialoguePractice } from "./QADialoguePractice";
import { BottomSheet } from "./BottomSheet";
import { SuccessBadge, CheckIcon } from "./FeedbackIcons";
import { SpokenSentence } from "./SpokenSentence";
import { VoiceInputBar } from "./VoiceInputBar";
import { useDesktopLayout } from "./useDesktopLayout";
import { useSwipeCard } from "./useSwipeCard";
import { QuestionAskingPractice } from "./QuestionAskingPractice";
import { useLocale } from "../i18n/LocaleContext";
import { runViewTransition } from "./viewTransition";

const INTENTS = Object.keys(INTENT_LABELS) as Intent[];
const TENSES = Object.keys(QA_TENSE_LABELS) as QATense[];

function intentOptionLabel(intent: Intent): string {
  if (intent === "yesNo") return "Yes / No";
  if (intent === "howLong") return `How long · ${INTENT_LABELS[intent]}`;
  if (intent === "howOften") return `How often · ${INTENT_LABELS[intent]}`;
  return `${intent[0].toUpperCase() + intent.slice(1)} · ${INTENT_LABELS[intent]}`;
}

function qaSummary(filter: QAFilter): string {
  const t =
    filter.tense === "all"
      ? "Semua struktur"
      : QA_TENSE_LABELS[filter.tense];
  const i =
    filter.intent === "all"
      ? "Semua jenis tanya"
      : intentOptionLabel(filter.intent);
  return `${t} · ${i}${filter.prepositionOnly ? " · Dengan preposisi" : ""}`;
}

export function QASession({ filter, desktop = false }: { filter: QAFilter; desktop?: boolean }) {
  const [deck, setDeck] = useState(() => qaDeck(filter));
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<QAResult | null>(null);
  const [attempted, setAttempted] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [exampleOpen, setExampleOpen] = useState(false);
  const q = deck[index];
  const finished = result?.status === "correct" || revealed;

  function next() {
    if (index + 1 < deck.length) setIndex(index + 1);
    else {
      setDeck(qaDeck(filter, q.id));
      setIndex(0);
    }
    setInput("");
    setResult(null);
    setAttempted(false);
    setRevealed(false);
    setExampleOpen(false);
  }

  const { swipeHandlers, cardStyle, cardClass } = useSwipeCard({
    onSwipeLeft: next,
    onSwipeRight: () => { if (attempted || finished) setExampleOpen(true); },
  });

  const feedbackContent = (<div aria-live="polite" aria-atomic="true">
            {result && (
              <div
                className={`feedback basics-feedback ${
                  result.status === "correct"
                    ? "feedback-ok"
                    : result.status === "incorrect"
                      ? "feedback-bad"
                      : "qa-feedback-partial"
                }`}
              >
                {result.status === "correct" ? (
                  <>
                    <span className="feedback-title">
                      <SuccessBadge />
                      <span>Benar!</span>
                    </span>
                    <SpokenSentence text={input.trim() || q.sample} />
                  </>
                ) : (
                  <strong>
                    {result.status === "incorrect"
                      ? "Perlu diperbaiki"
                      : result.status === "empty"
                        ? "Jawaban masih kosong"
                        : "Belum terverifikasi sepenuhnya"}
                  </strong>
                )}
                {result.status !== "empty" && (
                  <div className="qa-checks">
                    <span>
                      Pola utama:{" "}
                      {result.grammar === "pass"
                        ? "✓ sesuai"
                        : result.grammar === "fail"
                          ? "✕ perlu diperbaiki"
                          : "? belum terverifikasi"}
                    </span>
                    <span>
                      Respons:{" "}
                      {result.response === "pass"
                        ? "✓ sesuai"
                        : result.response === "fail"
                          ? "✕ perlu diperbaiki"
                          : "? belum terverifikasi"}
                    </span>
                  </div>
                )}
                <p className="basics-explanation">{result.message}</p>
              </div>
            )}
            {revealed && result?.status !== "correct" && (
              <div className="feedback feedback-reveal basics-feedback">
                <strong>Contoh jawaban &amp; penjelasan</strong>
                <SpokenSentence text={q.sample} />
                <p className="basics-explanation">{q.explanation}</p>
              </div>
            )}
          </div>);

  const mainContent = (
      <main
        className={`card qa-card ${cardClass}`}
        style={cardStyle}
        {...swipeHandlers}
      >
        <div className="tags">
          <span className="tag tag-tense">{QA_TENSE_LABELS[q.tense]}</span>
          <span className="tag tag-form">{intentOptionLabel(q.intent)}</span>
        </div>

        <div className="qa-dialogue">
          <span className="qa-speaker">Teman bertanya kepadamu:</span>
          <h2 className="basics-prompt">{q.question}</h2>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (finished) next();
            else {
              const checked = checkQA(q, input);
              setResult(checked);
              if (checked.status !== "empty") setAttempted(true);
            }
          }}
        >
          <p className="qa-instruction">{q.cue}</p>
          <div className="sentence-answer-block">
            <label className="sentence-answer-label" htmlFor="qa-answer">Jawaban Anda</label>
            <div className={`qa-composer sentence-composer ${result?.status === "correct" ? "is-correct" : result?.status === "incorrect" ? "is-incorrect" : ""}`}>
            <textarea
              id="qa-answer"
              rows={2}
              value={input}
              readOnly={finished}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-label="Jawabanmu"
              placeholder={
                q.intent === "yesNo"
                  ? "Yes, … / No, …"
                  : "Tulis kalimat lengkap…"
              }
              onChange={(event) => {
                setInput(event.target.value);
                setResult(null);
              }}
              className={
                result?.status === "correct"
                  ? "ok"
                  : result?.status === "incorrect"
                    ? "bad"
                    : ""
              }
              aria-invalid={result?.status === "incorrect"}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  if (finished) next();
                  else {
                    const checked = checkQA(q, input);
                    setResult(checked);
                    if (checked.status !== "empty") setAttempted(true);
                  }
                }
              }}
            />
            {!finished && <div className="qa-composer-tools"><VoiceInputBar
              compact
              value={input}
              disabled={finished}
              onChange={(nextVal) => {
                setInput(nextVal);
                setResult(null);
              }}
            />
              <button type="submit" className="btn btn-primary qa-send" title="Periksa jawaban"><CheckIcon /><span lang="en">Check</span></button>
            </div>}
            </div>
          </div>
          {!desktop && feedbackContent}
          <div className="actions basics-actions">
            {finished && <button type="submit" className="btn btn-primary">Pertanyaan berikutnya →</button>}
            {!finished && attempted && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setRevealed(true)}
              >
                Lihat jawaban
              </button>
            )}
          </div>
        </form>
        {!desktop && <p className="swipe-hint">
          ← Geser kiri: soal baru{(attempted || finished) && " · Geser kanan: contoh →"}
        </p>}
      </main>
  );
  return <>
      {desktop ? <div className="qa-desktop-main qa-quick-main">{mainContent}</div> : mainContent}
      {desktop && <aside className="qa-desktop-aside" aria-label="Analisis dan panduan latihan singkat">
        <div className="qa-aside-tabs is-single"><strong>Analisis &amp; panduan</strong></div>
        <div className="qa-aside-body"><div className="qa-analysis-stack">
          <section className="qa-progress-card"><div className="qa-progress-head"><strong>Latihan singkat</strong><span>{index + 1} / {deck.length}</span></div><p>{QA_TENSE_LABELS[q.tense]} · {intentOptionLabel(q.intent)}</p></section>
          {result || revealed ? feedbackContent : <section className="qa-analysis-empty"><strong>Jawab pertanyaan di tengah</strong><p>Pemeriksaan pola dan respons menggunakan aturan lokal. Jawaban yang belum bisa dipastikan akan ditandai belum terverifikasi.</p></section>}
          <section className="qa-analysis-card"><strong>Fokus latihan</strong><p>{q.cue}</p><p>Tulis respons yang menjawab pertanyaan sesuai tense dan konteksnya.</p>
            {(attempted || finished) && <details><summary>Contoh jawaban &amp; penjelasan</summary><SpokenSentence text={q.sample} /><p>{q.explanation}</p></details>}
          </section>
        </div></div>
      </aside>}


      <BottomSheet
        open={exampleOpen}
        onClose={() => setExampleOpen(false)}
        title="Contoh Jawaban & Aturan"
      >
        <div className="sheet-content-stack">
          <div className="tags">
            <span className="tag tag-tense">{QA_TENSE_LABELS[q.tense]}</span>
            <span className="tag tag-form">{intentOptionLabel(q.intent)}</span>
          </div>
          <p className="qa-instruction" style={{ margin: 0 }}>
            <strong>Pertanyaan:</strong> {q.question}
          </p>
          <div className="feedback feedback-reveal">
            <strong>Contoh jawaban yang diterima</strong>
            <SpokenSentence text={q.sample} />
            <p className="basics-explanation">{q.explanation}</p>
          </div>
        </div>
      </BottomSheet>
    </>;
}

export function QAPractice({
  initialStarterId,
  onOpenPlaybook,
}: {
  initialStarterId?: string;
  onOpenPlaybook?: (playbookId: string) => void;
}) {
  const { t } = useLocale();
  const desktop = useDesktopLayout();
  const [mode, setMode] = useState<"drill" | "dialogue" | "asking">("dialogue");
  useEffect(() => {
    if (initialStarterId) setMode("dialogue");
  }, [initialStarterId]);
  const [filter, setFilter] = useState<QAFilter>({
    tense: "all",
    intent: "all",
  });
  const [filtersOpen, setFiltersOpen] = useState(false);

  const availableIntents = INTENTS.filter((intent) =>
    QA_POOL.some(
      (q) =>
        (filter.tense === "all" || q.tense === filter.tense) &&
        (!filter.prepositionOnly || q.prepositionQuestion) &&
        q.intent === intent,
    ),
  );

  function updateTense(tense: QAFilter["tense"]) {
    const stillValid =
      filter.intent === "all" ||
      QA_POOL.some(
        (q) =>
          (tense === "all" || q.tense === tense) && q.intent === filter.intent && (!filter.prepositionOnly || q.prepositionQuestion),
      );
    setFilter({ ...filter, tense, intent: stillValid ? filter.intent : "all" });
  }

  const modeSwitch = (
    <div className="qa-mode-switch" role="group" aria-label={t({ en: "Q&A practice mode", id: "Mode latihan Q&A" })}>
      <button type="button" className={`btn ${mode === "dialogue" ? "btn-primary" : "btn-ghost"}`} aria-pressed={mode === "dialogue"} onClick={() => { if (mode !== "dialogue") runViewTransition(() => setMode("dialogue"), "fade"); }}>Roleplay</button>
      <button type="button" className={`btn ${mode === "drill" ? "btn-primary" : "btn-ghost"}`} aria-pressed={mode === "drill"} onClick={() => { if (mode !== "drill") runViewTransition(() => setMode("drill"), "fade"); }}>{t({ en: "Quick practice", id: "Latihan singkat" })}</button>
      <button type="button" className={`btn ${mode === "asking" ? "btn-primary" : "btn-ghost"}`} aria-pressed={mode === "asking"} onClick={() => { if (mode !== "asking") runViewTransition(() => setMode("asking"), "fade"); }}>{t({ en: "Ask questions", id: "Latihan bertanya" })}</button>
    </div>
  );

  const filterControls = (<div className="sheet-form">
          <label htmlFor="qa-preposition-filter">
            <span>Pola pertanyaan</span>
            <select id="qa-preposition-filter" value={filter.prepositionOnly ? "preposition" : "all"}
              onChange={(event) => setFilter({ tense: "all", intent: "all", prepositionOnly: event.target.value === "preposition" })}>
              <option value="all">Semua pola</option>
              <option value="preposition">Pertanyaan dengan preposisi</option>
            </select>
          </label>
          <label htmlFor="qa-tense-filter">
            <span>Tense / Struktur</span>
            <select
              id="qa-tense-filter"
              value={filter.tense}
              onChange={(event) =>
                updateTense(event.target.value as QAFilter["tense"])
              }
            >
              <option value="all">Semua tense &amp; struktur</option>
              {TENSES.filter((value) => !filter.prepositionOnly || QA_POOL.some(q => q.prepositionQuestion && q.tense === value)).map((value) => (
                <option value={value} key={value}>
                  {QA_TENSE_LABELS[value]}
                </option>
              ))}
            </select>
          </label>
          <label htmlFor="qa-kind-filter">
            <span>Jenis Pertanyaan</span>
            <select
              id="qa-kind-filter"
              value={filter.intent}
              onChange={(event) =>
                setFilter({
                  ...filter,
                  intent: event.target.value as QAFilter["intent"],
                })
              }
            >
              <option value="all">Semua jenis</option>
              {availableIntents.map((value) => (
                <option value={value} key={value}>
                  {intentOptionLabel(value)}
                </option>
              ))}
            </select>
          </label>
          {!desktop && <button
            type="button"
            className="btn btn-primary"
            onClick={() => setFiltersOpen(false)}
          >
            Terapkan Filter
          </button>}
        </div>);

  if (mode === "asking") return <QuestionAskingPractice modeSwitch={modeSwitch} />;

  if (mode === "dialogue") {
    return (
      <>
        {!desktop && modeSwitch}
        <QADialoguePractice
          initialStarterId={initialStarterId}
          onOpenPlaybook={onOpenPlaybook}
          modeSwitch={desktop ? modeSwitch : undefined}
        />
      </>
    );
  }

  if (desktop) return <div className="qa-desktop-workspace qa-quick-workspace">
    <aside className="qa-desktop-sidebar" aria-label="Filter latihan singkat">
      <div className="qa-sidebar-mode-switch">{modeSwitch}</div>
      <div className="qa-sidebar-list-head">Filter latihan singkat</div>
      <div className="qa-quick-filters">{filterControls}</div>
    </aside>
    <QASession key={`${filter.tense}-${filter.intent}-${filter.prepositionOnly}`} filter={filter} desktop />
  </div>;

  return (
    <div>
      {modeSwitch}
      <button
        type="button"
        className="filter-pill-bar"
        onClick={() => setFiltersOpen(true)}
      >
        <span className="filter-toggle-text">
          <span className="filter-toggle-label">Filter Question &amp; Answer</span>
          <span className="filter-toggle-summary">{qaSummary(filter)}</span>
        </span>
        <span className="filter-pill-action">⚙ Ubah</span>
      </button>

      <QASession key={`${filter.tense}-${filter.intent}-${filter.prepositionOnly}`} filter={filter} />

      <BottomSheet
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Filter Question & Answer"
      >
        {filterControls}
      </BottomSheet>
    </div>
  );
}
