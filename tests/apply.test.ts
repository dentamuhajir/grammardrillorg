import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { act, create, type ReactTestInstance, type ReactTestRenderer } from "react-test-renderer";
import { ApplyPractice } from "../src/ui/ApplyPractice";
import { PlaybookRoleplay } from "../src/ui/PlaybookRoleplay";
import { SpokenSentence } from "../src/ui/SpokenSentence";
import { CustomScenarioDialog } from "../src/ui/CustomScenarioDialog";
import { loadCustomPlaybooks, toPlaybook } from "../src/grammar/customPlaybooks";
import { PLAYBOOKS } from "../src/grammar/playbooks";
import { BasicsSession } from "../src/ui/BasicsPractice";
import { sentenceApplyFocus, topicApplyFocus } from "../src/grammar/applyPractice";
import { generateQuestion } from "../src/grammar/generator";
import { buildModalQuestion } from "../src/grammar/modalSentences";
import { BASICS_POOL } from "../src/grammar/basics/engine";
import { agreementSelections, generateAgreementQuestion } from "../src/grammar/basics/agreementGenerator";

const focus = { label: "Present Perfect Continuous", guidance: "have/has been + V-ing", reference: "She has been studying for two hours." };
const opening = { question: "What have you been learning recently?", hint: "Ceritakan kegiatan dan durasinya." };
const success = { outcome: "met", targetStatus: "met", feedback: "Kegiatan dan durasimu sudah jelas.", evidence: "have been learning", hint: "", correction: "" };

function environment() {
  const names = ["window", "document", "localStorage", "HTMLElement", "requestAnimationFrame"] as const;
  const saved = names.map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const);
  const events = new EventTarget();
  const storage = new Map<string, string>();
  const globals = {
    window: { setTimeout, clearTimeout, matchMedia: () => ({ matches: true, addEventListener() {}, removeEventListener() {} }),
      addEventListener: events.addEventListener.bind(events), removeEventListener: events.removeEventListener.bind(events),
      dispatchEvent: events.dispatchEvent.bind(events) },
    document: { body: { style: { overflow: "" } }, querySelector: () => null },
    localStorage: { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => { storage.set(key, value); } }, HTMLElement: class {},
    requestAnimationFrame: (callback: () => void) => { callback(); return 0; },
  };
  for (const name of names) Object.defineProperty(globalThis, name, { configurable: true, writable: true, value: globals[name] });
  return () => { for (const [name, descriptor] of saved) {
    if (descriptor) Object.defineProperty(globalThis, name, descriptor); else Reflect.deleteProperty(globalThis, name);
  } };
}
const text = (node: ReactTestInstance | string): string => typeof node === "string" ? node : node.children.map(text).join("");
const byClass = (r: ReactTestRenderer, token: string) => r.root.findAll(node => typeof node.type === "string" && String(node.props.className ?? "").split(" ").includes(token));
const button = (r: ReactTestRenderer, label: string) => r.root.findAllByType("button").find(node => text(node).includes(label))!;
const click = async (node: ReactTestInstance) => { assert.ok(node); await act(async () => { node.props.onClick(); }); };
const type = (r: ReactTestRenderer, value: string) => act(() => r.root.findByType("textarea").props.onChange({ target: { value } }));
const submit = async (r: ReactTestRenderer) => { await act(async () => { r.root.findByType("textarea").parent!.props.onSubmit({ preventDefault() {} }); }); };
function mount() {
  let renderer!: ReactTestRenderer;
  act(() => { renderer = create(createElement(ApplyPractice, { focus })); });
  return renderer;
}

test("Sentence and Topics carry the actual pattern and modal meaning into AI practice", () => {
  const q = generateQuestion({ tense: "presentPerfectContinuous", mode: "verbal", form: "positive" });
  assert.match(sentenceApplyFocus(q).label, /Present Perfect Continuous/);
  assert.equal(sentenceApplyFocus(q).reference, q.answer);
  const modal = buildModalQuestion("positive", "shouldHave");
  const modalFocus = sentenceApplyFocus(modal);
  assert.match(modalFocus.reference, /should have/);
  assert.match(modalFocus.guidance, /should|saran|advice/i);
  assert.doesNotMatch(modalFocus.label, /Present Simple/);
  const source = BASICS_POOL.find(q => q.topic === "relatives")!;
  assert.match(topicApplyFocus(source).label, /Relative Clauses/);
  assert.ok(topicApplyFocus(source).guidance);
  assert.ok(!topicApplyFocus(source).reference.includes("___"));
});

test("opening is AI-generated, review locks after one click, and new sessions respect the 60s cooldown", async t => {
  const restore = environment();
  let renderer: ReactTestRenderer | undefined;
  let nextRenderer: ReactTestRenderer | undefined;
  const requests: Record<string, any>[] = [];
  const replies = [opening,
    { ...success, outcome: "revise", targetStatus: "needsWork", evidence: "", feedback: "Periksa bentuk sesudah been.", hint: "Gunakan V-ing.", correction: "I have been learning English for three months." },
  ];
  t.mock.method(globalThis, "fetch", async (_, options) => {
    requests.push(JSON.parse(options!.body as string));
    return Response.json(replies.shift());
  });
  try {
    renderer = mount(); const r = renderer;
    await click(button(r, "Coba pakai sendiri"));
    assert.equal(requests[0].action, "start");
    assert.deepEqual(requests[0].focus, focus);
    assert.match(text(byClass(r, "apply-question")[0]), /What have you been learning/);
    assert.equal(button(r, "Periksa jawaban").props.disabled, true);
    type(r, "I have been learn English since three months."); await submit(r);
    assert.match(text(byClass(r, "feedback")[0]), /Perlu diperbaiki/);
    assert.equal(byClass(r, "apply-correction").length, 1);
    assert.equal(requests[1].history.length, 0);
    assert.equal(r.root.findByType("textarea").props.readOnly, true);
    assert.equal(button(r, "Sudah diperiksa").props.disabled, true);
    await submit(r); // One check per question: repeat submits must not trigger another AI call.
    assert.equal(requests.length, 2);
    await click(button(r, "Kembali ke latihan"));
    assert.equal(r.root.findAllByProps({ role: "dialog" }).length, 0);
    await click(button(r, "Coba pakai sendiri"));
    assert.equal(requests.length, 2); // Reopening resumes, rather than charges another AI call.
    act(() => { nextRenderer = create(createElement(ApplyPractice, { focus, sessionKey: "next-question" })); });
    const launchNext = button(nextRenderer!, "Coba pakai sendiri");
    assert.equal(launchNext.props.disabled, true);
    assert.match(text(launchNext), /\d+d/);
    await click(launchNext);
    assert.equal(requests.length, 2);
  } finally {
    if (nextRenderer) act(() => nextRenderer!.unmount());
    if (renderer) act(() => renderer!.unmount());
    restore();
  }
});

test("AI errors preserve the draft and close ignores late responses without losing the current question", async t => {
  const restore = environment();
  let renderer: ReactTestRenderer | undefined;
  let resolveLate!: (response: Response) => void;
  let calls = 0;
  let lateSignal: AbortSignal | undefined;
  t.mock.method(globalThis, "fetch", async (_, options) => {
    calls++;
    if (calls === 1) return Response.json(opening);
    if (calls === 2) return Response.json({ error: "unavailable" }, { status: 503 });
    lateSignal = options?.signal as AbortSignal;
    return new Promise<Response>(resolve => { resolveLate = resolve; });
  });
  try {
    renderer = mount(); const r = renderer;
    await click(button(r, "Coba pakai sendiri"));
    type(r, "My own answer."); await submit(r);
    assert.equal(r.root.findByType("textarea").props.value, "My own answer.");
    assert.match(text(r.root.findByProps({ role: "alert" })), /tidak tersedia/);
    await submit(r);
    await click(r.root.findByProps({ className: "sheet-close" }));
    assert.equal(lateSignal?.aborted, true);
    await act(async () => { resolveLate(Response.json(success)); });
    await click(button(r, "Coba pakai sendiri"));
    assert.equal(r.root.findByType("textarea").props.value, "My own answer.");
    assert.equal(byClass(r, "feedback").length, 0);
    assert.equal(calls, 3);
  } finally { if (renderer) act(() => renderer!.unmount()); restore(); }
});

test("missing configuration can be retried from the sheet", async t => {
  const restore = environment(); let renderer: ReactTestRenderer | undefined; let calls = 0;
  t.mock.method(globalThis, "fetch", async () => ++calls === 1
    ? Response.json({ error: "unconfigured" }, { status: 503 }) : Response.json(opening));
  try {
    renderer = mount(); const r = renderer;
    await click(button(r, "Coba pakai sendiri"));
    assert.match(text(r.root.findByProps({ role: "alert" })), /belum diaktifkan/);
    await click(button(r, "Coba lagi"));
    assert.equal(byClass(r, "apply-question").length, 1);
  } finally { if (renderer) act(() => renderer!.unmount()); restore(); }
});

test("closing the popup before answering or while loading still enforces the 60s cooldown on another question", async t => {
  const restore = environment();
  let first: ReactTestRenderer | undefined;
  let second: ReactTestRenderer | undefined;
  let calls = 0;
  t.mock.method(globalThis, "fetch", async () => {
    calls++;
    return new Promise<Response>(() => {});
  });
  try {
    act(() => { first = create(createElement(ApplyPractice, { focus, sessionKey: "modals-q1" })); });
    await click(button(first!, "Coba pakai sendiri"));
    await click(first!.root.findByProps({ className: "sheet-close" }));
    act(() => { second = create(createElement(ApplyPractice, { focus, sessionKey: "tenses-q1" })); });
    const launchSecond = button(second!, "Coba pakai sendiri");
    assert.equal(launchSecond.props.disabled, true);
    assert.match(text(launchSecond), /\d+d/);
    await click(launchSecond);
    assert.equal(calls, 1);
  } finally {
    if (second) act(() => second!.unmount());
    if (first) act(() => first!.unmount());
    restore();
  }
});

test("PlaybookRoleplay runs 3 turns with AI opening without mid-chat cooldown and shares the 60s cooldown with ApplyPractice", async t => {
  const restore = environment();
  let rp: ReactTestRenderer | undefined;
  let apply: ReactTestRenderer | undefined;
  const requests: Record<string, any>[] = [];
  const replies = [
    { question: "Hi! What project are you currently focusing on at work?", pattern: "Present Continuous (am/is/are + V-ing)" },
    { feedback: "Good start!", correction: "", nextQuestion: "What did you build?", nextPattern: "Past Simple" },
    { feedback: "Nice detail.", correction: "I built a tool.", nextQuestion: "How did your team react?", nextPattern: "Past Simple" },
    { feedback: "Great wrap-up!", correction: "", nextQuestion: "", nextPattern: "" },
  ];
  t.mock.method(globalThis, "fetch", async (_, options) => {
    requests.push(JSON.parse(options!.body as string));
    return Response.json(replies.shift());
  });
  try {
    act(() => { rp = create(createElement(PlaybookRoleplay, { playbook: PLAYBOOKS[0] })); });
    await click(button(rp!, "Mulai percakapan"));
    assert.equal(requests.length, 1);
    assert.equal(requests[0].action, "start");
    assert.equal(rp!.root.findAllByType(SpokenSentence).length, 1, "opening question supports speech playback");
    assert.equal(rp!.root.findAllByType(SpokenSentence)[0].props.text, "Hi! What project are you currently focusing on at work?");
    act(() => { apply = create(createElement(ApplyPractice, { focus, sessionKey: "shared-cd" })); });
    assert.equal(button(apply!, "Coba pakai sendiri").props.disabled, true);
    for (let i = 0; i < 3; i++) {
      type(rp!, `My reply ${i + 1}.`);
      await submit(rp!);
    }
    assert.equal(requests.length, 4);
    assert.equal(requests[3].history.length, 2);
    assert.deepEqual(rp!.root.findAllByType(SpokenSentence).map(node => node.props.text), requests.slice(1).map(request => request.question), "each completed AI question keeps its own playback text");
    assert.match(text(byClass(rp!, "playbook-roleplay-done")[0]), /Roleplay selesai/);
    assert.equal(button(rp!, "Percakapan baru").props.disabled, true);
  } finally {
    if (apply) act(() => apply!.unmount());
    if (rp) act(() => rp!.unmount());
    restore();
  }
});

test("PlaybookRoleplay falls back gracefully to a local opening when AI opening fails", async t => {
  const restore = environment();
  let rp: ReactTestRenderer | undefined;
  t.mock.method(globalThis, "fetch", async () => new Response(JSON.stringify({ error: "unavailable" }), { status: 503 }));
  try {
    act(() => { rp = create(createElement(PlaybookRoleplay, { playbook: PLAYBOOKS[0] })); });
    await click(button(rp!, "Mulai percakapan"));
    const spoken = rp!.root.findAllByType(SpokenSentence);
    assert.equal(spoken.length, 1);
    assert.ok(spoken[0].props.text.length > 0);
  } finally {
    if (rp) act(() => rp!.unmount());
    restore();
  }
});

test("CustomScenarioDialog generates, persists locally, triggers shared cooldown, and feeds PlaybookRoleplay", async t => {
  const restore = environment();
  let dialog: ReactTestRenderer | undefined;
  let rp: ReactTestRenderer | undefined;
  let createdId = "";
  const generated = {
    title: "Minta Maaf ke Atasan",
    subtitle: "Akui kesalahan dan tawarkan solusi dengan sopan.",
    openingQuestion: "Hi, I didn't see the report in my inbox this morning. What happened?",
    situations: [
      {
        title: "Menyesali kesalahan",
        layer: "modal",
        mainTense: "Modal Perfect (should have)",
        mainFormula: "I should have + V3",
        purpose: "Mengungkapkan penyesalan atas hal yang terlewat.",
        supporting: [{ tense: "Past Simple", formula: "V2", use: "Menyebut kejadian yang terlewat." }],
        example: "I should have double-checked the attachment before sending.",
        highlights: [{ phrase: "should have double-checked", tone: "primary", grammarLabel: "should have + V3" }],
        translation: "Seharusnya saya mengecek ulang lampirannya sebelum mengirim.",
        wrong: "I should double-checked it.",
        right: "I should have double-checked it.",
        mistakeNote: "Gunakan should have + V3 untuk penyesalan masa lalu.",
        tenseIds: ["pastSimple"],
        topicIds: ["modals"],
      },
      {
        title: "Menawarkan perbaikan",
        layer: "tense",
        mainTense: "Future Simple (will)",
        mainFormula: "I'll + V1",
        purpose: "Menjanjikan tindakan perbaikan segera.",
        example: "I'll send the final version within an hour.",
        translation: "Saya akan kirim versi final dalam satu jam.",
        wrong: "I will sent it soon.",
        right: "I will send it soon.",
        mistakeNote: "Setelah will gunakan kata kerja dasar (V1).",
        tenseIds: ["futureSimple"],
        topicIds: [],
      },
    ],
    tips: [{ title: "Fokus solusi", detail: "Sampaikan permintaan maaf singkat lalu jelaskan langkah perbaikan." }],
  };
  let resolveFetch: ((response: Response) => void) | undefined;
  t.mock.method(globalThis, "fetch", () => new Promise<Response>(resolve => { resolveFetch = resolve; }));
  try {
    act(() => {
      dialog = create(createElement(CustomScenarioDialog, {
        open: true,
        onClose() {},
        onCreated(_items, id) { createdId = id; },
      }));
    });
    type(dialog!, "Minta maaf ke atasan karena telat kirim laporan");
    await act(async () => {
      button(dialog!, "Buat Playbook").props.onClick();
    });
    assert.equal(byClass(dialog!, "custom-scenario-loading").length, 1);
    assert.equal(byClass(dialog!, "custom-scenario-ideas").length, 0);
    await act(async () => {
      resolveFetch!(Response.json(generated));
    });
    assert.ok(createdId.startsWith("custom-"));
    const saved = loadCustomPlaybooks();
    assert.equal(saved.length, 1);
    assert.equal(saved[0].title, "Minta Maaf ke Atasan");
    const customPlaybook = toPlaybook(saved[0]);
    assert.equal(customPlaybook.situations[0].supporting.length, 1);
    assert.ok(customPlaybook.situations[0].exampleSegments.some(seg => seg.tone === "primary" && seg.text === "should have double-checked"));
    assert.deepEqual(customPlaybook.situations[0].links, [{ kind: "tense", id: "pastSimple" }, { kind: "topic", id: "modals" }]);
    assert.deepEqual(customPlaybook.situations[1].links, [{ kind: "tense", id: "futureSimple" }]);
    act(() => { rp = create(createElement(PlaybookRoleplay, { playbook: customPlaybook })); });
    assert.equal(button(rp!, "Mulai percakapan").props.disabled, true); // Shared 60s cooldown active.
  } finally {
    if (rp) act(() => rp!.unmount());
    if (dialog) act(() => dialog!.unmount());
    restore();
  }
});

test("opening and closing a Topics follow-up preserves its answer, active question and drill progress", async t => {
  const restore = environment(); let renderer: ReactTestRenderer | undefined;
  t.mock.method(globalThis, "fetch", async () => Response.json(opening));
  try {
    act(() => { renderer = create(createElement(BasicsSession, { filter: "agreement" })); });
    const r = renderer!;
    const originalPrompt = text(byClass(r, "basics-prompt")[0]);
    const q = agreementSelections({ form: "all" }).map(s => generateAgreementQuestion(s)).find(q => q.prompt === originalPrompt)!;
    act(() => r.root.findByProps({ id: "basics-answer" }).props.onChange({ target: { value: q.answer } }));
    act(() => byClass(r, "basics-answer-form")[0].props.onSubmit({ preventDefault() {} }));
    await click(button(r, "Coba pakai sendiri"));
    await click(r.root.findByProps({ className: "sheet-close" }));
    assert.equal(text(byClass(r, "basics-prompt")[0]), originalPrompt);
    assert.equal(r.root.findByProps({ id: "basics-answer" }).props.value, q.answer);
  } finally { if (renderer) act(() => renderer!.unmount()); restore(); }
});
