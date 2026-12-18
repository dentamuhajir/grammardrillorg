import type { Tense } from "./types";
import type { SignalKind, TenseGuideInfo } from "./tenseGuides";

/**
 * Learner-facing tense guides in plain English for global learners
 * and intermediate+ learners practicing in English immersion mode.
 */
export const TENSE_GUIDES_EN: Record<Tense, TenseGuideInfo> = {
  presentSimple: {
    indonesian: "habits, general facts, fixed schedules",
    summary: "Used for routines, general truths, and fixed timetables — not actions happening right now.",
    uses: [
      { label: "Habits & routines", example: "Emma drinks coffee every morning.", meaning: "" },
      { label: "General facts", example: "Water boils at 100°C.", meaning: "" },
      { label: "Fixed schedules", example: "The train leaves at 7 a.m.", meaning: "" },
    ],
    signals: ["every day", "usually", "often", "always", "on Mondays"],
    pitfalls: [
      "With he/she/it or a singular noun, add -s/-es: “She works”, not “She work”.",
      "In negatives and questions, the -s moves to does: “Does she work?”, not “Does she works?”.",
      "Do not combine be with a base action verb: “She works”, not “She is work”.",
    ],
    contrast: {
      tense: "presentContinuous",
      pair: [
        ["I work in Jakarta.", "permanent job"],
        ["I am working from home this week.", "temporary, just this week"],
      ],
      note: "Simple describes permanent or repeated situations; Continuous describes ongoing or temporary ones.",
    },
    timeline: "Repeated dots across time: the action happens regularly or is generally true, including now.",
  },
  pastSimple: {
    indonesian: "finished past actions at a specific time",
    summary: "Used for actions that started and finished at a definite time in the past.",
    uses: [
      { label: "Finished at a clear past time", example: "I visited Bali last year.", meaning: "" },
      { label: "Sequence of past events", example: "She opened the door and turned on the light.", meaning: "" },
      { label: "Past habits", example: "We walked to school every day.", meaning: "" },
    ],
    signals: ["yesterday", "last week", "two days ago", "in 2020"],
    pitfalls: [
      "When a finished past time is stated (yesterday, at 7 a.m.), use Past Simple: “I ate at 7 a.m.”, not “I have eaten at 7 a.m.”.",
      "After did, return to the base verb (V1): “Did you go?”, not “Did you went?”.",
      "Put ago after the length of time: “two days ago”, not “ago two days”.",
    ],
    contrast: {
      tense: "presentPerfect",
      pair: [
        ["I lost my key yesterday.", "tells what happened yesterday"],
        ["I have lost my key.", "the key is still missing now"],
      ],
      note: "Past Simple focuses on when it happened in the past; Present Perfect highlights the result now.",
    },
    timeline: "A single completed point in the past with no direct link to the present.",
  },
  futureSimple: {
    indonesian: "predictions, instant decisions, promises",
    summary: "Used for predictions, decisions made at the moment of speaking, promises, or offers.",
    uses: [
      { label: "Predictions", example: "It will rain tomorrow.", meaning: "" },
      { label: "Instant decisions", example: "I'm thirsty. I will buy a drink.", meaning: "" },
      { label: "Promises & offers", example: "I will help you.", meaning: "" },
    ],
    signals: ["tomorrow", "next week", "soon", "next year"],
    pitfalls: [
      "Always use the base verb (V1) after will: “She will go”, not “She will goes” or “She will going”.",
      "For plans already decided beforehand, be going to sounds more natural: “I'm going to visit my aunt next week.”",
    ],
    contrast: {
      tense: "futureContinuous",
      pair: [
        ["I will call you at 8 p.m.", "the call starts at 8 p.m."],
        ["I will be working at 8 p.m.", "already in progress at 8 p.m."],
      ],
      note: "Future Simple focuses on the event itself; Future Continuous focuses on an action in progress at that moment.",
    },
    timeline: "A single point in the future: the event is predicted or decided to happen.",
  },
  presentContinuous: {
    indonesian: "happening right now or temporary",
    summary: "Used for actions in progress right now, temporary situations, or near-future arrangements.",
    uses: [
      { label: "Happening right now", example: "She is cooking right now.", meaning: "" },
      { label: "Temporary situations", example: "I am staying with my aunt this month.", meaning: "" },
      { label: "Fixed near-future plans", example: "We are meeting Tom tomorrow.", meaning: "" },
      { label: "Repeated annoying habits (with always)", example: "He is always leaving his keys on the table.", meaning: "" },
    ],
    signals: ["right now", "at the moment", "today"],
    pitfalls: [
      "Don't drop am/is/are: “She is reading”, not “She reading”.",
      "Use V-ing after be, not V1: “She is reading”, not “She is read”.",
      "Stative verbs (know, like, want, own) rarely take -ing: “I know him”, not “I am knowing him”.",
    ],
    contrast: {
      tense: "presentSimple",
      pair: [
        ["She is cooking now.", "in progress right now"],
        ["She cooks every day.", "daily routine"],
      ],
      note: "Continuous is for now or temporary periods; Simple is for regular habits.",
    },
    timeline: "A bar crossing “now”: the action has started and is still in progress.",
  },
  pastContinuous: {
    indonesian: "in progress at a past moment",
    summary: "Used for an action that was in progress at a specific moment in the past or as background to another event.",
    uses: [
      { label: "In progress at a specific past time", example: "At 8 p.m. yesterday, I was watching TV.", meaning: "" },
      { label: "Background interrupted by another event", example: "I was taking a shower when you called.", meaning: "" },
    ],
    signals: ["at 8 p.m. yesterday", "at that moment", "when I called"],
    pitfalls: [
      "Use was with I/he/she/it and were with you/we/they.",
      "The shorter interrupting event uses Past Simple: “when you called”, not “when you were calling”.",
    ],
    contrast: {
      tense: "pastSimple",
      pair: [
        ["I was cooking when she arrived.", "cooking was already in progress"],
        ["I cooked when she arrived.", "started cooking after she arrived"],
      ],
      note: "Past Continuous sets the ongoing background; Past Simple marks the completed event.",
    },
    timeline: "A bar crossing a point in the past: the action was already underway at that moment.",
  },
  futureContinuous: {
    indonesian: "will be in progress at a future moment",
    summary: "Used for an action that will be in progress at a specific point in the future.",
    uses: [
      { label: "In progress at a future time", example: "This time tomorrow, I will be flying to Bali.", meaning: "" },
      { label: "Polite questions about plans", example: "Will you be using the car tonight?", meaning: "" },
    ],
    signals: ["at 8 p.m. tomorrow", "this time next week"],
    pitfalls: [
      "Use will be + V-ing: “will be working”, not “will working” or “will be work”.",
    ],
    contrast: {
      tense: "futureSimple",
      pair: [
        ["I will be working at 8 p.m.", "already in progress at 8 p.m."],
        ["I will work at 8 p.m.", "starts working at 8 p.m."],
      ],
      note: "Future Continuous highlights being in the middle of an action, not starting it.",
    },
    timeline: "A bar crossing a future anchor point: the action will be underway at that moment.",
  },
  presentPerfect: {
    indonesian: "past action connected to now",
    summary: "Used for life experiences, past actions with a present result, or states continuing up to now.",
    uses: [
      { label: "Experience (no specific past time)", example: "I have visited Bali.", meaning: "" },
      { label: "Present result", example: "She has lost her key.", meaning: "" },
      { label: "Started in the past, still true now", example: "We have lived here since 2015.", meaning: "" },
    ],
    signals: ["already", "just", "yet", "recently", "since 2015", "for two years"],
    pitfalls: [
      "Do not pair Present Perfect with finished past times like yesterday or in 2020 — use Past Simple instead.",
      "For durations up to now, use Present Perfect: “I have lived here for five years”, not “I live here for five years”.",
      "Use has with he/she/it and have with I/you/we/they, always followed by V3 (past participle).",
    ],
    contrast: {
      tense: "pastSimple",
      pair: [
        ["I have lost my key.", "still missing now"],
        ["I lost my key yesterday.", "story about yesterday"],
      ],
      note: "Present Perfect does not name a finished past time; it connects the past to now.",
    },
    timeline: "A point before “now” with an arrow to now: the event happened earlier and its result or relevance remains.",
  },
  pastPerfect: {
    indonesian: "earlier past before another past event",
    summary: "Used to show that one past action happened before another past action or time.",
    uses: [
      { label: "Earlier than another past event", example: "When I arrived, the film had started.", meaning: "" },
      { label: "Reason for a past state", example: "She was tired because she had worked all night.", meaning: "" },
    ],
    signals: ["before she arrived", "by then", "before the meeting"],
    pitfalls: [
      "Use had + V3 for all subjects: “She had gone”, not “She had went”.",
      "Only use it when comparing two past times. For a single past event, Past Simple is enough.",
    ],
    contrast: {
      tense: "pastSimple",
      pair: [
        ["When I arrived, the film had started.", "the film started before I arrived"],
        ["When I arrived, the film started.", "the film started when I arrived"],
      ],
      note: "Past Perfect makes clear which of two past events happened first.",
    },
    timeline: "A point before a past reference point: this event was already finished earlier.",
  },
  futurePerfect: {
    indonesian: "completed before a future deadline",
    summary: "Used for an action that will already be completed before a specific deadline in the future.",
    uses: [
      { label: "Finished before a future deadline", example: "I will have finished the report by 5 p.m.", meaning: "" },
      { label: "Milestone reached by a future point", example: "By June, we will have lived here for ten years.", meaning: "" },
    ],
    signals: ["by tomorrow", "by 9 p.m.", "by next year"],
    pitfalls: [
      "Here, by means “no later than / before” a deadline.",
      "Use will have + V3 for all subjects: “She will have finished”, not “She will has finished”.",
    ],
    contrast: {
      tense: "futureSimple",
      pair: [
        ["I will have finished by 5 p.m.", "already done before 5 p.m."],
        ["I will finish at 5 p.m.", "finishes right at 5 p.m."],
      ],
      note: "Future Perfect looks back from a future deadline to an already completed action.",
    },
    timeline: "A point before a future anchor: the action will already be finished when that deadline arrives.",
  },
  presentPerfectContinuous: {
    indonesian: "ongoing duration up to now",
    summary: "Emphasizes how long an activity has been going on up to now, or explains a visible recent effect.",
    uses: [
      { label: "Ongoing from the past until now", example: "I have been studying English for two hours.", meaning: "" },
      { label: "Just stopped, visible result now", example: "She is tired. She has been running.", meaning: "" },
    ],
    signals: ["for two hours", "since 7 a.m.", "all day"],
    pitfalls: [
      "Use for + duration (two hours, a week) and since + starting point (7 a.m., Monday, 2015).",
      "Stative verbs (know, own, have = possess) use Present Perfect: “I have known her for years”, not “I have been knowing her”.",
    ],
    contrast: {
      tense: "presentPerfect",
      pair: [
        ["I have been reading the book.", "focuses on the ongoing activity"],
        ["I have read the book.", "the book is finished"],
      ],
      note: "Perfect Continuous emphasizes the ongoing process; Perfect emphasizes the finished result.",
    },
    timeline: "A bar stretching from the past up to “now”: the activity has continued up to the present.",
  },
  pastPerfectContinuous: {
    indonesian: "ongoing duration before a past point",
    summary: "Emphasizes how long an activity had been happening before another past event.",
    uses: [
      { label: "Duration before a past event", example: "We had been waiting for an hour when the bus came.", meaning: "" },
      { label: "Cause of a past state", example: "His eyes were red because he had been crying.", meaning: "" },
    ],
    signals: ["for two hours", "all morning", "before the bus arrived"],
    pitfalls: [
      "Use had been + V-ing for all subjects.",
      "The interrupting event stays in Past Simple: “when the bus came”.",
    ],
    contrast: {
      tense: "pastContinuous",
      pair: [
        ["I had been waiting for an hour when the bus came.", "emphasizes how long"],
        ["I was waiting when the bus came.", "simply in progress at that moment"],
      ],
      note: "Past Perfect Continuous measures how long the activity had continued before the reference point.",
    },
    timeline: "A bar leading up to a past anchor point: the activity continued right up to that moment.",
  },
  futurePerfectContinuous: {
    indonesian: "ongoing duration up to a future deadline",
    summary: "Measures how long an activity will have been continuing by a specific future point. Rare in everyday speech.",
    uses: [
      { label: "Duration up to a future point", example: "By 2028, she will have been teaching for ten years.", meaning: "" },
    ],
    signals: ["for ten years by 2028", "for three hours by 5 p.m."],
    pitfalls: [
      "Usually appears with both for + duration and by + future deadline.",
      "Use will have been + V-ing for all subjects.",
    ],
    contrast: {
      tense: "futurePerfect",
      pair: [
        ["By 5 p.m., I will have been writing for three hours.", "length of the activity"],
        ["By 5 p.m., I will have written three emails.", "completed count/result"],
      ],
      note: "Perfect Continuous counts the duration; Perfect counts the completed result.",
    },
    timeline: "A bar reaching a future anchor point: the activity will have continued for that duration by the deadline.",
  },
};

export const ASPECT_HINTS_EN: Record<string, string> = {
  Simple: "Simple: regular habits, facts, or single completed events.",
  Continuous: "Continuous: actions in progress or temporary situations.",
  Perfect: "Perfect: completed before a reference time or connected to it.",
  PerfectContinuous: "Perfect Continuous: duration continuing up to a reference time.",
};

export const VERB_FORM_LEGEND_EN =
  "V1 = base form · V2 = past simple · V3 = past participle · V-ing = -ing form · s/es = third-person singular (he/she/it)";

export const PASSIVE_NOTE_EN =
  "Passive voice focuses on the receiver of the action (“The letter is written (by Emma).”). The tense stays the same — change be to match the tense and keep V3 (past participle). Add “by + doer” only when the doer is useful information; leave it out when it is a pronoun (by me, by them), obvious, or unimportant. Passive questions usually leave it out too: “When was the bridge built?”";

export const SUBJECT_QUESTION_NOTE_EN =
  "Who as the subject: “Who” replaces the doer, so the question keeps statement order — no do/does/did and no inversion. The verb is third-person singular: “Who cooks dinner?”, not “Who does cook dinner?” or “Who cook dinner?”.";

export const KIND_NOTES_EN: Record<SignalKind, string> = {
  habit: "signals a habit or repeated routine",
  now: "signals an action happening right now",
  period: "marks an unfinished period; with Continuous it means temporary/ongoing, with Perfect it means already done within that period",
  early: "signals something that has already or just happened with present relevance",
  recent: "signals recent events connected to the present",
  yet: "means “not up to now” in negatives and asks if something has happened in questions",
  duration: "gives the length of time (for + duration)",
  start: "gives the starting point (since + point in time)",
  pastPoint: "names a finished point in the past",
  pastMoment: "names a specific past moment when an action was in progress",
  interrupt: "names a shorter event that happened during an ongoing action",
  before: "sets a reference point; the main action happened earlier",
  future: "refers to a time in the future",
  futureMoment: "names a specific future moment when an action will be in progress",
  deadline: "means “no later than / before”; the action is finished by that deadline",
  durationDeadline: "measures how long an activity continues up to a reference point",
};
