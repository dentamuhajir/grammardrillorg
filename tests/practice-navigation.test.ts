import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { act, create, type ReactTestInstance, type ReactTestRenderer } from "react-test-renderer";
import App, { preloadAppModes } from "../src/App";
import { LocaleProvider, useLocale } from "../src/i18n/LocaleContext";
import { GrammarPracticePicker, type GrammarPracticeSelection } from "../src/ui/GrammarPracticePicker";
import { BASICS_LABELS } from "../src/grammar/labels";
import { quizCombinations } from "../src/grammar/generator";
import { selectGeneralTopic, STARTER_SENTENCE_FILTER } from "../src/grammar/sentenceSettings";
import { loadSentenceSettings } from "../src/grammar/sentencePreferences";
import { BASICS_POOL } from "../src/grammar/basics/engine";
import { resolveBasicsQuestion } from "../src/grammar/basics/questionsEn";
import { SentenceMaterial } from "../src/ui/SentenceMaterial";
import { ApplyPractice } from "../src/ui/ApplyPractice";
import { PracticeWorkspace, sentencePracticeKey } from "../src/ui/PracticeWorkspace";
import { parseAppRoute } from "../src/routing";
import { ArticleReader } from "../src/ui/ArticleReader";
import { sampleArticle } from "../src/grammar/articles/reader";

test.before(async () => { await preloadAppModes(); });

test("Analyze text opens the pasted source and analyzes its first sentence once, including after replacing a document", async t => {
  const memoryStorage = () => { const values = new Map<string, string>(); return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } }; };
  const names = ["window", "document", "sessionStorage", "localStorage"] as const;
  const saved = names.map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const);
  Object.defineProperty(globalThis, "window", { configurable: true, value: { setTimeout, clearTimeout,
    addEventListener() {}, removeEventListener() {}, location: { pathname: "/articles", search: "", hash: "" } } });
  Object.defineProperty(globalThis, "document", { configurable: true, value: { documentElement: { lang: "en" }, querySelector: () => null } });
  for (const name of ["sessionStorage", "localStorage"]) Object.defineProperty(globalThis, name, { configurable: true, value: memoryStorage() });
  const requests: { paragraph: string; start: number; end: number }[] = [];
  t.mock.method(globalThis, "fetch", async (_, options) => {
    requests.push(JSON.parse(options!.body as string));
    return Response.json({ highlights: requests.length === 1 ? [{ start: 3, end: 16, label: "Present Perfect", explanation: "A completed action linked to now.", tenseIds: ["presentPerfect"], topicIds: [] }] : [] });
  });
  let renderer: ReactTestRenderer | undefined;
  try {
    act(() => { renderer = create(createElement(LocaleProvider, { initialLocale: "en" }, createElement(ArticleReader))); });
    const button = () => renderer!.root.findAllByType("button").find(n => n.props.type === "submit")!;
    assert.equal(button().props.disabled, true);
    const change = (value: string) => act(() => renderer!.root.findByProps({ id: "reader-draft" }).props.onChange({ target: { value } }));
    const submit = () => act(async () => renderer!.root.findByType("form").props.onSubmit({ preventDefault() {} }));
    const first = "We have finished our work. We study every day.";
    change(first); await submit();
    assert.equal(requests.length, 1);
    assert.equal(requests[0].paragraph.slice(requests[0].start, requests[0].end), "We have finished our work.");
    assert.equal(renderer.root.findByProps({ id: "reader-draft" }).props.value, first);
    const sentenceButtons = () => renderer!.root.findAllByType("button").filter(n => String(n.props.className).includes("article-sentence-item"));
    assert.equal(sentenceButtons()[0].props["aria-current"], "true");
    await act(async () => sentenceButtons()[0].props.onClick());
    assert.equal(requests.length, 1, "saved analysis is reused");
    change("They are reading now."); await submit();
    assert.equal(requests.length, 2);
    assert.equal(requests[1].paragraph.slice(requests[1].start, requests[1].end), "They are reading now.", "replacing a text must not analyze the old document");
  } finally {
    if (renderer) act(() => renderer!.unmount());
    for (const [name, descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor); else Reflect.deleteProperty(globalThis, name);
    }
  }
});

test("Playbook situation navigation lives above the material and targets the selected card on both layouts", () => {
  for (const desktop of [true, false]) {
    const env = environment(desktop, "/id/playbooks/job-interview"); let r: ReactTestRenderer | undefined;
    const scrolled: { id: string; options: ScrollIntoViewOptions }[] = [];
    Object.defineProperty(document, "getElementById", { configurable: true, value: (id: string) => ({ scrollIntoView: (options: ScrollIntoViewOptions) => scrolled.push({ id, options }) }) });
    try {
      r = mountApp();
      assert.equal(byClass(r, "playbooks-jump-section").length, 1);
      if (desktop) assert.equal(byClass(r, "playbooks-sidebar")[0].findAll(node => node.props.className === "playbooks-jump-section").length, 0);
      const buttons = byClass(r, "playbooks-jump-item");
      assert.equal(buttons.length, byClass(r, "playbook-situation-card").length);
      click(buttons[1]);
      const target = byClass(r, "playbooks-jump-item")[1];
      assert.equal(target.props["aria-pressed"], true);
      assert.equal(scrolled[0].id, target.props["aria-controls"]);
      assert.equal(scrolled[0].options.block, "start");
      assert.ok(byClass(r, "playbook-situation-card")[1].props.className.includes("is-highlighted"));
      assert.equal(byClass(r, "playbook-cheat-row-card").length, buttons.length);
      assert.equal(byClass(r, "playbook-cheat-table").length, 0);
      assert.ok(byClass(r, "playbook-cheat-fields").every(node => node.findAllByType("dt").length === 2));
      if (!desktop) {
        assert.equal(byClass(r, "playbook-picker-sheet").length, 0);
        click(byClass(r, "playbook-filter-bar")[0]);
        assert.equal(byClass(r, "playbook-picker-sheet").length, 1);
      }
      const itemClass = desktop ? "playbooks-nav-item" : "playbook-sheet-card";
      const activeItem = byClass(r, itemClass).find(node => node.props.href?.includes("job-interview"))!;
      assert.equal(activeItem.props["aria-current"], "page");
      const next = byClass(r, itemClass).find(node => node.props.href?.includes("holiday-stories"))!;
      click(next);
      if (!desktop) assert.equal(byClass(r, "playbook-picker-sheet").length, 0);
      assert.ok(byClass(r, "playbooks-jump-item").every(node => !node.props["aria-pressed"]));
    } finally { if (r) act(() => r!.unmount()); env.restore(); }
  }
});

test("Playbooks shows only roleplay alongside the material and searches scenarios on both layouts", () => {
  for (const desktop of [true, false]) {
    const env = environment(desktop, "/id/playbooks/job-interview"); let r: ReactTestRenderer | undefined;
    try {
      r = mountApp();
      assert.equal(byClass(r, "playbook-quiz-card").length, 0);
      assert.equal(byClass(r, "playbooks-companion-views").length, 0);
      assert.equal(byClass(r, "playbook-roleplay-intro").length, 1);
      const initialRoleplay = text(byClass(r, "playbook-roleplay-intro")[0]);
      if (!desktop) {
        const tabs = byClass(r, "playbook-tabs")[0].findAllByType("button");
        assert.equal(tabs.length, 2);
        assert.equal(text(tabs[0]), "Panduan");
        assert.equal(text(tabs[1]), "Latihan AI");
        click(tabs[1]);
        assert.equal(byClass(r, "playbook-tabs")[0].findAllByType("button")[1].props["aria-selected"], true);
        click(byClass(r, "playbook-filter-bar")[0]);
      }
      const itemClass = desktop ? "playbooks-nav-item" : "playbook-sheet-card";
      const search = byClass(r, "playbooks-search")[0].findByType("input");
      act(() => search.props.onChange({ target: { value: "no-such-playbook-xxxxx" } }));
      assert.equal(byClass(r, itemClass).length, 0);
      assert.equal(text(byClass(r, "playbook-roleplay-intro")[0]), initialRoleplay);
      act(() => search.props.onChange({ target: { value: "" } }));
      const next = byClass(r, itemClass).find(node => node.props.href?.includes("holiday-stories"))!;
      click(next);
      if (!desktop) assert.equal(byClass(r, "playbook-picker-sheet").length, 0);
      assert.equal(env.location.pathname, "/id/playbooks/holiday-stories");
      assert.equal(byClass(r, "feedback-ok").length, 0);
      assert.equal(byClass(r, "playbook-quiz-card").length, 0);
      assert.notEqual(text(byClass(r, "playbook-roleplay-intro")[0]), initialRoleplay);
      if (!desktop) click(byClass(r, "playbook-filter-bar")[0]);
      click(byClass(r, "custom-scenario-trigger")[0]);
      if (!desktop) assert.equal(byClass(r, "playbook-picker-sheet").length, 0);
      assert.equal(byClass(r, "custom-scenario-body").length, 1);
      click(byClass(r, "sheet-close")[0]);
      assert.equal(byClass(r, "custom-scenario-body").length, 0);
    } finally { if (r) act(() => r!.unmount()); env.restore(); }
  }
});

// Real React handlers; environment stubs do not verify browser layout/native focus.
function environment(desktop: boolean, pathname = "/id") {
  const names = ["window", "document", "localStorage", "navigator", "HTMLElement", "requestAnimationFrame"] as const;
  const saved = names.map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const);
  const events = new EventTarget();
  const storage = new Map<string, string>();
  const initialUrl = new URL(pathname, "https://grammar.test");
  const location = { pathname: initialUrl.pathname, search: initialUrl.search, hash: initialUrl.hash, assign(path: string) { const url = new URL(path, "https://grammar.test"); this.pathname = url.pathname; this.search = url.search; this.hash = url.hash; } };
  const historyEntries = [pathname];
  let historyIndex = 0;
  const scrolls: number[] = [];
  function moveHistory(delta: number) {
    historyIndex = Math.max(0, Math.min(historyEntries.length - 1, historyIndex + delta));
    location.assign(historyEntries[historyIndex]);
    events.dispatchEvent(new Event("popstate"));
  }
  const globals = {
    window: { location, history: {
      pushState(_: unknown, __: string, path: string) { location.assign(path); historyEntries.splice(++historyIndex, Infinity, path); },
      replaceState(_: unknown, __: string, path: string) { location.assign(path); historyEntries[historyIndex] = path; },
    }, scrollY: 0, scrollTo(_x: number, y: number) { scrolls.push(y); globals.window.scrollY = y; }, setTimeout, clearTimeout,
    matchMedia: (query: string) => ({ matches: query.includes("min-width") ? desktop : query.includes("reduced-motion"), addEventListener() {}, removeEventListener() {} }),
    addEventListener: events.addEventListener.bind(events), removeEventListener: events.removeEventListener.bind(events), dispatchEvent: events.dispatchEvent.bind(events) },
    document: { documentElement: { lang: "id", dataset: {}, style: {} }, querySelector: () => null },
    localStorage: { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => storage.set(key, value) },
    navigator: { onLine: true }, HTMLElement: class {}, requestAnimationFrame: (callback: () => void) => { callback(); return 0; },
  };
  for (const name of names) Object.defineProperty(globalThis, name, { configurable: true, writable: true, value: globals[name] });
  return { location, scrolls, storage, back: () => moveHistory(-1), forward: () => moveHistory(1), restore() { for (const [name, descriptor] of saved) {
    if (descriptor) Object.defineProperty(globalThis, name, descriptor); else Reflect.deleteProperty(globalThis, name);
  } } };
}

const text = (node: ReactTestInstance | string): string => typeof node === "string" ? node : node.children.map(text).join("");
const byClass = (r: ReactTestRenderer, token: string) => r.root.findAll(node => typeof node.type === "string" && String(node.props.className ?? "").split(" ").includes(token));
const click = (node: ReactTestInstance) => act(() => node.props.onClick({ preventDefault() {}, button: 0 }));
const button = (r: ReactTestRenderer, label: string) => r.root.findAllByType("button").find(node => text(node).includes(label))!;
const choose = (r: ReactTestRenderer, value: string) => {
  if (!r.root.findAllByProps({ type: "radio", value }).length && value !== "general" && value !== "all" && value !== "combined") {
    act(() => r.root.findAllByProps({ type: "radio", value: "all" })[0].props.onChange());
  }
  act(() => r.root.findAllByProps({ type: "radio", value })[0].props.onChange());
};

test("mobile dock hides during scrolling in either direction, returns after idle, and leaves desktop navigation visible", async () => {
  for (const desktop of [false, true]) {
    const env = environment(desktop); let r: ReactTestRenderer | undefined;
    try {
      r = mountApp();
      const nav = () => byClass(r!, desktop ? "desktop-nav" : "bottom-nav")[0];
      assert.equal(nav().props["aria-hidden"], undefined);
      act(() => { window.scrollTo(0, 300); window.dispatchEvent(new Event("scroll")); });
      assert.equal(nav().props["aria-hidden"], desktop ? undefined : true);
      act(() => { window.scrollTo(0, 100); window.dispatchEvent(new Event("scroll")); });
      assert.equal(nav().props["aria-hidden"], desktop ? undefined : true);
      if (!desktop) {
        assert.ok(nav().findAllByType("a").every(node => node.props.tabIndex === -1));
        await act(async () => { await new Promise(resolve => setTimeout(resolve, 700)); });
        assert.equal(nav().props["aria-hidden"], undefined);
        act(() => window.dispatchEvent(new Event("scroll")));
        click(nav().findAllByType("a").find(node => text(node) === "Playbooks")!);
        assert.equal(nav().props["aria-hidden"], undefined, "navigation reveals the dock immediately");
      }
    } finally { if (r) act(() => r!.unmount()); env.restore(); }
  }
});

test("Practice has no hints or reference comparison before or after revealing the answer", () => {
  for (const desktop of [true, false]) for (const pathname of ["/id", "/id/sentences/articles/fill-in"]) {
    const env = environment(desktop, pathname); let r: ReactTestRenderer | undefined;
    try {
      r = mountApp();
      const basics = pathname.includes("fill-in");
      edit(r, basics ? "basics-answer" : "sentence-answer", "zzzz");
      submit(r, basics ? "basics" : "sentence");
      const error = byClass(r, "feedback-bad");
      assert.equal(error.length, 1);
      assert.ok(text(error[0]).includes("Belum tepat"));
      assert.ok(!text(error[0]).includes("Acuan"));
      assert.equal(byClass(r, "sentence-start-hint").length, 0);
      assert.equal(error[0].findAll(node => node.props.className === "hint").length, 0);
      assert.equal(error[0].findAll(node => node.props.className === "basics-explanation").length, 0);
      click(button(r, "Lihat jawaban"));
      assert.equal(byClass(r, "feedback-bad").length, 0);
      assert.equal(byClass(r, "feedback-ok").length, 0);
      const answer = byClass(r, "feedback-reveal");
      assert.equal(answer.length, 1);
      assert.ok(text(answer[0]).includes(basics ? "Jawaban" : "Saran jawaban"));
      assert.equal(byClass(r, "show-answer-action").length, 0);
      assert.equal(byClass(r, "feedback-comparison").length, 0);
      assert.equal(byClass(r, "sentence-start-hint").length, 0);
      assert.equal(byClass(r, "topics-question-hint").length, 0);
      assert.ok(!text(answer[0]).includes("Acuan"));
    } finally { if (r) act(() => r!.unmount()); env.restore(); }
  }
});

test("Practice omits the mobile toolbar Guide and keeps the desktop side-panel guide without changing the draft", () => {
  for (const desktop of [true, false]) for (const pathname of ["/id", "/id/sentences/articles/fill-in"]) {
    const env = environment(desktop, pathname); let r: ReactTestRenderer | undefined;
    try {
      r = mountApp();
      const id = pathname.includes("fill-in") ? "basics-answer" : "sentence-answer";
      edit(r, id, "Keep this draft");
      assert.equal(byClass(r, "practice-guide-trigger").length, 0);
      if (!desktop) {
        assert.equal(byClass(r, "sentence-workspace-toolbar")[0].findAllByType("button").some(node => /^(Guide|Materi)$/.test(text(node))), false);
        assert.equal(r.root.findByProps({ id }).props.value, "Keep this draft");
        continue;
      }
      const trigger = byClass(r, "sentence-study-open")[0];
      assert.equal(String(trigger.props["aria-expanded"]), "false");
      click(trigger);
      assert.equal(r.root.findByProps({ id }).props.value, "Keep this draft");
      assert.equal(parseAppRoute(env.location.pathname + env.location.search).options?.view, "guide");
      assert.ok(byClass(r, "sentence-study-body").length);
    } finally { if (r) act(() => r!.unmount()); env.restore(); }
  }
});

test("About dialog hides Changelog while direct /changelog URL visits remain accessible in both locales", () => {
  for (const desktop of [true, false]) {
    const env = environment(desktop); let r: ReactTestRenderer | undefined;
    try {
      r = mountApp();
      click(byClass(r, "about-info-button")[0]);
      assert.equal(byClass(r, "about-story-card").length, 1);
      assert.equal(byClass(r, "changelog-link").length, 0);
    } finally { if (r) act(() => r!.unmount()); env.restore(); }

    const directEnv = environment(desktop, "/id/changelog"); let dr: ReactTestRenderer | undefined;
    try {
      dr = mountApp();
      assert.equal(directEnv.location.pathname, "/id/changelog");
      assert.equal(byClass(dr, "changelog-page").length, 1);
      click(dr.root.findByProps({ id: "test-locale" }));
      assert.equal(directEnv.location.pathname, "/changelog");
      const back = byClass(dr, "changelog-page-nav")[0].findAllByType("a")[0];
      click(back);
      assert.equal(directEnv.location.pathname, "/");
      assert.ok(dr.root.findByProps({ id: "sentence-answer" }));
    } finally { if (dr) act(() => dr!.unmount()); directEnv.restore(); }
  }
});

test("legacy Learn links open the correct material on desktop and mobile and retain guide intent across locale switching", () => {
  for (const desktop of [true, false]) for (const path of ["/id/topics/articles?view=guide", "/id/sentences/time-prepositions?view=guide"]) {
    const env = environment(desktop, path); let r: ReactTestRenderer | undefined;
    try {
      r = mountApp();
      assert.match(env.location.pathname, /\/sentences\/.+\/(fill-in|build\/time-prepositions)$/);
      assert.equal(env.location.search, "?view=guide");
      if (desktop) assert.equal(byClass(r, "is-collapsed").length, 0);
      else assert.equal(byClass(r, "sheet-backdrop").length, 1);
      click(r.root.findByProps({ id: "test-locale" }));
      assert.ok(!env.location.pathname.startsWith("/id"));
      assert.equal(env.location.search, "?view=guide");
      click(r.root.findAllByType("button").find(node => node.props["aria-label"] === (desktop ? "Close study panel" : "Close"))!);
      assert.equal(env.location.search, "");
      assert.equal(desktop ? byClass(r, "is-collapsed").length : byClass(r, "sheet-backdrop").length, desktop ? 1 : 0);
    } finally { if (r) act(() => r!.unmount()); env.restore(); }
  }
});

test("Sentence filter history and question-pattern history restore their own drafts and reloadable configuration", () => {
  const env = environment(true); let r: ReactTestRenderer | undefined;
  try {
    r = mountApp();
    edit(r, "sentence-answer", "General draft");
    choose(r, "modals");
    edit(r, "sentence-answer", "Modal draft");
    assert.equal(parseAppRoute(env.location.pathname + env.location.search).options?.filter?.focus, "modals");
    act(() => env.back());
    act(() => env.back());
    assert.equal(r.root.findByProps({ id: "sentence-answer" }).props.value, "General draft");
    act(() => env.forward());
    act(() => env.forward());
    assert.equal(r.root.findByProps({ id: "sentence-answer" }).props.value, "Modal draft");
    choose(r, "questions");
    edit(r, "sentence-answer", "Question draft");
    choose(r, "articles");
    choose(r, "questions");
    assert.equal(r.root.findByProps({ id: "sentence-answer" }).props.value, "Question draft");
  } finally { if (r) act(() => r!.unmount()); env.restore(); }
});

test("Playbook Study and Practice links use distinct intent and return to the same source without remounting it", () => {
  const env = environment(true, "/id/playbooks/shared-living"); let r: ReactTestRenderer | undefined;
  try {
    r = mountApp();
    const source = byClass(r, "playbooks-workspace")[0];
    const search = byClass(r, "playbooks-search")[0].findByType("input");
    act(() => search.props.onChange({ target: { value: "modal" } }));
    const topicLink = byClass(r, "playbook-grammar-links").flatMap(node => node.findAllByType("a")).find(node => node.props.href.includes("?view=guide"))!;
    assert.ok(topicLink); click(topicLink);
    assert.equal(env.location.search, "?view=guide");
    assert.equal(byClass(r, "is-collapsed").length, 0);
    click(button(r, "Kembali ke Playbooks"));
    assert.equal(env.location.pathname, "/id/playbooks/shared-living");
    assert.equal(byClass(r, "playbooks-workspace")[0], source);
    assert.equal(byClass(r, "playbooks-search")[0].findByType("input").props.value, "modal");
    const practiceLink = byClass(r, "playbook-grammar-links").flatMap(node => node.findAllByType("a")).find(node => node.props.href.includes("/build") && !node.props.href.includes("?view=guide"))!;
    assert.ok(practiceLink); click(practiceLink);
    assert.equal(env.location.search, "");
    assert.ok(r.root.findByProps({ id: "sentence-answer" }));
    click(button(r, "Kembali ke Playbooks"));
    assert.equal(byClass(r, "playbooks-workspace")[0], source);
  } finally { if (r) act(() => r!.unmount()); env.restore(); }
});

test("Article lesson navigation retains the selected reading, phrase and draft with no AI request", async () => {
  const env = environment(true, "/id/articles"); let r: ReactTestRenderer | undefined;
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => { calls++; throw new Error("Example must stay offline"); };
  try {
    r = mountApp();
    edit(r, "reader-draft", sampleArticle);
    await act(async () => r!.root.findByType("form").props.onSubmit({ preventDefault() {} }));
    const items = byClass(r, "article-sentence-item");
    await act(async () => { await items[1].props.onClick(); });
    const links = byClass(r, "reader-material-links").flatMap(node => node.findAllByType("a"));
    const topic = links.find(node => node.props.href.includes("?view=guide"));
    assert.ok(topic); const source = byClass(r, "article-workspace")[0];
    const selected = items[1].props["aria-current"];
    click(topic);
    assert.equal(env.location.search, "?view=guide");
    click(button(r, "Kembali ke Reading Lab"));
    assert.equal(env.location.pathname, "/id/articles");
    assert.equal(byClass(r, "article-workspace")[0], source);
    assert.equal(byClass(r, "article-sentence-item")[1].props["aria-current"], selected);
    assert.equal(calls, 0);
  } finally { if (r) act(() => r!.unmount()); globalThis.fetch = originalFetch; env.restore(); }
});

test("Mobile Reading Lab uses bottom sheets for sentence list and phrase guide and renders tag practice inline", async () => {
  const env = environment(false, "/id/articles"); let r: ReactTestRenderer | undefined;
  try {
    r = mountApp();
    edit(r, "reader-draft", sampleArticle);
    await act(async () => r!.root.findByType("form").props.onSubmit({ preventDefault() {} }));
    const workspace = () => String(byClass(r!, "article-workspace")[0].props.className);
    assert.match(workspace(), /has-reading/);
    assert.doesNotMatch(workspace(), /is-library-open|is-analysis-open/);
    click(byClass(r, "reader-mobile-bar")[0]);
    assert.match(workspace(), /is-library-open/);
    await act(async () => { await byClass(r!, "article-sentence-item")[1].props.onClick(); });
    assert.doesNotMatch(workspace(), /is-library-open/);
    assert.match(text(byClass(r, "reader-mobile-bar")[0]), /Kalimat 2 dari/);
    click(byClass(r, "reader-highlight")[1]);
    assert.match(workspace(), /is-analysis-open/);
    click(button(r, "← Sebelumnya"));
    assert.match(text(byClass(r, "reader-mobile-bar")[0]), /Kalimat 1 dari/);
    click(button(r, "Latihan tag"));
    assert.match(workspace(), /is-view-practice/);
    assert.doesNotMatch(workspace(), /is-analysis-open/);
    assert.equal(byClass(r, "reader-tag-practice").length, 1);
  } finally { if (r) act(() => r!.unmount()); env.restore(); }
});

function LocaleSwitch() {
  const { toggleLocale } = useLocale();
  return createElement("button", { id: "test-locale", onClick: toggleLocale }, "Switch locale");
}
function mountApp() {
  let renderer!: ReactTestRenderer;
  act(() => { renderer = create(createElement(LocaleProvider, { initialLocale: "id", children: [
    createElement(LocaleSwitch, { key: "locale" }), createElement(App, { key: "app" }),
  ] })); });
  return renderer;
}

test("shared picker covers 28 canonical topics, eight categories and separate tense/mixed entries in ID and EN", () => {
  const env = environment(true); let r: ReactTestRenderer | undefined;
  try {
    for (const locale of ["id", "en"] as const) {
      act(() => { r = create(createElement(LocaleProvider, { initialLocale: locale }, createElement(GrammarPracticePicker, {
        selection: { entry: "topic", topicId: "prepositions", exercise: "arrange" }, onTensePractice() {}, onCombined() {}, onCloze() {}, onArrange() {},
      }))); });
      const radios = r!.root.findAllByType("input");
      assert.deepEqual(radios.map(node => node.props.value).sort(), ["general", "all", "combined", ...Object.keys(BASICS_LABELS)].sort());
      assert.equal(byClass(r!, "topics-filter-group").length, 8);
      assert.equal(radios.filter(node => node.props.checked).length, 1);
      assert.equal(radios.find(node => node.props.checked)!.props.value, "prepositions");
      assert.doesNotMatch(text(r!.root), /Fokus susun:|Sentence focus:/);
      act(() => r!.unmount());
    }
  } finally { env.restore(); }
});

test("picker hides Fill-in by default, keeps exercise type when explicitly enabled, and searches legacy focus aliases", () => {
  const env = environment(true); let r!: ReactTestRenderer;
  const calls: string[] = [];
  const props = { selection: { entry: "topic", topicId: "gerunds", exercise: "arrange" } as GrammarPracticeSelection,
    onCombined() { calls.push("combined"); }, onTensePractice() { calls.push("tense"); }, onCloze(topic: string) { calls.push(`cloze:${topic}`); }, onArrange(focus: string) { calls.push(`arrange:${focus}`); } };
  try {
    act(() => { r = create(createElement(LocaleProvider, { initialLocale: "id" }, createElement(GrammarPracticePicker, props))); });
    assert.equal(byClass(r, "grammar-exercise-picker").length, 0);
    choose(r, "modals"); choose(r, "articles");
    assert.deepEqual(calls, ["arrange:modals", "arrange:articles"]);
    act(() => r.update(createElement(LocaleProvider, { initialLocale: "id" }, createElement(GrammarPracticePicker, { ...props, showFillIn: true }))));
    click(button(r, "Isian"));
    assert.deepEqual(calls, ["arrange:modals", "arrange:articles", "cloze:gerunds"]);
    act(() => r.update(createElement(LocaleProvider, { initialLocale: "id" }, createElement(GrammarPracticePicker, { ...props, query: "timePrepositions" }))));
    assert.deepEqual(r.root.findAllByType("input").map(node => node.props.value), ["prepositions"]);
    assert.equal(byClass(r, "topics-filter-group")[0].props.open, true);
  } finally { act(() => r.unmount()); env.restore(); }
});

test("desktop App connects canonical topic choices to Build Sentences while keeping hidden features out of navigation", () => {
  const env = environment(true); let r: ReactTestRenderer | undefined;
  try {
    r = mountApp();
    const nav = byClass(r, "desktop-nav")[0];
    assert.deepEqual(nav.findAllByType("a").map(text), ["Practice", "Tenses", "Playbooks", "Reading Lab"]);
    assert.equal(byClass(r, "background-music").length, 0);
    assert.equal(byClass(r, "sentence-session-progress").length, 0);
    assert.ok(text(nav).includes("Reading Lab"));
    assert.doesNotMatch(text(nav), /Topics|Chat|Stories/);
    choose(r, "all");
    choose(r, "modals");
    assert.equal(env.location.pathname, "/id/sentences/modals/build");
    assert.equal(byClass(r, "grammar-exercise-picker").length, 0);
    const answer = r.root.findByProps({ id: "sentence-answer" });
    act(() => answer.props.onChange({ target: { value: "My draft" } }));
    click(r.root.findByProps({ id: "test-locale" }));
    assert.equal(r.root.findByProps({ id: "sentence-answer" }).props.value, "My draft");
    assert.equal(loadSentenceSettings().filter.focus, "modals");
    choose(r, "articles");
    assert.equal(env.location.pathname, "/sentences/articles/build/articles");
    choose(r, "all");
    assert.equal(env.location.pathname, "/sentences/mixed/build");
    assert.equal(byClass(r, "grammar-exercise-picker").length, 0);
    choose(r, "combined");
    assert.equal(env.location.pathname, "/sentences/combined-patterns/build");
    assert.ok(r.root.findAllByType("summary").some(node => text(node) === "Show patterns"));
    edit(r, "sentence-answer", "wrong");
    submit(r, "sentence");
    assert.ok(text(byClass(r, "feedback-bad")[0].findByType("p")));
    click(button(r, "Show answer"));
    assert.ok(byClass(r, "feedback-reveal").length);
    click(button(r, "Next exercise"));
    assert.equal(r.root.findByProps({ id: "sentence-answer" }).props.value, "");
    assert.ok(r.root.findAllByType("summary").some(node => text(node) === "Show patterns"));
    assert.equal(byClass(r, "topics-filter-group").length, 0);
    assert.equal(byClass(r, "combined-settings").length, 1);
    choose(r, "all");
    choose(r, "passiveVoice");
    assert.equal(env.location.pathname, "/sentences/passive-voice/build");
    assert.ok(r.root.findByProps({ id: "sentence-answer" }));
    assert.match(text(byClass(r, "tag-clickable")[0]), /Passive Voice/);
  } finally { if (r) act(() => r!.unmount()); env.restore(); }
});

const edit = (r: ReactTestRenderer, id: string, value: string) => act(() => r.root.findByProps({ id }).props.onChange({ target: { value } }));
const submit = (r: ReactTestRenderer, kind: "sentence" | "basics") => act(() => byClass(r, kind === "sentence" ? "sentence-composer" : "basics-answer-form")[0].props.onSubmit({ preventDefault() {} }));

test("combined settings apply the selected pair and modal on desktop and mobile", () => {
  for (const desktop of [true, false]) {
    const env = environment(desktop, "/id/sentences/combined-patterns/build");
    let r: ReactTestRenderer | undefined;
    try {
      r = mountApp();
      assert.equal(byClass(r, "topics-filter-group").length, 0);
      if (!desktop) click(byClass(r, "filter-pill-bar")[0]);
      const fields = () => byClass(r!, "combined-settings")[0].findAllByType("select");
      const select = (i: number, value: string) => act(() => fields()[i].props.onChange({ target: { value } }));
      select(0, "gerunds");
      select(1, "gerunds");
      assert.deepEqual(fields()[2].findAllByType("option").map(o => o.props.value), ["", "presentSimple", "pastSimple"]);
      select(2, "pastSimple");
      select(1, "modals");
      assert.equal(fields()[2].props.value, "");
      select(2, "should");
      assert.match(text(byClass(r, "combined-settings")[0]), /396/);
      if (!desktop) click(button(r, "Terapkan"));
      assert.match(env.location.search, /primary=gerunds&partner=modals&modifier=should/);
      assert.deepEqual(loadSentenceSettings().filter.combined, { primary: "gerunds", partner: "modals", modifier: "should" });
      assert.ok(byClass(r, "cue-strip")[0].findAllByType("button").map(text).includes("should"));
    } finally { if (r) act(() => r!.unmount()); env.restore(); }
  }
});

test("learners can select phrasal verbs and pronouns and complete both steps", () => {
  const env = environment(true, "/id/sentences/combined-patterns/build");
  const originalRandom = Math.random;
  let r: ReactTestRenderer | undefined;
  try {
    Math.random = () => 0;
    r = mountApp();
    const fields = () => byClass(r!, "combined-settings")[0].findAllByType("select");
    act(() => fields()[0].props.onChange({ target: { value: "phrasalVerbs" } }));
    act(() => fields()[1].props.onChange({ target: { value: "pronouns" } }));
    edit(r, "sentence-answer", "I turn the light off.");
    submit(r, "sentence");
    assert.equal(byClass(r, "feedback-ok").length, 1);
    click(button(r, "Soal berikutnya"));
    assert.match(text(r.root), /Ganti the light/);
    edit(r, "sentence-answer", "I turn off it.");
    submit(r, "sentence");
    assert.equal(byClass(r, "feedback-bad").length, 1);
    edit(r, "sentence-answer", "I turn it off.");
    submit(r, "sentence");
    assert.equal(byClass(r, "feedback-ok").length, 1);
  } finally {
    Math.random = originalRandom;
    if (r) act(() => r!.unmount());
    env.restore();
  }
});

test("combined practice starts with ordered word cues even when another exercise used shuffle", () => {
  const env = environment(true, "/id/sentences/combined-patterns/build");
  const originalRandom = Math.random;
  let r: ReactTestRenderer | undefined;
  try {
    localStorage.setItem("grammar-drill.shuffle-sentence-cues.v1", "true");
    Math.random = () => 0;
    r = mountApp();
    const chips = byClass(r, "cue-strip")[0].findAllByType("button").map(text);
    assert.deepEqual(chips, ["I", "need", "practice", "speak", "English"]);
    edit(r, "sentence-answer", "I need to practice speaking English.");
    submit(r, "sentence");
    assert.equal(byClass(r, "feedback-ok").length, 1);
  } finally {
    Math.random = originalRandom;
    if (r) act(() => r!.unmount());
    env.restore();
  }
});

test("one Sentence workspace restores both drafts, hints and completed questions across direct fill-in and build switches", () => {
  const env = environment(true, "/id/sentences/modals/fill-in"); let r: ReactTestRenderer | undefined;
  try {
    r = mountApp();
    const prompt = text(byClass(r, "basics-prompt")[0]);
    const q = BASICS_POOL.find(q => q.prompt === prompt)!;
    assert.ok(q);
    edit(r, "basics-answer", "wrong"); submit(r, "basics");
    assert.equal(byClass(r, "tag-hint-btn").length, 0);
    click(byClass(r, "tag-clickable")[0]);
    click(button(r, "Susun kalimat"));
    const cues = byClass(r, "cue-strip").map(text);
    edit(r, "sentence-answer", "My unfinished sentence");
    act(() => env.back());
    assert.equal(text(byClass(r, "basics-prompt")[0]), prompt);
    assert.equal(r.root.findByProps({ id: "basics-answer" }).props.value, "wrong");
    assert.equal(byClass(r, "feedback-bad").length, 1);
    assert.equal(byClass(r, "is-collapsed").length, 0);
    click(r.root.findByProps({ id: "test-locale" }));
    edit(r, "basics-answer", resolveBasicsQuestion(q, "en").answer); submit(r, "basics");
    assert.equal(byClass(r, "sentence-session-progress").length, 0);
    click(button(r, "Build sentences"));
    assert.equal(r.root.findByProps({ id: "sentence-answer" }).props.value, "My unfinished sentence");
    assert.deepEqual(byClass(r, "cue-strip").map(text), cues);
    edit(r, "sentence-answer", "");
    click(byClass(r, "sentence-skip-action")[0]);
    edit(r, "sentence-answer", "wrong"); submit(r, "sentence");
    click(button(r, "Show answer"));
    act(() => env.back());
    assert.equal(byClass(r, "feedback-ok").length, 1);
    assert.equal(r.root.findByProps({ id: "basics-answer" }).props.readOnly, true);
    submit(r, "basics");
    assert.equal(r.root.findByProps({ id: "basics-answer" }).props.value, "");
    assert.notEqual(text(byClass(r, "basics-prompt")[0]), prompt);
  } finally { if (r) act(() => r!.unmount()); env.restore(); }
});

test("Sentence answers, main-clause questions and custom focus settings survive topic switches", () => {
  const env = environment(true); let r: ReactTestRenderer | undefined;
  try {
    r = mountApp();
    click(byClass(r, "sentence-study-open")[0]);
    const q = r.root.findByType(SentenceMaterial).props.question;
    edit(r, "sentence-answer", q.answer); submit(r, "sentence");
    choose(r, "modals");
    click(byClass(r, "sentence-sidebar-customize-btn")[0]);
    click(button(r, "Saran")); click(button(r, "Terapkan"));
    assert.equal(loadSentenceSettings().filter.modalFunction, "advice");
    edit(r, "sentence-answer", "An advice draft");
    const cues = byClass(r, "cue-strip").map(text);
    choose(r, "gerunds"); choose(r, "modals");
    assert.equal(loadSentenceSettings().filter.modalFunction, "advice");
    assert.equal(r.root.findByProps({ id: "sentence-answer" }).props.value, "An advice draft");
    assert.deepEqual(byClass(r, "cue-strip").map(text), cues);
    choose(r, "general");
    assert.equal(r.root.findByProps({ id: "sentence-answer" }).props.value, q.answer);
    assert.equal(byClass(r, "feedback-ok").length, 1);
  } finally { if (r) act(() => r!.unmount()); env.restore(); }
});

test("cloze patterns, drafts and the last exercise resume after visiting Playbooks", () => {
  const env = environment(true, "/id/sentences/questions/fill-in"); let r: ReactTestRenderer | undefined;
  try {
    r = mountApp();
    assert.equal(byClass(r, "question-pattern-picker").length, 0);
    const prompt = text(byClass(r, "basics-prompt")[0]);
    edit(r, "basics-answer", "My draft");
    choose(r, "articles"); choose(r, "questions");
    assert.equal(r.root.findByProps({ id: "basics-answer" }).props.value, "My draft");
    assert.equal(text(byClass(r, "basics-prompt")[0]), prompt);
    const navLink = (label: string) => byClass(r!, "desktop-nav")[0].findAllByType("a").find(node => text(node) === label)!;
    click(navLink("Playbooks")); click(navLink("Practice"));
    assert.equal(r.root.findByProps({ id: "basics-answer" }).props.value, "My draft");
  } finally { if (r) act(() => r!.unmount()); env.restore(); }
});

test("Context and Translate retain separate drafts and applying unchanged settings does not reroll", () => {
  const env = environment(true); let r: ReactTestRenderer | undefined;
  try {
    r = mountApp();
    click(byClass(r, "sentence-sidebar-customize-btn")[0]);
    click(button(r, "Sembunyikan nama tense")); click(button(r, "Terapkan"));
    edit(r, "sentence-answer", "My context draft");
    const cues = byClass(r, "cue-strip").map(text);
    click(byClass(r, "sentence-sidebar-customize-btn")[0]); click(button(r, "Terapkan"));
    assert.equal(r.root.findByProps({ id: "sentence-answer" }).props.value, "My context draft");
    assert.deepEqual(byClass(r, "cue-strip").map(text), cues);
    choose(r, "modals"); choose(r, "general");
    assert.equal(loadSentenceSettings().practiceMode, "context");
    assert.equal(r.root.findByProps({ id: "sentence-answer" }).props.value, "My context draft");
    click(byClass(r, "sentence-sidebar-customize-btn")[0]); click(button(r, "Terjemahkan")); click(button(r, "Terapkan"));
    edit(r, "sentence-answer", "My translation draft");
    choose(r, "modals"); choose(r, "general");
    assert.equal(loadSentenceSettings().practiceMode, "translate");
    assert.equal(r.root.findByProps({ id: "sentence-answer" }).props.value, "My translation draft");
    click(byClass(r, "sentence-sidebar-customize-btn")[0]); click(button(r, "Sembunyikan nama tense")); click(button(r, "Terapkan"));
    assert.equal(r.root.findByProps({ id: "sentence-answer" }).props.value, "My context draft");
    assert.deepEqual(byClass(r, "cue-strip").map(text), cues);
  } finally { if (r) act(() => r!.unmount()); env.restore(); }
});

test("inline AI draft resumes on the same completed question without another opening request", async () => {
  const env = environment(true, "/id/sentences/modals/fill-in"); let r: ReactTestRenderer | undefined;
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => { calls++; return new Response(JSON.stringify({ question: "What can you do well?", hint: "Use can." }), { status: 200 }); };
  try {
    r = mountApp();
    const prompt = text(byClass(r, "basics-prompt")[0]);
    const q = BASICS_POOL.find(q => q.prompt === prompt)!;
    edit(r, "basics-answer", q.answer); submit(r, "basics");
    await act(async () => { button(r!, "Coba pakai sendiri").props.onClick(); });
    const reply = () => r!.root.findByType(ApplyPractice).findByType("textarea");
    act(() => reply().props.onChange({ target: { value: "I can swim." } }));
    click(r.root.findByType(ApplyPractice).findAllByType("button").find(node => node.props["aria-label"] === "Tutup")!);
    click(button(r, "Susun kalimat")); act(() => env.back());
    await act(async () => { button(r!, "Coba pakai sendiri").props.onClick(); });
    assert.equal(calls, 1);
    assert.equal(reply().props.value, "I can swim.");
  } finally { if (r) act(() => r!.unmount()); globalThis.fetch = originalFetch; env.restore(); }
});

test("workspace counts each canonical occurrence once and keys filters by meaning rather than array order", () => {
  const workspace = new PracticeWorkspace();
  const first = { ...BASICS_POOL[0] }, second = { ...first };
  workspace.record({ type: "correct", question: first });
  workspace.record({ type: "correct", question: second });
  workspace.record({ type: "revealed", question: first });
  workspace.record({ type: "incorrect", question: first });
  assert.equal(workspace.read<{ completed: number }>("progress")!.completed, 2);
  assert.equal(workspace.read<{ streak: number }>("progress")!.streak, 2);
  assert.equal(workspace.questionKey(first), workspace.questionKey(first));
  assert.notEqual(workspace.questionKey(first), workspace.questionKey(second));
  const filter = { ...STARTER_SENTENCE_FILTER, forms: ["positive", "negative"] as const };
  assert.equal(sentencePracticeKey({ ...filter, forms: [...filter.forms] }, "arrange"), sentencePracticeKey({ ...filter, forms: ["negative", "positive"] }, "arrange"));
  assert.notEqual(sentencePracticeKey(STARTER_SENTENCE_FILTER, "arrange"), sentencePracticeKey(STARTER_SENTENCE_FILTER, "context"));
});

test("mobile App uses the same picker, applies a focused draft and exposes all 4 primary modes directly in bottom nav", () => {
  const env = environment(false); let r: ReactTestRenderer | undefined;
  try {
    r = mountApp(); click(byClass(r, "filter-pill-bar")[0]);
    choose(r, "gerunds");
    assert.equal(env.location.pathname, "/id");
    click(button(r, "Terapkan"));
    assert.equal(env.location.pathname, "/id/sentences/gerunds/build");
    click(byClass(r, "filter-pill-bar")[0]);
    assert.equal(byClass(r, "grammar-exercise-picker").length, 0);
    click(byClass(r, "sheet-close")[0]);
    assert.equal(byClass(r, "sheet-backdrop").length, 0);
    const nav = byClass(r, "bottom-nav")[0];
    assert.equal(nav.findAllByType("button").length, 0);
    const links = nav.findAllByType("a");
    assert.deepEqual(links.map(text), ["Practice", "Tenses", "Playbooks", "Reading"]);
    assert.equal(links[3].props["aria-label"], "Reading Lab");
    assert.equal(byClass(r, "background-music").length, 0);
    assert.equal(byClass(r, "sentence-session-progress").length, 0);
    const installBtn = byClass(r, "pwa-install-btn")[0];
    assert.equal(text(installBtn), "Install Aplikasi");
    assert.equal(installBtn.findAllByType("svg").length, 1);
    click(installBtn);
    assert.match(text(byClass(r, "pwa-guide")[0]), /fitur AI memerlukan koneksi internet/);
    click(byClass(r, "sheet-close")[0]);
    assert.doesNotMatch(text(nav), /Topics|Chat|Stories|Story Challenge/);
    click(links[2]);
    assert.equal(env.location.pathname, "/id/playbooks");
    click(byClass(r, "bottom-nav")[0].findAllByType("a")[3]);
    assert.equal(env.location.pathname, "/id/articles");
  } finally { if (r) act(() => r!.unmount()); env.restore(); }
});

test("Playbooks hides the Chat CTA and a direct Tenses visit returns to visible Sentence practice", () => {
  for (const path of ["/id/playbooks/job-interview", "/id/tenses"]) {
    const env = environment(path.includes("playbooks"), path); let r: ReactTestRenderer | undefined;
    try {
      r = mountApp();
      assert.ok(!r.root.findAllByType("a").some(node => /\/(chat|stories)(?:$|\/)/.test(node.props.href ?? "")));
      if (path.includes("playbooks")) assert.ok(!r.root.findAllByType("button").some(node => text(node).includes("Latih Simulasi di Chat")));
      else {
        assert.equal(r.root.findAllByType("button").some(node => String(node.props.className ?? "").includes("explorer-back")), false);
        assert.deepEqual(byClass(r, "explorer-mobile-tab").map(text), ["Kalimat", "Panduan", "12 Tense"]);
        click(byClass(r, "explorer-filter-bar")[0]);
        assert.equal(byClass(r, "explorer-controls-sheet").length, 1);
        click(button(r, "Selesai"));
        assert.equal(byClass(r, "explorer-controls-sheet").length, 0);
        click(byClass(r, "bottom-nav")[0].findAllByType("a")[0]);
        assert.equal(env.location.pathname, "/id");
        assert.ok(r.root.findByProps({ id: "sentence-answer" }));
      }
    } finally { if (r) act(() => r!.unmount()); env.restore(); }
  }
});

test("related question/passive shortcuts produce supported general filters and recover from rare-only tenses", () => {
  for (const topic of ["questions", "passiveVoice"] as const) {
    const filter = selectGeneralTopic({ ...STARTER_SENTENCE_FILTER, tenses: ["presentPerfectContinuous"] }, topic);
    assert.equal(filter.focus, undefined);
    assert.ok(quizCombinations(filter).length);
    assert.ok(topic !== "questions" || filter.forms.every(form => form === "yesNoQuestion" || form === "whQuestion"));
    assert.ok(topic !== "passiveVoice" || filter.modes.every(mode => mode === "passive"));
  }
});
