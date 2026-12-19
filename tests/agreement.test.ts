import assert from "node:assert/strict";
import test from "node:test";
import { AGREEMENT_EXAMPLES, AGREEMENT_HAVE_FORMS, AGREEMENT_PATTERNS, AGREEMENT_SUBJECTS } from "../src/grammar/basics/agreementBlueprint";
import { checkBasicsAnswer, completedSentence, type BasicsQuestion } from "../src/grammar/basics/engine";
import { SUBJECTS } from "../src/grammar/data/subjects";
import { VERBS } from "../src/grammar/data/verbs";
import { nominalClusters, verbalClusters } from "../src/grammar/engine";
import { agreementSelections, generateAgreementQuestion } from "../src/grammar/basics/agreementGenerator";
import { resolveBasicsQuestion } from "../src/grammar/basics/questionsEn";
import { BASICS_POOL, mistakeHint } from "../src/grammar/basics/engine";
import { createTopicQuestionCycle, REPLACED_AGREEMENT_IDS } from "../src/grammar/basics/topicCycle";
import type { AgreementQuestion } from "../src/grammar/basics/agreementGenerator";
import { BASICS_LABELS } from "../src/grammar/labels";
import { hasFillInExercises } from "../src/grammar/topicCatalog";
import { INITIAL_SENTENCE_SESSION, sentenceSessionReducer } from "../src/ui/sentenceSession";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server.browser";
import { LocaleProvider } from "../src/i18n/LocaleContext";
import { BasicsSession } from "../src/ui/BasicsPractice";

function seededRandom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

test("negative and Yes/No agreement fixtures use be or do-support with a single-word blank", () => {
  const fixtures = [
    { patternId: "be-present", form: "negative", subjectId: "i", materialId: "ready", prompt: "I ___ not ready now.", answer: "am" },
    { patternId: "be-present", form: "yesNoQuestion", subjectId: "i", materialId: "ready", prompt: "___ I ready now?", answer: "am" },
    { patternId: "be-present", form: "negative", subjectId: "machines", materialId: "quiet", prompt: "The machines ___ not quiet today.", answer: "are" },
    { patternId: "be-present", form: "yesNoQuestion", subjectId: "emma", materialId: "ready", prompt: "___ Emma ready now?", answer: "is" },
    { patternId: "verb-present", form: "negative", subjectId: "she", materialId: "study", prompt: "She ___ not study English every evening.", answer: "does" },
    { patternId: "verb-present", form: "yesNoQuestion", subjectId: "she", materialId: "study", prompt: "___ she study English every evening?", answer: "does" },
    { patternId: "verb-present", form: "negative", subjectId: "you", materialId: "watch", prompt: "You ___ not watch a movie every weekend.", answer: "do" },
    { patternId: "verb-present", form: "yesNoQuestion", subjectId: "children", materialId: "play", prompt: "___ the children play football every weekend?", answer: "do" },
    { patternId: "have-present", form: "negative", subjectId: "he", materialId: "books", prompt: "He ___ not have any books at home.", answer: "does" },
    { patternId: "have-present", form: "yesNoQuestion", subjectId: "he", materialId: "books", prompt: "___ he have any books at home?", answer: "does" },
    { patternId: "have-present", form: "negative", subjectId: "we", materialId: "time", prompt: "We ___ not have enough time today.", answer: "do" },
    { patternId: "have-present", form: "yesNoQuestion", subjectId: "you", materialId: "time", prompt: "___ you have enough time today?", answer: "do" },
  ] as const;
  for (const fixture of fixtures) {
    for (const locale of ["id", "en"] as const) {
      const q = generateAgreementQuestion(fixture, locale);
      assert.equal(q.prompt, fixture.prompt);
      assert.equal(q.answer, fixture.answer);
      assert.equal(completedSentence(q), fixture.prompt.replace("___", fixture.answer).replace(/^./, c => c.toUpperCase()));
      assert.equal(checkBasicsAnswer(q, fixture.answer), "correct");
      for (const wrong of ["do", "does", "is", "are", "am", "has", "have", "doesn't", "don't", "isn't", "aren't", "does not", "studies"]) {
        if (wrong !== fixture.answer) assert.equal(checkBasicsAnswer(q, wrong), "incorrect");
      }
      assert.match(q.cue!, fixture.patternId === "be-present" ? /am \/ is \/ are/ : /do \/ does/);
      assert.ok(!q.explanation.includes("change y"));
      if (fixture.form === "negative") assert.match(q.explanation, /not/);
    }
  }
});

test("all 276 agreement variants retain localized feedback, subject agreement, and base verbs", () => {
  const selections = agreementSelections({ form: "all" });
  assert.equal(selections.length, 276);
  const seen = new Set<string>();
  for (const selection of selections) {
    const q = generateAgreementQuestion(selection, "en");
    seen.add(q.generation.variationId);
    assert.equal(q.prompt.split("___").length, 2);
    assert.deepEqual(resolveBasicsQuestion(resolveBasicsQuestion(q, "id"), "en"), q);
    assert.equal(checkBasicsAnswer(q, q.answer), "correct");
    assert.match(q.rule, /Present Simple/);
    if (selection.form === "positive") continue;
    const spec = AGREEMENT_SUBJECTS.find(s => s.id === selection.subjectId)!;
    const subject = SUBJECTS.find(s => s.text === spec.text)!;
    const third = subject.person === 3 && subject.number === "singular";
    const expected = selection.patternId === "be-present"
      ? subject.person === 1 && subject.number === "singular" ? "am" : third ? "is" : "are"
      : third ? "does" : "do";
    assert.equal(q.answer, expected);
    assert.ok(!q.prompt.includes("some books"));
    assert.ok(!/\b(studies|watches|plays|reads|has)\b/.test(q.prompt));
    assert.match(q.rule, selection.form === "negative" ? /Negative/ : /Yes\/No question/);
    assert.equal(q.prompt.endsWith("?"), selection.form === "yesNoQuestion");
    for (const value of [q.rule, q.hint, q.explanation, mistakeHint(q, "wrong", "en")]) {
      assert.doesNotMatch(value, /\b(subjek|tunggal|jamak|gunakan|pilih|bentuk|adalah|tambahkan|orang|sehingga)\b/i);
    }
  }
  assert.equal(seen.size, 276);
});

test("Topics renders a generated agreement question with localized controls on its first turn", () => {
  const validPrompts = new Set(agreementSelections({ form: "all" }).map(selection => generateAgreementQuestion(selection).prompt));
  for (const locale of ["id", "en"] as const) {
    const html = renderToStaticMarkup(createElement(LocaleProvider, {
      initialLocale: locale,
      children: createElement(BasicsSession, { filter: "agreement" }),
    }));
    const prompt = html.match(/class="basics-prompt"[^>]*>([^<]+)<\/p>/)?.[1];
    assert.ok(prompt && validPrompts.has(prompt), html);
    assert.match(html, locale === "en" ? /Your answer/ : /Jawaban Anda/);
    assert.doesNotMatch(html, /Maya ___ English every evening/);
  }
});

test("live agreement cycle alternates curated cases and balanced dynamic patterns across boundaries", () => {
  for (const random of [seededRandom(42), seededRandom(9), () => 0, () => 0.999]) {
    const next = createTopicQuestionCycle("agreement", random);
    const curatedIds: string[] = [];
    const expectedCurated = BASICS_POOL.filter(q => q.topic === "agreement" && !REPLACED_AGREEMENT_IDS.has(q.id));
    const generated: AgreementQuestion[] = [];
    const seen = new Set<string>();
    const groups = new Map<string, string[]>();
    const forms = new Map<string, string[]>();
    const recent: string[] = [];
    let previousPattern = "";
    for (let i = 0; i < 1800; i++) {
      const q = next();
      assert.equal(q.topic, "agreement");
      assert.equal(checkBasicsAnswer(q, q.answer), "correct");
      if (i % 2) {
        assert.ok(!("generation" in q));
        assert.ok(!REPLACED_AGREEMENT_IDS.has(q.id));
        curatedIds.push(q.id);
      } else {
        const dynamic = q as AgreementQuestion;
        const { patternId, subjectId, variationId, form } = dynamic.generation;
        assert.notEqual(patternId, previousPattern);
        previousPattern = patternId;
        assert.ok(!recent.includes(variationId), `Repeated ${variationId}`);
        recent.push(variationId);
        if (recent.length > 8) recent.shift();
        seen.add(variationId);
        generated.push(dynamic);
        const subject = SUBJECTS.find(s => s.text === AGREEMENT_SUBJECTS.find(s => s.id === subjectId)!.text)!;
        const key = `${patternId}:${form}`;
        const buckets = groups.get(key) ?? [];
        buckets.push(`${subject.person}:${subject.number}`);
        groups.set(key, buckets);
        const patternForms = forms.get(patternId) ?? [];
        patternForms.push(form);
        forms.set(patternId, patternForms);
      }
    }
    for (let i = 0; i < generated.length; i += 3) {
      assert.equal(new Set(generated.slice(i, i + 3).map(q => q.generation.patternId)).size, 3);
    }
    for (const buckets of groups.values()) {
      for (let i = 0; i < buckets.length; i += 5) assert.equal(new Set(buckets.slice(i, i + 5)).size, 5);
    }
    for (const values of forms.values()) {
      for (let i = 0; i < values.length; i += 3) assert.equal(new Set(values.slice(i, i + 3)).size, 3);
    }
    assert.equal(seen.size, 276);
    for (let i = 0; i + expectedCurated.length <= curatedIds.length; i += expectedCurated.length) {
      assert.deepEqual(new Set(curatedIds.slice(i, i + expectedCurated.length)), new Set(expectedCurated.map(q => q.id)));
      if (i) assert.notEqual(curatedIds[i], curatedIds[i - 1]);
    }
  }
});

test("mixed live cycle gives each topic one turn and other filters retain curated coverage", () => {
  // Arrange-only topics have no fill-in bank, so the fill-in shuffle skips them.
  const topics = (Object.keys(BASICS_LABELS) as (keyof typeof BASICS_LABELS)[]).filter(hasFillInExercises);
  const next = createTopicQuestionCycle("all", seededRandom(5));
  const questions = Array.from({ length: topics.length * 12 }, () => next());
  for (let i = 0; i < questions.length; i += topics.length) {
    assert.deepEqual(new Set(questions.slice(i, i + topics.length).map(q => q.topic)), new Set(topics));
    if (i) assert.notEqual(questions[i].topic, questions[i - 1].topic);
  }
  const agreement = questions.filter(q => q.topic === "agreement");
  assert.equal(agreement.filter(q => "generation" in q).length, 6);
  for (const topic of topics.filter(t => t !== "agreement")) {
    const draw = createTopicQuestionCycle(topic, seededRandom(2));
    const expected = BASICS_POOL.filter(q => q.topic === topic);
    let previous: BasicsQuestion | undefined;
    for (let cycle = 0; cycle < 2; cycle++) {
      const batch = Array.from({ length: expected.length }, () => draw());
      assert.deepEqual(new Set(batch.map(q => q.id)), new Set(expected.map(q => q.id)));
      assert.ok(batch.every(q => q.topic === topic));
      if (previous) assert.notEqual(batch[0].id, previous.id);
      previous = batch[batch.length - 1];
    }
  }
});

test("live canonical questions keep score stable through locale, retries, reveal, skip, and repeat", () => {
  const next = createTopicQuestionCycle("agreement", seededRandom(11));
  const canonical = next();
  const en = resolveBasicsQuestion(canonical, "en");
  const id = resolveBasicsQuestion(canonical, "id");
  assert.equal(en.id, id.id);
  assert.equal(en.prompt, id.prompt);
  let state = sentenceSessionReducer(INITIAL_SENTENCE_SESSION, { type: "incorrect", question: canonical });
  assert.equal(state.completed, 0);
  state = sentenceSessionReducer(state, { type: "correct", question: canonical });
  assert.equal(state.completed, 1);
  // BasicsSession records its canonical question, not the localized display object.
  assert.equal(sentenceSessionReducer(state, { type: "revealed", question: canonical }), state);
  const skipped = next();
  state = sentenceSessionReducer(state, { type: "skipped", question: skipped });
  assert.equal(state.completed, 1);
  assert.equal(state.streak, 0);
  const revealed = next();
  state = sentenceSessionReducer(state, { type: "revealed", question: revealed });
  assert.equal(state.completed, 2);
  assert.equal(state.streak, 0);
  let repeated = next();
  while (repeated.id !== skipped.id) repeated = next();
  assert.notEqual(repeated, skipped);
  state = sentenceSessionReducer(state, { type: "correct", question: repeated });
  assert.equal(state.completed, 3);
  assert.equal(state.streak, 1);
  const reset = createTopicQuestionCycle("articles", seededRandom(11))();
  assert.equal(reset.topic, "articles");
  assert.equal(INITIAL_SENTENCE_SESSION.completed, 0);
});

test("agreement blueprint references supported subjects and compatible materials", () => {
  assert.equal(new Set(AGREEMENT_SUBJECTS.map(s => s.id)).size, AGREEMENT_SUBJECTS.length);
  assert.equal(new Set(AGREEMENT_PATTERNS.map(p => p.id)).size, AGREEMENT_PATTERNS.length);
  const coverage = new Set<string>();
  const totals: Record<string, number> = {};
  for (const pattern of AGREEMENT_PATTERNS) {
    assert.equal(new Set(pattern.materials.map(m => m.id)).size, pattern.materials.length);
    totals[pattern.id] = 0;
    for (const spec of AGREEMENT_SUBJECTS) {
      const subject = SUBJECTS.find(s => s.text === spec.text);
      assert.ok(subject, spec.id);
      assert.equal(spec.group, subject.entity === "person" ? "people" : "things");
      if (!pattern.subjectGroups.includes(spec.group)) continue;
      coverage.add(`${pattern.id}:${subject.person}:${subject.number}`);
      for (const material of pattern.materials) {
        assert.ok(material.tail.trim());
        assert.ok(!material.tail.includes("___"));
        let target: string;
        if (pattern.id === "be-present") {
          target = nominalClusters("presentSimple", subject, false).positiveCluster;
          const expected = subject.person === 1 && subject.number === "singular" ? "am"
            : subject.person === 3 && subject.number === "singular" ? "is" : "are";
          assert.equal(target, expected);
        } else if (pattern.id === "verb-present") {
          assert.equal(spec.group, "people");
          const verb = VERBS.find(v => v.base === material.base);
          assert.ok(verb, material.base);
          target = verbalClusters("presentSimple", subject, verb).positiveCluster;
          const forms: Record<string, string> = { read: "reads", study: "studies", watch: "watches", play: "plays" };
          const third = subject.person === 3 && subject.number === "singular";
          assert.equal(target, third ? forms[material.base] : material.base);
        } else {
          assert.equal(spec.group, "people");
          target = AGREEMENT_HAVE_FORMS[subject.person][subject.number];
          assert.equal(target, subject.person === 3 && subject.number === "singular" ? "has" : "have");
        }
        if (pattern.cue === "choices") assert.ok(pattern.choices?.includes(target));
        totals[pattern.id]++;
      }
    }
    for (const key of ["1:singular", "1:plural", "2:singular", "3:singular", "3:plural"]) {
      assert.ok(coverage.has(`${pattern.id}:${key}`), `${pattern.id} missing ${key}`);
    }
  }
  assert.deepEqual(totals, { "be-present": 26, "verb-present": 44, "have-present": 22 });
});

test("agreement generator covers every pilot variant in ID and EN without changing answers on locale switches", () => {
  const selections = agreementSelections();
  assert.equal(selections.length, 92);
  const variants = new Set<string>();
  const independentForms: Record<string, readonly [string, string]> = {
    read: ["read", "reads"], study: ["study", "studies"], watch: ["watch", "watches"], play: ["play", "plays"],
  };
  for (const selection of selections) {
    const spec = AGREEMENT_SUBJECTS.find(s => s.id === selection.subjectId)!;
    const subject = SUBJECTS.find(s => s.text === spec.text)!;
    const third = subject.person === 3 && subject.number === "singular";
    const expected = selection.patternId === "be-present"
      ? subject.person === 1 && subject.number === "singular" ? "am" : third ? "is" : "are"
      : selection.patternId === "have-present" ? third ? "has" : "have"
        : independentForms[selection.materialId][third ? 1 : 0];
    const idQ = generateAgreementQuestion({ ...selection, occurrenceId: "exhaustive" });
    variants.add(idQ.generation.variationId);
    assert.equal(idQ.answer, expected);
    assert.equal(idQ.prompt.split("___").length, 2);
    assert.equal(idQ.topic, "agreement");
    assert.ok(!BASICS_POOL.some(q => q.id === idQ.id));
    assert.equal(resolveBasicsQuestion(idQ, "id"), idQ);
    const enQ = resolveBasicsQuestion(idQ, "en");
    const back = resolveBasicsQuestion(enQ, "id");
    assert.deepEqual(back, idQ);
    assert.equal(enQ.id, idQ.id);
    assert.equal(enQ.prompt, idQ.prompt);
    assert.equal(enQ.cue, idQ.cue);
    assert.equal(enQ.answer, idQ.answer);
    assert.deepEqual(enQ.acceptedAnswers, [expected]);
    assert.deepEqual(enQ, generateAgreementQuestion({ ...selection, occurrenceId: "exhaustive" }, "en"));
    assert.equal(resolveBasicsQuestion(enQ, "en"), enQ);
    for (const q of [idQ, enQ]) {
      assert.equal(checkBasicsAnswer(q, ` ${expected.toUpperCase()} `), "correct");
      assert.equal(checkBasicsAnswer(q, ""), "empty");
      assert.equal(checkBasicsAnswer(q, completedSentence(q)), "incorrect");
      for (const wrong of ["am", "is", "are", "have", "has", "studys", "watchs", "plaies"]) {
        if (wrong !== expected) assert.equal(checkBasicsAnswer(q, wrong), "incorrect");
      }
      assert.ok(q.explanation.includes(`“${subject.text}”`));
      assert.ok(q.hint.length > 30);
    }
    for (const value of [enQ.rule, enQ.hint, enQ.explanation, mistakeHint(enQ, "wrong", "en")]) {
      assert.doesNotMatch(value, /\b(subjek|tunggal|jamak|gunakan|pilih|bentuk|adalah|tambahkan|orang|sehingga)\b/i);
    }
    assert.match(idQ.explanation, /\b(adalah|Gunakan)\b/);
    if (subject.person === 1 && subject.number === "singular") assert.match(enQ.explanation, /first person singular/);
    if (subject.person === 2) assert.match(enQ.explanation, /second person/);
  }
  assert.equal(variants.size, 92);
});

test("generated questions satisfy independent prompts, spelling feedback, and rejection examples", () => {
  for (const example of AGREEMENT_EXAMPLES) {
    for (const locale of ["id", "en"] as const) {
      const q = generateAgreementQuestion(example, locale);
      assert.equal(q.prompt, example.prompt);
      assert.equal(q.answer, example.answer);
      assert.equal(checkBasicsAnswer(q, example.answer), "correct");
      for (const wrong of example.rejectedAnswers) assert.equal(checkBasicsAnswer(q, wrong), "incorrect");
    }
  }
  for (const [materialId, expected, forbidden] of [
    ["study", "consonant + y", "-ch"], ["watch", "-ch", "consonant + y"],
    ["play", "vowel + y", "change y"], ["read", "Add -s", "-ies"],
  ]) {
    const q = generateAgreementQuestion({ patternId: "verb-present", subjectId: "she", materialId }, "en");
    assert.ok(q.explanation.includes(expected));
    assert.ok(!q.explanation.includes(forbidden));
    const plural = generateAgreementQuestion({ patternId: "verb-present", subjectId: "students", materialId }, "en");
    assert.match(plural.explanation, /plural subject.*base form/);
    assert.ok(!plural.explanation.includes(expected));
  }
});

test("generator validates selections and preserves distinct variant and occurrence identities", () => {
  assert.equal(agreementSelections({ subjectId: "it" }).length, 2);
  for (const options of [
    { subjectId: "everyone" }, { patternId: "verb-present" as const, subjectId: "it" },
    { patternId: "be-present" as const, materialId: "study" }, { materialId: "missing" },
    { occurrenceId: " " },
  ]) assert.throws(() => generateAgreementQuestion(options), RangeError);
  for (const value of [-1, 1, NaN, Infinity]) {
    assert.throws(() => generateAgreementQuestion({}, "en", () => value), RangeError);
  }
  for (const [value, patternId] of [[0, "be-present"], [0.4, "verb-present"], [0.9, "have-present"]] as const) {
    assert.equal(generateAgreementQuestion({}, "en", () => value).generation.patternId, patternId);
  }
  const selection = { patternId: "verb-present" as const, subjectId: "she", materialId: "study" };
  const first = generateAgreementQuestion(selection);
  const second = generateAgreementQuestion(selection);
  assert.notEqual(first.id, second.id);
  assert.notEqual(first.generation.occurrenceId, second.generation.occurrenceId);
  assert.equal(first.generation.variationId, second.generation.variationId);
  assert.equal(first.prompt, second.prompt);
  assert.equal(first.answer, second.answer);
  const snapshot = JSON.stringify(first);
  generateAgreementQuestion();
  resolveBasicsQuestion(first, "en");
  assert.equal(JSON.stringify(first), snapshot);
});

test("independent agreement examples match the engine and reject agreement mistakes", () => {
  for (const example of AGREEMENT_EXAMPLES) {
    const pattern = AGREEMENT_PATTERNS.find(p => p.id === example.patternId);
    const spec = AGREEMENT_SUBJECTS.find(s => s.id === example.subjectId);
    assert.ok(pattern);
    assert.ok(spec);
    assert.ok(pattern.subjectGroups.includes(spec.group));
    const subject = SUBJECTS.find(s => s.text === spec.text);
    const material = pattern.materials.find(m => m.id === example.materialId);
    assert.ok(subject);
    assert.ok(material);
    const prompt = `${subject.text} ___ ${material.tail}.`;
    assert.equal(example.prompt, prompt.charAt(0).toUpperCase() + prompt.slice(1));
    assert.equal(example.prompt.split("___").length, 2);
    let actual: string;
    if (pattern.id === "be-present") actual = nominalClusters("presentSimple", subject, false).positiveCluster;
    else if (pattern.id === "have-present") actual = AGREEMENT_HAVE_FORMS[subject.person][subject.number];
    else {
      const verb = VERBS.find(v => v.base === material.base);
      assert.ok(verb);
      actual = verbalClusters("presentSimple", subject, verb).positiveCluster;
    }
    assert.equal(actual, example.answer, example.prompt);
    // Checker compatibility only; localized feedback belongs to phase 2.
    const question: BasicsQuestion = {
      id: `blueprint-${example.patternId}-${example.subjectId}-${example.materialId}`,
      topic: "agreement", rule: "Blueprint fixture", prompt: example.prompt,
      answer: example.answer, hint: "Fixture", explanation: "Fixture",
    };
    assert.equal(checkBasicsAnswer(question, `  ${example.answer.toUpperCase()}  `), "correct");
    assert.equal(completedSentence(question), example.prompt.replace("___", example.answer));
    for (const wrong of example.rejectedAnswers) {
      assert.equal(checkBasicsAnswer(question, wrong), "incorrect", `${example.prompt}: ${wrong}`);
    }
  }
});
