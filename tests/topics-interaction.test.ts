import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { act, create, type ReactTestInstance, type ReactTestRenderer } from "react-test-renderer";
import { LocaleProvider, useLocale } from "../src/i18n/LocaleContext";
import { BasicsPractice } from "../src/ui/BasicsPractice";
import { agreementSelections, generateAgreementQuestion } from "../src/grammar/basics/agreementGenerator";
import { BASICS_POOL } from "../src/grammar/basics/engine";
import { QUESTION_PATTERNS, questionPattern } from "../src/grammar/basics/questionPatterns";
import { ApplyPractice } from "../src/ui/ApplyPractice";

// These tests run real React components and handlers, not browser layout or native events.
function environment(desktop: boolean) {
  const names = ["window", "document", "localStorage", "HTMLElement", "requestAnimationFrame"] as const;
  const saved = names.map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const);
  const location = { pathname: "/id/topics/agreement", search: "", hash: "" };
  const events = new EventTarget();
  const values = new Map<string, string>();
  const globals = {
    window: {
      location,
      history: { pushState: (_: unknown, __: string, path: string) => { location.pathname = path; } },
      matchMedia: (query: string) => ({ matches: query.includes("reduced-motion") || desktop,
        addEventListener() {}, removeEventListener() {} }),
      addEventListener: events.addEventListener.bind(events), removeEventListener: events.removeEventListener.bind(events),
    },
    document: { documentElement: { lang: "id" }, querySelector: () => null },
    localStorage: { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value) },
    HTMLElement: class {}, requestAnimationFrame: (callback: () => void) => { callback(); return 0; },
  };
  for (const name of names) Object.defineProperty(globalThis, name, { configurable: true, writable: true, value: globals[name] });
  return () => {
    for (const [name, descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else Reflect.deleteProperty(globalThis, name);
    }
  };
}

function LocaleSwitch() {
  const { toggleLocale } = useLocale();
  return createElement("button", { id: "test-locale", onClick: toggleLocale }, "Switch locale");
}

function mount() {
  let renderer!: ReactTestRenderer;
  act(() => { renderer = create(createElement(LocaleProvider, { initialLocale: "id", children: [
    createElement(LocaleSwitch, { key: "locale" }),
    createElement(BasicsPractice, { key: "topics", routeTopic: "agreement" }),
  ] })); });
  return renderer;
}

const text = (node: ReactTestInstance | string): string => typeof node === "string" ? node : node.children.map(child => text(child)).join("");
const byClass = (renderer: ReactTestRenderer, token: string) => renderer.root.findAll(node =>
  typeof node.type === "string" && String(node.props.className ?? "").split(" ").includes(token));
const prompt = (renderer: ReactTestRenderer) => text(byClass(renderer, "basics-prompt")[0]);
const input = (renderer: ReactTestRenderer) => renderer.root.findByProps({ id: "basics-answer" });
const submit = (renderer: ReactTestRenderer) => act(() => byClass(renderer, "basics-answer-form")[0].props.onSubmit({ preventDefault() {} }));
const type = (renderer: ReactTestRenderer, value: string) => act(() => input(renderer).props.onChange({ target: { value } }));
const click = (node: ReactTestInstance) => act(() => node.props.onClick());
const answerFor = (value: string) => {
  const candidates = [...BASICS_POOL, ...agreementSelections({ form: "all" }).map(s => generateAgreementQuestion(s))];
  const q = candidates.find(q => q.prompt === value);
  assert.ok(q, value);
  return q.answer;
};

test("Question Formation selects each family, resets its session and keeps the chosen pattern across language changes", () => {
  const restore = environment(true);
  let renderer: ReactTestRenderer | undefined;
  try {
    renderer = mount(); const r = renderer;
    act(() => r.root.findByProps({ type: "radio", value: "questions" }).props.onChange());
    for (const { id } of QUESTION_PATTERNS) {
      const picker = () => byClass(r, "question-pattern-picker")[0].findByType("select");
      act(() => picker().props.onChange({ target: { value: id } }));
      assert.equal(input(r).props.value, "");
      const before = prompt(r);
      const q = BASICS_POOL.find(q => q.prompt === before)!;
      assert.equal(questionPattern(q), id);
      type(r, answerFor(before)); submit(r);
      const focus = r.root.findByType(ApplyPractice).props.focus;
      assert.ok(focus.guidance);
      assert.equal(focus.reference.includes("___"), false);
      click(r.root.findByProps({ id: "test-locale" }));
      assert.equal(picker().props.value, id);
      assert.equal(prompt(r), before);
      assert.equal(input(r).props.value, q.answer);
      assert.equal(r.root.findByType(ApplyPractice).props.focus.guidance, focus.guidance);
    }
  } finally {
    if (renderer) act(() => renderer!.unmount());
    restore();
  }
});

test("desktop Topics preserves active exercises and feedback across input, hints, locales, reveal, skip, and filters", () => {
  const restore = environment(true);
  let renderer: ReactTestRenderer | undefined;
  try {
    renderer = mount();
    const r = renderer;
    const first = prompt(r);
    submit(r);
    assert.equal(prompt(r), first);
    assert.match(text(byClass(r, "basics-feedback")[0]), /Ketik jawaban/);
    type(r, "wrong");
    click(byClass(r, "sentence-study-open")[0]);
    assert.equal(prompt(r), first);
    assert.equal(input(r).props.value, "wrong");
    submit(r);
    assert.equal(byClass(r, "feedback-bad").length, 1);
    assert.equal(byClass(r, "tag-hint-btn").length, 0);
    assert.equal(byClass(r, "topics-question-hint").length, 0); // hint block was removed in the practice redesign
    click(r.root.findByProps({ id: "test-locale" }));
    assert.equal(prompt(r), first);
    assert.equal(input(r).props.value, "wrong");
    assert.equal(byClass(r, "feedback-bad").length, 1);
    type(r, answerFor(first));
    submit(r);
    assert.equal(input(r).props.readOnly, true);
    click(r.root.findByProps({ id: "test-locale" }));
    assert.equal(prompt(r), first);
    submit(r); // Next: curated case.
    const second = prompt(r);
    assert.notEqual(second, first);
    assert.equal(input(r).props.value, "");
    assert.equal(byClass(r, "tag-hint-btn").length, 0);
    assert.equal(byClass(r, "feedback-ok").length, 0);
    assert.equal(byClass(r, "sentence-study-open").length, 1);
    type(r, "wrong"); submit(r);
    click(byClass(r, "inline-popup-link")[0]);
    assert.equal(byClass(r, "feedback-reveal").length, 1);
    click(r.root.findByProps({ id: "test-locale" }));
    assert.equal(prompt(r), second);
    submit(r);
    const third = prompt(r);
    click(byClass(r, "sentence-skip-action")[0]);
    assert.notEqual(prompt(r), third);
    act(() => r.root.findByProps({ type: "radio", value: "articles" }).props.onChange());
    assert.ok(BASICS_POOL.some(q => q.topic === "articles" && q.prompt === prompt(r)));
    act(() => r.root.findByProps({ type: "radio", value: "agreement" }).props.onChange());
    assert.ok(agreementSelections({ form: "all" }).some(s => generateAgreementQuestion(s).prompt === prompt(r)));
  } finally {
    if (renderer) act(() => renderer!.unmount());
    restore();
  }
});

test("live Topics completes all nine pattern/form pairs with stable answers across locale switches", () => {
  const restore = environment(true);
  let renderer: ReactTestRenderer | undefined;
  try {
    renderer = mount();
    const r = renderer;
    const variants = new Map(agreementSelections({ form: "all" }).map(s => {
      const q = generateAgreementQuestion(s);
      return [q.prompt, q];
    }));
    const seen = new Set<string>();
    for (let turn = 0; turn < 18; turn++) {
      const current = prompt(r);
      const dynamic = variants.get(current);
      if (turn % 2 === 0) {
        assert.ok(dynamic, current);
        seen.add(`${dynamic.generation.patternId}:${dynamic.generation.form}`);
      }
      type(r, answerFor(current)); submit(r);
      assert.equal(byClass(r, "feedback-ok").length, 1);
      click(r.root.findByProps({ id: "test-locale" }));
      assert.equal(prompt(r), current);
      submit(r);
    }
    assert.equal(seen.size, 9);
  } finally {
    if (renderer) act(() => renderer!.unmount());
    restore();
  }
});

test("mobile Topics keeps the question through sheets and locale changes and respects swipe skip blocking", () => {
  const restore = environment(false);
  let renderer: ReactTestRenderer | undefined;
  try {
    renderer = mount();
    const r = renderer;
    const first = prompt(r);
    click(byClass(r, "tag-clickable")[0]);
    assert.equal(byClass(r, "sheet-backdrop").length, 1);
    assert.equal(prompt(r), first);
    click(byClass(r, "sheet-close")[0]);
    type(r, "unfinished");
    function swipe() {
      const surface = byClass(r, "swipe-card-surface")[0];
      act(() => surface.props.onMouseDown({ button: 0, clientX: 200, clientY: 50, target: null }));
      act(() => surface.props.onMouseMove({ clientX: 50, clientY: 50 }));
      act(() => surface.props.onMouseUp({ clientX: 50, clientY: 50 }));
    }
    swipe();
    assert.equal(prompt(r), first);
    assert.equal(input(r).props.value, "unfinished");
    click(r.root.findByProps({ id: "test-locale" }));
    assert.equal(prompt(r), first);
    type(r, "wrong"); submit(r);
    assert.equal(byClass(r, "tag-hint-btn").length, 0);
    click(byClass(r, "tag-clickable")[0]);
    assert.equal(byClass(r, "sheet-backdrop").length, 1);
    assert.equal(prompt(r), first);
    click(byClass(r, "sheet-close")[0]);
    type(r, ""); swipe();
    assert.notEqual(prompt(r), first);
    assert.equal(input(r).props.value, "");
    const curated = prompt(r);
    type(r, answerFor(curated)); submit(r);
    assert.equal(byClass(r, "feedback-ok").length, 1);
    click(r.root.findByProps({ id: "test-locale" }));
    assert.equal(prompt(r), curated);
    assert.equal(input(r).props.readOnly, true);
    swipe(); // Finished answers may be swiped even while the input contains text.
    assert.notEqual(prompt(r), curated);
    assert.equal(input(r).props.value, "");
    assert.equal(byClass(r, "tag-hint-btn").length, 0);
    click(byClass(r, "filter-pill-bar")[0]);
    assert.equal(byClass(r, "sheet-backdrop").length, 1);
    act(() => r.root.findByProps({ type: "radio", value: "articles" }).props.onChange());
    assert.equal(byClass(r, "sheet-backdrop").length, 0);
    assert.ok(BASICS_POOL.some(q => q.topic === "articles" && q.prompt === prompt(r)));
  } finally {
    if (renderer) act(() => renderer!.unmount());
    restore();
  }
});
