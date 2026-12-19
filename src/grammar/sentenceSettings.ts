import { DEFAULT_MULTI_FILTER, quizCombinations, type MultiQuizFilter } from "./generator";
import { PASSIVE_VOICE_FORMS, PASSIVE_VOICE_TENSES } from "./passiveVoiceSentences";
import { AGREEMENT_FORMS, AGREEMENT_MODES, AGREEMENT_TENSES } from "./agreementSentences";
import { PARTICIPLE_TENSES } from "./participleSentences";
import { ELLIPSIS_TENSES } from "./ellipsisSentences";
import { TRANSITION_TENSES } from "./transitionSentences";
import { DEPENDENT_PREPOSITION_FORMS, DEPENDENT_PREPOSITION_TENSES } from "./dependentPrepositionSentences";
import { COLLOCATION_FORMS, COLLOCATION_TENSES } from "./collocationSentences";
import { INVERSION_TENSES } from "./inversionSentences";
import { NOUN_CLAUSE_FORMS, NOUN_CLAUSE_TENSES } from "./nounClauseSentences";
import { PHRASAL_VERB_FORMS, PHRASAL_VERB_TENSES } from "./phrasalVerbSentences";
import { DETERMINER_FORMS, DETERMINER_MODES, DETERMINER_TENSES } from "./determinerSentences";
import { FOCUSED_FORMS, QUANTIFIER_TENSES } from "./focusedSentences";
import { FREQUENCY_FORMS, FREQUENCY_MODES, FREQUENCY_TENSES } from "./frequencySentences";
import { structureItems, type StructureFocus } from "./structureSentences";
import { gerundCombinations, type GerundSelection } from "./gerundSentences";
import { COMPARISON_TENSES } from "./comparisonSentences";
import { TIME_PREPOSITION_TENSES } from "./timePrepositionSentences";
import type { Mode, SentenceForm, Tense } from "./types";
import type { Locale } from "../i18n";
import { GENERAL_TOPIC_CONNECTIONS, GRAMMAR_TOPIC_CATEGORIES, topicForSentenceFocus, type GeneralGrammarTopic } from "./topicCatalog";

export const SENTENCE_PRESETS: { id: string; label: string; description: string; filter: MultiQuizFilter }[] = [
  { id: "basic", label: "Dasar", description: "Present Simple · verbal dan nominal · positif",
    filter: { tenses: ["presentSimple"], modes: ["verbal", "nominal"], forms: ["positive"], includeRare: false } },
  { id: "everyday", label: "Sehari-hari", description: "Empat tense: kebiasaan, kejadian lampau, kegiatan sekarang, dan masa depan.",
    filter: { tenses: ["presentSimple", "pastSimple", "presentContinuous", "futureSimple"], modes: ["verbal", "nominal"],
      forms: ["positive", "negative", "yesNoQuestion"], includeRare: false } },
  { id: "extended", label: "Lebih lengkap", description: "Paket Sehari-hari, ditambah Present Perfect dan Past Continuous.",
    filter: { tenses: ["presentSimple", "pastSimple", "presentContinuous", "futureSimple", "presentPerfect", "pastContinuous"],
      modes: ["verbal", "nominal"], forms: ["positive", "negative", "yesNoQuestion"], includeRare: false } },
  { id: "all", label: "Semua tense", description: "Seluruh kombinasi Latihan umum yang didukung, termasuk passive dan WH.",
    filter: DEFAULT_MULTI_FILTER },
];
export const STARTER_SENTENCE_FILTER = SENTENCE_PRESETS[0].filter;
export function copySentenceFilter(filter: MultiQuizFilter): MultiQuizFilter {
  return { ...filter, tenses: [...filter.tenses], modes: [...filter.modes], forms: [...filter.forms] };
}
export const SENTENCE_PRESETS_EN: { id: string; label: string; description: string; filter: MultiQuizFilter }[] = [
  { id: "basic", label: "Starter", description: "Present Simple · verbal and nominal · positive",
    filter: SENTENCE_PRESETS[0].filter },
  { id: "everyday", label: "Everyday", description: "Four core tenses: habits, past events, ongoing actions, and future.",
    filter: SENTENCE_PRESETS[1].filter },
  { id: "extended", label: "Extended", description: "Everyday pack plus Present Perfect and Past Continuous.",
    filter: SENTENCE_PRESETS[2].filter },
  { id: "all", label: "All tenses", description: "All supported General Practice combinations, including passive and WH.",
    filter: SENTENCE_PRESETS[3].filter },
];

export function getSentencePresets(locale: Locale = "id") {
  return locale === "en" ? SENTENCE_PRESETS_EN : SENTENCE_PRESETS;
}

export function matchingSentencePreset(filter: MultiQuizFilter, locale: Locale = "id") {
  const same = <T,>(a: T[], b: T[]) => a.length === b.length && a.every(item => b.includes(item));
  const list = getSentencePresets(locale);
  return !filter.focus ? list.find(p => same(p.filter.tenses, filter.tenses)
    && same(p.filter.modes, filter.modes) && same(p.filter.forms, filter.forms) && p.filter.includeRare === filter.includeRare) : undefined;
}
type Focus = MultiQuizFilter["focus"];
const LEGACY_FOCUS_GROUPS: { label: string; items: { value: Focus; label: string; sublabel: string }[] }[] = [
  { label: "Kalimat dasar", items: [
    { value: undefined, label: "Latihan Tense", sublabel: "Semua tense · verbal, nominal & pasif" },
    { value: "sentenceStructure", label: "Struktur & Urutan Kalimat", sublabel: "Susunan S–V–O & posisi keterangan" },
    { value: "thereIt", label: "There & It", sublabel: "Keberadaan (ada), cuaca & penilaian" },
    { value: "questions", label: "Question Formation", sublabel: "Pertanyaan WH dan fungsi who" },
  ] },
  { label: "Pola kata", items: [
    { value: "frequencyAdverbs", label: "Adjectives & Adverbs", sublabel: "Frekuensi, manner (-ly) & urutan adjective" },
    { value: "agreement", label: "Subject–Verb Agreement", sublabel: "Inti subjek, everyone/each, number of & either/neither" },
    { value: "modals", label: "Modals", sublabel: "Can, must, should, have to & able to" },
    { value: "passiveVoice", label: "Passive Voice", sublabel: "Be + V3, modal passive, get-passive & reporting" },
    { value: "timePrepositions", label: "Preposisi", sublabel: "Waktu, tempat, gerak, dan frasa" },
    { value: "dependentPrepositions", label: "Dependent Prepositions", sublabel: "interested in, depend on, reason for & + V-ing" },
    { value: "comparisons", label: "Comparatives & Superlatives", sublabel: "Perbandingan dua hal & kelompok" },
    { value: "gerundInfinitive", label: "Gerund & To-infinitive", sublabel: "32 pola V-ing vs to + V1" },
    { value: "articles", label: "Articles", sublabel: "a, an & the dalam konteks" },
    { value: "plurals", label: "Singular & Plural", sublabel: "Bentuk noun berdasarkan jumlah" },
    { value: "pronouns", label: "Pronouns & Possessives", sublabel: "Subjek, objek, dan kepemilikan" },
    { value: "determiners", label: "Demonstratives & Other Determiners", sublabel: "this, that, these & those dalam konteks" },
    { value: "quantifiers", label: "Quantifiers", sublabel: "Much, many, some/any, a few/a little" },
    { value: "habits", label: "Used to & Be Used to", sublabel: "Kebiasaan dulu vs terbiasa sekarang" },
    { value: "causatives", label: "Causative Verbs", sublabel: "Menyuruh / meminta (have, get, make)" },
    { value: "participles", label: "Participles & Reduced Clauses", sublabel: "Reduced relative V-ing/V3 & Having + V3" },
    { value: "ellipsis", label: "Ellipsis & Substitution", sublabel: "So/Neither, so/not, one/ones & auxiliary" },
    { value: "collocations", label: "Collocations & Natural Chunks", sublabel: "make/do, take/have, ungkapan umum & raise/rise" },
    { value: "phrasalVerbs", label: "Phrasal Verbs & Everyday Expressions", sublabel: "Separable, posisi pronoun & inseparable" },
    { value: "inversion", label: "Inversion & Emphasis", sublabel: "Never/Rarely, Not only … but also & It-cleft" },
  ] },
  { label: "Hubungan antarklausa", items: [
    { value: "relativeClause", label: "Relative clause", sublabel: "Sisipan penjelas who, which & that" },
    { value: "nounClauses", label: "Noun Clauses", sublabel: "that, whether/if & wh-clause urutan pernyataan" },
    { value: "reasonClause", label: "Penghubung antarklausa", sublabel: "Because, although, when, before, after" },
    { value: "transitions", label: "Linking Words & Transitions", sublabel: "However, therefore, in addition & otherwise" },
    { value: "conditionals", label: "If / Conditionals", sublabel: "Kalimat pengandaian tipe 0–3" },
    { value: "reportedSpeech", label: "Reported & Indirect Speech", sublabel: "Kalimat tidak langsung (said / asked)" },
    { value: "wishes", label: "Wishes & Unreal Past", sublabel: "Harapan & pengandaian (wish, would rather)" },
  ] },
];

const LEGACY_FOCUS_GROUPS_EN: { label: string; items: { value: Focus; label: string; sublabel: string }[] }[] = [
  { label: "Core sentences", items: [
    { value: undefined, label: "Tense practice", sublabel: "All tenses · verbal, nominal & passive" },
    { value: "sentenceStructure", label: "Sentence Structure & Word Order", sublabel: "S–V–O order & adverb placement" },
    { value: "thereIt", label: "There & It", sublabel: "Existence, weather, time & evaluation" },
    { value: "questions", label: "Question Formation", sublabel: "WH questions and roles of who" },
  ] },
  { label: "Word patterns", items: [
    { value: "frequencyAdverbs", label: "Adjectives & Adverbs", sublabel: "Frequency, manner (-ly) & adjective order" },
    { value: "agreement", label: "Subject–Verb Agreement", sublabel: "Head nouns, everyone/each, number of & either/neither" },
    { value: "modals", label: "Modals", sublabel: "Can, must, should, have to & able to" },
    { value: "passiveVoice", label: "Passive Voice", sublabel: "Be + V3, modal passive, get-passive & reporting" },
    { value: "timePrepositions", label: "Prepositions", sublabel: "Time, place, movement, and phrases" },
    { value: "dependentPrepositions", label: "Dependent Prepositions", sublabel: "interested in, depend on, reason for & + V-ing" },
    { value: "comparisons", label: "Comparatives & Superlatives", sublabel: "Comparing two things & groups" },
    { value: "gerundInfinitive", label: "Gerund & To-infinitive", sublabel: "32 V-ing vs to + V1 patterns" },
    { value: "articles", label: "Articles", sublabel: "a, an & the in context" },
    { value: "plurals", label: "Singular & Plural", sublabel: "Noun forms by quantity" },
    { value: "pronouns", label: "Pronouns & Possessives", sublabel: "Subject, object, and possession" },
    { value: "determiners", label: "Demonstratives & Other Determiners", sublabel: "this, that, these & those in context" },
    { value: "quantifiers", label: "Quantifiers", sublabel: "Much, many, some/any, a few/a little" },
    { value: "habits", label: "Used to & Be Used to", sublabel: "Past habits vs being accustomed now" },
    { value: "causatives", label: "Causative Verbs", sublabel: "Have, get, and make patterns" },
    { value: "participles", label: "Participles & Reduced Clauses", sublabel: "Reduced relative V-ing/V3 & Having + V3" },
    { value: "ellipsis", label: "Ellipsis & Substitution", sublabel: "So/Neither, so/not, one/ones & auxiliary" },
    { value: "collocations", label: "Collocations & Natural Chunks", sublabel: "make/do, take/have, common chunks & raise/rise" },
    { value: "phrasalVerbs", label: "Phrasal Verbs & Everyday Expressions", sublabel: "Separable, pronoun placement & inseparable" },
    { value: "inversion", label: "Inversion & Emphasis", sublabel: "Never/Rarely, Not only … but also & It-cleft" },
  ] },
  { label: "Clause connections", items: [
    { value: "relativeClause", label: "Relative Clauses", sublabel: "Who, which & that clauses" },
    { value: "nounClauses", label: "Noun Clauses", sublabel: "that, whether/if & statement-order wh-clauses" },
    { value: "reasonClause", label: "Clause Connectors", sublabel: "Because, although, when, before, after" },
    { value: "transitions", label: "Linking Words & Transitions", sublabel: "However, therefore, in addition & otherwise" },
    { value: "conditionals", label: "If / Conditionals", sublabel: "Type 0–3 conditional sentences" },
    { value: "reportedSpeech", label: "Reported & Indirect Speech", sublabel: "Indirect statements & questions (said / asked)" },
    { value: "wishes", label: "Wishes & Unreal Past", sublabel: "Wish & would rather patterns" },
  ] },
];

function catalogFocusGroups(locale: Locale) {
  const items = (locale === "en" ? LEGACY_FOCUS_GROUPS_EN : LEGACY_FOCUS_GROUPS).flatMap(group => group.items);
  return [
    { label: locale === "en" ? "Practice" : "Latihan", items: items.filter(item => item.value === undefined) },
    ...GRAMMAR_TOPIC_CATEGORIES.map(category => ({ label: category.label[locale],
      items: items.filter(item => item.value !== undefined && item.value !== "mixed" && item.value !== "combined" &&
        (category.topics as readonly string[]).includes(topicForSentenceFocus(item.value))) })).filter(group => group.items.length),
  ];
}

export const SENTENCE_FOCUS_GROUPS = catalogFocusGroups("id");
export const SENTENCE_FOCUS_GROUPS_EN = catalogFocusGroups("en");

export function getSentenceFocusGroups(locale: Locale = "id") {
  return locale === "en" ? SENTENCE_FOCUS_GROUPS_EN : SENTENCE_FOCUS_GROUPS;
}

/** Related topic drills use the existing general provider, with a valid filter. */
export function selectGeneralTopic(current: MultiQuizFilter, topic: GeneralGrammarTopic): MultiQuizFilter {
  const connection = GENERAL_TOPIC_CONNECTIONS[topic];
  const filter: MultiQuizFilter = {
    tenses: [...current.tenses], modes: [...connection.modes], forms: [...connection.forms], includeRare: current.includeRare,
  };
  return quizCombinations(filter).length ? filter : { ...filter, tenses: [...STARTER_SENTENCE_FILTER.tenses] };
}

export function selectSentenceFocus(current: MultiQuizFilter, general: MultiQuizFilter, focus: Focus): MultiQuizFilter {
  if (focus === "combined" || focus === "mixed") return { tenses: ["presentSimple"], modes: ["verbal"], forms: ["positive"], includeRare: false, focus, focusPattern: undefined };
  if (!focus || focus === "relativeClause") return { ...copySentenceFilter(general), focus, focusPattern: undefined };
  const retain = <T,>(selected: T[], available: readonly T[]) => {
    const kept = selected.filter(item => available.includes(item));
    return kept.length ? kept : [...available];
  };
  if (focus === "sentenceStructure" || focus === "thereIt" || focus === "reasonClause" || focus === "habits" || focus === "causatives" || focus === "reportedSpeech" || focus === "wishes") {
    const focusPattern = focus === "reasonClause" ? "because" : undefined;
    const items = structureItems(focus as StructureFocus, focusPattern);
    const next: MultiQuizFilter = { ...current, focus, focusPattern,
      tenses: retain(current.tenses, [...new Set(items.map(i => i.tense))]),
      modes: retain(current.modes, [...new Set(items.map(i => i.mode))]),
      forms: retain(current.forms, [...new Set(items.map(i => i.form))]) };
    if (!items.some(i => next.tenses.includes(i.tense) && next.modes.includes(i.mode) && next.forms.includes(i.form))) {
      next.tenses = [items[0].tense]; next.modes = [items[0].mode]; next.forms = [items[0].form];
    }
    return next;
  }
  if (focus === "agreement") return { ...current, focus, focusPattern: undefined,
    tenses: retain(current.tenses, AGREEMENT_TENSES),
    modes: retain(current.modes, AGREEMENT_MODES),
    forms: retain(current.forms, AGREEMENT_FORMS) };
  if (focus === "participles") return { ...current, focus, focusPattern: undefined,
    tenses: retain(current.tenses, PARTICIPLE_TENSES),
    modes: ["verbal"],
    forms: ["positive"] };
  if (focus === "ellipsis") return { ...current, focus, focusPattern: undefined,
    tenses: retain(current.tenses, ELLIPSIS_TENSES),
    modes: ["verbal"],
    forms: ["positive"] };
  if (focus === "dependentPrepositions") return { ...current, focus, focusPattern: undefined,
    tenses: retain(current.tenses, DEPENDENT_PREPOSITION_TENSES),
    modes: ["verbal"],
    forms: retain(current.forms, DEPENDENT_PREPOSITION_FORMS) };
  if (focus === "transitions") return { ...current, focus, focusPattern: undefined,
    tenses: retain(current.tenses, TRANSITION_TENSES),
    modes: ["verbal"],
    forms: ["positive"] };
  if (focus === "collocations") return { ...current, focus, focusPattern: undefined,
    tenses: retain(current.tenses, COLLOCATION_TENSES),
    modes: ["verbal"],
    forms: retain(current.forms, COLLOCATION_FORMS) };
  if (focus === "passiveVoice") return { ...current, focus, focusPattern: undefined,
    tenses: retain(current.tenses, PASSIVE_VOICE_TENSES),
    modes: ["passive"],
    forms: retain(current.forms, PASSIVE_VOICE_FORMS) };
  if (focus === "inversion") return { ...current, focus, focusPattern: undefined,
    tenses: retain(current.tenses, INVERSION_TENSES),
    modes: ["verbal"],
    forms: ["positive"] };
  if (focus === "nounClauses") return { ...current, focus, focusPattern: undefined,
    tenses: retain(current.tenses, NOUN_CLAUSE_TENSES),
    modes: ["verbal"],
    forms: retain(current.forms, NOUN_CLAUSE_FORMS) };
  if (focus === "phrasalVerbs") return { ...current, focus, focusPattern: undefined,
    tenses: retain(current.tenses, PHRASAL_VERB_TENSES),
    modes: ["verbal"],
    forms: retain(current.forms, PHRASAL_VERB_FORMS) };
  if (focus === "determiners") return { ...current, focus, focusPattern: undefined,
    tenses: retain(current.tenses, DETERMINER_TENSES),
    modes: retain(current.modes, DETERMINER_MODES),
    forms: retain(current.forms, DETERMINER_FORMS) };
  if (focus === "questions") return { ...current, focus, focusPattern: undefined, tenses: ["presentSimple"], modes: ["verbal"], forms: ["whQuestion"] };
  if (focus === "articles" || focus === "plurals" || focus === "pronouns") return { ...current, focus, focusPattern: undefined, tenses: ["presentSimple"], modes: ["verbal"], forms: ["positive"] };
  if (focus === "modals") return { ...current, focus, focusPattern: undefined, modalFunction: "ability", modalTime: "present",
    modalPattern: undefined, modes: ["verbal"], forms: retain(current.forms, FOCUSED_FORMS) };
  if (focus === "gerundInfinitive") return selectGerundSettings(current, {});
  const tenses: Tense[] = focus === "frequencyAdverbs" ? FREQUENCY_TENSES
    : focus === "comparisons" ? COMPARISON_TENSES
    : focus === "timePrepositions" ? TIME_PREPOSITION_TENSES : focus === "quantifiers" ? QUANTIFIER_TENSES : current.tenses;
  const modes: Mode[] = focus === "frequencyAdverbs" ? retain(current.modes, FREQUENCY_MODES)
    : focus === "comparisons" ? ["nominal"] : focus === "quantifiers" ? retain(current.modes, ["verbal", "nominal", "passive"] as Mode[]) : ["verbal"];
  const forms: SentenceForm[] = focus === "frequencyAdverbs" ? FREQUENCY_FORMS : FOCUSED_FORMS;
  return { ...current, focus, focusPattern: undefined, tenses: retain(current.tenses, tenses), modes, forms: retain(current.forms, forms) };
}

/** Keep compatible choices when changing family/pattern, and recover a valid
 * combination when independent retained axes no longer intersect. */
export function selectGerundSettings(current: MultiQuizFilter, selection: GerundSelection): MultiQuizFilter {
  const pool = gerundCombinations(selection);
  if (!pool.length) throw new RangeError("Unsupported gerund selection");
  const retain = <T,>(values: T[], available: T[]) => {
    const kept = values.filter(v => available.includes(v));
    return kept.length ? kept : [...new Set(available)];
  };
  const next: MultiQuizFilter = { ...current, focus: "gerundInfinitive", focusPattern: selection.focusPattern as MultiQuizFilter["focusPattern"],
    gerundFamily: selection.gerundFamily, tenses: retain(current.tenses, pool.map(c => c.tense)),
    modes: retain(current.modes, pool.map(c => c.mode)), forms: retain(current.forms, pool.map(c => c.form)) };
  if (!pool.some(c => next.tenses.includes(c.tense) && next.modes.includes(c.mode) && next.forms.includes(c.form))) {
    next.tenses = [pool[0].tense]; next.modes = [pool[0].mode]; next.forms = [pool[0].form];
  }
  return next;
}
