import { legacyAliases } from "../scripts/legacy-route-aliases";
import { arrangeOnlyFocus, getGrammarTopic, SENTENCE_TOPIC_BINDINGS } from "../src/grammar/topicCatalog";
import { selectSentenceFocus, STARTER_SENTENCE_FILTER } from "../src/grammar/sentenceSettings";
import { sentencePracticeKey } from "../src/ui/PracticeWorkspace";
import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server.browser";
import {
  DEFAULT_LOCALE,
  loadLocale,
  LOCALE_STORAGE_KEY,
  nextLocale,
  saveLocale,
} from "../src/i18n";
import { LocaleProvider } from "../src/i18n/LocaleContext";
import { ABOUT_CONTENT, CREATOR_NAME, aboutStructuredData } from "../src/aboutContent";
import { AboutPage } from "../src/ui/AboutPage";
import { AboutDialog } from "../src/ui/AboutDialog";
import {
  buildAppHref,
  buildAppPath,
  FOCUS_SLUGS,
  getRouteMeta,
  getCanonicalRoute,
  parseAppRoute,
  PLAYBOOK_SLUGS,
  isPlaybookId,
  navigateAppRoute,
  readCurrentRoute,
  restoreStaticRoute,
  ROUTE_SEO,
  SENTENCE_FOCUSES,
  TENSE_SLUGS,
  TOPIC_SLUGS,
  type PracticeMode,
} from "../src/routing";

test("static hosting restores deep routes before startup while refusing external or out-of-base destinations", () => {
  const saved = Object.getOwnPropertyDescriptor(globalThis, "window");
  const restored: string[] = [];
  const location = { origin: "https://example.test", search: "" };
  Object.defineProperty(globalThis, "window", { configurable: true, value: { location,
    history: { state: null, replaceState(_state: unknown, _title: string, path: string) { restored.push(path); } },
  } });
  try {
    for (const base of ["/", "/grammar-app-quiz/"]) {
      const target = `${base}id/sentences/questions/fill-in?pattern=tags&view=guide#lesson`;
      location.search = `?__grammar_route=${encodeURIComponent(target)}`;
      restoreStaticRoute(base);
      assert.equal(restored.pop(), target);
    }
    for (const target of ["//other.test/", "/\\other.test/", "https://other.test/", "javascript:alert(1)", "/other/sentences", "/grammar-app-quiz/../outside"]) {
      location.search = `?__grammar_route=${encodeURIComponent(target)}`;
      restoreStaticRoute("/grammar-app-quiz/");
      assert.equal(restored.length, 0, target);
    }
    location.search = "?ref=normal";
    restoreStaticRoute();
    assert.equal(restored.length, 0);
  } finally {
    if (saved) Object.defineProperty(globalThis, "window", saved); else Reflect.deleteProperty(globalThis, "window");
  }
});

test("legacy topic and sentence URLs retain their exercise intent and normalize to Sentences in both languages and bases", () => {
  for (const base of ["/", "/grammar/"]) for (const locale of ["en", "id"] as const) {
    const prefix = `${base === "/" ? "" : "/grammar"}${locale === "id" ? "/id" : ""}`;
    for (const topic of Object.keys(TOPIC_SLUGS) as BasicsTopic[]) {
      for (const entry of ["topics", "basics"]) {
        const old = parseAppRoute(`${prefix}/${entry}/${topic}`, base);
        const focus = arrangeOnlyFocus(topic);
        if (focus) {
          // Arrange-only topics have no fill-in page: their topic URLs open Build Sentence.
          assert.deepEqual(old, { locale, mode: "sentences", detail: focus, needsNormalize: true });
          const next = buildAppHref(locale, old.mode, base, old.detail);
          assert.match(next, /\/sentences\/.+\/build$/);
          assert.equal(parseAppRoute(next, base).needsNormalize, false);
          continue;
        }
        assert.deepEqual(old, { locale, mode: "basics", detail: topic, needsNormalize: true });
        const next = buildAppHref(locale, old.mode, base, old.detail);
        assert.match(next, /\/sentences\/.+\/fill-in$/);
        assert.equal(parseAppRoute(next, base).needsNormalize, false);
      }
    }
    for (const focus of SENTENCE_FOCUSES) {
      const old = parseAppRoute(`${prefix}/sentences/${FOCUS_SLUGS[focus]}`, base);
      assert.deepEqual(old, { locale, mode: "sentences", detail: focus, needsNormalize: true });
      assert.equal(parseAppRoute(buildAppHref(locale, old.mode, base, old.detail), base).detail, focus);
    }
  }
  assert.equal(parseAppRoute("/sentences/ellipsis/build").mode, "sentences");
  assert.equal(parseAppRoute("/sentences/ellipsis/build").detail, "ellipsis");
  assert.equal(parseAppRoute("/sentences/prepositions/build/time-prepositions").detail, "timePrepositions");
  assert.equal(parseAppRoute("/sentences/adjectives/build/frequency-adverbs").detail, "frequencyAdverbs");
  assert.deepEqual(parseAppRoute("/sentences/determiners/build/determiners"), { locale: "en", mode: "sentences", detail: "determiners", needsNormalize: true });
  assert.deepEqual(parseAppRoute("/sentences/determiners/build"), { locale: "en", mode: "sentences", detail: "determiners", needsNormalize: false });
  assert.deepEqual(parseAppRoute("/__proto__"), { locale: "en", mode: "sentences", needsNormalize: true });
});

test("shareable Sentence configurations roundtrip supported engines, general modes and question patterns", () => {
  for (const focus of [undefined, ...SENTENCE_FOCUSES]) {
    const filter = selectSentenceFocus(STARTER_SENTENCE_FILTER, STARTER_SENTENCE_FILTER, focus);
    for (const locale of ["en", "id"] as const) {
      const href = buildAppHref(locale, "sentences", "/grammar/", focus, { view: "guide", filter, practiceMode: "arrange" });
      const parsed = parseAppRoute(href, "/grammar/");
      assert.equal(parsed.needsNormalize, false, href);
      assert.equal(parsed.options?.view, "guide");
      assert.ok(parsed.options?.filter);
      assert.equal(sentencePracticeKey(parsed.options.filter, "arrange"), sentencePracticeKey(filter, "arrange"));
    }
  }
  for (const practiceMode of ["context", "translate"] as const) {
    const href = buildAppPath("id", "sentences", undefined, { filter: STARTER_SENTENCE_FILTER, practiceMode });
    assert.equal(parseAppRoute(href).options?.practiceMode, practiceMode);
  }
  const question = parseAppRoute("/id/sentences/questions/fill-in?pattern=tags&view=guide");
  assert.deepEqual(question.options, { view: "guide", pattern: "tags" });
  assert.equal(question.needsNormalize, false);
});

test("invalid, stale and duplicate practice query values normalize without admitting unsupported filters", () => {
  for (const suffix of ["pattern=tags&pattern=echo", "view=unknown", "tenses=bogus", "forms=bad", "practice=translate", "function=bogus", "rare=banana"]) {
    const route = parseAppRoute(`/sentences/modals/build?${suffix}`);
    assert.equal(route.needsNormalize, true, suffix);
    const normalized = parseAppRoute(buildAppPath(route.locale, route.mode, route.detail, route.options));
    assert.equal(normalized.needsNormalize, false, suffix);
  }
  assert.equal(parseAppRoute("/sentences/articles/fill-in?pattern=tags").options, undefined);
  assert.equal(parseAppRoute("/articles?view=guide").needsNormalize, true);
});

test("About tells the creator's story in English with direct routes and locale-prioritized Ko-fi/SociaBuzz support links", () => {
  for (const locale of ["en", "id"] as const) {
    for (const base of ["/", "/grammar-app-quiz/"]) {
      const href = buildAppHref(locale, "about", base);
      assert.deepEqual(parseAppRoute(href, base), { locale, mode: "about", needsNormalize: false });
      const html = renderToStaticMarkup(createElement(LocaleProvider, { initialLocale: locale }, createElement(AboutPage, { base })));
      assert.match(html, /Denta Muhajir/);
      assert.match(html, /private lessons/);
      assert.match(html, /bigger picture/);
      assert.match(html, /independent project/);
      assert.match(html, /href="https:\/\/ko-fi\.com\/X2A02C00D2"/);
      assert.match(html, /href="https:\/\/sociabuzz\.com\/dentamuhajir\/support"/);
      assert.match(html, locale === "id" ? /<span>Dukung via SociaBuzz<\/span><\/a>/ : /<span>Support on Ko-fi<\/span><\/a>/);
      assert.match(html, locale === "id" ? />Dukung lewat Ko-fi ↗<\/a>/ : />Support via SociaBuzz \(QRIS\) ↗<\/a>/);
      assert.doesNotMatch(html, /Bahasa Indonesia/);
      assert.match(getRouteMeta(locale, "about").title, /Denta Muhajir/);
    }
    const modal = renderToStaticMarkup(createElement(LocaleProvider, { initialLocale: locale }, createElement(AboutDialog, { open: true, onClose() {} })));
    assert.match(modal, /<dialog/);
    for (const mode of ["about", "privacy"] as const) assert.ok(modal.includes(`href="${buildAppHref(locale, mode)}"`));
    assert.match(modal, /aria-labelledby="about-dialog-title"/);
    assert.ok(modal.includes(`<p>Built by ${CREATOR_NAME}</p>`));
    assert.ok(modal.includes('>Privacy Policy</a>'));
    assert.ok(modal.includes('>Contact</a>'));
    assert.match(modal, /href="https:\/\/ko-fi\.com\/X2A02C00D2"/);
    assert.match(modal, /href="https:\/\/sociabuzz\.com\/dentamuhajir\/support"/);
    assert.match(modal, locale === "id" ? /<span>Dukung via SociaBuzz<\/span><\/a>/ : /<span>Support on Ko-fi<\/span><\/a>/);
    assert.match(modal, locale === "id" ? />Dukung lewat Ko-fi ↗<\/a>/ : />Support via SociaBuzz \(QRIS\) ↗<\/a>/);
    assert.match(modal, /Grammar Drill is free to use/);
    assert.ok(modal.includes(ABOUT_CONTENT.en.shortStory.slice(0, 30)));
    assert.equal(renderToStaticMarkup(createElement(AboutDialog, { open: false, onClose() {} })), "");
    const schema = aboutStructuredData(locale, "https://grammardrill.online/", `https://grammardrill.online${buildAppHref(locale, "about")}`);
    assert.equal(schema["@type"], "AboutPage");
    assert.equal(schema.mainEntity.creator.name, CREATOR_NAME);
    assert.equal(schema.mainEntity.isAccessibleForFree, true);
    assert.equal(schema.inLanguage, locale);
    assert.doesNotMatch(JSON.stringify(schema), /NonprofitOrganization/);
  }
});
import { TENSE_ORDER } from "../src/grammar/labels";
import { getTenseGuide, signalGloss, signalReason } from "../src/grammar/tenseGuides";
import { changeExplorerQuestion, explorerRestriction, initialExplorerQuestion } from "../src/grammar/explorer";
import { sentenceGuide } from "../src/grammar/explanations";
import { TensesExplorer } from "../src/ui/TensesExplorer";
import { LanguageToggle } from "../src/ui/LanguageToggle";
import { checkAnswer } from "../src/grammar/check";
import { getSentenceFocusGroups, getSentencePresets, STARTER_SENTENCE_FILTER } from "../src/grammar/sentenceSettings";
import { SentencePractice } from "../src/ui/SentencePractice";
import { SentenceFilters } from "../src/ui/SentenceFilters";
import { SentenceMaterial } from "../src/ui/SentenceMaterial";
import { SentenceExplanation } from "../src/ui/SentenceExplanation";
import { resolveFocused } from "../src/grammar/focusedLocale";
import { buildFrequencyQuestion } from "../src/grammar/frequencySentences";
import { buildTimePrepositionQuestion } from "../src/grammar/timePrepositionSentences";
import { buildComparisonQuestion } from "../src/grammar/comparisonSentences";
import { buildModalQuestion } from "../src/grammar/modalSentences";
import { buildConditionalQuestion, buildFocusedQuestion } from "../src/grammar/focusedSentences";
import { buildGerundQuestion, GERUND_PATTERNS, gerundGuide } from "../src/grammar/gerundSentences";
import { buildStructureQuestion, STRUCTURE_LABELS, structureItems, type StructureFocus } from "../src/grammar/structureSentences";
import { getBasicsTopicGuide } from "../src/grammar/basics/topicGuidesEn";
import { TopicGuide } from "../src/ui/TopicGuide";
import { checkBasicsAnswer, createDeck, mistakeHint, type BasicsTopic } from "../src/grammar/basics/engine";
import { BASICS_QUESTIONS_EN, resolveBasicsQuestion } from "../src/grammar/basics/questionsEn";
import { BASICS_LABELS, getBasicsSublabel } from "../src/grammar/labels";
import { BasicsPractice, BasicsTopicPicker } from "../src/ui/BasicsPractice";
import { PlaybookPractice, PlaybookQuiz } from "../src/ui/PlaybookPractice";
import { PLAYBOOKS, PLAYBOOK_CATEGORIES, PLAYBOOK_LAYER_META } from "../src/grammar/playbooks";

test("locale defaults to English and persists cleanly", () => {
  const store = new Map<string, string>();
  const previousStorage = globalThis.localStorage;
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => { store.set(key, value); },
      removeItem: (key: string) => { store.delete(key); },
    },
  });
  try {
    assert.equal(DEFAULT_LOCALE, "en");
    assert.equal(loadLocale(), "en");
    assert.equal(saveLocale("id"), true);
    assert.equal(store.get(LOCALE_STORAGE_KEY), "id");
    assert.equal(loadLocale(), "id");
    assert.equal(nextLocale("en"), "id");
    assert.equal(nextLocale("id"), "en");
    store.set(LOCALE_STORAGE_KEY, "invalid");
    assert.equal(loadLocale(), "en");
  } finally {
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: previousStorage,
    });
  }
});

test("every tense has complete English and Indonesian guides, signals, and explanations", () => {
  const base = initialExplorerQuestion();
  for (const tense of TENSE_ORDER) {
    const en = getTenseGuide(tense, "en");
    const id = getTenseGuide(tense, "id");
    assert.ok(en.summary.length > 10, `EN summary missing for ${tense}`);
    assert.ok(id.summary.length > 10, `ID summary missing for ${tense}`);
    assert.ok(en.uses.length >= 1, `EN uses missing for ${tense}`);
    assert.ok(en.pitfalls.length >= 1, `EN pitfalls missing for ${tense}`);
    assert.notEqual(en.summary, id.summary, `EN summary should differ from ID for ${tense}`);

    const q = changeExplorerQuestion(base, { tense });
    const guideEn = sentenceGuide(q, "en");
    const guideId = sentenceGuide(q, "id");
    assert.ok(guideEn.reasons.length >= 1, `EN reasons missing for ${tense}`);
    assert.ok(guideId.reasons.length >= 1, `ID reasons missing for ${tense}`);
    assert.match(guideEn.formula, /Subject/);
    assert.match(guideId.formula, /Subjek/);
  }

  assert.equal(signalGloss("every day", "en").meaning, undefined);
  assert.equal(signalGloss("every day", "id").meaning, "setiap hari");
  assert.match(signalReason("every day", "en"), /Time signal “every day”/);
  assert.match(signalReason("every day", "id"), /Keterangan “every day”/);

  const nominal = changeExplorerQuestion(base, { mode: "nominal" });
  assert.match(explorerRestriction(nominal, "futureContinuous", "en") ?? "", /Future Continuous with be/);
  assert.match(explorerRestriction(nominal, "futureContinuous", "id") ?? "", /Future Continuous dengan be/);
});

test("TensesExplorer and LanguageToggle render cleanly in English and Indonesian", () => {
  const enHtml = renderToStaticMarkup(
    createElement(LocaleProvider, {
      initialLocale: "en",
      children: [
        createElement(LanguageToggle, { key: "toggle" }),
        createElement(TensesExplorer, { key: "explorer", onBack() {} }),
      ],
    }),
  );
  assert.match(enHtml, />EN<\/span>/);
  assert.match(enHtml, /Core idea/);
  assert.match(enHtml, /Watch out \(common pitfalls\)/);
  assert.match(enHtml, /Copy sentence/);
  assert.doesNotMatch(enHtml, /Pronunciation/);
  assert.doesNotMatch(enHtml, /Padanan Indonesia/);
  assert.doesNotMatch(enHtml, /Cara baca/);
  assert.doesNotMatch(enHtml, /Emma menulis sepucuk surat setiap hari\./);

  const idHtml = renderToStaticMarkup(
    createElement(LocaleProvider, {
      initialLocale: "id",
      children: [
        createElement(LanguageToggle, { key: "toggle" }),
        createElement(TensesExplorer, { key: "explorer", onBack() {} }),
      ],
    }),
  );
  assert.match(idHtml, />ID<\/span>/);
  assert.match(idHtml, /Padanan Indonesia/);
  assert.doesNotMatch(idHtml, /Cara baca/);
  assert.match(idHtml, /Salin kalimat/);
  assert.match(idHtml, /Emma menulis sepucuk surat setiap hari\./);
});

test("SentencePractice, filters, material, explanation, and checker hints support EN and ID", () => {
  const base = initialExplorerQuestion();
  const wrongEn = checkAnswer(base, "Emma write a letter every day.", "en");
  const wrongId = checkAnswer(base, "Emma write a letter every day.", "id");
  assert.equal(wrongEn.correct, false);
  assert.equal(wrongId.correct, false);
  assert.match(wrongEn.hint, /third-person singular/i);
  assert.match(wrongId.hint, /orang ketiga tunggal/i);

  assert.equal(getSentencePresets("en")[0].label, "Starter");
  assert.equal(getSentencePresets("id")[0].label, "Dasar");
  assert.equal(getSentenceFocusGroups("en")[0].label, "Practice");
  assert.equal(getSentenceFocusGroups("id")[0].label, "Latihan");

  const enSentenceHtml = renderToStaticMarkup(
    createElement(LocaleProvider, {
      initialLocale: "en",
      children: [
        createElement(SentencePractice, { key: "practice", onExplore() {} }),
        createElement(SentenceFilters, {
          key: "filters",
          filter: STARTER_SENTENCE_FILTER,
          generalFilter: STARTER_SENTENCE_FILTER,
          practiceMode: "arrange",
          onClose() {},
          onApply() {},
        }),
        createElement(SentenceMaterial, {
          key: "material",
          question: base,
          solved: true,
          attempted: false,
          onExplore() {},
        }),
        createElement(SentenceExplanation, {
          key: "explanation",
          question: base,
          solved: true,
          onExplore() {},
        }),
      ],
    }),
  );
  assert.match(enSentenceHtml, /Practice settings/);
  assert.match(enSentenceHtml, /Your answer/);
  assert.match(enSentenceHtml, /Write the sentence in English/);
  assert.match(enSentenceHtml, /Why is it formed this way\?/);
  assert.match(enSentenceHtml, /Explore further in Tenses Explorer/);
  assert.doesNotMatch(enSentenceHtml, /Terjemahkan/);
  assert.doesNotMatch(enSentenceHtml, /Pengaturan latihan/);

  const idSentenceHtml = renderToStaticMarkup(
    createElement(LocaleProvider, {
      initialLocale: "id",
      children: [
        createElement(SentencePractice, { key: "practice", onExplore() {} }),
        createElement(SentenceExplanation, {
          key: "explanation",
          question: base,
          solved: true,
          onExplore() {},
        }),
      ],
    }),
  );
  assert.match(idSentenceHtml, /Pengaturan latihan/);
  assert.match(idSentenceHtml, /Jawaban Anda/);
  assert.match(idSentenceHtml, /Mengapa bentuknya begitu\?/);
});

test("all focused sentence generators provide English instructions, explanations, and analysis roles", () => {
  const samples = [
    buildFrequencyQuestion("presentSimple", "verbal", "positive", "usually"),
    buildTimePrepositionQuestion("presentSimple", "positive", "timeClock"),
    buildComparisonQuestion("presentSimple", "positive", "comparative"),
    buildModalQuestion("positive", "can"),
    buildConditionalQuestion("first", "positive"),
    buildFocusedQuestion("quantifiers", "much", "presentSimple", "verbal", "positive"),
    buildGerundQuestion("presentSimple", "positive", "enjoy"),
    buildStructureQuestion("sentenceStructure", "svo", "presentSimple", "verbal", "positive"),
    buildStructureQuestion("wishes", "wishPast", "pastSimple", "verbal", "positive"),
  ];

  for (const q of samples) {
    assert.ok(q.focused, `Expected focused payload for ${q.answer}`);
    const en = resolveFocused(q.focused, "en");
    const id = resolveFocused(q.focused, "id");
    assert.notEqual(en.instruction, id.instruction, `EN instruction should differ from ID for ${q.focused.label}`);
    assert.notEqual(en.explanation, id.explanation, `EN explanation should differ from ID for ${q.focused.label}`);
    assert.doesNotMatch(en.rows[0].label, /Bahan kalimat|Syarat/);

    const guideEn = sentenceGuide(q, "en");
    assert.equal(guideEn.reasons[0], en.explanation);
    assert.ok(guideEn.parts.every(part => part.role !== "Subjek" && part.role !== "Verb utama"), `Unlocalized role in ${q.focused.label}`);

    const wrongEn = checkAnswer(q, "wrong answer", "en");
    assert.ok(wrongEn.hint.includes(en.explanation), `Expected EN hint for ${q.focused.label}`);
  }
});

test("Sentence Guide (TopicGuide + all 15 focus guides + gerundGuide) has zero Indonesian leakage in EN mode", () => {
  const INDONESIAN_LEAK = /\b(Aturan|Contoh Kalimat|Rumus|Kurang tepat|Bandingkan makna|Padanan Indonesia|Bahan kalimat|Subjek|Pelengkap|Keterangan|Penghubung|Gunakan|dipakai|kalimat|benda|kegiatan|sebelum|sesudah|adalah|tidak|untuk|dengan|pada|yang)\b/i;

  const sentenceGuideTopics: BasicsTopic[] = [
    "sentenceStructure", "thereIt", "adjectives", "modals", "prepositions",
    "comparatives", "quantifiers", "habits", "causatives", "relatives",
    "conjunctions", "conditionals", "reportedSpeech", "wishes", "gerunds",
  ];

  for (const topic of sentenceGuideTopics) {
    const html = renderToStaticMarkup(
      createElement(LocaleProvider, {
        initialLocale: "en",
        children: createElement(TopicGuide, { guide: getBasicsTopicGuide(topic, "en") }),
      }),
    );
    assert.match(html, /Rules &amp; Usage Patterns/, `Missing EN heading for ${topic}`);
    assert.match(html, /Example Sentences/, `Missing EN examples heading for ${topic}`);
    assert.doesNotMatch(html, INDONESIAN_LEAK, `Indonesian leak detected in EN TopicGuide for ${topic}`);
  }

  for (const pattern of GERUND_PATTERNS) {
    const html = renderToStaticMarkup(
      createElement(LocaleProvider, {
        initialLocale: "en",
        children: createElement(TopicGuide, { guide: gerundGuide({ focusPattern: pattern.value }, "en") }),
      }),
    );
    assert.doesNotMatch(html, INDONESIAN_LEAK, `Indonesian leak detected in EN gerundGuide for ${pattern.value}`);
  }

  for (const focus of Object.keys(STRUCTURE_LABELS) as StructureFocus[]) {
    for (const item of structureItems(focus)) {
      const q = buildStructureQuestion(focus, item.pattern, item.tense, item.mode, item.form);
      const en = resolveFocused(q.focused!, "en");
      assert.doesNotMatch(en.label, INDONESIAN_LEAK, `Leak in structure label: ${en.label}`);
      assert.doesNotMatch(en.instruction, INDONESIAN_LEAK, `Leak in structure instruction: ${en.instruction}`);
      assert.doesNotMatch(en.explanation, INDONESIAN_LEAK, `Leak in structure explanation: ${en.explanation}`);
      for (const row of en.rows) {
        assert.doesNotMatch(row.label, INDONESIAN_LEAK, `Leak in structure row label (${focus}/${item.pattern}): ${row.label}`);
      }
      for (const part of en.analysis?.parts ?? []) {
        assert.doesNotMatch(part.role, INDONESIAN_LEAK, `Leak in structure role (${focus}/${item.pattern}): ${part.role}`);
      }
    }
  }
});

test("Grammar Topics (all 30 guides, sublabels, 721 questions, mistakeHint & UI) have zero Indonesian leakage in EN mode", () => {
  const INDONESIAN_LEAK = /\b(Aturan|Contoh Kalimat|Rumus|Kurang tepat|Bandingkan makna|Padanan Indonesia|Bahan kalimat|Subjek|Pelengkap|Keterangan|Penghubung|Gunakan|dipakai|kalimat|benda|kegiatan|sebelum|sesudah|adalah|tidak|untuk|dengan|pada|yang|atau|ketik|pilih|pelajari|jawaban|belum tepat)\b/i;

  const allTopics = Object.keys(BASICS_LABELS) as BasicsTopic[];
  assert.equal(allTopics.length, 30);

  for (const topic of allTopics) {
    const sublabelEn = getBasicsSublabel(topic, "en");
    assert.ok(sublabelEn.length > 5, `Missing EN sublabel for ${topic}`);
    assert.doesNotMatch(sublabelEn, INDONESIAN_LEAK, `Indonesian leak in sublabel for ${topic}: ${sublabelEn}`);

    const html = renderToStaticMarkup(
      createElement(LocaleProvider, {
        initialLocale: "en",
        children: createElement(TopicGuide, { guide: getBasicsTopicGuide(topic, "en") }),
      }),
    );
    assert.match(html, /Rules &amp; Usage Patterns/, `Missing EN heading for ${topic}`);
    assert.match(html, /Example Sentences/, `Missing EN examples heading for ${topic}`);
    assert.doesNotMatch(html, INDONESIAN_LEAK, `Indonesian leak in EN TopicGuide for ${topic}`);
  }

  const allQuestions = createDeck("all");
  assert.ok(allQuestions.length >= 700, `Expected full Basics deck, got ${allQuestions.length}`);
  for (const raw of allQuestions) {
    assert.ok(BASICS_QUESTIONS_EN[raw.id], `Missing EN translation for Basics question: ${raw.topic}/${raw.id}`);
    const enQ = resolveBasicsQuestion(raw, "en");
    assert.equal(checkBasicsAnswer(enQ, enQ.answer), "correct", `EN answer failed check for ${enQ.id}`);
    for (const [field, value] of [
      ["rule", enQ.rule],
      ["prompt", enQ.prompt],
      ["context", enQ.context ?? ""],
      ["cue", enQ.cue ?? ""],
      ["hint", enQ.hint],
      ["explanation", enQ.explanation],
    ] as const) {
      assert.doesNotMatch(value, INDONESIAN_LEAK, `Indonesian leak in ${enQ.topic}/${enQ.id}.${field}: ${value}`);
    }
    const hintEn = mistakeHint(enQ, "wrong", "en");
    assert.doesNotMatch(hintEn, INDONESIAN_LEAK, `Indonesian leak in mistakeHint for ${enQ.topic}/${enQ.id}: ${hintEn}`);
  }

  const enBasicsHtml = renderToStaticMarkup(
    createElement(LocaleProvider, {
      initialLocale: "en",
      children: [
        createElement(BasicsPractice, { key: "practice" }),
        createElement(BasicsTopicPicker, { key: "picker", filter: "all", onChange() {} }),
      ],
    }),
  );
  assert.match(enBasicsHtml, /Topic shuffle · all topics/);
  assert.match(enBasicsHtml, /Nouns &amp; determiners/);
  assert.match(enBasicsHtml, /Your answer/);
  assert.doesNotMatch(enBasicsHtml, /Acak Topik · semua topik/);
  assert.doesNotMatch(enBasicsHtml, /Kata benda &amp; penentu/);

  const idBasicsHtml = renderToStaticMarkup(
    createElement(LocaleProvider, {
      initialLocale: "id",
      children: createElement(BasicsTopicPicker, { filter: "all", onChange() {} }),
    }),
  );
  assert.match(idBasicsHtml, /Acak Topik · semua topik/);
  assert.match(idBasicsHtml, /Kata benda &amp; penentu/);
});

test("URL routing maps default EN at root and ID under /id across all modes and bases", () => {
  assert.deepEqual(parseAppRoute("/"), { locale: "en", mode: "sentences", needsNormalize: false });
  assert.deepEqual(parseAppRoute("/sentences"), { locale: "en", mode: "sentences", needsNormalize: false });
  assert.deepEqual(parseAppRoute("/topics"), { locale: "en", mode: "basics", needsNormalize: true });
  assert.deepEqual(parseAppRoute("/tenses"), { locale: "en", mode: "explorer", needsNormalize: false });
  assert.deepEqual(parseAppRoute("/playbooks"), { locale: "en", mode: "playbooks", needsNormalize: false });
  assert.deepEqual(parseAppRoute("/articles"), { locale: "en", mode: "articles", needsNormalize: false });
  assert.deepEqual(parseAppRoute("/stories"), { locale: "en", mode: "story", needsNormalize: false });
  assert.deepEqual(parseAppRoute("/chat"), { locale: "en", mode: "qa", needsNormalize: false });

  assert.deepEqual(parseAppRoute("/id"), { locale: "id", mode: "sentences", needsNormalize: false });
  assert.deepEqual(parseAppRoute("/id/sentences"), { locale: "id", mode: "sentences", needsNormalize: false });
  assert.deepEqual(parseAppRoute("/id/topics"), { locale: "id", mode: "basics", needsNormalize: true });
  assert.deepEqual(parseAppRoute("/id/tenses"), { locale: "id", mode: "explorer", needsNormalize: false });
  assert.deepEqual(parseAppRoute("/id/playbooks"), { locale: "id", mode: "playbooks", needsNormalize: false });
  assert.deepEqual(parseAppRoute("/id/articles"), { locale: "id", mode: "articles", needsNormalize: false });
  assert.deepEqual(parseAppRoute("/id/stories"), { locale: "id", mode: "story", needsNormalize: false });
  assert.deepEqual(parseAppRoute("/id/chat"), { locale: "id", mode: "qa", needsNormalize: false });

  // Explicit /en prefix and unknown/trailing paths normalize cleanly
  assert.deepEqual(parseAppRoute("/en/topics"), { locale: "en", mode: "basics", needsNormalize: true });
  assert.deepEqual(parseAppRoute("/id/"), { locale: "id", mode: "sentences", needsNormalize: true });
  assert.deepEqual(parseAppRoute("/id/unknown"), { locale: "id", mode: "sentences", needsNormalize: true });

  // Sub-path base (GitHub Pages) support
  assert.deepEqual(parseAppRoute("/grammar-app-quiz/id/tenses", "/grammar-app-quiz/"), {
    locale: "id",
    mode: "explorer",
    needsNormalize: false,
  });
  assert.equal(buildAppHref("en", "sentences", "/"), "/");
  assert.equal(buildAppHref("id", "sentences", "/"), "/id");
  assert.equal(buildAppHref("en", "basics", "/"), "/sentences/mixed");
  assert.equal(buildAppHref("id", "explorer", "/"), "/id/tenses");
  assert.equal(buildAppHref("en", "sentences", "/grammar-app-quiz/"), "/grammar-app-quiz/");
  assert.equal(buildAppHref("id", "basics", "/grammar-app-quiz/"), "/grammar-app-quiz/id/sentences/mixed");

  // Every mode has distinct EN & ID titles/descriptions and round-trips through buildAppPath
  for (const mode of Object.keys(ROUTE_SEO) as PracticeMode[]) {
    for (const locale of ["en", "id"] as const) {
      const path = buildAppPath(locale, mode);
      assert.deepEqual(parseAppRoute(path), { locale, mode, needsNormalize: false });
    }
    assert.notEqual(ROUTE_SEO[mode].title.en, ROUTE_SEO[mode].title.id);
    assert.notEqual(ROUTE_SEO[mode].description.en, ROUTE_SEO[mode].description.id);
  }
});

test("deep-link routing covers all 12 tenses, 30 topics, and 30 sentence focuses in EN and ID", () => {
  assert.equal(TENSE_ORDER.length, 12);
  for (const tense of TENSE_ORDER) {
    const slug = TENSE_SLUGS[tense];
    assert.match(slug, /^[a-z]+(-[a-z]+)*$/);
    for (const locale of ["en", "id"] as const) {
      const path = buildAppPath(locale, "explorer", tense);
      assert.equal(path, `${locale === "id" ? "/id" : ""}/tenses/${slug}`);
      assert.deepEqual(parseAppRoute(path), { locale, mode: "explorer", detail: tense, needsNormalize: false });
      const meta = getRouteMeta(locale, "explorer", tense);
      assert.ok(meta.title.includes("Grammar Drill"), `Missing brand in title for ${tense}`);
      assert.ok(meta.description.length > 15, `Short description for ${tense}`);
    }
    assert.notEqual(
      getRouteMeta("en", "explorer", tense).title,
      getRouteMeta("id", "explorer", tense).title,
    );
  }

  const allTopics = Object.keys(BASICS_LABELS) as BasicsTopic[];
  assert.equal(allTopics.length, 30);
  for (const topic of allTopics) {
    const slug = TOPIC_SLUGS[topic];
    assert.match(slug, /^[a-z]+(-[a-z]+)*$/);
    for (const locale of ["en", "id"] as const) {
      const path = buildAppPath(locale, "basics", topic);
      assert.equal(path, `${locale === "id" ? "/id" : ""}/sentences/${slug}/fill-in`);
      const focus = arrangeOnlyFocus(topic);
      assert.deepEqual(parseAppRoute(path), focus
        ? { locale, mode: "sentences", detail: focus, needsNormalize: true }
        : { locale, mode: "basics", detail: topic, needsNormalize: false });
      const meta = getRouteMeta(locale, "basics", topic);
      assert.ok(meta.title.includes(BASICS_LABELS[topic]));
    }
    assert.notEqual(
      getRouteMeta("en", "basics", topic).title,
      getRouteMeta("id", "basics", topic).title,
    );
  }

  assert.equal(SENTENCE_FOCUSES.length, 30);
  for (const focus of SENTENCE_FOCUSES) {
    const slug = FOCUS_SLUGS[focus];
    assert.match(slug, /^[a-z]+(-[a-z]+)*$/);
    for (const locale of ["en", "id"] as const) {
      const path = buildAppPath(locale, "sentences", focus);
      const binding = SENTENCE_TOPIC_BINDINGS[focus];
      const needsSubtopic = binding.scope === "subtopic" && focus !== binding.topicId;
      assert.equal(path, `${locale === "id" ? "/id" : ""}/sentences/${TOPIC_SLUGS[binding.topicId]}/build${needsSubtopic ? `/${slug}` : ""}`);
      assert.deepEqual(parseAppRoute(path), { locale, mode: "sentences", detail: focus, needsNormalize: false });
      const meta = getRouteMeta(locale, "sentences", focus);
      assert.ok(meta.title.includes("Grammar Drill"));
    }
    assert.notEqual(
      getRouteMeta("en", "sentences", focus).title,
      getRouteMeta("id", "sentences", focus).title,
    );
  }

  // camelCase aliases normalize to canonical kebab-case; unknown details normalize to hub
  assert.deepEqual(parseAppRoute("/topics/passiveVoice"), {
    locale: "en",
    mode: "basics",
    detail: "passiveVoice",
    needsNormalize: true,
  });
  assert.deepEqual(parseAppRoute("/id/tenses/presentPerfect"), {
    locale: "id",
    mode: "explorer",
    detail: "presentPerfect",
    needsNormalize: true,
  });
  assert.deepEqual(parseAppRoute("/sentences/nonexistent-focus"), {
    locale: "en",
    mode: "sentences",
    needsNormalize: true,
  });
  assert.equal(
    buildAppHref("id", "explorer", "/grammar-app-quiz/", "pastPerfect"),
    "/grammar-app-quiz/id/tenses/past-perfect",
  );

  // Components honor deep-link props cleanly on initial render
  const tenseHtml = renderToStaticMarkup(
    createElement(LocaleProvider, {
      initialLocale: "en",
      children: createElement(TensesExplorer, { routeTense: "pastPerfect", onBack() {} }),
    }),
  );
  assert.match(tenseHtml, /Past Perfect/);

  const topicHtml = renderToStaticMarkup(
    createElement(LocaleProvider, {
      initialLocale: "en",
      children: createElement(BasicsPractice, { routeTopic: "passiveVoice" }),
    }),
  );
  assert.match(topicHtml, /Passive Voice/);

  const sentenceHtml = renderToStaticMarkup(
    createElement(LocaleProvider, {
      initialLocale: "en",
      children: createElement(SentencePractice, {
        onExplore() {},
        routeActive: true,
        routeFocus: "conditionals",
      }),
    }),
  );
  assert.match(sentenceHtml, /If \/ Conditionals/);

  // PlaybookPractice supports EN and ID cleanly without Indonesian leakage in EN mode
  const playbookEnHtml = renderToStaticMarkup(
    createElement(LocaleProvider, {
      initialLocale: "en",
      children: createElement(PlaybookPractice, { onStartRoleplay() {} }),
    }),
  );
  assert.match(playbookEnHtml, /Job Interview \(General\)/);
  assert.match(playbookEnHtml, /Practice in AI Chat/);
  assert.doesNotMatch(playbookEnHtml, /Interview Kerja|Pemetaan Tense|Latih Simulasi di Chat/);

  const playbookIdHtml = renderToStaticMarkup(
    createElement(LocaleProvider, {
      initialLocale: "id",
      children: createElement(PlaybookPractice, { onStartRoleplay() {} }),
    }),
  );
  assert.match(playbookIdHtml, /Interview Kerja \(General\)/);
  assert.match(playbookIdHtml, /Latih Simulasi di Chat/);
});

test("all playbook language maps and quiz kinds render in EN and ID without translation leakage", () => {
  const escaped = (text: string) => renderToStaticMarkup(createElement("span", null, text)).slice(6, -7);
  for (const locale of ["en", "id"] as const) {
    for (const playbook of PLAYBOOKS) {
      const html = renderToStaticMarkup(createElement(LocaleProvider, {
        initialLocale: locale,
        children: createElement(PlaybookPractice, { initialPlaybookId: playbook.id, onStartRoleplay() {} }),
      }));
      assert.ok(html.includes(`<h1 class="playbook-mobile-sr-title">${escaped(playbook.title[locale])}</h1>`), playbook.id);
      assert.ok(html.includes(`<span class="filter-toggle-summary">${escaped(playbook.title[locale])}</span>`), playbook.id);
      assert.ok(html.includes(locale === "en" ? "Guide" : "Panduan"));
      assert.ok(html.includes(locale === "en" ? "AI Practice" : "Latihan AI"));
      assert.ok(html.includes(locale === "en" ? ">Change</span>" : ">Ubah</span>"));
      const chatLabel = locale === "en" ? "Practice in AI Chat" : "Latih Simulasi di Chat";
      assert.equal(html.includes(chatLabel), Boolean(playbook.roleplayStarterId), `${playbook.id}: optional chat button`);
      for (const situation of playbook.situations) {
        assert.ok(html.includes(escaped(PLAYBOOK_LAYER_META[situation.mainLayer].label[locale])));
        assert.ok(html.includes(escaped(situation.commonMistake!.wrong)), situation.id);
        assert.ok(html.includes(escaped(situation.commonMistake!.right)), situation.id);
        assert.ok(html.includes(escaped(situation.commonMistake!.note[locale])), situation.id);
        if (locale === "en") {
          assert.ok(!html.includes(escaped(situation.exampleTranslation)), situation.id);
          assert.ok(!html.includes(escaped(situation.commonMistake!.note.id)), situation.id);
        }
        for (const link of situation.links!) {
          const focus = link.kind === "topic" ? getGrammarTopic(link.id).sentenceFocuses[0] : undefined;
          const mode = link.kind === "tense" ? "explorer" : link.kind === "topic" ? (focus ? "sentences" : "basics") : "sentences";
          const detail = link.kind === "topic" ? (focus ?? link.id) : link.id;
          assert.ok(html.includes(`href="${buildAppHref(locale, mode, "/", detail, link.kind === "topic" ? { view: "guide" } : undefined)}"`));
        }
      }
      if (locale === "en") assert.doesNotMatch(html, /Kesalahan umum|Pelajari grammar ini|should \(saran\)|could \(opsi\)/);
      for (const item of playbook.quiz) {
        // Put each real item first to exercise both instruction paths without browser state.
        const quizHtml = renderToStaticMarkup(createElement(LocaleProvider, {
          initialLocale: locale,
          children: createElement(PlaybookQuiz, { playbook: { ...playbook, quiz: [item] } }),
        }));
        assert.ok(quizHtml.replace(/<[^>]*>/g, "").includes(escaped(item.prompt)), item.id);
        assert.ok(quizHtml.includes(escaped(item.situationCue[locale])), item.id);
        const badge = item.kind === "response"
          ? (locale === "en" ? "Natural response" : "Respons natural")
          : (locale === "en" ? "Language pattern" : "Pola kalimat");
        assert.ok(quizHtml.includes(badge), item.id);
        assert.ok(quizHtml.includes(locale === "en"
          ? (item.kind === "response" ? "Which response best fits" : "Choose the grammar pattern or form")
          : (item.kind === "response" ? "Respons mana yang paling sesuai" : "Pilih pola grammar atau bentuk")), item.id);
        if (locale === "en") {
          assert.ok(!quizHtml.includes(escaped(item.promptTranslation)), item.id);
          assert.ok(!quizHtml.includes(escaped(item.situationCue.id)), item.id);
        } else {
          assert.ok(quizHtml.includes(escaped(item.promptTranslation)), item.id);
        }
      }
    }
  }
});

test("all playbooks have canonical EN-ID detail routes and unique localized metadata", () => {
  assert.equal(Object.keys(PLAYBOOK_SLUGS).length, PLAYBOOKS.length);
  for (const locale of ["en", "id"] as const) {
    const titles = new Set<string>();
    for (const playbook of PLAYBOOKS) {
      assert.ok(isPlaybookId(playbook.id));
      assert.equal(PLAYBOOK_SLUGS[playbook.id], playbook.id);
      for (const base of ["/", "/grammar/"]) {
        const href = buildAppHref(locale, "playbooks", base, playbook.id);
        assert.equal(href, `${base}${locale === "id" ? "id/" : ""}playbooks/${playbook.id}`);
        assert.deepEqual(parseAppRoute(href, base), { locale, mode: "playbooks", detail: playbook.id, needsNormalize: false });
      }
      const metadata = getRouteMeta(locale, "playbooks", playbook.id);
      assert.ok(metadata.title.includes(playbook.title[locale]));
      assert.ok(metadata.title.includes("Grammar Drill"));
      assert.ok(metadata.description.startsWith(playbook.subtitle[locale].replace(/\.?$/, ".")));
      titles.add(metadata.title);
      assert.notEqual(metadata.title, getRouteMeta(locale === "en" ? "id" : "en", "playbooks", playbook.id).title);
    }
    assert.equal(titles.size, PLAYBOOKS.length);
    const prefix = locale === "id" ? "/id" : "";
    for (const invalid of ["unknown-playbook", "constructor", "__proto__", "toString"]) {
      assert.equal(isPlaybookId(invalid), false);
      assert.deepEqual(parseAppRoute(`${prefix}/playbooks/${invalid}`), { locale, mode: "playbooks", needsNormalize: true });
    }
    assert.deepEqual(parseAppRoute(`${prefix}/playbooks/shared-living/extra`), { locale, mode: "playbooks", detail: "shared-living", needsNormalize: true });
    assert.deepEqual(parseAppRoute(`${prefix}/playbooks/shared-living/`), { locale, mode: "playbooks", detail: "shared-living", needsNormalize: true });
    assert.equal(buildAppPath(locale, "playbooks", "pastSimple"), `${prefix}/playbooks`);
  }
  assert.deepEqual(parseAppRoute("/en/playbooks/SHARED-LIVING"), { locale: "en", mode: "playbooks", detail: "shared-living", needsNormalize: true });
  assert.equal(isPlaybookId(undefined), false);
});

test("playbook navigation preserves the detail across locale changes, reloads, and history", () => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const paths = ["/grammar/playbooks/shared-living"];
  let index = 0;
  const location = { pathname: paths[0], search: "?source=test", hash: "#practice" };
  const visit = (url: string) => { location.pathname = new URL(url, "https://example.test").pathname; };
  Object.defineProperty(globalThis, "window", { configurable: true, value: {
    location,
    history: {
      pushState(_state: unknown, _title: string, url: string) {
        paths.splice(index + 1);
        paths.push(url);
        index++;
        visit(url);
      },
      replaceState(_state: unknown, _title: string, url: string) { paths[index] = url; visit(url); },
      back() { if (index > 0) visit(paths[--index]); },
      forward() { if (index + 1 < paths.length) visit(paths[++index]); },
    },
  } });
  try {
    const base = "/grammar/";
    const original = readCurrentRoute(base);
    assert.equal(original.detail, "shared-living");
    navigateAppRoute("en", "playbooks", { detail: "reported-messages", base });
    const changed = readCurrentRoute(base);
    assert.equal(changed.detail, "reported-messages");
    navigateAppRoute("id", changed.mode, { detail: changed.detail, base });
    assert.deepEqual(readCurrentRoute(base), { locale: "id", mode: "playbooks", detail: "reported-messages", needsNormalize: false });
    assert.equal(paths[index], "/grammar/id/playbooks/reported-messages?source=test#practice");
    // Reloading the current pathname resolves the same detail.
    assert.deepEqual(parseAppRoute(location.pathname, base), readCurrentRoute(base));
    window.history.back();
    assert.deepEqual(readCurrentRoute(base), changed);
    window.history.back();
    assert.deepEqual(readCurrentRoute(base), original);
    window.history.forward();
    assert.deepEqual(readCurrentRoute(base), changed);
    navigateAppRoute("en", "playbooks", { detail: "reported-messages", base });
    assert.equal(paths.length, 3, "Navigating to the same path must not push a duplicate entry");
    navigateAppRoute("en", "playbooks", { replace: true, base });
    assert.deepEqual(readCurrentRoute(base), { locale: "en", mode: "playbooks", needsNormalize: false });
  } finally {
    if (previousWindow) Object.defineProperty(globalThis, "window", previousWindow);
    else Reflect.deleteProperty(globalThis, "window");
  }
});

test("sentence-builder pages declare their topic fill-in page as the SEO canonical", () => {
  assert.deepEqual(getCanonicalRoute("sentences", "conditionals"), { mode: "basics", detail: "conditionals" });
  assert.deepEqual(getCanonicalRoute("sentences", "frequencyAdverbs"), { mode: "basics", detail: "adjectives" });
  for (const focus of SENTENCE_FOCUSES) {
    // Arrange-only topics have no fill-in page, so their Build Sentence page is canonical.
    const expected = arrangeOnlyFocus(SENTENCE_TOPIC_BINDINGS[focus].topicId) ? "sentences" : "basics";
    assert.equal(getCanonicalRoute("sentences", focus).mode, expected, focus);
  }
  assert.deepEqual(getCanonicalRoute("basics", "transitions"), { mode: "sentences", detail: "transitions" });
  assert.deepEqual(getCanonicalRoute("sentences", "transitions"), { mode: "sentences", detail: "transitions" });
  // Pages without a duplicate stay self-canonical.
  assert.deepEqual(getCanonicalRoute("sentences"), { mode: "sentences" });
  assert.deepEqual(getCanonicalRoute("sentences", "mixed"), { mode: "sentences", detail: "mixed" });
  assert.deepEqual(getCanonicalRoute("basics", "articles"), { mode: "basics", detail: "articles" });
  assert.deepEqual(getCanonicalRoute("explorer", "presentPerfect"), { mode: "explorer", detail: "presentPerfect" });
});

test("legacy deep links resolve to existing route shapes and unknown nested slugs stay missing", () => {
  const aliases = legacyAliases(["/", "/tenses/present-perfect", "/playbooks/shared-living"], "/");
  assert.equal(aliases.get("/id/explorer/presentPerfect"), "/id/tenses/present-perfect");
  assert.equal(aliases.get("/topics/passiveVoice"), "/sentences/passive-voice/fill-in");
  assert.equal(aliases.get("/en/playbooks/shared-living"), "/playbooks/shared-living");
  for (const path of ["/id/tenses/unknown", "/about/extra", "/sentences/modals/build/unknown", "/id/unknown"]) {
    assert.equal(aliases.has(path), false, path);
  }
});
