import { useEffect, useId, useRef, useState } from "react";
import { saveCustomPlaybook, type CustomPlaybookData } from "../grammar/customPlaybooks";
import { useLocale } from "../i18n/LocaleContext";
import { BottomSheet } from "./BottomSheet";
import { readAiCooldownSeconds, useAiCooldown } from "./aiCooldown";

type IdeaTheme = "social" | "travel" | "daily" | "lifestyle" | "growth" | "work";

interface ScenarioIdea {
  theme: IdeaTheme;
  en: string;
  id: string;
}

const SUGGESTIONS: readonly ScenarioIdea[] = [
  // Social & Emotions (5)
  { theme: "social", en: "Apologizing for a past mistake and expressing regret", id: "Minta maaf & menyesali kesalahan di masa lalu" },
  { theme: "social", en: "Comforting a friend who just had a rough week", id: "Menghibur teman yang sedang melewati minggu berat" },
  { theme: "social", en: "Politely declining an invitation without hurting feelings", id: "Menolak undangan dengan sopan tanpa menyinggung" },
  { theme: "social", en: "Clearing up a misunderstanding with a close friend", id: "Meluruskan salah paham dengan teman dekat" },
  { theme: "social", en: "Reconnecting with an old classmate you bumped into", id: "Ngobrol akrab saat tidak sengaja bertemu teman lama" },
  // Travel & Food (5)
  { theme: "travel", en: "Planning a weekend road trip with friends", id: "Merencanakan road trip akhir pekan bareng teman" },
  { theme: "travel", en: "Reporting lost luggage at the airport counter", id: "Melaporkan koper hilang di konter bandara" },
  { theme: "travel", en: "Asking a local for hidden-gem food recommendations", id: "Bertanya rekomendasi makanan lokal favorit ke warga setempat" },
  { theme: "travel", en: "Sharing the best and worst moments of a recent trip", id: "Menceritakan momen terbaik dan terburuk dari liburan terakhir" },
  { theme: "travel", en: "Asking for help after missing the last train or bus", id: "Meminta bantuan setelah ketinggalan kereta atau bus terakhir" },
  // Daily Life, Home & Shopping (5)
  { theme: "daily", en: "Returning a defective item you bought online", id: "Mengembalikan barang rusak yang dibeli secara online" },
  { theme: "daily", en: "Asking a landlord to fix a broken AC or leaking pipe", id: "Meminta pemilik kos/apartemen memperbaiki AC atau pipa bocor" },
  { theme: "daily", en: "Talking politely to a noisy neighbor late at night", id: "Menegur tetangga yang berisik di malam hari dengan sopan" },
  { theme: "daily", en: "Splitting a restaurant bill fairly with a group of friends", id: "Membagi tagihan makan bareng teman secara adil" },
  { theme: "daily", en: "Describing your symptoms clearly at a dental or eye clinic", id: "Menjelaskan keluhan dengan jelas di klinik gigi atau mata" },
  // Hobbies, Media & Lifestyle (5)
  { theme: "lifestyle", en: "Recommending a favorite movie or series without spoiling it", id: "Merekomendasikan film atau serial favorit tanpa spoiler" },
  { theme: "lifestyle", en: "Starting small talk with someone new at a hobby club or gym", id: "Membuka obrolan dengan orang baru di komunitas hobi atau gym" },
  { theme: "lifestyle", en: "Talking about a recipe or dish you tried cooking recently", id: "Menceritakan masakan atau resep baru yang baru dicoba" },
  { theme: "lifestyle", en: "Debating whether a book is better than its movie adaptation", id: "Berdiskusi apakah versi buku lebih bagus dari filmnya" },
  { theme: "lifestyle", en: "Inviting a friend to try a new sport or weekend activity", id: "Mengajak teman mencoba olahraga atau aktivitas akhir pekan baru" },
  // Personal Growth & Learning (5)
  { theme: "growth", en: "Talking about a new habit you are trying to build", id: "Menceritakan kebiasaan baru yang sedang dicoba bangun" },
  { theme: "growth", en: "Asking a mentor or teacher for honest advice on your next step", id: "Meminta saran jujur dari mentor atau guru soal langkah berikutnya" },
  { theme: "growth", en: "Reflecting on a skill you wish you had started learning sooner", id: "Merenungkan skill yang kamu harap sudah dipelajari lebih awal" },
  { theme: "growth", en: "Explaining how you stay focused when studying or working alone", id: "Menjelaskan cara menjaga fokus saat belajar atau bekerja sendiri" },
  { theme: "growth", en: "Sharing your goals and hopes for the next six months", id: "Menceritakan target dan harapan untuk enam bulan ke depan" },
  // Work & Career (5)
  { theme: "work", en: "Negotiating a salary raise or promotion with your manager", id: "Negosiasi kenaikan gaji atau promosi dengan atasan" },
  { theme: "work", en: "Asking for a project deadline extension calmly", id: "Meminta perpanjangan tenggat proyek dengan tenang" },
  { theme: "work", en: "Giving constructive feedback to a teammate", id: "Memberi masukan membangun ke rekan kerja" },
  { theme: "work", en: "Pitching a new side project or idea in two minutes", id: "Mempresentasikan side project atau ide baru dalam dua menit" },
  { theme: "work", en: "Talking about switching careers to a completely new field", id: "Menceritakan rencana pindah karier ke bidang yang benar-benar baru" },
];

const PROGRESS_STEPS = [
  { en: "Mapping 4 real-life situations & formulas…", id: "Memetakan 4 situasi nyata & rumusnya…" },
  { en: "Writing natural examples & common watch-outs…", id: "Menyusun contoh natural & kesalahan umum…" },
  { en: "Linking related Tenses & Topics guides…", id: "Menautkan materi Tenses & Topics terkait…" },
] as const;

function pickIdea(previous?: number): number {
  const previousTheme = previous !== undefined ? SUGGESTIONS[previous]?.theme : undefined;
  const pool = SUGGESTIONS.map((item, idx) => ({ item, idx }))
    .filter(entry => entry.idx !== previous && entry.item.theme !== previousTheme)
    .map(entry => entry.idx);
  const candidates = pool.length > 0 ? pool : SUGGESTIONS.map((_, idx) => idx);
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function CustomScenarioDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (items: CustomPlaybookData[], createdId: string) => void;
}) {
  const { locale, t } = useLocale();
  const [cooldown, startCooldown, clearCooldown] = useAiCooldown();
  const [prompt, setPrompt] = useState("");
  const [ideaIndex, setIdeaIndex] = useState<number>(() => pickIdea());
  const [ideasPaused, setIdeasPaused] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progressStep, setProgressStep] = useState(0);
  const [error, setError] = useState("");
  const pending = useRef<AbortController | null>(null);
  const inputId = useId();
  const hasDraft = prompt.trim().length > 0;
  const currentIdea = SUGGESTIONS[ideaIndex];

  useEffect(() => {
    if (open) setIdeaIndex(prev => pickIdea(prev));
  }, [open]);

  useEffect(() => {
    if (!open || busy || ideasPaused || hasDraft) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setIdeaIndex(prev => pickIdea(prev)), 4000);
    return () => window.clearTimeout(timer);
  }, [open, busy, ideasPaused, hasDraft, ideaIndex]);

  useEffect(() => {
    if (!busy) {
      setProgressStep(0);
      return;
    }
    setProgressStep(0);
    const stepTwo = window.setTimeout(() => setProgressStep(1), 2400);
    const stepThree = window.setTimeout(() => setProgressStep(2), 5200);
    return () => {
      window.clearTimeout(stepTwo);
      window.clearTimeout(stepThree);
    };
  }, [busy]);

  useEffect(() => () => {
    pending.current?.abort();
    pending.current = null;
  }, []);

  function handleClose() {
    pending.current?.abort();
    pending.current = null;
    setBusy(false);
    setError("");
    onClose();
  }

  async function generate() {
    const trimmed = prompt.trim();
    if (trimmed.length < 5 || busy || pending.current || readAiCooldownSeconds() > 0) return;
    startCooldown();
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError("");
    const timeout = window.setTimeout(() => controller.abort(), 45_000);
    try {
      const response = await fetch("/api/roleplay", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "custom-playbook",
          locale,
          prompt: trimmed,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.error === "unconfigured") {
          clearCooldown();
          throw new Error(t({ en: "The AI generator has not been configured by the app owner yet.", id: "Generator AI belum diaktifkan oleh pengelola aplikasi." }));
        }
        if (data.error === "quota") {
          throw new Error(t({ en: "The AI usage limit was reached. Wait a moment, then try again.", id: "Batas penggunaan AI tercapai. Tunggu sebentar, lalu coba lagi." }));
        }
        throw new Error(t({ en: "Could not generate the scenario right now. Please try again.", id: "Gagal membuat skenario saat ini. Silakan coba lagi." }));
      }
      if (pending.current !== controller) return;
      if (!data?.title || !Array.isArray(data.situations) || !data.situations.length) throw new Error();
      const updated = saveCustomPlaybook({
        prompt: trimmed,
        title: data.title,
        subtitle: data.subtitle,
        openingQuestion: data.openingQuestion,
        situations: data.situations,
        tips: data.tips,
      });
      setPrompt("");
      onCreated(updated, updated[0].id);
      onClose();
    } catch (err) {
      if (pending.current === controller) {
        setError(controller.signal.aborted
          ? t({ en: "The request timed out. Please try again.", id: "Waktu permintaan habis. Silakan coba lagi." })
          : err instanceof Error && err.message ? err.message
            : t({ en: "The AI response was incomplete. Please try again.", id: "Respons AI belum lengkap. Silakan coba lagi." }));
      }
    } finally {
      window.clearTimeout(timeout);
      if (pending.current === controller) {
        pending.current = null;
        setBusy(false);
      }
    }
  }

  const disabled = busy || cooldown > 0 || prompt.trim().length < 5;

  return (
    <BottomSheet
      open={open}
      onClose={handleClose}
      swipeToClose={false}
      panelClassName="sheet-panel-fullscreen custom-scenario-panel"
      title={t({ en: "Generate Playbook", id: "Buat Playbook" })}
      footer={
        <button
          type="button"
          className={`btn apply-launch custom-scenario-submit${cooldown > 0 ? " is-cooldown" : ""}`}
          disabled={disabled}
          onClick={() => void generate()}
        >
          <span className="apply-launch-icon" aria-hidden="true">✨</span>
          <span>
            {busy
              ? t({ en: "Mapping tenses & patterns…", id: "Memetakan tense & pola…" })
              : t({ en: "Generate Playbook", id: "Buat Playbook" })}
          </span>
          <span className="apply-launch-badge">
            {cooldown > 0 ? t({ en: `${cooldown}s`, id: `${cooldown}d` }) : "AI"}
          </span>
        </button>
      }
    >
      <div className="custom-scenario-body">
        <p className="custom-scenario-lead">
          {t({
            en: "Describe any real-life situation. AI will map the key tenses, sentence formulas, supporting patterns, related grammar guides, common watch-outs, and a conversation starter — saved locally on this browser.",
            id: "Tulis situasi nyata apa saja. AI akan memetakan tense utama, rumus kalimat, pola pendukung, tautan materi grammar terkait, kesalahan umum, dan pembuka percakapan — otomatis tersimpan di browser ini.",
          })}
        </p>

        <form className="custom-scenario-form" onSubmit={event => { event.preventDefault(); void generate(); }}>
          <label className="sentence-answer-label" htmlFor={inputId}>
            {t({ en: "Your situation", id: "Situasi yang ingin dilatih" })}
          </label>
          <textarea
            id={inputId}
            className="apply-answer"
            rows={3}
            maxLength={280}
            value={prompt}
            readOnly={busy}
            placeholder={t({
              en: "e.g., Apologizing to a friend for forgetting their birthday and offering to make it up…",
              id: "mis., Minta maaf ke atasan karena telat kirim laporan dan menjelaskan solusinya…",
            })}
            onChange={event => { setPrompt(event.target.value); setError(""); }}
          />
          <small className="custom-scenario-meta">
            {t({ en: "Saved locally (up to 5 custom scenarios).", id: "Disimpan lokal di browser (maks. 5 skenario custom)." })}
          </small>
        </form>

        {busy ? (
          <div className="custom-scenario-loading" role="status" aria-live="polite">
            <div className="custom-scenario-loading-head">
              <span className="custom-scenario-loading-dot" aria-hidden="true" />
              <span className="custom-scenario-loading-text">{t(PROGRESS_STEPS[progressStep])}</span>
              <span className="custom-scenario-loading-step">{progressStep + 1}/{PROGRESS_STEPS.length}</span>
            </div>
            <div className="custom-scenario-skeleton-card" aria-hidden="true">
              <div className="custom-skeleton-row">
                <span className="custom-skeleton-pill is-short" />
                <span className="custom-skeleton-pill is-med" />
              </div>
              <span className="custom-skeleton-bar is-title" />
              <div className="custom-skeleton-example">
                <span className="custom-skeleton-bar is-wide" />
                <span className="custom-skeleton-bar is-med" />
              </div>
              <div className="custom-skeleton-row">
                <span className="custom-skeleton-pill is-link" />
                <span className="custom-skeleton-pill is-link" />
              </div>
            </div>
          </div>
        ) : (
          <div
            className="custom-scenario-ideas"
            onMouseEnter={() => setIdeasPaused(true)}
            onMouseLeave={() => setIdeasPaused(false)}
            onFocus={() => setIdeasPaused(true)}
            onBlur={() => setIdeasPaused(false)}
          >
            <span className="custom-scenario-ideas-label">{t({ en: "Try an idea:", id: "Contoh ide:" })}</span>
            <div key={ideaIndex} className="custom-scenario-idea-list">
              <button
                type="button"
                className="custom-scenario-idea-chip"
                disabled={busy}
                onClick={() => { setPrompt(t(currentIdea)); setError(""); }}
              >
                {t(currentIdea)}
              </button>
            </div>
          </div>
        )}

        {error && <p className="hint" role="alert">{error}</p>}
      </div>
    </BottomSheet>
  );
}
