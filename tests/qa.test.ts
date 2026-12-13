import assert from "node:assert/strict";
import test from "node:test";
import { checkQA, QA_POOL, qaDeck, type QAQuestion } from "../src/grammar/qa/engine";
import { DIALOGUE_SCENARIOS, evaluateDialogueTurn, verifyDialogueGrammar } from "../src/grammar/qa/dialogue";
import { ROLEPLAY_STARTERS, SCENARIO_GROUPS } from "../src/grammar/qa/starters";
import { PLAYBOOKS, PLAYBOOK_CATEGORIES, PLAYBOOK_LAYER_META, getPlaybookById, getPlaybookByStarterId, playbookExampleText } from "../src/grammar/playbooks";
import { FOCUS_SLUGS, TENSE_SLUGS, TOPIC_SLUGS, buildAppHref, parseAppRoute } from "../src/routing";
import { ASKING_SCENARIOS, ASKING_STEPS } from "../src/grammar/qa/asking.js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server.browser";
import { LocaleProvider } from "../src/i18n/LocaleContext";
import { AskingSession, QuestionAskingPractice } from "../src/ui/QuestionAskingPractice";
import { QASession } from "../src/ui/QAPractice";

test("question and quick practice separate the desktop exercise from the tutor panel", () => {
  for (const desktop of [true, false]) {
    const asking = renderToStaticMarkup(createElement(LocaleProvider, { initialLocale: "en" },
      createElement(AskingSession, { scenario: ASKING_SCENARIOS[0], desktop })));
    const quick = renderToStaticMarkup(createElement(QASession, { filter: { tense: "all", intent: "all" }, desktop }));
    for (const html of [asking, quick]) {
      if (desktop) {
        assert.match(html, /class="qa-desktop-main/);
        assert.match(html, /class="qa-desktop-aside/);
        assert.match(html, /qa-aside-body/);
      } else {
        assert.doesNotMatch(html, /qa-desktop-main|qa-desktop-aside/);
      }
    }
    if (desktop) {
      assert.match(asking, /qa-dialogue-desktop-card/);
      assert.match(asking, /Question help/);
      assert.doesNotMatch(quick, /Geser kiri/);
    }
  }
});

test("learner-led question practice has bilingual scenarios and renders a clear opening goal", () => {
  assert.equal(new Set(ASKING_SCENARIOS.map(item => item.id)).size, ASKING_SCENARIOS.length);
  assert.deepEqual(ASKING_STEPS.map(item => item.id), ["opening", "followUp", "clarification"]);
  for (const scenario of ASKING_SCENARIOS) {
    assert.ok(scenario.opening && scenario.example && scenario.title.en && scenario.title.id && scenario.context.en && scenario.context.id);
  }
  for (const initialLocale of ["en", "id"] as const) {
    const html = renderToStaticMarkup(createElement(LocaleProvider, { initialLocale }, createElement(QuestionAskingPractice)));
    assert.match(html.replace(/<[^>]*>/g, ""), /My holiday didn&#x27;t go as planned/);
    assert.match(html, /0\/3/);
    assert.match(html, initialLocale === "en" ? /Send question/ : /Kirim pertanyaan/);
    assert.match(html, initialLocale === "en" ? /Ask for clarification/ : /Minta klarifikasi/);
    if (initialLocale === "en") assert.doesNotMatch(html, /Bantuan|pertanyaan|Kamu|Skenario/);
  }
});

test("all roleplay starters have distinct openings and complete tutor context", () => {
  assert.equal(ROLEPLAY_STARTERS.length, 35);
  assert.equal(new Set(ROLEPLAY_STARTERS.map(s => s.id)).size, ROLEPLAY_STARTERS.length);
  assert.equal(new Set(ROLEPLAY_STARTERS.map(s => s.question)).size, ROLEPLAY_STARTERS.length);
  for (const category of SCENARIO_GROUPS) assert.ok(ROLEPLAY_STARTERS.some(s => s.group === category));
  for (const s of ROLEPLAY_STARTERS) {
    assert.ok(s.context.length > 0 && s.context.length <= 400, s.id);
    assert.ok(s.goal && s.speaker && s.role && s.question && s.translation, s.id);
    assert.ok(s.translation, s.id);
  }
});

test("all playbooks have complete content, valid optional roleplay links, and valid quiz items", () => {
  assert.equal(PLAYBOOKS.length, 25);
  const starterIds = new Set(ROLEPLAY_STARTERS.map(s => s.id));
  const categoryIds = new Set(PLAYBOOK_CATEGORIES.map(category => category.id));
  assert.equal(new Set(PLAYBOOKS.map(pb => pb.id)).size, PLAYBOOKS.length);
  const localized = (value: { en: string; id: string }) => {
    assert.ok(value.en.trim());
    assert.ok(value.id.trim());
  };
  for (const category of PLAYBOOK_CATEGORIES) localized(category.label);
  for (const layer of Object.values(PLAYBOOK_LAYER_META)) localized(layer.label);
  for (const pb of PLAYBOOKS) {
    assert.ok(categoryIds.has(pb.category), pb.id);
    if (pb.roleplayStarterId) assert.ok(starterIds.has(pb.roleplayStarterId), pb.id);
    for (const field of [pb.title, pb.subtitle, pb.badge]) localized(field);
    assert.ok(pb.mentalModel.length && pb.tips.length, pb.id);
    for (const row of pb.mentalModel) {
      localized(row.cue);
      assert.ok(row.pattern.trim(), pb.id);
    }
    for (const tip of pb.tips) {
      localized(tip.title);
      localized(tip.detail);
    }
    assert.ok(pb.situations.length >= 3, pb.id);
    for (const sit of pb.situations) {
      for (const field of [sit.title, sit.purpose, sit.cheatLabel, sit.cheatSupport]) localized(field);
      for (const support of sit.supporting) localized(support.use);
      assert.ok(sit.mainTense.trim() && sit.mainFormula.trim() && sit.exampleTranslation.trim(), sit.id);
      assert.ok(playbookExampleText(sit.exampleSegments).trim().length > 10, sit.id);
      assert.ok(sit.mainLayer in PLAYBOOK_LAYER_META, sit.id);
      assert.ok(sit.commonMistake, sit.id);
      assert.ok(sit.commonMistake.wrong.trim() && sit.commonMistake.right.trim(), sit.id);
      assert.notEqual(sit.commonMistake.wrong, sit.commonMistake.right, sit.id);
      localized(sit.commonMistake.note);
      assert.ok(sit.links && sit.links.length >= 1 && sit.links.length <= 3, sit.id);
      for (const link of sit.links) {
        const slugs = link.kind === "tense" ? TENSE_SLUGS : link.kind === "topic" ? TOPIC_SLUGS : FOCUS_SLUGS;
        assert.ok(link.id in slugs, `${sit.id}: ${link.id}`);
        if (link.label) localized(link.label);
        const mode = link.kind === "tense" ? "explorer" : link.kind === "topic" ? "basics" : "sentences";
        for (const locale of ["en", "id"] as const) {
          const href = buildAppHref(locale, mode, "/grammar/", link.id);
          assert.deepEqual(parseAppRoute(href, "/grammar/"), { locale, mode, detail: link.id, needsNormalize: false });
        }
      }
    }
    assert.ok(pb.quiz.length >= 5, pb.id);
    assert.ok(pb.quiz.some(q => q.kind === "response"), pb.id);
    assert.ok(pb.quiz.some(q => !q.kind || q.kind === "pattern"), pb.id);
    assert.equal(new Set(pb.quiz.map(q => q.id)).size, pb.quiz.length, pb.id);
    for (const q of pb.quiz) {
      assert.ok(q.options.includes(q.answer), q.id);
      assert.ok(q.options.length >= 3 && new Set(q.options).size === q.options.length, q.id);
      assert.ok(!q.kind || q.kind === "pattern" || q.kind === "response", q.id);
      assert.ok(q.prompt.trim() && q.promptTranslation.trim(), q.id);
      localized(q.situationCue);
      localized(q.explanation);
    }
  }
});

test("priority playbooks cover all four layers and link only to matching chat scenarios", () => {
  const priorityIds = ["ordering-food", "complaints-refunds", "airport-hotel", "doctor-pharmacy", "apologies-mistakes"];
  const layers = new Set<string>();
  for (const id of priorityIds) {
    const playbook = getPlaybookById(id);
    assert.ok(playbook, id);
    assert.ok(playbook.situations.length >= 4, id);
    for (const situation of playbook.situations) layers.add(situation.mainLayer);
  }
  assert.deepEqual([...layers].sort(), Object.keys(PLAYBOOK_LAYER_META).sort());
  for (const [starterId, playbookId] of [["coffee", "ordering-food"], ["return-shoes", "complaints-refunds"], ["hotel", "airport-hotel"]]) {
    assert.equal(getPlaybookByStarterId(starterId)?.id, playbookId);
  }
  for (const id of ["doctor-pharmacy", "apologies-mistakes"]) assert.equal(getPlaybookById(id)?.roleplayStarterId, undefined);
  assert.equal(getPlaybookByStarterId("unknown-starter"), undefined);
  const situations = PLAYBOOKS.flatMap(pb => pb.situations.map(sit => sit.id));
  assert.equal(new Set(situations).size, situations.length);
  const quizzes = PLAYBOOKS.flatMap(pb => pb.quiz.map(q => q.id));
  assert.equal(new Set(quizzes).size, quizzes.length);
});
test("work, academic, and social playbooks have complete practice and matching chat links", () => {
  const scenarios = [
    { id: "formal-emails", category: "academic", starter: undefined },
    { id: "meetings-deadlines", category: "work", starter: "deadline" },
    { id: "presentations-discussions", category: "academic", starter: "study" },
    { id: "invitations-responses", category: "social", starter: "birthday" },
    { id: "directions-transport", category: "travel", starter: "directions" },
  ];
  const layers = new Set<string>();
  for (const scenario of scenarios) {
    const playbook = getPlaybookById(scenario.id);
    assert.ok(playbook, scenario.id);
    assert.equal(playbook.category, scenario.category, scenario.id);
    assert.equal(playbook.roleplayStarterId, scenario.starter, scenario.id);
    assert.ok(playbook.situations.length >= 4 && playbook.quiz.length >= 5, scenario.id);
    if (scenario.starter) assert.equal(getPlaybookByStarterId(scenario.starter)?.id, scenario.id);
    for (const situation of playbook.situations) layers.add(situation.mainLayer);
  }
  assert.deepEqual([...layers].sort(), Object.keys(PLAYBOOK_LAYER_META).sort());
  const chatLinks = PLAYBOOKS.flatMap(pb => pb.roleplayStarterId ? [pb.roleplayStarterId] : []);
  assert.equal(new Set(chatLinks).size, chatLinks.length, "Chat must resolve to one matching playbook");
});

test("final playbooks complete all 20 scenarios with matching optional chat starters", () => {
  const scenarios = [
    { id: "problems-handover", category: "work", starter: "handover" },
    { id: "wishes-regrets", category: "social", starter: undefined },
    { id: "introductions-childhood", category: "daily", starter: "exchange" },
    { id: "reported-messages", category: "social", starter: undefined },
    { id: "shared-living", category: "daily", starter: "flatmate" },
  ];
  for (const scenario of scenarios) {
    const playbook = getPlaybookById(scenario.id);
    assert.ok(playbook, scenario.id);
    assert.equal(playbook.category, scenario.category, scenario.id);
    assert.equal(playbook.roleplayStarterId, scenario.starter, scenario.id);
    assert.ok(playbook.situations.length >= 4 && playbook.quiz.length >= 5, scenario.id);
    if (scenario.starter) assert.equal(getPlaybookByStarterId(scenario.starter)?.id, scenario.id);
  }
});

test("expansion playbooks cover all four layers and key grammar gaps without requiring chat starters", () => {
  const scenarios = [
    { id: "services-repairs", category: "service" },
    { id: "recommendations-reviews", category: "daily" },
    { id: "opinions-disagreement", category: "academic" },
    { id: "project-milestones", category: "work" },
    { id: "sick-leave-wellness", category: "health" },
  ];
  const layers = new Set<string>();
  const linkedTopics = new Set<string>();
  const linkedTenses = new Set<string>();
  for (const scenario of scenarios) {
    const playbook = getPlaybookById(scenario.id);
    assert.ok(playbook, scenario.id);
    assert.equal(playbook.category, scenario.category, scenario.id);
    assert.equal(playbook.roleplayStarterId, undefined, scenario.id);
    assert.ok(playbook.situations.length >= 4 && playbook.quiz.length >= 5, scenario.id);
    for (const situation of playbook.situations) {
      layers.add(situation.mainLayer);
      for (const link of situation.links ?? []) {
        if (link.kind === "topic") linkedTopics.add(link.id);
        if (link.kind === "tense") linkedTenses.add(link.id);
      }
    }
  }
  assert.deepEqual([...layers].sort(), Object.keys(PLAYBOOK_LAYER_META).sort());
  for (const topic of ["causatives", "relatives", "phrasalVerbs", "articles", "adjectives", "inversion", "pronouns"]) {
    assert.ok(linkedTopics.has(topic), `missing topic link: ${topic}`);
  }
  for (const tense of ["futurePerfect", "futurePerfectContinuous", "pastPerfectContinuous"]) {
    assert.ok(linkedTenses.has(tense), `missing tense link: ${tense}`);
  }
});

const meeting = DIALOGUE_SCENARIOS[0];
const interview = DIALOGUE_SCENARIOS[1];

test("dialogue banks have valid reachable transitions and detectable example structures", () => {
  for (const scenario of DIALOGUE_SCENARIOS) {
    const reachable = new Set<string>();
    function visit(id: string, path: string[] = []) {
      assert.ok(!path.includes(id), `cycle: ${id}`);
      if (reachable.has(id)) return;
      reachable.add(id);
      const node = scenario.nodes[id];
      assert.ok(node, id);
      assert.equal(node.id, id);
      assert.equal(new Set(node.branches.map(b => b.id)).size, node.branches.length);
      for (const branch of node.branches) {
        assert.ok(branch.examples.length >= 3);
        for (const example of branch.examples) {
          assert.ok(verifyDialogueGrammar(node, example).passed, `${id}: ${example}`);
        }
        if (branch.nextNodeId) visit(branch.nextNodeId, [...path, id]);
      }
    }
    visit(scenario.initialNodeId);
    assert.equal(reachable.size, Object.keys(scenario.nodes).length);
  }
});

test("dialogue follows distinct local branches through complete meeting and interview paths", () => {
  for (const [node, answer, branch] of [
    [meeting.nodes.turn1_reason, "My car broke down on the highway.", "traffic_transport"],
    [meeting.nodes.turn1_reason, "I overslept because my alarm did not ring.", "overslept_alarm"],
    [meeting.nodes.turn1_reason, "I forgot my laptop at home.", "forgot_item_home"],
    [meeting.nodes.turn2_traffic, "I took a taxi to the office.", "took_ride"],
    [meeting.nodes.turn2_overslept, "Yes, I finished all the slides last night.", "slides_finished"],
    [meeting.nodes.turn2_overslept, "No, I did not finish the slides last night.", "slides_unfinished"],
    [meeting.nodes.turn3_closing, "I will prepare my bag and laptop tonight.", "plan_prepare_materials"],
    [interview.nodes.turn1_background, "I have studied computer science for four years at university.", "study_education"],
    [interview.nodes.turn2_study_project, "I built a mobile application for local small businesses.", "built_app_website"],
    [interview.nodes.turn3_contribution, "I can communicate fluently with international clients in English.", "communication_teamwork"],
  ] as const) {
    const result = evaluateDialogueTurn(node, answer);
    assert.equal(result.status, "advance", `${answer}: ${JSON.stringify(result.intentRankings)}`);
    assert.equal(result.matchedBranch?.id, branch, answer);
    assert.equal(result.criticalTrap, undefined, answer);
  }
});

test("dialogue separates unknown topics from grammar and allows retries", () => {
  assert.equal(evaluateDialogueTurn(meeting.nodes.turn1_reason, "  ").status, "empty");
  const unrelated = evaluateDialogueTurn(meeting.nodes.turn1_reason, "I cooked noodles with tomatoes yesterday.");
  assert.ok(unrelated.grammar.passed);
  assert.equal(unrelated.status, "clarification_needed");
  assert.equal(unrelated.matchedBranch, null);
  for (const answer of ["I miss the bus.", "I did went home.", "I didn't finished the slides.", "I were late.", "Traffic delayed.", "I was cook noodles."]) {
    assert.equal(evaluateDialogueTurn(meeting.nodes.turn1_reason, answer).status, "grammar_retry", answer);
  }
  for (const answer of ["I will banana tomorrow.", "I will took a train.", "I am going to prepared my bag."]) {
    assert.equal(verifyDialogueGrammar(meeting.nodes.turn3_closing, answer).passed, false, answer);
  }
  assert.equal(verifyDialogueGrammar(interview.nodes.turn3_contribution, "I can built websites.").passed, false);
});

test("local dialogue guards polarity, time and critical meaning", () => {
  const node = meeting.nodes.turn2_overslept;
  const negative = evaluateDialogueTurn(node, "No, I did not finish the slides last night.");
  assert.notEqual(negative.matchedBranch?.id, "slides_finished");
  const future = evaluateDialogueTurn(meeting.nodes.turn1_reason, "The traffic was terrible tomorrow.");
  assert.notEqual(future.status, "advance");
  const reverse = evaluateDialogueTurn(meeting.nodes.turn1_reason, "The traffic was smooth and I arrived early.");
  assert.notEqual(reverse.matchedBranch?.id, "traffic_transport");
  const deniedDelay = evaluateDialogueTurn(meeting.nodes.turn1_reason, "I did not miss the morning bus at the station.");
  assert.notEqual(deniedDelay.status, "advance");
  const otherPerson = evaluateDialogueTurn(node, "My manager finished all the slides last night.");
  assert.notEqual(otherPerson.status, "advance");
  const ambiguous = evaluateDialogueTurn(meeting.nodes.turn1_reason, "My car broke down and I overslept after my alarm failed.");
  assert.equal(ambiguous.status, "clarification_needed");
});

function q(id: string): QAQuestion {
  const found = QA_POOL.find(question => question.id === id);
  assert.ok(found, id);
  return found;
}
const where = q("pastSimple-where-she");

test("every generated question has an accepted example, unique ID and supported filter deck", () => {
  assert.ok(QA_POOL.length >= 250);
  assert.equal(new Set(QA_POOL.map(q => q.id)).size, QA_POOL.length);
  for (const question of QA_POOL) {
    assert.equal(checkQA(question, question.sample).status, "correct", `${question.id}: ${question.sample}`);
    const deck = qaDeck({ tense: question.tense, intent: question.intent }, question.id);
    assert.equal(deck.length, QA_POOL.filter(q => q.tense === question.tense && q.intent === question.intent).length);
    assert.ok(deck.every(q => q.tense === question.tense && q.intent === question.intent));
    assert.equal(new Set(deck.map(q => q.id)).size, deck.length);
    assert.notEqual(deck[0].id, question.id);
  }
});

test("preposition question filter returns supported examples", () => {
  const deck = qaDeck({ tense: "all", intent: "all", prepositionOnly: true });
  assert.equal(deck.length, 6);
  for (const question of deck) {
    assert.ok(question.prepositionQuestion);
    assert.equal(checkQA(question, question.sample).status, "correct", question.id);
  }
});

test("dynamic locations are accepted without matching one answer key", () => {
  for (const answer of ["She worked at a hospital.", "She worked at a Restaurant.", "She worked in Jakarta.", "  SHE  WORKED at home!", "She worked in an office."]) {
    assert.equal(checkQA(where, answer).status, "correct", answer);
  }
  for (const answer of ["She worked at Acme Labs.", "She worked in Yogyakarta.", "She worked near the old bridge."]) {
    const result = checkQA(where, answer);
    assert.equal(result.status, "partial", answer);
    assert.equal(result.grammar, "pass", answer);
    assert.equal(result.response, "unknown", answer);
  }
});

test("wrong forms and malformed location phrases are not passed", () => {
  for (const answer of ["She work at a restaurant.", "She did worked at a restaurant.", "She working at a hospital.", "She works at a restaurant.", "She worked at happy.", "She worked in a office.", "She worked at an restaurant."]) {
    assert.equal(checkQA(where, answer).status, "incorrect", answer);
  }
  assert.equal(checkQA(where, "She worked at a restaurant nonsense.").status, "partial");
  assert.equal(checkQA(where, "She worked at a restaurant. She go home.").status, "partial");
});

test("response relevance is separate from core grammar", () => {
  const result = checkQA(where, "She worked yesterday.");
  assert.equal(result.grammar, "pass");
  assert.equal(result.response, "fail");
  assert.equal(result.status, "incorrect");
  assert.equal(checkQA(where, "Yes, she did.").response, "fail");
  assert.equal(checkQA(where, "She worked.").response, "fail");
  const fragment = checkQA(where, "At a hospital.");
  assert.equal(fragment.response, "pass");
  assert.equal(fragment.status, "partial");
  assert.equal(checkQA(where, "She did work at a hospital.").status, "partial");
  assert.equal(checkQA(where, "She didn't work at a hospital.").status, "partial");
});

test("short replies follow speaker perspective, agreement, tense and polarity", () => {
  const cases = [
    ["presentSimple-yesNo-you", "Yes, I do.", "correct"],
    ["presentSimple-yesNo-I", "No, you don't.", "correct"],
    ["presentSimple-yesNo-she", "No, she doesn’t.", "correct"],
    ["presentContinuous-yesNo-you", "Yes, I am.", "correct"],
    ["presentContinuous-yesNo-you", "Yes, I'm.", "incorrect"],
    ["presentContinuous-yesNo-she", "Yes, she's.", "incorrect"],
    ["presentContinuous-yesNo-you", "No, I'm not.", "correct"],
    ["presentContinuous-yesNo-they", "No, they aren't.", "correct"],
    ["pastSimple-yesNo-she", "Yes, she did.", "correct"],
    ["pastSimple-yesNo-she", "No, she did.", "incorrect"],
    ["pastSimple-yesNo-she", "Yes, she didn't.", "incorrect"],
    ["presentSimple-yesNo-you", "Yes, you do.", "incorrect"],
    ["pastSimple-yesNo-she", "Yes, she does.", "incorrect"],
  ];
  for (const [id, answer, expected] of cases) assert.equal(checkQA(q(id), answer).status, expected, `${id}: ${answer}`);
});

test("different information families and tense signals are checked conservatively", () => {
  const cases = [
    ["presentSimple-when-she", "She works every morning.", "correct"],
    ["pastSimple-when-she", "She worked on Monday.", "correct"],
    ["pastSimple-when-she", "She worked tomorrow.", "incorrect"],
    ["presentContinuous-when-you", "I'm working yesterday.", "incorrect"],
    ["presentContinuous-where-you", "I'm working at home.", "correct"],
    ["presentContinuous-where-she", "She's working at home.", "correct"],
    ["presentSimple-what-you", "I study mathematics.", "correct"],
    ["pastSimple-who-she", "She worked with my sister.", "correct"],
    ["pastSimple-how-you", "I traveled by bus.", "correct"],
    ["presentContinuous-how-you", "I'm traveling on foot.", "correct"],
    ["pastSimple-why-she", "She worked because the team needed help.", "correct"],
    ["pastSimple-why-she", "She worked because she need money.", "partial"],
    ["pastSimple-why-she", "She worked because she needed money.", "correct"],
    ["presentSimple-when-you", "I work at 9:30 am.", "correct"],
    ["presentSimple-when-you", "I work at 99:99.", "partial"],
    // New tenses, nominal, howLong (for vs since), howOften, and purpose infinitive
    ["presentPerfect-yesNo-you", "Yes, I have.", "correct"],
    ["presentPerfect-yesNo-she", "No, she hasn't.", "correct"],
    ["presentPerfect-howLong-she", "She has lived here for five years.", "correct"],
    ["presentPerfect-howLong-she", "She's lived here since 2020.", "correct"],
    ["presentPerfect-howLong-she", "She has lived here for 2020.", "incorrect"],
    ["presentPerfect-howLong-she", "She has lived here since five years.", "incorrect"],
    ["futureSimple-yesNo-they", "No, they won't.", "correct"],
    ["futureSimple-when-you", "I'll work tomorrow.", "correct"],
    ["futureSimple-when-you", "I will work yesterday.", "incorrect"],
    ["modal-yesNo-you", "No, I can't.", "correct"],
    ["modal-where-she", "She can work at home.", "correct"],
    ["modal-where-she", "She can works at home.", "incorrect"],
    ["nominal-yesNo-you", "Yes, I am.", "correct"],
    ["nominal-where-she", "She was at a hospital.", "correct"],
    ["nominal-why-he", "He is late because the bus was late.", "correct"],
    ["presentSimple-howOften-you", "I exercise twice a week.", "correct"],
    ["presentSimple-howOften-she", "She usually exercises.", "correct"],
    ["presentSimple-why-you", "I work to earn money.", "correct"],
    ["presentSimple-yesNo-you", "Yes, I work here.", "correct"],
  ];
  for (const [id, answer, expected] of cases) assert.equal(checkQA(q(id), answer).status, expected, `${id}: ${answer}`);
  assert.equal(checkQA(where, "   ").status, "empty");
});
