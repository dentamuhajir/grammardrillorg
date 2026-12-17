import { conjugateNominal, conjugateVerbal, nominalClusters, verbalClusters } from "./engine";
import { FORM_LABELS, MODE_LABELS, TENSE_LABELS } from "./labels";
import type { Mode, Question, SentenceForm, Subject, Tense, Verb } from "./types";

export const AGREEMENT_PATTERNS = [
  { value: "headNoun", label: "Inti subjek + frasa", labelEn: "Head noun + phrase" },
  { value: "indefinite", label: "Everyone / Each of", labelEn: "Everyone / Each of" },
  { value: "numberOf", label: "A number of vs The number of", labelEn: "A number of vs The number of" },
  { value: "eitherOr", label: "Either … or / Neither … nor", labelEn: "Either … or / Neither … nor" },
] as const;

export type AgreementSentencePattern = typeof AGREEMENT_PATTERNS[number]["value"];
export const AGREEMENT_TENSES: Tense[] = ["presentSimple"];
export const AGREEMENT_MODES: Mode[] = ["verbal", "nominal"];
export const AGREEMENT_FORMS: SentenceForm[] = ["positive", "negative", "yesNoQuestion"];

interface AgreementEntry {
  pattern: AgreementSentencePattern;
  mode: "verbal" | "nominal";
  subject: Subject;
  /** Shown as the cue verb ("be" for nominal, base V1 for verbal). */
  verb?: Verb;
  complement?: string;
  /** Restrict negative/question when subject is already negative (e.g. Neither ... nor). */
  positiveOnly?: boolean;
  cueNoteId: string;
  cueNoteEn: string;
  explanationId: string;
  explanationEn: string;
}

const subj = (text: string, number: "singular" | "plural"): Subject => ({
  text,
  person: 3,
  number,
  entity: "person",
});

const verb = (base: string, thirdSingular: string, past: string, participle: string, ing: string, object: string): Verb => ({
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
});

const ENTRIES: readonly AgreementEntry[] = [
  // 1. Head noun vs intervening prepositional / parenthetical phrases
  {
    pattern: "headNoun", mode: "nominal",
    subject: subj("the basket of apples", "singular"),
    complement: "on the table",
    cueNoteId: "Inti subjek adalah “basket” (tunggal), bukan “apples”.",
    cueNoteEn: "The head noun is “basket” (singular), not “apples”.",
    explanationId: "Inti subjeknya adalah “the basket” (tunggal), bukan “apples”, sehingga memakai bentuk tunggal (is).",
    explanationEn: "The head noun is “the basket” (singular), not “apples”, so it takes singular “is”.",
  },
  {
    pattern: "headNoun", mode: "nominal",
    subject: subj("the students in the classroom", "plural"),
    complement: "ready for the test",
    cueNoteId: "Inti subjek adalah “students” (jamak), bukan “classroom”.",
    cueNoteEn: "The head noun is “students” (plural), not “classroom”.",
    explanationId: "Inti subjeknya adalah “the students” (jamak), bukan “classroom”, sehingga memakai bentuk jamak (are).",
    explanationEn: "The head noun is “the students” (plural), not “classroom”, so it takes plural “are”.",
  },
  {
    pattern: "headNoun", mode: "nominal",
    subject: subj("the list of items", "singular"),
    complement: "complete",
    cueNoteId: "Inti subjek adalah “list” (tunggal), bukan “items”.",
    cueNoteEn: "The head noun is “list” (singular), not “items”.",
    explanationId: "Kata inti subjeknya adalah “the list” (tunggal), sehingga memakai “is”.",
    explanationEn: "The head noun is “the list” (singular), so it takes “is”.",
  },
  {
    pattern: "headNoun", mode: "verbal",
    subject: subj("the manager with two assistants", "singular"),
    verb: verb("review", "reviews", "reviewed", "reviewed", "reviewing", "the report"),
    cueNoteId: "Inti subjek adalah “manager” (tunggal); frasa “with two assistants” tidak mengubah jumlah subjek.",
    cueNoteEn: "The head noun is “manager” (singular); “with two assistants” does not make the subject plural.",
    explanationId: "Frasa “with two assistants” hanya keterangan tambahan; kata kerja tetap mengikuti subjek tunggal “the manager” (reviews / does).",
    explanationEn: "“With two assistants” is an intervening phrase; the verb still agrees with singular “the manager” (reviews / does).",
  },
  {
    pattern: "headNoun", mode: "verbal",
    subject: subj("the boxes on the shelf", "plural"),
    verb: verb("contain", "contains", "contained", "contained", "containing", "old records"),
    cueNoteId: "Inti subjek adalah “boxes” (jamak), bukan “shelf”.",
    cueNoteEn: "The head noun is “boxes” (plural), not “shelf”.",
    explanationId: "Kata inti subjeknya adalah “the boxes” (jamak), sehingga memakai bentuk jamak (contain / do).",
    explanationEn: "The head noun is “the boxes” (plural), so it takes plural agreement (contain / do).",
  },
  {
    pattern: "headNoun", mode: "verbal",
    subject: subj("the quality of the photos", "singular"),
    verb: verb("depend", "depends", "depended", "depended", "depending", "on the lighting"),
    cueNoteId: "Inti subjek adalah “quality” (tunggal), bukan “photos”.",
    cueNoteEn: "The head noun is “quality” (singular), not “photos”.",
    explanationId: "Subjek utamanya adalah “the quality” (tunggal), sehingga kata kerja mengikuti bentuk tunggal (depends / does).",
    explanationEn: "The head noun is “the quality” (singular), so the verb takes singular agreement (depends / does).",
  },

  // 2. Indefinite pronouns & Each / Every
  {
    pattern: "indefinite", mode: "nominal",
    subject: subj("everyone in the office", "singular"),
    complement: "busy today",
    cueNoteId: "“Everyone” selalu dianggap subjek tunggal.",
    cueNoteEn: "“Everyone” always takes a singular verb.",
    explanationId: "Indefinite pronoun “everyone” selalu memakai kata kerja tunggal (is).",
    explanationEn: "The indefinite pronoun “everyone” always takes singular “is”.",
  },
  {
    pattern: "indefinite", mode: "nominal",
    subject: subj("each of the rooms", "singular"),
    complement: "clean and bright",
    cueNoteId: "“Each of + plural noun” tetap dianggap tunggal.",
    cueNoteEn: "“Each of + plural noun” takes a singular verb.",
    explanationId: "Subjek inti adalah “each” (masing-masing), sehingga memakai bentuk tunggal (is).",
    explanationEn: "The head is “each”, so it takes singular “is”.",
  },
  {
    pattern: "indefinite", mode: "nominal",
    subject: subj("every member of the team", "singular"),
    complement: "present today",
    cueNoteId: "“Every + noun” selalu dianggap tunggal.",
    cueNoteEn: "“Every + noun” always takes a singular verb.",
    explanationId: "Subjek yang diawali “every” selalu memakai kata kerja tunggal (is).",
    explanationEn: "A subject starting with “every” always takes singular “is”.",
  },
  {
    pattern: "indefinite", mode: "verbal",
    subject: subj("each of the students", "singular"),
    verb: verb("have", "has", "had", "had", "having", "a notebook"),
    cueNoteId: "“Each of + plural noun” memakai kata kerja tunggal.",
    cueNoteEn: "“Each of + plural noun” takes a singular verb.",
    explanationId: "Inti subjeknya adalah “each” (tunggal), sehingga memakai “has” (positif) atau “does” (negatif/tanya).",
    explanationEn: "The head is singular “each”, so use “has” (positive) or “does” (negative/question).",
  },
  {
    pattern: "indefinite", mode: "verbal",
    subject: subj("everyone in the class", "singular"),
    verb: verb("understand", "understands", "understood", "understood", "understanding", "the instructions"),
    cueNoteId: "“Everyone” selalu dianggap subjek tunggal.",
    cueNoteEn: "“Everyone” always takes a singular verb.",
    explanationId: "“Everyone” selalu memakai kata kerja tunggal (understands / does).",
    explanationEn: "“Everyone” always takes singular agreement (understands / does).",
  },
  {
    pattern: "indefinite", mode: "verbal",
    subject: subj("nobody in the room", "singular"),
    verb: verb("know", "knows", "knew", "known", "knowing", "the password"),
    positiveOnly: true,
    cueNoteId: "“Nobody” dianggap subjek tunggal (dan sudah bermakna negatif).",
    cueNoteEn: "“Nobody” takes a singular verb (and already carries negative meaning).",
    explanationId: "“Nobody” adalah indefinite pronoun tunggal, sehingga memakai “knows”.",
    explanationEn: "“Nobody” is a singular indefinite pronoun, so it takes “knows”.",
  },

  // 3. A number of vs The number of
  {
    pattern: "numberOf", mode: "nominal",
    subject: subj("a number of students", "plural"),
    complement: "absent today",
    cueNoteId: "“A number of” berarti “banyak” → subjek jamak.",
    cueNoteEn: "“A number of” means “many” → plural verb.",
    explanationId: "“A number of students” bermakna “banyak siswa” (jamak), sehingga memakai “are”.",
    explanationEn: "“A number of students” means “many students”, so it takes plural “are”.",
  },
  {
    pattern: "numberOf", mode: "nominal",
    subject: subj("the number of applicants", "singular"),
    complement: "very high this year",
    cueNoteId: "“The number of” merujuk pada angka/jumlahnya → subjek tunggal.",
    cueNoteEn: "“The number of” refers to the count itself → singular verb.",
    explanationId: "“The number of applicants” merujuk pada jumlah angkanya (tunggal), sehingga memakai “is”.",
    explanationEn: "“The number of applicants” refers to the figure itself, so it takes singular “is”.",
  },
  {
    pattern: "numberOf", mode: "verbal",
    subject: subj("a number of customers", "plural"),
    verb: verb("prefer", "prefers", "preferred", "preferred", "preferring", "online payment"),
    cueNoteId: "“A number of” berarti “banyak” → subjek jamak.",
    cueNoteEn: "“A number of” means “many” → plural verb.",
    explanationId: "“A number of customers” dianggap jamak, sehingga memakai “prefer” / “do”.",
    explanationEn: "“A number of customers” is plural, so it takes “prefer” / “do”.",
  },
  {
    pattern: "numberOf", mode: "verbal",
    subject: subj("the number of visitors", "singular"),
    verb: verb("grow", "grows", "grew", "grown", "growing", "every month"),
    cueNoteId: "“The number of” merujuk pada angka/jumlahnya → subjek tunggal.",
    cueNoteEn: "“The number of” refers to the count itself → singular verb.",
    explanationId: "“The number of visitors” merujuk pada jumlahnya (tunggal), sehingga memakai “grows” / “does”.",
    explanationEn: "“The number of visitors” refers to the count itself (singular), so it takes “grows” / “does”.",
  },

  // 4. Either ... or / Neither ... nor (proximity rule)
  {
    pattern: "eitherOr", mode: "nominal",
    subject: subj("neither the interns nor the manager", "singular"),
    complement: "available right now",
    positiveOnly: true,
    cueNoteId: "Pada “neither … nor”, verb mengikuti subjek yang lebih dekat dengan verb (“the manager”).",
    cueNoteEn: "With “neither … nor”, the verb agrees with the closer subject (“the manager”).",
    explanationId: "Subjek yang lebih dekat dengan verb adalah “the manager” (tunggal), sehingga memakai “is”.",
    explanationEn: "The closer subject is “the manager” (singular), so it takes “is”.",
  },
  {
    pattern: "eitherOr", mode: "nominal",
    subject: subj("either the teacher or the students", "plural"),
    complement: "in the library",
    cueNoteId: "Pada “either … or”, verb mengikuti subjek yang lebih dekat dengan verb (“the students”).",
    cueNoteEn: "With “either … or”, the verb agrees with the closer subject (“the students”).",
    explanationId: "Subjek yang lebih dekat dengan verb adalah “the students” (jamak), sehingga memakai “are”.",
    explanationEn: "The closer subject is “the students” (plural), so it takes “are”.",
  },
  {
    pattern: "eitherOr", mode: "nominal",
    subject: subj("either the assistants or the director", "singular"),
    complement: "in the meeting room",
    cueNoteId: "Pada “either … or”, verb mengikuti subjek yang lebih dekat dengan verb (“the director”).",
    cueNoteEn: "With “either … or”, the verb agrees with the closer subject (“the director”).",
    explanationId: "Subjek yang lebih dekat dengan verb adalah “the director” (tunggal), sehingga memakai “is”.",
    explanationEn: "The closer subject is “the director” (singular), so it takes “is”.",
  },
  {
    pattern: "eitherOr", mode: "verbal",
    subject: subj("neither the coach nor the players", "plural"),
    verb: verb("expect", "expects", "expected", "expected", "expecting", "an easy match"),
    positiveOnly: true,
    cueNoteId: "Pada “neither … nor”, verb mengikuti subjek yang lebih dekat dengan verb (“the players”).",
    cueNoteEn: "With “neither … nor”, the verb agrees with the closer subject (“the players”).",
    explanationId: "Subjek yang lebih dekat dengan verb adalah “the players” (jamak), sehingga memakai “expect”.",
    explanationEn: "The closer subject is “the players” (plural), so it takes “expect”.",
  },
  {
    pattern: "eitherOr", mode: "verbal",
    subject: subj("either the interns or the lead engineer", "singular"),
    verb: verb("check", "checks", "checked", "checked", "checking", "the server logs"),
    cueNoteId: "Pada “either … or”, verb mengikuti subjek yang lebih dekat dengan verb (“the lead engineer”).",
    cueNoteEn: "With “either … or”, the verb agrees with the closer subject (“the lead engineer”).",
    explanationId: "Subjek yang lebih dekat dengan verb adalah “the lead engineer” (tunggal), sehingga memakai “checks” / “does”.",
    explanationEn: "The closer subject is “the lead engineer” (singular), so it takes “checks” / “does”.",
  },
  {
    pattern: "eitherOr", mode: "verbal",
    subject: subj("either the manager or the staff members", "plural"),
    verb: verb("open", "opens", "opened", "opened", "opening", "the office"),
    cueNoteId: "Pada “either … or”, verb mengikuti subjek yang lebih dekat dengan verb (“the staff members”).",
    cueNoteEn: "With “either … or”, the verb agrees with the closer subject (“the staff members”).",
    explanationId: "Subjek yang lebih dekat dengan verb adalah “the staff members” (jamak), sehingga memakai “open” / “do”.",
    explanationEn: "The closer subject is “the staff members” (plural), so it takes “open” / “do”.",
  },
];

export function agreementPatternLabel(pattern: string | undefined, locale: "id" | "en" = "id"): string {
  const found = AGREEMENT_PATTERNS.find(item => item.value === pattern);
  if (!found) return locale === "en" ? "All patterns" : "Semua pola";
  return locale === "en" ? found.labelEn : found.label;
}

export function buildAgreementQuestion(
  mode: Mode,
  form: SentenceForm,
  pattern: AgreementSentencePattern,
  previousAnswer?: string,
): Question {
  if ((mode !== "verbal" && mode !== "nominal") || !AGREEMENT_FORMS.includes(form)
    || !AGREEMENT_PATTERNS.some(p => p.value === pattern)) {
    throw new RangeError("Unsupported agreement combination");
  }

  const tense: Tense = "presentSimple";
  const candidates = ENTRIES
    .filter(e => e.pattern === pattern && e.mode === mode && (!e.positiveOnly || form === "positive"))
    .map(entry => {
      const comp = entry.complement ? { text: entry.complement, kind: "adjective" as const } : undefined;
      const answer = entry.mode === "nominal"
        ? conjugateNominal(tense, entry.subject, comp!, form)
        : conjugateVerbal(tense, entry.subject, entry.verb!, form);
      return { entry, comp, answer };
    });

  if (!candidates.length) throw new RangeError("Unsupported agreement combination");

  const remaining = candidates.filter(c => c.answer !== previousAnswer);
  const pool = remaining.length ? remaining : candidates;
  const { entry, comp, answer } = pool[Math.floor(Math.random() * pool.length)];

  const patternInfo = AGREEMENT_PATTERNS.find(p => p.value === pattern)!;
  const detailId = `${patternInfo.label} · ${TENSE_LABELS[tense]} · ${MODE_LABELS[mode].replace(/\s*\(.*\)/, "")} · ${FORM_LABELS[form]}`;
  const detailEn = `${patternInfo.labelEn} · ${TENSE_LABELS[tense]} · ${mode === "nominal" ? "Nominal" : "Verbal"} · ${FORM_LABELS[form]}`;

  const analysisParts = entry.mode === "nominal"
    ? (() => {
        const c = nominalClusters(tense, entry.subject, false);
        return [
          ...(form === "yesNoQuestion" ? [{ text: c.aux, role: "Be" }] : []),
          { text: entry.subject.text, role: "Subjek" },
          ...(form === "positive" ? [{ text: c.positiveCluster, role: "Be" }] : []),
          ...(form === "negative" ? [{ text: c.aux, role: "Be" }, { text: "not", role: "Negasi" }] : []),
          { text: entry.complement!, role: "Pelengkap" },
        ];
      })()
    : (() => {
        const c = verbalClusters(tense, entry.subject, entry.verb!);
        return [
          ...(form === "yesNoQuestion" ? [{ text: c.aux, role: "Auxiliary" }] : []),
          { text: entry.subject.text, role: "Subjek" },
          ...(form === "negative" ? [{ text: c.aux, role: "Auxiliary" }, { text: "not", role: "Negasi" }] : []),
          { text: form === "positive" ? c.positiveCluster : c.afterAux, role: "Verb" },
          ...(entry.verb!.object ? [{ text: entry.verb!.object, role: "Objek" }] : []),
        ];
      })();

  const cueParts = entry.mode === "nominal"
    ? [
        { text: entry.subject.text, role: "subject" as const },
        { text: "be", role: "cue" as const },
        { text: entry.complement!, role: "object" as const },
      ]
    : [
        { text: entry.subject.text, role: "subject" as const },
        { text: entry.verb!.base, role: "cue" as const },
        ...(entry.verb!.object ? [{ text: entry.verb!.object, role: "object" as const }] : []),
      ];

  return {
    tense,
    mode,
    form,
    subject: entry.subject,
    verb: entry.verb,
    complement: comp,
    answer,
    focused: {
      label: "Subject–Verb Agreement",
      instruction: `Sesuaikan kata kerja dengan inti subjek. ${entry.cueNoteId}`,
      rows: [{
        label: "Bahan kalimat",
        detail: detailId,
        cues: {
          subject: entry.subject.text,
          verb: entry.mode === "nominal" ? "be" : entry.verb!.base,
          complement: entry.mode === "nominal" ? entry.complement : entry.verb!.object,
          parts: cueParts,
        },
      }],
      explanation: entry.explanationId,
      alternatives: [],
      analysis: { parts: analysisParts },
      en: {
        label: "Subject–Verb Agreement",
        instruction: `Match the verb to the true head of the subject. ${entry.cueNoteEn}`,
        rows: [{ label: "Sentence cues", detail: detailEn }],
        explanation: entry.explanationEn,
      },
    },
  };
}
