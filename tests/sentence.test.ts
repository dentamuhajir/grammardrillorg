import assert from "node:assert/strict";
import test from "node:test";
import { conjugateNominal, conjugatePassive, conjugateVerbal } from "../src/grammar/engine";
import { implicitContextCue, sentenceGuide } from "../src/grammar/explanations";
import { checkAnswer } from "../src/grammar/check";
import { combinedCount, combinedSentenceCount, type CombinedSelection } from "../src/grammar/combinedPatterns";
import { parsePracticeQuery, practiceQuery } from "../src/practiceRoutes";
import { VERBS } from "../src/grammar/data/verbs";
import { INDEFINITE_PERSONS, SUBJECTS } from "../src/grammar/data/subjects";
import { COMPLEMENTS } from "../src/grammar/data/complements";
import { TIME_SIGNALS } from "../src/grammar/data/timeSignals";
import { changeExplorerQuestion, EXPLORER_VERBS, EXPLORER_COMPLEMENTS, explorerRestriction, explorerTimeOptions, initialExplorerQuestion } from "../src/grammar/explorer";
import { signalGloss, signalReason, TENSE_GUIDES } from "../src/grammar/tenseGuides";
import { buildTimelineModel, parseTimelineSignal } from "../src/grammar/timeline";
import { TensesExplorer } from "../src/ui/TensesExplorer";
import { SentenceMaterial } from "../src/ui/SentenceMaterial";
import { sentenceReading } from "../src/grammar/sentenceReadings";
import { DEFAULT_FILTER, DEFAULT_MULTI_FILTER, MIXED_SENTENCE_FOCUSES, createQuestionCycle, quizCombinations, generateQuestion, generateStativeTrap, subjectFitsForm, type MultiQuizFilter } from "../src/grammar/generator";
import { FORM_LABELS, TENSE_LABELS, TENSE_ORDER } from "../src/grammar/labels";
import type { Mode, Question, SentenceForm, Subject, Tense } from "../src/grammar/types";
import { sentenceTranslation, checkTranslationAnswer } from "../src/grammar/translation";
import { loadPracticeMode, savePracticeMode } from "../src/grammar/practiceMode";
import { loadSentenceSettings, saveSentenceSettings, SENTENCE_SETTINGS_STORAGE_KEY, type SentenceSettings } from "../src/grammar/sentencePreferences";
import { copySentenceFilter, matchingSentencePreset, selectGerundSettings, selectSentenceFocus, SENTENCE_FOCUS_GROUPS, SENTENCE_PRESETS, STARTER_SENTENCE_FILTER } from "../src/grammar/sentenceSettings";
import { buildRelativeQuestion } from "../src/grammar/relativeSentences";
import { buildReasonQuestion } from "../src/grammar/reasonSentences";
import { buildGerundQuestion, GERUND_PATTERNS, GERUND_TEMPLATES, GERUND_FAMILIES, gerundCombinations, gerundGuide, nonfinite } from "../src/grammar/gerundSentences";
import { buildComparisonQuestion, COMPARISON_PATTERNS, COMPARISON_TENSES, COMPARISON_FORMS } from "../src/grammar/comparisonSentences";
import { buildTimePrepositionQuestion, TIME_PREPOSITION_PATTERNS, TIME_PREPOSITION_TENSES, TIME_PREPOSITION_FORMS } from "../src/grammar/timePrepositionSentences";
import { matchingGuideRuleIndices } from "../src/grammar/guidePatternMatch";
import { DEPENDENT_PREPOSITION_FORMS, DEPENDENT_PREPOSITION_PATTERNS, DEPENDENT_PREPOSITION_TENSES, buildDependentPrepositionQuestion, dependentPrepositionEntries, supportsDependentPreposition } from "../src/grammar/dependentPrepositionSentences";
import { TRANSITION_PATTERNS, TRANSITION_TENSES, buildTransitionQuestion, transitionItems, transitionTensesForPattern } from "../src/grammar/transitionSentences";
import { getBasicsTopicGuide } from "../src/grammar/basics/topicGuidesEn";
import { TopicGuide } from "../src/ui/TopicGuide";
import { SENTENCE_TOPIC_BINDINGS, focusesForMixedLevel, hasFillInExercises, topicsForMixedLevel, type LegacySentenceFocus } from "../src/grammar/topicCatalog";
import { createTopicQuestionCycle } from "../src/grammar/basics/topicCycle";
import { readSentenceFilter } from "../src/grammar/sentencePreferences";
import { getSentenceFocusInventory } from "../src/grammar/topicInventory";
import { LocaleProvider } from "../src/i18n/LocaleContext";
import { buildConditionalQuestion, buildFocusedQuestion, FOCUS_PATTERNS } from "../src/grammar/focusedSentences";
import { buildStructureQuestion, STRUCTURE_ITEMS, STRUCTURE_PATTERNS, type StructureFocus } from "../src/grammar/structureSentences";
import { normalize } from "../src/grammar/check/normalize";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server.browser";
import { SentencePractice } from "../src/ui/SentencePractice";
import { SentenceFilters } from "../src/ui/SentenceFilters";
import { SentenceSidebar } from "../src/ui/SentenceSidebar";
import { topicForSentenceFocus } from "../src/grammar/topicCatalog";
import { SentenceExplanation } from "../src/ui/SentenceExplanation";
import { buildFrequencyQuestion, FREQUENCY_ADVERBS, FREQUENCY_TENSES } from "../src/grammar/frequencySentences";
import { buildModalQuestion, MODAL_PATTERNS, MODAL_FUNCTIONS, MODAL_TIMES, modalForms, modalPatterns, modalSummary } from "../src/grammar/modalSentences";
import { INITIAL_SENTENCE_SESSION, sentenceSessionReducer } from "../src/ui/sentenceSession";

test("combined practice renders a full cycle of distinct answers with ordered cues and valid agreement", () => {
  const next = createQuestionCycle({ ...DEFAULT_MULTI_FILTER, focus: "combined" });
  const answers = new Set<string>();
  assert.ok(combinedSentenceCount >= 1000);
  for (let i = 0; i < combinedSentenceCount; i++) {
    const q = next();
    assert.equal(q.combinedPatterns?.length, 2);
    assert.ok(!answers.has(q.answer), q.answer);
    answers.add(q.answer);
    const cues = q.focused!.rows[0].cues.parts!.map(part => part.text);
    if (q.form === "whQuestion") {
      assert.equal(cues[2], q.subject.text);
      const auxiliary = cues[1] === "be" ? (q.subject.number === "plural" ? "were" : "was") : cues[1];
      assert.ok(q.answer.toLowerCase().startsWith([cues[0], auxiliary, cues[2]].join(" ").toLowerCase()), q.answer);
    } else {
      assert.equal(cues[0], q.subject.text);
    }
    assert.ok(checkAnswer(q, q.answer).correct);
    for (const alternative of q.focused!.alternatives) assert.ok(checkAnswer(q, alternative).correct);
  }
  for (const expected of ["You need to practice speaking English.", "She needs to keep reading.", "When were the bridges built?", "I used to enjoy swimming."]) {
    assert.ok(answers.has(expected), expected);
  }
  assert.ok(answers.has(next().answer));
});

test("combined phrasal verbs pair both noun orders with the corresponding pronoun exercise", () => {
  const combined: CombinedSelection = { primary: "pronouns", partner: "phrasalVerbs" };
  const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus: "combined", combined };
  const parsed = parsePracticeQuery("sentences", "combined", practiceQuery({ filter }));
  assert.equal(parsed.invalid, false);
  const next = createQuestionCycle(parsed.options!.filter!);
  const seen = new Set<string>();
  const pronouns = new Set<string>();
  for (let i = 0; i < combinedCount(combined); i += 2) {
    const noun = next();
    const pronoun = next();
    const [subject, base, particle, object] = noun.focused!.rows[0].cues.parts!.map(p => p.text);
    const replacement = ["the forms", "the words"].includes(object) ? "them" : "it";
    pronouns.add(replacement);
    assert.deepEqual(pronoun.focused!.rows[0].cues.parts!.map(p => p.text), [subject, base, object + " → ?", particle]);
    const stem = noun.answer.slice(0, -(` ${particle} ${object}.`).length);
    assert.ok(checkAnswer(noun, `${stem} ${object} ${particle}.`).correct);
    assert.ok(checkAnswer(pronoun, `${stem} ${replacement} ${particle}.`).correct);
    assert.equal(checkAnswer(pronoun, `${stem} ${particle} ${replacement}.`).correct, false);
    assert.equal(checkAnswer(pronoun, noun.answer).correct, false);
    seen.add(noun.answer);
    seen.add(pronoun.answer);
  }
  assert.equal(seen.size, combinedCount(combined));
  assert.deepEqual(pronouns, new Set(["it", "them"]));
});

test("combined selections survive URL round trips and constrain every question", () => {
  const examples: [CombinedSelection, number, RegExp][] = [
    [{ primary: "gerunds", partner: "modals", modifier: "must" }, 396, / must (keep|practice) /],
    [{ primary: "modals", partner: "gerunds", modifier: "must" }, 396, / must (keep|practice) /],
    [{ primary: "gerunds", partner: "gerunds", modifier: "pastSimple" }, 1152, / (wanted|planned|needed) to /],
    [{ primary: "questions", modifier: "pastSimple" }, 204, / (was|were) /],
  ];
  for (const [combined, count, expects] of examples) {
    const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus: "combined", combined };
    const parsed = parsePracticeQuery("sentences", "combined", practiceQuery({ filter }));
    assert.equal(parsed.invalid, false);
    assert.deepEqual(parsed.options?.filter?.combined, { partner: undefined, ...combined });
    assert.equal(combinedCount(combined), count);
    const next = createQuestionCycle(parsed.options!.filter!);
    const answers = new Set<string>();
    for (let i = 0; i < count; i++) {
      const q = next();
      assert.match(q.answer, expects);
      answers.add(q.answer);
    }
    assert.equal(answers.size, count);
  }
  const invalid = { ...DEFAULT_MULTI_FILTER, focus: "combined", combined: { primary: "habits", partner: "modals" } };
  assert.equal(readSentenceFilter(invalid), undefined);
  assert.ok(parsePracticeQuery("sentences", "combined", new URLSearchParams("primary=habits&partner=modals")).invalid);
});

test("session progress counts each finished exercise once and preserves repeated exercises", () => {
  const question = generateQuestion(DEFAULT_FILTER);
  let session = sentenceSessionReducer(INITIAL_SENTENCE_SESSION, { type: "correct", question });
  assert.equal(session.completed, 1);
  assert.equal(session.streak, 1);
  assert.equal(sentenceSessionReducer(session, { type: "correct", question }), session);
  assert.equal(sentenceSessionReducer(session, { type: "revealed", question }), session);
  assert.equal(sentenceSessionReducer(session, { type: "skipped", question }), session);
  const repeatedExercise = { ...question };
  session = sentenceSessionReducer(session, { type: "correct", question: repeatedExercise });
  assert.equal(session.completed, 2);
  assert.equal(session.streak, 2);
});

test("wrong attempts, skips and revealed examples break the streak without inflating completion", () => {
  const question = generateQuestion(DEFAULT_FILTER);
  let session = sentenceSessionReducer(INITIAL_SENTENCE_SESSION, { type: "correct", question });
  const retry = { ...question };
  session = sentenceSessionReducer(session, { type: "incorrect", question: retry });
  assert.equal(session.completed, 1);
  assert.equal(session.streak, 0);
  session = sentenceSessionReducer(session, { type: "correct", question: retry });
  assert.equal(session.completed, 2);
  assert.equal(session.streak, 1);
  session = sentenceSessionReducer(session, { type: "skipped", question: { ...question } });
  assert.equal(session.completed, 2);
  assert.equal(session.streak, 0);
  const revealed = { ...question };
  session = sentenceSessionReducer(session, { type: "revealed", question: revealed });
  assert.equal(session.completed, 3);
  assert.equal(session.streak, 0);
  assert.equal(sentenceSessionReducer(session, { type: "revealed", question: revealed }), session);
});

test("structure filters only generate selected patterns, tenses, modes and forms", () => {
  for (const focus of Object.keys(STRUCTURE_PATTERNS) as StructureFocus[]) {
    for (const { value: focusPattern } of STRUCTURE_PATTERNS[focus]) {
      const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus, focusPattern };
      const combinations = quizCombinations(filter);
      assert.ok(combinations.length, focusPattern);
      const cycle = createQuestionCycle(filter);
      for (let i = 0; i < combinations.length * 4; i++) {
        const q = cycle();
        assert.ok(STRUCTURE_ITEMS.some(item => item.focus === focus && item.pattern === focusPattern && item.answer === q.answer));
        assert.ok(filter.tenses.includes(q.tense));
        assert.ok(filter.modes.includes(q.mode));
        assert.ok(filter.forms.includes(q.form));
        assert.ok(q.focused?.rows.every(row => row.detail.includes(TENSE_LABELS[q.tense])));
        assert.equal(checkAnswer(q, q.answer).correct, true, q.answer);
      }
      for (const combination of combinations) {
        const narrowed: MultiQuizFilter = { ...filter, tenses: [combination.tense], modes: [combination.mode], forms: [combination.form] };
        assert.equal(quizCombinations(narrowed).length, 1);
        const q = createQuestionCycle(narrowed)();
        assert.equal(q.tense, combination.tense);
        assert.equal(q.mode, combination.mode);
        assert.equal(q.form, combination.form);
      }
      assert.equal(quizCombinations({ ...filter, tenses: ["futurePerfect"] }).length, 0);
      assert.equal(quizCombinations({ ...filter, modes: ["passive"] }).length, 0);
      assert.equal(quizCombinations({ ...filter, forms: ["whQuestion"] }).length, 0);
      if (focus === "sentenceStructure" || focus === "thereIt") assert.equal(quizCombinations({ ...filter, focusPattern: "must" }).length, 0);
    }
  }
});

test("structure answer checking and anatomy cover every reference and supported alternative", () => {
  assert.equal(sentenceReading("the birds sing"), "dhe berdz sing");
  for (const item of STRUCTURE_ITEMS) {
    const base = buildStructureQuestion(item.focus, item.pattern, item.tense, item.mode, item.form);
    const q: Question = { ...base, answer: item.answer, focused: { ...base.focused!,
      alternatives: item.alternatives ?? [], analysis: { parts: item.parts }, explanation: item.explanation } };
    for (const answer of [item.answer, ...(item.alternatives ?? [])]) {
      assert.ok(sentenceReading(answer), answer);
      const result = checkAnswer(q, answer);
      assert.equal(result.correct, true, answer);
      const guide = sentenceGuide({ ...q, answer: result.normalizedAnswer });
      assert.equal(normalize(guide.parts.map(part => part.text).join(" ")), normalize(answer));
      assert.ok(guide.formula.length > 0);
      assert.equal(guide.reasons[0], item.explanation);
      assert.ok(guide.parts.every(part => part.role !== "Penghubung / preposisi" || part.text === "to"), answer);
    }
    assert.equal(checkAnswer(q, "").empty, true);
    assert.equal(checkAnswer(q, "Some unrelated words").correct, false);
  }
});

test("structure drills reject wrong agreement, dummy subjects and targeted adverb order", () => {
  const there = buildStructureQuestion("thereIt", "existence", "presentSimple", "nominal", "positive");
  const wrongAgreement = there.answer.includes(" is ") ? there.answer.replace(" is ", " are ") : there.answer.replace(" are ", " is ");
  assert.equal(checkAnswer(there, wrongAgreement).correct, false);
  assert.equal(checkAnswer(there, there.answer.replace("There", "It")).correct, false);
  const weather = buildStructureQuestion("thereIt", "weather", "pastSimple", "nominal", "negative");
  assert.equal(checkAnswer(weather, "It wasn't cold.").correct, true);
  const evaluation = buildStructureQuestion("thereIt", "evaluation", "presentSimple", "nominal", "positive");
  assert.equal(checkAnswer(evaluation, "It's important to practice every day.").correct, true);
  assert.equal(checkAnswer(evaluation, "It is important practise every day.").correct, false);
  const order = buildStructureQuestion("sentenceStructure", "adverbOrder", "presentSimple", "verbal", "positive");
  assert.equal(checkAnswer(order, "Every morning, Maya works quietly at home.").correct, false);
  const time = buildStructureQuestion("sentenceStructure", "timePosition", "pastSimple", "verbal", "positive");
  assert.equal(checkAnswer(time, "Yesterday they visited the museum.").correct, true);
  const clause = buildStructureQuestion("sentenceStructure", "timeClause", "pastSimple", "verbal", "positive");
  assert.deepEqual(clause.focused!.rows.map(row => row.label), ["Waktu", "Kejadian utama"]);
  assert.equal(checkAnswer(clause, "We stopped talking when the film started.").correct, true);
  assert.equal(checkAnswer(clause, "When the film started, we stopped to talk.").correct, false);
  const doubleObject = buildStructureQuestion("sentenceStructure", "svoo", "presentSimple", "verbal", "positive");
  const alternative = checkAnswer(doubleObject, "Maya gives some books to her brother.");
  assert.deepEqual(sentenceGuide({ ...doubleObject, answer: alternative.normalizedAnswer }).parts.map(part => part.role),
    ["Subjek", "Verb", "Objek langsung", "Penghubung / preposisi", "Penerima"]);
});

test("defining relative clauses distinguish optional objects from required subjects", () => {
  const object = buildStructureQuestion("relativeClause", "definingObject", "pastSimple", "nominal", "positive");
  for (const answer of ["The book that I bought was expensive.", "The book which I bought was expensive.", "The book I bought was expensive."]) {
    assert.equal(checkAnswer(object, answer).correct, true, answer);
  }
  assert.equal(checkAnswer(object, "The book bought was expensive.").correct, false);
  const subject = buildStructureQuestion("relativeClause", "definingSubject", "presentSimple", "verbal", "positive");
  assert.equal(checkAnswer(subject, "The woman calls me lives next door.").correct, false);
  assert.equal(checkAnswer(subject, "The woman that calls me lives next door.").correct, true);
  const nonDefining = buildRelativeQuestion("presentSimple", "nominal", "positive", undefined, "which");
  assert.equal(checkAnswer(nonDefining, nonDefining.answer.replace("which ", "")).correct, false);
});

test("conjunction drills preserve timing and meaning in both clause orders", () => {
  for (const { value: pattern } of STRUCTURE_PATTERNS.reasonClause) {
    const q = buildStructureQuestion("reasonClause", pattern, "pastSimple", "verbal", "positive");
    assert.equal(q.focused!.rows.length, 2);
    for (const answer of q.focused!.alternatives) assert.equal(checkAnswer(q, answer).correct, true, answer);
    const wrongConnector = pattern === "before" ? "after" : "before";
    assert.equal(checkAnswer(q, q.answer.replace(pattern, wrongConnector)).correct, false);
    if (pattern === "although") assert.equal(checkAnswer(q, "Although it rained, but Maya went out.").correct, false);
  }
});

test("new focus screens render meaningful chips, active filters and anatomy", () => {
  for (const focus of Object.keys(STRUCTURE_PATTERNS) as StructureFocus[]) {
    for (const { value: focusPattern } of STRUCTURE_PATTERNS[focus]) {
      const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus, focusPattern };
      const screen = renderToStaticMarkup(createElement(SentencePractice, { initialFilter: filter, onExplore: () => {} }));
      assert.match(screen, /Buka materi fokus latihan/);
      assert.match(screen, /Bahan kalimat/);
      assert.doesNotMatch(screen, /undefined/);
      const filters = renderToStaticMarkup(createElement(SentenceFilters, { filter, generalFilter: DEFAULT_MULTI_FILTER,
        practiceMode: "arrange", onApply: () => {}, onClose: () => {} }));
      assert.match(filters, /aria-pressed="true"/);
      assert.doesNotMatch(filters, /Kombinasi ini belum didukung/);
      const q = createQuestionCycle(filter)();
      const explanation = renderToStaticMarkup(createElement(SentenceExplanation, { question: q, solved: true, onExplore: () => {} }));
      assert.match(explanation, /Bagian kalimat/);
      assert.doesNotMatch(explanation, /Buka di Tenses Explorer/);
    }
  }
  const doubleObject = renderToStaticMarkup(createElement(SentencePractice, {
    initialFilter: { ...DEFAULT_MULTI_FILTER, focus: "sentenceStructure", focusPattern: "svoo", tenses: ["presentSimple"] }, onExplore: () => {},
  }));
  assert.match(doubleObject, />her brother<\/button>/);
  assert.match(doubleObject, />some books<\/button>/);
  assert.doesNotMatch(doubleObject, /her brother · some books/);
});

test("modal focus uses the selected pattern and forms without a tense selector", () => {
  for (const { value: modal } of MODAL_PATTERNS.filter(p => ["can", "should", "must"].includes(p.value))) {
    const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus: "modals", focusPattern: modal, tenses: [] };
    assert.equal(quizCombinations(filter).length, 3);
    assert.equal(quizCombinations({ ...filter, modes: ["nominal", "passive"] }).length, 0);
    assert.equal(quizCombinations({ ...filter, forms: ["whQuestion"] }).length, 0);
    const cycle = createQuestionCycle(filter);
    const forms = new Set<string>();
    const answers = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const q = cycle();
      forms.add(q.form);
      answers.add(q.answer);
      assert.equal(q.mode, "verbal");
      assert.equal(q.focused!.rows[0].cues.modal, modal);
      assert.equal(q.focused!.rows[0].cues.verb, q.verb!.base);
      assert.equal(q.focused!.rows[0].cues.complement, q.verb!.object);
      assert.ok(!q.focused!.rows[0].detail.includes("Present Simple"));
      assert.equal(checkAnswer(q, q.answer).correct, true);
      assert.equal(checkAnswer(q, q.answer.replace(q.verb!.base, `to ${q.verb!.base}`)).correct, false);
      assert.equal(checkAnswer(q, q.answer.replace(q.verb!.base, q.verb!.thirdSingular)).correct, false);
      if (q.form === "negative") {
        const contracted = q.answer.replace("cannot", "can't").replace("should not", "shouldn't").replace("must not", "mustn't");
        assert.equal(checkAnswer(q, contracted).correct, true);
      }
    }
    assert.equal(forms.size, 3);
    assert.ok(answers.size > 10);
  }
});

test("modal clauses keep V1, invert directly and distinguish inability, advice and prohibition", () => {
  const original = Math.random;
  Math.random = () => 0;
  try {
    assert.equal(buildModalQuestion("positive", "can").answer, "I can play football now.");
    const cannot = buildModalQuestion("negative", "can");
    assert.equal(cannot.answer, "I cannot play football now.");
    assert.equal(checkAnswer(cannot, "I can not play football now.").correct, true);
    assert.match(cannot.focused!.instruction, /Ketidakmampuan/);
    assert.equal(buildModalQuestion("yesNoQuestion", "can").answer, "Can I play football now?");
    const advice = buildModalQuestion("negative", "should");
    assert.equal(advice.answer, "I should not study English now.");
    assert.match(advice.focused!.instruction, /sebaiknya tidak/);
    const prohibition = buildModalQuestion("negative", "must");
    assert.equal(prohibition.answer, "I must not study English now.");
    assert.match(prohibition.focused!.instruction, /tidak boleh, bukan tidak perlu/);
    assert.equal(checkAnswer(prohibition, "I do not have to study English now.").correct, false);
    const question = buildModalQuestion("yesNoQuestion", "should");
    assert.equal(question.answer, "Should I study English now?");
    assert.equal(checkAnswer(question, "Do I should study English now?").correct, false);
    assert.equal(checkAnswer(question, "Must I study English now?").correct, false);
    assert.throws(() => buildModalQuestion("whQuestion", "can"), RangeError);
  } finally {
    Math.random = original;
  }
});

test("modal function/time filters cover only compatible patterns and cycle through all supported forms", () => {
  for (const fn of MODAL_FUNCTIONS) for (const time of MODAL_TIMES) {
    const selection = { modalFunction: fn.value, modalTime: time.value };
    const patterns = modalPatterns(selection);
    const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus: "modals", ...selection };
    const combinations = quizCombinations(filter);
    assert.equal(combinations.length, patterns.reduce((n, p) => n + p.forms.length, 0));
    if (fn.value === "deduction" && time.value === "future") {
      assert.equal(combinations.length, 0);
      assert.throws(() => createQuestionCycle(filter), RangeError);
      continue;
    }
    assert.ok(combinations.length);
    const seen = new Set<string>();
    const cycle = createQuestionCycle(filter);
    for (let i = 0; i < combinations.length; i++) {
      const q = cycle();
      const detail = q.focused!.rows[0].detail;
      const p = patterns.find(item => detail.includes(` · ${item.label} · `))!;
      assert.ok(p, detail);
      assert.ok(p.forms.includes(q.form));
      assert.ok(detail.includes(fn.label) && detail.includes(time.label), detail);
      assert.equal(q.tense, time.value === "past" ? "pastSimple" : time.value === "future" ? "futureSimple" : "presentSimple");
      assert.equal(checkAnswer(q, q.answer).correct, true);
      seen.add(`${p.value}/${q.form}`);
    }
    assert.equal(seen.size, combinations.length);
  }
  for (const p of MODAL_PATTERNS) {
    const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus: "modals", modalPattern: p.value };
    assert.equal(quizCombinations(filter).length, p.forms.length);
    for (const form of ["positive", "negative", "yesNoQuestion", "whQuestion"] as SentenceForm[]) {
      if (!p.forms.includes(form)) {
        assert.throws(() => buildModalQuestion(form, p.value), RangeError);
        assert.equal(quizCombinations({ ...filter, forms: [form] }).length, 0);
      } else {
        for (let i = 0; i < 8; i++) {
          const q = buildModalQuestion(form, p.value);
          assert.equal(checkAnswer(q, q.answer).correct, true);
          assert.equal(checkAnswer(q, q.answer.replace(q.timeSignal!, "last century")).correct, false);
        }
      }
    }
  }
  assert.deepEqual(modalForms({ modalPattern: "mustHave" }), ["positive"]);
  assert.deepEqual(modalForms({ modalPattern: "cannotHave" }), ["negative"]);
  assert.deepEqual(modalForms({ modalPattern: "couldPermission" }), ["yesNoQuestion"]);
  assert.equal(modalSummary({ modalFunction: "obligation", modalTime: "past", modalPattern: "hadTo" }), "Kewajiban · Masa lalu · had to");
});

test("modal time structures handle have to, be able/allowed to and perfect infinitives", () => {
  const original = Math.random;
  Math.random = () => 0;
  try {
    for (const [pattern, form, expected] of [
      ["hadTo", "positive", "I had to study English yesterday."],
      ["hadTo", "negative", "I did not have to study English yesterday."],
      ["hadTo", "yesNoQuestion", "Did I have to study English yesterday?"],
      ["willHaveTo", "negative", "I will not have to study English tomorrow."],
      ["willHaveTo", "yesNoQuestion", "Will I have to study English tomorrow?"],
      ["beAble", "positive", "I am able to play football now."],
      ["wasAble", "positive", "I was able to play football yesterday."],
      ["willAble", "negative", "I will not be able to play football tomorrow."],
      ["willAble", "yesNoQuestion", "Will I be able to play football tomorrow?"],
      ["wasAllowed", "positive", "I was allowed to open the door yesterday."],
      ["willAllowed", "negative", "I will not be allowed to open the door tomorrow."],
      ["couldPermission", "yesNoQuestion", "Could I open the door now?"],
      ["shouldHave", "positive", "I should have studied English yesterday."],
      ["shouldHave", "negative", "I should not have studied English yesterday."],
      ["shouldHave", "yesNoQuestion", "Should I have studied English yesterday?"],
      ["mustHave", "positive", "I must have known him yesterday."],
      ["cannotHave", "negative", "I cannot have known him yesterday."],
      ["mightHave", "negative", "I might not have known him yesterday."],
    ] as const) {
      const q = buildModalQuestion(form, pattern);
      assert.equal(q.answer, expected);
      assert.equal(checkAnswer(q, expected).correct, true);
    }
    const past = buildModalQuestion("positive", "mustHave");
    assert.equal(checkAnswer(past, "I must have knew him yesterday.").correct, false);
    assert.equal(checkAnswer(past, "I must has known him yesterday.").correct, false);
    assert.match(past.focused!.instruction, /kesimpulan kuat.*bukan kewajiban/);
    const unnecessary = buildModalQuestion("negative", "hadTo");
    assert.match(unnecessary.focused!.instruction, /tidak perlu, bukan tidak boleh/);
    assert.equal(checkAnswer(unnecessary, "I must not study English yesterday.").correct, false);
    assert.equal(checkAnswer(unnecessary, "I didn't have to study English yesterday.").correct, true);
    assert.equal(checkAnswer(unnecessary, "Yesterday, I didn't have to study English.").correct, true);
    const impossible = buildModalQuestion("negative", "cannotHave");
    assert.equal(checkAnswer(impossible, "I can't have known him yesterday.").correct, true);
    assert.equal(checkAnswer(impossible, "I might not have known him yesterday.").correct, false);
    assert.equal(checkAnswer(buildModalQuestion("negative", "mightHave"), "I mightn't have known him yesterday.").correct, true);
    assert.equal(checkAnswer(buildModalQuestion("positive", "mayHave"), "I must have known him yesterday.").correct, false);
    Math.random = () => 0.65;
    assert.match(buildModalQuestion("positive", "haveTo").answer, /^She has to /);
    assert.match(buildModalQuestion("negative", "haveTo").answer, /^She does not have to /);
    assert.match(buildModalQuestion("yesNoQuestion", "haveTo").answer, /^Does she have to /);
    assert.match(buildModalQuestion("positive", "wasAble").answer, /^She was able to /);
    Math.random = () => 0.3;
    assert.match(buildModalQuestion("positive", "wasAllowed").answer, /^We were allowed to /);
  } finally {
    Math.random = original;
  }
});

test("frequency focus honors supported filters and cycles through every combination", () => {
  const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus: "frequencyAdverbs", focusPattern: "often" };
  const combinations = quizCombinations(filter);
  assert.equal(combinations.length, 36);
  assert.equal(quizCombinations({ ...filter, modes: ["passive"] }).length, 0);
  assert.equal(quizCombinations({ ...filter, forms: ["whQuestion"] }).length, 0);
  assert.equal(quizCombinations({ ...filter, tenses: ["presentContinuous"] }).length, 0);
  const cycle = createQuestionCycle(filter);
  const seen = new Set<string>();
  for (let i = 0; i < combinations.length; i++) {
    const q = cycle();
    seen.add(`${q.tense}/${q.mode}/${q.form}`);
    assert.ok(FREQUENCY_TENSES.includes(q.tense));
    assert.equal(q.focused?.rows[0].cues.time, "often");
    assert.match(q.focused!.rows[0].detail, new RegExp(TENSE_LABELS[q.tense]));
    assert.equal(checkAnswer(q, q.answer).correct, true);
    assert.equal(checkAnswer(q, q.answer.replace(/often/g, "always")).correct, false);
    assert.equal(checkAnswer(q, q.answer.replace(/often /g, "")).correct, false);
    for (const alternative of q.focused!.alternatives) assert.equal(checkAnswer(q, alternative).correct, true);
  }
  assert.equal(seen.size, 36);
});

test("frequency adverbs keep agreement, auxiliary placement and negative scope", () => {
  const original = Math.random;
  Math.random = () => 0;
  try {
    const make = (tense: Tense, mode: Mode, form: SentenceForm, adverb = "usually") => buildFrequencyQuestion(tense, mode, form, adverb);
    assert.equal(make("presentSimple", "verbal", "positive").answer, "I usually play football.");
    assert.equal(make("presentSimple", "nominal", "positive").answer, "I am usually careful.");
    assert.equal(make("presentPerfect", "verbal", "positive", "often").answer, "I have often played football.");
    assert.equal(make("pastSimple", "verbal", "yesNoQuestion").answer, "Did I usually play football?");
    assert.equal(make("futurePerfect", "verbal", "positive").answer, "I will usually have played football.");
    const negative = make("presentSimple", "verbal", "negative", "always");
    assert.equal(negative.answer, "I do not always play football.");
    assert.equal(checkAnswer(negative, "I don't always play football.").correct, true);
    assert.equal(checkAnswer(negative, "I always do not play football.").correct, false);
    const positive = make("presentSimple", "verbal", "positive");
    assert.equal(checkAnswer(positive, "Usually, I play football.").correct, true);
    assert.equal(checkAnswer(positive, "Usually, I plays football.").correct, false);
    const always = make("presentSimple", "verbal", "positive", "always");
    assert.equal(checkAnswer(always, "Always I play football.").correct, false);
    Math.random = () => 0.65;
    assert.equal(make("presentSimple", "verbal", "positive").answer, "She usually eats breakfast.");
    assert.equal(make("presentSimple", "verbal", "yesNoQuestion").answer, "Does she usually eat breakfast?");
    for (const adverb of FREQUENCY_ADVERBS) {
      assert.equal(make("pastPerfect", "nominal", "negative", adverb).focused!.rows[0].cues.time, adverb);
    }
  } finally {
    Math.random = original;
  }
});

test("indefinite person subjects use singular agreement and translate equivalent forms", () => {
  const work = VERBS.find(item => item.base === "work")!;
  const equivalents: Record<string, string> = {
    everyone: "everybody", everybody: "everyone", someone: "somebody", somebody: "someone",
    anyone: "anybody", anybody: "anyone", nobody: "no one", "no one": "nobody",
  };
  for (const text of INDEFINITE_PERSONS) {
    const subject = SUBJECTS.find(item => item.text === text)!;
    assert.equal(subject.number, "singular");
    assert.equal(subject.person, 3);
    const form = text === "anyone" || text === "anybody" ? "yesNoQuestion" : "positive";
    const answer = conjugateVerbal("presentSimple", subject, work, form);
    const q: Question = { subject, verb: work, tense: "presentSimple", mode: "verbal", form, answer };
    assert.match(answer, form === "yesNoQuestion" ? /^Does / : /works/i);
    assert.ok(sentenceTranslation(q));
    assert.ok(checkTranslationAnswer(q, answer.replace(new RegExp(text, "i"), equivalents[text])).correct);
    if (text === "nobody" || text === "no one") assert.equal(subjectFitsForm(subject, "negative"), false);
    if (text === "anyone" || text === "anybody") assert.equal(subjectFitsForm(subject, "positive"), false);
  }
  const everyone = SUBJECTS.find(subject => subject.text === "everyone")!;
  const negative: Question = { subject: everyone, verb: work, tense: "presentSimple", mode: "verbal",
    form: "negative", answer: conjugateVerbal("presentSimple", everyone, work, "negative") };
  assert.match(sentenceTranslation(negative)!.text, /^Tidak semua orang/);
});

test("focused quantifier and conditional cycles keep their pattern and accept supported answers", () => {
  for (const focus of ["quantifiers", "conditionals"] as const) {
    for (const pattern of FOCUS_PATTERNS[focus]) {
      const cycle = createQuestionCycle({ ...DEFAULT_MULTI_FILTER, focus, focusPattern: pattern.value });
      for (let i = 0; i < 12; i++) {
        const q = cycle();
        assert.ok(q.focused?.rows[0].detail.startsWith(pattern.value));
        assert.ok(checkAnswer(q, q.answer).correct);
        for (const alternative of q.focused?.alternatives ?? []) assert.ok(checkAnswer(q, alternative).correct);
        assert.equal(checkAnswer(q, "incorrect answer").correct, false);
      }
    }
  }
});

test("relative clause focus respects the requested pronoun", () => {
  for (const pronoun of ["who", "which"] as const) {
    const cycle = createQuestionCycle({ ...DEFAULT_MULTI_FILTER, focus: "relativeClause", focusPattern: pronoun });
    for (let i = 0; i < 50; i++) {
      const question = cycle();
      assert.equal(question.relativeClause?.pronoun, pronoun);
      assert.ok(checkAnswer(question, question.answer).correct);
    }
  }
});

test("quantifier filters generate every supported tense, sentence type and form", () => {
  for (const tense of ["presentSimple", "pastSimple", "futureSimple"] as const) {
    for (const mode of ["verbal", "nominal", "passive"] as const) {
      for (const form of ["positive", "negative", "yesNoQuestion"] as const) {
        const cycle = createQuestionCycle({ ...DEFAULT_MULTI_FILTER, focus: "quantifiers", focusPattern: "many",
          tenses: [tense], modes: [mode], forms: [form] });
        const q = cycle();
        assert.equal(q.tense, tense);
        assert.equal(q.mode, mode);
        assert.equal(q.form, form);
        assert.match(q.answer, /many (books|chairs|emails|apples)/i);
        const phrase = q.answer.match(/many (?:books|chairs|emails|apples)/i)![0].toLowerCase();
        assert.equal(q.focused?.rows[0].cues.subject, mode === "verbal" ? q.subject.text : phrase);
        if (mode === "verbal") assert.equal(q.focused?.rows[0].cues.complement, phrase);
        assert.ok(q.focused?.rows[0].cues.verb);
        assert.match(q.focused!.rows[0].detail, /Positive|Negative|Yes\/No/);
        assert.ok(checkAnswer(q, q.answer).correct);
        if (form === "negative") assert.match(q.answer, /\bnot\b/i);
        if (form === "yesNoQuestion") assert.ok(q.answer.endsWith("?"));
      }
    }
  }
  assert.equal(quizCombinations({ ...DEFAULT_MULTI_FILTER, focus: "quantifiers",
    tenses: ["presentContinuous"] }).length, 0);
});

test("conditional pattern and form filters keep both clause orders", () => {
  for (const pattern of ["zero", "first", "second", "third"] as const) {
    for (const form of ["positive", "negative", "yesNoQuestion"] as const) {
      const cycle = createQuestionCycle({ ...DEFAULT_MULTI_FILTER, focus: "conditionals",
        focusPattern: pattern, modes: ["verbal"], forms: [form] });
      const q = cycle();
      assert.equal(q.form, form);
      assert.ok(q.focused?.rows[0].detail.startsWith(`${pattern} · `));
      assert.deepEqual(q.focused?.rows.map(row => row.label), ["Syarat", "Hasil"]);
      assert.equal(q.focused?.rows[0].cues.wh, "if");
      assert.ok(q.focused?.rows.every(row => row.cues.subject && row.cues.verb));
      assert.ok(checkAnswer(q, q.answer).correct);
      for (const alternative of q.focused?.alternatives ?? []) assert.ok(checkAnswer(q, alternative).correct);
      if (form === "negative") assert.match(q.answer, /\bnot\b/i);
      if (form === "yesNoQuestion") assert.ok(q.answer.endsWith("?"));
    }
  }
});

function withRandom<T>(value: number | number[], build: () => T): T {
  const original = Math.random;
  let index = 0;
  Math.random = () => Array.isArray(value) ? value[index++ % value.length] : value;
  try { return build(); } finally { Math.random = original; }
}

test("settings presets and grouped focus changes preserve supported drills and the general selection", () => {
  assert.deepEqual(STARTER_SENTENCE_FILTER.tenses, ["presentSimple"]);
  assert.deepEqual(STARTER_SENTENCE_FILTER.forms, ["positive"]);
  assert.deepEqual(SENTENCE_PRESETS.find(p => p.id === "everyday")!.filter.tenses,
    ["presentSimple", "pastSimple", "presentContinuous", "futureSimple"]);
  const focuses = SENTENCE_FOCUS_GROUPS.flatMap(group => group.items.map(item => item.value));
  assert.equal(focuses.length, 31);
  assert.equal(new Set(focuses).size, 31);
  const custom: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, tenses: ["pastSimple"], modes: ["passive"], forms: ["whQuestion"] };
  for (const preset of SENTENCE_PRESETS) {
    assert.equal(matchingSentencePreset(preset.filter)?.id, preset.id);
    assert.equal(matchingSentencePreset({ ...preset.filter, tenses: [...preset.filter.tenses].reverse() })?.id, preset.id);
    const copied = copySentenceFilter(preset.filter);
    copied.tenses.length = 0;
    assert.ok(preset.filter.tenses.length);
    const combinations = quizCombinations(preset.filter);
    assert.ok(combinations.length);
    const cycle = createQuestionCycle(preset.filter);
    for (const _ of combinations) {
      const q = cycle();
      assert.ok(preset.filter.tenses.includes(q.tense));
      assert.ok(preset.filter.modes.includes(q.mode));
      assert.ok(preset.filter.forms.includes(q.form));
      assert.ok(checkAnswer(q, q.answer).correct);
    }
    for (const from of focuses) {
      const current = selectSentenceFocus(preset.filter, preset.filter, from);
      for (const to of focuses) {
        const next = selectSentenceFocus(current, custom, to);
        assert.ok(quizCombinations(next).length, `${from} -> ${to}`);
        const q = createQuestionCycle(next)();
        assert.ok(checkAnswer(q, q.answer).correct, `${from} -> ${to}: ${q.answer}`);
        if (!to) {
          assert.deepEqual(next.tenses, custom.tenses);
          assert.deepEqual(next.modes, custom.modes);
          assert.deepEqual(next.forms, custom.forms);
          assert.equal(next.focusPattern, undefined);
        }
      }
    }
  }
  assert.equal(matchingSentencePreset(custom), undefined);
  assert.equal(matchingSentencePreset({ ...STARTER_SENTENCE_FILTER, focus: "conditionals" }), undefined);
});

test("settings replace home shortcuts and keep presets and extra modes inside the dialog", () => {
  const page = renderToStaticMarkup(createElement(SentencePractice, { onExplore() {} }));
  assert.doesNotMatch(page, /Mulai dari dasar|Latihan campuran|Mode ·/);
  assert.match(page, /Pengaturan latihan/);
  assert.doesNotMatch(page, /Paket latihan|Sehari-hari|Bantuan &amp; latihan lainnya/);
  const general = renderToStaticMarkup(createElement(SentenceFilters, {
    filter: STARTER_SENTENCE_FILTER, generalFilter: STARTER_SENTENCE_FILTER, practiceMode: "arrange", onClose() {}, onApply() {},
  }));
  assert.match(general, /aria-label="Pengaturan latihan"/);
  assert.doesNotMatch(general, /class="topics-filter-group/);
  assert.match(general, /Paket latihan/);
  assert.match(general, /Sehari-hari/);
  assert.match(general, /Lebih lengkap/);
  assert.match(general, /Sembunyikan nama tense/);
  assert.match(general, /<details class="sentence-extra-settings"><summary>Bantuan/);
  const specialized = renderToStaticMarkup(createElement(SentenceFilters, {
    filter: selectSentenceFocus(STARTER_SENTENCE_FILTER, STARTER_SENTENCE_FILTER, "conditionals"),
    generalFilter: STARTER_SENTENCE_FILTER, practiceMode: "arrange", onClose() {}, onApply() {},
  }));
  for (const group of SENTENCE_FOCUS_GROUPS) assert.ok(specialized.includes(group.label.replaceAll("&", "&amp;")));
  assert.match(specialized, /Cari topik grammar/);
  assert.doesNotMatch(specialized, /Paket latihan|Sembunyikan nama tense|Terjemahkan/);
});

test("context mode hides tense and sentence type while retaining the required sentence form", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: () => "context" } });
  try {
    for (const mode of ["verbal", "nominal", "passive"] as const) {
      const page = renderToStaticMarkup(createElement(SentencePractice, { onExplore() {},
        initialFilter: { tenses: ["presentSimple"], modes: [mode], forms: ["positive"], includeRare: false } }));
      assert.match(page, /tense dan jenis kalimat disembunyikan/);
      assert.doesNotMatch(page, /tag-mode/);
      assert.match(page, /tag-form/);
      assert.doesNotMatch(page, /class="tag tag-tense/);
      assert.match(page, /Situasi:/);
    }
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
});

test("desktop settings expose every focus inline and preserve the supported sentence choices", () => {
  for (const { value: focus } of SENTENCE_FOCUS_GROUPS.flatMap(group => group.items)) {
    const filter = selectSentenceFocus(STARTER_SENTENCE_FILTER, STARTER_SENTENCE_FILTER, focus);
    const markup = renderToStaticMarkup(createElement(SentenceFilters, {
      filter, generalFilter: STARTER_SENTENCE_FILTER, practiceMode: "arrange", variant: "sidebar",
      onClose() {}, onApply() {},
    }));
    assert.match(markup, /<aside class="sentence-settings-sidebar" aria-labelledby="sentence-settings-title"/);
    assert.match(markup, /<select aria-label="Fokus latihan"/);
    assert.ok(markup.includes(`<option value="${focus ?? "general"}" selected=""`), String(focus));
    assert.doesNotMatch(markup, /role="dialog"|aria-modal|>Terapkan<|sheet-backdrop/);
    assert.match(markup, /Pilihan langsung diterapkan ke soal/);
    assert.match(markup, /title="Reset ke paket Dasar"[^>]*>Reset<\/button>/);
    assert.match(markup, /class="sentence-filter-section" open=""><summary>Jenis kalimat<\/summary>/);
    assert.ok(quizCombinations(filter).length, String(focus));
    if (focus !== "questions") for (const form of filter.forms) {
      assert.ok(markup.includes(FORM_LABELS[form]), `${focus}: ${form}`);
    }
    if (focus === "modals") {
      assert.match(markup, /Fungsi modal/);
      assert.doesNotMatch(markup, /class="sentence-tense-picker"/);
    }
    if (!focus) {
      assert.match(markup, /role="radiogroup" aria-label="Paket latihan"/);
      assert.match(markup, /class="sentence-tense-section" open=""/);
    }
  }
});

test("compact preset radios identify a single package and leave custom combinations unselected", () => {
  const filters = [...SENTENCE_PRESETS.map(preset => preset.filter), {
    ...STARTER_SENTENCE_FILTER, forms: ["negative"] as SentenceForm[],
  }];
  for (const filter of filters) {
    const markup = renderToStaticMarkup(createElement(SentenceFilters, {
      filter, generalFilter: filter, practiceMode: "arrange", variant: "sidebar", onClose() {}, onApply() {},
    }));
    const group = markup.match(/<div class="sentence-preset-options"[\s\S]*?<\/div>/)?.[0];
    assert.ok(group);
    const inputs = group.match(/<input\b[^>]*>/g) ?? [];
    assert.equal(inputs.length, SENTENCE_PRESETS.length);
    assert.ok(inputs.every(input => input.includes('type="radio"')));
    assert.equal(new Set(inputs.map(input => input.match(/name="([^"]+)"/)?.[1])).size, 1);
    const selected = inputs.filter(input => input.includes('checked=""'));
    const preset = matchingSentencePreset(filter);
    assert.equal(selected.length, preset ? 1 : 0);
    if (preset) assert.ok(selected[0].includes(`value="${preset.id}"`));
    assert.match(markup, /class="sentence-mode-options"/);
  }
});

test("SentenceSidebar groups all 30 topics and separates tense and mixed practice from exercise type", () => {
  const allItems = SENTENCE_FOCUS_GROUPS.flatMap(group => group.items);
  for (const item of allItems) {
    assert.ok(item.sublabel.length > 5, item.label);
    const filter = selectSentenceFocus(STARTER_SENTENCE_FILTER, STARTER_SENTENCE_FILTER, item.value);
    const html = renderToStaticMarkup(createElement(SentenceSidebar, {
      filter,
      generalFilter: STARTER_SENTENCE_FILTER,
      practiceMode: "arrange",
      summaryText: "Ringkasan filter",
      onSelect() {},
      onOpenSettings() {},
    }));
    assert.match(html, /class="sentence-settings-sidebar sentence-nav-sidebar"/);
    assert.match(html, /Atur pola &amp; filter…/);
    assert.match(html, /Cari topik grammar/);
    assert.equal((html.match(/class="topics-filter-group/g) ?? []).length, item.value ? 8 : 0);
    assert.match(html, /Latihan Tense/);
    assert.match(html, /Topik Grammar/);
    const inputs = html.match(/<input\b[^>]*>/g) ?? [];
    assert.ok(inputs.some(tag => tag.includes(`value="${item.value ? topicForSentenceFocus(item.value) : "general"}"`) && tag.includes('checked=""')), item.label);
    const mainName = inputs.find(tag => tag.includes('value="general"'))!.match(/name="([^"]+)"/)![1];
    assert.equal(inputs.filter(tag => tag.includes(`name="${mainName}"`)).length, item.value ? 33 : 3);
    if (!item.value) {
      assert.match(html, /Paket cepat/);
      assert.doesNotMatch(html, />Reset<\/button>/);
    } else {
      assert.doesNotMatch(html, /Paket cepat/);
      assert.match(html, />Reset<\/button>/);
    }
  }
});

test("time and place prepositions match raw cues, tense, and supported positions", () => {
  const at = ["7 a.m.", "9 p.m.", "noon", "midnight"];
  const on = ["Mondays", "Friday mornings", "Monday", "May 20"];
  const inside = ["March", "July", "the morning", "the afternoon", "the evening", "2020"];
  const bare = ["today", "this week", "every Monday", "every evening", "yesterday", "last night", "last week", "tomorrow", "next Monday", "next year"];
  const placeAt = ["the bus stop", "the station", "the entrance", "the office"];
  const placeOn = ["the second floor", "the table", "the desk", "the shelf"];
  const placeIn = ["the library", "the kitchen", "Jakarta", "the park"];
  const seen = new Set<string>();
  for (const { value: pattern } of TIME_PREPOSITION_PATTERNS.slice(0, 7)) {
    const isPlacePattern = pattern.startsWith("place");
    for (const tense of TIME_PREPOSITION_TENSES.filter(t => t !== "presentPerfect")) {
      for (const form of TIME_PREPOSITION_FORMS) {
        const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus: "timePrepositions", focusPattern: pattern,
          tenses: [tense], modes: ["verbal"], forms: [form] };
        assert.equal(quizCombinations(filter).length, 1);
        const fromCycle = createQuestionCycle(filter)();
        assert.equal(fromCycle.tense, tense);
        assert.equal(fromCycle.form, form);
        assert.equal(fromCycle.mode, "verbal");
        for (let i = 0; i < 48; i++) {
          const q = withRandom(i / 48, () => buildTimePrepositionQuestion(tense, form, pattern));
          const raw = isPlacePattern ? q.focused!.rows[0].cues.place! : q.focused!.rows[0].cues.time!;
          seen.add(raw);
          if (isPlacePattern) {
            const prep = placeAt.includes(raw) ? "at" : placeOn.includes(raw) ? "on" : placeIn.includes(raw) ? "in" : "";
            assert.ok(prep, raw);
            assert.equal(pattern, prep === "at" ? "placeAt" : prep === "on" ? "placeOn" : "placeIn");
            assert.equal(q.focused!.alternatives.length, 0);
            const phrase = `${prep} ${raw}`;
            assert.equal(checkAnswer(q, q.answer).correct, true, q.answer);
            const wrongPhrase = `${prep === "at" ? "on" : prep === "on" ? "in" : "at"} ${raw}`;
            assert.equal(checkAnswer(q, q.answer.replace(phrase, wrongPhrase)).correct, false);
            const guide = sentenceGuide(q);
            assert.equal(normalize(guide.parts.map(part => part.text).join(" ")), normalize(q.answer));
            assert.ok(guide.parts.some(part => part.role === "Keterangan tempat"));
          } else {
            const prep = at.includes(raw) ? "at" : on.includes(raw) ? "on" : inside.includes(raw) ? "in" : "";
            assert.ok(prep || bare.includes(raw), raw);
            assert.equal(pattern, prep === "at" ? "timeClock" : prep === "on" ? "timeDay" : prep === "in" ? "timePeriod" : "timeBare");
            assert.equal(q.timeSignal, prep ? `${prep} ${raw}` : raw);
            if (["yesterday", "last night", "last week", "2020"].includes(raw)) assert.equal(tense, "pastSimple");
            if (["tomorrow", "next Monday", "next year"].includes(raw)) assert.equal(tense, "futureSimple");
            if (["every Monday", "every evening", "Mondays", "Friday mornings"].includes(raw)) assert.equal(tense, "presentSimple");
            assert.ok(q.focused!.rows[0].detail.includes(TENSE_LABELS[tense]));
            assert.equal(checkAnswer(q, q.answer).correct, true, q.answer);
            const wrongPhrase = `${prep === "at" ? "on" : prep === "on" ? "in" : "at"} ${raw}`;
            const wrong = q.answer.replace(q.timeSignal!, wrongPhrase);
            assert.equal(checkAnswer(q, wrong).correct, false, wrong);
            if (prep) assert.equal(checkAnswer(q, q.answer.replace(q.timeSignal!, raw)).correct, false);
            for (const answer of [q.answer, ...q.focused!.alternatives]) {
              assert.equal(checkAnswer(q, answer).correct, true, answer);
              const guide = sentenceGuide({ ...q, answer });
              assert.equal(normalize(guide.parts.map(part => part.text).join(" ")), normalize(answer));
              assert.ok(guide.parts.every(part => part.role !== "Penghubung / preposisi"), answer);
              assert.ok(guide.parts.some(part => part.role === "Keterangan waktu"));
            }
          }
          if (form === "negative") {
            const contracted = q.answer.replace(/does not/i, "doesn't").replace(/do not/i, "don't")
              .replace(/did not/i, "didn't").replace(/will not/i, "won't");
            assert.ok(checkAnswer(q, contracted).correct, contracted);
          }
        }
      }
    }
  }
  assert.equal(seen.size, 36);
  const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus: "timePrepositions" };
  const cycle = createQuestionCycle(filter);
  assert.equal(quizCombinations(filter).length, 12);
  assert.equal(new Set(Array.from({ length: 9 }, () => {
    const q = cycle(); return `${q.tense}:${q.form}`;
  })).size, 9);
  const single = createQuestionCycle({ ...filter, focusPattern: "timeBare", tenses: ["pastSimple"], forms: ["positive"] });
  assert.notEqual(withRandom(0, single).answer, withRandom(0, single).answer);
  for (const patch of [{ modes: ["nominal"] }, { modes: ["passive"] }, { forms: ["whQuestion"] },
    { tenses: ["pastPerfect"] }, { focusPattern: "many" }]) {
    const narrowed = { ...filter, ...patch } as MultiQuizFilter;
    assert.equal(quizCombinations(narrowed).length, 0);
    assert.throws(() => createQuestionCycle(narrowed), RangeError);
  }
  assert.throws(() => buildTimePrepositionQuestion("presentContinuous", "positive"), RangeError);
  assert.throws(() => buildTimePrepositionQuestion("presentSimple", "whQuestion"), RangeError);
  assert.throws(() => buildTimePrepositionQuestion("presentSimple", "positive", "many"), RangeError);
});

test("dependent prepositions hide the preposition, check each word pair, and moved out of Prepositions", () => {
  const entries = dependentPrepositionEntries();
  assert.ok(entries.length >= 40);
  for (const pattern of DEPENDENT_PREPOSITION_PATTERNS) {
    assert.ok(entries.filter(e => e.pattern === pattern.value).length >= 6, pattern.value);
  }
  for (const entry of entries) {
    for (const tense of entry.tenses ?? DEPENDENT_PREPOSITION_TENSES) {
      for (const form of entry.forms ?? DEPENDENT_PREPOSITION_FORMS) {
        assert.ok(supportsDependentPreposition(entry.pattern, tense, form));
      }
    }
  }
  for (const pattern of DEPENDENT_PREPOSITION_PATTERNS) {
    for (const tense of DEPENDENT_PREPOSITION_TENSES) for (const form of DEPENDENT_PREPOSITION_FORMS) {
      if (!supportsDependentPreposition(pattern.value, tense, form)) continue;
      for (let i = 0; i < 10; i++) {
        const q = buildDependentPrepositionQuestion(tense, form, pattern.value);
        const entry = entries.find(e => q.answer.includes(`${e.preposition} ${e.complement}`) && q.answer.toLowerCase().startsWith(form === "positive" || form === "negative" ? e.subject.toLowerCase() : ""))!;
        assert.ok(entry, q.answer);
        assert.equal(checkAnswer(q, q.answer).correct, true, q.answer);
        for (const alternative of q.focused!.alternatives) assert.equal(checkAnswer(q, alternative).correct, true, alternative);
        // A wrong preposition must fail, and the cue must not reveal the expected one.
        const wrong = entry.preposition === "for" ? "of" : "for";
        assert.equal(checkAnswer(q, q.answer.replace(` ${entry.preposition} ${entry.complement}`, ` ${wrong} ${entry.complement}`)).correct, false, q.answer);
        const cueText = q.focused!.rows[0].cues.parts!.map(p => p.text).join(" ");
        if (!entry.choices) assert.doesNotMatch(cueText, new RegExp(`\\b${entry.preposition}\\b`), cueText);
        assert.doesNotMatch(q.focused!.instruction, new RegExp(`\\b${entry.word} ${entry.preposition}\\b`));
        assert.ok(sentenceReading(q.answer, q), q.answer);
      }
    }
  }
  assert.ok(!TIME_PREPOSITION_PATTERNS.some(p => p.value.startsWith("dep")));
  assert.equal(hasFillInExercises("dependentPrepositions"), false);
  for (const locale of ["id", "en"] as const) {
    const guide = getBasicsTopicGuide("dependentPrepositions", locale);
    assert.equal(guide.rules.length, 6);
    for (const pattern of DEPENDENT_PREPOSITION_PATTERNS) {
      assert.ok(matchingGuideRuleIndices("dependentPrepositions", pattern.value, guide.rules).length, `${locale}:${pattern.value}`);
    }
  }
});

test("preposition uses and fixed phrases generate supported sentences", () => {
  const patterns = [
    ["meansBy", "by"], ["meansWith", "with"], ["purposeFor", "for"],
    ["relationOf", "of"], ["relationFrom", "from"], ["phraseHome", "at"],
    ["phraseWork", "at"], ["phraseOnTime", "on"], ["phraseAdvance", "in"],
    ["phraseMistake", "by"], ["phraseFront", "in front of"],
  ];
  for (const [pattern, preposition] of patterns) {
    for (const tense of ["presentSimple", "pastSimple", "futureSimple"] as const) {
      for (const form of TIME_PREPOSITION_FORMS) {
        for (const random of [0, 0.99]) {
          const question = withRandom(random, () => buildTimePrepositionQuestion(tense, form, pattern));
          const cue = question.focused!.rows[0].cues.objectComplement!;
          const phrase = `${preposition} ${cue}`;
          assert.ok(question.answer.includes(phrase), question.answer);
          assert.equal(checkAnswer(question, question.answer).correct, true);
          assert.equal(checkAnswer(question, question.answer.replace(phrase, `without ${cue}`)).correct, false);
          assert.ok(sentenceReading(question.answer, question), question.answer);
        }
      }
    }
  }
});

test("time-preposition UI hides the preposition in cues and keeps meaningful phrases intact", () => {
  const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus: "timePrepositions", focusPattern: "timeDay",
    tenses: ["pastSimple"], forms: ["positive"], modes: ["verbal"] };
  const q = withRandom(0, () => buildTimePrepositionQuestion("pastSimple", "positive", "timeDay"));
  assert.equal(q.answer, "I worked on Monday.");
  assert.ok(q.focused!.alternatives.includes("On Monday, I worked."));
  const page = withRandom(0, () => renderToStaticMarkup(createElement(SentencePractice, { initialFilter: filter, onExplore() {} })));
  assert.match(page, /class="chip chip-time">Monday<\/button>/);
  assert.doesNotMatch(page, /class="chip chip-time">on Monday<\/button>/);
  assert.match(page, /Preposisi waktu/);
  assert.match(page, /Waktu · hari &amp; tanggal/);
  assert.doesNotMatch(page, /timeDay/);
  const markup = renderToStaticMarkup(createElement(SentenceFilters, {
    filter, generalFilter: DEFAULT_MULTI_FILTER, practiceMode: "arrange", onClose() {}, onApply() {},
  }));
  assert.match(markup, /Waktu · jam &amp; titik/);
  assert.match(markup, /Waktu · tanpa preposisi/);
  assert.match(markup, /Tempat · titik &amp; lokasi/);
  assert.match(markup.match(/<button\b[^>]*>Nominal[^<]*<\/button>/)![0], /disabled/);
  assert.match(markup.match(/<button\b[^>]*>WH[^<]*<\/button>/)![0], /disabled/);
  const future = withRandom(0.99, () => buildTimePrepositionQuestion("futureSimple", "yesNoQuestion", "timeBare"));
  assert.equal(future.focused!.rows[0].cues.time, "next year");
  assert.ok(checkAnswer(future, future.focused!.alternatives[0]).correct);
});

test("comparison patterns follow the facts, adjective rules and selected tense/form", () => {
  const spellings: Record<string, [string, string]> = {
    big: ["bigger", "biggest"], tall: ["taller", "tallest"], heavy: ["heavier", "heaviest"],
    expensive: ["more expensive", "most expensive"], good: ["better", "best"],
    bad: ["worse", "worst"], far: ["farther", "farthest"],
  };
  const covered = new Set<string>();
  for (const { value: pattern } of COMPARISON_PATTERNS) {
    for (const tense of COMPARISON_TENSES) {
      for (const form of COMPARISON_FORMS) {
        const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus: "comparisons", focusPattern: pattern,
          tenses: [tense], modes: ["nominal"], forms: [form] };
        assert.equal(quizCombinations(filter).length, 1);
        const fromCycle = createQuestionCycle(filter)();
        assert.equal(fromCycle.tense, tense);
        assert.equal(fromCycle.form, form);
        assert.equal(fromCycle.mode, "nominal");
        for (let sample = 0; sample < 48; sample++) {
          const q = withRandom(sample / 48, () => buildComparisonQuestion(tense, form, pattern));
          const { cues, detail } = q.focused!.rows[0];
          covered.add(`${pattern}:${cues.complement}:${q.subject.number}`);
          assert.ok(detail.includes(TENSE_LABELS[tense]));
          const adjective = spellings[cues.complement!][pattern === "comparative" ? 0 : 1];
          assert.equal(q.complement!.text, pattern === "comparative"
            ? `${adjective} than ${cues.comparison}` : `the ${adjective} in the group`);
          const matches = [...q.focused!.instruction.matchAll(/(Room [ABC]|Tower [ABC]|Box [ABC]|Laptop [ABC]|Hotel [ABC]|Road [ABC]|Station [ABC]|the (?:red|blue|green) boxes): (\d+)/g)];
          assert.equal(matches.length, 3);
          const facts = new Map(matches.map(match => [match[1], Number(match[2])]));
          const target = facts.get(q.subject.text)!;
          const comparison = pattern === "comparative" ? facts.get(cues.comparison!)! : Math.max(...facts.values());
          assert.ok(pattern === "comparative"
            ? form === "negative" ? target < comparison : target > comparison
            : form === "negative" ? target < comparison : target === comparison, q.focused!.instruction);
          const be = tense === "presentSimple" ? q.subject.number === "plural" ? "are" : "is"
            : tense === "pastSimple" ? q.subject.number === "plural" ? "were" : "was" : "will";
          const expectedStart = form === "yesNoQuestion" ? `${be} ${q.subject.text}`
            : `${q.subject.text} ${be}${form === "negative" ? " not" : ""}`;
          assert.ok(q.answer.toLowerCase().startsWith(expectedStart.toLowerCase()), q.answer);
          if (tense === "futureSimple") assert.match(q.answer, /\bbe\b/);
          assert.equal(checkAnswer(q, q.answer).correct, true);
          for (const answer of q.focused!.alternatives) {
            assert.ok(checkAnswer(q, answer).correct, answer);
            const guide = sentenceGuide({ ...q, answer });
            assert.equal(normalize(guide.parts.map(part => part.text).join(" ")), normalize(answer));
            assert.ok(guide.parts.every(part => part.role !== "Penghubung / preposisi"), answer);
          }
          const guide = sentenceGuide(q);
          assert.ok(guide.parts.every(part => part.role !== "Penghubung / preposisi"), q.answer);
          assert.equal(normalize(guide.parts.map(part => part.text).join(" ")), normalize(q.answer));
          assert.equal(checkAnswer(q, q.answer.replace(adjective, `more ${adjective}`)).correct, false);
          if (pattern === "comparative") assert.equal(checkAnswer(q, q.answer.replace(" than ", " ")).correct, false);
          else assert.equal(checkAnswer(q, q.answer.replace(`the ${adjective}`, adjective)).correct, false);
          if (form === "negative") {
            const contraction = q.answer.replace(/is not/i, "isn't").replace(/are not/i, "aren't")
              .replace(/was not/i, "wasn't").replace(/were not/i, "weren't").replace(/will not/i, "won't");
            assert.ok(checkAnswer(q, contraction).correct, contraction);
          }
        }
      }
    }
  }
  assert.equal(covered.size, 16);
  const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus: "comparisons" };
  const cycle = createQuestionCycle(filter);
  assert.equal(quizCombinations(filter).length, 9);
  assert.equal(new Set(Array.from({ length: 9 }, () => {
    const q = cycle(); return `${q.tense}:${q.form}`;
  })).size, 9);
  const patterns = new Set(Array.from({ length: 48 }, (_, i) =>
    withRandom(i / 48, () => buildComparisonQuestion("presentSimple", "positive")).focused!.rows[0].detail.split(" ")[0]));
  assert.equal(patterns.size, 2);
  for (const patch of [{ modes: ["verbal"] }, { modes: ["passive"] }, { forms: ["whQuestion"] },
    { tenses: ["presentContinuous"] }, { focusPattern: "many" }]) {
    const narrowed = { ...filter, ...patch } as MultiQuizFilter;
    assert.equal(quizCombinations(narrowed).length, 0);
    assert.throws(() => createQuestionCycle(narrowed), RangeError);
  }
  assert.throws(() => buildComparisonQuestion("presentPerfect", "positive"), RangeError);
  assert.throws(() => buildComparisonQuestion("presentSimple", "whQuestion"), RangeError);
  assert.throws(() => buildComparisonQuestion("presentSimple", "positive", "want"), RangeError);
  const single = createQuestionCycle({ ...filter, focusPattern: "comparative", tenses: ["presentSimple"], forms: ["positive"] });
  assert.notEqual(withRandom(0, single).answer, withRandom(0, single).answer);
});

test("comparison UI shows context, base adjective, target and supported filter choices", () => {
  const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus: "comparisons", focusPattern: "comparative",
    tenses: ["presentSimple"], forms: ["positive"], modes: ["nominal"] };
  const q = withRandom(0, () => buildComparisonQuestion("presentSimple", "positive", "comparative"));
  assert.equal(q.answer, "Room B is bigger than Room A.");
  const page = withRandom(0, () => renderToStaticMarkup(createElement(SentencePractice, { initialFilter: filter, onExplore() {} })));
  assert.match(page, /Room A: 12 m²; Room B: 18 m²; Room C: 24 m²/);
  assert.match(page, /Mulai dengan Room B/);
  assert.match(page, /class="chip chip-object">big<\/button>/);
  assert.match(page, /class="chip chip-object">Room A<\/button>/);
  assert.match(page, /Comparatives &amp; Superlatives/);
  const markup = renderToStaticMarkup(createElement(SentenceFilters, {
    filter, generalFilter: DEFAULT_MULTI_FILTER, practiceMode: "arrange", onClose() {}, onApply() {},
  }));
  assert.match(markup, /Comparative · dua pembanding/);
  assert.match(markup, /Superlative · dalam kelompok/);
  assert.match(markup.match(/<button\b[^>]*>Verbal[^<]*<\/button>/)![0], /disabled/);
  assert.match(markup.match(/<button\b[^>]*>WH[^<]*<\/button>/)![0], /disabled/);
  assert.equal(withRandom(0, () => buildComparisonQuestion("presentSimple", "negative", "comparative")).answer,
    "Room A is not bigger than Room B.");
  assert.equal(withRandom(0, () => buildComparisonQuestion("presentSimple", "positive", "superlative")).answer,
    "Room C is the biggest in the group.");
});

test("gerund and infinitive patterns conjugate the main verb and preserve the activity form", () => {
  const counts = new Set<string>();
  for (const pattern of ["enjoy", "avoid", "want"] as const) {
    for (const tense of ["presentSimple", "pastSimple", "futureSimple"] as const) {
      for (const form of ["positive", "negative", "yesNoQuestion"] as const) {
        const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus: "gerundInfinitive", focusPattern: pattern,
          tenses: [tense], modes: ["verbal"], forms: [form] };
        assert.equal(quizCombinations(filter).length, 1);
        const qFromCycle = createQuestionCycle(filter)();
        assert.equal(qFromCycle.tense, tense);
        assert.equal(qFromCycle.form, form);
        assert.equal(qFromCycle.verb!.base, pattern);
        for (let i = 0; i < 32; i++) {
          const q = withRandom((i + 0.5) / 32, () => buildGerundQuestion(tense, form, pattern));
          const cues = q.focused!.rows[0].cues;
          const activity = VERBS.find(v => v.base === cues.secondaryVerb)!;
          const secondary = pattern === "want" ? `to ${activity.base}` : activity.ing;
          const tail = [secondary, cues.complement, cues.time].filter(Boolean).join(" ");
          counts.add(`${pattern}:${cues.subject}:${activity.base}`);
          assert.ok(q.answer.endsWith(`${tail}${form === "yesNoQuestion" ? "?" : "."}`), q.answer);
          const singular = q.subject.person === 3 && q.subject.number === "singular";
          const aux = tense === "pastSimple" ? "did" : tense === "futureSimple" ? "will" : singular ? "does" : "do";
          const main = tense === "pastSimple" ? `${pattern}ed` : singular ? `${pattern}s` : pattern;
          const body = form === "yesNoQuestion" ? `${aux} ${q.subject.text} ${pattern}`
            : form === "negative" ? `${q.subject.text} ${aux} not ${pattern}`
            : tense === "futureSimple" ? `${q.subject.text} will ${pattern}` : `${q.subject.text} ${main}`;
          assert.equal(q.answer.toLowerCase(), `${body} ${tail}${form === "yesNoQuestion" ? "?" : "."}`.toLowerCase());
          assert.equal(checkAnswer(q, q.answer).correct, true, q.answer);
          const wrong = q.answer.replace(secondary, pattern === "want" ? activity.ing : `to ${activity.base}`);
          assert.equal(checkAnswer(q, wrong).correct, false, wrong);
          assert.equal(checkAnswer(q, q.answer.replace(secondary, activity.base)).correct, false);
          if (form === "negative") {
            const contracted = q.answer.replace(/does not/i, "doesn't").replace(/do not/i, "don't")
              .replace(/did not/i, "didn't").replace(/will not/i, "won't");
            assert.ok(checkAnswer(q, contracted).correct, contracted);
          }
          const guide = sentenceGuide(q);
          assert.equal(normalize(guide.parts.map(part => part.text).join(" ")), normalize(q.answer));
          assert.ok(guide.parts.some(part => part.role.includes(pattern === "want" ? "To-infinitive" : "Gerund")));
          assert.ok(!guide.parts.some(part => part.role === "Penghubung / preposisi"), q.answer);
        }
      }
    }
  }
  assert.equal(counts.size, 96);
  const legacyFilter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus: "gerundInfinitive", focusPattern: "want",
    tenses: ["presentSimple", "pastSimple", "futureSimple"], forms: ["positive", "negative", "yesNoQuestion"] };
  const cycle = createQuestionCycle(legacyFilter);
  const combinations = quizCombinations(legacyFilter);
  assert.equal(combinations.length, 9);
  const seen = new Set(Array.from({ length: 9 }, () => { const q = cycle(); return `${q.tense}:${q.form}`; }));
  assert.equal(seen.size, 9);
  const single = createQuestionCycle({ ...DEFAULT_MULTI_FILTER, focus: "gerundInfinitive", focusPattern: "want",
    tenses: ["presentSimple"], forms: ["positive"] });
  const first = withRandom(0, single);
  assert.notEqual(withRandom(0, single).answer, first.answer);
  for (const patch of [{ modes: ["nominal"] }, { modes: ["passive"] },
    { tenses: ["presentContinuous"] }, { focusPattern: "many" }]) {
    const filter = { ...DEFAULT_MULTI_FILTER, focus: "gerundInfinitive", focusPattern: "want", ...patch } as MultiQuizFilter;
    assert.equal(quizCombinations(filter).length, 0);
    assert.throws(() => createQuestionCycle(filter), RangeError);
  }
  assert.throws(() => buildGerundQuestion("pastContinuous", "positive", "want"), RangeError);
  assert.equal(withRandom(0, () => buildGerundQuestion("presentSimple", "whQuestion", "want")).answer, "Why do I want to read some books?");
  assert.throws(() => buildGerundQuestion("presentSimple", "positive", "many"), RangeError);
});

test("gerund practice renders base activity cues, whole phrases, filter choices and focus material", () => {
  const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus: "gerundInfinitive", focusPattern: "enjoy",
    tenses: ["pastSimple"], forms: ["negative"], modes: ["verbal"] };
  const q = withRandom(0, () => buildGerundQuestion("pastSimple", "negative", "enjoy"));
  assert.equal(q.focused!.rows[0].cues.secondaryVerb, "read");
  assert.equal(q.focused!.rows[0].cues.complement, "some books");
  assert.equal(q.answer, "I did not enjoy reading some books.");
  const page = withRandom(0, () => renderToStaticMarkup(createElement(SentencePractice, { initialFilter: filter, onExplore() {} })));
  assert.match(page, /Gerund &amp; To-infinitive/);
  assert.match(page, /class="chip chip-cue">read<\/button>/);
  assert.match(page, /class="chip chip-object">some books<\/button>/);
  assert.match(page, /Past Simple/);
  assert.match(page, /Negative/);
  const markup = renderToStaticMarkup(createElement(SentenceFilters, {
    filter, generalFilter: DEFAULT_MULTI_FILTER, practiceMode: "arrange", onClose() {}, onApply() {},
  }));
  assert.match(markup, /enjoy \+ V-ing/);
  assert.match(markup, /avoid \+ V-ing/);
  assert.match(markup, /want \+ to V1/);
  assert.match(markup.match(/<button\b[^>]*>Nominal[^<]*<\/button>/)![0], /disabled/);
  assert.doesNotMatch(markup.match(/<button\b[^>]*>WH[^<]*<\/button>/)![0], /disabled/);
});

test("gerund curriculum covers every construction, alternative and selected grammar without fallback", () => {
  assert.equal(GERUND_PATTERNS.length, 32);
  assert.equal(new Set(GERUND_PATTERNS.map(p => p.value)).size, 32);
  for (const pattern of GERUND_PATTERNS) {
    const templates = GERUND_TEMPLATES[pattern.value];
    assert.equal(new Set(templates.map(t => t.id)).size, templates.length, pattern.value);
    assert.ok(gerundGuide({ focusPattern: pattern.value }).rules[0].visual);
    for (const c of gerundCombinations({ focusPattern: pattern.value })) {
      for (const random of [0, .19, .49, .79, .999]) {
        const q = withRandom(random, () => buildGerundQuestion(c.tense, c.form, c.gerundPattern, undefined, { mode: c.mode, variant: c.gerundVariant }));
        assert.equal(q.tense, c.tense); assert.equal(q.mode, c.mode); assert.equal(q.form, c.form);
        assert.equal(q.focused!.pattern, pattern.value); assert.equal(q.focused!.variant, c.gerundVariant);
        assert.equal(q.focused!.family, pattern.family);
        assert.match(q.focused!.rows[0].detail, new RegExp(TENSE_LABELS[c.tense]));
        const guide = sentenceGuide(q);
        assert.equal(normalize(guide.parts.map(p => p.text).join(" ")), normalize(q.answer));
        assert.ok(!guide.parts.some(p => p.role === "Penghubung / preposisi"), q.answer);
        for (const answer of [q.answer, ...q.focused!.alternatives]) {
          assert.equal(checkAnswer(q, answer).correct, true, answer);
          const alternativeGuide = sentenceGuide({ ...q, answer });
          assert.equal(normalize(alternativeGuide.parts.map(p => p.text).join(" ")), normalize(answer));
        }
        assert.equal(checkAnswer(q, `${q.answer} unrelated words`).correct, false);
        assert.ok(!/undefined|null|decideed|stoped|trys|finishs|planed/.test(q.answer), q.answer);
      }
    }
  }
});

test("gerund family cycles cover every supported construction and meaning before repeating", () => {
  for (const family of GERUND_FAMILIES) {
    const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus: "gerundInfinitive", gerundFamily: family.value };
    const combinations = quizCombinations(filter);
    const cycle = createQuestionCycle(filter);
    const seen = new Set<string>();
    for (let i = 0; i < combinations.length; i++) {
      const q = cycle();
      assert.equal(q.focused!.family, family.value);
      seen.add(`${q.focused!.pattern}:${q.focused!.variant}:${q.tense}:${q.mode}:${q.form}`);
    }
    assert.equal(seen.size, combinations.length);
    for (const p of GERUND_PATTERNS.filter(p => p.family === family.value)) {
      assert.ok([...seen].some(key => key.startsWith(`${p.value}:`)), p.value);
    }
  }
  assert.equal(quizCombinations({ ...DEFAULT_MULTI_FILTER, focus: "gerundInfinitive", gerundFamily: "gerund", focusPattern: "want" }).length, 0);
  assert.throws(() => buildGerundQuestion("pastSimple", "positive", "wouldLike"), RangeError);
  assert.throws(() => buildGerundQuestion("presentSimple", "negative", "negativeInfinitive"), RangeError);
});

test("gerund constructions preserve meaning, object pronouns and independent nonfinite aspect", () => {
  const question = (pattern: string, variant?: string, tense: Tense = "pastSimple", form: SentenceForm = "positive") =>
    withRandom(0, () => buildGerundQuestion(tense, form, pattern, undefined, { variant }));
  const fixtures: [string, string | undefined, string][] = [
    ["verbGerund", "finish", "I finished writing the report."],
    ["verbGerund", "keep", "I kept trying."],
    ["verbInfinitive", "plan", "I planned to visit Bandung."],
    ["verbInfinitive", "decide", "I decided to leave early."],
    ["objectInfinitive", "tell", "I told him to close the door."],
    ["gerundSubject", "activity-takes-time", "Reading some books took time."],
    ["gerundSubject", "activity-is-healthy", "Swimming every morning was healthy."],
    ["infinitiveSubject", "take", "To learn a new language took time."],
    ["gerundComplement", "be", "My hobby was reading some books."],
    ["complementInfinitive", "responsibility", "My responsibility was to ensure data accuracy."],
    ["prepositionalTo", "be-used-to", "I was used to working late."],
    ["prepositionalTo", "look forward to", "I looked forward to meeting you."],
    ["adjectiveInfinitive", "happy", "I was happy to help."],
    ["tooEnough", "too-heavy", "The box was too heavy to carry."],
    ["negativeInfinitive", "decide", "I decided not to leave."],
    ["negativeGerund", "regret", "I regretted not studying English."],
    ["passiveNonfinite", "enjoy", "I enjoyed being invited to meetings."],
    ["passiveNonfinite", "hope", "I hoped to be invited to the meeting."],
    ["perfectNonfinite", "admit", "I admitted having broken the window."],
    ["perfectNonfinite", "claim", "I claimed to have finished the project."],
    ["continuousInfinitive", "seem", "I seemed to be working hard."],
    ["perfectPassive", "recall", "I recalled having been invited to the meeting."],
    ["perfectPassive", "claim", "I claimed to have been invited to the meeting."],
  ];
  for (const [pattern, variant, answer] of fixtures) assert.equal(question(pattern, variant).answer, answer);
  for (const [pattern, variants] of [
    ["stopMeaning", ["stop-activity", "stop-purpose"]], ["rememberMeaning", ["remember-memory", "remember-task"]],
    ["tryMeaning", ["try-method", "try-effort"]], ["goOnMeaning", ["go-on-same", "go-on-next"]],
  ] as const) {
    for (const variant of variants) {
      const q = question(pattern, variant);
      assert.ok(q.focused!.context);
      const template = GERUND_TEMPLATES[pattern].find(t => t.id === variant)!;
      const base = q.focused!.rows[0].cues.secondaryVerb!;
      const wrong = q.answer.replace(nonfinite(base, template.shape), nonfinite(base, template.shape === "ing" ? "to" : "ing"));
      assert.equal(checkAnswer(q, wrong).correct, false, `${q.focused!.context}: ${wrong}`);
    }
  }
  const person = question("objectInfinitive", "ask");
  assert.equal(checkAnswer(person, person.answer.replace(" me ", " I ")).correct, false);
  const preposition = question("prepositionalTo", "look forward to");
  assert.equal(checkAnswer(preposition, preposition.answer.replace("meeting", "meet")).correct, false);
  const negative = question("negativeInfinitive");
  assert.equal(checkAnswer(negative, "I did not decide to leave.").correct, false);
  assert.equal(checkAnswer(negative, "I decided to not leave.").correct, true);
  const both = question("bothForms", "like");
  assert.equal(checkAnswer(both, "I liked to read some books.").correct, true);
  const needs = question("needPassive");
  assert.equal(checkAnswer(needs, "The car needed to be cleaned.").correct, true);
  assert.equal(checkAnswer(needs, "The car needed to clean.").correct, false);
  const would = question("wouldLike", undefined, "presentSimple");
  assert.equal(checkAnswer(would, "I'd like to visit London.").correct, true);
  assert.equal(checkAnswer(would, "I would like visiting London.").correct, false);
  const purpose = question("purposeInfinitive", "call");
  assert.equal(purpose.focused!.rows.length, 2);
  assert.equal(checkAnswer(purpose, "To confirm the meeting, I called her.").correct, true);
  assert.equal(checkAnswer(purpose, "I called her for confirm the meeting.").correct, false);
});

test("gerund filters recover compatible selections and render context, groups and whole phrases", () => {
  const base = { ...DEFAULT_MULTI_FILTER, focus: "gerundInfinitive" as const, tenses: ["pastSimple" as const], modes: ["verbal" as const], forms: ["negative" as const] };
  for (const pattern of GERUND_PATTERNS) {
    const selected = selectGerundSettings(base, { gerundFamily: pattern.family, focusPattern: pattern.value });
    assert.ok(quizCombinations(selected).length, pattern.value);
    const q = createQuestionCycle(selected)();
    assert.equal(q.focused!.pattern, pattern.value);
  }
  const nominal = selectGerundSettings(base, { gerundFamily: "infinitive", focusPattern: "adjectiveInfinitive" });
  assert.deepEqual(nominal.modes, ["nominal"]);
  const advanced = selectGerundSettings(base, { gerundFamily: "advanced", focusPattern: "negativeInfinitive" });
  assert.deepEqual(advanced.forms, ["positive"]);
  const settings = renderToStaticMarkup(createElement(SentenceFilters, { filter: advanced, generalFilter: DEFAULT_MULTI_FILTER,
    practiceMode: "arrange", onClose() {}, onApply() {} }));
  for (const family of GERUND_FAMILIES) assert.ok(settings.includes(family.label.replace("&", "&amp;")));
  assert.match(settings.match(/<button\b[^>]*>Negative[^<]*<\/button>/)![0], /disabled/);
  assert.doesNotMatch(settings, /Enjoy\/avoid diikuti/);
  const page = withRandom(0, () => renderToStaticMarkup(createElement(SentencePractice, { initialFilter: {
    ...DEFAULT_MULTI_FILTER, focus: "gerundInfinitive", focusPattern: "stopMeaning", tenses: ["pastSimple"], forms: ["positive"], modes: ["verbal"],
  }, onExplore() {} })));
  assert.match(page, /Konteks:/);
  assert.match(page, /Past Simple/);
  assert.match(page, /chip-cue/);
  const purpose = withRandom(0, () => renderToStaticMarkup(createElement(SentencePractice, { initialFilter: {
    ...DEFAULT_MULTI_FILTER, focus: "gerundInfinitive", focusPattern: "purposeInfinitive", tenses: ["pastSimple"], forms: ["positive"], modes: ["verbal"],
  }, onExplore() {} })));
  assert.match(purpose, /Tindakan utama/); assert.match(purpose, /Tujuan/);
  assert.match(purpose, /class="chip chip-object">the meeting<\/button>/);
});

test("conditional rules cover every curated situation, nominal be and irregular verbs", () => {
  const forms = ["positive", "negative", "yesNoQuestion"] as const;
  const conditionForms: Record<string, string[]> = {
    rain: ["it rains", "it rains", "it rained", "it had rained"],
    study: ["she studies", "she studies", "she studied", "she had studied"],
    heat: ["you heat ice", "you heat ice", "you heated ice", "you had heated ice"],
    leave: ["we leave early", "we leave early", "we left early", "we had left early"],
    have: ["he has time", "he has time", "he had time", "he had had time"],
  };
  for (const [index, { value: pattern }] of FOCUS_PATTERNS.conditionals.entries()) {
    for (const form of forms) {
      const answers = new Set<string>();
      for (let sample = 0; sample < 12; sample++) {
        const q = withRandom(sample / 12, () => buildConditionalQuestion(pattern, form));
        answers.add(q.answer);
        const [condition, result] = q.focused!.rows;
        const expected = condition.cues.verb === "be"
          ? `${condition.cues.subject} ${["is", "is", "were", "had been"][index]} ${condition.cues.complement}`.replace(/^I is /, "I am ")
          : conditionForms[condition.cues.verb][index];
        assert.ok(q.answer.startsWith(`If ${expected}, `), q.answer);
        assert.match(condition.detail, /Positif/);
        assert.match(result.detail, form === "negative" ? /Negatif/ : form === "yesNoQuestion" ? /Yes\/No/ : /Positif/);
        const body = q.answer.split(", ")[1];
        if (pattern !== "zero") {
          const modal = pattern === "first" ? "will" : "would";
          assert.ok(body.startsWith(form === "yesNoQuestion" ? `${modal} ${result.cues.subject} ` : `${result.cues.subject} ${modal} `), q.answer);
          if (pattern === "third") assert.match(body, /\bhave (stayed|passed|melted|caught|read|travelled|played|worked)\b/);
          else assert.ok(body.includes(` ${result.cues.verb}`), q.answer);
        }
        assert.equal(checkAnswer(q, q.answer).correct, true, q.answer);
        for (const alternative of q.focused!.alternatives) assert.ok(checkAnswer(q, alternative).correct, alternative);
        const wrongCondition = q.answer.replace(expected, `${condition.cues.subject} will ${condition.cues.verb}`);
        assert.equal(checkAnswer(q, wrongCondition).correct, false, wrongCondition);
        if (form === "negative") {
          assert.equal(q.answer.match(/\bnot\b/g)?.length, 1, q.answer);
          assert.ok(checkAnswer(q, q.answer.replace("will not", "won't").replace("would not", "wouldn't").replace("does not", "doesn't").replace("do not", "don't")).correct);
        }
      }
      assert.ok(answers.size >= (form === "positive" ? 6 : form === "yesNoQuestion" ? 5 : 2));
      const cycle = createQuestionCycle({ ...DEFAULT_MULTI_FILTER, focus: "conditionals", focusPattern: pattern, forms: [form] });
      let previous = "";
      for (let i = 0; i < 12; i++) {
        const next = withRandom(0, cycle).answer;
        assert.notEqual(next, previous);
        previous = next;
      }
    }
  }
  const allPatterns = new Set(Array.from({ length: 12 }, (_, i) =>
    withRandom(i / 12, () => buildConditionalQuestion(undefined, "positive")).focused!.rows[0].detail.split(" ")[0]));
  assert.equal(allPatterns.size, 4);
});

test("quantifier noun classes, polarity and agreement remain valid across supported combinations", () => {
  for (const { value: pattern } of FOCUS_PATTERNS.quantifiers) {
    const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus: "quantifiers", focusPattern: pattern,
      tenses: ["presentSimple", "pastSimple", "futureSimple"] };
    const nouns = new Set<string>();
    const subjects = new Set<string>();
    for (const combination of quizCombinations(filter)) {
      for (let sample = 0; sample < 32; sample++) {
        const { tense, mode, form } = combination;
        const values = pattern === "some" || pattern === "few"
          ? [sample % 2 ? 0.75 : 0.25, (Math.floor(sample / 2) % 4) / 4, sample / 32]
          : [(sample % 4) / 4, sample / 32];
        const q = withRandom(values, () => buildFocusedQuestion("quantifiers", pattern, tense, mode, form));
        const phrase = (mode === "verbal" ? q.focused!.rows[0].cues.complement : q.focused!.rows[0].cues.subject)!;
        const countable = /\b(books|chairs|emails|apples)$/.test(phrase);
        nouns.add(phrase.replace(/^(much|many|some|any|a few|a little) /, ""));
        if (mode === "verbal") subjects.add(q.subject.text);
        if (pattern === "many") assert.match(phrase, /^many (books|chairs|emails|apples)$/);
        if (pattern === "much") assert.match(phrase, /^much (water|time|money|sugar)$/);
        if (pattern === "some") assert.ok(phrase.startsWith(form === "positive" ? "some " : "any "), q.answer);
        if (pattern === "few") assert.ok(phrase.startsWith(countable ? "a few " : "a little "), q.answer);
        if (mode !== "verbal") assert.equal(q.subject.number, countable ? "plural" : "singular");
        assert.equal(checkAnswer(q, q.answer).correct, true, q.answer);
        const wrong = q.answer.replace(/much|many|a few|a little|some|any/i, countable ? "much" : "many");
        assert.equal(checkAnswer(q, wrong).correct, false, wrong);
        if (pattern === "few") assert.equal(checkAnswer(q, q.answer.replace(/\ba (few|little)\b/i, "$1")).correct, false);
        if (pattern === "some") {
          assert.equal(checkAnswer(q, q.answer.replace(/\b(some|any)\b/i, form === "positive" ? "any" : "some")).correct, false);
        }
      }
    }
    assert.ok(nouns.size >= (pattern === "many" || pattern === "much" ? 4 : 8));
    assert.ok(subjects.size > 3);
    assert.equal(quizCombinations({ ...filter, forms: ["whQuestion"] }).length, 0);
    assert.equal(quizCombinations({ ...filter, focusPattern: "must" }).length, 0);
  }
  for (const mode of ["nominal", "passive"] as const) {
    assert.equal(quizCombinations({ ...DEFAULT_MULTI_FILTER, focus: "quantifiers", focusPattern: "some",
      modes: [mode], forms: ["negative"] }).length, 0);
    assert.throws(() => buildFocusedQuestion("quantifiers", "some", "presentSimple", mode, "negative"), RangeError);
  }
  assert.equal(quizCombinations({ ...DEFAULT_MULTI_FILTER, focus: "conditionals", focusPattern: "must" }).length, 0);
  assert.throws(() => buildConditionalQuestion("first", "whQuestion"), RangeError);
  const renderFilter = (modes: Mode[], forms: SentenceForm[]) => renderToStaticMarkup(createElement(SentenceFilters, {
    filter: { ...DEFAULT_MULTI_FILTER, focus: "quantifiers", focusPattern: "some", modes, forms },
    generalFilter: DEFAULT_MULTI_FILTER, practiceMode: "arrange", onClose() {}, onApply() {},
  }));
  const nominal = renderFilter(["nominal"], ["positive"]);
  assert.match(nominal.match(/<button\b[^>]*>Negative[^<]*<\/button>/)![0], /disabled/);
  const negative = renderFilter(["verbal"], ["negative"]);
  assert.match(negative.match(/<button\b[^>]*>Nominal[^<]*<\/button>/)![0], /disabled/);
  const empty = renderFilter([], []);
  assert.doesNotMatch(empty.match(/<button\b[^>]*>Verbal[^<]*<\/button>/)![0], /disabled/);
  assert.doesNotMatch(empty.match(/<button\b[^>]*>Positive[^<]*<\/button>/)![0], /disabled/);
});

test("active conjunction filters expose all forms and keep subordinate clauses positive", () => {
  assert.equal(buildStructureQuestion("reasonClause", "because", "pastSimple", "verbal", "negative").answer,
    "Maya did not go out because she felt sick.");
  assert.equal(buildStructureQuestion("reasonClause", "when", "presentSimple", "verbal", "yesNoQuestion").answer,
    "Do we stop talking when the film starts?");
  assert.equal(buildStructureQuestion("reasonClause", "before", "presentSimple", "verbal", "negative").answer,
    "Maya does not eat lunch before she washes her hands.");
  assert.equal(buildStructureQuestion("reasonClause", "although", "pastSimple", "verbal", "negative").answer,
    "Maya did not stay home although it rained.");
  assert.ok(buildStructureQuestion("reasonClause", "after", "pastSimple", "verbal", "yesNoQuestion")
    .focused!.alternatives.includes("After Maya finished work, did she call her mother?"));
  for (const { value: pattern } of STRUCTURE_PATTERNS.reasonClause) {
    for (const tense of ["presentSimple", "pastSimple"] as const) {
      for (const form of ["positive", "negative", "yesNoQuestion"] as const) {
        const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus: "reasonClause", focusPattern: pattern,
          tenses: [tense], modes: ["verbal"], forms: [form] };
        assert.equal(quizCombinations(filter).length, 1);
        const q = createQuestionCycle(filter)();
        assert.equal(q.form, form);
        const [main, sub] = q.focused!.rows;
        assert.match(main.detail, new RegExp(form === "negative" ? "Negative" : form === "yesNoQuestion" ? "Yes/No" : "Positive"));
        assert.match(sub.detail, /Positive/);
        assert.equal(sub.cues.wh, pattern);
        assert.equal(checkAnswer(q, q.answer).correct, true);
        for (const answer of q.focused!.alternatives) assert.equal(checkAnswer(q, answer).correct, true, answer);
        assert.equal(checkAnswer(q, q.answer.replace(` ${pattern} `, " unless ")).correct, false);
        if (form === "negative") {
          assert.equal(q.answer.match(/\bnot\b/g)?.length, 1);
          assert.ok(checkAnswer(q, q.answer.replace("does not", "doesn't").replace("do not", "don't").replace("did not", "didn't")).correct);
        }
        if (form === "yesNoQuestion") {
          assert.match(q.answer, /^(Does|Do|Did) /);
          assert.ok(q.answer.endsWith("?"));
          const wrong = q.answer.replace(` ${pattern} `, ` ${pattern} did `);
          assert.equal(checkAnswer(q, wrong).correct, false);
        }
        const markup = renderToStaticMarkup(createElement(SentenceFilters, { filter, generalFilter: DEFAULT_MULTI_FILTER,
          practiceMode: "arrange", onClose() {}, onApply() {} }));
        assert.match(markup, /klausa penghubung tetap positif/);
        assert.doesNotMatch(markup, /Latihan pernyataan positif/);
      }
    }
  }
});

test("reason practice accepts both clause orders and keeps the direction of the explanation", t => {
  const random = t.mock.method(Math, "random", () => 0);
  for (const tense of ["presentSimple", "pastSimple"] as const) {
    for (let scenario = 0; scenario < 4; scenario++) {
      for (let person = 0; person < 5; person++) {
        const picks = [scenario / 4, person / 5];
        random.mock.mockImplementation(() => picks.shift()!);
        const q = buildReasonQuestion(tense);
        const reason = q.reasonClause!;
        const resultFirst = q.answer.split(" because ")[0];
        assert.ok(checkAnswer(q, q.answer).correct);
        assert.ok(checkAnswer(q, reason.frontedAnswer).correct);
        assert.ok(!checkAnswer(q, resultFirst).correct);
        assert.ok(!checkAnswer(q, reason.clause + " because " + resultFirst).correct);
        assert.match(checkAnswer(q, q.answer.replace(" because ", " although ")).hint, /because/i);
        for (const answer of [q.answer, reason.frontedAnswer]) {
          assert.ok(sentenceReading(answer, q), answer);
          assert.ok(sentenceGuide({ ...q, answer }).parts.some(p => p.role === "Klausa alasan" && p.text.toLowerCase().startsWith("because ")));
        }
        assert.equal(initialExplorerQuestion(q).answer, resultFirst + ".");
        assert.equal(initialExplorerQuestion(q).reasonClause, undefined);
      }
    }
  }
});

test("cause practice cycles both tenses without repeating adjacent situations", () => {
  const next = createQuestionCycle({ ...DEFAULT_MULTI_FILTER, focus: "reasonClause" });
  let previous: Question | undefined;
  for (let i = 0; i < 12; i++) {
    const q = next();
    assert.ok(q.reasonClause);
    assert.notEqual(q.verb!.base, previous?.verb?.base);
    assert.notEqual(q.tense, previous?.tense);
    previous = q;
  }
});

test("reason practice only generates the chosen supported combinations", () => {
  const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus: "reasonClause", tenses: ["pastSimple", "futureSimple"] };
  assert.deepEqual(quizCombinations(filter), [{ tense: "pastSimple", mode: "verbal", form: "positive" }]);
  const next = createQuestionCycle(filter);
  for (let i = 0; i < 4; i++) assert.equal(next().tense, "pastSimple");
  assert.deepEqual(quizCombinations({ ...filter, tenses: [] }), []);
  assert.deepEqual(quizCombinations({ ...filter, forms: ["negative"] }), []);
  assert.deepEqual(quizCombinations({ ...filter, modes: ["passive"] }), []);
});

test("relative focus keeps the selected main grammar and attaches a grounded who/which clause", () => {
  const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus: "relativeClause" };
  const combinations = quizCombinations(filter);
  const cycle = createQuestionCycle(filter);
  const seen = new Set<string>();
  let previous: string | undefined;
  for (const _combination of combinations) {
    const q = cycle();
    const r = q.relativeClause!;
    assert.notEqual(r.antecedent, previous);
    previous = r.antecedent;
    seen.add([q.tense, q.mode, q.form].join("/"));
    assert.equal(q.answer.replace(`, ${r.clause},`, ""), r.mainSentence);
    assert.ok(sentenceTranslation(q)?.text.includes(r.meaning), q.answer);
    assert.ok(sentenceGuide(q).parts.some(part => part.role === "Klausa relatif"));
    assert.ok(checkAnswer(q, q.answer).correct);
    assert.ok(sentenceReading(q.answer, q), q.answer);
    assert.ok(!checkAnswer(q, r.mainSentence).correct);
    assert.equal(initialExplorerQuestion(q).answer, r.mainSentence);
    for (const alternative of r.alternatives) {
      assert.ok(checkAnswer(q, q.answer.replace(r.clause, alternative)).correct);
    }
  }
  assert.equal(seen.size, combinations.length);
});

test("person and thing clauses each have present and past prompts and pronoun-specific feedback", t => {
  let choices: number[] = [];
  t.mock.method(Math, "random", () => choices.shift()!);
  for (const sample of [
    { noun: 0, event: 0, pronoun: "who", tense: "presentSimple" },
    { noun: 0, event: .99, pronoun: "who", tense: "pastSimple" },
    { noun: .99, event: 0, pronoun: "which", tense: "pastSimple" },
    { noun: .99, event: .99, pronoun: "which", tense: "presentSimple" },
  ]) {
    choices = [sample.noun, sample.event, sample.event, sample.event];
    const q = buildRelativeQuestion("presentSimple", "nominal", "positive");
    const r = q.relativeClause!;
    assert.equal(r.pronoun, sample.pronoun);
    assert.equal(r.tense, sample.tense);
    assert.doesNotMatch(Object.values(r.cues).join(" "), /\b(who|which)\b/i);
    const wrong = checkAnswer(q, q.answer.replace(r.pronoun, "that"));
    assert.equal(wrong.correct, false);
    assert.match(wrong.hint, /That/);
    assert.ok(wrong.hint.includes(r.antecedent));
    for (const clause of r.alternatives) {
      assert.ok(checkAnswer(q, q.answer.replace(r.clause, clause)).correct);
    }
  }
});

test("relative questions accept active and passive descriptions but still require the pronoun, agreement and tense", t => {
  t.mock.method(Math, "random", () => 0.58);
  const q = buildRelativeQuestion("presentSimple", "verbal", "positive");
  const r = q.relativeClause!;
  assert.equal(r.pronoun, "which");
  assert.ok(checkAnswer(q, q.answer.replace(r.clause, r.alternatives[0])).correct);
  assert.ok(!checkAnswer(q, q.answer.replace("which", "who")).correct);
  assert.ok(!checkAnswer(q, q.answer.replace("works", "work")).correct);
  assert.ok(!checkAnswer(q, q.answer.replace("works", "worked")).correct);
  assert.ok(!checkAnswer(q, q.answer.replace(r.clause + ",", r.clause + " it,")).correct);
});

const she: Subject = { text: "she", person: 3, number: "singular", entity: "person", objectForm: "her" };
const work = { ...VERBS.find(v => v.base === "work")!, object: "" };

test("Indonesian prompts cover the full sentence vocabulary and every generated time expression", () => {
  const base: Question = {...verbal("presentSimple", "positive")};
  for (const verb of VERBS) {
    for (const mode of ["verbal", ...(verb.transitive && !verb.oddPassive && !verb.stative ? ["passive"] : [])] as Mode[]) {
      const translated = sentenceTranslation({...base, verb, mode});
      assert.ok(translated, mode + "/" + verb.base);
      assert.ok(!translated.text.includes("undefined"));
    }
  }
  for (const subject of SUBJECTS) {
    assert.ok(sentenceTranslation({...base, subject}), subject.text);
    for (const complement of COMPLEMENTS) {
      assert.ok(sentenceTranslation({...base,subject,complement,mode:"nominal"}), subject.text + "/" + complement.text);
    }
  }
  for (const tense of TENSE_ORDER) {
    for (const signal of Object.values(TIME_SIGNALS[tense]).flat()) {
      assert.ok(sentenceTranslation({...base,tense,timeSignal:signal.text}), signal.text);
    }
    for (const mode of ["verbal","nominal","passive"] as Mode[]) {
      for (const form of ["positive","negative","yesNoQuestion","whQuestion"] as SentenceForm[]) {
        const q = generateQuestion({...DEFAULT_FILTER,tense,mode,form});
        const translated = sentenceTranslation(q);
        assert.ok(translated,q.answer);
        assert.ok(translated.context.length > 10);
        assert.equal(translated.text.endsWith("?"),form === "yesNoQuestion" || form === "whQuestion");
      }
    }
  }
  for (const object of ["a noise","heat","smoothly"]) {
    assert.ok(sentenceTranslation({...base,verb:{...work,object}}));
  }
});

test("translation preserves question meaning and accepts only compatible lexical alternatives", () => {
  const subject = SUBJECTS.find(s=>s.text==="he")!;
  const verb = VERBS.find(v=>v.base==="prepare")!;
  const q: Question = {subject,verb,tense:"futureSimple",mode:"verbal",form:"yesNoQuestion",
    answer:"Will he prepare the meal?"};
  assert.equal(sentenceTranslation(q)?.text,"Apakah dia laki-laki akan menyiapkan makanan itu?");
  assert.equal(sentenceTranslation({...q,form:"negative"})?.text,"Dia laki-laki tidak akan menyiapkan makanan itu.");
  assert.equal(sentenceTranslation({...q,form:"whQuestion",whWord:"What"})?.text,"Apa yang akan disiapkan oleh dia laki-laki?");
  assert.equal(checkTranslationAnswer(q,"Will he prepare the food?").correct,true);
  assert.equal(checkTranslationAnswer(q,"Will he get the meal ready?").correct,true);
  assert.equal(checkTranslationAnswer(q,"Will he get the food ready?").correct,true);
  for (const answer of ["Did he get the meal ready?", "Will she get the meal ready?", "Will he not get the meal ready?", "Will he gets the meal ready?"]) {
    assert.equal(checkTranslationAnswer(q,answer).correct,false,answer);
  }

  assert.equal(checkTranslationAnswer(q,"Did he prepare the food?").correct,false);
  assert.equal(checkTranslationAnswer(q,"Will she prepare the food?").correct,false);
  assert.equal(checkTranslationAnswer(q,"Will he not prepare the food?").correct,false);
  const nominal: Question = {...q,mode:"nominal",tense:"presentSimple",form:"whQuestion",
    whWord:"Where",complement:{text:"at home",kind:"adverb"}};
  assert.equal(sentenceTranslation(nominal)?.text,"Di mana dia laki-laki?");
  assert.match(sentenceTranslation({...nominal,whWord:"What",complement:{text:"a teacher",kind:"noun",plural:"teachers"}})!.text,/profesi atau peran/);
});

test("practice mode defaults safely and persists valid choices when storage is available", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis,"localStorage");
  let stored: string | null = null;
  Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{
    getItem:()=>stored,setItem:(_key:string,value:string)=>{stored=value;},
  }});
  try {
    assert.equal(loadPracticeMode(),"arrange");
    savePracticeMode("translate");
    assert.equal(loadPracticeMode(),"translate");
    stored="invalid";
    assert.equal(loadPracticeMode(),"arrange");
    Object.defineProperty(globalThis,"localStorage",{configurable:true,get(){throw new Error("blocked");}});
    assert.equal(loadPracticeMode(),"arrange");
    assert.doesNotThrow(()=>savePracticeMode("context"));
  } finally {
    if(original)Object.defineProperty(globalThis,"localStorage",original);
    else Reflect.deleteProperty(globalThis,"localStorage");
  }
});

test("sentence settings restore packages and specialized filters after reopening", t => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const entries = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => entries.set(key, value),
  } });
  t.after(() => previous ? Object.defineProperty(globalThis, "localStorage", previous) : Reflect.deleteProperty(globalThis, "localStorage"));
  const general = SENTENCE_PRESETS.find(p => p.id === "everyday")!.filter;
  const custom: MultiQuizFilter = { tenses: ["presentPerfect", "pastSimple"], modes: ["verbal"],
    forms: ["negative", "yesNoQuestion"], includeRare: true };
  const focused: MultiQuizFilter[] = [
    { ...DEFAULT_MULTI_FILTER, focus: "gerundInfinitive", gerundFamily: "advanced", focusPattern: "perfectNonfinite", modes: ["verbal"] },
    { ...DEFAULT_MULTI_FILTER, focus: "modals", modalFunction: "permission", modalTime: "past", modalPattern: "wasAllowed", modes: ["verbal"], forms: ["negative"] },
    { ...DEFAULT_MULTI_FILTER, focus: "sentenceStructure", focusPattern: "svoo", forms: ["positive"] },
    { ...DEFAULT_MULTI_FILTER, focus: "relativeClause", focusPattern: "definingObject", forms: ["positive"] },
    { ...DEFAULT_MULTI_FILTER, focus: "reasonClause", focusPattern: "although" },
    { ...DEFAULT_MULTI_FILTER, focus: "timePrepositions", focusPattern: "timeDay" },
    { ...DEFAULT_MULTI_FILTER, focus: "frequencyAdverbs", focusPattern: "usually" },
    { ...DEFAULT_MULTI_FILTER, focus: "comparisons", focusPattern: "comparative" },
    { ...DEFAULT_MULTI_FILTER, focus: "quantifiers", focusPattern: "some" },
    { ...DEFAULT_MULTI_FILTER, focus: "conditionals", focusPattern: "third", tenses: [] },
    { ...DEFAULT_MULTI_FILTER, focus: "modals", tenses: [], modes: ["verbal"], forms: ["positive"] },
  ];
  for (const filter of [...SENTENCE_PRESETS.map(p => p.filter), custom, ...focused]) {
    assert.ok(quizCombinations(filter).length);
    saveSentenceSettings({ filter, generalFilter: general, practiceMode: "arrange" });
    const restored = loadSentenceSettings();
    assert.deepEqual(JSON.parse(JSON.stringify(restored.filter)), JSON.parse(JSON.stringify(filter)));
    assert.deepEqual(restored.generalFilter, general);
    assert.equal(restored.practiceMode, "arrange");
    const q = createQuestionCycle(restored.filter)();
    assert.ok(checkAnswer(q, q.answer).correct);
    assert.ok(restored.filter.forms.includes(q.form));
    assert.ok(restored.filter.modes.includes(q.mode));
    if (filter.focus) assert.equal(restored.filter.focus, filter.focus);
    const returned = selectSentenceFocus(restored.filter, restored.generalFilter, undefined);
    assert.equal(matchingSentencePreset(returned)?.id, "everyday");
  }
  for (const practiceMode of ["context", "translate"] as const) {
    saveSentenceSettings({ filter: custom, generalFilter: custom, practiceMode });
    const restored = loadSentenceSettings();
    assert.equal(restored.practiceMode, practiceMode);
    assert.deepEqual(restored.filter, custom);
  }
  saveSentenceSettings({ filter: general, generalFilter: general, practiceMode: "arrange" });
  const stored = entries.get(SENTENCE_SETTINGS_STORAGE_KEY);
  const html = withRandom(0, () => renderToStaticMarkup(createElement(SentencePractice, { onExplore() {} })));
  assert.match(html, /Sehari-hari/);
  assert.doesNotMatch(html, /Kustom ·|Dasar ·/);
  assert.equal(entries.get(SENTENCE_SETTINGS_STORAGE_KEY), stored, "mounting must not overwrite applied preferences");
  const explicit = withRandom(0, () => renderToStaticMarkup(createElement(SentencePractice, {
    initialFilter: { ...STARTER_SENTENCE_FILTER, tenses: ["pastSimple"] }, onExplore() {},
  })));
  assert.match(explicit, /Past Simple/);
  assert.doesNotMatch(explicit, /Sehari-hari/);
  assert.equal(entries.get(SENTENCE_SETTINGS_STORAGE_KEY), stored, "an explicit launch filter is temporary until applied");
});

test("sentence preferences safely reject corrupt or obsolete filters and preserve the legacy mode", t => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  let stored: string | null = null;
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem: (key: string) => key === SENTENCE_SETTINGS_STORAGE_KEY ? stored : "context",
    setItem: (key: string, value: string) => { if (key === SENTENCE_SETTINGS_STORAGE_KEY) stored = value; },
  } });
  t.after(() => previous ? Object.defineProperty(globalThis, "localStorage", previous) : Reflect.deleteProperty(globalThis, "localStorage"));
  const settings: SentenceSettings = { filter: STARTER_SENTENCE_FILTER, generalFilter: STARTER_SENTENCE_FILTER, practiceMode: "arrange" };
  const invalidFilters = [null, [], {}, { ...STARTER_SENTENCE_FILTER, tenses: [] },
    { ...STARTER_SENTENCE_FILTER, tenses: ["unknown"] }, { ...STARTER_SENTENCE_FILTER, forms: "positive" },
    { ...STARTER_SENTENCE_FILTER, modes: ["unknown"] }, { ...STARTER_SENTENCE_FILTER, includeRare: "true" },
    { ...STARTER_SENTENCE_FILTER, focus: "retiredFocus" },
    { ...STARTER_SENTENCE_FILTER, focus: "comparisons", focusPattern: "removedPattern" },
    { ...STARTER_SENTENCE_FILTER, focus: "gerundInfinitive", focusPattern: "want", gerundFamily: "gerund" },
    { ...STARTER_SENTENCE_FILTER, focus: "gerundInfinitive", gerundFamily: "removedFamily" },
    { ...STARTER_SENTENCE_FILTER, focus: "modals", modalFunction: "unknown" },
    { ...STARTER_SENTENCE_FILTER, focus: "modals", modalTime: "yesterday" },
    { ...STARTER_SENTENCE_FILTER, focus: "modals", modalPattern: "retiredModal" },
    { ...STARTER_SENTENCE_FILTER, focus: "comparisons", modes: ["verbal"] },
  ];
  for (const raw of ["{broken", "null", "[]", JSON.stringify({ ...settings, practiceMode: "invalid" }),
    JSON.stringify({ ...settings, practiceMode: "translate", filter: { ...STARTER_SENTENCE_FILTER, focus: "gerundInfinitive" } }),
    ...invalidFilters.map(filter => JSON.stringify({ ...settings, filter }))]) {
    stored = raw;
    const restored = loadSentenceSettings();
    assert.deepEqual(restored.filter, STARTER_SENTENCE_FILTER, raw);
    assert.equal(restored.practiceMode, "context", raw);
    assert.doesNotThrow(() => createQuestionCycle(restored.filter)());
  }
  const everyday = SENTENCE_PRESETS[1].filter;
  stored = JSON.stringify({ ...settings, filter: everyday, generalFilter: { broken: true } });
  assert.deepEqual(loadSentenceSettings().generalFilter, everyday);
  saveSentenceSettings({ ...settings, filter: { ...everyday, focusPattern: "want", gerundFamily: "gerund" } });
  assert.deepEqual(loadSentenceSettings().filter, everyday, "irrelevant hidden fields should not change the saved package");
  const loaded = loadSentenceSettings();
  loaded.filter.tenses.length = 0;
  assert.deepEqual(loadSentenceSettings().filter, everyday, "loaded settings must not share mutable arrays");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, get() { throw new Error("blocked"); } });
  assert.deepEqual(loadSentenceSettings().filter, STARTER_SENTENCE_FILTER);
  assert.doesNotThrow(() => saveSentenceSettings(settings));
});

test("multi-filter cycles cover exactly the selected supported combinations and avoid boundary repeats", () => {
  const filter: MultiQuizFilter = {
    tenses: ["presentSimple", "pastSimple"],
    modes: ["verbal", "nominal"], forms: ["yesNoQuestion", "whQuestion"], includeRare: false,
  };
  const combinations = quizCombinations(filter);
  assert.equal(combinations.length, 8);
  const cycle = createQuestionCycle(filter);
  let previous = "";
  for (let round = 0; round < 4; round++) {
    const seen = new Set<string>();
    for (let index = 0; index < combinations.length; index++) {
      const q = cycle();
      const key = [q.tense, q.mode, q.form].join("/");
      if (index === 0 && previous) assert.notEqual(key, previous);
      seen.add(key);
      assert.ok(filter.tenses.includes(q.tense));
      assert.ok(filter.modes.includes(q.mode));
      assert.ok(filter.forms.includes(q.form));
      assert.equal(checkAnswer(q, q.answer).correct, true);
      previous = key;
    }
    assert.equal(seen.size, combinations.length);
  }
});

test("multi-filter blocks unsupported nominal and rare passive combinations without unrelated fallback questions", () => {
  const unsupported: MultiQuizFilter = {
    tenses: ["futureContinuous", "presentPerfectContinuous"],
    modes: ["nominal"], forms: ["positive"], includeRare: false,
  };
  assert.equal(quizCombinations(unsupported).length, 0);
  assert.throws(() => createQuestionCycle(unsupported), RangeError);
  for (const key of ["tenses", "modes", "forms"] as const) {
    assert.equal(quizCombinations({...DEFAULT_MULTI_FILTER, [key]: []}).length, 0);
  }
  const rare: MultiQuizFilter = {
    tenses: ["presentPerfectContinuous"], modes: ["passive"],
    forms: ["negative", "whQuestion"], includeRare: false,
  };
  assert.equal(quizCombinations(rare).length, 0);
  rare.includeRare = true;
  assert.equal(quizCombinations(rare).length, 2);
  const cycle = createQuestionCycle(rare);
  for (let i = 0; i < 4; i++) {
    const q = cycle();
    assert.equal(q.mode, "passive");
    assert.equal(q.tense, "presentPerfectContinuous");
    assert.equal(q.rare, true);
  }
  const all = createQuestionCycle(DEFAULT_MULTI_FILTER);
  for (let i = 0; i < quizCombinations(DEFAULT_MULTI_FILTER).length; i++) {
    const q = all();
    assert.equal(sentenceGuide(q).notes.length, 0, q.answer);
    assert.ok(sentenceReading(q.answer), q.answer);
  }
});

test("Explorer compares irregular verbs and four forms with correct auxiliary agreement", () => {
  const initial = initialExplorerQuestion();
  assert.equal(initial.answer, "Emma writes a letter every day.");
  for (const verb of EXPLORER_VERBS) {
    for (const tense of TENSE_ORDER) {
      for (const form of ["positive", "negative", "yesNoQuestion", "whQuestion"] as SentenceForm[]) {
        const q = changeExplorerQuestion(initial, {verb, tense, form});
        assert.equal(checkAnswer(q, q.answer).correct, true);
        assert.ok(sentenceReading(q.answer), q.answer);
        assert.ok(!q.answer.includes("undefined"), q.answer);
      }
    }
  }
  const past = changeExplorerQuestion(initial, {tense: "pastSimple"});
  assert.equal(past.answer, "Emma wrote a letter yesterday.");
  assert.equal(changeExplorerQuestion(past, {form: "negative"}).answer, "Emma did not write a letter yesterday.");
  assert.equal(changeExplorerQuestion(past, {form: "yesNoQuestion"}).answer, "Did Emma write a letter yesterday?");
  assert.equal(changeExplorerQuestion(past, {form: "whQuestion"}).answer, "What did Emma write yesterday?");
});

test("Explorer preserves source context and offers suitable nominal patterns and questions", () => {
  const subject = SUBJECTS.find(s => s.text === "the students in this class")!;
  const source: Question = {
    subject, tense: "presentPerfect", mode: "nominal", form: "whQuestion",
    whWord: "How", complement: {text:"careful",kind:"adjective",behavioral:true},
    timeSignal: "recently", answer: "How have the students in this class been recently?",
  };
  assert.deepEqual(initialExplorerQuestion(source), source);
  let q = changeExplorerQuestion(initialExplorerQuestion(), {mode:"nominal"});
  assert.equal(q.answer, "Emma is tired every day.");
  q = changeExplorerQuestion(q, {form:"yesNoQuestion"});
  assert.equal(q.answer, "Is Emma tired every day?");
  q = changeExplorerQuestion(q, {form:"whQuestion"});
  assert.equal(q.answer, "Why is Emma tired every day?");
  q = changeExplorerQuestion(q, {complement:EXPLORER_COMPLEMENTS.find(c=>c.text==="at home")!});
  assert.equal(q.answer, "Where is Emma every day?");
  assert.ok(explorerRestriction(q, "presentContinuous"));
  q = changeExplorerQuestion(q, {complement:EXPLORER_COMPLEMENTS.find(c=>c.text==="careful")!, tense:"presentContinuous",form:"positive"});
  assert.equal(q.answer, "Emma is being careful right now.");
  assert.ok(explorerRestriction(q, "presentPerfectContinuous"));
  const unsupported = initialExplorerQuestion({...q,tense:"presentPerfectContinuous"});
  assert.equal(unsupported.tense,"presentPerfect");
  assert.ok(!unsupported.answer.includes("being"));
  for (const comp of EXPLORER_COMPLEMENTS) for (const tense of TENSE_ORDER) {
    const candidate = {...q,complement:comp};
    if (explorerRestriction(candidate,tense)) continue;
    for (const form of ["positive","negative","yesNoQuestion","whQuestion"] as SentenceForm[]) {
      const result = changeExplorerQuestion(candidate,{tense,form});
      assert.equal(result.tense,tense);
      assert.equal(checkAnswer(result,result.answer).correct,true);
    }
  }
});

test("Explorer handles imported mid-adverbs, it and passive questions", () => {
  const source: Question = {...verbal("presentPerfect","positive"),timeSignal:"already",
    answer:"She has already worked."};
  assert.equal(initialExplorerQuestion(source).answer,source.answer);
  assert.equal(changeExplorerQuestion(source,{form:"negative"}).answer,"She has not worked.");
  const it = SUBJECTS.find(s=>s.text==="it")!;
  assert.equal(changeExplorerQuestion(initialExplorerQuestion(),{subject:it}).answer,"It works well every day.");
  const passive: Question = {...initialExplorerQuestion(),mode:"passive"};
  const p = changeExplorerQuestion(passive,{form:"whQuestion"});
  assert.equal(p.answer,"Why is the letter written every day?");
  assert.equal(p.agentOmitted,true);
  const active = changeExplorerQuestion(p,{mode:"verbal",verb:EXPLORER_VERBS[3]});
  assert.equal(changeExplorerQuestion(active,{mode:"passive"}).verb?.base,"write");
});
function verbal(tense: Tense, form: SentenceForm, timeSignal?: string): Question {
  return { tense, form, mode: "verbal", subject: she, verb: work, timeSignal,
    answer: conjugateVerbal(tense, she, work, form, { tail: timeSignal }) };
}

test("names, coordinated names and modified subjects keep singular and plural agreement", () => {
  for (const [text, positive, question, perfect, nominal] of [
    ["Emma", "Emma works.", "Does Emma work?", "Emma has worked.", "Emma is ready."],
    ["Emma and James", "Emma and James work.", "Do Emma and James work?", "Emma and James have worked.", "Emma and James are ready."],
    ["the boy with two dogs", "The boy with two dogs works.", "Does the boy with two dogs work?", "The boy with two dogs has worked.", "The boy with two dogs is ready."],
    ["the students in this class", "The students in this class work.", "Do the students in this class work?", "The students in this class have worked.", "The students in this class are ready."],
  ]) {
    const subject = SUBJECTS.find(item => item.text === text)!;
    assert.ok(subject);
    assert.equal(conjugateVerbal("presentSimple", subject, work, "positive"), positive);
    assert.equal(conjugateVerbal("presentSimple", subject, work, "yesNoQuestion"), question);
    assert.equal(conjugateVerbal("presentPerfect", subject, work, "positive"), perfect);
    assert.equal(conjugateNominal("presentSimple", subject, {text: "ready", kind: "adjective"}, "positive"), nominal);
    const q: Question = {...verbal("presentSimple", "positive"), subject, answer: positive};
    assert.equal(checkAnswer(q, positive).correct, true);
    if (subject.head) assert.ok(sentenceGuide(q).reasons.some(reason => reason.includes(subject.head!)));
  }
});

test("generator exposes new subjects and uses suitable device actions across every tense", () => {
  const originalRandom = Math.random;
  let seed = 91825;
  Math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const seen = new Set<string>();
  const itActions = new Set<string>();
  try {
    for (const tense of TENSE_ORDER) {
      for (const form of ["positive", "negative", "yesNoQuestion", "whQuestion"] as SentenceForm[]) {
        for (let i = 0; i < 35; i++) {
          const q = generateQuestion({...DEFAULT_FILTER, mode: "verbal", tense, form});
          seen.add(q.subject.text);
          assert.ok(sentenceReading(q.answer), q.answer);
          assert.equal(checkAnswer(q, q.answer).correct, true);
          if (q.subject.entity === "thing") {
            assert.ok(["work", "run", "make", "produce", "show"].includes(q.verb!.base));
            if (q.subject.text === "it") itActions.add(q.verb!.base);
          }
          if (q.whWord === "How") {
            assert.doesNotMatch(sentenceGuide(q).formula, /Objek/);
          }
        }
      }
    }
    for (const subject of SUBJECTS) assert.ok(seen.has(subject.text), subject.text);
    assert.equal(itActions.size, 5);
  } finally {
    Math.random = originalRandom;
  }
});

test("offline reading guide covers sentence vocabulary, inflections and time expressions", () => {
  const corpus = [
    ...VERBS.flatMap(v => [v.base, v.past, v.participle, v.thirdSingular, v.ing, v.object]),
    ...SUBJECTS.flatMap(s => [s.text, s.objectForm ?? ""]),
    ...COMPLEMENTS.flatMap(c => [c.text, c.plural ?? ""]),
    ...Object.values(TIME_SIGNALS).flatMap(groups => [...groups.action, ...groups.role, ...groups.state].map(s => s.text)),
  ];
  for (const text of corpus.filter(Boolean)) assert.ok(sentenceReading(text), text);
});

test("each mixed arrange topic supplies pronunciation for a full cycle of answer forms", () => {
  const originalRandom = Math.random;
  let seed = 38471;
  Math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  try {
    for (const focus of MIXED_SENTENCE_FOCUSES) {
      const filter = { ...DEFAULT_MULTI_FILTER, focus, includeRare: true };
      const next = createQuestionCycle(filter);
      for (const _combination of quizCombinations(filter)) {
        const q = next();
        const answers = [q.answer, ...(q.focused?.alternatives ?? []), ...(q.relativeClause?.alternatives ?? [])];
        if (q.reasonClause) answers.push(q.reasonClause.frontedAnswer);
        for (const answer of answers) assert.ok(sentenceReading(answer, q), `${focus}: ${answer}`);
      }
    }
  } finally {
    Math.random = originalRandom;
  }
});

test("learner spellings preserve stress, context, contractions and clock abbreviations", () => {
  assert.equal(sentenceReading("I usually do not"), "ai YUU-zhu-e-li duu nat");
  assert.equal(sentenceReading("Sustainability!"), "se-stéi-ne-BIL-e-ti!");
  assert.equal(sentenceReading("We’ve worked since 7 a.m."), "wiiv werkt sins SÉ-ven ÉI-ÉM");
  assert.equal(sentenceReading("the umbrella, the uniform"), "dhii am-BRÉL-e, dhe YU-ne-form");
  assert.equal(sentenceReading("read", verbal("pastSimple", "positive")), "réd");
  assert.equal(sentenceReading("read", verbal("presentPerfect", "negative")), "réd");
  assert.equal(sentenceReading("read", verbal("pastSimple", "yesNoQuestion")), "riid");
  assert.equal(sentenceReading("constructor"), null);
});

test("guides cover every generated tense, mode and sentence form without losing words", () => {
  for (const tense of TENSE_ORDER) for (const mode of ["verbal", "nominal", "passive"] as Mode[]) {
    for (const form of ["positive", "negative", "yesNoQuestion", "whQuestion"] as SentenceForm[]) {
      const q = generateQuestion({ ...DEFAULT_FILTER, tense, mode, form });
      const guide = sentenceGuide(q);
      assert.ok(guide.formula.length > 5, `${tense}/${mode}/${form}`);
      assert.ok(!guide.formula.includes("undefined"));
      assert.equal(guide.parts.map(part => part.text).join(" "), q.answer);
      assert.ok(guide.parts.every(part => part.role !== "Bagian kalimat"), `${q.answer}: ${JSON.stringify(guide.parts)}`);
      assert.ok(guide.reasons.length >= 2);
      assert.equal(checkAnswer(q, q.answer).correct, true);
    }
  }
});

test("formula and word analysis distinguish manner, time and direct objects in both languages", () => {
  for (const [subject, base, word, tail, answer, id, en] of [
    ["Olivia", "run", "runs", "fast", "Olivia runs fast.", "Keterangan cara", "Adverb of manner"],
    ["they", "arrive", "arrived", "early", "They arrived early.", "Keterangan waktu", "Adverb of time"],
    ["she", "read", "reads", "books", "She reads books.", "Objek", "Object"],
  ]) {
    const q = verbal(base === "arrive" ? "pastSimple" : "presentSimple", "positive");
    q.subject = { ...she, text: subject, number: subject === "they" ? "plural" : "singular" };
    q.verb = { ...q.verb!, base, past: word, thirdSingular: word, object: tail, transitive: base === "read" };
    q.answer = answer;
    for (const locale of ["id", "en"] as const) {
      const guide = sentenceGuide(q, locale);
      const role = locale === "id" ? id : en;
      assert.equal(guide.formula.split(" + ").at(-1), role);
      assert.deepEqual(guide.parts.at(-1), { text: tail + ".", role });
    }
  }
});

test("negative verbal vs nominal and passive have distinct patterns", () => {
  const q = verbal("presentSimple", "negative");
  assert.equal(sentenceGuide(q).formula, "Subjek + does + not + V1");
  const nominal: Question = { ...q, mode: "nominal", verb: undefined,
    complement: { text: "happy", kind: "adjective" },
    answer: conjugateNominal("presentSimple", she, { text: "happy", kind: "adjective" }, "negative") };
  assert.equal(sentenceGuide(nominal).formula, "Subjek + is + not + Pelengkap");
  const verb = { ...VERBS.find(v => v.base === "write")!, object: "the letters", objectNumber: "plural" as const };
  const passive: Question = { ...q, mode: "passive", verb,
    answer: conjugatePassive("presentSimple", { text: verb.object, person: 3, number: "plural" }, verb, "negative", { byAgent: "her" }) };
  const guide = sentenceGuide(passive);
  assert.equal(guide.formula, "Subjek penerima tindakan + are + not + V3 + by + pelaku");
  assert.ok(guide.reasons.some(reason => reason.includes("the letters") && reason.includes("bukan pelaku")));
  assert.match(checkAnswer(passive, "The letters is not written by her.").hint, /the letters/);
});

test("hints target main verb, object, time, and passive V3 accurately", () => {
  assert.match(checkAnswer(verbal("presentSimple", "negative"), "She does not works.").hint, /V1/);
  assert.match(checkAnswer(verbal("presentSimple", "positive"), "She work.").hint, /orang ketiga tunggal/);
  const past = verbal("pastSimple", "positive", "yesterday");
  assert.match(checkAnswer(past, "She worked tomorrow.").hint, /keterangan/);
  const read = { ...VERBS.find(v => v.base === "read")!, object: "the book" };
  const question: Question = { ...past, form: "yesNoQuestion", verb: read, timeSignal: undefined,
    answer: conjugateVerbal("pastSimple", she, read, "yesNoQuestion") };
  const hint = checkAnswer(question, "Did she read the newspaper?").hint;
  assert.match(hint, /objek.*the book/);
  assert.ok(!hint.includes("sebelum subjek"));
  const write = { ...VERBS.find(v => v.base === "write")!, object: "the letter" };
  const passive: Question = { ...past, mode: "passive", verb: write, timeSignal: undefined,
    answer: conjugatePassive("pastSimple", { text: "the letter", person: 3, number: "singular" }, write, "positive", { byAgent: "her" }) };
  assert.match(checkAnswer(passive, "The letter was wrote by her.").hint, /V3/);
});

test("complete time phrases can move safely; arbitrary word movement is rejected", () => {
  const q = verbal("pastSimple", "positive", "yesterday");
  const result = checkAnswer(q, "Yesterday, she worked.");
  assert.equal(result.correct, true);
  assert.equal(result.alternativeOrder, true);
  assert.equal(checkAnswer(q, "Yesterday, she work.").correct, false);
  assert.match(checkAnswer(q, "Yesterday, she work.").hint, /V2/);
  assert.equal(checkAnswer(q, "Worked she yesterday.").correct, false);
  const negative = verbal("pastSimple", "negative", "yesterday");
  assert.equal(checkAnswer(negative, "Yesterday, she didn't work.").correct, true);
  const mid: Question = { ...q, tense: "presentSimple", timeSignal: "usually", answer: "She usually works." };
  assert.equal(checkAnswer(mid, "Usually she works.").alternativeOrder, undefined);
});

test("fallback exercises explain the effective tense and main verb forms", () => {
  const nominal = generateQuestion({ ...DEFAULT_FILTER, tense: "presentPerfectContinuous", mode: "nominal", form: "positive" });
  const guide = sentenceGuide(nominal);
  assert.ok(guide.notes.some(note => note.includes("sebenarnya Present Perfect")));
  assert.ok(!guide.formula.includes("V-ing"));
  const trap = generateStativeTrap("presentPerfectContinuous");
  const trapGuide = sentenceGuide(trap);
  assert.ok(trapGuide.formula.includes("V3"));
  assert.ok(!trapGuide.formula.includes("V-ing"));
  assert.ok(trapGuide.notes.some(note => note.includes("menyatakan keadaan")));
  assert.match(checkAnswer(trap, `She is ${trap.verb!.ing} ${trap.verb!.object} for years.`).hint, /stative verb/);
  const yetQ: Question = {
    tense: "presentPerfect",
    form: "negative",
    mode: "verbal",
    subject: she,
    verb: work,
    timeSignal: "yet",
    answer: conjugateVerbal("presentPerfect", she, work, "negative", { tail: "yet" }),
  };
  assert.match(checkAnswer(yetQ, "She has not worked already.").hint, /yet/);
});

test("implicitContextCue provides situational context without leaking the tense label", () => {
  for (const tense of TENSE_ORDER) {
    const q = verbal(tense, "positive");
    const cue = implicitContextCue(q);
    assert.ok(cue.startsWith("Situasi:"), cue);
    assert.ok(!cue.includes(TENSE_LABELS[tense]), `Cue leaked tense label for ${tense}: ${cue}`);
  }
});

test("learner-friendly tense guides and time-signal glossaries cover all 12 tenses and signals", () => {
  for (const tense of TENSE_ORDER) {
    const info = TENSE_GUIDES[tense];
    assert.ok(info, tense);
    assert.ok(info.indonesian.length > 3, tense);
    assert.ok(info.uses.length >= 1, tense);
    assert.ok(info.pitfalls.length >= 1, tense);
    assert.notEqual(info.contrast.tense, tense);
    assert.ok(info.timeline.length > 10, tense);
    for (const sig of Object.values(TIME_SIGNALS[tense]).flat()) {
      const gloss = signalGloss(sig.text);
      assert.ok(gloss.meaning, `Missing Indonesian meaning for signal "${sig.text}"`);
      assert.ok(gloss.note, `Missing purpose note for signal "${sig.text}"`);
      assert.equal(gloss.position, sig.pos);
      const reason = signalReason(sig.text);
      assert.ok(reason.includes(sig.text));
      assert.ok(reason.includes(gloss.meaning));
      assert.doesNotMatch(reason, /ikut dimasukkan|seperti usually/);
    }
  }
});

test("TensesExplorer and SentenceMaterial expose Passive mode, translations, time-signal options and tense guides", () => {
  const explorerHtml = renderToStaticMarkup(createElement(TensesExplorer, { onBack() {}, defaultControlsOpen: true }));
  assert.match(explorerHtml, />Passive<\/button>/);
  assert.match(explorerHtml, /Padanan Indonesia/);
  assert.match(explorerHtml, /Hati-hati \(jebakan umum\)/);
  assert.match(explorerHtml, /Pola waktu \(Aspek\)/);
  assert.match(explorerHtml, /V1 = bentuk dasar/);
  assert.match(explorerHtml, /Penanda waktu/);
  assert.match(explorerHtml, /Emma menulis sepucuk surat setiap hari\./);

  const passiveSource = changeExplorerQuestion(initialExplorerQuestion(), { mode: "passive", tense: "presentPerfectContinuous" });
  assert.equal(passiveSource.rare, true);
  const passiveHtml = renderToStaticMarkup(createElement(TensesExplorer, { source: passiveSource, onBack() {} }));
  assert.match(passiveHtml, /Kalimat aktif sepadan:/);
  assert.match(passiveHtml, /jarang digunakan/);

  const base = initialExplorerQuestion();
  for (const tense of TENSE_ORDER) {
    const q = changeExplorerQuestion(base, { tense });
    const options = explorerTimeOptions(q);
    assert.ok(options.length >= 1, tense);
    for (const sig of options) {
      const updated = changeExplorerQuestion(q, { timeSignal: sig });
      assert.equal(checkAnswer(updated, updated.answer).correct, true, `${tense} + ${sig}: ${updated.answer}`);
      assert.ok(sentenceTranslation(updated), `${tense} + ${sig}`);
    }
  }

  const materialHtml = renderToStaticMarkup(createElement(SentenceMaterial, {
    question: base, solved: false, attempted: false, onExplore() {},
  }));
  assert.match(materialHtml, /Padanan Indonesia/);
  assert.match(materialHtml, /Bedanya dengan/);
});

test("Sentence Practice guardrails prevent unnatural aspect, duration, role, passive, and WH pairings", () => {
  const originalRandom = Math.random;
  let seed = 424242;
  Math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const stiffPassiveBases = new Set(["eat", "drink", "play", "watch", "keep", "learn", "speak", "hold", "lose"]);
  const multiYearSignals = new Set(["for ten years by 2028", "by 2028"]);
  let sawFindInSimple = false;
  let sawLongTermSignal = false;
  try {
    for (const tense of TENSE_ORDER) {
      const continuous = tense.includes("Continuous");
      const perfectContinuous = tense.includes("PerfectContinuous");
      for (const mode of ["verbal", "nominal", "passive"] as Mode[]) {
        if (mode === "nominal" && (perfectContinuous || tense === "futureContinuous")) continue;
        for (const form of ["positive", "negative", "yesNoQuestion", "whQuestion"] as SentenceForm[]) {
          for (let i = 0; i < 40; i++) {
            const q = generateQuestion({ tense, mode, form, includeRare: true });
            assert.equal(checkAnswer(q, q.answer).correct, true, q.answer);
            assert.ok(sentenceTranslation(q), q.answer);

            if (q.verb?.base === "find" && (tense === "presentSimple" || tense === "pastSimple")) {
              sawFindInSimple = true;
            }
            if (q.timeSignal && multiYearSignals.has(q.timeSignal)) {
              sawLongTermSignal = true;
              assert.equal(q.verb?.longTerm, true, `Multi-year signal on non-longTerm verb: ${q.answer}`);
              assert.notEqual(q.subject.entity, "thing", `Multi-year signal on thing subject: ${q.answer}`);
            }
            if (q.form === "whQuestion") {
              assert.notEqual(q.timeSignal, "already", q.answer);
              assert.notEqual(q.timeSignal, "just", q.answer);
              assert.notEqual(q.subject.role, "indefinite", q.answer);
            }
            if (mode === "verbal" && q.verb && !q.verb.stative) {
              if (perfectContinuous) assert.notEqual(q.verb.punctual, true, `Punctual in perfect continuous: ${q.answer}`);
              if (continuous) assert.notEqual(q.verb.noContinuous, true, `noContinuous in continuous: ${q.answer}`);
              if (q.verb.adultOnly) assert.notEqual(q.subject.role, "child", `Child doing adult verb: ${q.answer}`);
            }
            if (mode === "passive" && q.verb) {
              assert.equal(stiffPassiveBases.has(q.verb.base), false, `Stiff passive verb: ${q.answer}`);
              if (perfectContinuous) assert.notEqual(q.verb.punctual, true, `Punctual passive perfect continuous: ${q.answer}`);
              if (continuous) assert.notEqual(q.verb.noContinuous, true, `noContinuous passive continuous: ${q.answer}`);
              if (q.verb.adultOnly) assert.notEqual(q.subject.role, "child", `Child agent for adult passive verb: ${q.answer}`);
            }
            if (mode === "nominal" && q.complement) {
              if (q.complement.kind === "noun") {
                assert.notEqual(q.subject.role, "profession", `Conflicting profession subject: ${q.answer}`);
                assert.notEqual(q.subject.role, "student", `Student subject with profession complement: ${q.answer}`);
                assert.notEqual(q.subject.role, "indefinite", `Indefinite subject with profession: ${q.answer}`);
                if (q.complement.text !== "a student") {
                  assert.notEqual(q.subject.role, "child", `Child with adult profession: ${q.answer}`);
                }
              }
              if (continuous) {
                assert.notEqual(q.subject.role, "indefinite", `Indefinite subject with being: ${q.answer}`);
              }
              if (q.whWord === "When") {
                assert.ok(q.complement.kind === "adverb" || q.complement.text === "ready", `Odd nominal When: ${q.answer}`);
              }
              if (q.whWord === "How") {
                assert.ok(tense.endsWith("Simple") || tense === "presentPerfect", `Odd nominal How tense: ${q.answer}`);
              }
              if (q.whWord === "What") {
                assert.notEqual(q.subject.role, "child", `Odd "What are the children?": ${q.answer}`);
              }
            }
          }
        }
      }
    }
    assert.equal(sawFindInSimple, true, "find should remain active in simple tenses");
    assert.equal(sawLongTermSignal, true, "long-term signals should still appear for longTerm verbs");

    const relFuturePerfCont = buildRelativeQuestion("futurePerfectContinuous", "verbal", "positive", undefined, "who");
    assert.equal(relFuturePerfCont.timeSignal, "for three hours by 5 p.m.");
    assert.equal(checkAnswer(relFuturePerfCont, relFuturePerfCont.answer).correct, true);

    // Phase B pool enrichment: expanded stative, behavioral, profession, and durative pools
    assert.ok(VERBS.filter(v => v.stative).length >= 7);
    assert.ok(VERBS.filter(v => v.longTerm).length >= 20);
    assert.ok(COMPLEMENTS.filter(c => c.behavioral).length >= 10);
    assert.ok(COMPLEMENTS.filter(c => c.kind === "noun").length >= 9);
    for (let i = 0; i < 60; i++) {
      const trap = generateStativeTrap("presentPerfectContinuous");
      assert.equal(checkAnswer(trap, trap.answer).correct, true, trap.answer);
      assert.ok(sentenceTranslation(trap), trap.answer);
      assert.ok(sentenceReading(trap.answer, trap), trap.answer);
      if (trap.verb?.adultOnly) assert.notEqual(trap.subject.role, "child", trap.answer);
    }
  } finally {
    Math.random = originalRandom;
  }
});

test("Fase 1 tense curation removes silly/a pilot/test-only state anchor, keeps have natural, and fixes Indonesian translations", () => {
  assert.equal(COMPLEMENTS.some(c => c.text === "silly"), false);
  const impatient = COMPLEMENTS.find(c => c.text === "impatient");
  assert.equal(impatient?.behavioral, true);
  assert.equal(sentenceReading("impatient"), "im-PÉI-shent");

  assert.equal(SUBJECTS.some(s => s.text === "a pilot"), false);
  const pilot = SUBJECTS.find(s => s.text === "the pilot")!;
  assert.ok(pilot);

  for (const tense of ["pastPerfect", "pastPerfectContinuous"] as const) {
    const stateSignals = TIME_SIGNALS[tense].state.map(s => s.text);
    assert.equal(stateSignals.includes("before the test started"), false);
    assert.ok(stateSignals.includes("by then"));
    assert.ok(stateSignals.includes("before noon"));
  }

  // Every transitive non-person verb must produce a real predicate in Indonesian What-questions.
  const personObjects = new Set(["the children", "a friend", "the guests", "the manager", "the team", "him"]);
  const he = SUBJECTS.find(s => s.text === "he")!;
  for (const verb of VERBS.filter(v => v.transitive && v.object && !personObjects.has(v.object))) {
    const q: Question = {
      tense: "presentSimple", mode: "verbal", form: "whQuestion", whWord: "What",
      subject: he, verb, answer: conjugateVerbal("presentSimple", he, verb, "whQuestion", { wh: "What" }),
    };
    const tr = sentenceTranslation(q);
    assert.ok(tr, verb.base);
    assert.doesNotMatch(tr.text, /^Apa yang (?:sedang |sudah |akan |akan sudah |sudah terus |akan terus )*oleh /i, `${verb.base}: ${tr.text}`);
  }

  // Negative frequency adverbs keep English scope ("not always" -> "tidak selalu", not "selalu tidak").
  const helpful = COMPLEMENTS.find(c => c.text === "helpful")!;
  const negAlways: Question = {
    tense: "presentSimple", mode: "nominal", form: "negative", subject: pilot, complement: helpful,
    timeSignal: "always", answer: conjugateNominal("presentSimple", pilot, helpful, "negative", { mid: "always" }),
  };
  assert.equal(sentenceTranslation(negAlways)?.text, "Pilot itu tidak selalu suka membantu.");
  const negUsually: Question = {
    tense: "presentSimple", mode: "verbal", form: "negative", subject: she,
    verb: VERBS.find(v => v.base === "cook")!, timeSignal: "usually",
    answer: conjugateVerbal("presentSimple", she, VERBS.find(v => v.base === "cook")!, "negative", { mid: "usually" }),
  };
  assert.equal(sentenceTranslation(negUsually)?.text, "Dia perempuan tidak biasanya memasak makan malam.");
  const everyone = SUBJECTS.find(s => s.text === "everyone")!;
  const ready = COMPLEMENTS.find(c => c.text === "ready")!;
  const negEveryoneAlways: Question = {
    tense: "presentSimple", mode: "nominal", form: "negative", subject: everyone, complement: ready,
    timeSignal: "always", answer: conjugateNominal("presentSimple", everyone, ready, "negative", { mid: "always" }),
  };
  assert.equal(sentenceTranslation(negEveryoneAlways)?.text, "Tidak semua orang selalu siap.");

  // "have (two phones)" stays in normal Simple/Perfect drills without action time signals or Where/When.
  const originalRandom = Math.random;
  let seed = 777111;
  Math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  let sawHave = false;
  try {
    for (const tense of ["presentSimple", "pastSimple", "futureSimple", "presentPerfect", "pastPerfect", "futurePerfect"] as const) {
      for (const form of ["positive", "negative", "yesNoQuestion", "whQuestion"] as SentenceForm[]) {
        for (let i = 0; i < 60; i++) {
          const q = generateQuestion({ tense, mode: "verbal", form, includeRare: false });
          if (q.verb?.base === "have") {
            sawHave = true;
            assert.equal(q.timeSignal, undefined, q.answer);
            assert.notEqual(q.whWord, "Where", q.answer);
            assert.notEqual(q.whWord, "When", q.answer);
            assert.ok(sentenceTranslation(q), q.answer);
          }
        }
      }
    }
    assert.equal(sawHave, true, "have (two phones) should remain active in normal drills");
  } finally {
    Math.random = originalRandom;
  }
});

test("Fase 2 & 3 semantic guardrails eliminate nominal, subject, verbal, time-signal, WH, and passive clashes", () => {
  const originalRandom = Math.random;
  let seed = 20261213;
  Math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const negativeBehavioral = new Set(["rude", "noisy", "impatient", "selfish"]);
  const humanScheduleSignals = new Set(["every Sunday", "on Mondays", "when I called", "before the meeting", "before she arrived", "before the bus arrived"]);
  const newlyOddPassives = new Set(["find", "call", "ask", "choose", "follow", "save", "protect", "give", "buy", "study", "spend", "win", "raise", "do"]);
  const dailyRoutineSignals = new Set(["every day", "every Sunday", "on Mondays"]);
  const bigOneOffVerbs = new Set(["buy", "build", "paint", "move", "find", "sign", "plan", "finish", "repair", "develop"]);
  const placeModifierRe = /(?:in the office|in this class|near the windows|near the door)$/;
  let sawLongTermPresentPerfCont = false;

  try {
    for (const tense of TENSE_ORDER) {
      const perfect = tense.includes("Perfect");
      const perfectContinuous = tense.includes("PerfectContinuous");
      const continuous = tense.includes("Continuous");
      for (const mode of ["verbal", "nominal", "passive"] as Mode[]) {
        if (mode === "nominal" && (perfectContinuous || tense === "futureContinuous")) continue;
        for (const form of ["positive", "negative", "yesNoQuestion", "whQuestion"] as SentenceForm[]) {
          for (let i = 0; i < 50; i++) {
            const q = generateQuestion({ tense, mode, form, includeRare: true });
            assert.equal(checkAnswer(q, q.answer).correct, true, q.answer);
            assert.ok(sentenceTranslation(q), q.answer);
            assert.ok(sentenceReading(q.answer, q), q.answer);

            if (form === "negative" && mode !== "passive") {
              assert.notEqual(q.subject.role, "indefinite", `Indefinite subject in negative: ${q.answer}`);
            }

            if (mode === "nominal" && q.complement) {
              const comp = q.complement;
              if (tense === "futureSimple" || tense === "futurePerfect") {
                assert.notEqual(comp.text, "sick", q.answer);
                assert.equal(negativeBehavioral.has(comp.text), false, q.answer);
              }
              if (perfect) assert.notEqual(comp.text, "hungry", q.answer);
              if (comp.text === "hungry" && q.timeSignal) {
                assert.equal(["last week", "two days ago", "next week"].includes(q.timeSignal), false, q.answer);
              }
              if (comp.text === "ready" && q.timeSignal) {
                assert.equal(["lately", "recently", "for three days", "since Monday", "for a week"].includes(q.timeSignal), false, q.answer);
              }
              if (comp.kind === "adverb") {
                assert.equal(placeModifierRe.test(q.subject.text), false, `Double location: ${q.answer}`);
                if (comp.text === "in the office") {
                  assert.notEqual(q.subject.role, "child", q.answer);
                  assert.notEqual(q.subject.role, "student", q.answer);
                }
              }
              if (comp.text === "a student") {
                assert.notEqual(q.subject.text, "my parents", q.answer);
              }
              if (q.subject.entity === "thing") {
                assert.notEqual(comp.text, "at home", q.answer);
                if (q.subject.text === "it") assert.ok(comp.text === "ready" || comp.text === "here", q.answer);
                if (q.subject.text === "the machines") assert.notEqual(comp.text, "in the office", q.answer);
                assert.notEqual(q.whWord, "How", q.answer);
              }
              if (q.subject.text === "I" && (form === "yesNoQuestion" || form === "whQuestion")) {
                assert.notEqual(comp.kind, "noun", q.answer);
                assert.notEqual(comp.kind, "adverb", q.answer);
                assert.notEqual(q.whWord, "How", q.answer);
                if (form === "yesNoQuestion" && !continuous) assert.equal(comp.text, "ready", q.answer);
              }
            }

            if (mode === "verbal" && q.verb) {
              const v = q.verb;
              if (v.adultOnly) {
                assert.notEqual(q.subject.role, "child", q.answer);
                assert.notEqual(q.subject.role, "student", q.answer);
              }
              if (v.base === "do" && v.object === "the homework") {
                assert.notEqual(q.subject.role, "profession", q.answer);
                assert.notEqual(q.subject.text, "my parents", q.answer);
              }
              if (v.base === "produce" && v.object === "goods") {
                assert.ok(["the workers", "they", "we"].includes(q.subject.text), q.answer);
              }
              if (q.subject.entity === "animal") {
                assert.notEqual(v.base, "find", q.answer);
                if (q.timeSignal) assert.equal(humanScheduleSignals.has(q.timeSignal), false, q.answer);
              }
              if (q.subject.entity === "thing") {
                if (q.timeSignal) assert.equal(humanScheduleSignals.has(q.timeSignal), false, q.answer);
                assert.notEqual(q.whWord, "Where", q.answer);
                if (v.base === "make" && v.object === "a noise") assert.notEqual(q.whWord, "What", q.answer);
              }
              if ((v.stative || v.stateLike) && form === "whQuestion") {
                assert.notEqual(q.whWord, "Where", q.answer);
                assert.notEqual(q.whWord, "When", q.answer);
              }
              if (v.base === "eat") {
                assert.equal(perfectContinuous, false, q.answer);
                if (q.timeSignal) assert.equal(/p\.m\./.test(q.timeSignal), false, q.answer);
              }
              if (v.base === "cook" && q.timeSignal) {
                assert.equal(q.timeSignal === "all morning" || q.timeSignal === "since 7 a.m.", false, q.answer);
              }
              if (bigOneOffVerbs.has(v.base) && q.timeSignal) {
                assert.equal(dailyRoutineSignals.has(q.timeSignal), false, q.answer);
              }
              if (v.broadActivity) {
                if (continuous && !perfectContinuous) assert.fail(`broadActivity in simple continuous: ${q.answer}`);
                if (tense === "pastPerfectContinuous") assert.fail(`broadActivity in pastPerfectContinuous: ${q.answer}`);
                if (perfectContinuous && q.timeSignal) {
                  assert.ok(["for two years", "for ten years by 2028", "by 2028"].includes(q.timeSignal), q.answer);
                }
              }
              if ((v.base === "run" || v.base === "swim") && q.subject.entity !== "thing") {
                assert.equal(perfect, false, q.answer);
              }
              if (q.timeSignal === "when I called") {
                assert.notEqual(q.subject.text, "I", q.answer);
                assert.notEqual(v.base, "call", q.answer);
              }
              if (q.timeSignal === "before she arrived") assert.notEqual(q.subject.text, "she", q.answer);
              if (q.timeSignal === "before the bus arrived") assert.equal(v.object.includes("the bus"), false, q.answer);
              if (q.timeSignal === "for two years" && tense === "presentPerfectContinuous") sawLongTermPresentPerfCont = true;
              if ((q.timeSignal === "for ten years by 2028" || q.timeSignal === "by 2028")) {
                assert.notEqual(q.subject.role, "child", q.answer);
              }
            }

            if (mode === "passive" && q.verb) {
              assert.equal(newlyOddPassives.has(q.verb.base), false, `Stiff passive: ${q.answer}`);
              if (q.verb.adultOnly) {
                assert.notEqual(q.subject.role, "child", q.answer);
                assert.notEqual(q.subject.role, "student", q.answer);
              }
              if (q.verb.base === "teach") {
                assert.equal(["the pilot", "the engineer", "the workers", "the workers in the office"].includes(q.subject.text), false, q.answer);
              }
              if (q.verb.base === "produce") {
                assert.ok(["the workers", "they", "we"].includes(q.subject.text), q.answer);
              }
              if (q.timeSignal === "when I called") assert.notEqual(q.subject.text, "I", q.answer);
              if (q.timeSignal === "before she arrived") assert.notEqual(q.subject.text, "she", q.answer);
            }
          }
        }
      }
    }
    assert.equal(sawLongTermPresentPerfCont, true, "broadActivity/longTerm verbs should use 'for two years' in Present Perfect Continuous");

    // Nominal How-questions and Perfect noun-complements read naturally in Indonesian.
    const teacher = SUBJECTS.find(s => s.text === "the teacher")!;
    const doctor = COMPLEMENTS.find(c => c.text === "a doctor")!;
    const happy = COMPLEMENTS.find(c => c.text === "happy")!;
    const howPerf: Question = {
      tense: "presentPerfect", mode: "nominal", form: "whQuestion", whWord: "How",
      subject: teacher, complement: happy, answer: conjugateNominal("presentPerfect", teacher, happy, "whQuestion", { wh: "How" }),
    };
    assert.equal(sentenceTranslation(howPerf)?.text, "Bagaimana keadaan guru itu?");
    const futPerfRole: Question = {
      tense: "futurePerfect", mode: "nominal", form: "positive", subject: SUBJECTS.find(s => s.text === "my brother")!,
      complement: doctor, timeSignal: "by 2030",
      answer: conjugateNominal("futurePerfect", SUBJECTS.find(s => s.text === "my brother")!, doctor, "positive", { tail: "by 2030" }),
    };
    assert.equal(sentenceTranslation(futPerfRole)?.text, "Saudara laki-laki saya akan sudah menjadi seorang dokter hingga tahun 2030.");
  } finally {
    Math.random = originalRandom;
  }
});

test("Timeline model maps active sentence clauses, reference anchors, and polarities across all 12 tenses", () => {
  const james = SUBJECTS.find(s => s.text === "James") ?? SUBJECTS.find(s => s.person === 3 && s.number === "singular")!;
  const teacher = EXPLORER_COMPLEMENTS.find(c => c.text === "a teacher")!;

  const nominalBase = changeExplorerQuestion(initialExplorerQuestion(), { mode: "nominal" });
  const pastPerfectNeg = changeExplorerQuestion(nominalBase, {
    subject: james,
    complement: teacher,
    tense: "pastPerfect",
    form: "negative",
  });
  const ppEn = buildTimelineModel(pastPerfectNeg, "en");
  assert.equal(ppEn.polarity, "negative");
  assert.equal(ppEn.showSeparateNow, true);
  assert.match(ppEn.eventCallout.role, /Earlier past state/i);
  assert.equal(ppEn.eventCallout.primary, `${james.text} had not been a teacher`);
  assert.match(ppEn.anchorCallout.role, /Past reference point/i);
  assert.match(ppEn.anchorCallout.primary, /before the class started/);
  assert.match(ppEn.polarityBadge ?? "", /State denied/);

  const presentPerfectNeg = changeExplorerQuestion(pastPerfectNeg, {
    tense: "presentPerfect",
    timeSignal: "today",
  });
  const prpEn = buildTimelineModel(presentPerfectNeg, "en");
  assert.equal(prpEn.showSeparateNow, false);
  assert.match(prpEn.eventCallout.role, /Past state connected to Now/);
  assert.equal(prpEn.eventCallout.primary, `${james.text} has not been a teacher`);
  assert.match(prpEn.anchorCallout.primary, /Present Moment \("Now"\)/);
  assert.match(prpEn.anchorCallout.detail ?? "", /today/);

  const compound = parseTimelineSignal("for two hours when the class started");
  assert.equal(compound.duration, "for two hours");
  assert.equal(compound.anchor, "when the class started");

  const base = initialExplorerQuestion();
  const forms: SentenceForm[] = ["positive", "negative", "yesNoQuestion", "whQuestion"];
  for (const tense of TENSE_ORDER) {
    for (const form of forms) {
      const q = changeExplorerQuestion(base, { tense, form });
      for (const locale of ["en", "id"] as const) {
        const model = buildTimelineModel(q, locale);
        assert.ok(model.eventCallout.role.length > 0);
        assert.ok(model.eventCallout.primary.length > 0);
        assert.ok(model.anchorCallout.role.length > 0);
        assert.ok(model.anchorCallout.primary.length > 0);
        assert.ok(model.caption.includes(TENSE_LABELS[tense]));
        assert.ok(model.anchorX >= 150 && model.anchorX <= 520, `${tense} anchorX out of safe bounds`);
        assert.ok(model.svgActivityX >= 120 && model.svgActivityX <= 490, `${tense} svgActivityX out of safe bounds`);
        if (model.showSeparateNow) {
          assert.ok(Math.abs(model.anchorX - model.nowX) >= 100, `${tense} anchorX too close to nowX`);
        }
      }
    }
  }

  const renderedNegHtml = renderToStaticMarkup(createElement(TensesExplorer, { source: pastPerfectNeg, onBack() {} }));
  assert.match(renderedNegHtml, /tenses-timeline-callouts/);
  assert.match(renderedNegHtml, /had not been a teacher/);
  assert.match(renderedNegHtml, /before the class started/);
  assert.match(renderedNegHtml, /Keadaan disangkal/);
});


test("Articles focus limits choices and checks the article against context", () => {
  const filter = selectSentenceFocus(DEFAULT_MULTI_FILTER, DEFAULT_MULTI_FILTER, "articles");
  assert.deepEqual(quizCombinations(filter), [{ tense: "presentSimple", mode: "verbal", form: "positive" }]);
  for (const pattern of ["articleIndefinite", "articleDefinite"] as const) {
    const next = createQuestionCycle({ ...filter, focusPattern: pattern });
    for (let i = 0; i < 100; i++) {
      const q = next();
      const article = q.verb!.object.split(" ")[0];
      assert.equal(pattern === "articleDefinite", article === "the");
      assert.ok(q.focused?.instruction && q.focused.en?.instruction);
      assert.equal(q.focused.context, undefined);
      assert.match(q.focused.en.instruction, pattern === "articleDefinite" ? /Both people know/ : /No particular/);
      assert.equal(checkAnswer(q, q.answer).correct, true, q.answer);
      assert.equal(checkAnswer(q, q.answer.replace(/\b(a|an|the)\b/, article === "the" ? "a" : "the")).correct, false, q.answer);
    }
  }
});


test("Singular and plural focus follows quantity and rejects wrong noun forms", () => {
  const filter = selectSentenceFocus(DEFAULT_MULTI_FILTER, DEFAULT_MULTI_FILTER, "plurals");
  assert.deepEqual(quizCombinations(filter), [{ tense: "presentSimple", mode: "verbal", form: "positive" }]);
  for (const pattern of ["nounSingular", "nounPlural"] as const) {
    const next = createQuestionCycle({ ...filter, focusPattern: pattern });
    const seen = new Set<string>();
    for (let i = 0; i < 400; i++) {
      const q = next();
      const noun = q.focused!.rows[0].cues.complement!;
      const object = q.verb!.object;
      seen.add(object);
      assert.equal(object.startsWith("one "), pattern === "nounSingular");
      assert.ok(checkAnswer(q, q.answer).correct, q.answer);
      if (pattern === "nounPlural") assert.equal(checkAnswer(q, q.answer.replace(object, object.split(" ")[0] + " " + noun)).correct, false);
    }
    if (pattern === "nounPlural") assert.ok([...seen].some(value => /children$/.test(value)));
  }
});


test("Plural focus cycles through Simple tenses and forms with correct noun and verb structures", () => {
  const filter: MultiQuizFilter = { ...selectSentenceFocus(DEFAULT_MULTI_FILTER, DEFAULT_MULTI_FILTER, "plurals"),
    tenses: ["presentSimple", "pastSimple", "futureSimple"], forms: ["positive", "negative", "yesNoQuestion"] };
  assert.equal(quizCombinations(filter).length, 9);
  for (const pattern of ["nounSingular", "nounPlural"] as const) {
    const next = createQuestionCycle({ ...filter, focusPattern: pattern });
    const seen = new Set<string>();
    for (let i = 0; i < 9; i++) {
      const q = next();
      seen.add(`${q.tense}:${q.form}`);
      assert.ok(q.focused!.rows[0].detail.includes(TENSE_LABELS[q.tense]));
      assert.ok(q.focused!.rows[0].detail.includes(FORM_LABELS[q.form]));
      assert.ok(checkAnswer(q, q.answer).correct, q.answer);
      if (q.form === "negative") {
        const contracted = q.answer.replace(/does not/i, "doesn't").replace(/do not/i, "don't").replace(/did not/i, "didn't").replace(/will not/i, "won't");
        assert.ok(checkAnswer(q, contracted).correct, contracted);
        assert.equal(checkAnswer(q, q.answer.replace(/ not /, " ")).correct, false);
      }
      if (q.form === "yesNoQuestion") assert.match(q.answer, /^(Do|Does|Did|Will) /);
    }
    assert.equal(seen.size, 9);
  }
});


test("Pronoun focus cycles through 27 supported combinations and checks the requested form", () => {
  const filter: MultiQuizFilter = { ...selectSentenceFocus(DEFAULT_MULTI_FILTER, DEFAULT_MULTI_FILTER, "pronouns"),
    tenses: ["presentSimple", "pastSimple", "futureSimple"], forms: ["positive", "negative", "yesNoQuestion"] };
  assert.equal(quizCombinations(filter).length, 27);
  const next = createQuestionCycle(filter);
  const seen = new Set<string>();
  for (let i = 0; i < 27; i++) {
    const q = next();
    const row = q.focused!.rows[0];
    seen.add(`${row.detail}:${q.tense}:${q.form}`);
    assert.ok(checkAnswer(q, q.answer).correct, q.answer);
    assert.ok(q.focused!.instruction && q.focused!.en!.instruction);
    if (q.form === "negative") {
      const contracted = q.answer.replace(/does not/i, "doesn't").replace(/do not/i, "don't").replace(/did not/i, "didn't").replace(/will not/i, "won't");
      assert.ok(checkAnswer(q, contracted).correct, contracted);
    }
    if (row.detail.startsWith("Object pronoun")) assert.equal(checkAnswer(q, q.answer.replace(/\b(him|her|them)\b/i, "us")).correct, false);
    if (row.detail.startsWith("Possessive determiner")) assert.equal(checkAnswer(q, q.answer.replace(/\b(his|her|their)\b/i, "our")).correct, false);
  }
  assert.equal(seen.size, 27);
});


test("Question Formation cycles direct, tag and indirect patterns through three simple tenses", () => {
  const filter: MultiQuizFilter = { ...selectSentenceFocus(DEFAULT_MULTI_FILTER, DEFAULT_MULTI_FILTER, "questions"), tenses: ["presentSimple", "pastSimple", "futureSimple"] };
  assert.equal(quizCombinations(filter).length, 27);
  const next = createQuestionCycle(filter);
  const seen = new Set<string>();
  for (let i = 0; i < 27; i++) {
    const q = next();
    const detail = q.focused!.rows[0].detail;
    seen.add(detail);
    assert.ok(checkAnswer(q, q.answer).correct, q.answer);
    assert.ok(q.focused!.instruction && q.focused!.en!.instruction);
    if (detail.startsWith("Indirect")) {
      assert.match(q.answer, /^(Can you tell me where|Do you know whether) /);
      if (q.focused!.alternatives.length) assert.ok(checkAnswer(q, q.focused!.alternatives[0]).correct);
      const wrong = q.answer.replace(/(where|whether) (Emma|Daniel|she|they) /, "$1 did $2 ");
      assert.equal(checkAnswer(q, wrong).correct, false, wrong);
    } else if (detail.startsWith("Question tag")) {
      assert.match(q.answer, /, (doesn't|don't|didn't|won't|does|do|did|will) (she|he|they|we)\?$/);
      if (q.focused!.alternatives.length) assert.ok(checkAnswer(q, q.focused!.alternatives[0]).correct);
      const changed = q.answer.replace(/, (?:doesn't|don't|didn't|won't|does|do|did|will) /, ", can ");
      assert.equal(checkAnswer(q, changed).correct, false);
    } else if (detail.startsWith("Who: subject")) {
      assert.match(q.answer, /^Who (helps|calls|invites|helped|called|invited|will (help|call|invite)) /);
      assert.equal(checkAnswer(q, q.answer.replace(/^Who /, "Who did ")).correct, false);
    } else assert.match(q.answer, /^(What|Where|When|Who) (do|does|did|will) /);
  }
  assert.equal(seen.size, 27);
});

test("Determiner focus cycles near and far demonstratives across three simple tenses, verbal/nominal modes, and P/N/Q forms", () => {
  const filter: MultiQuizFilter = { ...selectSentenceFocus(DEFAULT_MULTI_FILTER, DEFAULT_MULTI_FILTER, "determiners"),
    tenses: ["presentSimple", "pastSimple", "futureSimple"], modes: ["verbal", "nominal"], forms: ["positive", "negative", "yesNoQuestion"] };
  assert.equal(quizCombinations(filter).length, 18);
  for (const pattern of ["demonstrativeNear", "demonstrativeFar"] as const) {
    const next = createQuestionCycle({ ...filter, focusPattern: pattern });
    const seen = new Set<string>();
    for (let i = 0; i < 18; i++) {
      const q = next();
      seen.add(`${q.tense}:${q.mode}:${q.form}`);
      assert.ok(q.focused!.rows[0].detail.includes(TENSE_LABELS[q.tense]));
      assert.ok(q.focused!.rows[0].detail.includes(FORM_LABELS[q.form]));
      assert.ok(q.focused!.instruction && q.focused!.en!.instruction);
      assert.ok(checkAnswer(q, q.answer).correct, q.answer);
      const guide = sentenceGuide(q);
      assert.equal(normalize(guide.parts.map(part => part.text).join(" ")), normalize(q.answer));
      if (pattern === "demonstrativeNear") {
        assert.match(q.answer, /\b(this|these)\b/i);
        const wrong = q.answer.replace(/\bthis\b/i, "that").replace(/\bthese\b/i, "those");
        assert.equal(checkAnswer(q, wrong).correct, false, wrong);
      } else {
        assert.match(q.answer, /\b(that|those)\b/i);
        const wrong = q.answer.replace(/\bthat\b/i, "this").replace(/\bthose\b/i, "these");
        assert.equal(checkAnswer(q, wrong).correct, false, wrong);
      }
      if (q.form === "negative") {
        const contracted = q.answer.replace(/does not/i, "doesn't").replace(/do not/i, "don't")
          .replace(/did not/i, "didn't").replace(/will not/i, "won't")
          .replace(/is not/i, "isn't").replace(/are not/i, "aren't")
          .replace(/was not/i, "wasn't").replace(/were not/i, "weren't");
        assert.ok(checkAnswer(q, contracted).correct, contracted);
      }
      if (q.form === "yesNoQuestion") {
        assert.match(q.answer, q.mode === "verbal" ? /^(Do|Does|Did|Will) / : /^(Is|Are|Was|Were|Will) /);
      }
    }
    assert.equal(seen.size, 18);
  }
  const markup = renderToStaticMarkup(createElement(SentenceFilters, {
    filter, generalFilter: DEFAULT_MULTI_FILTER, practiceMode: "arrange", onClose() {}, onApply() {},
  }));
  assert.match(markup, /this \/ these \(dekat\)/);
  assert.match(markup, /that \/ those \(jauh\)/);
  assert.match(markup.match(/<button\b[^>]*>Passive[^<]*<\/button>/)![0], /disabled/);
  assert.match(markup.match(/<button\b[^>]*>WH[^<]*<\/button>/)![0], /disabled/);
});

test("Phrasal verb focus cycles separable noun/pronoun and inseparable patterns through three simple tenses and P/N/Q forms", () => {
  const filter: MultiQuizFilter = { ...selectSentenceFocus(DEFAULT_MULTI_FILTER, DEFAULT_MULTI_FILTER, "phrasalVerbs"),
    tenses: ["presentSimple", "pastSimple", "futureSimple"], modes: ["verbal"], forms: ["positive", "negative", "yesNoQuestion"] };
  assert.equal(quizCombinations(filter).length, 27);
  const next = createQuestionCycle(filter);
  const seen = new Set<string>();
  for (let i = 0; i < 27; i++) {
    const q = next();
    const detail = q.focused!.rows[0].detail;
    seen.add(`${detail}:${q.tense}:${q.form}`);
    assert.ok(q.focused!.instruction && q.focused!.en!.instruction);
    assert.ok(checkAnswer(q, q.answer).correct, q.answer);
    const guide = sentenceGuide(q);
    assert.equal(normalize(guide.parts.map(part => part.text).join(" ")), normalize(q.answer));
    if (detail.startsWith("Separable + noun")) {
      assert.equal(q.focused!.alternatives.length, 1);
      assert.ok(checkAnswer(q, q.focused!.alternatives[0]).correct, q.focused!.alternatives[0]);
    } else if (detail.startsWith("Separable + pronoun")) {
      assert.equal(q.focused!.alternatives.length, 0);
      assert.match(q.answer, /\b(it|them) (off|on|up|out)[.?]$/);
      const wrong = q.answer.replace(/\b(it|them) (off|on|up|out)([.?])$/, "$2 $1$3");
      assert.equal(checkAnswer(q, wrong).correct, false, wrong);
    } else {
      assert.equal(q.focused!.alternatives.length, 0);
      const wrong = q.answer.replace(/\b(after|for|over|into) (it|them|her|the dog|the keys|the flu|an old friend|the bus)([.?])$/, "$2 $1$3");
      if (wrong !== q.answer) assert.equal(checkAnswer(q, wrong).correct, false, wrong);
    }
    if (q.form === "negative") {
      const contracted = q.answer.replace(/does not/i, "doesn't").replace(/do not/i, "don't")
        .replace(/did not/i, "didn't").replace(/will not/i, "won't");
      assert.ok(checkAnswer(q, contracted).correct, contracted);
    }
    if (q.form === "yesNoQuestion") assert.match(q.answer, /^(Do|Does|Did|Will) /);
  }
  assert.equal(seen.size, 27);
  const markup = renderToStaticMarkup(createElement(SentenceFilters, {
    filter, generalFilter: DEFAULT_MULTI_FILTER, practiceMode: "arrange", onClose() {}, onApply() {},
  }));
  assert.match(markup, /Separable \+ noun/);
  assert.match(markup, /Separable \+ pronoun/);
  assert.match(markup, /Inseparable/);
  assert.match(markup.match(/<button\b[^>]*>Nominal[^<]*<\/button>/)![0], /disabled/);
  assert.match(markup.match(/<button\b[^>]*>Passive[^<]*<\/button>/)![0], /disabled/);
  assert.match(markup.match(/<button\b[^>]*>WH[^<]*<\/button>/)![0], /disabled/);
});

test("Noun clause focus cycles that, whether/if, and statement-order wh-clauses across three simple tenses and P/N/Q forms", () => {
  const filter: MultiQuizFilter = { ...selectSentenceFocus(DEFAULT_MULTI_FILTER, DEFAULT_MULTI_FILTER, "nounClauses"),
    tenses: ["presentSimple", "pastSimple", "futureSimple"], modes: ["verbal"], forms: ["positive", "negative", "yesNoQuestion"] };
  assert.equal(quizCombinations(filter).length, 27);
  const next = createQuestionCycle(filter);
  const seen = new Set<string>();
  for (let i = 0; i < 27; i++) {
    const q = next();
    const clauseDetail = q.focused!.rows[1].detail;
    const connector = clauseDetail.split(" ")[0];
    const patternKey = connector === "that" ? "thatClause" : connector === "whether" ? "whetherClause" : "whClause";
    seen.add(`${patternKey}:${q.tense}:${q.form}`);
    assert.ok(q.focused!.instruction && q.focused!.en!.instruction);
    assert.ok(checkAnswer(q, q.answer).correct, q.answer);
    const guide = sentenceGuide(q);
    assert.equal(normalize(guide.parts.map(part => part.text).join(" ")), normalize(q.answer));
    if (patternKey === "thatClause") {
      assert.equal(q.focused!.alternatives.length, 1);
      assert.ok(checkAnswer(q, q.focused!.alternatives[0]).correct, q.focused!.alternatives[0]);
      assert.ok(!q.focused!.alternatives[0].includes(" that "));
    } else if (patternKey === "whetherClause") {
      assert.equal(q.focused!.alternatives.length, 1);
      assert.ok(checkAnswer(q, q.focused!.alternatives[0]).correct, q.focused!.alternatives[0]);
      assert.match(q.focused!.alternatives[0], /\bif\b/);
    } else {
      assert.equal(q.focused!.alternatives.length, 0);
      const inverted = q.answer.replace(/\b(where|when|what) (Emma|Daniel|they) /, "$1 did $2 ");
      assert.equal(checkAnswer(q, inverted).correct, false, inverted);
    }
    if (q.form === "negative") {
      const contracted = q.answer.replace(/does not/i, "doesn't").replace(/do not/i, "don't");
      assert.ok(checkAnswer(q, contracted).correct, contracted);
    }
    if (q.form === "yesNoQuestion") assert.match(q.answer, /^(Do|Does) /);
  }
  assert.equal(seen.size, 27);
  const markup = renderToStaticMarkup(createElement(SentenceFilters, {
    filter, generalFilter: DEFAULT_MULTI_FILTER, practiceMode: "arrange", onClose() {}, onApply() {},
  }));
  assert.match(markup, /that-clause/);
  assert.match(markup, /whether \/ if/);
  assert.match(markup, /wh-clause \(urutan pernyataan\)/);
  assert.match(markup.match(/<button\b[^>]*>Nominal[^<]*<\/button>/)![0], /disabled/);
  assert.match(markup.match(/<button\b[^>]*>Passive[^<]*<\/button>/)![0], /disabled/);
  assert.match(markup.match(/<button\b[^>]*>WH[^<]*<\/button>/)![0], /disabled/);
});

test("Inversion & Emphasis focus cycles negative adverbial, Not only, and It-cleft patterns with strict word order checks", () => {
  const filter: MultiQuizFilter = { ...selectSentenceFocus(DEFAULT_MULTI_FILTER, DEFAULT_MULTI_FILTER, "inversion"),
    tenses: ["presentSimple", "pastSimple", "presentPerfect"], modes: ["verbal"], forms: ["positive"] };
  assert.equal(quizCombinations(filter).length, 8);
  const next = createQuestionCycle(filter);
  const seen = new Set<string>();
  for (let i = 0; i < 8; i++) {
    const q = next();
    const detail = q.focused!.rows[0].detail;
    seen.add(detail);
    assert.ok(q.focused!.instruction && q.focused!.en!.instruction);
    assert.ok(checkAnswer(q, q.answer).correct, q.answer);
    const guide = sentenceGuide(q);
    assert.equal(normalize(guide.parts.map(part => part.text).join(" ")), normalize(q.answer));
    if (detail.startsWith("Negative adverbial")) {
      assert.match(q.answer, /^(Never|Rarely|Seldom) (do|does|did|have|has) /);
      const uninverted = q.answer.replace(/^(Never|Rarely|Seldom) (do|does|did|have|has) (I|Emma|Daniel|they) /, "$1 $3 $2 ");
      assert.equal(checkAnswer(q, uninverted).correct, false, uninverted);
    } else if (detail.startsWith("Not only")) {
      assert.match(q.answer, /^Not only (do|does|did|have|has) .+, but (she|he|they) /);
      const uninverted = q.answer.replace(/^Not only (do|does|did|have|has) (Emma|Daniel|they) /, "Not only $2 $1 ");
      assert.equal(checkAnswer(q, uninverted).correct, false, uninverted);
    } else {
      assert.match(q.answer, /^It (is|was) (Emma|Daniel|Maya) who /);
      assert.equal(q.focused!.alternatives.length, 1);
      assert.ok(checkAnswer(q, q.focused!.alternatives[0]).correct, q.focused!.alternatives[0]);
      assert.match(q.focused!.alternatives[0], /\bthat\b/);
    }
  }
  assert.equal(seen.size, 8);
  assert.equal(quizCombinations({ ...filter, focusPattern: "cleftEmphasis", tenses: ["presentPerfect"] }).length, 0);
  const markup = renderToStaticMarkup(createElement(SentenceFilters, {
    filter, generalFilter: DEFAULT_MULTI_FILTER, practiceMode: "arrange", onClose() {}, onApply() {},
  }));
  assert.match(markup, /Never \/ Rarely \/ Seldom/);
  assert.match(markup, /Not only … but also/);
  assert.match(markup, /It-cleft \(penekanan\)/);
  assert.match(markup.match(/<button\b[^>]*>Nominal[^<]*<\/button>/)![0], /disabled/);
  assert.match(markup.match(/<button\b[^>]*>Negative[^<]*<\/button>/)![0], /disabled/);
  assert.match(markup.match(/<button\b[^>]*>WH[^<]*<\/button>/)![0], /disabled/);
});

test("Adjectives & Adverbs focus supports manner adverbs and adjective order patterns", () => {
  const mannerFilter = { ...DEFAULT_MULTI_FILTER, focus: "frequencyAdverbs" as const, focusPattern: "mannerAdverb" as const };
  const mannerCombos = quizCombinations(mannerFilter);
  assert.equal(mannerCombos.length, 12);
  assert.ok(mannerCombos.every(c => c.mode === "verbal"));
  const mannerCycle = createQuestionCycle(mannerFilter);
  for (let i = 0; i < 6; i++) {
    const q = mannerCycle();
    assert.ok(q.focused?.rows[0].cues.manner);
    assert.ok(checkAnswer(q, q.answer).correct, q.answer);
  }
  const adjFilter = { ...DEFAULT_MULTI_FILTER, focus: "frequencyAdverbs" as const, focusPattern: "adjectiveOrder" as const };
  const adjCombos = quizCombinations(adjFilter);
  assert.equal(adjCombos.length, 18);
  const adjCycle = createQuestionCycle(adjFilter);
  for (let i = 0; i < 6; i++) {
    const q = adjCycle();
    assert.ok(checkAnswer(q, q.answer).correct, q.answer);
  }
});

test("Passive Voice dedicated focus supports core, modal, get-passive, and reporting passive", () => {
  for (const pattern of ["corePassive", "modalPassive", "getPassive", "reportingPassive"] as const) {
    const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, focus: "passiveVoice", focusPattern: pattern };
    const combos = quizCombinations(filter);
    assert.ok(combos.length > 0, pattern);
    assert.ok(combos.every(c => c.mode === "passive"), pattern);
    const cycle = createQuestionCycle(filter);
    for (let i = 0; i < combos.length; i++) {
      const q = cycle();
      assert.equal(q.mode, "passive");
      assert.ok(checkAnswer(q, q.answer).correct, `${pattern}: ${q.answer}`);
      for (const alt of q.focused?.alternatives ?? []) {
        assert.ok(checkAnswer(q, alt).correct, `${pattern} alt: ${alt}`);
      }
    }
  }
  const markup = renderToStaticMarkup(createElement(SentenceFilters, {
    filter: selectSentenceFocus(DEFAULT_MULTI_FILTER, DEFAULT_MULTI_FILTER, "passiveVoice"),
    generalFilter: DEFAULT_MULTI_FILTER, practiceMode: "arrange", onClose() {}, onApply() {},
  }));
  assert.match(markup, /Modal passive/);
  assert.match(markup, /Get-passive/);
  assert.match(markup, /Reporting passive/);
});

test("Mixed Build Sentences cycles through all 28 topic focuses with valid answers and topic metadata", () => {
  const filter = selectSentenceFocus(DEFAULT_MULTI_FILTER, DEFAULT_MULTI_FILTER, "mixed");
  assert.equal(filter.focus, "mixed");
  assert.equal(quizCombinations(filter).length, 1);
  const next = createQuestionCycle(filter);
  const seen = new Set<string>();
  for (let i = 0; i < 28; i++) {
    const q = next();
    assert.ok(q.mixedFocus);
    seen.add(q.mixedFocus);
    assert.ok(checkAnswer(q, q.answer).correct, `${q.mixedFocus}: ${q.answer}`);
  }
  assert.equal(seen.size, 28);
});

test("TopicGuide pattern-aware highlight resolves valid rule indices for all 28 focuses and renders active badge in ID/EN", () => {
  for (const focus of Object.keys(SENTENCE_TOPIC_BINDINGS) as LegacySentenceFocus[]) {
    const inventory = getSentenceFocusInventory(focus);
    const guide = focus === "gerundInfinitive"
      ? gerundGuide({}, "id")
      : getBasicsTopicGuide(SENTENCE_TOPIC_BINDINGS[focus].topicId, "id");
    for (const pattern of inventory.patterns) {
      if (!pattern.id) continue;
      const indices = matchingGuideRuleIndices(focus, pattern.id, guide.rules);
      assert.ok(indices.length > 0, `Expected guide match for ${focus}:${pattern.id}`);
      for (const idx of indices) {
        assert.ok(idx >= 0 && idx < guide.rules.length, `Out-of-bounds rule index for ${focus}:${pattern.id}`);
      }
    }
  }
  const articlesGuideEn = getBasicsTopicGuide("articles", "en");
  const htmlEn = renderToStaticMarkup(createElement(LocaleProvider, {
    initialLocale: "en",
    children: createElement(TopicGuide, {
      guide: articlesGuideEn,
      activeRuleIndices: matchingGuideRuleIndices("articles", "articleDefinite", articlesGuideEn.rules),
    }),
  }));
  assert.match(htmlEn, /is-active-pattern/);
  assert.match(htmlEn, /Active pattern/);
  assert.doesNotMatch(htmlEn, /Pola aktif/);

  const gerundContrast = gerundGuide({ gerundFamily: "contrast" }, "id");
  const htmlGerund = renderToStaticMarkup(createElement(LocaleProvider, {
    initialLocale: "id",
    children: createElement(TopicGuide, {
      guide: gerundContrast,
      activeRuleIndices: matchingGuideRuleIndices("gerundInfinitive", "stopMeaning", gerundContrast.rules),
    }),
  }));
  assert.match(htmlGerund, /is-active-pattern/);
  assert.match(htmlGerund, /Pola aktif/);
});

test("Mixed Topics level packs filter Build Sentences and Fill-in cleanly across starter, intermediate, and all", () => {
  for (const level of ["starter", "intermediate", "all"] as const) {
    const expectedFocuses = focusesForMixedLevel(level);
    const filter: MultiQuizFilter = { ...selectSentenceFocus(DEFAULT_MULTI_FILTER, DEFAULT_MULTI_FILTER, "mixed"), mixedLevel: level };
    assert.equal(readSentenceFilter(filter)?.mixedLevel, level);
    const next = createQuestionCycle(filter);
    const seen = new Set<string>();
    for (let i = 0; i < expectedFocuses.length; i++) {
      const q = next();
      assert.ok(q.mixedFocus && expectedFocuses.includes(q.mixedFocus as LegacySentenceFocus), `${level}: ${q.mixedFocus}`);
      seen.add(q.mixedFocus);
    }
    assert.equal(seen.size, expectedFocuses.length, level);

    // Fill-in shuffles skip arrange-only topics, which have no fill-in bank.
    const expectedTopics = topicsForMixedLevel(level).filter(hasFillInExercises);
    const nextCloze = createTopicQuestionCycle("all", Math.random, "all", level);
    const seenTopics = new Set<string>();
    for (let i = 0; i < expectedTopics.length; i++) {
      const q = nextCloze();
      assert.ok(expectedTopics.includes(q.topic), `cloze ${level}: ${q.topic}`);
      seenTopics.add(q.topic);
    }
    assert.equal(seenTopics.size, expectedTopics.length, `cloze ${level}`);
  }
  const markup = renderToStaticMarkup(createElement(SentenceFilters, {
    filter: { ...selectSentenceFocus(DEFAULT_MULTI_FILTER, DEFAULT_MULTI_FILTER, "mixed"), mixedLevel: "starter" },
    generalFilter: DEFAULT_MULTI_FILTER, practiceMode: "arrange", onClose() {}, onApply() {},
  }));
  assert.match(markup, /Acak topik/);
  assert.match(markup, /Dasar/);
  assert.match(markup, /Menengah/);
  assert.match(markup, /Semua topik/);
});

test("new sentence focuses (agreement, participles, ellipsis, collocations) generate valid questions across all patterns", () => {
  for (const focus of ["agreement", "participles", "ellipsis", "collocations"] as const) {
    const base = selectSentenceFocus(DEFAULT_MULTI_FILTER, DEFAULT_MULTI_FILTER, focus);
    const combos = quizCombinations(base);
    assert.ok(combos.length > 0, `${focus} has combinations`);
    const next = createQuestionCycle(base);
    for (let i = 0; i < combos.length; i++) {
      const q = next();
      assert.ok(q.focused, `${focus} has focused metadata`);
      assert.ok(q.focused.en, `${focus} has EN metadata`);
      assert.equal(checkAnswer(q, q.answer).correct, true, `${focus}: ${q.answer}`);
      assert.ok(sentenceReading(q.answer, q), `${focus} has reading: ${q.answer}`);
      for (const alt of q.focused.alternatives ?? []) {
        assert.equal(checkAnswer(q, alt).correct, true, `${focus} alt: ${alt}`);
      }
      if (focus === "collocations") {
        const blankPart = q.focused.rows[0].cues.parts?.find(p => p.role === "cue");
        assert.ok(blankPart && blankPart.text.startsWith("___ "), `collocations cue hides target verb: ${blankPart?.text}`);
      }
    }
  }
});

test("Fase 1 passive naturalness: agentless WH, no pronoun agents, definite subjects, both agent forms accepted", () => {
  const originalRandom = Math.random;
  let seed = 20261219;
  Math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const pronounAgent = /\bby (?:me|you|him|her|us|them)\b/;
  const simple: Tense[] = ["presentSimple", "pastSimple", "futureSimple"];
  try {
    const forms: SentenceForm[] = ["positive", "negative", "yesNoQuestion", "whQuestion"];
    for (const tense of TENSE_ORDER) for (const form of forms) {
      const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, tenses: [tense], modes: ["passive"], forms: [form], includeRare: true };
      const blockedWh = form === "whQuestion" && ["futureContinuous", "futurePerfect", "futurePerfectContinuous"].includes(tense);
      if (blockedWh) { assert.equal(quizCombinations(filter).length, 0, tense); continue; }
      const cycle = createQuestionCycle(filter);
      for (let i = 0; i < 60; i++) {
        const q = cycle();
        assert.equal(q.mode, "passive");
        assert.doesNotMatch(q.answer, pronounAgent, `Pronoun agent: ${q.answer}`);
        assert.doesNotMatch(q.answer, /^(?:(?:Why|When|Where) )?(?:\w+ )?(?:A|An|a|an) /, `Indefinite passive subject: ${q.answer}`);
        assert.doesNotMatch(q.verb!.object, /^an? /, q.answer);
        assert.ok(q.activePrompt!.includes(q.verb!.object), `Active prompt keeps the same object: ${q.activePrompt}`);
        assert.equal(checkAnswer(q, q.answer).correct, true, q.answer);
        for (const variant of q.answerVariants ?? []) assert.equal(checkAnswer(q, variant).correct, true, variant);
        assert.ok(sentenceTranslation(q), q.answer);
        if (q.agentOmitted) assert.equal(q.answer.includes(`by ${q.subject.objectForm ?? q.subject.text}`), false, q.answer);
        if (form === "whQuestion") {
          assert.equal(q.agentOmitted, true, q.answer);
          assert.equal(["catch", "throw", "kick", "push", "pull", "cut"].includes(q.verb!.base), false, q.answer);
          if (q.whWord === "When") assert.ok(simple.includes(tense), q.answer);
          if (q.whWord === "Where") assert.ok([...simple, "presentContinuous", "pastContinuous"].includes(tense), q.answer);
        }
        if (q.subject.objectForm) assert.equal(q.agentOmitted, true, q.answer);
      }
    }
  } finally {
    Math.random = originalRandom;
  }
});

test("passive answers accept the agentless and the by-agent version, and the guide explains the choice", () => {
  const write = VERBS.find(v => v.base === "write")!;
  const letterVerb = { ...write, object: "the letter" };
  const emma = SUBJECTS.find(s => s.text === "Emma")!;
  const she = SUBJECTS.find(s => s.text === "she")!;
  const passiveSubject = { text: "the letter", person: 3 as const, number: "singular" as const };
  const withAgent = conjugatePassive("pastSimple", passiveSubject, letterVerb, "positive", { byAgent: "Emma" });
  const withoutAgent = conjugatePassive("pastSimple", passiveSubject, letterVerb, "positive");
  const noun: Question = { tense: "pastSimple", mode: "passive", form: "positive", subject: emma, verb: letterVerb,
    answer: withAgent, answerVariants: [withoutAgent], agentOmitted: false, activePrompt: "Emma wrote the letter" };
  assert.equal(checkAnswer(noun, "The letter was written by Emma.").correct, true);
  assert.equal(checkAnswer(noun, "The letter was written.").correct, true);
  assert.equal(checkAnswer(noun, "The letter was wrote.").correct, false);
  assert.match(sentenceGuide(noun).formula, /by \+ pelaku/);

  const pronoun: Question = { ...noun, subject: she, answer: withoutAgent, answerVariants: [conjugatePassive("pastSimple", passiveSubject, letterVerb, "positive", { byAgent: "her" })], agentOmitted: true, activePrompt: "She wrote the letter" };
  assert.equal(checkAnswer(pronoun, "The letter was written.").correct, true);
  assert.equal(checkAnswer(pronoun, "The letter was written by her.").correct, true);
  assert.doesNotMatch(sentenceGuide(pronoun).formula, /pelaku/);
  assert.ok(sentenceGuide(pronoun).reasons.some(r => /kata ganti/.test(r)));
  assert.equal(sentenceTranslation(pronoun)?.text, "Surat itu ditulis.");
});

test("Fase 2 WH naturalness: no What for fixed chunks, balanced nominal WH, subject questions with Who", () => {
  const originalRandom = Math.random;
  let seed = 7202612;
  Math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const behavioral = new Set(["careful", "rude", "noisy", "polite", "nice", "impatient", "patient", "honest", "helpful", "selfish"]);
  let sawWho = 0;
  let nominalWh = 0;
  let nominalWhy = 0;
  try {
    for (const tense of TENSE_ORDER) for (const mode of ["verbal", "nominal"] as Mode[]) {
      const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, tenses: [tense], modes: [mode], forms: ["whQuestion"], includeRare: true };
      if (!quizCombinations(filter).length) continue;
      const cycle = createQuestionCycle(filter);
      for (let i = 0; i < 80; i++) {
        const q = cycle();
        assert.equal(checkAnswer(q, q.answer).correct, true, q.answer);
        assert.ok(sentenceTranslation(q), q.answer);
        if (["futurePerfect", "futurePerfectContinuous"].includes(tense)) assert.notEqual(q.whWord, "Where", q.answer);
        if (q.mode === "verbal" && q.whWord === "What") assert.notEqual(q.verb!.noWhatObject, true, q.answer);
        if (q.subjectQuestion) {
          sawWho++;
          assert.equal(q.whWord, "Who");
          assert.equal(q.subject.entity, "person", q.answer);
          assert.match(q.answer, /^Who /);
          assert.doesNotMatch(q.answer, /^Who (?:do|does|did) /, q.answer);
          assert.equal(q.answer.includes(` ${q.subject.text} `), false, q.answer);
          if (tense === "presentSimple") assert.ok(q.answer.replace(/[?.]$/, "").split(" ").includes(q.verb!.thirdSingular) || q.answer.includes(" has "), q.answer);
          assert.match(sentenceTranslation(q)!.text, /^Siapa yang /);
        }
        if (q.mode === "nominal") {
          // "Why is he being rude?" is the intended pattern for the being tenses.
          if (!["presentContinuous", "pastContinuous"].includes(tense)) {
            nominalWh++;
            if (q.whWord === "Why") nominalWhy++;
          }
          if (q.whWord === "How long") assert.equal(behavioral.has(q.complement!.text), false, q.answer);
          if (q.whWord === "How") {
            assert.equal(behavioral.has(q.complement!.text), false, q.answer);
            assert.ok(q.subject.person === 3 || q.subject.text === "you", q.answer);
          }
          if (q.whWord === "Why" && q.complement!.kind === "noun") assert.ok(["presentSimple", "pastSimple", "futureSimple"].includes(tense), q.answer);
        }
      }
    }
  } finally {
    Math.random = originalRandom;
  }
  assert.ok(sawWho > 20, `Who subject questions appear (${sawWho})`);
  assert.ok(nominalWhy / nominalWh < 0.55, `Why no longer dominates nominal WH (${nominalWhy}/${nominalWh})`);
});

test("subject questions keep statement order, explain Who and hint against do-support", () => {
  const cook = VERBS.find(v => v.base === "cook")!;
  const parents = SUBJECTS.find(s => s.text === "my parents")!;
  const q: Question = { tense: "presentSimple", mode: "verbal", form: "whQuestion", subject: parents, verb: cook,
    whWord: "Who", subjectQuestion: true, timeSignal: "every day", answer: "Who cooks dinner every day?" };
  assert.equal(checkAnswer(q, "Who cooks dinner every day?").correct, true);
  const doSupport = checkAnswer(q, "Who do my parents cook dinner every day?");
  assert.equal(doSupport.correct, false);
  assert.match(doSupport.hint, /Who.*subjek/);
  const guide = sentenceGuide(q);
  assert.match(guide.formula, /^Who \+ V1\+s\/es \+ /);
  assert.ok(guide.reasons.some(r => /menggantikan subjek/.test(r)));
  assert.equal(sentenceTranslation(q)?.text, "Siapa yang memasak makan malam setiap hari?");
});

test("Fase 3 question subjects: anyone not someone, no odd self-questions, indefinite + state limits", () => {
  const originalRandom = Math.random;
  let seed = 3202612;
  Math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const group = new Set(["plan", "play", "cook", "make", "visit", "wait", "clean", "organize", "invite", "prepare",
    "move", "paint", "build", "watch", "finish", "eat", "leave", "wash", "train", "practice",
    "deliver", "sell", "develop", "design", "test", "solve", "take", "sing", "review"]);
  const simple = ["presentSimple", "pastSimple", "futureSimple"];
  try {
    for (const tense of TENSE_ORDER) for (const mode of ["verbal", "nominal"] as Mode[])
      for (const form of ["positive", "negative", "yesNoQuestion", "whQuestion"] as SentenceForm[]) {
        const filter: MultiQuizFilter = { ...DEFAULT_MULTI_FILTER, tenses: [tense], modes: [mode], forms: [form] };
        if (!quizCombinations(filter).length) continue;
        const cycle = createQuestionCycle(filter);
        for (let i = 0; i < 60; i++) {
          const q = cycle();
          const question = form === "yesNoQuestion" || form === "whQuestion";
          if (question && !q.subjectQuestion) {
            assert.equal(["someone", "somebody"].includes(q.subject.text), false, q.answer);
            if (q.subject.text === "I" || q.subject.text === "we") {
              if (mode === "verbal") {
                assert.equal(q.subject.text, "we", q.answer);
                assert.ok(group.has(q.verb!.base), q.answer);
              } else {
                assert.equal(form, "yesNoQuestion", q.answer);
                assert.ok(q.complement!.text === "ready" || /\bbeing\b/.test(q.answer), q.answer);
              }
            }
          }
          if (mode === "nominal" && q.subject.role === "indefinite" && q.complement!.kind === "adjective") {
            assert.equal(["someone", "somebody"].includes(q.subject.text), false, q.answer);
            assert.ok(simple.includes(tense), q.answer);
          }
          if (mode === "nominal" && q.subject.role === "indefinite") {
            assert.equal(["usually", "often", "always"].includes(q.timeSignal ?? ""), false, q.answer);
          }
        }
      }
  } finally {
    Math.random = originalRandom;
  }
});

test("Fase 4 meaningful sentences: required time frames, rare device subjects, possession limits, no she-clash", () => {
  const originalRandom = Math.random;
  let seed = 4202612;
  Math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const thingTenses = ["presentSimple", "pastSimple", "presentContinuous", "pastContinuous", "presentPerfectContinuous"];
  let verbal = 0;
  let things = 0;
  try {
    const cycle = createQuestionCycle(DEFAULT_MULTI_FILTER);
    for (let i = 0; i < 6000; i++) {
      const q = cycle();
      assert.equal(checkAnswer(q, q.answer).correct, true, q.answer);
      const base = q.verb?.base ?? "";
      if (q.mode === "verbal") {
        verbal++;
        if (q.subject.entity === "thing") {
          things++;
          assert.ok(thingTenses.includes(q.tense), q.answer);
          if (q.whWord) assert.ok(["How", "Why", "What"].includes(q.whWord), q.answer);
          if (q.whWord === "Why") assert.ok(["make", "produce"].includes(base), q.answer);
          if (q.tense === "presentSimple") assert.ok(q.timeSignal || q.form === "whQuestion", q.answer);
        }
        if (q.verb?.stateLike) {
          assert.ok(["presentSimple", "pastSimple"].includes(q.tense), q.answer);
          if (q.form === "whQuestion") assert.equal(q.whWord, "Who", q.answer);
        }
      }
      if (q.mode !== "nominal" && q.tense === "presentSimple") {
        assert.equal(["buy", "build", "paint", "move", "find"].includes(base), false, q.answer);
        if (q.verb?.punctual && q.form !== "whQuestion") assert.ok(q.timeSignal, `Punctual habit without signal: ${q.answer}`);
      }
      if (q.tense === "futurePerfect") {
        assert.notEqual(q.whWord, "When", q.answer);
        if (q.whWord !== "How long") assert.ok(q.timeSignal, `Future Perfect without deadline: ${q.answer}`);
      }
      if (q.mode === "nominal" && ["presentPerfect", "pastPerfect"].includes(q.tense) && q.whWord !== "How long") {
        assert.ok(q.timeSignal, `Perfect be-sentence without time frame: ${q.answer}`);
        if (q.complement!.kind === "noun") assert.match(q.timeSignal!, /^(for|since)/, q.answer);
      }
      if (q.mode !== "passive" && /before she (moved|arrived)/.test(q.answer)) {
        assert.equal(q.subject.person === 3 && q.subject.number === "singular" && q.subject.entity === "person", false, q.answer);
      }
    }
  } finally {
    Math.random = originalRandom;
  }
  assert.ok(things / verbal < 0.06, `Device subjects stay rare (${things}/${verbal})`);
});

test("Fase 6 material panel and Explorer follow the practice rules", () => {
  const cook = VERBS.find(v => v.base === "cook")!;
  const parents = SUBJECTS.find(s => s.text === "my parents")!;
  const emma = SUBJECTS.find(s => s.text === "Emma")!;
  const he = SUBJECTS.find(s => s.text === "he")!;
  const base = initialExplorerQuestion();

  // Passive: definite subject, agent only when useful, agentless WH.
  const passive = changeExplorerQuestion(base, { mode: "passive", tense: "pastSimple", form: "positive" });
  assert.equal(passive.answer, "The letter was written by Emma yesterday.");
  assert.equal(checkAnswer(passive, "The letter was written yesterday.").correct, true);
  const pronoun = changeExplorerQuestion(passive, { subject: he });
  assert.equal(pronoun.answer, "The letter was written yesterday.");
  const passiveWh = changeExplorerQuestion(passive, { form: "whQuestion", tense: "presentPerfect" });
  assert.doesNotMatch(passiveWh.answer, /\bby Emma\b|\ba letter\b/i, passiveWh.answer);
  assert.doesNotMatch(sentenceGuide(passiveWh).formula, /pelaku/);
  const activePair = changeExplorerQuestion(passive, { mode: "verbal", timeSignal: passive.timeSignal });
  assert.match(activePair.answer, /the letter/);
  assert.equal(activePair.agentOmitted, undefined);

  // Nominal Perfect examples carry a real time frame.
  const perfect = changeExplorerQuestion(base, { mode: "nominal", tense: "presentPerfect" });
  assert.equal(perfect.answer, "Emma has been tired since Monday.");

  // A Who question opened in the Explorer keeps statement order; any change returns to inverted WH.
  const who: Question = { tense: "presentSimple", mode: "verbal", form: "whQuestion", subject: parents, verb: cook,
    whWord: "Who", subjectQuestion: true, timeSignal: "every day", answer: "Who cooks dinner every day?" };
  assert.equal(initialExplorerQuestion(who).answer, "Who cooks dinner every day?");
  const changed = changeExplorerQuestion(initialExplorerQuestion(who), { tense: "pastSimple" });
  assert.equal(changed.subjectQuestion, undefined);
  assert.notEqual(changed.whWord, "Who");

  // The material panel mirrors the question: Who note + Who formula; passive note says the agent is optional.
  const whoHtml = renderToStaticMarkup(createElement(SentenceMaterial, { question: { ...who, subject: emma }, solved: false, attempted: false, onExplore() {} }));
  assert.match(whoHtml, /Who \+ V1\+s\/es/);
  assert.match(whoHtml, /tanpa do\/does\/did/);
  assert.match(whoHtml, /Who writes a letter every day\?/);
  const passiveHtml = renderToStaticMarkup(createElement(SentenceMaterial, { question: passiveWh, solved: false, attempted: false, onExplore() {} }));
  assert.match(passiveHtml, /hanya ditulis jika pelakunya informasi penting/);
  assert.doesNotMatch(passiveHtml.match(/sentence-formula">([^<]*)</)![1], /pelaku/);
});

test("transitions build a second sentence with a meaning-matched connector and accept natural variants", () => {
  const items = transitionItems();
  assert.ok(items.length >= 30);
  for (const pattern of TRANSITION_PATTERNS) {
    const tenses = transitionTensesForPattern(pattern.value);
    assert.ok(tenses.length >= 2, pattern.value);
    for (const tense of tenses) {
      assert.ok(TRANSITION_TENSES.includes(tense));
      for (let i = 0; i < 12; i++) {
        const q = buildTransitionQuestion(tense, pattern.value);
        assert.equal(q.tense, tense);
        assert.equal(q.focused?.pattern, pattern.value);
        assert.match(q.answer, pattern.value === "semicolon" ? /^[A-Z][^;]+; [a-z ]+, .+\.$/ : /^[A-Z][a-z ]+, .+\.$/, q.answer);
        for (const answer of [q.answer, ...q.focused!.alternatives]) assert.equal(checkAnswer(q, answer).correct, true, answer);
        // The connector is the graded choice: the distractor in the cue must be marked wrong.
        const [first, second] = q.focused!.rows.at(-1)!.cues.parts![0].text.split(" / ");
        const chosen = q.answer.toLowerCase().includes(`${first},`) ? first : second;
        const distractor = chosen === first ? second : first;
        const swapped = q.answer.replace(new RegExp(chosen, "i"), m => m[0] === m[0].toUpperCase() ? distractor[0].toUpperCase() + distractor.slice(1) : distractor);
        assert.equal(checkAnswer(q, swapped).correct, false, swapped);
        assert.ok(q.focused!.context || pattern.value === "semicolon", q.answer);
        assert.ok(q.focused!.en?.instruction && q.focused!.en.explanation);
      }
    }
  }
  assert.throws(() => buildTransitionQuestion("pastSimple", "alternative"), RangeError);
});

test("transitions stay arrange-only with a matching guide, mixed-level slot, and Build Sentence routes", () => {
  assert.equal(hasFillInExercises("transitions"), false);
  assert.equal(SENTENCE_TOPIC_BINDINGS.transitions.topicId, "transitions");
  assert.ok(topicsForMixedLevel("intermediate").includes("transitions"));
  assert.ok(!topicsForMixedLevel("starter").includes("transitions"));
  const filter = selectSentenceFocus(DEFAULT_MULTI_FILTER, DEFAULT_MULTI_FILTER, "transitions");
  assert.deepEqual(filter.forms, ["positive"]);
  assert.ok(quizCombinations(filter).length >= TRANSITION_PATTERNS.length);
  for (const locale of ["id", "en"] as const) {
    const guide = getBasicsTopicGuide("transitions", locale);
    assert.equal(guide.rules.length, 5);
    for (const pattern of TRANSITION_PATTERNS) {
      assert.ok(matchingGuideRuleIndices("transitions", pattern.value, guide.rules).length, `${locale}:${pattern.value}`);
    }
  }
});
