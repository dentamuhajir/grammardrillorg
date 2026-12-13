import { useEffect, useId, useRef, useState } from "react";
import type { Playbook } from "../grammar/playbooks";
import { useLocale } from "../i18n/LocaleContext";
import { SpokenSentence } from "./SpokenSentence";
import { readAiCooldownSeconds, useAiCooldown } from "./aiCooldown";
import "./playbookRoleplay.css";

interface CompletedTurn {
  question: string;
  pattern: string;
  answer: string;
  feedback: string;
  correction: string;
}

const MAX_TURNS = 3;

function buildOpeningTurn(playbook: Playbook): { question: string; pattern: string } {
  const responseQuiz = playbook.quiz.find(item => item.kind === "response");
  const firstSit = playbook.situations[0];
  const pattern = firstSit ? `${firstSit.mainTense} (${firstSit.mainFormula})` : playbook.title.en;
  if (responseQuiz) {
    return { question: responseQuiz.prompt, pattern };
  }
  return {
    question: `Let's practice "${playbook.title.en}". ${firstSit?.title.en ?? "How would you handle this situation?"}`,
    pattern,
  };
}

function buildScenarioPayload(playbook: Playbook) {
  return {
    title: playbook.title.en,
    summary: playbook.subtitle.en,
    patterns: playbook.situations.slice(0, 6).map(sit => `${sit.mainTense}: ${sit.mainFormula}`),
  };
}

export function PlaybookRoleplay({ playbook }: { playbook: Playbook }) {
  const { locale, t } = useLocale();
  const [cooldown, startCooldown, clearCooldown] = useAiCooldown();
  const [started, setStarted] = useState(false);
  const [starting, setStarting] = useState(false);
  const [turns, setTurns] = useState<CompletedTurn[]>([]);
  const [current, setCurrent] = useState<{ question: string; pattern: string }>(() => buildOpeningTurn(playbook));
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef<AbortController | null>(null);
  const lastOpening = useRef("");
  const inputId = useId();
  const completed = started && !starting && turns.length >= MAX_TURNS;

  useEffect(() => () => {
    pending.current?.abort();
    pending.current = null;
  }, []);

  async function startSession() {
    if (readAiCooldownSeconds() > 0 || starting || busy) return;
    startCooldown();
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    setTurns([]);
    setDraft("");
    setError("");
    setStarted(true);
    setStarting(true);

    const fallback = buildOpeningTurn(playbook);
    const timeout = window.setTimeout(() => controller.abort(), 12_000);
    try {
      const response = await fetch("/api/roleplay", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "playbook-roleplay",
          action: "start",
          locale,
          scenario: buildScenarioPayload(playbook),
          ...(lastOpening.current ? { previousQuestion: lastOpening.current } : {}),
        }),
      });
      const data = await response.json().catch(() => null);
      if (pending.current !== controller) return;
      if (!response.ok) {
        if (data?.error === "unconfigured") {
          clearCooldown();
          setStarted(false);
          setError(t({ en: "The AI tutor has not been configured by the app owner yet.", id: "Tutor AI belum diaktifkan oleh pengelola aplikasi." }));
          return;
        }
        setCurrent(fallback);
        lastOpening.current = fallback.question;
        return;
      }
      if (typeof data?.question === "string" && data.question.trim()) {
        const question = data.question.trim();
        const pattern = typeof data.pattern === "string" && data.pattern.trim()
          ? data.pattern.trim()
          : fallback.pattern;
        setCurrent({ question, pattern });
        lastOpening.current = question;
      } else {
        setCurrent(fallback);
        lastOpening.current = fallback.question;
      }
    } catch {
      if (pending.current !== controller) return;
      setCurrent(fallback);
      lastOpening.current = fallback.question;
    } finally {
      window.clearTimeout(timeout);
      if (pending.current === controller) {
        pending.current = null;
        setStarting(false);
      }
    }
  }

  async function sendReply() {
    const answer = draft.trim();
    if (!answer || busy || starting || completed || pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError("");
    const timeout = window.setTimeout(() => controller.abort(), 25_000);
    try {
      const response = await fetch("/api/roleplay", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "playbook-roleplay",
          locale,
          scenario: buildScenarioPayload(playbook),
          history: turns.map(({ question, answer: prevAnswer }) => ({ question, answer: prevAnswer })),
          question: current.question,
          answer,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.error === "unconfigured") {
          clearCooldown();
          throw new Error(t({ en: "The AI tutor has not been configured by the app owner yet.", id: "Tutor AI belum diaktifkan oleh pengelola aplikasi." }));
        }
        if (data.error === "quota") {
          throw new Error(t({ en: "The AI usage limit was reached. Wait a moment, then try again.", id: "Batas penggunaan AI tercapai. Tunggu sebentar, lalu coba lagi." }));
        }
        throw new Error(t({ en: "The AI tutor is unavailable. Please try again.", id: "Tutor AI sedang tidak tersedia. Silakan coba lagi." }));
      }
      if (pending.current !== controller) return;
      if (typeof data.feedback !== "string" || !data.feedback.trim()) throw new Error();
      const nextTurns = [
        ...turns,
        {
          question: current.question,
          pattern: current.pattern,
          answer,
          feedback: data.feedback.trim(),
          correction: typeof data.correction === "string" ? data.correction.trim() : "",
        },
      ];
      setTurns(nextTurns);
      setDraft("");
      if (nextTurns.length < MAX_TURNS && typeof data.nextQuestion === "string" && data.nextQuestion.trim()) {
        setCurrent({
          question: data.nextQuestion.trim(),
          pattern: typeof data.nextPattern === "string" && data.nextPattern.trim()
            ? data.nextPattern.trim()
            : current.pattern,
        });
      }
    } catch (err) {
      if (pending.current === controller) {
        setError(controller.signal.aborted
          ? t({ en: "The request timed out. Your reply is still here; try sending again.", id: "Waktu permintaan habis. Jawabanmu masih tersimpan; coba kirim lagi." })
          : err instanceof Error && err.message ? err.message
            : t({ en: "The tutor response was incomplete. Please try again.", id: "Respons tutor belum lengkap. Silakan coba lagi." }));
      }
    } finally {
      window.clearTimeout(timeout);
      if (pending.current === controller) {
        pending.current = null;
        setBusy(false);
      }
    }
  }

  if (!started) {
    return (
      <section className="playbook-roleplay-intro" aria-label={t({ en: "Conversation practice", id: "Latihan percakapan" })}>
        <div className="playbook-roleplay-badges">
          <span className="tag tag-tense">AI</span>
          <span className="tag">{t({ en: "3 short turns", id: "3 giliran singkat" })}</span>
        </div>
        <h3>{t(playbook.title)}</h3>
        <p className="playbook-roleplay-desc">
          {t({
            en: "Practice a 3-turn guided conversation using the tenses and patterns from this playbook, with instant feedback after each reply.",
            id: "Latih percakapan terarah 3 giliran memakai tense & pola dari playbook ini, lengkap dengan masukan langsung tiap balasan.",
          })}
        </p>
        <div className="playbook-roleplay-targets">
          {playbook.situations.slice(0, 3).map(sit => (
            <span key={sit.id} className="playbook-roleplay-chip">{sit.mainTense}</span>
          ))}
        </div>
        {error && <p className="hint" role="alert">{error}</p>}
        <button
          type="button"
          className={`btn apply-launch${cooldown > 0 ? " is-cooldown" : ""}`}
          disabled={cooldown > 0}
          onClick={() => void startSession()}
        >
          <span className="apply-launch-icon" aria-hidden="true">✨</span>
          <span>{t({ en: "Start conversation", id: "Mulai percakapan" })}</span>
          <span className="apply-launch-badge">
            {cooldown > 0 ? t({ en: `${cooldown}s`, id: `${cooldown}d` }) : "AI"}
          </span>
        </button>
      </section>
    );
  }

  return (
    <section className="playbook-roleplay-chat" aria-label={t({ en: "Conversation practice session", id: "Sesi latihan percakapan" })}>
      <div className="playbook-roleplay-bar">
        <span className="playbook-roleplay-turn">
          {completed
            ? t({ en: "Completed · 3 / 3", id: "Selesai · 3 / 3" })
            : `${t({ en: "Turn", id: "Giliran" })} ${turns.length + 1} / ${MAX_TURNS}`}
        </span>
        {!completed && (
          <span className="playbook-roleplay-chip">
            {starting ? t({ en: "Preparing…", id: "Menyiapkan…" }) : current.pattern}
          </span>
        )}
      </div>

      <div className="playbook-roleplay-thread">
        {turns.map((turn, idx) => (
          <div key={idx} className="playbook-roleplay-exchange">
            <div className="playbook-bubble playbook-bubble-ai">
              <span className="playbook-bubble-role">AI · #{idx + 1}</span>
              <SpokenSentence text={turn.question} />
            </div>
            <div className="playbook-bubble playbook-bubble-user">
              <span className="playbook-bubble-role">{t({ en: "You", id: "Kamu" })}</span>
              <p lang="en">{turn.answer}</p>
            </div>
            <div className={`playbook-roleplay-feedback${turn.correction ? " has-revision" : ""}`}>
              <p>{turn.feedback}</p>
              {turn.correction && (
                <details className="playbook-roleplay-revision">
                  <summary>{t({ en: "Show natural revision", id: "Lihat versi lebih natural" })}</summary>
                  <p lang="en">{turn.correction}</p>
                </details>
              )}
            </div>
          </div>
        ))}

        {!completed && (
          <div className="playbook-bubble playbook-bubble-ai is-active">
            <span className="playbook-bubble-role">AI · #{turns.length + 1}</span>
            {starting
              ? <p className="playbook-roleplay-loading" role="status">{t({ en: "Preparing a fresh conversation starter…", id: "Menyiapkan pembuka percakapan baru…" })}</p>
              : <SpokenSentence text={current.question} />}
          </div>
        )}
      </div>

      {error && <p className="hint" role="alert">{error}</p>}

      {!completed ? (
        <form className="playbook-roleplay-form" onSubmit={event => { event.preventDefault(); void sendReply(); }}>
          <label className="sr-only" htmlFor={inputId}>
            {t({ en: "Your reply in English", id: "Balasanmu dalam bahasa Inggris" })}
          </label>
          <textarea
            id={inputId}
            className="apply-answer playbook-roleplay-input"
            rows={2}
            maxLength={1200}
            lang="en"
            value={draft}
            readOnly={busy || starting}
            placeholder={t({ en: "Reply in English (1–2 sentences)…", id: "Balas dalam bahasa Inggris (1–2 kalimat)…" })}
            onChange={event => { setDraft(event.target.value); setError(""); }}
          />
          <button type="submit" className="btn btn-primary" disabled={busy || starting || !draft.trim()}>
            {busy ? t({ en: "Reviewing…", id: "Memeriksa…" }) : t({ en: "Send reply", id: "Kirim balasan" })}
          </button>
        </form>
      ) : (
        <div className="playbook-roleplay-done">
          <div className="feedback feedback-ok" role="status">
            <strong>{t({ en: "Roleplay complete!", id: "Roleplay selesai!" })}</strong>
            <p>{t({ en: "Great practice! Review the feedback above or start a new session.", id: "Latihan bagus! Cek masukan di atas atau mulai sesi baru." })}</p>
          </div>
          <button
            type="button"
            className={`btn apply-launch${cooldown > 0 ? " is-cooldown" : ""}`}
            disabled={cooldown > 0}
            onClick={() => void startSession()}
          >
            <span className="apply-launch-icon" aria-hidden="true">✨</span>
            <span>{t({ en: "New conversation", id: "Percakapan baru" })}</span>
            <span className="apply-launch-badge">
              {cooldown > 0 ? t({ en: `${cooldown}s`, id: `${cooldown}d` }) : "AI"}
            </span>
          </button>
        </div>
      )}
    </section>
  );
}
