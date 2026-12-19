import type { LocalizedText } from "../i18n";
import type { BasicsTopic } from "./basics/engine";
import type { MultiQuizFilter } from "./generator";
import { BASICS_LABELS } from "./labels";

/** Shared topic identities; each exercise provider keeps its own question contract. */
export type GrammarTopicId = BasicsTopic;
export type LegacySentenceFocus = Exclude<NonNullable<MultiQuizFilter["focus"]>, "mixed" | "combined">;

interface TopicCategory {
  id: string;
  label: LocalizedText;
  topics: readonly GrammarTopicId[];
}

export const GRAMMAR_TOPIC_CATEGORIES = [
  { id: "sentenceStructure", label: { id: "Fondasi kalimat & pertanyaan", en: "Sentence foundations & questions" },
    topics: ["sentenceStructure", "thereIt", "questions", "agreement"] },
  { id: "nouns", label: { id: "Kata benda & penentu", en: "Nouns & determiners" },
    topics: ["articles", "plurals", "pronouns", "determiners", "quantifiers"] },
  { id: "verbs", label: { id: "Kata kerja & pola verb", en: "Verbs & verb patterns" },
    topics: ["modals", "gerunds", "passiveVoice", "causatives", "habits"] },
  { id: "modifiers", label: { id: "Kata sifat, keterangan & preposisi", en: "Adjectives, adverbs & prepositions" },
    topics: ["adjectives", "comparatives", "prepositions", "dependentPrepositions"] },
  { id: "clauses", label: { id: "Klausa & kalimat kompleks", en: "Clauses & complex sentences" },
    topics: ["conjunctions", "transitions", "relatives", "participles", "nounClauses", "reportedSpeech"] },
  { id: "conditionals", label: { id: "Pengandaian & harapan", en: "Conditionals & wishes" },
    topics: ["conditionals", "wishes"] },
  { id: "advanced", label: { id: "Struktur lanjutan & penekanan", en: "Advanced structures & emphasis" },
    topics: ["inversion", "ellipsis"] },
  { id: "lexical", label: { id: "Pola kosakata & ungkapan", en: "Vocabulary patterns & expressions" },
    topics: ["collocations", "phrasalVerbs"] },
] as const satisfies readonly TopicCategory[];

export type GrammarCategoryId = typeof GRAMMAR_TOPIC_CATEGORIES[number]["id"];
export type SentenceSourceKind = "generator" | "bank" | "mixed";
export type TenseControl = "selectable" | "modalContext" | "conditionalType";

interface SentenceTopicBinding {
  topicId: GrammarTopicId;
  /** A focus owning the topic still need not cover its complete guide. */
  scope: "topic" | "subtopic";
  source: SentenceSourceKind;
  tenseControl: TenseControl;
  providers: readonly string[];
}

/** Keep canonical Topics IDs: Articles/API records and Playbooks already store them. */
export const SENTENCE_TOPIC_BINDINGS: Readonly<Record<LegacySentenceFocus, SentenceTopicBinding>> = {
  agreement: { topicId: "agreement", scope: "topic", source: "generator", tenseControl: "selectable", providers: ["agreementSentences.ts"] },
  participles: { topicId: "participles", scope: "topic", source: "bank", tenseControl: "selectable", providers: ["participleSentences.ts"] },
  ellipsis: { topicId: "ellipsis", scope: "topic", source: "bank", tenseControl: "selectable", providers: ["ellipsisSentences.ts"] },
  dependentPrepositions: { topicId: "dependentPrepositions", scope: "topic", source: "bank", tenseControl: "selectable", providers: ["dependentPrepositionSentences.ts"] },
  transitions: { topicId: "transitions", scope: "topic", source: "bank", tenseControl: "selectable", providers: ["transitionSentences.ts"] },
  collocations: { topicId: "collocations", scope: "topic", source: "generator", tenseControl: "selectable", providers: ["collocationSentences.ts"] },
  passiveVoice: { topicId: "passiveVoice", scope: "topic", source: "generator", tenseControl: "selectable", providers: ["passiveVoiceSentences.ts"] },
  inversion: { topicId: "inversion", scope: "subtopic", source: "generator", tenseControl: "selectable", providers: ["inversionSentences.ts"] },
  nounClauses: { topicId: "nounClauses", scope: "subtopic", source: "generator", tenseControl: "selectable", providers: ["nounClauseSentences.ts"] },
  phrasalVerbs: { topicId: "phrasalVerbs", scope: "subtopic", source: "generator", tenseControl: "selectable", providers: ["phrasalVerbSentences.ts"] },
  determiners: { topicId: "determiners", scope: "subtopic", source: "generator", tenseControl: "selectable", providers: ["determinerSentences.ts"] },
  questions: { topicId: "questions", scope: "subtopic", source: "generator", tenseControl: "selectable", providers: ["questionSentences.ts"] },
  pronouns: { topicId: "pronouns", scope: "subtopic", source: "generator", tenseControl: "selectable", providers: ["pronounSentences.ts"] },
  plurals: { topicId: "plurals", scope: "subtopic", source: "generator", tenseControl: "selectable", providers: ["pluralSentences.ts"] },
  articles: { topicId: "articles", scope: "subtopic", source: "generator", tenseControl: "selectable", providers: ["articleSentences.ts"] },
  sentenceStructure: { topicId: "sentenceStructure", scope: "topic", source: "bank", tenseControl: "selectable", providers: ["structureSentences.ts"] },
  thereIt: { topicId: "thereIt", scope: "topic", source: "bank", tenseControl: "selectable", providers: ["structureSentences.ts"] },
  frequencyAdverbs: { topicId: "adjectives", scope: "subtopic", source: "generator", tenseControl: "selectable", providers: ["frequencySentences.ts"] },
  modals: { topicId: "modals", scope: "topic", source: "generator", tenseControl: "modalContext", providers: ["modalSentences.ts"] },
  timePrepositions: { topicId: "prepositions", scope: "subtopic", source: "generator", tenseControl: "selectable", providers: ["timePrepositionSentences.ts"] },
  comparisons: { topicId: "comparatives", scope: "topic", source: "generator", tenseControl: "selectable", providers: ["comparisonSentences.ts"] },
  gerundInfinitive: { topicId: "gerunds", scope: "topic", source: "generator", tenseControl: "selectable", providers: ["gerundSentences.ts", "gerundSentenceData.ts"] },
  quantifiers: { topicId: "quantifiers", scope: "topic", source: "generator", tenseControl: "selectable", providers: ["focusedSentences.ts"] },
  habits: { topicId: "habits", scope: "topic", source: "bank", tenseControl: "selectable", providers: ["structureSentences.ts"] },
  causatives: { topicId: "causatives", scope: "topic", source: "bank", tenseControl: "selectable", providers: ["structureSentences.ts"] },
  relativeClause: { topicId: "relatives", scope: "topic", source: "mixed", tenseControl: "selectable", providers: ["relativeSentences.ts", "structureSentences.ts"] },
  reasonClause: { topicId: "conjunctions", scope: "topic", source: "mixed", tenseControl: "selectable", providers: ["reasonSentences.ts", "structureSentences.ts"] },
  conditionals: { topicId: "conditionals", scope: "topic", source: "generator", tenseControl: "conditionalType", providers: ["focusedSentences.ts"] },
  reportedSpeech: { topicId: "reportedSpeech", scope: "topic", source: "bank", tenseControl: "selectable", providers: ["structureSentences.ts"] },
  wishes: { topicId: "wishes", scope: "topic", source: "bank", tenseControl: "selectable", providers: ["structureSentences.ts"] },
};

/** Developer-facing scope notes, not new learner-facing explanations. */
export const TOPIC_COVERAGE_NOTES: Readonly<Record<GrammarTopicId, string>> = {
  sentenceStructure: "Bank kalimat lengkap per pola; pilihan tense/jenis/bentuk mengikuti item yang tersedia.",
  thereIt: "Bank keberadaan, cuaca, jam, dan evaluasi; bukan seluruh kombinasi there/it lintas tense.",
  articles: "Susun a/an/the untuk noun tunggal dengan konteks; Present Simple verbal positif. Tanpa artikel dan penggunaan lain tetap pada isian.",
  prepositions: "Susun preposisi waktu (at/on/in/tanpa preposisi) dan preposisi tempat (at/on/in); durasi, arah, dan pasangan tetap masih ditangani bank isian.",
  questions: "Susun WH langsung, question tags verbal, serta indirect where dan whether/if pada tiga Simple tense.",
  plurals: "Susun noun singular/plural sebagai objek berdasarkan jumlah; Present/Past/Future Simple verbal positif, negatif, dan Yes/No. Agreement subjek tetap pada latihan lain.",
  pronouns: "Susun subject/object pronoun dan possessive determiner dengan rujukan orang; tiga Simple tense verbal positif/negatif/Yes-No. Reflexive tetap pada isian.",
  quantifiers: "Susun much/many/some-any/a few-a little; filter bergantung pola, jenis, dan bentuk. Frasa kuantitas pada cue bukan selalu target pemilihan kata.",
  comparatives: "Susun comparative/superlative dari data pembanding; cakupan isian lebih luas daripada dua pola susun.",
  adjectives: "Susun frequency adverbs (usually/often/always), manner adverbs (-ly), dan urutan adjective; pola adjective/adverb lain tetap pada isian.",
  gerunds: "Generator konstruksi khusus dengan keluarga, pola, template, konteks, dan alternatif; tense berlaku pada predikat utama.",
  relatives: "Generator sisipan who/which dan bank defining clause; tense pilihan pada generator sisipan berlaku pada klausa utama.",
  agreement: "Susun kalimat Present Simple dengan subjek jebakan (head noun + frasa, everyone/each of, a/the number of, either/neither) pada bentuk positif, negatif, dan Yes/No.",
  passiveVoice: "Susun pasif dasar (be + V3), modal passive, get-passive, dan reporting passive; transformasi aktif-pasif penuh juga tersedia pada Latihan Tense.",
  wishes: "Bank wish sekarang/lampau dan would rather/high time; bentuk lampau dapat menyatakan makna tidak nyata sekarang.",
  ellipsis: "Susun respons singkat So/Neither, substitusi klausa so/not, substitusi one/ones, serta elipsis setelah auxiliary/modal/to.",
  modals: "Fungsi dan waktu/konteks menentukan pola serta bentuk; presentSimple pada kombinasi internal bukan pilihan tense bebas.",
  conjunctions: "Bank penghubung yang dipilih dan generator because tanpa pola; batas bentuk klausa mengikuti jalur yang digunakan.",
  conditionals: "Generator zero/first/second/third dengan pasangan situasi terkurasi; tense internal pada penjadwalan bukan tense kedua klausa.",
  habits: "Bank susun used to/be used to/get used to; would untuk kebiasaan masih pada isian.",
  collocations: "Susun kalimat pasangan kata alami (make vs do, take & have, ungkapan umum, raise/rise, set/sit, lay/lie) dengan verb disembunyikan pada cue di tiga Simple tense.",
  phrasalVerbs: "Susun phrasal verb separable (objek noun atau pronoun di tengah) dan inseparable/three-word pada tiga Simple tense verbal P/N/Q. Ungkapan harian lain tetap pada isian.",
  causatives: "Bank have/get/make/let; cakupan tense/jenis/bentuk mengikuti item, bukan perkalian semua filter.",
  determiners: "Susun demonstrative this/that/these/those dengan konteks jarak dan jumlah; tiga Simple tense verbal/nominal positif, negatif, dan Yes/No. Determiner lain tetap pada isian.",
  reportedSpeech: "Bank pernyataan, pertanyaan, dan permintaan/larangan; belum ada transformasi dinamis untuk seluruh konteks pelaporan.",
  nounClauses: "Susun that-clause, whether/if, dan wh-clause dengan urutan pernyataan pada tiga Simple tense; mandative subjunctive tetap pada isian.",
  participles: "Susun reduced relative aktif (V-ing) dan pasif (V3), klausa participle di awal kalimat, serta perfect participle (Having + V3).",
  inversion: "Susun negative adverbial (Never/Rarely/Seldom), Not only … but also, dan It-cleft; conditional inversion dan pola lain tetap pada isian.",
  dependentPrepositions: "Hanya Susun kalimat (tanpa bank isian): verb/adjective/noun + preposisi, preposisi + V-ing, verb + objek + preposisi, dan pasangan yang sering tertukar pada Present/Past/Future Simple P/N/Q. Preposisi disembunyikan pada cue. Soal isian pasangan tetap lama tetap berada di topik prepositions.",
  transitions: "Hanya Susun kalimat (tanpa bank isian): pilih penghubung antarkalimat (however, therefore, in addition, otherwise, ; however,) dan susun kalimat kedua pada Present/Past/Future Simple. Pemeriksa mengabaikan tanda baca; aturan koma dan titik koma diajarkan lewat instruksi dan penjelasan.",
};

/**
 * Topics with Build Sentence practice only (no fill-in bank). Their fill-in
 * routes resolve to the topic's sentence focus, and fill-in shuffles skip them.
 */
export const ARRANGE_ONLY_TOPICS: readonly GrammarTopicId[] = ["transitions", "dependentPrepositions"];

export function hasFillInExercises(topicId: GrammarTopicId): boolean {
  return !ARRANGE_ONLY_TOPICS.includes(topicId);
}

/** The Build Sentence focus that stands in for an arrange-only topic's fill-in page. */
export function arrangeOnlyFocus(topicId: GrammarTopicId): LegacySentenceFocus | undefined {
  if (hasFillInExercises(topicId)) return undefined;
  return (Object.keys(SENTENCE_TOPIC_BINDINGS) as LegacySentenceFocus[]).find(focus => SENTENCE_TOPIC_BINDINGS[focus].topicId === topicId);
}

/** General practice is a separate entry, not an extra topic or a topic shuffle. */
export const GRAMMAR_PRACTICE_ENTRIES = {
  tensePractice: { label: { id: "Latihan Tense", en: "Tense practice" }, legacyMode: "sentences", practiceModes: ["arrange", "context", "translate"] },
  combined: { label: { id: "Gabungan Pola", en: "Combined patterns" }, practiceModes: ["arrange"] },
  mixedTopics: { label: { id: "Topik Grammar", en: "Grammar topics" }, legacyMode: "basics", legacyFilter: "all", practiceModes: ["arrange", "cloze"] },
} as const;

/** Existing general exercises relate to these topics, without a dedicated focus. */
export const GENERAL_TOPIC_CONNECTIONS = {
  questions: { kind: "assembly", modes: ["verbal", "nominal", "passive"], forms: ["yesNoQuestion", "whQuestion"] },
  passiveVoice: { kind: "transformation", modes: ["passive"], forms: ["positive", "negative", "yesNoQuestion", "whQuestion"] },
} as const;

export type GeneralGrammarTopic = keyof typeof GENERAL_TOPIC_CONNECTIONS;

export function getGrammarTopic(topicId: GrammarTopicId) {
  const category = GRAMMAR_TOPIC_CATEGORIES.find(group => (group.topics as readonly GrammarTopicId[]).includes(topicId))!;
  return {
    id: topicId,
    label: BASICS_LABELS[topicId],
    categoryId: category.id,
    legacyTopicId: topicId,
    sentenceFocuses: (Object.keys(SENTENCE_TOPIC_BINDINGS) as LegacySentenceFocus[])
      .filter(focus => SENTENCE_TOPIC_BINDINGS[focus].topicId === topicId),
    coverageNote: TOPIC_COVERAGE_NOTES[topicId],
  };
}

/** Maps saved focus IDs without changing persisted settings or URLs in stage 1. */
export function topicForSentenceFocus(focus: LegacySentenceFocus): GrammarTopicId {
  return SENTENCE_TOPIC_BINDINGS[focus].topicId;
}

export type MixedTopicLevel = "starter" | "intermediate" | "all";

export const MIXED_TOPIC_LEVELS: readonly {
  id: MixedTopicLevel;
  label: LocalizedText;
  description: LocalizedText;
}[] = [
  {
    id: "starter",
    label: { id: "Dasar", en: "Starter" },
    description: {
      id: "A2–B1 · 11 topik fondasi kalimat, pertanyaan & kata benda",
      en: "A2–B1 · 11 core sentence, question & noun topics",
    },
  },
  {
    id: "intermediate",
    label: { id: "Menengah", en: "Intermediate" },
    description: {
      id: "B1–B2 · 23 topik, tambah modals, pasif & klausa",
      en: "B1–B2 · 23 topics, adds modals, passive & clauses",
    },
  },
  {
    id: "all",
    label: { id: "Semua topik", en: "All topics" },
    description: {
      id: "A2–C1 · Semua 30 topik termasuk struktur lanjutan",
      en: "A2–C1 · All 30 topics including advanced structures",
    },
  },
];

const MIXED_STARTER_TOPICS: readonly GrammarTopicId[] = [
  "sentenceStructure", "thereIt", "questions", "articles", "plurals", "pronouns",
  "determiners", "quantifiers", "prepositions", "adjectives", "comparatives",
];

const MIXED_INTERMEDIATE_TOPICS: readonly GrammarTopicId[] = [
  ...MIXED_STARTER_TOPICS,
  "agreement", "modals", "gerunds", "passiveVoice",
  "habits", "dependentPrepositions", "conjunctions", "transitions", "relatives", "conditionals", "reportedSpeech", "phrasalVerbs",
];

export function topicsForMixedLevel(level: MixedTopicLevel = "all"): readonly GrammarTopicId[] {
  if (level === "starter") return MIXED_STARTER_TOPICS;
  if (level === "intermediate") return MIXED_INTERMEDIATE_TOPICS;
  return GRAMMAR_TOPIC_CATEGORIES.flatMap(group => [...group.topics]);
}

export function focusesForMixedLevel(level: MixedTopicLevel = "all"): LegacySentenceFocus[] {
  const allowed = new Set(topicsForMixedLevel(level));
  return (Object.keys(SENTENCE_TOPIC_BINDINGS) as LegacySentenceFocus[])
    .filter(focus => allowed.has(SENTENCE_TOPIC_BINDINGS[focus].topicId));
}

export function mixedTopicLevelInfo(level: MixedTopicLevel = "all") {
  return MIXED_TOPIC_LEVELS.find(item => item.id === level) ?? MIXED_TOPIC_LEVELS[2];
}
