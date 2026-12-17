import assert from "node:assert/strict";
import test from "node:test";
import { articleParagraphs, highlightGroups, sampleArticle, sampleHighlights, sentenceRequest, splitArticle, validHighlights } from "../src/grammar/articles/reader";
import { articleAnalysisKey, createArticleAnalysisCache } from "../src/grammar/articles/readerCache";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server.browser";
import { LocaleProvider } from "../src/i18n/LocaleContext";
import { ARTICLE_ANALYZE_COOLDOWN_MS, ArticleReader, MAX_ARTICLE_CHARS } from "../src/ui/ArticleReader";
import { ArticleMaterialLinks } from "../src/ui/ArticleMaterialLinks";
import { ArticleTagPractice } from "../src/ui/ArticleTagPractice";
import { buildArticleTagQuestions, checkArticleTag } from "../src/grammar/articles/tagPractice";
import { ARTICLE_TOPIC_IDS, ARTICLE_TENSE_IDS, normalizeMaterialReferences } from "../src/grammar/articles/materialCatalog.js";
import { BASICS_LABELS, TENSE_LABELS } from "../src/grammar/labels";
import { parseAppRoute } from "../src/routing";
import { handleArticle } from "../api/article.js";
import {
  ARTICLE_POOL,
  ARTICLE_TITLES,
  checkFindFixCorrection,
  checkParagraphBreakdown,
  createArticleDeck,
  findFixMistakeHint,
  findFixSpanFeedback,
  type ArticleId,
} from "../src/grammar/articles/engine";

function byId(id: string) {
  const q = ARTICLE_POOL.find((item) => item.id === id);
  assert.ok(q, id);
  return q;
}

function memoryStorage() {
  const values = new Map<string, string>();
  return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
}

test("dynamic tag questions use exact source evidence and accept all saved tags for the same phrase", () => {
  const row = splitArticle(sampleArticle)[1];
  const text = row.paragraph.slice(row.start, row.end);
  const notes = sampleHighlights(1, "en");
  const questions = buildArticleTagQuestions(text, notes, () => .3);
  assert.equal(questions.length, 4);
  assert.equal(new Set(questions.map(question => question.id)).size, questions.length);
  for (const question of questions) {
    assert.ok(notes.some(note => note.start === question.start && note.end === question.end));
    assert.ok(question.notes.every(note => note.start === question.start && note.end === question.end));
    assert.ok(text.slice(question.start, question.end).length > 0);
    assert.equal(new Set(question.options.map(option => option.id)).size, question.options.length);
    assert.equal(checkArticleTag(question, ""), "empty");
    assert.equal(checkArticleTag(question, "invented"), "incorrect");
    for (const answer of question.answers) assert.equal(checkArticleTag(question, answer), "correct");
    for (const wrong of question.options.filter(option => !question.answers.includes(option.id))) assert.equal(checkArticleTag(question, wrong.id), "incorrect");
  }
  const preposition = questions.find(question => text.slice(question.start, question.end) === "from climbing")!;
  assert.deepEqual(preposition.answers, ["topic:prepositions", "topic:gerunds"]);
  const modal = questions.find(question => question.kind === "topic" && text.slice(question.start, question.end) === "will see")!;
  assert.ok(!modal.options.some(option => option.id === "topic:gerunds"), "An overlapping annotation must not become a wrong distractor");
  const sameSpan = [{ ...notes[2], start: 0, end: 13, topicIds: ["prepositions"] as const }, { ...notes[2], start: 0, end: 13, topicIds: ["gerunds"] as const }];
  const merged = buildArticleTagQuestions("from climbing", sameSpan.map(note => ({ ...note, topicIds: [...note.topicIds] })));
  assert.equal(merged.length, 1);
  assert.deepEqual(merged[0].answers, ["topic:prepositions", "topic:gerunds"]);
  assert.deepEqual(buildArticleTagQuestions(text, [{ ...notes[0], topicIds: [], tenseIds: [] }]), []);
  assert.deepEqual(buildArticleTagQuestions(text, [{ start: 0, end: 1, label: "Legacy", explanation: "No metadata" }]), []);
  assert.deepEqual(buildArticleTagQuestions(text, [{ ...notes[0], start: -1 }]), []);
  const otherText = "The project has recently changed.";
  const otherNotes = [{ ...sampleHighlights(0, "en")[0], start: 12, end: 32 }];
  const otherQuestion = buildArticleTagQuestions(otherText, otherNotes)[0];
  assert.equal(otherText.slice(otherQuestion.start, otherQuestion.end), "has recently changed");
});

test("tagging UI hides saved explanations and lesson links before an attempt and makes no AI request", t => {
  const provider = t.mock.method(globalThis, "fetch", async () => { throw Error("Tagging must stay local"); });
  const sentence = splitArticle(sampleArticle)[0];
  const text = sentence.paragraph.slice(sentence.start, sentence.end);
  for (const initialLocale of ["en", "id"] as const) {
    const notes = sampleHighlights(0, initialLocale);
    const html = renderToStaticMarkup(createElement(LocaleProvider, { initialLocale }, createElement(ArticleTagPractice, { text, notes })));
    assert.match(html, /<mark>has spoken<\/mark>/);
    assert.match(html, /type="radio"/);
    assert.doesNotMatch(html, /reader-tag-answer|reader-material-links/);
    assert.ok(!html.includes(notes[0].explanation));
    assert.match(html, initialLocale === "en" ? /Check tag/ : /Periksa tag/);
    if (initialLocale === "en") assert.doesNotMatch(html, /Periksa|Tersimpan|Pilih satu/);
  }
  assert.equal(provider.mock.callCount(), 0);
});

test("article material IDs cover real lessons and link only validated IDs in both locales", () => {
  assert.deepEqual([...ARTICLE_TOPIC_IDS], Object.keys(BASICS_LABELS));
  assert.deepEqual([...ARTICLE_TENSE_IDS], Object.keys(TENSE_LABELS));
  const note = { start: 0, end: 25, label: "Modal perfect passive", explanation: "A possible earlier postponement.",
    topicIds: ["modals", "passiveVoice"] as const, tenseIds: [] };
  const normalized = normalizeMaterialReferences({ topicIds: ["modals", "bad-id", "modals", "passiveVoice", "__proto__"], tenseIds: ["presentPerfect", "made-up"] });
  assert.deepEqual(normalized, { topicIds: ["modals", "passiveVoice"], tenseIds: ["presentPerfect"] });
  for (const initialLocale of ["en", "id"] as const) {
    const render = (value: Parameters<typeof ArticleMaterialLinks>[0]["note"]) => renderToStaticMarkup(createElement(LocaleProvider, { initialLocale }, createElement(ArticleMaterialLinks, { note: value })));
    const html = render({ ...note, topicIds: [...note.topicIds] });
    assert.match(html, /passive-voice/);
    assert.match(html, /modals/);
    assert.doesNotMatch(html, /present-perfect/);
    for (const match of html.matchAll(/href="([^"]+)"/g)) {
      const route = parseAppRoute(match[1]);
      assert.equal(route.locale, initialLocale);
      assert.equal(route.mode, "sentences");
      assert.equal(route.options?.view, "guide");
      assert.equal(route.needsNormalize, false);
      assert.ok(route.detail === "modals" || route.detail === "passiveVoice");
    }
    const perfect = render(sampleHighlights(0, initialLocale)[0]);
    assert.match(perfect, new RegExp(initialLocale === "id" ? '/id/tenses/present-perfect' : '/tenses/present-perfect'));
    assert.doesNotMatch(render({ ...note, topicIds: [], tenseIds: [] }), /href=/);
    assert.doesNotMatch(render({ start: 0, end: 1, label: "Present Perfect", explanation: "Legacy note" }), /href=/);
  }
});

test("article API attaches material IDs without losing explanations for unmatched constructions", async t => {
  const phrase = "might have been postponed";
  let references: unknown = { topicIds: ["modals", "passiveVoice", "unknown", "modals"], tenseIds: [] };
  const provider = t.mock.method(globalThis, "fetch", async (_, options) => {
    const payload = JSON.parse(options.body);
    const properties = payload.response_format.json_schema.schema.properties.highlights.items.properties;
    assert.deepEqual(properties.topicIds.items.enum, ARTICLE_TOPIC_IDS);
    assert.deepEqual(properties.tenseIds.items.enum, ARTICLE_TENSE_IDS);
    return Response.json({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify({ highlights: [
      { phrase, occurrence: 1, label: "Modal perfect passive", explanation: "A possible earlier postponement.", ...references as object },
    ] }) } }] });
  });
  async function send() {
    const paragraph = `The meeting ${phrase}.`;
    const response = { status: 0, body: { highlights: [] as unknown[] }, writeHead(status: number) { this.status = status; }, end(json: string) { this.body = JSON.parse(json); } };
    await handleArticle({ method: "POST", headers: { "content-type": "application/json" }, body: { paragraph, start: 0, end: paragraph.length, locale: "en" } }, response, "test-key");
    return response;
  }
  const linked = await send();
  assert.equal(linked.status, 200);
  assert.deepEqual(linked.body.highlights[0], { start: 12, end: 12 + phrase.length, label: "Modal perfect passive", explanation: "A possible earlier postponement.", topicIds: ["modals", "passiveVoice"], tenseIds: [] });
  references = { topicIds: ["unknown"], tenseIds: ["invalid"] };
  const unmatched = await send();
  assert.equal(unmatched.status, 200);
  assert.deepEqual((unmatched.body.highlights[0] as { topicIds: string[] }).topicIds, []);
  assert.equal(provider.mock.callCount(), 2);
});

test("article cache reuses results across reloads only for matching context, locale and source", () => {
  const storage = memoryStorage();
  const row = splitArticle(sampleArticle)[0];
  const notes = sampleHighlights(0, "en");
  const cache = createArticleAnalysisCache(storage);
  cache.set(row, "en", notes);
  const reloaded = createArticleAnalysisCache(storage);
  assert.deepEqual(reloaded.get(row, "en"), notes);
  assert.equal(reloaded.get(row, "id"), undefined);
  assert.equal(reloaded.get(row, "en", true), undefined);
  const changedContext = splitArticle(sampleArticle + " The film was cancelled.")[0];
  assert.equal(reloaded.get(changedContext, "en"), undefined);
  reloaded.set(row, "id", []);
  assert.deepEqual(createArticleAnalysisCache(storage).get(row, "id"), []);
  assert.equal(validHighlights([{ ...notes[0], end: 9000 }], "Short sentence."), false);
  cache.set(row, "en", [{ ...notes[0], start: -1 }]);
  assert.deepEqual(cache.get(row, "en"), notes);
  for (let index = 0; index < 41; index++) cache.set(splitArticle(`Sentence ${index}.`)[0], "en", []);
  assert.equal(createArticleAnalysisCache(storage).get(row, "en"), undefined);
  const disabled = createArticleAnalysisCache({ getItem() { throw Error("disabled"); }, setItem() { throw Error("quota"); } });
  disabled.set(row, "en", notes);
  assert.deepEqual(disabled.get(row, "en"), notes);
});

test("article workspace restores source and bilingual cached notes without a provider call", () => {
  const previousSession = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
  const previousLocal = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const session = memoryStorage();
  const local = memoryStorage();
  Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: session });
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: local });
  const render = (initialLocale: "en" | "id") => renderToStaticMarkup(createElement(LocaleProvider, { initialLocale }, createElement(ArticleReader, { onPractice: () => {} })));
  try {
    const empty = render("en");
    for (const pane of ["article-library", "article-reading-pane", "article-analysis-pane"]) assert.ok(empty.includes(pane));
    assert.equal(MAX_ARTICLE_CHARS, 1_000);
    assert.equal(ARTICLE_ANALYZE_COOLDOWN_MS, 4_000);
    assert.match(empty, /Paste English text/);
    assert.match(empty, /Analyze text/);
    assert.match(empty, /0 \/ 1,000/);
    assert.match(empty, /maxLength="1000"/);
    assert.match(empty, /reader-compose-box/);
    assert.doesNotMatch(empty, /Try an example|What you will discover|reader-preview/);
    assert.doesNotMatch(empty, /reader-additional|Additional exercises/);
    assert.doesNotMatch(empty, /Tempel|Penjelasan|Latihan tambahan/);
    const emptyId = render("id");
    assert.match(emptyId, /Tempel teks bahasa Inggris/);
    assert.match(emptyId, /0 \/ 1\.000/);
    session.setItem("grammar-app-article-draft-v1", JSON.stringify({ draft: sampleArticle, text: sampleArticle, active: 1 }));
    const row = splitArticle(sampleArticle)[1];
    const cache = createArticleAnalysisCache(local);
    cache.set(row, "en", sampleHighlights(1, "en"), true);
    cache.set(row, "id", sampleHighlights(1, "id"), true);
    const loaded = render("en");
    assert.match(loaded, /See \+ object \+ bare infinitive/);
    assert.match(loaded, /Maya is the person sharing/);
    assert.match(loaded, /reader-inline-active/);
    assert.doesNotMatch(loaded, /Maya adalah|Setelah preposisi/);
    assert.match(render("id"), /Maya adalah/);
    const legacyNotes = sampleHighlights(1, "en").map(({ topicIds: _topics, tenseIds: _tenses, ...note }) => note);
    cache.set(row, "en", legacyNotes, true);
    const legacy = render("en");
    assert.match(legacy, /Maya is the person sharing/);
    assert.match(legacy, /Update example notes/);
    assert.doesNotMatch(legacy, /href="\/topics\//);
    assert.equal(validHighlights([{ ...legacyNotes[0], topicIds: ["unknown"] }], row.paragraph.slice(row.start, row.end)), false);
    const repeated = articleParagraphs(splitArticle("One. Two.\n\nOne. Two."));
    assert.equal(repeated.length, 2);
    assert.deepEqual(repeated.map(group => group.rows.map(row => row.index)), [[0, 1], [2, 3]]);
  } finally {
    if (previousSession) Object.defineProperty(globalThis, "sessionStorage", previousSession); else Reflect.deleteProperty(globalThis, "sessionStorage");
    if (previousLocal) Object.defineProperty(globalThis, "localStorage", previousLocal); else Reflect.deleteProperty(globalThis, "localStorage");
  }
});

test("malformed cache entries are skipped without losing later valid entries", () => {
  const storage = memoryStorage();
  const row = splitArticle(sampleArticle)[0];
  storage.setItem("grammar-app-article-analysis-v1", JSON.stringify([["invalid json", []], [articleAnalysisKey(row, "en"), sampleHighlights(0, "en")]]));
  assert.deepEqual(createArticleAnalysisCache(storage).get(row, "en"), sampleHighlights(0, "en"));
});

test("article analysis requests explanations in the selected language", async t => {
  let expected = "English";
  const provider = t.mock.method(globalThis, "fetch", async (_, options) => {
    const prompt = JSON.parse(options.body);
    assert.ok(prompt.messages[0].content.includes(`sentences in ${expected}`));
    return Response.json({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify({ highlights: [] }) } }] });
  });
  async function send(locale?: string) {
    const response = { status: 0, writeHead(status: number) { this.status = status; }, end() {} };
    await handleArticle({ method: "POST", headers: { "content-type": "application/json" }, body: { paragraph: "She reads.", start: 0, end: 10, locale } }, response, "test-key");
    return response.status;
  }
  assert.equal(await send("en"), 200);
  expected = "Indonesian";
  assert.equal(await send("id"), 200);
  assert.equal(await send(), 200);
  assert.equal(await send("fr"), 400);
  assert.equal(provider.mock.callCount(), 3);
});

test("reader keeps quotes, repeated sentences and paragraph context anchored to the source", () => {
  const text = 'Dr. Lee paid 3.50. “Really?” she asked. Yes. Yes.\r\n\r\nNext paragraph!';
  const rows = splitArticle(text);
  assert.deepEqual(rows.map(r => r.paragraph.slice(r.start, r.end)),
    ["Dr. Lee paid 3.50.", "“Really?” she asked.", "Yes.", "Yes.", "Next paragraph!"]);
  assert.ok(rows[3].start > rows[2].start);
  assert.equal(rows[4].paragraph, "Next paragraph!");
  const long = "a".repeat(1100) + ". Read this. " + "b".repeat(1100);
  const request = sentenceRequest(splitArticle(long)[1]);
  assert.equal(request.paragraph.slice(request.start, request.end), "Read this.");
  assert.equal(request.paragraph.length, 2010);
});

test("offline example supports overlapping patterns on the same words", () => {
  const sentences = splitArticle(sampleArticle);
  for (const [index, row] of sentences.entries()) {
    const text = row.paragraph.slice(row.start, row.end);
    assert.ok(sampleHighlights(index).every(note => note.start >= 0 && note.end <= text.length));
  }
  const groups = highlightGroups(sampleHighlights(1));
  assert.deepEqual(groups.map(group => group.notes.length), [2, 1]);
});

test("article API validates input and resolves exact occurrences before returning source offsets", async t => {
  const paragraph = "She says we learn, and they learn too.";
  const body = { paragraph, start: 0, end: paragraph.length };
  let highlights = [{ phrase: "learn", occurrence: 2, label: "Present Simple", explanation: "Learn mengikuti subjek they." }];
  const provider = t.mock.method(globalThis, "fetch", async (_url, options) => {
    const prompt = JSON.parse(options.body);
    assert.deepEqual(JSON.parse(prompt.messages[1].content), { before: "", sentence: paragraph, after: "" });
    return Response.json({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify({ highlights }) } }] });
  });
  async function send(input = body, key = "test-key") {
    const res = {
      status: 0, data: {} as { highlights: { start: number }[]; error?: string },
      writeHead(status: number) { this.status = status; },
      end(json: string) { this.data = JSON.parse(json); },
    };
    await handleArticle({ method: "POST", headers: { "content-type": "application/json" }, body: input }, res, key);
    return res;
  }
  assert.equal((await send(body, "")).status, 503);
  assert.equal((await send({ ...body, end: paragraph.length + 1 })).status, 400);
  assert.equal(provider.mock.callCount(), 0);
  const result = await send();
  assert.equal(result.status, 200);
  assert.equal(result.data.highlights[0].start, paragraph.lastIndexOf("learn"));
  const valid = highlights[0];
  const invented = { ...valid, phrase: "invented" };
  highlights = [invented, { ...valid, occurrence: 0 }, { ...valid, occurrence: 20 }, valid];
  provider.mock.resetCalls();
  const partial = await send();
  assert.equal(partial.status, 200);
  assert.deepEqual(partial.data, result.data);
  assert.equal(provider.mock.callCount(), 1);

  highlights = [invented];
  provider.mock.resetCalls();
  const invalid = await send();
  assert.equal(invalid.status, 503);
  assert.equal(invalid.data.error, "invalid_analysis");
  assert.equal(provider.mock.callCount(), 2);
  highlights = [];
  assert.deepEqual((await send()).data, { highlights: [] });

  for (const first of [
    { finish_reason: "length" },
    { finish_reason: "stop", message: { content: JSON.stringify({ highlights: [invented] }) } },
  ]) {
    provider.mock.resetCalls();
    provider.mock.mockImplementationOnce(async () => Response.json({ choices: [first] }));
    highlights = [valid];
    assert.deepEqual((await send()).data, result.data);
    assert.equal(provider.mock.callCount(), 2);
  }
  provider.mock.resetCalls();
  provider.mock.mockImplementation(async () => { throw new TypeError("fetch failed"); });
  const offline = await send();
  assert.equal(offline.status, 503);
  assert.equal(offline.data.error, "connection_failed");
  assert.equal(provider.mock.callCount(), 1);
});

test("all article questions have valid structure, hints, explanations, and unique IDs", () => {
  assert.equal(new Set(ARTICLE_POOL.map((q) => q.id)).size, ARTICLE_POOL.length);

  for (const q of ARTICLE_POOL) {
    assert.ok(q.hint.length > 15, q.id);
    assert.ok(q.explanation.length > 20, q.id);
    assert.ok(q.spokenSentence.trim().length > 10, q.id);

    if (q.kind === "breakdown") {
      assert.ok(q.sentences.length >= 2, q.id);
      assert.ok(q.tagBank.length >= 6, q.id);
      const exactSelections: Record<string, readonly string[]> = {};
      for (const s of q.sentences) {
        assert.ok(s.expectedTags.length >= 1, `${q.id}:${s.id}`);
        assert.equal(s.evidence.length, s.expectedTags.length, `${q.id}:${s.id}`);
        for (const tag of s.expectedTags) {
          assert.ok(q.tagBank.includes(tag), `${q.id} missing tag ${tag} in bank`);
        }
        exactSelections[s.id] = [...s.expectedTags].reverse();
      }
      const res = checkParagraphBreakdown(q, exactSelections);
      assert.equal(res.status, "correct", q.id);
    } else {
      const spanIds = q.segments
        .map((s) => s.spanId)
        .filter((s): s is string => Boolean(s));
      assert.ok(spanIds.includes(q.errorSpanId), q.id);
      assert.ok(spanIds.length >= 3, q.id);
      const errSeg = q.segments.find((s) => s.spanId === q.errorSpanId);
      assert.equal(errSeg?.text, q.wrongText, q.id);
      assert.equal(checkFindFixCorrection(q, q.correction), "correct", q.id);
      assert.equal(checkFindFixCorrection(q, q.wrongText), "incorrect", q.id);
    }
  }
});

test("article deck filters by mode and articleId without repeating boundary item", () => {
  const allDeck = createArticleDeck({ mode: "all", articleId: "all" });
  assert.equal(allDeck.length, ARTICLE_POOL.length);

  const bdDeck = createArticleDeck({ mode: "breakdown", articleId: "all" });
  assert.ok(bdDeck.length > 0);
  assert.ok(bdDeck.every((q) => q.kind === "breakdown"));

  const ffDeck = createArticleDeck({ mode: "findFix", articleId: "all" });
  assert.ok(ffDeck.length > 0);
  assert.ok(ffDeck.every((q) => q.kind === "findFix"));

  for (const articleId of Object.keys(ARTICLE_TITLES) as ArticleId[]) {
    const deck = createArticleDeck({ mode: "all", articleId });
    assert.ok(deck.length >= 3, articleId);
    assert.ok(deck.every((q) => q.articleId === articleId), articleId);
    for (let i = 0; i < 15; i++) {
      assert.notEqual(
        createArticleDeck({ mode: "all", articleId }, deck[0].id)[0].id,
        deck[0].id,
      );
    }
  }
});

test("dynamic error rotation mutates only one span per card in the same paragraph", () => {
  const passiveCard = byId("bali-ff-passive");
  const growingCard = byId("bali-ff-growing");
  assert.equal(passiveCard.kind, "findFix");
  assert.equal(growingCard.kind, "findFix");

  // On passiveCard, span "err" is wrong ("can be find") while "ok1" is clean ("are growing")
  assert.equal(
    passiveCard.segments.find((s) => s.spanId === "err")?.text,
    "can be find",
  );
  assert.equal(
    passiveCard.segments.find((s) => s.spanId === "ok1")?.text,
    "are growing",
  );

  // On growingCard (same paragraph!), span "err" is clean ("can be found") while "ok1" is mutated ("are grow")
  assert.equal(
    growingCard.segments.find((s) => s.spanId === "err")?.text,
    "can be found",
  );
  assert.equal(
    growingCard.segments.find((s) => s.spanId === "ok1")?.text,
    "are grow",
  );
});

test("paragraph tag breakdown and find-fix questions provide targeted trap feedback", () => {
  const baliBd = byId("bali-bd-1");
  assert.equal(baliBd.kind, "breakdown");

  // Incomplete check when a sentence is missing tags
  const incomplete = checkParagraphBreakdown(baliBd, {
    s1: ["Present Simple Nominal"],
  });
  assert.equal(incomplete.status, "incomplete");

  // Wrong trap tag on sentence 3 ("Present Continuous" instead of "Verb + Gerund")
  const trapRes = checkParagraphBreakdown(baliBd, {
    s1: ["Present Simple Nominal", "Superlative"],
    s2: ["Present Simple Passive"],
    s3: ["Modal + V1 (Active)", "Present Continuous"],
  });
  assert.equal(trapRes.status, "incorrect");
  assert.equal(trapRes.perSentence.s1.correct, true);
  assert.equal(trapRes.perSentence.s2.correct, true);
  assert.equal(trapRes.perSentence.s3.correct, false);
  assert.match(trapRes.message, /Verb \+ Gerund/);

  const baliFix = byId("bali-ff-passive");
  assert.equal(baliFix.kind, "findFix");
  assert.equal(checkFindFixCorrection(baliFix, "  "), "empty");
  assert.equal(checkFindFixCorrection(baliFix, "  CAN  BE  FOUND "), "correct");
  assert.match(findFixSpanFeedback(baliFix, "ok1"), /sudah benar/);
  assert.match(findFixMistakeHint(baliFix, "can be find"), /masih salah/);

  const agreementFix = byId("bali-ff-agreement");
  assert.equal(agreementFix.kind, "findFix");
  assert.equal(checkFindFixCorrection(agreementFix, "tourists want"), "correct");
  assert.equal(checkFindFixCorrection(agreementFix, "tourist wants"), "correct");
});

test("article API uses Groq 120b low reasoning and falls back to Gemini on Groq quota", async t => {
  const paragraph = "She has worked here for five years.";
  const calls: string[] = [];
  t.mock.method(globalThis, "fetch", async (url: string, options?: RequestInit) => {
    calls.push(url);
    if (url.includes("api.groq.com")) {
      const payload = JSON.parse(String(options?.body));
      assert.equal(payload.model, "openai/gpt-oss-120b");
      assert.equal(payload.reasoning_effort, "low");
      assert.equal(payload.max_completion_tokens, 2000);
      return new Response(JSON.stringify({ error: { message: "rate limit" } }), { status: 429 });
    }
    return Response.json({
      candidates: [{
        finishReason: "STOP",
        content: {
          parts: [{
            text: JSON.stringify({
              highlights: [{
                phrase: "has worked",
                occurrence: 1,
                label: "Present Perfect",
                explanation: "Has worked connects a past start to the present.",
                topicIds: [],
                tenseIds: ["presentPerfect"],
              }],
            }),
          }],
        },
      }],
    });
  });
  const res = {
    status: 0,
    data: {} as { highlights?: { start: number; label: string }[] },
    writeHead(status: number) { this.status = status; },
    end(json: string) { this.data = JSON.parse(json); },
  };
  await handleArticle(
    { method: "POST", headers: { "content-type": "application/json" }, body: { paragraph, start: 0, end: paragraph.length, locale: "en" } },
    res,
    "groq-key",
    "gemini-key",
  );
  assert.equal(res.status, 200);
  assert.equal(calls.length, 2);
  assert.ok(calls[0].includes("api.groq.com"));
  assert.ok(calls[1].includes("generativelanguage.googleapis.com"));
  assert.equal(res.data.highlights?.[0]?.label, "Present Perfect");
  assert.equal(res.data.highlights?.[0]?.start, 4);
});
