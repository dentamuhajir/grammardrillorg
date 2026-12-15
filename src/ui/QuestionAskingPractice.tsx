import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ASKING_SCENARIOS, ASKING_STEPS, type AskingScenario } from "../grammar/qa/asking.js";
import { useLocale } from "../i18n/LocaleContext";
import { SpokenSentence } from "./SpokenSentence";
import { VoiceInputBar } from "./VoiceInputBar";
import { useDesktopLayout } from "./useDesktopLayout";

interface Turn { question: string; reply: string; }
interface Review {
  accepted: boolean; grammarOk: boolean; relevant: boolean; goalMet: boolean;
  feedback: string; correction: string; explanation: string; reply: string; complete: boolean;
}

export function AskingSession({ scenario, desktop = false }: { scenario: AskingScenario; desktop?: boolean }) {
  const { locale, t, pick } = useLocale();
  const [asideTab, setAsideTab] = useState<"analysis" | "help">("help");
  const [history, setHistory] = useState<Turn[]>([]);
  const [question, setQuestion] = useState("");
  const [review, setReview] = useState<Review | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const pending = useRef<AbortController | null>(null);
  const transcript = useRef<HTMLDivElement | null>(null);
  const finished = history.length === ASKING_STEPS.length;
  const step = ASKING_STEPS[Math.min(history.length, ASKING_STEPS.length - 1)];

  useEffect(() => {
    setReview(null);
    setNotice("");
    setBusy(false);
    return () => { pending.current?.abort(); pending.current = null; };
  }, [locale]);
  useEffect(() => {
    transcript.current?.scrollTo({ top: transcript.current.scrollHeight, behavior: "smooth" });
  }, [history]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending.current || finished) return;
    if (!question.trim()) { setNotice(t({ en: "Write a question first.", id: "Tulis pertanyaan terlebih dahulu." })); return; }
    const controller = new AbortController();
    pending.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 60_000);
    setBusy(true);
    setNotice("");
    setReview(null);
    try {
      const response = await fetch("/api/roleplay", {
        method: "POST", signal: controller.signal, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "asking", scenarioId: scenario.id, locale, history, question: question.trim() }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error === "unconfigured"
          ? t({ en: "The AI tutor is not configured yet. You can still explore the scenarios and writing help.", id: "Tutor AI belum diaktifkan. Kamu tetap bisa mempelajari skenario dan bantuan bertanya." })
          : response.status === 429 ? t({ en: "The tutor usage limit was reached. Please try again later.", id: "Batas penggunaan tutor tercapai. Coba lagi nanti." })
            : t({ en: "The tutor is unavailable. Your question is still here; please try again.", id: "Tutor belum tersedia. Pertanyaanmu tetap tersimpan di kotak; coba lagi." }));
      }
      if (!data || !["accepted", "grammarOk", "relevant", "goalMet", "complete"].every(key => typeof data[key] === "boolean")
          || !["feedback", "correction", "explanation", "reply"].every(key => typeof data[key] === "string")
          || !data.feedback.trim() || data.accepted !== (data.grammarOk && data.relevant && data.goalMet)
          || (data.accepted && !data.reply.trim()) || data.complete !== (data.accepted && history.length === 2)) {
        throw new Error(t({ en: "The tutor response was incomplete. Please retry your question.", id: "Respons tutor belum lengkap. Coba kirim pertanyaanmu lagi." }));
      }
      if (pending.current !== controller) return;
      setReview(data);
      setAsideTab("analysis");
      if (data.accepted) {
        setHistory(turns => [...turns, { question: question.trim(), reply: data.reply }]);
        setQuestion("");
      }
    } catch (error) {
      if (pending.current !== controller) return;
      setNotice(!navigator.onLine ? t({ en: "You are offline. Reconnect and retry; your question is still here.", id: "Koneksi terputus. Hubungkan kembali dan coba lagi; pertanyaanmu tetap di kotak." })
        : error instanceof Error && error.name !== "AbortError" ? error.message
          : t({ en: "The tutor took too long. Please try again.", id: "Tutor terlalu lama merespons. Coba lagi." }));
    } finally {
      window.clearTimeout(timeout);
      if (pending.current === controller) { pending.current = null; setBusy(false); }
    }
  }

  const reviewContent = (review && <section className="feedback feedback-reveal" role="status" aria-label={t({ en: "Question feedback", id: "Umpan balik pertanyaan" })}>
        <strong>{review.accepted ? t({ en: "Question accepted", id: "Pertanyaan diterima" }) : t({ en: "Try this stage again", id: "Coba tahap ini lagi" })}</strong>
        <ul className="asking-checks">{[
          [review.grammarOk, t({ en: "Grammar", id: "Grammar" })],
          [review.relevant, t({ en: "Relevant to the conversation", id: "Relevan dengan percakapan" })],
          [review.goalMet, t({ en: "Meets the stage goal", id: "Sesuai tujuan tahap" })],
        ].map(([passed, label]) => <li key={String(label)}>{passed ? "✓" : "↻"} {label}</li>)}</ul>
        <p>{review.feedback}</p>
        {review.correction && <><strong>{t({ en: "Suggested correction", id: "Saran perbaikan" })}</strong><SpokenSentence text={review.correction} /><p>{review.explanation}</p></>}
      </section>);

  const mainContent = <main className={`card asking-conversation ${desktop ? "qa-dialogue-desktop-card" : ""}`}>
      <header className={desktop ? "qa-desktop-topbar" : undefined}><div>
      <h2>{pick(scenario.title)}</h2>
      <p>{pick(scenario.context)}</p>
      <p className="sentence-session-progress">{t({ en: "Stages completed", id: "Tahap selesai" })}: {history.length}/3</p>
      </div><span className="qa-status-pill">{t({ en: "You ask", id: "Kamu bertanya" })}</span></header>
      <div className="asking-messages" ref={transcript} role="log" aria-label={t({ en: "Conversation", id: "Percakapan" })} aria-live="polite">
        <div className="asking-message"><strong>{scenario.speaker}</strong><SpokenSentence text={scenario.opening} /></div>
        {history.map((turn, index) => <div key={index}>
          <div className="asking-message asking-message-user"><strong>{t({ en: "You", id: "Kamu" })} · {pick(ASKING_STEPS[index].title)}</strong><SpokenSentence text={turn.question} /></div>
          <div className="asking-message"><strong>{scenario.speaker}</strong><SpokenSentence text={turn.reply} /></div>
        </div>)}
      </div>
      {!desktop && reviewContent}
      {finished ? <section className="feedback" role="status">
        <strong>{t({ en: "Three stages completed", id: "Tiga tahap selesai" })}</strong>
        <p>{t({ en: "You started a conversation, explored a detail, and asked for clarification. Choose another scenario or start again.", id: "Kamu sudah memulai percakapan, menggali detail, dan meminta klarifikasi. Pilih skenario lain atau ulangi." })}</p>
        <button type="button" className="btn btn-primary" onClick={() => { setHistory([]); setReview(null); setNotice(""); }}>{t({ en: "Start again", id: "Ulangi latihan" })}</button>
      </section> : <form className={desktop ? "qa-answer-form" : undefined} onSubmit={submit}>
        <label className="sentence-answer-label" htmlFor="asking-question">{pick(step.title)}</label>
        <p>{pick(step.goal)}</p>
        <div className="qa-composer sentence-composer">
          <textarea id="asking-question" rows={3} maxLength={1000} value={question} disabled={busy}
            placeholder={t({ en: "Ask one question in English…", id: "Tulis satu pertanyaan dalam bahasa Inggris…" })}
            onKeyDown={event => {
              if (desktop && event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
            onChange={event => { setQuestion(event.target.value); setNotice(""); }} />
          <div className="qa-composer-tools">
            <VoiceInputBar compact value={question} disabled={busy} onChange={setQuestion} />
            <button type="submit" className="btn btn-primary qa-send" disabled={busy || !question.trim()}>{busy ? t({ en: "Checking…", id: "Memeriksa…" }) : t({ en: "Send question", id: "Kirim pertanyaan" })}</button>
          </div>
        </div>
      </form>}
      {notice && <p role="alert">{notice}</p>}
    </main>;
  const helpContent = <>
      <h2>{t({ en: "Question help", id: "Bantuan bertanya" })}</h2>
      <ol>{ASKING_STEPS.map((item, index) => <li key={item.id} aria-current={!finished && step.id === item.id ? "step" : undefined}>
        <strong>{history.length > index ? "✓ " : ""}{pick(item.title)}</strong>
      </li>)}</ol>
      {!finished && <><p>{pick(step.hint)}</p><p className="sentence-formula">{step.pattern}</p>
        <details key={step.id}><summary>{t({ en: "See a possible question starter", id: "Lihat contoh awal pertanyaan" })}</summary>
          <SpokenSentence text={history.length === 0 ? scenario.example : history.length === 1 ? "How did you decide to …?" : "What do you mean by …?"} />
          <p>{t({ en: "Adapt this to the latest reply. Many different questions can be valid.", id: "Sesuaikan dengan respons terbaru. Banyak pertanyaan berbeda bisa benar." })}</p>
        </details></>}
      <p className="sentence-glossary">{t({ en: "Your question and this conversation are sent to the AI tutor for feedback and a fictional reply. No personal details are needed.", id: "Pertanyaan dan percakapan ini dikirim ke tutor AI untuk diperiksa dan mendapat respons rekaan. Tidak perlu detail pribadi." })}</p>
    </>;
  if (!desktop) return <>{mainContent}<aside className="card asking-help" aria-label={t({ en: "Question help", id: "Bantuan bertanya" })}>{helpContent}</aside></>;
  return <>
    <div className="qa-desktop-main">{mainContent}</div>
    <aside className="qa-desktop-aside" aria-label={t({ en: "Analysis and question help", id: "Analisis dan bantuan bertanya" })}>
      <div className="qa-aside-tabs" role="tablist" aria-label={t({ en: "Tutor panel", id: "Panel tutor" })}>
        <button type="button" role="tab" aria-selected={asideTab === "analysis"} className={asideTab === "analysis" ? "active" : ""} onClick={() => setAsideTab("analysis")}>{t({ en: "Tutor analysis", id: "Analisis tutor" })}</button>
        <button type="button" role="tab" aria-selected={asideTab === "help"} className={asideTab === "help" ? "active" : ""} onClick={() => setAsideTab("help")}>{t({ en: "Question help", id: "Bantuan bertanya" })}</button>
      </div>
      <div className="qa-aside-body"><div className="qa-analysis-stack">
        <section className="qa-progress-card"><div className="qa-progress-head"><strong>{t({ en: "Session progress", id: "Progres sesi" })}</strong><span>{history.length}/3</span></div>
          <div className="qa-progress-track" role="progressbar" aria-label={t({ en: "Stages completed", id: "Tahap selesai" })} aria-valuenow={history.length} aria-valuemin={0} aria-valuemax={3}><div className="qa-progress-fill" style={{ width: `${history.length / 3 * 100}%` }} /></div>
        </section>
        {asideTab === "help" ? <section className="qa-analysis-card asking-help">{helpContent}</section> : reviewContent ?? <section className="qa-analysis-empty"><strong>{t({ en: "Your questions are analyzed by AI", id: "Pertanyaanmu dianalisis AI" })}</strong><p>{t({ en: "Send a question to see feedback on grammar, relevance, and the current stage goal.", id: "Kirim pertanyaan untuk melihat analisis grammar, relevansi, dan kesesuaiannya dengan tujuan tahap." })}</p></section>}
      </div></div>
    </aside>
  </>;
}

export function QuestionAskingPractice({ modeSwitch }: { modeSwitch?: ReactNode }) {
  const { t, pick } = useLocale();
  const desktop = useDesktopLayout();
  const [scenarioId, setScenarioId] = useState(ASKING_SCENARIOS[0].id);
  const scenario = ASKING_SCENARIOS.find(item => item.id === scenarioId)!;
  if (desktop) return <div className="qa-desktop-workspace asking-desktop-workspace">
    <aside className="qa-desktop-sidebar" aria-label={t({ en: "Question scenarios", id: "Skenario latihan bertanya" })}>
      <div className="qa-sidebar-mode-switch">{modeSwitch}</div>
      <div className="qa-sidebar-controls"><strong>{t({ en: "You lead the conversation", id: "Kamu memimpin percakapan" })}</strong><p>{t({ en: "Start a question, follow up, then clarify a detail.", id: "Mulai bertanya, ajukan follow-up, lalu perjelas detail." })}</p></div>
      <div className="qa-sidebar-list-head">{t({ en: "Scenarios", id: "Skenario" })} ({ASKING_SCENARIOS.length})</div>
      <div className="qa-scenario-list">{ASKING_SCENARIOS.map(item => <button key={item.id} type="button" aria-current={item.id === scenarioId ? "true" : undefined} className={`qa-scenario-item ${item.id === scenarioId ? "active" : ""}`} onClick={() => setScenarioId(item.id)}><span className="qa-scenario-item-title">{pick(item.title)}</span><span className="qa-scenario-item-meta">{item.speaker}</span></button>)}</div>
    </aside>
    <AskingSession key={scenarioId} scenario={scenario} desktop />
  </div>;
  return <div className="asking-practice">
    <header className="asking-header">{modeSwitch}<h2>{t({ en: "Ask, follow up, clarify", id: "Bertanya, follow-up, klarifikasi" })}</h2>
      <p>{t({ en: "You lead the conversation. Ask a question, explore the reply, then clarify an unclear detail.", id: "Kamu yang memimpin percakapan. Ajukan pertanyaan, gali responsnya, lalu perjelas detail yang belum jelas." })}</p>
      <label>{t({ en: "Scenario", id: "Skenario" })} <select value={scenarioId} onChange={event => setScenarioId(event.target.value)}>
        {ASKING_SCENARIOS.map(item => <option key={item.id} value={item.id}>{pick(item.title)}</option>)}
      </select></label>
    </header>
    <AskingSession key={scenarioId} scenario={scenario} />
  </div>;
}
