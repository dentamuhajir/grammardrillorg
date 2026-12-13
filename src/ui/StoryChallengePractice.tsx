import { useLocale } from "../i18n/LocaleContext";
import { runViewTransition } from "./viewTransition";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ALL_STORY_SCENARIOS,
  RULE_SHORT_NAMES,
  STORY_LEVEL_LABELS,
  evaluateStorySubmission,
  filterStoryScenarios,
  getScenarioAnchors,
  type StoryEvaluationResult,
  type StoryFilter,
  type StoryLevel,
  type StoryMission,
  type StoryScenario,
} from "../grammar/story/engine";
import {
  computeMiniLmSimilarityAsync,
  getMiniLmStatus,
  subscribeMiniLmStatus,
  type MiniLmProgressEvent,
} from "../grammar/story/minilm-client";
import { BottomSheet } from "./BottomSheet";
import { Confetti } from "./Confetti";
import { CheckIcon } from "./FeedbackIcons";
import { SpokenSentence } from "./SpokenSentence";
import { VoiceInputBar } from "./VoiceInputBar";
import { useSwipeCard } from "./useSwipeCard";
import { useStoryTutor } from "./useStoryTutor";
import { PersonalStoryPractice } from "./PersonalStoryPractice";
import { useDesktopLayout } from "./useDesktopLayout";

const STORY_LEVELS = Object.keys(STORY_LEVEL_LABELS) as StoryLevel[];

const LEVEL_BADGE_EMOJI: Record<StoryLevel, string> = {
  starter: "🌱 Starter",
  intermediate: "🚀 Intermediate",
  master: "🔥 Master",
};

function filterSummary(filter: StoryFilter): string {
  if (filter.scenarioId !== "all") {
    const found = ALL_STORY_SCENARIOS.find((s) => s.id === filter.scenarioId);
    if (found) return found.title;
  }
  if (filter.level === "all") {
    return `Semua Skenario (${ALL_STORY_SCENARIOS.length})`;
  }
  return STORY_LEVEL_LABELS[filter.level];
}

function StorySession({ filter, useTutor, setUseTutor, desktop = false }: {
  filter: StoryFilter;
  useTutor: boolean;
  setUseTutor: (enabled: boolean) => void;
  desktop?: boolean;
}) {
  const { t } = useLocale();
  const scenarios = filterStoryScenarios(filter);
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [evaluation, setEvaluation] = useState<StoryEvaluationResult | null>(
    null,
  );
  const [selectedMission, setSelectedMission] = useState<StoryMission | null>(
    null,
  );
  const [asideTab, setAsideTab] = useState<"missions" | "evaluation">("missions");
  const [sampleOpen, setSampleOpen] = useState(false);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [miniLmState, setMiniLmState] = useState<MiniLmProgressEvent>(() =>
    getMiniLmStatus(),
  );
  const [miniLmRunning, setMiniLmRunning] = useState(false);
  const miniLmRequest = useRef(0);
  const tutor = useStoryTutor(() => setUseTutor(false));

  useEffect(() => {
    return subscribeMiniLmStatus((st) => {
      setMiniLmState(st);
    });
  }, []);

  const scenario: StoryScenario = scenarios[index % scenarios.length];
  const liveEval = evaluateStorySubmission(scenario, text);
  const activeEval = evaluation ?? liveEval;
  const allComplete = evaluation?.status === "complete";

  const patternSummary = t({
    id: `Pola misi ditemukan: ${activeEval.passedCount}/${activeEval.totalCount}`,
    en: `Mission patterns found: ${activeEval.passedCount}/${activeEval.totalCount}`,
  });
  const topicEstimate = t({
    high: { id: "Topik tampak sesuai", en: "Likely on topic" },
    medium: { id: "Topik sebagian sesuai", en: "Partly on topic" },
    low: { id: "Kaitan dengan topik belum jelas", en: "Topic match unclear" },
  }[activeEval.relevance.level]);
  const checkScope = t({
    id: "Pemeriksaan lokal mencari pola target. Kalimat yang terdeteksi masih bisa mengandung kesalahan grammar.",
    en: "The local check looks for target patterns. A matching sentence may still contain grammar errors.",
  });

  async function runMiniLmForText(targetScenario: StoryScenario, rawText: string) {
    if (!rawText.trim()) return;
    const request = ++miniLmRequest.current;
    setMiniLmRunning(true);
    try {
      const anchors = getScenarioAnchors(targetScenario);
      const sim = await computeMiniLmSimilarityAsync(
        targetScenario.id,
        anchors,
        rawText,
      );
      if (request === miniLmRequest.current) {
        setEvaluation(evaluateStorySubmission(targetScenario, rawText, {
          miniLmSimilarity: sim.calibratedScore,
          rawMiniLmCosine: sim.rawCosine,
          latencyMs: sim.latencyMs,
        }));
      }
    } catch {
      // Fallback gracefully to local semantic score already in `evaluation`
    } finally {
      if (request === miniLmRequest.current) setMiniLmRunning(false);
    }
  }

  function editText(value: string) {
    ++miniLmRequest.current;
    setMiniLmRunning(false);
    tutor.clear();
    setText(value);
    setEvaluation(null);
  }

  function nextScenario() {
    setIndex((prev) => (prev + 1) % scenarios.length);
    editText("");
    setSelectedMission(null);
    setAsideTab("missions");
    setSampleOpen(false);
  }

  function handleCheck(e: FormEvent) {
    e.preventDefault();
    if (tutor.busy) return;
    const res = evaluateStorySubmission(scenario, text);
    setEvaluation(res);
    setAsideTab("evaluation");
    if (useTutor && text.trim()) void tutor.check(scenario, text.trim());
    if (res.status === "complete") {
      setCelebrateKey((k) => k + 1);
      setSampleOpen(true);
    }
    if (miniLmState.status === "ready" && text.trim()) {
      void runMiniLmForText(scenario, text);
    }
  }

  function handleTrySample() {
    editText(scenario.sampleStory);
    const res = evaluateStorySubmission(scenario, scenario.sampleStory);
    setEvaluation(res);
    setAsideTab("evaluation");
    setSampleOpen(true);
    if (miniLmState.status === "ready") {
      void runMiniLmForText(scenario, scenario.sampleStory);
    }
  }

  function handleActivateMiniLm() {
    const currentText = text.trim() ? text : scenario.sampleStory;
    if (!text.trim()) {
      setText(scenario.sampleStory);
      setEvaluation(evaluateStorySubmission(scenario, scenario.sampleStory));
    }
    void runMiniLmForText(scenario, currentText);
  }

  function handleResetText() {
    editText("");
    setSampleOpen(false);
  }

  function insertWordAtEnd(word: string) {
    editText(text.trim() ? `${text}${/\s$/.test(text) ? "" : " "}${word}` : word);
  }

  const { swipeHandlers, cardStyle, cardClass } = useSwipeCard({
    onSwipeLeft: nextScenario,
    onSwipeRight: () => setSelectedMission(scenario.missions[0]),
  });

  const missionsBlock = (
    <section className="story-missions-box" aria-label="Misi Grammar">
      <div className="story-missions-header">
        <p className="story-box-eyebrow">
          Misi Grammar <span className="story-tap-hint">(klik untuk rumus)</span>
        </p>
        <span className="story-missions-counter">
          {activeEval.passedCount}/{activeEval.totalCount}
        </span>
      </div>

      <div className="story-mission-chips">
        {activeEval.missions.map((item) => {
          const { mission, passed } = item;
          return (
            <button
              key={mission.id}
              type="button"
              className={`story-mission-chip chip-${mission.color} ${
                passed ? "passed" : ""
              }`}
              onClick={() => setSelectedMission(mission)}
            >
              <span
                className={`story-mission-check-mini ${
                  passed ? "checked" : ""
                }`}
                aria-hidden="true"
              >
                {passed ? "✓" : ""}
              </span>
              <span className="story-mission-chip-text">
                {RULE_SHORT_NAMES[mission.ruleId]}
              </span>
              <span className="story-mission-info-icon" aria-hidden="true">
                ?
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );

  const activeDesktopMission =
    selectedMission && scenario.missions.some((m) => m.id === selectedMission.id)
      ? selectedMission
      : (scenario.missions[0] ?? null);
  const missionPct =
    activeEval.totalCount > 0
      ? Math.round((activeEval.passedCount / activeEval.totalCount) * 100)
      : 0;

  return (
    <>
      <div className={desktop ? "qa-desktop-main story-desktop-main" : undefined}>
      <main
        key={scenario.id}
        className={`card story-challenge-card ${desktop ? "story-desktop-card " : ""}${cardClass}`}
        style={cardStyle}
        {...swipeHandlers}
      >
        <Confetti fire={celebrateKey} />

        <div className="tags">
          <span className="tag tag-tense">Story Challenge</span>
          <span className={`tag story-level-chip level-${scenario.level}`}>
            {LEVEL_BADGE_EMOJI[scenario.level]}
          </span>
          <span className="tag tag-mode">
            {index + 1} / {scenarios.length}
          </span>
        </div>

        {/* 1. SKENARIO (TOPIK CERITA) */}
        <section className="story-scenario-box" aria-label="Skenario Cerita">
          <h2 className="story-scenario-title">{scenario.title}</h2>
          <p className="story-scenario-prompt">{scenario.scenarioPrompt}</p>

          <div className="story-keywords-bar">
            <span className="story-keywords-label">Kata Konteks:</span>
            <div className="story-keywords-list">
              {scenario.keywords.map((kw) => {
                const used = activeEval.matchedKeywords.includes(kw);
                return (
                  <button
                    key={kw}
                    type="button"
                    className={`story-keyword-pill ${used ? "used" : ""}`}
                    onClick={() => insertWordAtEnd(kw)}
                    title="Klik untuk menyisipkan kata ini"
                  >
                    {used ? "✓ " : "+ "}
                    {kw}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 2. MISI GRAMMAR (RAMPING & INLINE - KLIK UNTUK MODAL RUMUS) */}
        {!desktop && missionsBlock}

        {/* 3. AREA INPUT TEKS (TEXT BOX) */}
        <form className="story-input-section" onSubmit={handleCheck}>
          {!window.location.hostname.endsWith(".github.io") && <div className="qa-tutor">
            <span className="qa-tutor-icon" aria-hidden="true">✦</span>
            <div><label htmlFor="story-tutor-switch">Tutor AI</label>
              <p id="story-tutor-description">{useTutor
                ? "Cerita dikirim ke tutor AI saat Anda menekan Periksa Jawaban."
                : "Mode lokal aktif. Nyalakan untuk mendapat masukan tentang cerita Anda."}</p>
            </div>
            <input id="story-tutor-switch" type="checkbox" role="switch" checked={useTutor}
              aria-describedby="story-tutor-description" onChange={e => {
                tutor.clear();
                setUseTutor(e.target.checked);
              }} />
          </div>}
          <div className="sentence-answer-block">
            <div className="story-input-header">
              <label className="sentence-answer-label" htmlFor="story-textarea">
                Ketik Cerita Anda
              </label>
              <div className="story-meta-bar">
                <span>
                  <strong>{activeEval.sentenceCount}</strong>/3 kalimat ·{" "}
                  <strong>{activeEval.wordCount}</strong>/15 kata
                </span>
                {text.trim().length > 0 && (
                  <button
                    type="button"
                    className="story-clear-btn"
                    onClick={handleResetText}
                  >
                    Hapus
                  </button>
                )}
              </div>
            </div>

            <div className="qa-composer sentence-composer">
              <textarea
                id="story-textarea"
                rows={4}
                value={text}
                onChange={(e) => editText(e.target.value)}
                placeholder="Contoh: I ran fast to the station, but the train had left before I arrived..."
                autoCapitalize="sentences"
                spellCheck={true}
              />
              <div className="qa-composer-tools">
                <VoiceInputBar
                  compact
                  value={text}
                  multiline={true}
                  onChange={editText}
                />
                <button type="submit" className="btn btn-primary qa-send" disabled={tutor.busy} title="Periksa Jawaban">
                  <CheckIcon /><span>{tutor.busy ? "Memeriksa…" : "Periksa"}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleTrySample}
            >
              Isi Contoh
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={nextScenario}
            >
              Berikutnya →
            </button>
          </div>
        </form>

        {tutor.notice && <p role="status">{tutor.notice}</p>}
        {tutor.review && <section className="feedback feedback-reveal" aria-label="Umpan balik Tutor AI" role="status">
          <strong>Umpan balik Tutor AI</strong>
          <p>{tutor.review.strength}</p>
          {tutor.review.focus !== "complete" && <>
            <strong>{tutor.review.focus === "mission" ? "Coba lengkapi misi" : "Koreksi kalimat"}</strong>
            {tutor.review.revision && <SpokenSentence text={tutor.review.revision} />}
            <p>{tutor.review.feedback}</p>
            {tutor.review.explanation && <details className="qa-tutor-explanation">
              <summary>Bahas lebih lanjut</summary>
              <p>{tutor.review.explanation}</p>
            </details>}
          </>}
        </section>}

        {/* 4. TAMPILAN HASIL TERPISAH SESUAI 13.5:
            (A) Struktur & Syarat Eksplisit Terdeteksi
            (B) Perkiraan Relevansi Topik (MiniLM / Semantik)
            (C) Saran Berbasis Template (Eksploratif) */}
        {evaluation && evaluation.status === "empty" && (
          <div className="feedback feedback-warn" role="status">
            <p className="feedback-title">Kotak cerita masih kosong</p>
            <p className="feedback-hint">
              Ketik cerita singkat Anda atau tekan <strong>Isi Contoh</strong>{" "}
              untuk melihat hasil bedah struktur, perkiraan relevansi, dan saran
              berbasis template.
            </p>
          </div>
        )}

        {evaluation && evaluation.status !== "empty" && (
          <section
            className={`story-eval-box ${
              allComplete ? "eval-complete" : "eval-incomplete"
            }`}
            role="status"
            aria-label="Hasil Evaluasi Terpisah Story Challenge"
          >
            {/* PANEL 1: STRUKTUR & SYARAT EKSPLISIT TERDETEKSI (ATURAN LOKAL) */}
            <div className="story-panel-block">
              <div className="story-panel-header">
                <span className="story-panel-number">1</span>
                <div className="story-panel-title-wrap">
                  <h3 className="story-panel-title">
                    {patternSummary}
                  </h3>
                  <span className="story-panel-subtitle">{checkScope}</span>
                </div>
              </div>

              {/* 3 Syarat Eksplisit Lokal: Struktur Target, Panjang Minimum, Format */}
              <div className="story-explicit-grid">
                <div
                  className={`story-explicit-item ${
                    evaluation.explicitChecks.targetStructures.passed
                      ? "passed"
                      : "pending"
                  }`}
                >
                  <span className="story-explicit-icon" aria-hidden="true">
                    {evaluation.explicitChecks.targetStructures.passed
                      ? "✓"
                      : "!"}
                  </span>
                  <div>
                    <strong>
                      {evaluation.explicitChecks.targetStructures.label}
                    </strong>
                    <p>{evaluation.explicitChecks.targetStructures.detail}</p>
                  </div>
                </div>

                <div
                  className={`story-explicit-item ${
                    evaluation.explicitChecks.minimumLength.passed
                      ? "passed"
                      : "pending"
                  }`}
                >
                  <span className="story-explicit-icon" aria-hidden="true">
                    {evaluation.explicitChecks.minimumLength.passed ? "✓" : "!"}
                  </span>
                  <div>
                    <strong>
                      {evaluation.explicitChecks.minimumLength.label}
                    </strong>
                    <p>{evaluation.explicitChecks.minimumLength.detail}</p>
                  </div>
                </div>

                <div
                  className={`story-explicit-item ${
                    evaluation.explicitChecks.format.passed
                      ? "passed"
                      : "pending"
                  }`}
                >
                  <span className="story-explicit-icon" aria-hidden="true">
                    {evaluation.explicitChecks.format.passed ? "✓" : "!"}
                  </span>
                  <div>
                    <strong>{evaluation.explicitChecks.format.label}</strong>
                    <p>{evaluation.explicitChecks.format.detail}</p>
                  </div>
                </div>
              </div>

              {/* Color-coded paragraph display */}
              <div className="story-dissected-paragraph">
                <p className="story-dissected-label">
                  Bedah Struktur Paragraf Anda (Color-Coded Highlighting):
                </p>
                <p className="story-dissected-text">
                  {evaluation.segments.map((seg, i) =>
                    seg.highlight ? (
                      <mark
                        key={i}
                        className={`story-hl story-hl-${seg.highlight.color}`}
                      >
                        [{seg.text}]
                        <span className="story-hl-tag">
                          {seg.highlight.ruleName}
                        </span>
                      </mark>
                    ) : (
                      <span key={i}>{seg.text}</span>
                    ),
                  )}
                </p>
              </div>
            </div>

            {/* PANEL 2: PERKIRAAN RELEVANSI TOPIK (MINILM / SEMANTIK) */}
            <div className="story-panel-block">
              <div className="story-panel-header">
                <span className="story-panel-number">2</span>
                <div className="story-panel-title-wrap">
                  <h3 className="story-panel-title">
                    {t({ id: "Perkiraan kesesuaian topik", en: "Estimated topic match" })}
                  </h3>
                </div>
                <span className={`story-status-pill relevance-${evaluation.relevance.level}`}>{topicEstimate}</span>
              </div>

              <p className="story-relevance-summary">
                {evaluation.relevance.summary}
              </p>

              {evaluation.relevance.matchedConcepts.length > 0 && (
                <div className="story-concept-tags">
                  <span className="story-concept-label">
                    Konsep Tema Terdeteksi:
                  </span>
                  {evaluation.relevance.matchedConcepts.map((c) => (
                    <span key={c} className="story-concept-chip matched">
                      ✓ {c}
                    </span>
                  ))}
                </div>
              )}

              {/* Kontrol Opsional MiniLM On-Device Web Worker */}
              <div className="story-minilm-bar">
                {miniLmState.status === "ready" ? (
                  <span className="story-minilm-ready-badge">
                    ⚡ MiniLM-L6-v2 (q8) aktif di Web Worker HP
                    {miniLmRunning ? " · Menghitung embedding..." : ""}
                  </span>
                ) : miniLmState.status === "loading" ? (
                  <span className="story-minilm-loading-badge">
                    ⏳ {miniLmState.message}
                  </span>
                ) : (
                  <div className="story-minilm-cta">
                    <button
                      type="button"
                      className="story-minilm-btn"
                      onClick={handleActivateMiniLm}
                      disabled={miniLmRunning}
                    >
                      ⚡ Gunakan MiniLM-L6-v2 On-Device (~23 MB)
                    </button>
                    <span className="story-minilm-hint">
                      Opsional: diunduh 1x ke cache browser HP &amp; berjalan di
                      Web Worker tanpa membebani UI.
                    </span>
                  </div>
                )}
              </div>

              <p className="story-limitations-note">
                ℹ️ {evaluation.relevance.limitationsDisclaimer}
              </p>
            </div>

            {/* PANEL 3: SARAN BERBASIS TEMPLATE & EKSPLORASI */}
            <div className="story-panel-block">
              <div className="story-panel-header">
                <span className="story-panel-number">3</span>
                <div className="story-panel-title-wrap">
                  <h3 className="story-panel-title">
                    {t({ id: "Coba revisi satu kalimat", en: "Revise one sentence" })}
                  </h3>
                  <span className="story-panel-subtitle">
                    {t({ id: "Pilih satu kalimat. Cocokkan subjek dengan kata kerjanya, lalu periksa lagi.", en: "Pick one sentence. Check that the verb agrees with its subject, then check again." })}
                    {!useTutor && !window.location.hostname.endsWith(".github.io") && t({ id: " Untuk masukan tambahan, aktifkan Tutor AI sebelum memeriksa lagi.", en: " For additional feedback, turn on AI Tutor before checking again." })}
                  </span>
                </div>
              </div>

              <div className="story-feedback-list">
                {evaluation.templateSuggestions.map((item) => (
                  <div
                    key={item.id}
                    className={`story-feedback-card ${
                      item.isExploratory
                        ? "exploratory-card"
                        : item.category === "structure"
                          ? "near-miss"
                          : ""
                    }`}
                  >
                    <span
                      className={`story-color-dot ${
                        item.isExploratory
                          ? "dot-exploratory"
                          : item.category === "length-format"
                            ? "dot-blue"
                            : "dot-purple"
                      }`}
                    >
                      {item.badge}
                    </span>
                    <p>{item.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Contoh Cerita Referensi + Audio TTS */}
            <div className="story-sample-toggle-wrap">
              {!sampleOpen ? (
                <button
                  type="button"
                  className="story-sample-btn"
                  onClick={() => setSampleOpen(true)}
                >
                  Lihat Contoh Cerita Referensi (Model Story) 🔊
                </button>
              ) : (
                <div className="story-sample-card">
                  <p className="story-dissected-label">
                    Contoh Cerita Referensi (Native Flow):
                  </p>
                  <div className="feedback-answer">
                    <SpokenSentence text={scenario.sampleStory} />
                  </div>
                  <p className="feedback-translation">
                    🇮🇩 <em>&ldquo;{scenario.sampleTranslation}&rdquo;</em>
                  </p>
                </div>
              )}
            </div>
          </section>
        )}
      </main>
      </div>

      {desktop && (
        <aside className="qa-desktop-aside" aria-label="Misi dan rumus cerita">
          <div className="qa-aside-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={asideTab === "missions"}
              className={asideTab === "missions" ? "active" : ""}
              onClick={() => setAsideTab("missions")}
            >
              Misi &amp; Rumus
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={asideTab === "evaluation"}
              className={asideTab === "evaluation" ? "active" : ""}
              onClick={() => setAsideTab("evaluation")}
            >
              Ringkasan{evaluation || tutor.review ? " •" : ""}
            </button>
          </div>
          <div className="qa-aside-body">
            {asideTab === "missions" ? (
              <div className="qa-analysis-stack">
                <section className="qa-progress-card" aria-label="Progres misi grammar">
                  <div className="qa-progress-head">
                    <strong>Progres Misi</strong>
                    <span>{activeEval.passedCount}/{activeEval.totalCount} terpenuhi</span>
                  </div>
                  <div className="qa-progress-track">
                    <div className="qa-progress-fill" style={{ width: `${missionPct}%` }} />
                  </div>
                </section>

                <section className="qa-analysis-card" aria-label="Daftar misi grammar">
                  <span className="story-box-eyebrow">Pilih misi untuk melihat rumus</span>
                  <div className="story-mission-chips">
                    {activeEval.missions.map((item) => {
                      const { mission, passed } = item;
                      const isSelected = activeDesktopMission?.id === mission.id;
                      return (
                        <button
                          key={mission.id}
                          type="button"
                          className={`story-mission-chip chip-${mission.color} ${passed ? "passed" : ""}`}
                          aria-pressed={isSelected}
                          onClick={() => setSelectedMission(mission)}
                        >
                          <span className={`story-mission-check-mini ${passed ? "checked" : ""}`} aria-hidden="true">
                            {passed ? "✓" : ""}
                          </span>
                          <span className="story-mission-chip-text">
                            {RULE_SHORT_NAMES[mission.ruleId]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {activeDesktopMission && (
                  <section className="qa-analysis-card" aria-label="Detail rumus misi">
                    <span className="story-box-eyebrow">
                      {RULE_SHORT_NAMES[activeDesktopMission.ruleId]}
                    </span>
                    <div className="sentence-help-block">
                      <span className="sheet-section-label">Target Misi</span>
                      <p className="story-modal-target">{activeDesktopMission.label}</p>
                    </div>
                    <div className="sentence-help-block">
                      <span className="sheet-section-label">Rumus (Formula)</span>
                      <p className="sentence-formula">{activeDesktopMission.formula}</p>
                    </div>
                    <div className="sentence-help-block">
                      <span className="sheet-section-label">Tips Penggunaan</span>
                      <p className="sentence-glossary">{activeDesktopMission.tip}</p>
                    </div>
                    <div className="sentence-help-block">
                      <span className="sheet-section-label">Contoh Kalimat</span>
                      <div className="story-sample-card">
                        <div className="feedback-answer">
                          <SpokenSentence text={activeDesktopMission.example} />
                        </div>
                      </div>
                    </div>
                  </section>
                )}
              </div>
            ) : (
              <div className="qa-analysis-stack">
                {tutor.review ? (
                  <section className="qa-analysis-card" aria-label="Ringkasan Tutor AI">
                    <span className="story-box-eyebrow">Umpan Balik Tutor AI</span>
                    <p>{tutor.review.strength}</p>
                    {tutor.review.focus !== "complete" && (
                      <>
                        <strong>{tutor.review.focus === "mission" ? "Coba lengkapi misi" : "Koreksi kalimat"}</strong>
                        {tutor.review.revision && <SpokenSentence text={tutor.review.revision} />}
                        <p>{tutor.review.feedback}</p>
                      </>
                    )}
                  </section>
                ) : evaluation && evaluation.status !== "empty" ? (
                  <section className="qa-analysis-card" aria-label="Ringkasan evaluasi">
                    <span className="story-box-eyebrow">{t({ id: "Ringkasan pemeriksaan lokal", en: "Local check summary" })}</span>
                    <p>
                      <strong>{patternSummary}</strong> · {topicEstimate}
                    </p>
                    <p>{checkScope}</p>
                  </section>
                ) : (
                  <div className="qa-analysis-empty">
                    <strong>Belum ada evaluasi</strong>
                    <p>Tulis ceritamu lalu klik <strong>Check</strong> atau <strong>Isi Contoh</strong> untuk melihat ringkasan evaluasi dan umpan balik Tutor AI.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>
      )}

      {/* MODAL BANTUAN RUMUS SAAT CHIP MISI DIKLIK (MOBILE) */}
      <BottomSheet
        open={!desktop && selectedMission !== null}
        onClose={() => setSelectedMission(null)}
        title="Bantuan Rumus Misi"
      >
        {selectedMission && (
          <div className="story-mission-modal">
            <div className="story-mission-modal-tabs">
              {scenario.missions.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`story-modal-tab dot-${m.color} ${
                    selectedMission.id === m.id ? "active" : ""
                  }`}
                  onClick={() => setSelectedMission(m)}
                >
                  {RULE_SHORT_NAMES[m.ruleId]}
                </button>
              ))}
            </div>

            <div className="sentence-help-block">
              <span className="sheet-section-label">Target Misi</span>
              <p className="story-modal-target">{selectedMission.label}</p>
            </div>

            <div className="sentence-help-block">
              <span className="sheet-section-label">Rumus (Formula)</span>
              <p className="sentence-formula">{selectedMission.formula}</p>
            </div>

            <div className="sentence-help-block">
              <span className="sheet-section-label">Tips Penggunaan</span>
              <p className="sentence-glossary">{selectedMission.tip}</p>
            </div>

            <div className="sentence-help-block">
              <span className="sheet-section-label">Contoh Kalimat</span>
              <div className="story-sample-card">
                <div className="feedback-answer">
                  <SpokenSentence text={selectedMission.example} />
                </div>
              </div>
            </div>
          </div>
        )}
      </BottomSheet>
    </>
  );
}

export function StoryChallengePractice() {
  const { t } = useLocale();
  const desktop = useDesktopLayout();
  const [mode, setMode] = useState<"personal" | "missions">("personal");
  const [useTutor, setUseTutor] = useState(() => !window.location.hostname.endsWith(".github.io"));
  const [filter, setFilter] = useState<StoryFilter>({
    level: "all",
    scenarioId: "all",
  });
  const [sheetOpen, setSheetOpen] = useState(false);

  const filterKey = `${filter.level}-${filter.scenarioId}`;

  const modeSwitch = (
    <div className="qa-mode-switch" role="group" aria-label={t({ id: "Mode latihan cerita", en: "Story practice mode" })}>
      <button type="button" className={`btn ${mode === "personal" ? "btn-primary" : "btn-ghost"}`} aria-pressed={mode === "personal"} onClick={() => { if (mode !== "personal") runViewTransition(() => setMode("personal"), "fade"); }}>{t({ id: "Menulis Bebas", en: "Free Writing" })}</button>
      <button type="button" className={`btn ${mode === "missions" ? "btn-primary" : "btn-ghost"}`} aria-pressed={mode === "missions"} onClick={() => { if (mode !== "missions") runViewTransition(() => setMode("missions"), "fade"); }}>{t({ id: "Misi Grammar", en: "Grammar Missions" })}</button>
    </div>
  );

  if (desktop) {
    const visibleScenarios = ALL_STORY_SCENARIOS.filter(
      (s) => filter.level === "all" || s.level === filter.level,
    );

    return (
      <section className="qa-desktop-workspace" aria-label={t({ id: "Latihan Cerita", en: "Story practice" })}>
        {mode === "personal" ? (
          <PersonalStoryPractice desktop modeSwitch={modeSwitch} />
        ) : (
          <>
            <aside className="qa-desktop-sidebar" aria-label="Daftar skenario cerita">
              <div className="qa-sidebar-mode-switch">{modeSwitch}</div>

              <div className="qa-sidebar-controls">
                <label className="qa-scenario-picker">
                  <span>Level</span>
                  <select
                    value={filter.level}
                    onChange={(e) =>
                      setFilter({
                        level: e.target.value as StoryFilter["level"],
                        scenarioId: "all",
                      })
                    }
                  >
                    <option value="all">Semua Level</option>
                    {(Object.keys(STORY_LEVEL_LABELS) as StoryLevel[]).map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {STORY_LEVEL_LABELS[lvl]}
                      </option>
                    ))}
                  </select>
                </label>

                {filter.scenarioId !== "all" && (
                  <button
                    type="button"
                    className="btn btn-ghost qa-random-btn"
                    onClick={() => setFilter((f) => ({ ...f, scenarioId: "all" }))}
                  >
                    Tampilkan Semua ({visibleScenarios.length})
                  </button>
                )}
              </div>

              <div className="qa-sidebar-list-head">
                Skenario Misi ({visibleScenarios.length})
              </div>

              <div className="qa-scenario-list" role="list">
                {visibleScenarios.map((s) => {
                  const active = filter.scenarioId === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      className={`qa-scenario-item ${active ? "active" : ""}`}
                      aria-current={active ? "true" : undefined}
                      onClick={() =>
                        setFilter((f) => ({
                          ...f,
                          scenarioId: f.scenarioId === s.id ? "all" : s.id,
                        }))
                      }
                    >
                      <span className="qa-scenario-item-title">{s.title}</span>
                      <span className="qa-scenario-item-meta">
                        <span>{LEVEL_BADGE_EMOJI[s.level]}</span>
                        <span className="qa-playbook-mini-badge">
                          {s.missions.length} misi
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </aside>

            <StorySession
              key={filterKey}
              filter={filter}
              useTutor={useTutor}
              setUseTutor={setUseTutor}
              desktop
            />
          </>
        )}
      </section>
    );
  }

  return (
    <div>
      {modeSwitch}
      <div hidden={mode !== "personal"}><PersonalStoryPractice /></div>
      <div hidden={mode !== "missions"}>
      <button
        type="button"
        className="filter-pill-bar"
        onClick={() => setSheetOpen(true)}
      >
        <span className="filter-toggle-text">
          <span className="filter-toggle-label">Skenario Story</span>
          <span className="filter-toggle-summary">{filterSummary(filter)}</span>
        </span>
        <span className="filter-pill-action">⚙ Pilih</span>
      </button>

      <StorySession key={filterKey} filter={filter} useTutor={useTutor} setUseTutor={setUseTutor} />

      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Filter Story Challenge"
      >
        <div className="sheet-form">
          <label htmlFor="story-level-filter">
            <span>Tingkat Kesulitan</span>
            <select
              id="story-level-filter"
              value={filter.level}
              onChange={(e) =>
                setFilter({
                  level: e.target.value as StoryFilter["level"],
                  scenarioId: "all",
                })
              }
            >
              <option value="all">
                Semua Level ({ALL_STORY_SCENARIOS.length} skenario)
              </option>
              {STORY_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {STORY_LEVEL_LABELS[lvl]}
                </option>
              ))}
            </select>
          </label>

          <label htmlFor="story-topic-filter">
            <span>Pilih Topik Cerita</span>
            <select
              id="story-topic-filter"
              value={filter.scenarioId}
              onChange={(e) => {
                const val = e.target.value;
                if (val === "all") {
                  setFilter({ ...filter, scenarioId: "all" });
                } else {
                  const found = ALL_STORY_SCENARIOS.find((s) => s.id === val);
                  setFilter({
                    level: found ? found.level : filter.level,
                    scenarioId: val,
                  });
                }
              }}
            >
              <option value="all">
                Semua Skenario ({ALL_STORY_SCENARIOS.length} topik)
              </option>
              {ALL_STORY_SCENARIOS.map((sc) => (
                <option key={sc.id} value={sc.id}>
                  {LEVEL_BADGE_EMOJI[sc.level]} — {sc.title}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setSheetOpen(false)}
          >
            Terapkan Filter
          </button>
        </div>
      </BottomSheet>
      </div>
    </div>
  );
}
