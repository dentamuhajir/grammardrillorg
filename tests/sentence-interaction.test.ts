import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { act, create, type ReactTestInstance, type ReactTestRenderer } from "react-test-renderer";
import { LocaleProvider, useLocale } from "../src/i18n/LocaleContext";
import { SentencePractice } from "../src/ui/SentencePractice";
import { SentenceMaterial } from "../src/ui/SentenceMaterial";
import { loadSentenceSettings, saveSentenceSettings } from "../src/grammar/sentencePreferences";
import { loadPracticeMode, savePracticeMode } from "../src/grammar/practiceMode";
import { STARTER_SENTENCE_FILTER } from "../src/grammar/sentenceSettings";

function environment(desktop: boolean) {
  const names = ["window", "document", "localStorage", "HTMLElement", "requestAnimationFrame"] as const;
  const saved = names.map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const);
  const entries = new Map<string, string>();
  const events = new EventTarget();
  const globals = {
    window: { location: { pathname: "/id/sentences", search: "", hash: "" }, history: { pushState() {} },
      setTimeout, clearTimeout, matchMedia: (query: string) => ({ matches: query.includes("reduced-motion") || desktop, addEventListener() {}, removeEventListener() {} }),
      addEventListener: events.addEventListener.bind(events), removeEventListener: events.removeEventListener.bind(events) },
    document: { documentElement: { lang: "id" }, querySelector: () => null },
    localStorage: { getItem: (key: string) => entries.get(key) ?? null, setItem: (key: string, value: string) => entries.set(key, value) },
    HTMLElement: class {}, requestAnimationFrame: (callback: () => void) => { callback(); return 0; },
  };
  for (const name of names) Object.defineProperty(globalThis, name, { configurable: true, writable: true, value: globals[name] });
  return () => { for (const [name, descriptor] of saved) {
    if (descriptor) Object.defineProperty(globalThis, name, descriptor); else Reflect.deleteProperty(globalThis, name);
  } };
}
const text = (node: ReactTestInstance | string): string => typeof node === "string" ? node : node.children.map(text).join("");
const byClass = (r: ReactTestRenderer, token: string) => r.root.findAll(node => typeof node.type === "string" && String(node.props.className ?? "").split(" ").includes(token));
const badges = (r: ReactTestRenderer, token: string) => r.root.findByType("main").findAll(node => typeof node.type === "string" && String(node.props.className ?? "").split(" ").includes(token));
const button = (r: ReactTestRenderer, label: string) => r.root.findAllByType("button").find(node => text(node).includes(label))!;
const click = (node: ReactTestInstance) => { assert.ok(node); act(() => node.props.onClick()); };
const input = (r: ReactTestRenderer) => r.root.findByProps({ id: "sentence-answer" });
const type = (r: ReactTestRenderer, value: string) => act(() => input(r).props.onChange({ target: { value } }));
const submit = (r: ReactTestRenderer) => act(() => byClass(r, "sentence-composer")[0].props.onSubmit({ preventDefault() {} }));
const cues = (r: ReactTestRenderer) => byClass(r, "chip").map(text);
function LocaleSwitch() {
  const { toggleLocale } = useLocale();
  return createElement("button", { id: "test-locale", onClick: toggleLocale }, "Switch locale");
}
function mount(routeFocus?: "modals", textarea?: object) {
  let renderer!: ReactTestRenderer;
  act(() => { renderer = create(createElement(LocaleProvider, { initialLocale: "id", children: [
    createElement(LocaleSwitch, { key: "locale" }),
    createElement(SentencePractice, { key: "sentences", routeActive: true, routeFocus, onExplore() {} }),
  ] }), { createNodeMock: element => element.type === "textarea" ? textarea ?? null : null }); });
  return renderer;
}
function rememberContext() {
  savePracticeMode("context");
  saveSentenceSettings({ filter: STARTER_SENTENCE_FILTER, generalFilter: STARTER_SENTENCE_FILTER, practiceMode: "context" });
}

test("tapping a mobile cue inserts at the selection and leaves the caret ready for a suffix", () => {
  const restore = environment(false);
  let renderer: ReactTestRenderer | undefined;
  const field = {
    value: "", selectionStart: 0, selectionEnd: 0, style: {}, scrollHeight: 40,
    focus() {},
    setRangeText(value: string, start: number, end: number) {
      this.value = this.value.slice(0, start) + value + this.value.slice(end);
    },
    setSelectionRange(start: number, end: number) {
      this.selectionStart = start;
      this.selectionEnd = end;
    },
  };
  try {
    renderer = mount(undefined, field);
    const chip = byClass(renderer, "chip").find(node => node.type === "button")!;
    const word = text(chip);
    for (const [draft, start, end, expected] of [
      ["They", 4, 4, `They ${word}`],
      ["They ", 5, 5, `They ${word}`],
      ["They help.", 5, 5, `They ${word} help.`],
      ["They run.", 5, 8, `They ${word}.`],
    ] as const) {
      type(renderer, draft);
      field.value = draft;
      field.setSelectionRange(start, end);
      click(chip);
      assert.equal(input(renderer).props.value, expected);
      assert.equal(field.selectionStart, 5 + word.length);
      assert.equal(field.selectionEnd, field.selectionStart);
    }
  } finally { if (renderer) act(() => renderer!.unmount()); restore(); }
});
function assertHidden(r: ReactTestRenderer) {
  assert.equal(badges(r, "tag-tense").length, 0);
  assert.equal(badges(r, "tag-mode").length, 0);
  assert.equal(badges(r, "tag-form").length, 1);
  assert.equal(byClass(r, "implicit-context-box").length, 1);
}

test("context hides clue labels and remembers stable shuffled cues across typing, locale changes and reload", () => {
  const restore = environment(true); let renderer: ReactTestRenderer | undefined;
  try {
    rememberContext(); renderer = mount(); const r = renderer;
    assertHidden(r);
    assert.doesNotMatch(text(byClass(r, "sentence-sidebar-summary-text")[0]), /Present Simple|Verbal|Nominal|Passive/);
    const original = cues(r);
    click(button(r, "Atur pola & filter"));
    click(r.root.findByProps({ role: "switch" }));
    click(button(r, "Terapkan"));
    const shuffled = cues(r);
    assert.deepEqual([...shuffled].sort(), [...original].sort());
    if (original.length > 1) assert.notDeepEqual(shuffled, original);
    type(r, "My unfinished answer");
    assert.deepEqual(cues(r), shuffled);
    click(r.root.findByProps({ id: "test-locale" }));
    assert.deepEqual(cues(r), shuffled);
    assertHidden(r);
    assert.equal(input(r).props.value, "My unfinished answer");
    act(() => r.unmount()); renderer = mount();
    assertHidden(renderer);
    click(button(renderer, "Atur pola & filter"));
    assert.equal(renderer.root.findByProps({ role: "switch" }).props["aria-checked"], true);
    assert.equal(loadSentenceSettings().practiceMode, "context");
  } finally { if (renderer) act(() => renderer!.unmount()); restore(); }
});

test("general context preference survives specialized focus, reopening and returning; explicit Reset clears it", () => {
  const restore = environment(true); let renderer: ReactTestRenderer | undefined;
  try {
    rememberContext(); renderer = mount();
    act(() => renderer!.root.findAllByProps({ type: "radio", value: "all" })[0].props.onChange());
    act(() => renderer!.root.findByProps({ type: "radio", value: "modals" }).props.onChange());
    assert.equal(byClass(renderer, "implicit-context-box").length, 0);
    assert.equal(loadSentenceSettings().filter.focus, "modals");
    assert.equal(loadPracticeMode(), "context");
    act(() => renderer!.unmount()); renderer = mount("modals");
    act(() => renderer!.root.findByProps({ type: "radio", value: "general" }).props.onChange());
    assertHidden(renderer);
    assert.equal(loadSentenceSettings().practiceMode, "context");
    click(byClass(renderer, "sentence-settings-reset")[0]);
    assert.equal(loadPracticeMode(), "arrange");
    assert.equal(byClass(renderer, "tag-mode").length, 1);
    act(() => renderer!.unmount()); renderer = mount();
    assert.equal(byClass(renderer, "implicit-context-box").length, 0);
  } finally { if (renderer) act(() => renderer!.unmount()); restore(); }
});

test("context reveals labels only after revealing or a correct answer and hides them again on Next", () => {
  const restore = environment(true); let renderer: ReactTestRenderer | undefined;
  try {
    rememberContext(); renderer = mount(); const r = renderer;
    type(r, "wrong"); submit(r);
    assertHidden(r);
    click(button(r, "Lihat jawaban"));
    assert.equal(badges(r, "tag-tense").length, 1);
    assert.equal(badges(r, "tag-mode").length, 1);
    click(button(r, "Soal berikutnya"));
    assertHidden(r);
    click(byClass(r, "sentence-study-open")[0]);
    const answer = r.root.findByType(SentenceMaterial).props.question.answer;
    type(r, answer); submit(r);
    assert.equal(byClass(r, "feedback-ok").length, 1);
    assert.equal(badges(r, "tag-tense").length, 1);
    assert.equal(badges(r, "tag-mode").length, 1);
    click(button(r, "Soal berikutnya"));
    assertHidden(r);
  } finally { if (renderer) act(() => renderer!.unmount()); restore(); }
});

test("mobile mode changes persist only after Apply, while cancelling preserves the current mode", () => {
  const restore = environment(false); let renderer: ReactTestRenderer | undefined;
  try {
    renderer = mount(); const r = renderer;
    click(byClass(r, "filter-pill-bar")[0]);
    click(button(r, "Sembunyikan nama tense"));
    click(byClass(r, "sheet-close")[0]);
    assert.equal(loadPracticeMode(), "arrange");
    assert.equal(byClass(r, "implicit-context-box").length, 0);
    click(byClass(r, "filter-pill-bar")[0]);
    click(button(r, "Sembunyikan nama tense"));
    click(button(r, "Terapkan"));
    assertHidden(r);
    assert.equal(loadSentenceSettings().practiceMode, "context");
    act(() => r.unmount()); renderer = mount();
    assertHidden(renderer);
  } finally { if (renderer) act(() => renderer!.unmount()); restore(); }
});
