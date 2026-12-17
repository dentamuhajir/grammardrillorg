import { useEffect, useRef, useState, type MouseEvent } from "react";
import {
  PLAYBOOKS,
  PLAYBOOK_CATEGORIES,
  PLAYBOOK_LAYER_META,
  getPlaybookById,
  playbookExampleText,
  type Playbook,
  type PlaybookId,
  type PlaybookSituation,
  type PlaybookGrammarLink,
} from "../grammar/playbooks";
import { BASICS_LABELS, TENSE_LABELS } from "../grammar/labels";
import { getGrammarTopic } from "../grammar/topicCatalog";
import { getSentenceFocusGroups } from "../grammar/sentenceSettings";
import { buildAppHref, getAppBase, type RouteDetail, type PracticeRouteOptions } from "../routing";
import { useLocale } from "../i18n/LocaleContext";
import { SpokenSentence } from "./SpokenSentence";
import { BottomSheet } from "./BottomSheet";
import { PlaybookRoleplay } from "./PlaybookRoleplay";
import { CustomScenarioDialog } from "./CustomScenarioDialog";
import { deleteCustomPlaybook, loadCustomPlaybooks, toPlaybook, type CustomPlaybookData } from "../grammar/customPlaybooks";
import { useDesktopLayout } from "./useDesktopLayout";

type PlaybookTab = "mapping" | "roleplay";
type GrammarMode = "explorer" | "basics" | "sentences";
type NavigateGrammar = (mode: GrammarMode, detail: RouteDetail, options?: PracticeRouteOptions) => void;

function isPlainLeftClick(event: MouseEvent<HTMLAnchorElement>) {
  return !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

function GrammarLinks({ links, onNavigateRoute }: {
  links: PlaybookGrammarLink[];
  onNavigateRoute?: NavigateGrammar;
}) {
  const { locale, t } = useLocale();
  return (
    <nav className="playbook-grammar-links" aria-label={t({ en: "Explore this grammar", id: "Pelajari grammar ini" })}>
      {links.map((link) => {
        const focus = link.kind === "topic" ? getGrammarTopic(link.id).sentenceFocuses[0] : undefined;
        const mode: GrammarMode = link.kind === "tense" ? "explorer" : link.kind === "topic" ? (focus ? "sentences" : "basics") : "sentences";
        const detail: RouteDetail = link.kind === "topic" ? (focus ?? link.id) : link.id;
        const options: PracticeRouteOptions | undefined = link.kind === "topic" ? { view: "guide" } : undefined;
        const name = link.label ? t(link.label) : link.kind === "tense" ? TENSE_LABELS[link.id]
          : link.kind === "topic" ? BASICS_LABELS[link.id]
          : getSentenceFocusGroups(locale).flatMap((group) => group.items).find((item) => item.value === link.id)?.label;
        const action = link.kind === "sentence" ? t({ en: "Practice", id: "Latihan" }) : t({ en: "Study", id: "Pelajari" });
        return (
          <a key={`${link.kind}-${link.id}`} href={buildAppHref(locale, mode, getAppBase(), detail, options)}
            onClick={(event) => {
              if (!onNavigateRoute || !isPlainLeftClick(event)) return;
              event.preventDefault();
              onNavigateRoute(mode, detail, options);
            }}>
            {action}: {name}
          </a>
        );
      })}
    </nav>
  );
}

function SituationCard({
  situation,
  index,
  highlighted = false,
  onNavigateRoute,
}: {
  situation: PlaybookSituation;
  index: number;
  highlighted?: boolean;
  onNavigateRoute?: NavigateGrammar;
}) {
  const { locale, t } = useLocale();
  const fullExample = playbookExampleText(situation.exampleSegments);

  const legend = situation.exampleSegments.reduce<
    Array<{ tone: NonNullable<PlaybookSituation["exampleSegments"][number]["tone"]>; label: string }>
  >((acc, seg) => {
    if (seg.tone && seg.grammarLabel && !acc.some((item) => item.label === seg.grammarLabel)) {
      acc.push({ tone: seg.tone, label: seg.grammarLabel });
    }
    return acc;
  }, []);

  return (
    <article
      id={`playbook-situation-${situation.id}`}
      className={`playbook-situation-card${highlighted ? " is-highlighted" : ""}`}
    >
      <div className="playbook-situation-header">
        <span className="playbook-step-num" aria-hidden="true">
          {index + 1}
        </span>
        <div>
          <h3 className="playbook-situation-title">{t(situation.title)}</h3>
          <div className="playbook-main-tense-row">
            <span className={`tag playbook-layer layer-${situation.mainLayer}`}>
              <span aria-hidden="true">{PLAYBOOK_LAYER_META[situation.mainLayer].icon}</span>{" "}
              {t(PLAYBOOK_LAYER_META[situation.mainLayer].label)}
            </span>
            <span className="tag tag-tense">{situation.mainTense}</span>
            <code className="playbook-formula-inline">{situation.mainFormula}</code>
          </div>
        </div>
      </div>

      <p className="playbook-purpose">{t(situation.purpose)}</p>

      {situation.supporting.length > 0 && (
        <div className="playbook-support-box">
          <strong className="playbook-sub-label">
            {t({ en: "Supporting grammar", id: "Tense / pola pendukung" })}
          </strong>
          <ul className="playbook-support-list">
            {situation.supporting.map((sup) => (
              <li key={`${situation.id}-${sup.tense}`}>
                <span className="playbook-support-name">{sup.tense}</span>{" "}
                <code className="playbook-formula-mini">({sup.formula})</code>
                {" → "}
                <span>{t(sup.use)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="playbook-example-box">
        <div className="playbook-example-top">
          <strong className="playbook-sub-label">
            {t({ en: "Example answer", id: "Contoh jawaban" })}
          </strong>
          {legend.length > 0 && (
            <div className="playbook-legend">
              {legend.map((item) => (
                <span
                  key={item.label}
                  className={`playbook-legend-pill tone-${item.tone}`}
                >
                  {item.label}
                </span>
              ))}
            </div>
          )}
        </div>

        <p className="playbook-example-text" lang="en">
          “
          {situation.exampleSegments.map((seg, idx) =>
            seg.tone ? (
              <mark
                key={idx}
                className={`playbook-hl tone-${seg.tone}`}
                title={seg.grammarLabel}
              >
                {seg.text}
              </mark>
            ) : (
              <span key={idx}>{seg.text}</span>
            ),
          )}
          ”
        </p>

        {locale === "id" && (
          <p className="playbook-example-translation">{situation.exampleTranslation}</p>
        )}

        <div className="playbook-audio-row">
          <SpokenSentence text={fullExample} />
        </div>
      </div>
      {situation.commonMistake && (
        <div className="playbook-mistake-box">
          <strong className="playbook-sub-label">{t({ en: "Watch out", id: "Kesalahan umum" })}</strong>
          <p className="playbook-mistake-wrong" lang="en">
            <span className="sr-only">{t({ en: "Incorrect:", id: "Salah:" })} </span>
            <span aria-hidden="true">✕ </span><s>{situation.commonMistake.wrong}</s>
          </p>
          <p className="playbook-mistake-right" lang="en">
            <span className="sr-only">{t({ en: "Correct:", id: "Benar:" })} </span>
            <span aria-hidden="true">✓ </span>{situation.commonMistake.right}
          </p>
          <p>{t(situation.commonMistake.note)}</p>
        </div>
      )}
      {situation.links && <GrammarLinks links={situation.links} onNavigateRoute={onNavigateRoute} />}
    </article>
  );
}

export function PlaybookQuiz({ playbook }: { playbook: Playbook }) {
  const { locale, t } = useLocale();
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const item = playbook.quiz[index];
  const isCorrect = selected === item.answer;

  function choose(option: string) {
    if (selected !== null) return;
    setSelected(option);
    if (option === item.answer) {
      setScore((prev) => prev + 1);
    }
  }

  function next() {
    if (index + 1 < playbook.quiz.length) {
      setIndex((prev) => prev + 1);
      setSelected(null);
    } else {
      setFinished(true);
    }
  }

  function restart() {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  }

  if (finished) {
    return (
      <section className="playbook-quiz-card">
        <div className="feedback feedback-ok" role="status">
          <strong>
            {t({ en: "Reflex quiz complete!", id: "Latihan refleks selesai!" })}
          </strong>
          <p>
            {t({
              en: `You answered ${score} out of ${playbook.quiz.length} questions correctly.`,
              id: `Kamu menjawab ${score} dari ${playbook.quiz.length} pertanyaan dengan benar.`,
            })}
          </p>
        </div>
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={restart}>
            {t({ en: "Try again", id: "Ulangi latihan" })}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="playbook-quiz-card" aria-label={t({ en: "Quick reflex quiz", id: "Latihan refleks cepat" })}>
      <div className="playbook-quiz-meta">
        <span>
          {t({ en: "Question", id: "Pertanyaan" })} {index + 1} / {playbook.quiz.length}
        </span>
        <span className="tag tag-form">{t(item.situationCue)}</span>
        <span className="tag tag-form">{item.kind === "response"
          ? t({ en: "Natural response", id: "Respons natural" })
          : t({ en: "Language pattern", id: "Pola kalimat" })}</span>
      </div>

      <p className="playbook-quiz-instruction">
        {item.kind === "response" ? t({
          en: "Which response best fits this situation? Consider meaning, grammar, and politeness.",
          id: "Respons mana yang paling sesuai dengan situasi ini? Perhatikan makna, grammar, dan kesopanan.",
        }) : t({
          en: "Choose the grammar pattern or form that best fits the prompt.",
          id: "Pilih pola grammar atau bentuk yang paling sesuai dengan soal.",
        })}
      </p>

      <div className="playbook-quiz-prompt">
        <SpokenSentence text={item.prompt} />
        {locale === "id" && (
          <p className="playbook-example-translation">{item.promptTranslation}</p>
        )}
      </div>

      <div className="playbook-quiz-options" role="group" aria-label={t({ en: "Answer options", id: "Pilihan jawaban" })}>
        {item.options.map((option) => {
          const picked = selected === option;
          const correctOption = selected !== null && option === item.answer;
          const wrongOption = picked && option !== item.answer;
          return (
            <button
              key={option}
              type="button"
              disabled={selected !== null}
              className={`playbook-quiz-option ${correctOption ? "is-correct" : ""} ${wrongOption ? "is-wrong" : ""}`}
              onClick={() => choose(option)}
            >
              <span>{option}</span>
              {correctOption && <span aria-hidden="true">✓</span>}
              {wrongOption && <span aria-hidden="true">✕</span>}
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <div className={`feedback ${isCorrect ? "feedback-ok" : "feedback-bad"}`} role="status">
          <strong>
            {isCorrect
              ? t({ en: "Spot on!", id: "Tepat sekali!" })
              : t({
                  en: `Best fit: ${item.answer}`,
                  id: `Yang paling pas: ${item.answer}`,
                })}
          </strong>
          <p>{t(item.explanation)}</p>
        </div>
      )}

      {selected !== null && (
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={next}>
            {index + 1 < playbook.quiz.length
              ? t({ en: "Next question →", id: "Pertanyaan berikutnya →" })
              : t({ en: "See result", id: "Lihat hasil" })}
          </button>
        </div>
      )}
    </section>
  );
}

function PlaybookCheatSheet({ playbook }: { playbook: Playbook }) {
  const { t } = useLocale();
  return (
    <div className="playbook-cheatsheet-view">
      <section className="playbook-section-box">
        <h3>{t({ en: "Patterns at a glance", id: "Ringkasan pola" })}</h3>
        <div className="playbook-cheat-list">
          {playbook.situations.map(item => (
            <article key={item.id} className="playbook-cheat-row-card">
              <header className="playbook-cheat-row-top">
                <h4>{t(item.cheatLabel)}</h4>
                <span className="tag tag-tense">{item.mainTense}</span>
              </header>
              <dl className="playbook-cheat-fields">
                <div><dt>{t({ en: "Formula", id: "Rumus" })}</dt><dd><code>{item.mainFormula}</code></dd></div>
                <div><dt>{t({ en: "Supporting grammar", id: "Pola pendukung" })}</dt><dd>{t(item.cheatSupport)}</dd></div>
              </dl>
            </article>
          ))}
        </div>
      </section>

      <section className="playbook-section-box">
        <h3>{t({ en: "Match the Pattern to Your Meaning", id: "Sesuaikan Pola dengan Maksudmu" })}</h3>
        <div className="playbook-mental-grid">
          {playbook.mentalModel.map((row, idx) => (
            <div key={idx} className="playbook-mental-card">
              <span>{t(row.cue)}</span>
              <code className="playbook-formula-inline">{row.pattern}</code>
            </div>
          ))}
        </div>
      </section>

      <section className="playbook-section-box">
        <h3>{t({ en: "Practical Tips", id: "Tips Praktis" })}</h3>
        <div className="playbook-tips-list">
          {playbook.tips.map((tip, idx) => (
            <div key={idx} className="playbook-tip-card">
              <strong>{t(tip.title)}</strong>
              <p>{t(tip.detail)}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function PlaybookPractice({
  initialPlaybookId,
  onStartRoleplay,
  onNavigateRoute,
  onSelectPlaybook,
}: {
  initialPlaybookId?: string;
  onStartRoleplay?: (starterId: string) => void;
  onNavigateRoute?: NavigateGrammar;
  onSelectPlaybook?: (id: PlaybookId) => void;
}) {
  const desktop = useDesktopLayout();
  const { locale, t } = useLocale();
  const [customItems, setCustomItems] = useState<CustomPlaybookData[]>(() => loadCustomPlaybooks());
  const [customOpen, setCustomOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(
    () => (initialPlaybookId && getPlaybookById(initialPlaybookId)?.id) || PLAYBOOKS[0].id,
  );
  const [tab, setTab] = useState<PlaybookTab>("mapping");
  const [activeSituationId, setActiveSituationId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const mainScrollRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!initialPlaybookId) return;
    const builtIn = getPlaybookById(initialPlaybookId);
    if (builtIn) {
      setSelectedId(builtIn.id);
      setPickerOpen(false);
      setTab("mapping");
      setActiveSituationId(null);
    }
  }, [initialPlaybookId]);

  const customPlaybooks = customItems.map(toPlaybook);
  const activeCustom = customPlaybooks.find(item => item.customId === selectedId);
  const playbook: Playbook = activeCustom ?? getPlaybookById(selectedId) ?? PLAYBOOKS[0];
  const query = search.trim().toLocaleLowerCase();
  const filteredCustom = customPlaybooks.filter(item =>
    !query || [t(item.title), t(item.subtitle), ...item.situations.map(sit => sit.mainTense)]
      .join(" ").toLocaleLowerCase().includes(query),
  );
  const categories = PLAYBOOK_CATEGORIES.map((category) => ({
    ...category,
    items: PLAYBOOKS.filter((item) => item.category === category.id &&
      (!query || [t(item.title), t(item.subtitle), t(item.badge), t(category.label),
        ...item.situations.flatMap((situation) => [t(situation.title), situation.mainTense])]
        .join(" ").toLocaleLowerCase().includes(query))),
  })).filter((category) => category.items.length > 0);

  function selectPlaybook(id: PlaybookId) {
    setSelectedId(id);
    onSelectPlaybook?.(id);
    setPickerOpen(false);
    setTab("mapping");
    setActiveSituationId(null);
    mainScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }

  function selectCustomPlaybook(customId: string) {
    setSelectedId(customId);
    setPickerOpen(false);
    setTab("mapping");
    setActiveSituationId(null);
    mainScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }

  function removeCustomPlaybook(customId: string) {
    const next = deleteCustomPlaybook(customId);
    setCustomItems(next);
    if (selectedId === customId) {
      setSelectedId(next[0]?.id ?? PLAYBOOKS[0].id);
      setTab("mapping");
      setActiveSituationId(null);
    }
  }

  function jumpToSituation(situationId: string) {
    setActiveSituationId(situationId);
    const target = document.getElementById(`playbook-situation-${situationId}`);
    const behavior = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    const pane = mainScrollRef.current;
    if (desktop && pane && target) {
      pane.scrollTo({ top: Math.max(0, pane.scrollTop + target.getBoundingClientRect().top - pane.getBoundingClientRect().top - 8), behavior });
    } else target?.scrollIntoView({ behavior, block: "start" });
  }

  const roleplayStarterId = playbook.roleplayStarterId;
  const hero = (
    <header className="playbook-hero">
      <div className="playbook-hero-text">
        <div className="playbook-hero-badges">
          <span className="tag tag-tense">
            {t(playbook.badge)}
          </span>
          <span className="tag tag-form">
            {playbook.situations.length}{" "}
            {t({ en: "situations", id: "situasi" })}
          </span>
        </div>
        {desktop ? <h1>{t(playbook.title)}</h1> : <h2>{t(playbook.title)}</h2>}
        <p>{t(playbook.subtitle)}</p>
      </div>
      {onStartRoleplay && roleplayStarterId && (
        <button
          type="button"
          className="btn btn-primary playbook-chat-cta"
          onClick={() => onStartRoleplay(roleplayStarterId)}
        >
          💬 {t({ en: "Practice in AI Chat →", id: "Latih Simulasi di Chat →" })}
        </button>
      )}
    </header>
  );

  const cheatSheetDisclosure = (
    <details key={`cheatsheet-${playbook.id}`} className="playbook-cheatsheet-disclosure">
      <summary>
        <span>{t({ en: "Quick Cheat Sheet & Tips", id: "Ringkasan Cepat & Tips" })}</span>
        <span className="playbook-cheatsheet-chevron" aria-hidden="true">⌄</span>
      </summary>
      <div className="playbook-cheatsheet-disclosure-body">
        <PlaybookCheatSheet playbook={playbook} />
      </div>
    </details>
  );

  const situationNavigation = <nav className="playbooks-jump-section" aria-label={t({ en: "In this playbook", id: "Dalam playbook ini" })}>
    <h3 className="playbooks-jump-heading">{t({ en: "In this playbook", id: "Dalam playbook ini" })}</h3>
    <div className="playbooks-jump-list">
      {playbook.situations.map((situation, index) => (
        <button key={situation.id} type="button"
          className={`playbooks-jump-item${activeSituationId === situation.id ? " active" : ""}`}
          aria-pressed={activeSituationId === situation.id}
          aria-controls={`playbook-situation-${situation.id}`}
          onClick={() => jumpToSituation(situation.id)}>
          <span className="playbooks-jump-num" aria-hidden="true">{index + 1}.</span>
          <span className="playbooks-jump-label">{t(situation.cheatLabel)}</span>
        </button>
      ))}
    </div>
  </nav>;

  const customModal = (
    <CustomScenarioDialog
      open={customOpen}
      onClose={() => setCustomOpen(false)}
      onCreated={(items, createdId) => {
        setCustomItems(items);
        selectCustomPlaybook(createdId);
      }}
    />
  );

  if (desktop) {
    return <>
      <section
        className="sentence-workspace playbooks-workspace"
        aria-label={t({ en: "Real-Life Playbooks", id: "Playbook Situasi Nyata" })}
      >
        <aside
          className="sentence-settings-sidebar playbooks-sidebar"
          aria-labelledby="playbooks-sidebar-title"
        >
          <div className="sentence-settings-header">
            <h2 id="playbooks-sidebar-title">Playbooks</h2>
            <p>
              {t({
                en: "Choose a real-life scenario to explore useful language patterns.",
                id: "Pilih skenario percakapan nyata untuk mempelajari pola kalimat.",
              })}
            </p>
            <button
              type="button"
              className="btn apply-launch custom-scenario-trigger"
              onClick={() => setCustomOpen(true)}
            >
              <span className="apply-launch-icon" aria-hidden="true">✨</span>
              <span>{t({ en: "Generate Playbook", id: "Buat Playbook" })}</span>
              <span className="apply-launch-badge">AI</span>
            </button>
          </div>
          <div className="sentence-settings-body">
            <label className="playbooks-search">
              <span>{t({ en: "Search playbooks", id: "Cari playbook" })}</span>
              <input type="search" value={search} onChange={(event) => setSearch(event.target.value)}
                placeholder={t({ en: "Scenario or grammar…", id: "Skenario atau grammar…" })} />
            </label>
            {categories.length === 0 && filteredCustom.length === 0 && <p role="status">{t({ en: "No playbooks found. Try another search.", id: "Playbook tidak ditemukan. Coba pencarian lain." })}</p>}
            <div
              className="playbooks-sidebar-list"
              role="group"
              aria-label={t({ en: "Choose a playbook", id: "Pilih playbook" })}
            >
              {filteredCustom.length > 0 && (
                <div className="playbooks-category" role="group" aria-label={t({ en: "My Custom Scenarios", id: "Skenario Custom Saya" })}>
                  <h3 className="playbooks-category-title"><span aria-hidden="true">✨</span> {t({ en: "My Custom Scenarios", id: "Skenario Custom Saya" })}</h3>
                  {filteredCustom.map(item => {
                    const active = item.customId === selectedId;
                    return (
                      <div key={item.customId} className={`custom-nav-row${active ? " active" : ""}`}>
                        <button
                          type="button"
                          aria-current={active ? "page" : undefined}
                          className={`playbooks-nav-item ${active ? "active" : ""}`}
                          onClick={() => selectCustomPlaybook(item.customId)}
                        >
                          <span className="playbooks-nav-icon" aria-hidden="true">✨</span>
                          <span className="playbooks-nav-text">
                            <strong>{t(item.title)}</strong>
                            <small>
                              {t(item.badge)} · {item.situations.length}{" "}
                              {t({ en: "situations", id: "situasi" })}
                            </small>
                          </span>
                        </button>
                        <button
                          type="button"
                          className="custom-item-delete"
                          aria-label={t({ en: `Delete ${t(item.title)}`, id: `Hapus ${t(item.title)}` })}
                          title={t({ en: "Delete scenario", id: "Hapus skenario" })}
                          onClick={() => removeCustomPlaybook(item.customId)}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M3 6h18" />
                            <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                          </svg>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
              {categories.map((category) => (
                <div key={category.id} className="playbooks-category" role="group" aria-label={t(category.label)}>
                  <h3 className="playbooks-category-title"><span aria-hidden="true">{category.icon}</span> {t(category.label)}</h3>
                  {category.items.map((item) => {
                    const active = item.id === playbook.id;
                    return (
                      <a
                        key={item.id}
                        href={buildAppHref(locale, "playbooks", getAppBase(), item.id)}
                        aria-current={active ? "page" : undefined}
                        className={`playbooks-nav-item ${active ? "active" : ""}`}
                        onClick={(event) => {
                          if (!isPlainLeftClick(event)) return;
                          event.preventDefault();
                          selectPlaybook(item.id);
                        }}
                      >
                        <span className="playbooks-nav-icon" aria-hidden="true">
                          {item.icon}
                        </span>
                        <span className="playbooks-nav-text">
                          <strong>{t(item.title)}</strong>
                          <small>
                            {t(item.badge)} · {item.situations.length}{" "}
                            {t({ en: "situations", id: "situasi" })}
                          </small>
                        </span>
                      </a>
                    );
                  })}
                </div>
              ))}
            </div>


          </div>
        </aside>

        <main ref={mainScrollRef} className="playbooks-main-column">
          <div key={playbook.id} className="playbooks-main-inner view-panel-enter">
            {hero}
            {cheatSheetDisclosure}
            {situationNavigation}
            <div className="playbook-situation-list">
              {playbook.situations.map((situation, index) => (
                <SituationCard
                  key={situation.id}
                  situation={situation}
                  index={index}
                  highlighted={activeSituationId === situation.id}
                  onNavigateRoute={onNavigateRoute}
                />
              ))}
            </div>
          </div>
        </main>

        <aside
          className="sentence-study-panel playbooks-companion-panel"
          aria-labelledby="playbooks-companion-title"
        >
          <div className="sentence-study-header">
            <h2 id="playbooks-companion-title">
              {t({ en: "Conversation practice", id: "Latihan percakapan" })}
            </h2>
          </div>
          <div className="sentence-study-body">
            <PlaybookRoleplay key={playbook.id} playbook={playbook} />
          </div>
        </aside>
      </section>
      {customModal}
    </>;
  }

  return <>
    <main className="card playbook-page" aria-label={t({ en: "Real-Life Playbooks", id: "Playbook Situasi Nyata" })}>
      <button
        type="button"
        className="filter-pill-bar playbook-filter-bar"
        aria-haspopup="dialog"
        aria-expanded={pickerOpen}
        onClick={() => setPickerOpen(true)}
      >
        <span className="filter-toggle-text">
          <span className="filter-toggle-label">Playbook</span>
          <span className="filter-toggle-summary">{t(playbook.title)}</span>
        </span>
        <span className="filter-pill-action">{t({ en: "Change", id: "Ubah" })}</span>
      </button>

      <header className="playbook-mobile-intro">
        <h1 className="playbook-mobile-sr-title">{t(playbook.title)}</h1>
        <p className="playbook-mobile-subtitle">{t(playbook.subtitle)}</p>
        {onStartRoleplay && roleplayStarterId && (
          <button
            type="button"
            className="btn btn-primary playbook-chat-cta"
            onClick={() => onStartRoleplay(roleplayStarterId)}
          >
            💬 {t({ en: "Practice in AI Chat →", id: "Latih Simulasi di Chat →" })}
          </button>
        )}
      </header>

      <div className="playbook-tabs" role="tablist" aria-label={t({ en: "Playbook sections", id: "Bagian playbook" })}>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "mapping"}
          className={`btn ${tab === "mapping" ? "btn-primary" : "btn-ghost"}`}
          onClick={() => setTab("mapping")}
        >
          {t({ en: "Guide", id: "Panduan" })}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "roleplay"}
          className={`btn ${tab === "roleplay" ? "btn-primary" : "btn-ghost"}`}
          onClick={() => setTab("roleplay")}
        >
          {t({ en: "AI Practice", id: "Latihan AI" })}
        </button>
      </div>

      {tab === "mapping" && <div key={playbook.id} className="playbook-mobile-guide view-panel-enter">
        {situationNavigation}
        {cheatSheetDisclosure}
        <div className="playbook-situation-list">
          {playbook.situations.map((situation, index) => (
            <SituationCard key={situation.id} situation={situation} index={index} highlighted={activeSituationId === situation.id} onNavigateRoute={onNavigateRoute} />
          ))}
        </div>
      </div>}

      <div className="playbooks-companion-view" hidden={tab !== "roleplay"}><PlaybookRoleplay key={playbook.id} playbook={playbook} /></div>
    </main>

    <BottomSheet
      open={pickerOpen}
      onClose={() => setPickerOpen(false)}
      swipeToClose={false}
      title={t({ en: "Choose Playbook", id: "Pilih Playbook" })}
      panelClassName="playbook-picker-sheet"
    >
      <div className="playbook-sheet-body">
        <div className="playbook-sheet-controls">
          <button
            type="button"
            className="btn apply-launch custom-scenario-trigger"
            onClick={() => {
              setPickerOpen(false);
              setCustomOpen(true);
            }}
          >
            <span className="apply-launch-icon" aria-hidden="true">✨</span>
            <span>{t({ en: "Generate Playbook", id: "Buat Playbook" })}</span>
            <span className="apply-launch-badge">AI</span>
          </button>

          <label className="playbooks-search">
            <span className="playbook-mobile-sr-title">{t({ en: "Search playbooks", id: "Cari playbook" })}</span>
            <input
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder={t({ en: "Search playbooks…", id: "Cari skenario atau grammar…" })}
            />
          </label>
        </div>

        {categories.length === 0 && filteredCustom.length === 0 && (
          <p className="playbook-sheet-empty" role="status">
            {t({ en: "No playbooks found. Try another search.", id: "Playbook tidak ditemukan. Coba pencarian lain." })}
          </p>
        )}

        <div className="playbook-sheet-list" role="group" aria-label={t({ en: "Choose a playbook", id: "Pilih playbook" })}>
          {filteredCustom.length > 0 && (
            <div className="playbooks-category" role="group" aria-label={t({ en: "My Custom Scenarios", id: "Skenario Custom Saya" })}>
              <h3 className="playbooks-category-title"><span aria-hidden="true">✨</span> {t({ en: "My Custom Scenarios", id: "Skenario Custom Saya" })}</h3>
              <div className="playbook-sheet-cards">
                {filteredCustom.map(item => {
                  const active = item.customId === selectedId;
                  return (
                    <div key={item.customId} className={`playbook-sheet-custom-row${active ? " active" : ""}`}>
                      <button
                        type="button"
                        aria-current={active ? "page" : undefined}
                        className={`playbook-sheet-card${active ? " active" : ""}`}
                        onClick={() => selectCustomPlaybook(item.customId)}
                      >
                        <strong className="playbook-sheet-card-title">{t(item.title)}</strong>
                        <span className="playbook-sheet-meta">
                          <span className="playbook-sheet-badge">{t(item.badge)}</span>
                          <span>· {item.situations.length} {t({ en: "situations", id: "situasi" })}</span>
                        </span>
                      </button>
                      <button
                        type="button"
                        className="custom-item-delete"
                        aria-label={t({ en: `Delete ${t(item.title)}`, id: `Hapus ${t(item.title)}` })}
                        title={t({ en: "Delete scenario", id: "Hapus skenario" })}
                        onClick={() => removeCustomPlaybook(item.customId)}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M3 6h18" />
                          <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
                          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                        </svg>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {categories.map((category) => (
            <div key={category.id} className="playbooks-category" role="group" aria-label={t(category.label)}>
              <h3 className="playbooks-category-title"><span aria-hidden="true">{category.icon}</span> {t(category.label)}</h3>
              <div className="playbook-sheet-cards">
                {category.items.map((item) => {
                  const active = item.id === playbook.id;
                  return (
                    <a
                      key={item.id}
                      href={buildAppHref(locale, "playbooks", getAppBase(), item.id)}
                      aria-current={active ? "page" : undefined}
                      className={`playbook-sheet-card${active ? " active" : ""}`}
                      onClick={(event) => {
                        if (!isPlainLeftClick(event)) return;
                        event.preventDefault();
                        selectPlaybook(item.id);
                      }}
                    >
                      <strong className="playbook-sheet-card-title">{t(item.title)}</strong>
                      <span className="playbook-sheet-meta">
                        <span className="playbook-sheet-badge">{t(item.badge)}</span>
                        <span>· {item.situations.length} {t({ en: "situations", id: "situasi" })}</span>
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </BottomSheet>
    {customModal}
  </>;
}
