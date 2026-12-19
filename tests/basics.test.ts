import assert from "node:assert/strict";
import { getPracticeCue } from "../src/grammar/basics/practiceCues";
import test from "node:test";
import { BASICS_POOL, BASICS_TOPIC_GUIDES, checkBasicsAnswer, completedSentence, createDeck, mistakeHint, NO_WORD, type BasicsTopic } from "../src/grammar/basics/engine";
import { BASICS_LABELS, BASICS_SUBLABELS } from "../src/grammar/labels";
import { hasFillInExercises } from "../src/grammar/topicCatalog";

/** Topics with a fill-in bank; arrange-only topics are practiced in Build Sentence. */
const FILL_IN_TOPICS = (Object.keys(BASICS_LABELS) as BasicsTopic[]).filter(hasFillInExercises);
import { checkAnswer } from "../src/grammar/check";
import { DEFAULT_FILTER, generateQuestion } from "../src/grammar/generator";
import { CURATED_QUESTIONS, ARTICLE_OVERRIDES } from "../src/grammar/basics/curated";
import { EXPANSION_QUESTIONS, EXPANSION_GUIDES } from "../src/grammar/basics/topicExpansion";
import { TOPIC_GROUPS, BasicsSession, BasicsTopicPicker } from "../src/ui/BasicsPractice";
import { SentenceStudyPanel } from "../src/ui/SentenceStudyPanel";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server.browser";
import { readFileSync } from "node:fs";
import { QUESTION_PATTERNS, QUESTION_PATTERN_QUESTIONS, questionPattern, questionPatternGuide } from "../src/grammar/basics/questionPatterns";
import { createTopicQuestionCycle } from "../src/grammar/basics/topicCycle";
import { resolveBasicsQuestion } from "../src/grammar/basics/questionsEn";
import { getBasicsTopicGuide } from "../src/grammar/basics/topicGuidesEn";
import { topicApplyFocus } from "../src/grammar/applyPractice";

test("question guides show only sections for the current pattern in both languages", () => {
  for (const locale of ["en", "id"] as const) {
    const guide = getBasicsTopicGuide("questions", locale);
    for (const { id } of QUESTION_PATTERNS) {
      const focused = questionPatternGuide(guide, id, locale);
      assert.ok(focused.rules.length > 0, `${locale}: ${id}`);
      assert.equal(focused.examples.length, 0);
      if (id === "tags") assert.match(focused.rules[0].label, /tags/i);
      if (id === "indirect") assert.match(focused.rules[0].label, /indirect/i);
      if (id === "plans") assert.match(focused.rules[0].label, /going to/i);
    }
  }
});

test("Mixed topics replace every choice list with a base form or contextual cue in both locales", () => {
  for (const locale of ["en", "id"] as const) {
    let choices = 0;
    for (const source of BASICS_POOL) {
      const q = resolveBasicsQuestion(source, locale);
      const before = JSON.stringify(q);
      const cue = getPracticeCue(q, locale);
      if (q.cue?.includes("/")) {
        choices++;
        assert.ok(cue, q.id);
        assert.ok(!cue.text.includes("/"), `${q.id}: ${cue.text}`);
      }
      if (q.topic === "prepositions") {
        assert.equal(cue?.kind, "context", q.id);
        assert.doesNotMatch(cue!.text, /[“”"]|\bin\s*\/\s*at\b/);
      }
      assert.equal(JSON.stringify(q), before, "presentation must not change the answer key or feedback");
    }
    assert.ok(choices > 300);
    const order = BASICS_POOL.find(q => q.cue === "usually eats / eats usually")!;
    assert.deepEqual(getPracticeCue(order, locale), { kind: "words", text: "eat · usually" });
    for (const [cue, base] of [["Kept / Keeping", "keep"], ["Walking / Walked", "walk"], ["Having finished / Finishing", "finish"], ["is / are", "be"], ["to wait / wait", "wait"]]) {
      const q = resolveBasicsQuestion(BASICS_POOL.find(q => q.cue === cue)!, locale);
      assert.deepEqual(getPracticeCue(q, locale), { kind: "baseVerb", text: base });
    }
  }
});

test("Question Formation covers each pattern independently and preserves the mixed topic cycle", () => {
  assert.equal(QUESTION_PATTERN_QUESTIONS.length, 16);
  for (const { id } of QUESTION_PATTERNS) {
    const expected = BASICS_POOL.filter(q => q.topic === "questions" && questionPattern(q) === id);
    assert.ok(expected.length >= 2, id);
    const next = createTopicQuestionCycle("questions", () => .4, id);
    const firstCycle = Array.from({ length: expected.length }, () => next());
    assert.deepEqual(new Set(firstCycle.map(q => q.id)), new Set(expected.map(q => q.id)), id);
    assert.notEqual(next().id, firstCycle.at(-1)!.id, id);
    for (const q of firstCycle) assert.equal(questionPattern(q), id);
  }
  assert.equal(questionPattern(question("question-formation-11")), "indirect");
  assert.equal(questionPattern(question("ext-tag-am-i")), "tags");
  assert.throws(() => createTopicQuestionCycle("articles", Math.random, "negative"), RangeError);
  const nextAll = createTopicQuestionCycle("all", () => .5);
  assert.equal(new Set(Array.from({ length: 28 }, () => nextAll().topic)).size, 28);
});

test("contextual questions accept natural alternatives but reject independent grammar and meaning errors", () => {
  const cases: [string, string[], string[]][] = [
    ["negative-be", ["isn't", "isn’t"], ["doesn't", "is not", "is"]],
    ["negative-full", ["not"], ["don't", "won't"]],
    ["indirect-if", ["if", "whether"], ["that", "where"]],
    ["indirect-order", ["whether the train has left", "if the train has left"], ["whether has the train left", "the train has left"]],
    ["opinion-think", ["she will"], ["will she", "if she will"]],
    ["opinion-that", ["that", "-", "none"], ["if", "whether"]],
    ["confirmation-moving", ["are moving"], ["moving are", "do move"]],
    ["confirmation-negative", ["aren't", "are not"], ["don't", "isn't"]],
    ["plans-be", ["are"], ["do", "will"]],
    ["plans-nominal", ["be"], ["is", "being"]],
    ["plans-wh", ["do"], ["doing", "did"]],
  ];
  for (const [key, accepted, rejected] of cases) for (const locale of ["id", "en"] as const) {
    const q = resolveBasicsQuestion(question(`question-pattern-${key}`), locale);
    assert.ok(q.context);
    for (const value of accepted) assert.equal(checkBasicsAnswer(q, value), "correct", `${key}: ${value}`);
    for (const value of rejected) assert.equal(checkBasicsAnswer(q, value), "incorrect", `${key}: ${value}`);
  }
});

test("both question guides teach negative order, embedded clauses, intention and the limits of text intonation", () => {
  for (const locale of ["id", "en"] as const) {
    const guide = getBasicsTopicGuide("questions", locale);
    const content = JSON.stringify(guide);
    assert.match(content, /Isn't she coming/);
    assert.match(content, /Is she not coming/);
    assert.match(content, /Do you know if she is coming/);
    assert.match(content, /Do you think/);
    assert.match(content, /going to/);
    assert.match(content, locale === "en" ? /does not assess spoken intonation/ : /tidak menilai intonasi lisan/);
    assert.ok(guide.rules.every(rule => rule.visual?.examples.length));
  }
});

test("AI application carries each Questions family and the source subtype rather than a generic answer task", () => {
  const representatives = ["negative-be", "indirect-if", "opinion-think", "confirmation-moving", "plans-be"];
  for (const key of representatives) {
    const q = question(`question-pattern-${key}`);
    const focus = topicApplyFocus(q);
    assert.ok(focus.guidance.length <= 2000);
    assert.ok(focus.guidance.includes(q.context!) === false); // Tutor context is localized to English.
    assert.match(focus.guidance, /QUESTION/);
    assert.equal(focus.reference, completedSentence(q));
  }
  assert.match(topicApplyFocus(question("ext-tag-am-i")).guidance, /specific tag subtype/);
  assert.match(topicApplyFocus(question("ext-tag-am-i")).reference, /aren't I/);
  assert.match(topicApplyFocus(question("question-pattern-confirmation-moving")).guidance, /never claim to assess spoken intonation/);
});

test("sentence structure and there/it topics provide guides and independent exercise decks", () => {
  for (const topic of ["sentenceStructure", "thereIt"] as const) {
    const deck = createDeck(topic);
    assert.ok(deck.length >= 10);
    assert.ok(deck.every(q => q.topic === topic));
    assert.ok(BASICS_TOPIC_GUIDES[topic].rules.length >= 6);
    for (const q of deck) assert.equal(checkBasicsAnswer(q, q.answer), "correct");
  }
  assert.equal(checkBasicsAnswer(question("there-it-plural"), "is"), "incorrect");
  assert.equal(checkBasicsAnswer(question("there-it-weather"), "there"), "incorrect");
  assert.equal(checkBasicsAnswer(question("there-it-evaluation"), "to practice"), "correct");
  assert.equal(checkBasicsAnswer(question("there-it-reference"), "a book"), "correct");
  assert.equal(checkBasicsAnswer(question("structure-svoc"), "a letter"), "incorrect");
  assert.equal(checkBasicsAnswer(question("relative-zero-object"), "-"), "correct");
  assert.equal(checkBasicsAnswer(question("relative-required-subject"), "-"), "incorrect");
  assert.equal(checkBasicsAnswer(question("relative-required-nondefining"), "-"), "incorrect");
  assert.equal(checkBasicsAnswer(question("conjunction-before-time"), "after"), "incorrect");
});

test("retired writing packs retain all recognition exercises, article cues and meaning contexts", () => {
  assert.equal(CURATED_QUESTIONS.length, 116);
  for (const source of CURATED_QUESTIONS) {
    const preserved = question(source.id);
    assert.deepEqual(preserved, source);
    assert.ok(createDeck(source.topic).some(q => q.id === source.id));
    assert.equal(checkBasicsAnswer(preserved, preserved.answer), "correct");
    assert.ok(!("skillId" in preserved));
    assert.ok(!("variants" in preserved));
    assert.ok(!("situation" in preserved));
  }
  assert.equal(Object.keys(ARTICLE_OVERRIDES).length, 6);
  for (const [id, overrides] of Object.entries(ARTICLE_OVERRIDES)) {
    const item = question(id);
    assert.equal(item.context, overrides.context);
    assert.equal(item.hint, overrides.hint);
    assert.equal(item.cue, "a / an / the");
  }
  const duration = CURATED_QUESTIONS.filter(q => q.id.startsWith("prep-dur-"));
  assert.equal(duration.length, 6);
  for (const item of duration) assert.doesNotMatch(item.hint, /\b(for|since)\b/i);
  for (const id of ["write-gerunds-stop-purpose", "write-gerunds-remember-memory", "write-gerunds-try-method"]) {
    assert.ok(question(id).context);
  }
  assert.equal(checkBasicsAnswer(question("write-causatives-help"), "to carry"), "correct");
  assert.equal(checkBasicsAnswer(question("write-gerunds-stop-purpose"), "buying"), "incorrect");
});

test("new topics provide independent decks and progressive visual guides through advanced patterns", () => {
  const expected = { agreement: 22, passiveVoice: 24, wishes: 16, ellipsis: 19 } as const;
  for (const [topic, count] of Object.entries(expected)) {
    const deck = createDeck(topic as BasicsTopic);
    assert.equal(deck.length, count, topic);
    assert.ok(deck.every(q => q.topic === topic));
    const guide = BASICS_TOPIC_GUIDES[topic as BasicsTopic];
    assert.ok(guide.rules.length >= 7);
    assert.match(guide.rules[0].label, /^Dasar/);
    assert.match(guide.rules.at(-1)!.label, /^Lanjutan/);
    for (const rule of guide.rules) assert.ok(rule.visual?.examples.length);
    assert.ok(guide.rules.some(rule => rule.visual!.examples.some(example => example.tokens.some(t => t.kind)
      || example.groups?.some(group => group.tokens.some(t => t.kind)))));
  }
  assert.equal(EXPANSION_QUESTIONS.length, 114);
  for (const item of EXPANSION_QUESTIONS) {
    assert.equal(checkBasicsAnswer(item, "  " + item.answer.toUpperCase() + "!  "), "correct");
    for (const accepted of item.acceptedAnswers ?? []) assert.equal(checkBasicsAnswer(item, accepted), "correct");
    assert.equal(checkBasicsAnswer(item, item.answer + " unrelated"), "incorrect");
    assert.equal(mistakeHint(item, "wrong"), item.hint);
  }
  assert.equal(Object.keys(EXPANSION_GUIDES).length, 4);
  assert.ok(BASICS_TOPIC_GUIDES.nounClauses.rules.some(r => /subjunctive/.test(r.label)));
  assert.equal(createDeck("nounClauses").filter(q => q.id.startsWith("topic-")).length, 11);
});

test("new topic answer keys distinguish agreement, passive time, unreal meaning and conversational context", () => {
  const cases: [string, string, string[]][] = [
    ["agreement-a-number", "are", ["is"]], ["agreement-the-number", "is", ["are"]],
    ["agreement-either-or", "is", ["are"]], ["agreement-neither-nor", "are", ["is"]],
    ["agreement-as-well-as", "is", ["are"]], ["agreement-gerund-subject", "requires", ["require"]],
    ["agreement-collective-us", "has", ["have"]],
    ["passiveVoice-continuous", "is being repaired", ["is repairing", "is been repaired"]],
    ["passiveVoice-perfect", "has been checked", ["has checked", "has being checked"]],
    ["passiveVoice-report-person", "to live", ["that lives", "living"]],
    ["passiveVoice-report-earlier", "to have left", ["to leave", "to have leave"]],
    ["passiveVoice-report-received", "to have been destroyed", ["to have destroyed", "to be destroyed"]],
    ["passiveVoice-transitive", "arrived", ["was arrived"]],
    ["wishes-present", "knew", ["know", "had known"]],
    ["wishes-past", "had studied", ["studied", "would study"]],
    ["wishes-high-time", "went", ["go", "will go"]],
    ["wishes-rather-same", "stay", ["stayed", "to stay"]],
    ["wishes-rather-different", "waited", ["wait", "to wait"]],
    ["wishes-rather-past", "had told", ["told", "have told"]],
    ["wishes-as-if-real", "is", ["were"]],
    ["ellipsis-so-am", "So am I", ["So do I", "So I am"]],
    ["ellipsis-neither-can", "Neither can I", ["Neither cannot I", "Neither do I"]],
    ["ellipsis-ones", "ones", ["one"]], ["ellipsis-some", "some", ["ones"]],
    ["ellipsis-uncountable", "some", ["one"]], ["ellipsis-after-to", "to", ["do"]],
    ["ellipsis-because-subject", "she", ["-"]], ["ellipsis-so-confirmation", "he has", ["has he"]],
    ["nounClauses-mandative-go", "go", ["goes", "to go"]],
    ["nounClauses-mandative-past", "leave", ["left", "leaves"]],
    ["nounClauses-mandative-negative", "not be", ["does not be", "not is"]],
    ["nounClauses-mandative-passive", "be checked", ["is checked", "be checking"]],
    ["nounClauses-indicative-suggest", "is", ["be"]],
  ];
  for (const [id, correct, wrong] of cases) {
    const item = question(`topic-${id}`);
    assert.equal(checkBasicsAnswer(item, correct), "correct", id);
    for (const input of wrong) assert.equal(checkBasicsAnswer(item, input), "incorrect", `${id}: ${input}`);
  }
  for (const [id, variants] of [
    ["agreement-collective-uk", ["has", "have"]], ["agreement-neither-of", ["is", "are"]],
    ["wishes-be", ["was", "were"]], ["wishes-as-if-unreal", ["was", "were"]],
    ["nounClauses-mandative-go", ["go", "should go"]],
    ["nounClauses-mandative-negative", ["not be", "shouldn't be", "shouldn’t be"]],
  ] as const) for (const input of variants) assert.equal(checkBasicsAnswer(question(`topic-${id}`), input), "correct");
  assert.equal(checkBasicsAnswer(question("topic-passiveVoice-no-agent"), "-"), "correct");
  assert.equal(checkBasicsAnswer(question("topic-ellipsis-shared-subject"), "-"), "correct");
});

test("Topics navigation contains all fill-in topics once and has no writing route or review prompt", () => {
  const menuTopics = TOPIC_GROUPS.flatMap(group => group.topics);
  assert.deepEqual(new Set(menuTopics), new Set(FILL_IN_TOPICS));
  assert.equal(new Set(menuTopics).size, menuTopics.length);
  assert.equal(BASICS_LABELS.relatives, "Relative Clauses");
  for (const topic of ["agreement", "passiveVoice", "wishes", "ellipsis", "gerunds", "articles"] as const) {
    const html = renderToStaticMarkup(createElement(BasicsSession, { filter: topic }));
    assert.match(html, /lang="en">Check<\/span>/);
    assert.match(html, /Jawaban Anda/);
    assert.doesNotMatch(html, /Pakai dalam kalimat|Tulis satu kalimat|Latihan ulang/);
  }
  const app = readFileSync("src/App.tsx", "utf8");
  assert.doesNotMatch(app, /SkillWriting|WritingReview|openBasicsWriting|DYNAMIC_LESSONS|writingPacks/);
  assert.match(app, /<BasicsPractice\b/);
});

test("desktop topic choices include every supported filter and keep exactly one selected", () => {
  const filters = ["all", ...FILL_IN_TOPICS] as (BasicsTopic | "all")[];
  for (const filter of filters) {
    const markup = renderToStaticMarkup(createElement(BasicsTopicPicker, { compact: true, filter, onChange() {} }));
    const inputs = markup.match(/<input\b[^>]*>/g) ?? [];
    assert.equal(inputs.length, filters.length);
    assert.ok(inputs.every(input => input.includes('type="radio"')));
    assert.equal(new Set(inputs.map(input => input.match(/name="([^"]+)"/)?.[1])).size, 1);
    for (const value of filters) assert.equal(inputs.filter(input => input.includes(`value="${value}"`)).length, 1);
    const selected = inputs.filter(input => input.includes('checked=""'));
    assert.equal(selected.length, 1);
    assert.ok(selected[0].includes(`value="${filter}"`));
    assert.equal((markup.match(/<details[^>]*open=""/g) ?? []).length, filter === "all" ? 0 : 1);
    const deck = createDeck(filter);
    assert.ok(deck.length);
    assert.ok(deck.every(item => filter === "all" || item.topic === filter));
  }
  const mobile = renderToStaticMarkup(createElement(BasicsTopicPicker, { filter: "gerunds", onChange() {} }));
  assert.equal((mobile.match(/class="topic-pill(?: active)?\s*"/g) ?? []).length, filters.length);
  assert.equal((mobile.match(/class="topic-pill active"/g) ?? []).length, 1);

  for (const topic of Object.keys(BASICS_LABELS) as BasicsTopic[]) {
    assert.ok(BASICS_SUBLABELS[topic].length > 5, topic);
  }
  const searched = renderToStaticMarkup(createElement(BasicsTopicPicker, { compact: true, filter: "all", query: "pasif", onChange() {} }));
  assert.match(searched, /Passive Voice/);
  assert.doesNotMatch(searched, /Campuran · semua topik/);
  assert.equal((searched.match(/<details[^>]*open=""/g) ?? []).length, 1);
  const emptySearch = renderToStaticMarkup(createElement(BasicsTopicPicker, { compact: true, filter: "all", query: "zzztidakada", onChange() {} }));
  assert.match(emptySearch, /Topik tidak ditemukan/);
});

test("the Topics companion starts with guidance and keeps answer analysis unavailable before completion", () => {
  const props = {
    open: false, onOpen() {}, view: "material" as const, onViewChange() {}, onClose() {},
    solved: false, supportsAnalysis: true, title: "Materi topik", emptyTitle: "Pelajari topik ini",
    children: createElement("p", null, "Topic explanation"),
  };
  const closed = renderToStaticMarkup(createElement(SentenceStudyPanel, props));
  assert.match(closed, /Pelajari topik ini/);
  assert.match(closed, /Buka materi/);
  assert.doesNotMatch(closed, /Topic explanation|Analisis jawaban/);
  const opened = renderToStaticMarkup(createElement(SentenceStudyPanel, { ...props, open: true }));
  assert.match(opened, /Materi topik/);
  assert.match(opened, /Topic explanation/);
  assert.match(opened, /disabled="">Analisis jawaban/);
  const finished = renderToStaticMarkup(createElement(SentenceStudyPanel, { ...props, open: true, solved: true }));
  assert.doesNotMatch(finished, /disabled=""/);
});

function question(id: string) {
  const result = BASICS_POOL.find((q) => q.id === id);
  assert.ok(result, id);
  return result;
}

test("all generated questions have one blank, hints, and unique IDs", () => {
  assert.equal(new Set(BASICS_POOL.map((q) => q.id)).size, BASICS_POOL.length);
  for (const q of BASICS_POOL) {
    assert.equal(q.prompt.split("___").length, 2, q.id);
    assert.ok(q.explanation.length > 20, q.id);
    assert.ok(q.hint.length > 15, q.id);
    assert.ok(q.answer.trim(), q.id);
    assert.equal(checkBasicsAnswer(q, q.answer), "correct", q.id);
    if (q.answer === NO_WORD) {
      assert.equal(checkBasicsAnswer(q, "-"), "correct", q.id);
    }
    assert.ok(!completedSentence(q).includes("___"), q.id);
    assert.ok(!completedSentence(q).includes(NO_WORD), q.id);
  }
});

test("Grammar Basics retains relative pronoun questions and excludes the retired insert exercises", () => {
  assert.ok(createDeck("relatives").length > 0);
  assert.ok(!BASICS_POOL.some(q => q.id.startsWith("rel-insert-")));
});

test("each topic deck covers its pool exactly once and avoids the previous boundary item", () => {
  for (const filter of ["all", ...FILL_IN_TOPICS] as const) {
    const typedFilter = filter as Parameters<typeof createDeck>[0];
    const deck = createDeck(typedFilter);
    const expected = BASICS_POOL.filter((q) => filter === "all" || q.topic === filter);
    assert.deepEqual(new Set(deck.map((q) => q.id)), new Set(expected.map((q) => q.id)));
    assert.equal(deck.length, expected.length);
    for (let i = 0; i < 20; i++) assert.notEqual(createDeck(typedFilter, deck[0].id)[0].id, deck[0].id);
  }
});

test("no word must be selected explicitly; whitespace and case are tolerated", () => {
  const q = question("article-language-English");
  assert.equal(checkBasicsAnswer(q, "  "), "empty");
  assert.equal(checkBasicsAnswer(q, NO_WORD), "correct");
  assert.equal(checkBasicsAnswer(q, "the"), "incorrect");
  assert.equal(completedSentence(q), "We speak English at home.");
  const general = question("article-general-Cats");
  assert.equal(completedSentence(general), "Cats need water.");
  assert.equal(checkBasicsAnswer(question("plural-child-two"), "  CHILDREN  "), "correct");
});

test("sound rules, irregulars, and time expressions have accurate keys", () => {
  const cases = {
    "article-role-Maya-university student": "a",
    "article-role-Maya-honest person": "an",
    "article-known-book": "the",
    "article-unique-sun": "the",
    "plural-child-two": "children",
    "plural-baby-three": "babies",
    "plural-toy-two": "toys",
    "plural-sheep-five": "sheep",
    "plural-book-one": "book",
    "prep-time-Monday": "on",
    "prep-time-July": "in",
    "prep-time-noon": "at",
    "prep-time-next Monday": NO_WORD,
    "prep-point-bus-stop": "at",
    "pronoun-obj-me": "me",
    "pronoun-posadj-my": "my",
    "pronoun-pospro-mine": "mine",
    "pronoun-refl-myself": "myself",
    "quant-much-water": "much",
    "quant-many-books": "many",
    "quant-some-milk": "some",
    "quant-any-bread": "any",
    "quant-afew-minutes": "a few",
    "quant-alittle-salt": "a little",
    "comp-comp-taller": "taller",
    "comp-comp-heavier": "heavier",
    "comp-comp-expensive": "more expensive",
    "comp-sup-interesting": "most interesting",
    "comp-comp-better": "better",
    "comp-sup-worst": "worst",
    "adjadv-adv-fluently": "fluently",
    "adjadv-irreg-well": "well",
    "adjadv-irreg-hard": "hard",
    "adjadv-ed-bored": "bored",
    "adjadv-ing-boring": "boring",
    "gerund-subject-swim": "swimming",
    "gerund-prep-without-say": "saying",
    "gerund-verb-enjoy-read": "reading",
    "infinitive-verb-decide-buy": "to buy",
    "rel-nondef-which-laptop": "which",
    "rel-that-only-best-movie": "that",
    "rel-def-thing-book": "that",
    "rel-who-doctor": "who",
    "rel-whose-student": "whose",
    "rel-where-cafe": "where",
    "modal-ability-now-swim": "can",
    "modal-ability-past-run": "could",
    "modal-advice-rest": "should",
    "modal-obligation-seatbelt": "must",
    "modal-prohibition-smoke": "must not",
    "modal-possibility-rain": "might",
    "conj-contrast-but": "but",
    "conj-contrast-although-front": "although",
    "conj-reason-because": "because",
    "conj-result-so": "so",
    "conj-condition-if": "if",
    "conj-condition-unless": "unless",
    "conj-time-until": "until",
    "conj-time-while": "while",
    "prep-dur-for-hours": "for",
    "prep-dur-since-2022": "since",
    "prep-adj-interested-in": "in",
    "prep-adj-good-at": "at",
    "habit-used-to-past": "used to",
    "habit-be-used-to-ing": "am used to",
    "cond-zero-boil": "boils",
    "cond-first-study": "will study",
    "cond-second-money": "would buy",
    "cond-third-study": "would have passed",
    "cond-mixed-sleep": "would not be",
    "colloc-give-feedback": "give",
    "colloc-make-decision": "make",
    "colloc-make-progress": "make",
    "colloc-pay-attention": "pay",
    "colloc-gain-experience": "gain",
    "colloc-take-responsibility": "take",
  };
  for (const [id, answer] of Object.entries(cases)) assert.equal(question(id).answer, answer, id);
  // Defining relative clauses accept both that and which; non-defining comma clauses require which
  assert.equal(checkBasicsAnswer(question("rel-def-thing-book"), "which"), "correct");
  assert.equal(checkBasicsAnswer(question("rel-def-thing-book"), "that"), "correct");
  assert.equal(checkBasicsAnswer(question("rel-nondef-which-laptop"), "that"), "incorrect");
  assert.match(mistakeHint(question("rel-nondef-which-laptop"), "that"), /koma/);
  assert.match(mistakeHint(question("rel-where-cafe"), "which"), /where/);
  assert.equal(checkBasicsAnswer(question("infinitive-verb-decide-buy"), "  to   buy "), "correct");
  assert.match(mistakeHint(question("infinitive-verb-decide-buy"), "buying"), /to-infinitive/);
  // Pronouns, Quantifiers, Comparatives, Adjectives/Adverbs
  assert.match(mistakeHint(question("pronoun-pospro-mine"), "my"), /mine/);
  assert.match(mistakeHint(question("pronoun-posadj-my"), "mine"), /my/);
  assert.match(mistakeHint(question("quant-much-water"), "many"), /much/);
  assert.match(mistakeHint(question("quant-any-bread"), "some"), /any/);
  assert.match(mistakeHint(question("comp-comp-taller"), "more tall"), /taller/);
  assert.match(mistakeHint(question("comp-comp-better"), "gooder"), /better/);
  assert.match(mistakeHint(question("adjadv-ed-bored"), "boring"), /bored/);
  assert.match(mistakeHint(question("adjadv-irreg-hard"), "hardly"), /hard/);
  // Modals & Conjunctions
  assert.equal(checkBasicsAnswer(question("modal-prohibition-smoke"), "mustn't"), "correct");
  assert.equal(checkBasicsAnswer(question("modal-possibility-rain"), "may"), "correct");
  assert.match(mistakeHint(question("modal-ability-past-run"), "can"), /could/);
  assert.equal(checkBasicsAnswer(question("conj-contrast-although-front"), "even though"), "correct");
  assert.match(mistakeHint(question("conj-contrast-although-front"), "but"), /although/);
  assert.match(mistakeHint(question("conj-condition-unless"), "if"), /unless/);
  // Expanded Prepositions, Conditionals, Collocations
  assert.match(mistakeHint(question("prep-dur-for-hours"), "since"), /for/);
  assert.match(mistakeHint(question("prep-dur-since-2022"), "for"), /since/);
  assert.match(mistakeHint(question("cond-first-rain"), "will rain"), /rains/);
  assert.match(mistakeHint(question("cond-third-study"), "would pass"), /would have passed/);
  assert.match(mistakeHint(question("colloc-make-decision"), "do"), /make a decision/);
});

test("existing sentence generator and checker still agree", () => {
  for (let i = 0; i < 100; i++) {
    const q = generateQuestion(DEFAULT_FILTER);
    assert.equal(checkAnswer(q, q.answer).correct, true, q.answer);
  }
});

test("every basics topic has a complete topic guide and questions avoid spoiler contexts", () => {
  assert.equal(TOPIC_GROUPS.length, 8);
  for (const topic of Object.keys(BASICS_LABELS) as BasicsTopic[]) {
    const guide = BASICS_TOPIC_GUIDES[topic];
    assert.ok(guide, `missing guide for ${topic}`);
    assert.ok(guide.summary.length > 20, topic);
    assert.ok(guide.rules.length >= 4, topic);
    assert.ok(guide.examples.length >= 3, topic);
    const deck = createDeck(topic);
    if (hasFillInExercises(topic)) assert.ok(deck.length >= 10, `${topic} deck too small: ${deck.length}`);
    else assert.equal(deck.length, 0, `${topic} is arrange-only but has fill-in questions`);
  }
  for (const q of BASICS_POOL) {
    if (q.topic === "conditionals" || q.topic === "quantifiers" || q.topic === "modals" || q.topic === "prepositions") {
      assert.equal(q.context, undefined, `unexpected spoiler context on ${q.id}`);
    }
  }
  // Verify mistakeHint returns question-specific hint for structure and thereIt topics instead of plural fallback
  assert.equal(mistakeHint(question("structure-adverbs"), "at home quietly"), question("structure-adverbs").hint);
  assert.equal(mistakeHint(question("there-it-weather"), "there"), question("there-it-weather").hint);
  // Verify expanded bestseller questions
  assert.equal(checkBasicsAnswer(question("habit-used-to-vs-would-state"), "used to"), "correct");
  assert.equal(checkBasicsAnswer(question("habit-used-to-vs-would-state"), "would"), "incorrect");
  assert.equal(checkBasicsAnswer(question("ext-det-the-other-two"), "the other"), "correct");
  assert.equal(checkBasicsAnswer(question("ext-report-neg-command"), "not to"), "correct");
  assert.equal(checkBasicsAnswer(question("ext-part-perfect-having"), "having finished"), "correct");
  assert.equal(checkBasicsAnswer(question("ext-invert-hardly"), "had I left"), "correct");
  assert.equal(checkBasicsAnswer(question("ext-invert-cleft-what"), "what"), "correct");
  assert.equal(checkBasicsAnswer(question("ext-tag-am-i"), "aren't I"), "correct");
  assert.equal(checkBasicsAnswer(question("ext-tag-lets"), "shall we"), "correct");
  assert.equal(checkBasicsAnswer(question("ext-word-such-noun"), "such"), "correct");
  assert.equal(checkBasicsAnswer(question("ext-modal-deduction-cant-be"), "can't be"), "correct");
  assert.equal(checkBasicsAnswer(question("ext-phrasal-turn-off-pronoun"), "turn it down"), "correct");
  assert.equal(checkBasicsAnswer(question("ext-caus-passive-made"), "to wait"), "correct");
  assert.equal(checkBasicsAnswer(question("ext-art-inst-hospital"), "-"), "correct");
  assert.equal(checkBasicsAnswer(question("ext-plur-uncount-furniture"), "furniture"), "correct");
  assert.equal(checkBasicsAnswer(question("ext-pro-each-other"), "each other"), "correct");
  assert.equal(checkBasicsAnswer(question("ext-quant-most-of-the"), "most of"), "correct");
  assert.equal(checkBasicsAnswer(question("ext-comp-double-the-more"), "the more confident"), "correct");
  assert.equal(checkBasicsAnswer(question("ext-prep-by-deadline"), "by"), "correct");
  assert.equal(checkBasicsAnswer(question("ext-conj-despite-noun"), "in spite of"), "correct");
  assert.equal(checkBasicsAnswer(question("ext-rel-quantifier-of-whom"), "whom"), "correct");
  assert.equal(checkBasicsAnswer(question("ext-cond-in-case"), "in case"), "correct");
  assert.equal(checkBasicsAnswer(question("ext-gerund-passive-being"), "being"), "correct");
});
