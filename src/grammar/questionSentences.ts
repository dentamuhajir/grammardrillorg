import { SUBJECTS } from "./data/subjects";
import { VERBS } from "./data/verbs";
import { conjugateVerbal, verbalClusters } from "./engine";
import { TENSE_LABELS } from "./labels";
import type { Question, Subject, Tense } from "./types";

export const QUESTION_PATTERNS = [
  { value: "questionWhat", label: "What" }, { value: "questionWhere", label: "Where" },
  { value: "questionWhen", label: "When" },
  { value: "questionWhoSubject", label: "Who: subject", labelEn: "Who: subject" },
  { value: "questionWhoObject", label: "Who: object", labelEn: "Who: object" },
  { value: "tagPositive", label: "Positif + tag negatif", labelEn: "Positive + negative tag" },
  { value: "tagNegative", label: "Negatif + tag positif", labelEn: "Negative + positive tag" },
  { value: "indirectWh", label: "Indirect WH (where)", labelEn: "Indirect WH (where)" },
  { value: "indirectYesNo", label: "Indirect Yes/No (whether / if)", labelEn: "Indirect Yes/No (whether / if)" },
] as const;
export type QuestionPattern = typeof QUESTION_PATTERNS[number]["value"];
export const QUESTION_TENSES: Tense[] = ["presentSimple", "pastSimple", "futureSimple"];
type DirectPattern = Exclude<QuestionPattern, "tagPositive" | "tagNegative" | "indirectWh" | "indirectYesNo">;
const actions: Record<DirectPattern, readonly [string, string][]> = {
  questionWhat: [["read", ""], ["buy", ""], ["watch", ""]],
  questionWhere: [["work", ""], ["study", ""], ["read", "the book"]],
  questionWhen: [["leave", "the house"], ["finish", "the project"], ["visit", "the museum"]],
  questionWhoSubject: [["help", "Daniel"], ["call", "Emma"], ["invite", "Maya"]],
  questionWhoObject: [["help", ""], ["call", ""], ["invite", ""]],
};
const subjects = SUBJECTS.filter(s => ["Emma", "Daniel", "she", "they"].includes(s.text));
const whoSubject: Subject = { text: "Who", person: 3, number: "singular", entity: "person" };

export function buildDirectQuestion(tense: Tense, pattern: QuestionPattern, previousAnswer?: string): Question {
  if (!QUESTION_TENSES.includes(tense) || !QUESTION_PATTERNS.some(p => p.value === pattern)) throw new RangeError("Unsupported question pattern");
  if (pattern === "tagPositive" || pattern === "tagNegative") return buildTagQuestion(tense, pattern, previousAnswer);
  if (pattern === "indirectWh" || pattern === "indirectYesNo") return buildIndirectQuestion(tense, pattern, previousAnswer);
  const candidates = actions[pattern].flatMap(([base, object]) => (pattern === "questionWhoSubject" ? [whoSubject] : subjects).map(subject => {
    const source = VERBS.find(v => v.base === base);
    if (!source) throw new Error(`Missing verb: ${base}`);
    const verb = { ...source, object };
    const wh: "What" | "Where" | "When" | "Who" = pattern === "questionWhat" ? "What" : pattern === "questionWhere" ? "Where" : pattern === "questionWhen" ? "When" : "Who";
    const cluster = verbalClusters(tense, subject, verb);
    const answer = pattern === "questionWhoSubject" ? conjugateVerbal(tense, subject, verb, "positive").replace(/\.$/, "?")
      : `${wh} ${cluster.aux} ${subject.text} ${cluster.afterAux}${object ? ` ${object}` : ""}?`;
    return { subject, verb, wh, cluster, answer };
  }));
  const remaining = candidates.filter(c => c.answer !== previousAnswer);
  const pool = remaining.length ? remaining : candidates;
  const { subject, verb, wh, cluster, answer } = pool[Math.floor(Math.random() * pool.length)];
  const description = pattern === "questionWhat" ? ["benda yang menjadi objek", "the thing receiving the action"]
    : pattern === "questionWhere" ? ["tempat kegiatan", "the place of the action"]
    : pattern === "questionWhen" ? ["waktu kegiatan", "the time of the action"]
    : pattern === "questionWhoSubject" ? ["orang yang melakukan tindakan", "the person doing the action"]
    : ["orang yang menerima tindakan", "the person receiving the action"];
  const label = QUESTION_PATTERNS.find(p => p.value === pattern)!.label;
  const detail = `${label} \u00b7 ${TENSE_LABELS[tense]} \u00b7 WH-question`;
  const cues = { subject: pattern === "questionWhoSubject" ? undefined : subject.text, verb: verb.base, complement: verb.object || undefined, wh };
  return { tense, mode: "verbal", form: "whQuestion", subject, verb, whWord: wh === "Who" ? undefined : wh, answer,
    focused: { label: "Question Formation", instruction: `Tanyakan ${description[0]}. Susun pertanyaan sesuai tense pada label.`,
      rows: [{ label: "Bahan kalimat", detail, cues }], alternatives: [],
      explanation: pattern === "questionWhoSubject" ? "Who adalah subjek: gunakan verb sesuai tense tanpa do/does/did." : `Letakkan ${wh} sebelum auxiliary, lalu subjek dan verb dasar.`,
      analysis: { parts: [{ text: wh, role: "Kata tanya" },
        ...(pattern === "questionWhoSubject" ? [{ text: cluster.positiveCluster, role: "Verb" }] : [{ text: cluster.aux, role: "Auxiliary" }, { text: subject.text, role: "Subjek" }, { text: cluster.afterAux, role: "Verb" }]),
        ...(verb.object ? [{ text: verb.object, role: "Objek" }] : [])] },
      en: { label: "Question Formation", instruction: `Ask about ${description[1]}. Build a question using the tense shown.`,
        rows: [{ label: "Sentence cues", detail }], explanation: pattern === "questionWhoSubject" ? "Who is the subject: use the verb in the selected tense without do/does/did." : `Place ${wh} before the auxiliary, then the subject and base verb.` },
    },
  };
}


function buildTagQuestion(tense: Tense, pattern: "tagPositive" | "tagNegative", previousAnswer?: string): Question {
  const people = SUBJECTS.filter(s => ["she", "he", "they", "we"].includes(s.text));
  const sources = VERBS.filter(v => ["work", "study", "read"].includes(v.base));
  const candidates = people.flatMap(subject => sources.map(source => {
    const verb = { ...source, object: source.base === "read" ? "books" : source.base === "study" ? "English" : "here" };
    const cluster = verbalClusters(tense, subject, verb);
    const main = conjugateVerbal(tense, subject, verb, pattern === "tagPositive" ? "positive" : "negative").replace(/\.$/, "");
    const contraction = cluster.aux === "does" ? "doesn't" : cluster.aux === "do" ? "don't" : cluster.aux === "did" ? "didn't" : "won't";
    const tag = pattern === "tagPositive" ? `${contraction} ${subject.text}` : `${cluster.aux} ${subject.text}`;
    return { subject, verb, cluster, main, tag, answer: `${main}, ${tag}?` };
  }));
  const remaining = candidates.filter(c => c.answer !== previousAnswer);
  const pool = remaining.length ? remaining : candidates;
  const { subject, verb, cluster, main, tag, answer } = pool[Math.floor(Math.random() * pool.length)];
  const positive = pattern === "tagPositive";
  const detail = `Question tag \u00b7 ${TENSE_LABELS[tense]} \u00b7 ${positive ? "Positive + negative tag" : "Negative + positive tag"}`;
  return { tense, mode: "verbal", form: "whQuestion", subject, verb, answer,
    focused: { label: "Question Formation", instruction: "Tambahkan question tag yang sesuai pada kalimat. Gunakan auxiliary dan subjek yang cocok.",
      rows: [{ label: "Bahan kalimat", detail, cues: { verb: main, parts: [{ text: main, role: "cue" }] } }],
      alternatives: positive ? [`${main}, ${cluster.aux} ${subject.text} not?`] : [],
      explanation: positive ? `Kalimat positif memakai tag negatif: ${tag}. Auxiliary ${cluster.aux} mengikuti tense dan subjek.`
        : `Kalimat negatif memakai tag positif: ${tag}. Gunakan auxiliary yang sama dan pronoun subjek.`,
      analysis: { parts: [{ text: main, role: "Kalimat utama" }, { text: tag, role: "Question tag" }] },
      en: { label: "Question Formation", instruction: "Add the matching question tag. Use the correct auxiliary and subject.",
        rows: [{ label: "Sentence cues", detail }], explanation: positive ? `A positive statement takes a negative tag: ${tag}. The auxiliary ${cluster.aux} follows the tense and subject.`
          : `A negative statement takes a positive tag: ${tag}. Match the auxiliary and subject pronoun.` },
    },
  };
}


function buildIndirectQuestion(tense: Tense, pattern: "indirectWh" | "indirectYesNo", previousAnswer?: string): Question {
  const candidates = subjects.flatMap(subject => ["work", "study", "read"].map(base => {
    const source = VERBS.find(v => v.base === base)!;
    const object = pattern === "indirectWh" ? (base === "read" ? "the book" : "") : base === "work" ? "here" : base === "study" ? "English" : "the book";
    const verb = { ...source, object };
    const cluster = verbalClusters(tense, subject, verb);
    const intro = pattern === "indirectWh" ? "Can you tell me" : "Do you know";
    const connector = pattern === "indirectWh" ? "where" : "whether";
    const clause = `${subject.text} ${cluster.positiveCluster}${object ? ` ${object}` : ""}`;
    return { subject, verb, cluster, intro, connector, clause, answer: `${intro} ${connector} ${clause}?` };
  }));
  const remaining = candidates.filter(c => c.answer !== previousAnswer);
  const pool = remaining.length ? remaining : candidates;
  const { subject, verb, cluster, intro, connector, clause, answer } = pool[Math.floor(Math.random() * pool.length)];
  const isWh = pattern === "indirectWh";
  const detail = `Indirect ${isWh ? "WH" : "Yes/No"} \u00b7 ${TENSE_LABELS[tense]} (embedded clause)`;
  return { tense, mode: "verbal", form: "whQuestion", subject, verb, answer,
    focused: { label: "Question Formation",
      instruction: isWh ? "Tanyakan tempat secara tidak langsung. Tense pada label berlaku untuk klausa setelah where."
        : "Tanyakan apakah tindakan terjadi secara tidak langsung. Pilih whether atau if; tense berlaku untuk klausa setelahnya.",
      rows: [{ label: "Bahan kalimat", detail, cues: { verb: verb.base, parts: [
        { text: intro, role: "cue" }, { text: isWh ? "where" : "whether / if", role: "cue" },
        { text: subject.text, role: "subject" }, { text: verb.base, role: "cue" },
        ...(verb.object ? [{ text: verb.object, role: "object" as const }] : []),
      ] } }],
      alternatives: isWh ? [] : [`${intro} if ${clause}?`],
      explanation: `Setelah ${connector}, gunakan urutan subjek + verb (${clause}), tanpa membalik auxiliary seperti pertanyaan langsung.`,
      analysis: { parts: [{ text: intro, role: "Pembuka pertanyaan" }, { text: connector, role: "Penghubung" },
        { text: subject.text, role: "Subjek" }, { text: cluster.positiveCluster, role: "Verb" },
        ...(verb.object ? [{ text: verb.object, role: "Pelengkap" }] : [])] },
      en: { label: "Question Formation", instruction: isWh ? "Ask about the place indirectly. The tense shown applies to the clause after where."
        : "Ask indirectly whether the action happens. Choose whether or if; the tense applies to the following clause.",
        rows: [{ label: "Sentence cues", detail }],
        explanation: `After ${connector}, use subject + verb (${clause}); do not invert the auxiliary as in a direct question.` },
    },
  };
}
