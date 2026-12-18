import { SUBJECTS } from "./data/subjects";
import { VERBS, MANNER_ADVERBS } from "./data/verbs";
import { TIME_SIGNALS } from "./data/timeSignals";
import { conjugateNominal, conjugatePassive, conjugateSubjectQuestion, conjugateVerbal, definiteObjectVerb, passiveOmitsAgent } from "./engine";
import { effectiveTense } from "./explanations";
import { isContinuous, isPerfectContinuous, isRarePassive } from "./labels";
import type { Complement, Question, Tense, Verb, WhWord } from "./types";
import type { Locale } from "../i18n";

export const EXPLORER_VERBS: Verb[] = [
  ...["write", "eat", "take"].map(base => VERBS.find(verb => verb.base === base)!),
  {
    base: "go", past: "went", participle: "gone", ing: "going", thirdSingular: "goes",
    object: "to school", objectNumber: "singular", transitive: false, stative: false, oddPassive: true,
  },
  VERBS.find(verb => verb.base === "work")!,
  // Possession and task verbs; have is stative here so continuous tenses fall back to Simple or Perfect.
  { ...VERBS.find(verb => verb.base === "have")!, stative: true },
  VERBS.find(verb => verb.base === "do")!,
];

export const EXPLORER_COMPLEMENTS: Complement[] = [
  { text: "tired", kind: "adjective" },
  { text: "careful", kind: "adjective", behavioral: true },
  { text: "a teacher", plural: "teachers", kind: "noun" },
  { text: "at home", kind: "adverb" },
  { text: "ready", kind: "adjective" },
];

const DEFAULT_TIMES: Record<Tense, string> = {
  presentSimple: "every day", pastSimple: "yesterday", futureSimple: "tomorrow",
  presentContinuous: "right now", pastContinuous: "at 8 p.m. yesterday",
  futureContinuous: "at 8 p.m. tomorrow", presentPerfect: "today",
  pastPerfect: "before the class started", futurePerfect: "by 8 p.m. tomorrow",
  presentPerfectContinuous: "for two hours",
  pastPerfectContinuous: "for two hours when the class started",
  futurePerfectContinuous: "for two hours by 8 p.m. tomorrow",
};

/** [state, role] defaults for nominal Perfect tenses. */
const NOMINAL_PERFECT_TIMES: Partial<Record<Tense, [string, string]>> = {
  // "Emma has been tired today" is odd; past/future perfect defaults are already anchors.
  presentPerfect: ["since Monday", "since 2015"],
};

export function explorerTimeOptions(q: Question): string[] {
  const group = TIME_SIGNALS[q.tense];
  const base = q.mode !== "nominal" ? group.action
    : q.complement?.kind === "noun" ? group.role : group.state;
  const valid = base.filter(item => (!item.forms || item.forms.includes(q.form))
    && !(q.whWord === "When") && !(q.whWord === "How long" && !item.anchor));
  const texts = valid.map(item => item.text);
  const defaultTime = q.mode === "nominal" && q.complement?.behavioral && isContinuous(q.tense)
    ? (q.tense === "presentContinuous" ? "right now" : "at 8 p.m. yesterday")
    : q.mode === "nominal" && NOMINAL_PERFECT_TIMES[q.tense]
      ? NOMINAL_PERFECT_TIMES[q.tense]![q.complement?.kind === "noun" ? 1 : 0]
      : DEFAULT_TIMES[q.tense];
  const result: string[] = [];
  if (defaultTime && !(q.whWord === "When") && !(q.whWord === "How long" && !defaultTime.includes("by ") && !defaultTime.includes("before ") && !defaultTime.includes("when "))) {
    const knownDefault = Object.values(group).flat().find(item => item.text === defaultTime);
    if (!knownDefault?.forms || knownDefault.forms.includes(q.form)) result.push(defaultTime);
  }
  for (const t of texts) if (!result.includes(t)) result.push(t);
  if (q.timeSignal && !result.includes(q.timeSignal)) result.unshift(q.timeSignal);
  return result;
}

export function explorerRestriction(q: Question, tense: Tense, locale: Locale = "id"): string | undefined {
  if (q.mode === "nominal") {
    if (isPerfectContinuous(tense)) {
      return locale === "en"
        ? "Perfect Continuous with be + complement is rarely used. Explore the Perfect form for states on this page."
        : "Perfect Continuous dengan be + pelengkap sangat jarang dipakai. Pelajari pola Perfect untuk keadaan di halaman ini.";
    }
    if (tense === "futureContinuous") {
      return locale === "en"
        ? "Future Continuous with be + complement requires special context. Use Future Simple for future states here."
        : "Future Continuous dengan be + pelengkap memerlukan konteks khusus. Gunakan Future Simple untuk keadaan masa depan di latihan ini.";
    }
    if (isContinuous(tense) && !q.complement?.behavioral) {
      return locale === "en"
        ? "Pick a behavioral adjective like careful to explore be + being for temporary behavior."
        : "Pilih pelengkap perilaku seperti careful untuk mempelajari be + being dalam konteks sementara.";
    }
  }
  if (q.mode === "verbal" && q.verb?.stative && isContinuous(tense)) {
    return locale === "en"
      ? "This stative verb is practiced with Simple or Perfect forms."
      : "Kata kerja keadaan ini dipelajari dengan pola Simple atau Perfect.";
  }
}

export function explorerWh(q: Question): WhWord {
  if (q.mode === "passive") return "Why";
  if (q.mode !== "nominal") return q.verb?.transitive && q.verb.object && !["him", "the children", "the guests", "the manager", "the team"].includes(q.verb.object) ? "What" : "Why";
  if (q.complement?.kind === "adverb") return "Where";
  if (q.complement?.kind === "noun" && q.tense.endsWith("Simple")) return "What";
  return "Why";
}

/**
 * `fromSource`: a question opened from Practice keeps its own passive choices
 * (subject article, agent), so the Explorer reproduces it exactly.
 */
export function buildExplorerQuestion(input: Question, fromSource = false): Question {
  const q = { ...input };
  const signal = Object.values(TIME_SIGNALS[q.tense]).flat().find(item => item.text === q.timeSignal);
  // Subject questions ("Who cooks dinner?") are kept for verbal WH about a person; otherwise dropped.
  const subjectQuestion = Boolean(q.subjectQuestion) && q.mode === "verbal" && q.form === "whQuestion"
    && q.subject.entity === "person";
  if (q.subjectQuestion && !subjectQuestion) delete q.subjectQuestion;
  if (q.form !== "whQuestion" || (q.whWord === "Who" && !subjectQuestion)) q.whWord = undefined;
  if (subjectQuestion) q.whWord = "Who";
  if (q.form === "whQuestion") q.whWord ??= explorerWh(q);
  if (q.whWord === "When" || q.whWord === "How long" && !signal?.anchor
      || signal?.forms && !signal.forms.includes(q.form)) q.timeSignal = undefined;
  if (q.mode !== "passive") {
    delete q.agentOmitted;
    delete q.answerVariants;
  }
  const opts = {
    wh: q.whWord,
    mid: signal?.pos === "mid" ? q.timeSignal : undefined,
    tail: signal?.pos !== "mid" ? q.timeSignal : undefined,
  };
  if (q.mode === "nominal") {
    q.answer = conjugateNominal(q.tense, q.subject, q.complement!, q.form, {
      ...opts, being: isContinuous(q.tense),
    });
  } else if (q.mode === "passive") {
    // Same rules as Practice: "the" subject, no pronoun agent, agentless WH.
    if (!fromSource) q.verb = definiteObjectVerb(q.verb!);
    const verb = q.verb!;
    const passiveSubject = { text: verb.object, person: 3 as const, number: verb.objectNumber };
    const withAgent = conjugatePassive(q.tense, passiveSubject, verb, q.form, { ...opts, byAgent: q.subject.objectForm ?? q.subject.text });
    const withoutAgent = conjugatePassive(q.tense, passiveSubject, verb, q.form, opts);
    q.agentOmitted = fromSource ? Boolean(input.agentOmitted) : passiveOmitsAgent(q.form, q.subject);
    q.answer = q.agentOmitted ? withoutAgent : withAgent;
    q.answerVariants = [q.agentOmitted ? withAgent : withoutAgent];
  } else if (subjectQuestion) {
    q.answer = conjugateSubjectQuestion(q.tense, q.verb!, { mid: opts.mid, tail: opts.tail });
  } else {
    q.answer = conjugateVerbal(q.tense, q.subject, q.verb!, q.form, {
      ...opts, dropObject: q.whWord === "How" && MANNER_ADVERBS.has(q.verb!.object),
    });
  }
  return q;
}

export function initialExplorerQuestion(source?: Question): Question {
  if (source) {
    let tense = effectiveTense(source);
    if (explorerRestriction(source, tense)) tense = tense.replace("Continuous", "Simple") as Tense;
    const main = { ...source, tense };
    delete main.relativeClause;
    delete main.reasonClause;
    return buildExplorerQuestion(main, true);
  }
  return buildExplorerQuestion({
    mode: "verbal", tense: "presentSimple", form: "positive",
    subject: SUBJECTS.find(subject => subject.text === "Emma")!,
    verb: EXPLORER_VERBS[0], timeSignal: DEFAULT_TIMES.presentSimple, answer: "",
  });
}

export function changeExplorerQuestion(current: Question, patch: Partial<Question>): Question {
  const q = { ...current, ...patch };
  if (patch.mode && patch.mode !== current.mode) {
    q.verb = current.verb ?? EXPLORER_VERBS[0];
    q.complement = current.complement ?? EXPLORER_COMPLEMENTS[0];
  }
  if (q.mode === "nominal" && q.subject.entity === "thing" && q.complement?.kind === "noun") {
    q.complement = EXPLORER_COMPLEMENTS.find(comp => comp.text === "ready")!;
  }
  if (q.mode === "verbal" && q.subject.entity === "thing"
      && (patch.subject || patch.mode)) {
    q.verb = { ...EXPLORER_VERBS[4], object: "well" };
  }
  if (q.mode === "passive" && (!q.verb?.transitive || q.verb.oddPassive)) {
    q.verb = EXPLORER_VERBS[0];
  }
  q.rare = q.mode === "passive" && isRarePassive(q.tense);
  if (explorerRestriction(q, q.tense)) q.tense = initialExplorerQuestion(q).tense;
  if (patch.tense || patch.mode) {
    q.timeSignal = DEFAULT_TIMES[q.tense];
    if (q.mode === "nominal" && q.complement?.behavioral && isContinuous(q.tense)) {
      q.timeSignal = q.tense === "presentContinuous" ? "right now" : "at 8 p.m. yesterday";
    }
    // Perfect be-sentences need a real time frame ("has been tired since Monday", not "today").
    if (q.mode === "nominal" && NOMINAL_PERFECT_TIMES[q.tense] && !("timeSignal" in patch)) {
      q.timeSignal = NOMINAL_PERFECT_TIMES[q.tense]![q.complement?.kind === "noun" ? 1 : 0];
    }
  } else if (!("timeSignal" in patch) && !q.timeSignal) {
    q.timeSignal = DEFAULT_TIMES[q.tense];
  }
  // Explorer controls offer inverted WH only; an imported "Who" question stays until something changes.
  if (!("subjectQuestion" in patch)) delete q.subjectQuestion;
  q.whWord = q.form === "whQuestion" ? explorerWh(q) : undefined;
  return buildExplorerQuestion(q);
}
