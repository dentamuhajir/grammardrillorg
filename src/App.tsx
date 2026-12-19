import { createElement, lazy, Suspense, useEffect, useRef, useState, type ComponentProps, type ComponentType, type MouseEvent } from "react";
import { PRACTICE_LABELS } from "./grammar/labels";
import { arrangeOnlyFocus } from "./grammar/topicCatalog";
import type { Question } from "./grammar/types";
import { InstallPrompt } from "./ui/InstallPrompt";
import { ThemePicker } from "./ui/ThemePicker";
import { LanguageToggle } from "./ui/LanguageToggle";
import { AboutDialog } from "./ui/AboutDialog";
import { useDesktopLayout } from "./ui/useDesktopLayout";
import { useMobileDock } from "./ui/useMobileDock";
import { useLocale } from "./i18n/LocaleContext";
import { PracticeWorkspaceProvider } from "./ui/PracticeWorkspace";
import { runViewTransition } from "./ui/viewTransition";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function lazyMode<T extends ComponentType<any>>(loader: () => Promise<{ default: T }>) {
  let Resolved: T | null = null;
  const Lazy = lazy(() => loader().then(mod => { Resolved = mod.default; return mod; }));
  function ModeComponent(props: ComponentProps<T>) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return createElement((Resolved ?? Lazy) as ComponentType<any>, props);
  }
  ModeComponent.preload = () => loader().then(mod => { Resolved = mod.default; });
  return ModeComponent;
}

const ArticlePractice = lazyMode(() => import("./ui/ArticlePractice").then(m => ({ default: m.ArticlePractice })));
const QAPractice = lazyMode(() => import("./ui/QAPractice").then(m => ({ default: m.QAPractice })));
const BasicsPractice = lazyMode(() => import("./ui/BasicsPractice").then(m => ({ default: m.BasicsPractice })));
const SentencePractice = lazyMode(() => import("./ui/SentencePractice").then(m => ({ default: m.SentencePractice })));
const StoryChallengePractice = lazyMode(() => import("./ui/StoryChallengePractice").then(m => ({ default: m.StoryChallengePractice })));
const PlaybookPractice = lazyMode(() => import("./ui/PlaybookPractice").then(m => ({ default: m.PlaybookPractice })));
const TensesExplorer = lazyMode(() => import("./ui/TensesExplorer").then(m => ({ default: m.TensesExplorer })));
const AboutPage = lazyMode(() => import("./ui/AboutPage").then(m => ({ default: m.AboutPage })));
const ChangelogPage = lazyMode(() => import("./ui/ChangelogPage").then(m => ({ default: m.ChangelogPage })));
const PrivacyPage = lazyMode(() => import("./ui/PrivacyPage").then(m => ({ default: m.PrivacyPage })));

export function preloadAppModes() {
  return Promise.all([
    ArticlePractice.preload(),
    QAPractice.preload(),
    BasicsPractice.preload(),
    SentencePractice.preload(),
    StoryChallengePractice.preload(),
    PlaybookPractice.preload(),
    TensesExplorer.preload(),
    AboutPage.preload(),
    ChangelogPage.preload(),
    PrivacyPage.preload(),
  ]);
}
import {
  applyRouteMeta,
  buildAppHref,
  getAppBase,
  isBasicsTopicId,
  isPlaybookId,
  isSentenceFocusId,
  isTenseId,
  navigateAppRoute,
  readCurrentRoute,
  type PracticeMode,
  type RouteDetail,
  type PracticeRouteOptions,
} from "./routing";

type ExtraPracticeMode = "playbooks" | "articles" | "explorer";
const EN_READY_MODES: ReadonlySet<PracticeMode> = new Set(["explorer", "sentences", "basics", "playbooks", "articles", "about", "changelog", "privacy"]);

function isExtraPracticeMode(mode: PracticeMode): mode is ExtraPracticeMode {
  return mode === "playbooks" || mode === "articles" || mode === "explorer";
}

function isPlainLeftClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

const NAV_LABELS = PRACTICE_LABELS;
const NAV_MODES: readonly PracticeMode[] = ["sentences", "explorer", "playbooks", "articles"];

function getNavLabel(mode: PracticeMode, desktop: boolean): string {
  if (!desktop && mode === "articles") return "Reading";
  return NAV_LABELS[mode];
}

export default function App() {
  return <PracticeWorkspaceProvider><AppContent /></PracticeWorkspaceProvider>;
}

function AppContent() {
  const desktop = useDesktopLayout();
  const { locale, setLocale, t } = useLocale();
  const appBase = getAppBase();
  const [practice, setPractice] = useState<PracticeMode>(() => readCurrentRoute(appBase).mode);
  const [routeDetail, setRouteDetail] = useState<RouteDetail | undefined>(() => readCurrentRoute(appBase).detail);
  const [routeOptions, setRouteOptions] = useState<PracticeRouteOptions | undefined>(() => readCurrentRoute(appBase).options);
  const mobileDock = useMobileDock(desktop, `${locale}:${practice}:${routeDetail ?? ""}`);
  const [learningOrigin, setLearningOrigin] = useState<{ mode: "articles" | "playbooks"; detail?: RouteDetail; scrollY: number } | null>(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [explorer, setExplorer] = useState<{source?: Question; from: PracticeMode; fromDetail?: RouteDetail; options?: PracticeRouteOptions; scrollY: number} | null>(null);
  const lastPractice = useRef<{ mode: "sentences" | "basics"; detail?: RouteDetail; options?: PracticeRouteOptions }>({ mode: "sentences" });
  useEffect(() => {
    if (practice === "sentences" || practice === "basics") lastPractice.current = { mode: practice, detail: routeDetail, options: routeOptions };
  }, [practice, routeDetail, routeOptions]);

  function goPractice(requestedMode: "basics" | "sentences", requestedDetail?: RouteDetail, options?: PracticeRouteOptions, replace = false) {
    // Arrange-only topics have no fill-in page; open their Build Sentence focus instead.
    const arrangeFocus = requestedMode === "basics" && isBasicsTopicId(requestedDetail) ? arrangeOnlyFocus(requestedDetail) : undefined;
    const mode = arrangeFocus ? "sentences" : requestedMode;
    const detail = arrangeFocus ?? requestedDetail;
    const switchingMode = practice !== mode;
    const apply = () => {
      setPractice(mode); setRouteDetail(detail); setRouteOptions(options); setExplorer(null);
      navigateAppRoute(locale, mode, { detail, practice: options, replace, base: appBase });
    };
    if (switchingMode) runViewTransition(apply, "fade");
    else apply();
  }

  function changeGuide(open: boolean) {
    const options = { ...routeOptions, view: open ? "guide" as const : undefined };
    setRouteOptions(options);
    navigateAppRoute(locale, practice, { detail: routeDetail, practice: options, replace: true, base: appBase });
  }

  function openLearningMaterial(mode: "basics" | "sentences" | "explorer", detail: RouteDetail, options?: PracticeRouteOptions) {
    runViewTransition(() => {
      if (practice === "articles" || practice === "playbooks") {
        setLearningOrigin({ mode: practice, detail: routeDetail, scrollY: window.scrollY });
      }
      setExplorer(mode === "explorer" ? { from: practice, fromDetail: routeDetail, options: routeOptions, scrollY: window.scrollY } : null);
      setPractice(mode); setRouteDetail(detail); setRouteOptions(options);
      navigateAppRoute(locale, mode, { detail, practice: options, base: appBase });
      window.scrollTo(0, 0);
    }, "forward");
  }

  function returnToLearningSource() {
    if (!learningOrigin) return;
    const { mode, detail, scrollY } = learningOrigin;
    runViewTransition(() => {
      setPractice(mode); setRouteDetail(detail); setRouteOptions(undefined); setExplorer(null);
      navigateAppRoute(locale, mode, { detail, base: appBase });
    }, "back");
    requestAnimationFrame(() => window.scrollTo(0, scrollY));
  }

  useEffect(() => {
    const initial = readCurrentRoute(appBase);
    if (initial.needsNormalize) {
      navigateAppRoute(initial.locale, initial.mode, { detail: initial.detail, practice: initial.options, replace: true, base: appBase });
    }
  }, [appBase]);

  useEffect(() => {
    const onPopState = () => {
      const next = readCurrentRoute(appBase);
      runViewTransition(() => {
        setPractice(next.mode);
        setRouteDetail(next.detail);
        setRouteOptions(next.options);
        if (next.needsNormalize) navigateAppRoute(next.locale, next.mode, { detail: next.detail, practice: next.options, replace: true, base: appBase });
        if (next.mode !== "explorer") {
          setExplorer(null);
        }
      }, "fade");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [appBase]);

  useEffect(() => {
    applyRouteMeta(locale, practice, routeDetail);
  }, [locale, practice, routeDetail]);

  function openExplorer(source?: Question, transitionKind: "fade" | "forward" = "forward") {
    const nextDetail = source?.tense;
    runViewTransition(() => {
      setExplorer({
        source,
        from: practice === "explorer" || practice === "qa" || practice === "story" ? "sentences" : practice,
        fromDetail: practice === "explorer" ? undefined : routeDetail,
        options: routeOptions,
        scrollY: window.scrollY,
      });
      setPractice("explorer");
      setRouteOptions(undefined);
      setRouteDetail(nextDetail);
      navigateAppRoute(locale, "explorer", { detail: nextDetail, base: appBase });
      window.scrollTo(0, 0);
    }, transitionKind);
  }

  function exitExplorer() {
    const previous = explorer;
    const targetMode = previous?.from ?? "sentences";
    const targetDetail = previous?.fromDetail;
    runViewTransition(() => {
      setPractice(targetMode);
      setRouteDetail(targetDetail);
      setRouteOptions(previous?.options);
      setExplorer(null);
      navigateAppRoute(locale, targetMode, { detail: targetDetail, practice: previous?.options, base: appBase });
    }, "back");
    requestAnimationFrame(() => window.scrollTo(0, previous?.scrollY ?? 0));
  }

  function selectExtraMode(mode: ExtraPracticeMode) {
    if (mode === "explorer") {
      setLearningOrigin(null);
      setRouteOptions(undefined);
      openExplorer(undefined, "fade");
    } else {
      runViewTransition(() => {
        setLearningOrigin(null);
        setRouteOptions(undefined);
        setPractice(mode);
        setRouteDetail(undefined);
        setExplorer(null);
        navigateAppRoute(locale, mode, { base: appBase });
      }, "fade");
    }
  }

  function selectMode(mode: PracticeMode) {
    if (mode === "sentences") {
      if (practice === "sentences" || practice === "basics") return;
      const previous = lastPractice.current;
      runViewTransition(() => {
        setExplorer(null);
        setPractice(previous.mode);
        setRouteDetail(previous.detail);
        setRouteOptions(previous.options);
        navigateAppRoute(locale, previous.mode, { detail: previous.detail, practice: previous.options, base: appBase });
      }, "fade");
      return;
    }
    if (practice === mode && !routeDetail) return;
    if (mode === "basics" || mode === "about" || mode === "changelog" || mode === "privacy") {
      runViewTransition(() => {
        setExplorer(null);
        setPractice(mode);
        setRouteDetail(undefined);
        setRouteOptions(undefined);
        navigateAppRoute(locale, mode, { base: appBase });
      }, "fade");
    } else if (isExtraPracticeMode(mode)) {
      selectExtraMode(mode);
    }
  }

  function openPlaybookFromChat(id: string) {
    if (!isPlaybookId(id)) return;
    runViewTransition(() => {
      setPractice("playbooks");
      setRouteDetail(id);
      setExplorer(null);
      navigateAppRoute(locale, "playbooks", { detail: id, base: appBase });
      window.scrollTo(0, 0);
    }, "forward");
  }

  const navigation = <nav ref={mobileDock.ref} className={desktop ? "desktop-nav" : `bottom-nav${mobileDock.hidden ? " is-scroll-hidden" : ""}`} aria-hidden={mobileDock.hidden || undefined} aria-label={t({ en: "Main navigation", id: "Navigasi utama" })}>
    <div className={desktop ? "desktop-nav-inner" : "bottom-nav-inner"}>
      {NAV_MODES.map((mode) => (
        <a
          key={mode}
          href={buildAppHref(locale, mode, appBase)}
          className={desktop ? "desktop-nav-item" : "bottom-nav-item"}
          tabIndex={mobileDock.hidden ? -1 : undefined}
          title={PRACTICE_LABELS[mode]}
          aria-label={!desktop && mode === "articles" ? PRACTICE_LABELS[mode] : undefined}
          aria-current={practice === mode || mode === "sentences" && practice === "basics" ? "page" : undefined}
          onClick={(event) => {
            if (!isPlainLeftClick(event)) return;
            event.preventDefault();
            selectMode(mode);
          }}
        >
          <span>{getNavLabel(mode, desktop)}</span>
        </a>
      ))}
    </div>
  </nav>;

  return (
    <div className={`page${practice === "sentences" || practice === "basics" ? " practice-redesign" : ""}${practice === "sentences" ? " page-sentences" : practice === "basics" ? " page-topics" : practice === "playbooks" ? " page-playbooks" : practice === "explorer" ? " page-explorer" : practice === "qa" ? " page-chat" : practice === "story" ? " page-stories" : practice === "articles" ? " page-articles" : practice === "about" ? " page-about" : practice === "privacy" ? " page-about page-privacy" : practice === "changelog" ? " page-changelog" : ""}`}>
      <header className="header">
        <a
          className="brand"
          href={buildAppHref(locale, "sentences", appBase)}
          onClick={(event) => {
            if (!isPlainLeftClick(event)) return;
            event.preventDefault();
            runViewTransition(() => {
              setExplorer(null);
              setPractice("sentences");
              setRouteDetail(undefined);
              setRouteOptions(undefined); setLearningOrigin(null);
              navigateAppRoute(locale, "sentences", { base: appBase });
            }, "fade");
          }}
        >
          Grammar{" "}
          <span className="brand-accent">
            Drill
          </span>
        </a>
        {desktop && navigation}
        <div className="header-controls">
          <LanguageToggle />
          <ThemePicker />
          <span className="about-info-control"><a className="about-info-button" href={buildAppHref(locale, "about", appBase)} aria-label={t({ en: "About Grammar Drill", id: "Tentang Grammar Drill" })} title={t({ en: "About Grammar Drill", id: "Tentang Grammar Drill" })} aria-haspopup="dialog" onClick={event => { if (!isPlainLeftClick(event)) return; event.preventDefault(); setAboutOpen(true); }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v6" /><circle cx="12" cy="7" r=".5" fill="currentColor" /></svg></a></span>
        </div>
      </header>

      {locale === "en" && practice !== "story" && !EN_READY_MODES.has(practice) && (
        <div className="locale-banner" role="status">
          <span>
            English explanations for <strong>{PRACTICE_LABELS[practice]}</strong> are coming soon — currently shown in Indonesian.
          </span>
          <button
            type="button"
            className="locale-banner-action"
            onClick={() => setLocale("id")}
          >
            Switch to ID
          </button>
        </div>
      )}

      {learningOrigin && (practice === "basics" || practice === "sentences") && <div className="learning-source-return">
        <button type="button" className="btn btn-ghost" onClick={returnToLearningSource}>← {t({ en: "Back to", id: "Kembali ke" })} {NAV_LABELS[learningOrigin.mode]}</button>
      </div>}
      <Suspense fallback={<div className="route-loading" role="status" aria-live="polite" />}>
      {practice === "basics" && (
        <BasicsPractice
          routePattern={routeOptions?.pattern}
          routeGuide={routeOptions?.view === "guide"}
          onGuideChange={changeGuide}
          onPatternRoute={(pattern, replace) => goPractice("basics", routeDetail, { ...routeOptions, pattern }, replace)}
          routeTopic={isBasicsTopicId(routeDetail) ? routeDetail : "all"}
          onTopicChange={(topic) => {
            const nextDetail = topic === "all" ? undefined : topic;
            goPractice("basics", nextDetail);
          }}
          onOpenSentences={(focus) => {
            goPractice("sentences", focus);
            window.scrollTo(0, 0);
          }}
        />
      )}
      {(practice === "sentences" || explorer?.from === "sentences") && (
        <div style={{display: practice === "sentences" ? "contents" : "none"}}>
          <SentencePractice
            routeOptions={routeOptions}
            onGuideChange={changeGuide}
            onBeforeSettingsChange={options => navigateAppRoute(locale, "sentences", { detail: routeDetail, practice: { ...routeOptions, ...options }, replace: true, base: appBase })}
            onExplore={openExplorer}
            onOpenTopic={(topic) => {
              const detail = topic === "all" ? undefined : topic;
              goPractice("basics", detail);
              window.scrollTo(0, 0);
            }}
            routeActive={practice === "sentences"}
            routeFocus={practice === "sentences" && isSentenceFocusId(routeDetail) ? routeDetail : undefined}
            onFocusChange={(focus, options) => goPractice("sentences", focus, options)}
          />
        </div>
      )}
      {practice === "explorer" ? (
        <TensesExplorer
          key={explorer?.source?.answer ?? "free"}
          source={explorer?.source}
          routeTense={isTenseId(routeDetail) ? routeDetail : undefined}
          onTenseChange={(tense) => {
            setRouteDetail(tense);
            navigateAppRoute(locale, "explorer", { detail: tense, base: appBase });
          }}
          onBack={exitExplorer}
        />
      ) : practice === "sentences" || practice === "basics" ? null : practice === "about" ? <AboutPage /> : practice === "privacy" ? <PrivacyPage /> : practice === "changelog" ? <ChangelogPage onBack={() => selectMode("sentences")} /> : practice === "playbooks" || practice === "articles" ? null : practice === "story" ? (
        <><h1 className="visually-hidden">{t({ en: "Story Challenge — English writing practice", id: "Story Challenge — Latihan menulis cerita bahasa Inggris" })}</h1><StoryChallengePractice /></>
      ) : (
        <><h1 className="visually-hidden">{t({ en: "Chat & Q&A — Everyday English practice", id: "Chat & Q&A — Latihan percakapan bahasa Inggris" })}</h1><QAPractice onOpenPlaybook={openPlaybookFromChat} /></>
      )}

      {(practice === "playbooks" || learningOrigin?.mode === "playbooks") && <div style={{ display: practice === "playbooks" ? "contents" : "none" }}>
        <PlaybookPractice initialPlaybookId={isPlaybookId(practice === "playbooks" ? routeDetail : learningOrigin?.detail) ? (practice === "playbooks" ? routeDetail : learningOrigin?.detail) : undefined}
          onSelectPlaybook={id => { setRouteDetail(id); navigateAppRoute(locale, "playbooks", { detail: id, base: appBase }); }}
          onNavigateRoute={openLearningMaterial} />
      </div>}
      {(practice === "articles" || learningOrigin?.mode === "articles") && <div style={{ display: practice === "articles" ? "contents" : "none" }}>
        <ArticlePractice onNavigateMaterial={openLearningMaterial} />
      </div>}
      </Suspense>

      <InstallPrompt showInstall={!desktop} />
      <AboutDialog open={aboutOpen} onClose={() => setAboutOpen(false)} />
      {!desktop && navigation}
    </div>
  );
}
