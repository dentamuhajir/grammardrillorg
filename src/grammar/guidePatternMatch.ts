import type { BasicsTopicGuide } from "./basics/engine";
import type { LegacySentenceFocus } from "./topicCatalog";

/**
 * Maps a Build Sentence focus + subtopic/pattern to the 0-based indices of
 * matching rule cards in `getBasicsTopicGuide(topic, locale)`.
 *
 * Indices are locale-independent because ID and EN guides share identical rule order.
 * For `gerundInfinitive`, rules carry their own `pattern` ID directly.
 */
const FOCUS_PATTERN_RULE_INDICES: Partial<Record<LegacySentenceFocus, Record<string, readonly number[]>>> = {
  articles: {
    articleIndefinite: [0, 1], // a + consonant sound, an + vowel sound
    articleDefinite: [2],      // the (specific, unique, instruments & groups)
  },
  plurals: {
    nounSingular: [0],
    nounPlural: [1, 2, 3],
  },
  pronouns: {
    pronounSubject: [1],
    pronounObject: [1],
    pronounPossessive: [2],
  },
  determiners: {
    demonstrativeNear: [0],
    demonstrativeFar: [1],
  },
  quantifiers: {
    much: [1],
    many: [1],
    some: [3],
    few: [2],
  },
  timePrepositions: {
    timeClock: [0],
    timeDay: [0],
    timePeriod: [0],
    timeBare: [5],
    placeAt: [1],
    placeOn: [1],
    placeIn: [1],
    meansBy: [1], meansWith: [3], purposeFor: [3], relationOf: [3], relationFrom: [3],
    phraseHome: [1], phraseWork: [1], phraseOnTime: [0], phraseAdvance: [0], phraseMistake: [0], phraseFront: [1],
    depDepend: [3], depListen: [3], depWait: [3], depBelieve: [3],
    depInterested: [3], depAfraid: [3], depGood: [3], depProud: [3],
    depReason: [3], depSolution: [3], depInterest: [3], depNeed: [3],
    timeFor: [2], timeSince: [2], timeBy: [2], timeDuring: [2],
    placeUnder: [1], placeBehind: [1], placeBetween: [1], placeNextTo: [1],
    placeTo: [1], placeInto: [1], placeOutOf: [1], placeAcross: [1], placeThrough: [1],
  },
  frequencyAdverbs: {
    usually: [1],
    often: [1],
    always: [1],
    mannerAdverb: [2],
    adjectiveOrder: [0],
  },
  comparisons: {
    comparative: [0],
    superlative: [1],
  },
  agreement: {
    headNoun: [0],
    indefinite: [1],
    numberOf: [2],
    eitherOr: [3],
  },
  participles: {
    reducedActive: [0, 2],
    reducedPassive: [0, 2],
    adverbialParticiple: [1],
    perfectParticiple: [1],
  },
  ellipsis: {
    soNeither: [0, 1],
    substitutionSoNot: [2],
    substitutionOne: [3],
    auxiliaryEllipsis: [3],
  },
  transitions: {
    contrast: [0, 4],
    result: [1, 4],
    addition: [2],
    alternative: [3],
    semicolon: [4],
  },
  collocations: {
    makeDo: [0, 1],
    takeHave: [2, 3],
    highFrequency: [3],
    troublesomeVerbs: [4],
  },
  passiveVoice: {
    corePassive: [0, 1, 2],
    modalPassive: [3],
    getPassive: [4],
    reportingPassive: [7, 8],
  },
  inversion: {
    negativeAdverbial: [0],
    notOnly: [1],
    cleftEmphasis: [4],
  },
  nounClauses: {
    thatClause: [1],
    whetherClause: [3],
    whClause: [2],
  },
  phrasalVerbs: {
    separableNoun: [0],
    separablePronoun: [0],
    inseparable: [1],
  },
  questions: {
    questionWhat: [0],
    questionWhere: [0],
    questionWhen: [0],
    questionWhoSubject: [2],
    questionWhoObject: [0],
    tagPositive: [5],
    tagNegative: [5],
    indirectWh: [4],
    indirectYesNo: [4],
  },
  sentenceStructure: {
    sv: [1],
    svo: [1],
    svc: [2],
    svoo: [3],
    svoc: [4],
    timePosition: [5],
    adverbOrder: [6],
    timeClause: [7],
  },
  thereIt: {
    existence: [0, 1],
    weather: [2],
    clockTime: [2],
    evaluation: [3],
  },
  reportedSpeech: {
    reportedStatement: [0, 1],
    reportedQuestion: [2],
    reportedRequest: [3],
  },
  causatives: {
    havePerson: [0],
    getPerson: [1],
    haveThingDone: [2],
    makeLetPerson: [3],
  },
  habits: {
    usedToPast: [0, 3],
    beUsedTo: [2],
    getUsedTo: [4],
  },
  relativeClause: {
    who: [0],
    which: [1],
    definingSubject: [3],
    definingObject: [2],
    definingWhose: [4],
    definingWhere: [4],
  },
  reasonClause: {
    because: [1],
    so: [1],
    although: [0],
    while: [3],
    until: [3],
    when: [4],
    before: [4],
    after: [4],
  },
  conditionals: {
    zero: [0],
    first: [1],
    second: [2],
    third: [3],
  },
  wishes: {
    wishPresent: [0],
    wishPast: [2],
    wouldRatherTime: [4, 5],
  },
  modals: {
    can: [2],
    beAble: [2],
    could: [2],
    wasAble: [2],
    willAble: [2],
    canPermission: [3],
    mayPermission: [3],
    couldPermission: [3],
    wasAllowed: [3],
    willAllowed: [3],
    should: [4],
    shouldHave: [1],
    shouldFuture: [4],
    must: [5],
    haveTo: [6],
    hadTo: [6],
    willHaveTo: [6],
    may: [7],
    might: [7],
    couldPossibility: [7],
    mayHave: [1],
    mightHave: [1],
    couldHave: [1],
    mayFuture: [7],
    mightFuture: [7],
    couldFuture: [7],
    mustDeduction: [5],
    cannotDeduction: [5],
    mustHave: [1],
    cannotHave: [1],
  },
};

export function matchingGuideRuleIndices(
  focus: LegacySentenceFocus | undefined,
  pattern: string | undefined,
  rules: BasicsTopicGuide["rules"],
): number[] {
  if (!focus || !pattern) return [];
  if (focus === "gerundInfinitive") {
    const idx = rules.findIndex(rule => rule.pattern === pattern);
    return idx >= 0 ? [idx] : [];
  }
  const indices = FOCUS_PATTERN_RULE_INDICES[focus]?.[pattern];
  if (!indices) return [];
  return indices.filter(idx => idx >= 0 && idx < rules.length);
}
