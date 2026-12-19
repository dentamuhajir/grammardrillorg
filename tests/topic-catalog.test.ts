import assert from "node:assert/strict";
import test from "node:test";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { ARTICLE_TOPIC_IDS } from "../src/grammar/articles/materialCatalog.js";
import { BASICS_POOL } from "../src/grammar/basics/engine";
import { getBasicsTopicGuide } from "../src/grammar/basics/topicGuidesEn";
import { agreementSelections } from "../src/grammar/basics/agreementGenerator";
import { REPLACED_AGREEMENT_IDS } from "../src/grammar/basics/topicCycle";
import { BASICS_LABELS } from "../src/grammar/labels";
import { PLAYBOOKS } from "../src/grammar/playbooks";
import { PRACTICE_MODE_LABELS } from "../src/grammar/practiceMode";
import { SENTENCE_FOCUS_GROUPS } from "../src/grammar/sentenceSettings";
import { structureItems, type StructureFocus } from "../src/grammar/structureSentences";
import { GRAMMAR_PRACTICE_ENTRIES, GRAMMAR_TOPIC_CATEGORIES, SENTENCE_TOPIC_BINDINGS, getGrammarTopic, hasFillInExercises,
  topicForSentenceFocus, type GrammarTopicId, type LegacySentenceFocus } from "../src/grammar/topicCatalog";
import { getGrammarInventory, getSentenceFocusInventory, getTopicInventory, getUnmappedLegacyTopics } from "../src/grammar/topicInventory";

test("migration categories cover exactly the 29 topic IDs and saved article references", () => {
  const ids = GRAMMAR_TOPIC_CATEGORIES.flatMap(category => [...category.topics]);
  assert.equal(GRAMMAR_TOPIC_CATEGORIES.length, 8);
  assert.equal(ids.length, 29);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual([...ids].sort(), Object.keys(BASICS_LABELS).sort());
  assert.deepEqual([...ids].sort(), [...ARTICLE_TOPIC_IDS].sort());
  for (const category of GRAMMAR_TOPIC_CATEGORIES) {
    assert.ok(category.label.id && category.label.en);
    for (const id of category.topics) {
      const topic = getGrammarTopic(id);
      assert.equal(topic.legacyTopicId, id);
      assert.equal(topic.categoryId, category.id);
      assert.ok(topic.coverageNote);
      for (const locale of ["id", "en"] as const) {
        const guide = getBasicsTopicGuide(id, locale);
        assert.ok(guide.summary && guide.rules.length && guide.examples.length, `${id}:${locale}`);
      }
    }
  }
  assert.deepEqual(getUnmappedLegacyTopics(), { topics: [], focuses: [] });
});

test("every legacy sentence focus and Playbook topic resolves without renaming stored IDs", () => {
  const focuses = SENTENCE_FOCUS_GROUPS.flatMap(group => group.items)
    .map(item => item.value).filter((id): id is LegacySentenceFocus => id !== undefined);
  assert.equal(focuses.length, 29);
  assert.deepEqual([...focuses].sort(), Object.keys(SENTENCE_TOPIC_BINDINGS).sort());
  assert.equal(topicForSentenceFocus("gerundInfinitive"), "gerunds");
  assert.equal(topicForSentenceFocus("relativeClause"), "relatives");
  assert.equal(topicForSentenceFocus("reasonClause"), "conjunctions");
  assert.equal(topicForSentenceFocus("comparisons"), "comparatives");
  assert.equal(topicForSentenceFocus("frequencyAdverbs"), "adjectives");
  assert.equal(topicForSentenceFocus("timePrepositions"), "prepositions");
  assert.equal(SENTENCE_TOPIC_BINDINGS.frequencyAdverbs.scope, "subtopic");
  assert.equal(SENTENCE_TOPIC_BINDINGS.timePrepositions.scope, "subtopic");
  for (const playbook of PLAYBOOKS) for (const situation of playbook.situations) for (const link of situation.links ?? []) {
    if (link.kind === "topic") assert.equal(getGrammarTopic(link.id).id, link.id);
    if (link.kind === "sentence") assert.ok(BASICS_LABELS[topicForSentenceFocus(link.id)]);
  }
});

test("inventory accounts for stored and active bank questions separately from generated agreement", () => {
  const inventory = getGrammarInventory();
  assert.equal(inventory.bankQuestionCount, BASICS_POOL.length);
  assert.equal(inventory.topics.reduce((sum, t) => sum + t.cloze.bankCount, 0), BASICS_POOL.length);
  const replaced = BASICS_POOL.filter(q => q.topic === "agreement" && REPLACED_AGREEMENT_IDS.has(q.id));
  assert.equal(inventory.activeBankQuestionCount, BASICS_POOL.length - replaced.length);
  const agreement = getTopicInventory("agreement").cloze;
  assert.equal(agreement.source, "mixed");
  assert.equal(agreement.dynamic?.variationCount, 276);
  assert.equal(agreement.dynamic.variationCount, agreementSelections({ form: "all" }).length);
  assert.equal(agreement.activeBankCount, 21);
  assert.equal(agreement.bankCount, 22);
  assert.deepEqual(agreement.dynamic.patterns.map(p => p.variationCount), [78, 132, 66]);
  for (const topic of inventory.topics) {
    // Arrange-only topics deliberately have no fill-in bank.
    if (hasFillInExercises(topic.id)) assert.ok(topic.cloze.bankCount > 0, topic.id);
    else assert.equal(topic.cloze.bankCount, 0, topic.id);
    assert.equal(topic.cloze.bankSources.reduce((sum, s) => sum + s.count, 0), topic.cloze.bankCount);
    for (const source of topic.cloze.bankSources) assert.ok(existsSync(join(process.cwd(), "src/grammar", source.provider)), source.provider);
    for (const binding of topic.sentence.focuses) for (const provider of binding.providers) {
      assert.ok(existsSync(join(process.cwd(), "src/grammar", provider)), provider);
    }
  }
});

test("all 28 topics have dedicated sentence focuses and general passive/question exercises keep their connections", () => {
  for (const id of ["agreement", "participles", "ellipsis", "collocations"] as GrammarTopicId[]) {
    const topic = getTopicInventory(id);
    assert.equal(topic.sentence.focuses.length, 1, id);
    assert.equal(topic.sentence.focuses[0].focus, id);
    assert.equal(topic.sentence.generalConnection, null);
  }
  const questions = getTopicInventory("questions");
  assert.equal(questions.cloze.selectablePatterns.length, 7);
  assert.ok(questions.cloze.selectablePatterns.every(p => p.bankCount > 0));
  assert.equal(questions.cloze.selectablePatterns.reduce((sum, p) => sum + p.bankCount, 0), questions.cloze.bankCount);
  assert.equal(questions.sentence.generalConnection?.dedicatedFocus, false);
  assert.ok(questions.sentence.generalConnection?.combinations.every(c => c.form === "yesNoQuestion" || c.form === "whQuestion"));
  const passive = getTopicInventory("passiveVoice");
  assert.equal(passive.sentence.generalConnection?.kind, "transformation");
  assert.ok(passive.sentence.generalConnection?.combinations.every(c => c.mode === "passive"));
  assert.deepEqual(GRAMMAR_PRACTICE_ENTRIES.tensePractice.practiceModes, Object.keys(PRACTICE_MODE_LABELS));
  assert.deepEqual(GRAMMAR_PRACTICE_ENTRIES.mixedTopics.practiceModes, ["arrange", "cloze"]);
  const general = getGrammarInventory().tensePractice;
  assert.deepEqual(general.presets.find(p => p.id === "basic")?.combinations, [
    { tense: "presentSimple", mode: "verbal", form: "positive" },
    { tense: "presentSimple", mode: "nominal", form: "positive" },
  ]);
  assert.ok(general.includingRare.length > general.combinations.length);
});

test("inventory retains conditional and modal meaning controls instead of exposing internal scheduling tenses", () => {
  const modals = getSentenceFocusInventory("modals");
  const conditionals = getSentenceFocusInventory("conditionals");
  assert.equal(modals.tenseControl, "modalContext");
  assert.equal(conditionals.tenseControl, "conditionalType");
  assert.ok([...modals.patterns, ...conditionals.patterns].every(p => !p.selectableTenses.length));
  const polite = modals.patterns.find(p => p.id === "couldPermission")!;
  assert.equal(polite.modalTime, "present");
  assert.equal(polite.modalFunction, "permission");
  assert.deepEqual(polite.forms, ["yesNoQuestion"]);
  assert.deepEqual(modals.patterns.find(p => p.id === "mustDeduction")!.forms, ["positive"]);
  assert.deepEqual(modals.patterns.find(p => p.id === "cannotHave")!.forms, ["negative"]);
  assert.deepEqual(conditionals.patterns.filter(p => p.id).map(p => p.id), ["zero", "first", "second", "third"]);
});

test("pattern capabilities preserve meaningful exclusions and exact bank combinations", () => {
  const some = getSentenceFocusInventory("quantifiers").patterns.find(p => p.id === "some")!;
  assert.ok(some.combinations.some(c => c.mode === "nominal" && c.form === "positive"));
  assert.ok(some.combinations.filter(c => c.form === "negative").every(c => c.mode === "verbal"));
  const which = getSentenceFocusInventory("relativeClause").patterns.find(p => p.id === "which")!;
  assert.ok(!which.combinations.some(c => c.mode === "nominal" && c.tense === "presentContinuous"));
  const gerund = getSentenceFocusInventory("gerundInfinitive");
  assert.equal(gerund.patterns.find(p => p.id === null)!.engineSelectionCount > gerund.patterns.find(p => p.id === null)!.combinations.length, true);
  assert.equal(gerund.guideProvider, "gerundSentences.ts#gerundGuide");
  assert.deepEqual(gerund.gerundFamilies.map(f => f.id), ["gerund", "infinitive", "contrast", "advanced"]);
  assert.equal(gerund.patterns.find(p => p.id === "stopMeaning")?.gerundFamily, "contrast");
  for (const focus of Object.keys(SENTENCE_TOPIC_BINDINGS) as LegacySentenceFocus[]) {
    const inventory = getSentenceFocusInventory(focus);
    for (const pattern of inventory.patterns) {
      assert.ok(pattern.combinations.length, `${focus}:${pattern.id}`);
      if (pattern.source !== "bank") continue;
      const expected = new Set(structureItems(focus as StructureFocus, pattern.focusPattern)
        .map(item => `${item.tense}:${item.mode}:${item.form}`));
      assert.deepEqual(new Set(pattern.combinations.map(c => `${c.tense}:${c.mode}:${c.form}`)), expected, `${focus}:${pattern.id}`);
    }
  }
});
