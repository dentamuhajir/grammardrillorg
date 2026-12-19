// Shared by the API and reader. Labels remain free-form; only these IDs create links.
export const ARTICLE_TOPIC_IDS = Object.freeze([
  "sentenceStructure", "thereIt", "articles", "prepositions", "questions", "plurals", "pronouns", "quantifiers",
  "comparatives", "adjectives", "gerunds", "relatives", "agreement", "passiveVoice", "wishes", "ellipsis",
  "modals", "conjunctions", "conditionals", "habits", "collocations", "phrasalVerbs", "causatives", "determiners",
  "reportedSpeech", "nounClauses", "participles", "inversion", "transitions", "dependentPrepositions",
]);
export const ARTICLE_TENSE_IDS = Object.freeze([
  "presentSimple", "presentContinuous", "presentPerfect", "presentPerfectContinuous",
  "pastSimple", "pastContinuous", "pastPerfect", "pastPerfectContinuous",
  "futureSimple", "futureContinuous", "futurePerfect", "futurePerfectContinuous",
]);

export function normalizeMaterialReferences(value) {
  const pick = (ids, allowed) => Array.isArray(ids)
    ? [...new Set(ids.filter(id => typeof id === "string" && allowed.includes(id)))].slice(0, 3) : [];
  return { topicIds: pick(value?.topicIds, ARTICLE_TOPIC_IDS), tenseIds: pick(value?.tenseIds, ARTICLE_TENSE_IDS) };
}
