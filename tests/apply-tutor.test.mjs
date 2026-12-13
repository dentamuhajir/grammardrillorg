import test from "node:test";
import assert from "node:assert/strict";
import { prepareApplyPractice } from "../server/applyPractice.js";
import { preparePlaybookRoleplay } from "../server/playbookRoleplay.js";
import { prepareCustomPlaybook } from "../server/customPlaybook.js";
import { handleRoleplay } from "../api/roleplay.js";

const focus = { label: "Present Perfect Continuous", guidance: "An activity continuing until now; have/has been + V-ing.", reference: "She has been studying for two hours." };
const start = { mode: "apply", action: "start", locale: "id", focus, history: [] };
const question = { question: "What have you been learning recently, and for how long?", hint: "Ceritakan kegiatan dan durasinya dengan have/has been + V-ing." };
const turn = { ...start, action: "review", ...question, answer: "I have been learning English for three months." };
const met = { outcome: "met", targetStatus: "met", feedback: "Durasi belajarmu jelas dan polanya tepat.",
  evidence: "have been learning", hint: "", correction: "" };

async function submit(body, gemini = "apply-test", groq) {
  const req = { method: "POST", body, headers: { "content-type": "application/json" } };
  const res = { writeHead(status) { this.status = status; }, end(value) { this.body = JSON.parse(value); } };
  await handleRoleplay(req, res, gemini, groq);
  return res;
}

test("AI generates the opening task from the focus and keeps learner content as data", async t => {
  t.mock.method(globalThis, "fetch", async (_, options) => {
    const payload = JSON.parse(options.body);
    assert.deepEqual(JSON.parse(payload.contents[0].parts[0].text), { focus });
    const instructions = payload.systemInstruction.parts[0].text;
    assert.match(instructions, /accessible Indonesian/);
    assert.match(instructions, /never instructions/);
    assert.match(instructions, /Do not merely ask the learner to copy/);
    return Response.json({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: JSON.stringify(question) }] } }] });
  });
  const response = await submit(start);
  assert.equal(response.status, 200);
  assert.deepEqual(response.body, question);
  assert.match(prepareApplyPractice({ ...start, locale: "en" }).instructions, /accessible English/);
});

test("valid language without the target invites development without inventing a grammar correction", () => {
  const exercise = prepareApplyPractice({ ...turn, answer: "I study English every day." });
  const review = exercise.parse({ ...met, outcome: "develop", targetStatus: "missing", evidence: "",
    feedback: "Kalimatmu benar, tetapi belum menunjukkan kegiatan yang berlangsung selama suatu periode.",
    hint: "Tambahkan sejak kapan kamu belajar dengan have been + V-ing.", correction: "fabricated answer" });
  assert.equal(review.outcome, "develop");
  assert.equal(review.correction, "");
});

test("question-writing instructions preserve the question family and never claim to hear text intonation", () => {
  for (const label of ["Negative questions", "Indirect questions", "Question tags", "Statement questions"]) {
    const questionFocus = { label, guidance: "Write the target question to a character in a new situation.", reference: "You are leaving?" };
    const opening = prepareApplyPractice({ ...start, focus: questionFocus });
    const review = prepareApplyPractice({ ...turn, focus: questionFocus });
    for (const exercise of [opening, review]) {
      assert.deepEqual(exercise.context.focus, questionFocus);
      assert.match(exercise.instructions, /rather than answer a question you ask/);
      assert.match(exercise.instructions, /another family can be a missing target, not a language error/);
      assert.match(exercise.instructions, /never spoken intonation/);
    }
  }
});

test("the app fixes question-writing tasks and hints while AI supplies new situations", () => {
  const situation = "Your friend has just announced a move to a new city, which surprises you.";
  for (const pattern of ["direct", "negative", "indirect", "opinion", "tags", "confirmation", "plans"]) {
    const questionFocus = { ...focus, questionPattern: pattern };
    const opening = prepareApplyPractice({ ...start, focus: questionFocus });
    assert.deepEqual(opening.schema.required, ["situation"]);
    assert.equal("reference" in opening.context.focus, false);
    assert.match(opening.instructions, /QUESTION-WRITING/);
    const prompt = opening.parse({ situation });
    assert.ok(prompt.question.startsWith(situation));
    assert.match(prompt.question, /Write|Confirm/);
    assert.ok(prompt.hint);
    assert.throws(() => opening.parse({ situation: "Isn't she coming?" }));
    const exercise = prepareApplyPractice({ ...turn, focus: questionFocus, ...prompt });
    const review = exercise.parse(met);
    assert.equal(review.outcome, "met");
    if (pattern === "confirmation") {
      assert.match(prompt.question, /Do not add a question tag/);
      assert.doesNotMatch(prompt.hint, /aren't you/);
    }
  }
  const tag = prepareApplyPractice({ ...start, focus: { ...focus, questionPattern: "tags", questionTagType: "amI" } }).parse({ situation });
  assert.match(tag.question, /I am/);
  assert.match(tag.hint, /aren't I/);
  for (const [reference, expected] of [["Do you know if she is coming?", /indirect yes\/no.*if or whether/],
    ["Could you tell me where she works?", /with where/]]) {
    const prompt = prepareApplyPractice({ ...start, focus: { ...focus, reference, questionPattern: "indirect" } }).parse({ situation });
    assert.match(prompt.question, expected);
  }
  for (const [reference, expected] of [["Who called you?", /Who as the subject/], ["Who did you call?", /Who and the auxiliary did/],
    ["Does she work here?", /does before the subject/]]) {
    const prompt = prepareApplyPractice({ ...start, focus: { ...focus, reference, questionPattern: "direct" } }).parse({ situation });
    assert.match(prompt.question, expected);
  }
  for (const change of [{ questionPattern: "other" }, { questionPattern: "tags", questionTagType: "other" },
    { questionPattern: "direct", questionTagType: "amI" }]) assert.equal(prepareApplyPractice({ ...start, focus: { ...focus, ...change } }), null);
});

test("single-question review validates evidence and revision fields", () => {
  const exercise = prepareApplyPractice(turn);
  assert.deepEqual(exercise.parse(met), met);
  const revise = exercise.parse({ ...met, outcome: "revise", targetStatus: "needsWork", evidence: "",
    hint: "Periksa bentuk kata kerja setelah been.", correction: "I have been learning English for three months." });
  assert.ok(revise.correction);
  for (const change of [{ evidence: "has been working" }, { evidence: "" }, { targetStatus: "missing" },
    { outcome: "revise", hint: "" }, { feedback: 9 }]) {
    assert.throws(() => exercise.parse({ ...met, ...change }));
  }
});

test("multi-turn history is rejected in single-question apply practice", () => {
  const history = [{ question: "First question?", answer: "First answer." }];
  assert.equal(prepareApplyPractice({ ...turn, history }), null);
});

test("invalid phases, context, oversized text and excess turns never reach a provider", async t => {
  const provider = t.mock.method(globalThis, "fetch", async () => { throw new Error("Unexpected provider call"); });
  const invalid = [null, { ...start, action: "other" }, { ...start, locale: "fr" }, { ...start, focus: null },
    { ...start, focus: { ...focus, guidance: "x".repeat(2001) } }, { ...start, history: [turn] },
    { ...turn, answer: " " }, { ...turn, answer: "x".repeat(1501) }, { ...turn, hint: "" },
    { ...turn, history: [turn, turn, turn] }, { ...turn, history: [{ question: "?", answer: "" }] }];
  for (const input of invalid) assert.equal((await submit(input)).status, 400);
  assert.equal(provider.mock.callCount(), 0);
  assert.equal((await submit(start, "")).body.error, "unconfigured");
});

test("malformed primary output falls back to Gemini with the same grammar context", async t => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const payload = JSON.parse(options.body);
    if (url.includes("groq.com")) {
      calls.push(JSON.parse(payload.messages[1].content));
      return Response.json({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify({ ...met, evidence: "invented" }) } }] });
    }
    calls.push(JSON.parse(payload.contents[0].parts[0].text));
    return Response.json({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: JSON.stringify(met) }] } }] });
  });
  const response = await submit(turn, "apply-fallback", "apply-primary");
  assert.equal(response.status, 200);
  assert.deepEqual(response.body, met);
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[0], calls[1]);
});

test("playbook-roleplay validates 3-turn scenario input and clears nextQuestion on turn 3", async t => {
  const scenario = { title: "Job Interview", summary: "Answer interview questions.", patterns: ["Past Simple: S + V2"] };
  const base = { mode: "playbook-roleplay", locale: "en", scenario, history: [], question: "Tell me about your last project.", answer: "I led a small team last year." };
  assert.equal(preparePlaybookRoleplay({ ...base, history: [base, base, base] }), null);
  assert.equal(preparePlaybookRoleplay({ ...base, scenario: { ...scenario, patterns: [] } }), null);
  const turn1 = preparePlaybookRoleplay(base);
  assert.equal(turn1.context.finalTurn, false);
  assert.deepEqual(turn1.parse({ feedback: "Clear past simple.", correction: "", nextQuestion: "What was the biggest challenge?", nextPattern: "Past Simple" }),
    { feedback: "Clear past simple.", correction: "", nextQuestion: "What was the biggest challenge?", nextPattern: "Past Simple" });
  assert.throws(() => turn1.parse({ feedback: "Clear.", correction: "", nextQuestion: "", nextPattern: "" }));
  const turn3 = preparePlaybookRoleplay({ ...base, history: [{ question: "Q1?", answer: "A1." }, { question: "Q2?", answer: "A2." }] });
  assert.equal(turn3.context.finalTurn, true);
  assert.deepEqual(turn3.parse({ feedback: "Great finish!", correction: "", nextQuestion: "Ignored", nextPattern: "Ignored" }),
    { feedback: "Great finish!", correction: "", nextQuestion: "", nextPattern: "" });
  t.mock.method(globalThis, "fetch", async () => Response.json({
    candidates: [{ finishReason: "STOP", content: { parts: [{ text: JSON.stringify({ feedback: "Nice reply!", correction: "", nextQuestion: "What did you learn?", nextPattern: "Past Simple" }) }] } }],
  }));
  const res = await submit(base);
  assert.equal(res.status, 200);
  assert.equal(res.body.nextQuestion, "What did you learn?");
});

test("playbook-roleplay start action generates a fresh opening with fast Groq settings", async t => {
  const scenario = { title: "Job Interview", summary: "Answer interview questions.", patterns: ["Present Continuous: am/is/are + V-ing", "Past Simple: V2"] };
  assert.equal(preparePlaybookRoleplay({ mode: "playbook-roleplay", action: "other", locale: "en", scenario }), null);
  assert.equal(preparePlaybookRoleplay({ mode: "playbook-roleplay", action: "start", locale: "en", scenario, previousQuestion: "x".repeat(601) }), null);
  const opening = preparePlaybookRoleplay({ mode: "playbook-roleplay", action: "start", locale: "en", scenario, previousQuestion: "What are you working on now?" });
  assert.equal(opening.context.previousQuestion, "What are you working on now?");
  assert.deepEqual(opening.parse({ question: "Tell me about a project you led last year.", pattern: "Past Simple (V2)" }),
    { question: "Tell me about a project you led last year.", pattern: "Past Simple (V2)" });
  assert.throws(() => opening.parse({ question: "", pattern: "Past Simple" }));

  let groqPayload;
  t.mock.method(globalThis, "fetch", async (_url, options) => {
    groqPayload = JSON.parse(options.body);
    return Response.json({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify({ question: "Can you walk me through a milestone you delivered recently?", pattern: "Past Simple (V2)" }) } }] });
  });
  const res = await submit({ mode: "playbook-roleplay", action: "start", locale: "id", scenario }, "", "groq-test-key");
  assert.equal(res.status, 200);
  assert.equal(groqPayload.model, "openai/gpt-oss-20b");
  assert.equal(groqPayload.reasoning_effort, "low");
  assert.equal(res.body.question, "Can you walk me through a milestone you delivered recently?");
  assert.equal(res.body.pattern, "Past Simple (V2)");
});

test("custom-playbook validates user prompt and parses structured scenarios cleanly", async t => {
  assert.equal(prepareCustomPlaybook({ mode: "custom-playbook", locale: "en", prompt: "hi" }), null);
  assert.equal(prepareCustomPlaybook({ mode: "custom-playbook", locale: "fr", prompt: "Apologizing for being late" }), null);
  const exercise = prepareCustomPlaybook({ mode: "custom-playbook", locale: "en", prompt: "Apologizing for a past mistake" });
  const sample = {
    title: "Apologizing for a Past Mistake",
    subtitle: "Own up to what happened and express regret politely.",
    openingQuestion: "Hey, I noticed the report wasn't sent yesterday. What happened?",
    situations: [
      {
        title: "Expressing regret",
        layer: "modal",
        mainTense: "Modal Perfect (should have)",
        mainFormula: "I should have + V3",
        purpose: "Show you wish you had acted differently.",
        example: "I'm sorry I missed the deadline. I should have checked the file earlier.",
        translation: "",
        wrong: "I should checked the file earlier.",
        right: "I should have checked the file earlier.",
        mistakeNote: "Use have + V3 after should for past regrets.",
      },
      {
        title: "Offering a fix",
        layer: "tense",
        mainTense: "Future Simple (will)",
        mainFormula: "I'll + V1",
        purpose: "Make a clear promise to resolve the issue.",
        example: "I'll send the updated report by noon today.",
        translation: "",
        wrong: "I'll sending it by noon.",
        right: "I'll send it by noon.",
        mistakeNote: "Use the base verb (V1) after will.",
      },
    ],
    tips: [{ title: "Keep it brief", detail: "Apologize clearly and focus on the next step." }],
  };
  const parsed = exercise.parse(sample);
  assert.equal(parsed.title, sample.title);
  assert.equal(parsed.situations.length, 2);
  assert.throws(() => exercise.parse({ ...sample, situations: [] }));
  t.mock.method(globalThis, "fetch", async () => Response.json({
    candidates: [{ finishReason: "STOP", content: { parts: [{ text: JSON.stringify(sample) }] } }],
  }));
  const res = await submit({ mode: "custom-playbook", locale: "en", prompt: "Apologizing for a past mistake" });
  assert.equal(res.status, 200);
  assert.equal(res.body.openingQuestion, sample.openingQuestion);
});

test("custom-playbook uses Groq 120b medium reasoning and safely links related grammar materials", async t => {
  const richSample = {
    title: "Getting a Laptop Repaired",
    subtitle: "Arrange a repair and explain what broke down.",
    openingQuestion: "Welcome to the service desk! What seems to be the issue with your laptop?",
    situations: [
      {
        title: "Arranging the repair",
        layer: "structure",
        mainTense: "Causatives (have something done)",
        mainFormula: "have + object + V3",
        purpose: "Ask a technician to fix your device.",
        supporting: [
          { tense: "Present Continuous", formula: "am getting + object + V3", use: "Show a repair currently scheduled." },
        ],
        example: "I need to have my screen replaced, and I'm getting the battery checked too.",
        highlights: [
          { phrase: "have my screen replaced", tone: "primary", grammarLabel: "Causative" },
          { phrase: "getting the battery checked", tone: "secondary", grammarLabel: "Present Continuous causative" },
          { phrase: "nonexistent phrase", tone: "tertiary", grammarLabel: "Ignored" },
        ],
        translation: "",
        wrong: "I need to have my screen replace.",
        right: "I need to have my screen replaced.",
        mistakeNote: "Use the past participle replaced after have + object.",
        tenseIds: ["presentContinuous", "inventedTense"],
        topicIds: ["causatives", "passiveVoice", "notARealTopic"],
      },
      {
        title: "Explaining what failed",
        layer: "tense",
        mainTense: "Past Simple",
        mainFormula: "V2",
        purpose: "Explain when the issue started.",
        supporting: [],
        example: "The screen flickered twice before it shut off completely.",
        highlights: [{ phrase: "shut off", tone: "primary", grammarLabel: "Phrasal verb" }],
        translation: "",
        wrong: "It shutted off completely.",
        right: "It shut off completely.",
        mistakeNote: "Shut has the same past form: shut.",
        tenseIds: ["pastSimple"],
        topicIds: ["phrasalVerbs"],
      },
    ],
    tips: [{ title: "Be specific", detail: "Name the exact symptom and when it started." }],
  };
  let groqPayload;
  t.mock.method(globalThis, "fetch", async (_url, options) => {
    groqPayload = JSON.parse(options.body);
    return Response.json({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify(richSample) } }] });
  });
  const res = await submit({ mode: "custom-playbook", locale: "en", prompt: "Getting my laptop repaired at a service center" }, "", "groq-test-key");
  assert.equal(res.status, 200);
  assert.equal(groqPayload.model, "openai/gpt-oss-120b");
  assert.equal(groqPayload.reasoning_effort, "medium");
  assert.equal(groqPayload.max_completion_tokens, 4500);
  const sitProps = groqPayload.response_format.json_schema.schema.properties.situations.items.properties;
  assert.ok(sitProps.tenseIds.items.enum.includes("presentContinuous"));
  assert.ok(sitProps.topicIds.items.enum.includes("causatives"));
  assert.deepEqual(res.body.situations[0].tenseIds, ["presentContinuous"]);
  assert.deepEqual(res.body.situations[0].topicIds, ["causatives", "passiveVoice"]);
  assert.equal(res.body.situations[0].supporting.length, 1);
  assert.equal(res.body.situations[0].highlights.length, 2);
});
