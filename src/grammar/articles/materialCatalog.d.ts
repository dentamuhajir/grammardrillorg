export type ArticleTopicId = "sentenceStructure" | "thereIt" | "articles" | "prepositions" | "questions" | "plurals" | "pronouns" | "quantifiers" | "comparatives" | "adjectives" | "gerunds" | "relatives" | "agreement" | "passiveVoice" | "wishes" | "ellipsis" | "modals" | "conjunctions" | "conditionals" | "habits" | "collocations" | "phrasalVerbs" | "causatives" | "determiners" | "reportedSpeech" | "nounClauses" | "participles" | "inversion" | "transitions" | "dependentPrepositions";
export type ArticleTenseId = "presentSimple" | "presentContinuous" | "presentPerfect" | "presentPerfectContinuous" | "pastSimple" | "pastContinuous" | "pastPerfect" | "pastPerfectContinuous" | "futureSimple" | "futureContinuous" | "futurePerfect" | "futurePerfectContinuous";
export interface ArticleMaterialReferences { topicIds: ArticleTopicId[]; tenseIds: ArticleTenseId[]; }
export const ARTICLE_TOPIC_IDS: readonly ArticleTopicId[];
export const ARTICLE_TENSE_IDS: readonly ArticleTenseId[];
export function normalizeMaterialReferences(value: unknown): ArticleMaterialReferences;
