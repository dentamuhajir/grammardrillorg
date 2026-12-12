import type { Locale } from "../../i18n";
import type { BasicsQuestion } from "./engine";
import type { BasicsQuestionEn } from "./questionsEnTypes";
import { BASICS_QUESTIONS_EN_BATCH_1 } from "./questionsEnBatch1";
import { BASICS_QUESTIONS_EN_BATCH_2 } from "./questionsEnBatch2";
import { BASICS_QUESTIONS_EN_BATCH_3 } from "./questionsEnBatch3";
import { BASICS_QUESTIONS_EN_BATCH_4 } from "./questionsEnBatch4";
import { QUESTION_PATTERN_QUESTIONS_EN } from "./questionPatterns";

export type { BasicsQuestionEn } from "./questionsEnTypes";

const AZAR_TIER1_QUESTIONS_EN: Record<string, BasicsQuestionEn> = {
  "topic-passiveVoice-stative-closed": {
    rule: "Extended · stative passive (state)",
    cue: "close · state",
    hint: "Closed describes the current state of the store, not an ongoing action by someone.",
    explanation: "Stative passive uses be + V3 (is closed) to describe an existing state.",
  },
  "topic-passiveVoice-stative-married": {
    rule: "Extended · stative passive + preposition",
    hint: "The stative passive married takes a fixed preposition in English.",
    explanation: "Use “married to” (not “married with”) to say someone is married to another person.",
  },
  "topic-passiveVoice-stative-composed": {
    rule: "Extended · stative passive + preposition",
    hint: "Be composed takes a fixed preposition meaning “made up of”.",
    explanation: "Use “is composed of” to describe the members or parts that make up a group.",
  },
  "topic-passiveVoice-stative-interested": {
    rule: "Extended · stative passive + preposition",
    hint: "Interested always pairs with one fixed preposition before a noun or V-ing.",
    explanation: "Use “be interested in” + noun/V-ing (not “interested at” or “interested with”).",
  },
  "topic-passiveVoice-indirect-object": {
    rule: "Extended · indirect object as passive subject",
    hint: "Maya is the recipient of the scholarship in the active sentence (They gave Maya a scholarship).",
    explanation: "Two-object verbs like give/offer/tell commonly make the recipient the passive subject: Maya was given a scholarship.",
  },
  "topic-conjunctions-transition-therefore": {
    rule: "Extended · result transition (therefore)",
    hint: "A semicolon (;) followed by a comma (,) signals a transition between two complete sentences.",
    explanation: "Therefore is a transition showing a result between two complete sentences; because is a conjunction and does not use this punctuation.",
  },
  "topic-conjunctions-transition-however": {
    rule: "Extended · contrast transition (however)",
    hint: "This word opens the contrasting second sentence and is immediately followed by a comma.",
    explanation: "However is a contrast transition followed by a comma; although is a conjunction followed directly by a clause.",
  },
  "topic-conjunctions-transition-otherwise": {
    rule: "Extended · negative condition transition (otherwise)",
    hint: "The second sentence states the consequence if the first requirement is not met.",
    explanation: "Otherwise (“if not”) is a transition showing the negative result of not doing the first action.",
  },
  "topic-conjunctions-transition-consequently": {
    rule: "Extended · result transition (consequently)",
    hint: "The second sentence is the direct result of missing the bus, separated by a semicolon.",
    explanation: "Consequently is a result transition (similar to therefore) used between two complete sentences.",
  },
  "topic-conjunctions-transition-vs-preposition": {
    rule: "Extended · preposition vs transition",
    hint: "What follows the blank is a noun phrase (the heavy rain), not a full sentence.",
    explanation: "Despite is a preposition followed by a noun phrase or V-ing; however is a transition used with complete sentences.",
  },
  "topic-modals-supposed-to-present": {
    rule: "Extended · expectations (be supposed to)",
    cue: "be supposed to · present",
    hint: "The meeting is singular and the schedule applies now.",
    explanation: "Use “is supposed to” + V1 to express a scheduled or expected event.",
  },
  "topic-modals-supposed-to-past": {
    rule: "Extended · past expectation (was supposed to)",
    cue: "be supposed to · past",
    hint: "The expectation was in the past (yesterday), but it did not happen.",
    explanation: "Use “was supposed to” + V1 for an unfulfilled past expectation or plan.",
  },
  "topic-modals-would-you-mind-ing": {
    rule: "Extended · polite request (Would you mind + V-ing)",
    hint: "After Would you mind when asking someone to do something, use the -ing form.",
    explanation: "Would you mind is always followed by V-ing (closing), not “to close” or “close”.",
  },
  "topic-modals-would-you-mind-if": {
    rule: "Extended · polite permission (Would you mind if I + V2)",
    hint: "In the polite pattern Would you mind if I …, standard English uses the past form (V2).",
    explanation: "Use Past Simple (borrowed) after “Would you mind if I …” for a very polite permission request.",
  },
  "topic-modals-progressive-modal": {
    rule: "Extended · progressive modal (ongoing deduction)",
    cue: "must + sleep · in progress",
    hint: "The action is happening right now with strong certainty (must).",
    explanation: "Progressive modals use must + be + V-ing (must be sleeping) for a strong deduction about an action in progress now.",
  },
  "structure-parallel-gerund": {
    rule: "Parallel structure · gerund",
    hint: "Reading and hiking are gerunds (-ing), so the third item after and must match.",
    explanation: "Keep items in a list parallel: reading, hiking, and cooking (all gerunds).",
  },
  "structure-parallel-verb": {
    rule: "Parallel structure · verb",
    hint: "Opened and turned on are both Past Simple (V2), so the third verb must match.",
    explanation: "Keep verb forms parallel in a sequence: opened, turned on, and sat.",
  },
  "structure-parallel-adjective": {
    rule: "Parallel structure · adjective",
    hint: "Clear and accurate are adjectives after be, so the third item must also be an adjective.",
    explanation: "Use the adjective “helpful” (not the adverb “helpfully”) to stay parallel with clear and accurate.",
  },
  "structure-parallel-paired": {
    rule: "Parallel structure · not only … but also",
    hint: "Not only is followed by an adjective (smart), so but also must take an adjective too.",
    explanation: "Paired conjunctions require matching grammatical forms: not only smart (adj) but also hard-working (adj).",
  },
  "topic-gerunds-perception-ing": {
    rule: "Extended · verb of perception (in progress)",
    hint: "The speaker saw her while the crossing was in progress.",
    explanation: "After see/hear/watch + object, use V-ing (crossing) for an action observed in progress.",
  },
  "topic-gerunds-perception-base": {
    rule: "Extended · verb of perception (complete action)",
    hint: "The action was watched from start to finish.",
    explanation: "After watch/see/hear + object, use bare V1 (set) when the entire action is observed from start to finish.",
  },
  "topic-gerunds-go-hiking": {
    rule: "Extended · go + V-ing",
    hint: "Recreational activities after go take the -ing form.",
    explanation: "Use go + V-ing (go hiking, go shopping, go swimming) for recreational activities.",
  },
  "topic-gerunds-spend-time-ing": {
    rule: "Extended · spend time + V-ing",
    hint: "After spend + time/money, the following verb takes V-ing.",
    explanation: "Use spend/waste + time + V-ing (spent two hours preparing), not a to-infinitive.",
  },
  "topic-nounClauses-wh-inf-what": {
    rule: "Extended · question word + to-infinitive",
    hint: "The question word what can be followed directly by a to-infinitive to shorten a noun clause.",
    explanation: "Use what + to V1 (what to do) as a concise form of “what I should do”.",
  },
  "topic-nounClauses-wh-inf-how": {
    rule: "Extended · question word + to-infinitive",
    hint: "How asks about method and takes to + V1 directly.",
    explanation: "Use how + to V1 (how to fix) after verbs like know, show, learn, or explain.",
  },
  "topic-nounClauses-wh-inf-where": {
    rule: "Extended · question word + to-infinitive",
    hint: "Where is followed directly by to + V1 to express a choice.",
    explanation: "Use where + to V1 (where to go) as a concise form of “where they should go”.",
  },
  "topic-conditionals-progressive-unreal": {
    rule: "Extended · progressive conditional",
    cue: "not rain · in progress",
    hint: "It is raining right now, and we are imagining the opposite ongoing situation.",
    explanation: "Progressive conditionals use were(n't) + V-ing to imagine an ongoing unreal situation right now.",
  },
  "topic-conditionals-implied-without": {
    rule: "Extended · implied condition (Without…)",
    cue: "miss · unreal past",
    hint: "“Without your help yesterday” implies a past condition (“If you hadn't helped me”).",
    explanation: "Implied past conditions take the Third Conditional result form: would have + V3 (would have missed).",
  },
  "topic-conditionals-implied-but": {
    rule: "Extended · implied condition (but…)",
    cue: "go · unreal past",
    hint: "“but I had to work late” implies the unreal past condition (“If I hadn't had to work late”).",
    explanation: "Use would have + V3 (would have gone) for an unreal past result with an implied condition.",
  },
  "topic-collocations-trouble-raise": {
    rule: "Extended · troublesome verbs (raise vs rise)",
    hint: "There is a direct object (your hand) right after the verb.",
    explanation: "Raise is transitive and takes an object (raise your hand); rise is intransitive and takes no object.",
  },
  "topic-collocations-trouble-rise": {
    rule: "Extended · troublesome verbs (raise vs rise)",
    hint: "There is no direct object after the verb; the sun goes up by itself.",
    explanation: "Rise is intransitive with no object (the sun rises); raise requires a direct object.",
  },
  "topic-collocations-trouble-lay": {
    rule: "Extended · troublesome verbs (lay vs lie)",
    hint: "There is a direct object (the keys) in Past Simple (“a minute ago”).",
    explanation: "Lay (to put down, transitive) has the past form laid (laid the keys); lay is the past form of intransitive lie.",
  },
  "topic-quantifiers-double-neg-any": {
    rule: "Core · avoid double negatives",
    hint: "The sentence already has a negative verb (don't), so do not add a second negative word.",
    explanation: "Avoid double negatives: use “don't have any” (not “don't have no”).",
  },
  "topic-quantifiers-double-neg-anything": {
    rule: "Core · avoid double negatives",
    hint: "The sentence already uses didn't (negative), so use the any- pronoun.",
    explanation: "Use “didn't say anything” (not “didn't say nothing”) to avoid a double negative.",
  },
};

export const BASICS_QUESTIONS_EN: Record<string, BasicsQuestionEn> = {
  ...BASICS_QUESTIONS_EN_BATCH_1,
  ...BASICS_QUESTIONS_EN_BATCH_2,
  ...BASICS_QUESTIONS_EN_BATCH_3,
  ...BASICS_QUESTIONS_EN_BATCH_4,
  ...QUESTION_PATTERN_QUESTIONS_EN,
  ...AZAR_TIER1_QUESTIONS_EN,
};

export function resolveBasicsQuestion(q: BasicsQuestion, locale: Locale = "id"): BasicsQuestion {
  const feedback = q.localizations?.[locale];
  if (feedback) {
    if (q.rule === feedback.rule && q.hint === feedback.hint && q.explanation === feedback.explanation) return q;
    return { ...q, ...feedback };
  }
  if (locale === "id") return q;
  const en = BASICS_QUESTIONS_EN[q.id];
  if (!en) return q;
  return {
    ...q,
    rule: en.rule,
    hint: en.hint,
    explanation: en.explanation,
    ...(en.prompt !== undefined ? { prompt: en.prompt } : {}),
    ...(en.context !== undefined ? { context: en.context } : {}),
    ...(en.cue !== undefined ? { cue: en.cue } : {}),
    ...(en.answer !== undefined ? { answer: en.answer } : {}),
    ...(en.acceptedAnswers !== undefined ? { acceptedAnswers: en.acceptedAnswers } : {}),
  };
}
