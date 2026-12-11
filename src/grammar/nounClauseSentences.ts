import { SUBJECTS } from "./data/subjects";
import { conjugateVerbal, verbalClusters } from "./engine";
import { FORM_LABELS, TENSE_LABELS } from "./labels";
import type { Question, SentenceForm, Subject, Tense, Verb } from "./types";

export const NOUN_CLAUSE_PATTERNS = [
  { value: "thatClause", label: "that-clause", labelEn: "that-clause" },
  { value: "whetherClause", label: "whether / if", labelEn: "whether / if" },
  { value: "whClause", label: "wh-clause (urutan pernyataan)", labelEn: "wh-clause (statement order)" },
] as const;
export type NounClausePattern = typeof NOUN_CLAUSE_PATTERNS[number]["value"];
export const NOUN_CLAUSE_TENSES: Tense[] = ["presentSimple", "pastSimple", "futureSimple"];
export const NOUN_CLAUSE_FORMS: SentenceForm[] = ["positive", "negative", "yesNoQuestion"];

interface ClauseVerbSpec {
  base: string;
  thirdSingular: string;
  past: string;
  participle: string;
  ing: string;
  object: string;
  whWord?: "where" | "when" | "what";
}

const statementClauses: readonly ClauseVerbSpec[] = [
  { base: "work", thirdSingular: "works", past: "worked", participle: "worked", ing: "working", object: "here" },
  { base: "live", thirdSingular: "lives", past: "lived", participle: "lived", ing: "living", object: "in Jakarta" },
  { base: "finish", thirdSingular: "finishes", past: "finished", participle: "finished", ing: "finishing", object: "the report" },
  { base: "join", thirdSingular: "joins", past: "joined", participle: "joined", ing: "joining", object: "the meeting" },
  { base: "arrive", thirdSingular: "arrives", past: "arrived", participle: "arrived", ing: "arriving", object: "on time" },
  { base: "buy", thirdSingular: "buys", past: "bought", participle: "bought", ing: "buying", object: "the ticket" },
];

const whClauses: readonly ClauseVerbSpec[] = [
  { base: "live", thirdSingular: "lives", past: "lived", participle: "lived", ing: "living", object: "", whWord: "where" },
  { base: "work", thirdSingular: "works", past: "worked", participle: "worked", ing: "working", object: "", whWord: "where" },
  { base: "study", thirdSingular: "studies", past: "studied", participle: "studied", ing: "studying", object: "", whWord: "where" },
  { base: "arrive", thirdSingular: "arrives", past: "arrived", participle: "arrived", ing: "arriving", object: "", whWord: "when" },
  { base: "leave", thirdSingular: "leaves", past: "left", participle: "left", ing: "leaving", object: "", whWord: "when" },
  { base: "return", thirdSingular: "returns", past: "returned", participle: "returned", ing: "returning", object: "", whWord: "when" },
  { base: "buy", thirdSingular: "buys", past: "bought", participle: "bought", ing: "buying", object: "", whWord: "what" },
  { base: "read", thirdSingular: "reads", past: "read", participle: "read", ing: "reading", object: "", whWord: "what" },
  { base: "write", thirdSingular: "writes", past: "wrote", participle: "written", ing: "writing", object: "", whWord: "what" },
];

const mainVerbs: Record<NounClausePattern, Record<SentenceForm, readonly [string, string, string][]>> = {
  thatClause: {
    positive: [["I", "think", "thinks"], ["She", "thinks", "thinks"], ["We", "believe", "believes"]],
    negative: [["I", "think", "thinks"], ["She", "think", "thinks"], ["We", "believe", "believes"]],
    yesNoQuestion: [["you", "think", "thinks"], ["she", "think", "thinks"]],
    whQuestion: [],
  },
  whetherClause: {
    positive: [["I", "wonder", "wonders"], ["She", "wonders", "wonders"], ["We", "wonder", "wonders"]],
    negative: [["I", "know", "knows"], ["She", "know", "knows"], ["We", "know", "knows"]],
    yesNoQuestion: [["you", "know", "knows"], ["she", "know", "knows"]],
    whQuestion: [],
  },
  whClause: {
    positive: [["I", "know", "knows"], ["She", "knows", "knows"], ["We", "remember", "remembers"]],
    negative: [["I", "know", "knows"], ["She", "know", "knows"], ["We", "remember", "remembers"]],
    yesNoQuestion: [["you", "know", "knows"], ["she", "know", "knows"]],
    whQuestion: [],
  },
};

const clauseSubjects: readonly Subject[] = [
  SUBJECTS.find(s => s.text === "Emma")!,
  { text: "Daniel", person: 3, number: "singular", entity: "person" },
  SUBJECTS.find(s => s.text === "they")!,
];

function makeVerb(base: string, thirdSingular: string, past: string, participle: string, ing: string, object: string): Verb {
  return {
    base,
    thirdSingular,
    past,
    participle,
    ing,
    object,
    transitive: Boolean(object),
    stative: false,
    objectNumber: "singular",
    oddPassive: true,
  };
}

function findSubject(text: string): Subject {
  return SUBJECTS.find(s => s.text.toLowerCase() === text.toLowerCase())!;
}

export function buildNounClauseQuestion(
  tense: Tense,
  form: SentenceForm,
  pattern: NounClausePattern,
  previousAnswer?: string,
): Question {
  if (!NOUN_CLAUSE_TENSES.includes(tense) || !NOUN_CLAUSE_FORMS.includes(form)
    || !NOUN_CLAUSE_PATTERNS.some(p => p.value === pattern)) {
    throw new RangeError("Unsupported noun clause combination");
  }

  const clauseList = pattern === "whClause" ? whClauses : statementClauses;
  const intros = mainVerbs[pattern][form];

  const candidates = intros.flatMap(([introSubjText, rawVerb, thirdSingular]) => {
    const mainSubject = findSubject(introSubjText);
    const mainBase = rawVerb === thirdSingular && mainSubject.person === 3 && mainSubject.number === "singular" && form === "positive"
      ? rawVerb.replace(/s$/, "")
      : rawVerb;
    return clauseSubjects.flatMap(clauseSubject => clauseList.map(spec => {
      const clauseVerb = makeVerb(spec.base, spec.thirdSingular, spec.past, spec.participle, spec.ing, spec.object);
      const clauseClusters = verbalClusters(tense, clauseSubject, clauseVerb);
      const clauseBody = [clauseSubject.text, clauseClusters.positiveCluster, spec.object].filter(Boolean).join(" ");
      const connector = pattern === "thatClause" ? "that" : pattern === "whetherClause" ? "whether" : spec.whWord!;
      const mainVerb = makeVerb(mainBase, thirdSingular, `${mainBase}ed`, `${mainBase}ed`, `${mainBase}ing`, `${connector} ${clauseBody}`);
      const answer = conjugateVerbal("presentSimple", mainSubject, mainVerb, form);
      const alternatives: string[] = [];
      if (pattern === "thatClause") {
        alternatives.push(conjugateVerbal("presentSimple", mainSubject, makeVerb(mainBase, thirdSingular, `${mainBase}ed`, `${mainBase}ed`, `${mainBase}ing`, clauseBody), form));
      } else if (pattern === "whetherClause") {
        alternatives.push(conjugateVerbal("presentSimple", mainSubject, makeVerb(mainBase, thirdSingular, `${mainBase}ed`, `${mainBase}ed`, `${mainBase}ing`, `if ${clauseBody}`), form));
      }
      return { mainSubject, mainBase, mainVerb, clauseSubject, spec, clauseClusters, connector, answer, alternatives };
    }));
  });

  const remaining = candidates.filter(item => item.answer !== previousAnswer);
  const pool = remaining.length ? remaining : candidates;
  const { mainSubject, mainBase, mainVerb, clauseSubject, spec, clauseClusters, connector, answer, alternatives } =
    pool[Math.floor(Math.random() * pool.length)];

  const mainClusters = verbalClusters("presentSimple", mainSubject, mainVerb);
  const mainDetail = `Present Simple · ${FORM_LABELS[form]}`;
  const clauseDetailId = `${connector} · ${TENSE_LABELS[tense]} · Pernyataan`;
  const clauseDetailEn = `${connector} · ${TENSE_LABELS[tense]} · Statement`;

  const instructionId = pattern === "thatClause"
    ? `Hubungkan klausa utama (${FORM_LABELS[form]}) dengan noun clause memakai "${connector}" (boleh dihilangkan). Tense pada label berlaku untuk noun clause.`
    : pattern === "whetherClause"
      ? `Hubungkan klausa utama (${FORM_LABELS[form]}) dengan noun clause memakai "${connector}" (atau "if"). Gunakan urutan pernyataan pada noun clause.`
      : `Hubungkan klausa utama (${FORM_LABELS[form]}) dengan noun clause "${connector}". Gunakan urutan pernyataan (Subjek + Verb), bukan urutan pertanyaan.`;

  const instructionEn = pattern === "thatClause"
    ? `Connect the main clause (${FORM_LABELS[form]}) with a noun clause using "${connector}" (optional). The chosen tense applies to the noun clause.`
    : pattern === "whetherClause"
      ? `Connect the main clause (${FORM_LABELS[form]}) with a noun clause using "${connector}" (or "if"). Keep statement word order inside the noun clause.`
      : `Connect the main clause (${FORM_LABELS[form]}) with a "${connector}" noun clause. Use statement word order (Subject + Verb), not question inversion.`;

  const explanationId = pattern === "thatClause"
    ? `Noun clause memakai "${connector}" + urutan pernyataan (${clauseSubject.text} ${clauseClusters.positiveCluster}${spec.object ? ` ${spec.object}` : ""}). Kata "that" boleh dihilangkan.`
    : pattern === "whetherClause"
      ? `Noun clause untuk makna "apakah" memakai "${connector}" (atau "if") diikuti urutan pernyataan tanpa do/does/did.`
      : `Pada noun clause dengan "${connector}", gunakan urutan pernyataan (${clauseSubject.text} ${clauseClusters.positiveCluster}), bukan "${connector} does/did ${clauseSubject.text}...".`;

  const explanationEn = pattern === "thatClause"
    ? `The noun clause uses "${connector}" + statement order (${clauseSubject.text} ${clauseClusters.positiveCluster}${spec.object ? ` ${spec.object}` : ""}). "That" is optional here.`
    : pattern === "whetherClause"
      ? `A yes/no noun clause uses "${connector}" (or "if") followed by statement word order without do/does/did.`
      : `Inside a "${connector}" noun clause, keep statement word order (${clauseSubject.text} ${clauseClusters.positiveCluster}) instead of question inversion.`;

  return {
    tense, mode: "verbal", form, subject: mainSubject, verb: mainVerb, answer,
    focused: {
      label: "Noun Clauses",
      instruction: instructionId,
      rows: [
        {
          label: "Klausa utama",
          detail: mainDetail,
          cues: { subject: mainSubject.text, verb: mainBase },
        },
        {
          label: "Noun clause",
          detail: clauseDetailId,
          cues: {
            subject: clauseSubject.text,
            verb: spec.base,
            complement: spec.object || undefined,
            parts: [
              { text: connector, role: "cue" },
              { text: clauseSubject.text, role: "subject" },
              { text: spec.base, role: "cue" },
              ...(spec.object ? [{ text: spec.object, role: "object" as const }] : []),
            ],
          },
        },
      ],
      explanation: explanationId,
      alternatives,
      analysis: {
        parts: [
          ...(form === "yesNoQuestion" ? [{ text: mainClusters.aux, role: "Auxiliary" }] : []),
          { text: mainSubject.text, role: "Subjek utama" },
          ...(form === "negative" ? [{ text: mainClusters.aux, role: "Auxiliary" }, { text: "not", role: "Negasi" }] : []),
          { text: form === "positive" ? mainClusters.positiveCluster : mainClusters.afterAux, role: "Verb utama" },
          { text: connector, role: pattern === "whetherClause" ? "Penghubung (apakah)" : "Penghubung" },
          { text: clauseSubject.text, role: "Subjek klausa" },
          { text: clauseClusters.positiveCluster, role: "Verb" },
          ...(spec.object ? [{ text: spec.object, role: "Objek" }] : []),
        ],
      },
      en: {
        label: "Noun Clauses",
        instruction: instructionEn,
        rows: [
          { label: "Main clause", detail: mainDetail },
          { label: "Noun clause", detail: clauseDetailEn },
        ],
        explanation: explanationEn,
      },
    },
  };
}
