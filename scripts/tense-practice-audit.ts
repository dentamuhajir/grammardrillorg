// Naturalness audit for the general tense drill (Practice → Sentences).
// Bundled and run by scripts/audit-tense-practice.mjs; see docs/tense-practice-improvement-plan.md.
import { createQuestionCycle, DEFAULT_MULTI_FILTER, quizCombinations } from "../src/grammar/generator";
import { checkAnswer } from "../src/grammar/check";
import { TENSE_ORDER } from "../src/grammar/labels";
import type { Mode, Question, SentenceForm } from "../src/grammar/types";

const BEHAVIORAL = new Set(["careful", "rude", "noisy", "polite", "nice", "impatient", "patient", "honest", "helpful", "selfish"]);
const ONE_OFF_PRESENT = new Set(["buy", "build", "paint", "move", "find"]);
const MODES: Mode[] = ["verbal", "nominal", "passive"];
const FORMS: SentenceForm[] = ["positive", "negative", "yesNoQuestion", "whQuestion"];

/** A rule names one unnatural pattern; every rule must find zero questions. */
interface Rule {
  id: string;
  description: string;
  test: (q: Question) => boolean;
}

const isQuestion = (q: Question) => q.form === "yesNoQuestion" || q.form === "whQuestion";
const agentPhrase = (q: Question) => `by ${q.subject.objectForm ?? q.subject.text}`;

export const RULES: Rule[] = [
  { id: "checker-rejects-answer", description: "The checker rejects the question's own answer",
    test: q => !checkAnswer(q, q.answer).correct },
  { id: "passive-pronoun-agent", description: "Passive with a pronoun agent (by me/you/him/her/us/them)",
    test: q => q.mode === "passive" && /\bby (?:me|you|him|her|us|them)\b/.test(q.answer) },
  { id: "passive-indefinite-subject", description: "Passive subject with a/an (A book is read …)",
    test: q => q.mode === "passive" && /^an? /.test(q.verb?.object ?? "") },
  { id: "passive-wh-agent", description: "Passive WH question that names the agent",
    test: q => q.mode === "passive" && q.form === "whQuestion" && q.answer.includes(agentPhrase(q)) },
  { id: "some-in-question", description: "someone/somebody as the subject of a question",
    test: q => isQuestion(q) && !q.subjectQuestion && ["someone", "somebody"].includes(q.subject.text) && q.mode !== "passive" },
  { id: "self-question-i", description: "Verbal question about I (Have I opened the door yet?)",
    test: q => q.mode === "verbal" && isQuestion(q) && !q.subjectQuestion && q.subject.text === "I" },
  { id: "what-fixed-chunk", description: "What replacing a fixed verb+object chunk (What does James keep?)",
    test: q => q.mode === "verbal" && q.whWord === "What" && Boolean(q.verb?.noWhatObject) },
  { id: "how-long-behavior", description: "How long with a behavioural adjective (How long has he been careful?)",
    test: q => q.whWord === "How long" && BEHAVIORAL.has(q.complement?.text ?? "") },
  { id: "when-future-perfect", description: "When with Future Perfect",
    test: q => q.whWord === "When" && q.tense === "futurePerfect" },
  { id: "future-perfect-no-deadline", description: "Future Perfect without a by-deadline",
    test: q => q.tense === "futurePerfect" && q.whWord !== "How long" && !q.timeSignal },
  { id: "present-simple-one-off", description: "One-off verb as a Present Simple habit (Emma finds the keys)",
    test: q => q.tense === "presentSimple" && q.mode !== "nominal" && ONE_OFF_PRESENT.has(q.verb?.base ?? "") },
  { id: "perfect-be-no-time", description: "Present/Past Perfect be-sentence without a time frame",
    test: q => q.mode === "nominal" && ["presentPerfect", "pastPerfect"].includes(q.tense) && q.whWord !== "How long" && !q.timeSignal },
  { id: "she-clash", description: "before she arrived/moved with a singular third-person subject",
    test: q => q.mode !== "passive" && /before she (?:moved|arrived)/.test(q.answer)
      && q.subject.entity === "person" && q.subject.person === 3 && q.subject.number === "singular" },
];

/** Deterministic Math.random so two audit runs are comparable. */
function seedRandom(seed: number): () => void {
  const original = Math.random;
  let state = seed >>> 0;
  Math.random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  return () => { Math.random = original; };
}

export interface AuditResult {
  count: number;
  violations: Array<{ rule: Rule; hits: number; examples: string[] }>;
  stats: Record<string, number>;
}

export function runAudit(count = 20000, seed = 20261219): AuditResult {
  const restore = seedRandom(seed);
  const hits = new Map<string, string[]>();
  const stats: Record<string, number> = {};
  const add = (key: string) => { stats[key] = (stats[key] ?? 0) + 1; };
  try {
    const next = createQuestionCycle(DEFAULT_MULTI_FILTER);
    for (let i = 0; i < count; i++) {
      const q = next();
      add(`mode:${q.mode}`);
      if (q.form === "whQuestion") add(`wh:${q.mode}:${q.whWord}`);
      if (q.mode === "verbal" && q.subject.entity === "thing") add("verbal:thing-subject");
      if (q.subjectQuestion) add("verbal:who-subject-question");
      if (q.mode === "passive" && q.agentOmitted) add("passive:agent-omitted");
      for (const rule of RULES) {
        if (!rule.test(q)) continue;
        const list = hits.get(rule.id) ?? [];
        list.push(q.answer);
        hits.set(rule.id, list);
      }
    }
  } finally {
    restore();
  }
  return {
    count,
    stats,
    violations: RULES.filter(rule => hits.has(rule.id))
      .map(rule => ({ rule, hits: hits.get(rule.id)!.length, examples: hits.get(rule.id)!.slice(0, 5) })),
  };
}

/** Unique sample answers for every tense × mode × form, rare forms included. */
export function sampleCombinations(perCombination = 25, seed = 20261219): string {
  const restore = seedRandom(seed);
  const lines: string[] = [];
  try {
    for (const tense of TENSE_ORDER) for (const mode of MODES) for (const form of FORMS) {
      const filter = { ...DEFAULT_MULTI_FILTER, tenses: [tense], modes: [mode], forms: [form], includeRare: true };
      if (!quizCombinations(filter).length) {
        lines.push(`## ${tense} ${mode} ${form}: (not drilled)`);
        continue;
      }
      const next = createQuestionCycle(filter);
      const unique = new Map<string, string>();
      for (let i = 0; i < perCombination * 12 && unique.size < perCombination; i++) {
        const q = next();
        if (unique.has(q.answer)) continue;
        const cues = [q.activePrompt && `[active: ${q.activePrompt}]`, q.timeSignal && `{${q.timeSignal}}`].filter(Boolean).join(" ");
        unique.set(q.answer, `  ${cues ? `${cues} ` : ""}${q.answer}`);
      }
      lines.push(`## ${tense} ${mode} ${form}`, ...unique.values());
    }
  } finally {
    restore();
  }
  return lines.join("\n");
}
