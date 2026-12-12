import { conjugatePassive, conjugateVerbal, passiveClusters, verbalClusters } from "./engine";
import { FORM_LABELS, TENSE_LABELS } from "./labels";
import type { Question, SentenceForm, Subject, Tense, Verb } from "./types";
import type { Locale } from "../i18n";

export const PASSIVE_VOICE_PATTERNS = [
  { value: "corePassive", label: "Pasif dasar (be + V3)", labelEn: "Core passive (be + V3)" },
  { value: "modalPassive", label: "Modal passive (modal + be + V3)", labelEn: "Modal passive (modal + be + V3)" },
  { value: "getPassive", label: "Get-passive (kejadian)", labelEn: "Get-passive (events)" },
  { value: "reportingPassive", label: "Reporting passive (It is said / to V1)", labelEn: "Reporting passive (It is said / to V1)" },
] as const;
export type PassiveVoicePattern = typeof PASSIVE_VOICE_PATTERNS[number]["value"];

export function passiveVoicePatternLabel(value: string | undefined, locale: Locale = "id"): string {
  const found = PASSIVE_VOICE_PATTERNS.find(p => p.value === value);
  if (!found) return locale === "en" ? "All patterns" : "Semua pola";
  return locale === "en" ? found.labelEn : found.label;
}

export const PASSIVE_VOICE_TENSES: Tense[] = [
  "presentSimple", "pastSimple", "futureSimple", "presentContinuous", "presentPerfect",
];
export const PASSIVE_VOICE_FORMS: SentenceForm[] = ["positive", "negative", "yesNoQuestion"];

export function passiveVoiceTensesForPattern(pattern?: string): Tense[] {
  if (pattern === "modalPassive") return ["presentSimple"];
  if (pattern === "getPassive") return ["presentSimple", "pastSimple", "futureSimple"];
  if (pattern === "reportingPassive") return ["presentSimple", "pastSimple"];
  return [...PASSIVE_VOICE_TENSES];
}

export function passiveVoiceFormsForPattern(pattern?: string): SentenceForm[] {
  if (pattern === "reportingPassive") return ["positive"];
  return [...PASSIVE_VOICE_FORMS];
}

const makeVerb = (base: string, thirdSingular: string, past: string, participle: string, ing: string, object = ""): Verb => ({
  base, thirdSingular, past, participle, ing, object,
  transitive: true, stative: false, objectNumber: "singular", oddPassive: false,
});

const sub = (text: string, number: "singular" | "plural" = "singular"): Subject => ({
  text, person: 3, number, entity: "thing",
});

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const coreItems: readonly { subject: Subject; verb: Verb; tail?: string }[] = [
  { subject: sub("the room"), verb: makeVerb("clean", "cleans", "cleaned", "cleaned", "cleaning", "the room") },
  { subject: sub("the report"), verb: makeVerb("check", "checks", "checked", "checked", "checking", "the report") },
  { subject: sub("the bridge"), verb: makeVerb("repair", "repairs", "repaired", "repaired", "repairing", "the bridge") },
  { subject: sub("the emails", "plural"), verb: makeVerb("send", "sends", "sent", "sent", "sending", "the emails") },
  { subject: sub("the packages", "plural"), verb: makeVerb("deliver", "delivers", "delivered", "delivered", "delivering", "the packages") },
  { subject: sub("the doors", "plural"), verb: makeVerb("lock", "locks", "locked", "locked", "locking", "the doors") },
];

interface ModalPassiveItem {
  subject: Subject;
  modal: "must" | "should" | "can";
  verb: Verb;
  tail: string;
}

const modalItems: readonly ModalPassiveItem[] = [
  { subject: sub("the report"), modal: "must", verb: makeVerb("send", "sends", "sent", "sent", "sending", "the report"), tail: "today" },
  { subject: sub("this form"), modal: "should", verb: makeVerb("sign", "signs", "signed", "signed", "signing", "this form"), tail: "before Friday" },
  { subject: sub("the files", "plural"), modal: "can", verb: makeVerb("share", "shares", "shared", "shared", "sharing", "the files"), tail: "online" },
  { subject: sub("the rules", "plural"), modal: "must", verb: makeVerb("follow", "follows", "followed", "followed", "following", "the rules"), tail: "carefully" },
  { subject: sub("the rooms", "plural"), modal: "should", verb: makeVerb("clean", "cleans", "cleaned", "cleaned", "cleaning", "the rooms"), tail: "every evening" },
];

interface GetPassiveItem {
  subject: Subject;
  participle: string;
  verbBase: string;
}

const getPassiveItems: readonly GetPassiveItem[] = [
  { subject: sub("the window"), verbBase: "break", participle: "broken" },
  { subject: sub("the package"), verbBase: "damage", participle: "damaged" },
  { subject: sub("the bike"), verbBase: "repair", participle: "repaired" },
  { subject: sub("the letters", "plural"), verbBase: "deliver", participle: "delivered" },
  { subject: sub("the flight"), verbBase: "delay", participle: "delayed" },
];

interface ReportingPassiveItem {
  tense: "presentSimple" | "pastSimple";
  style: "itThat" | "subjectTo";
  subject: Subject;
  be: "is" | "was";
  reportingVerb: string;
  reportingBase: string;
  clauseOrInfinitive: string;
  cueParts: { text: string; role: "subject" | "cue" | "object" }[];
}

const reportingItems: readonly ReportingPassiveItem[] = [
  {
    tense: "presentSimple", style: "itThat", subject: sub("It"), be: "is",
    reportingVerb: "believed", reportingBase: "believe", clauseOrInfinitive: "that the bridge is safe",
    cueParts: [{ text: "It + be", role: "cue" }, { text: "believe (V3)", role: "cue" }, { text: "that the bridge is safe", role: "object" }],
  },
  {
    tense: "presentSimple", style: "itThat", subject: sub("It"), be: "is",
    reportingVerb: "known", reportingBase: "know", clauseOrInfinitive: "that the museum opens early",
    cueParts: [{ text: "It + be", role: "cue" }, { text: "know (V3)", role: "cue" }, { text: "that the museum opens early", role: "object" }],
  },
  {
    tense: "pastSimple", style: "itThat", subject: sub("It"), be: "was",
    reportingVerb: "reported", reportingBase: "report", clauseOrInfinitive: "that the flight was delayed",
    cueParts: [{ text: "It + be", role: "cue" }, { text: "report (V3)", role: "cue" }, { text: "that the flight was delayed", role: "object" }],
  },
  {
    tense: "pastSimple", style: "itThat", subject: sub("It"), be: "was",
    reportingVerb: "said", reportingBase: "say", clauseOrInfinitive: "that the shop closed early",
    cueParts: [{ text: "It + be", role: "cue" }, { text: "say (V3)", role: "cue" }, { text: "that the shop closed early", role: "object" }],
  },
  {
    tense: "presentSimple", style: "subjectTo", subject: sub("the team"), be: "is",
    reportingVerb: "expected", reportingBase: "expect", clauseOrInfinitive: "to finish early",
    cueParts: [{ text: "the team", role: "subject" }, { text: "expect (passive)", role: "cue" }, { text: "to finish early", role: "object" }],
  },
  {
    tense: "presentSimple", style: "subjectTo", subject: sub("the museum"), be: "is",
    reportingVerb: "known", reportingBase: "know", clauseOrInfinitive: "to open at nine",
    cueParts: [{ text: "the museum", role: "subject" }, { text: "know (passive)", role: "cue" }, { text: "to open at nine", role: "object" }],
  },
  {
    tense: "pastSimple", style: "subjectTo", subject: sub("the project"), be: "was",
    reportingVerb: "expected", reportingBase: "expect", clauseOrInfinitive: "to end in May",
    cueParts: [{ text: "the project", role: "subject" }, { text: "expect (passive)", role: "cue" }, { text: "to end in May", role: "object" }],
  },
  {
    tense: "pastSimple", style: "subjectTo", subject: { text: "she", person: 3, number: "singular", entity: "person" }, be: "was",
    reportingVerb: "believed", reportingBase: "believe", clauseOrInfinitive: "to live nearby",
    cueParts: [{ text: "she", role: "subject" }, { text: "believe (passive)", role: "cue" }, { text: "to live nearby", role: "object" }],
  },
];

const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

export function buildPassiveVoiceQuestion(
  tense: Tense,
  form: SentenceForm,
  pattern: PassiveVoicePattern,
  previousAnswer?: string,
): Question {
  if (!passiveVoiceTensesForPattern(pattern).includes(tense) || !passiveVoiceFormsForPattern(pattern).includes(form)) {
    throw new RangeError("Unsupported passiveVoice combination");
  }
  const detail = `${TENSE_LABELS[tense]} · ${FORM_LABELS[form]}`;

  if (pattern === "corePassive") {
    const candidates = coreItems.map(item => ({
      item,
      answer: conjugatePassive(tense, item.subject, item.verb, form, item.tail ? { tail: item.tail } : {}),
    }));
    const remaining = candidates.filter(c => c.answer !== previousAnswer);
    const { item, answer } = pick(remaining.length ? remaining : candidates);
    const clusters = passiveClusters(tense, item.subject);
    const parts = form === "positive"
      ? [{ text: item.subject.text, role: "Subjek penerima" }, { text: clusters.positiveCluster, role: "Be / auxiliary" }, { text: item.verb.participle, role: "Verb V3" }]
      : form === "negative"
        ? [{ text: item.subject.text, role: "Subjek penerima" }, { text: clusters.aux, role: "Be / auxiliary" }, { text: "not", role: "Negasi" }, ...(clusters.afterAux ? [{ text: clusters.afterAux, role: "Be" }] : []), { text: item.verb.participle, role: "Verb V3" }]
        : [{ text: clusters.aux, role: "Be / auxiliary" }, { text: item.subject.text, role: "Subjek penerima" }, ...(clusters.afterAux ? [{ text: clusters.afterAux, role: "Be" }] : []), { text: item.verb.participle, role: "Verb V3" }];

    return {
      tense, mode: "passive", form, subject: item.subject, verb: item.verb, answer,
      focused: {
        label: "Passive Voice",
        pattern,
        instruction: "Susun kalimat pasif (Subjek penerima + be sesuai tense & jumlah + V3) tanpa perlu menyebut pelaku.",
        rows: [{
          label: "Bahan kalimat",
          detail: `Be + V3 · ${detail}`,
          cues: { subject: item.subject.text, verb: `${item.verb.base} (passive)` },
        }],
        explanation: `Kalimat pasif memakai be sesuai tense dan jumlah subjek (${item.subject.text}), diikuti V3 (${item.verb.participle}).`,
        alternatives: [],
        analysis: { parts },
        en: {
          label: "Passive Voice",
          instruction: "Build a passive sentence (receiver subject + tense-matched be + V3) without naming the doer.",
          rows: [{ label: "Sentence cues", detail: `Be + V3 · ${detail}` }],
          explanation: `Passive voice matches “be” to the tense and subject number (${item.subject.text}), followed by V3 (${item.verb.participle}).`,
        },
      },
    };
  }

  if (pattern === "modalPassive") {
    const candidates = modalItems.map(item => {
      const answer = form === "positive"
        ? `${cap(item.subject.text)} ${item.modal} be ${item.verb.participle} ${item.tail}.`
        : form === "negative"
          ? `${cap(item.subject.text)} ${item.modal === "can" ? "cannot" : `${item.modal} not`} be ${item.verb.participle} ${item.tail}.`
          : `${cap(item.modal)} ${item.subject.text} be ${item.verb.participle} ${item.tail}?`;
      const alternatives = form === "negative" && item.modal === "can"
        ? [`${cap(item.subject.text)} can not be ${item.verb.participle} ${item.tail}.`, `${cap(item.subject.text)} can't be ${item.verb.participle} ${item.tail}.`]
        : [];
      return { item, answer, alternatives };
    });
    const remaining = candidates.filter(c => c.answer !== previousAnswer);
    const { item, answer, alternatives } = pick(remaining.length ? remaining : candidates);
    const parts = form === "positive"
      ? [{ text: item.subject.text, role: "Subjek penerima" }, { text: item.modal, role: "Modal" }, { text: "be", role: "Be" }, { text: item.verb.participle, role: "Verb V3" }, { text: item.tail, role: "Keterangan" }]
      : form === "negative"
        ? [{ text: item.subject.text, role: "Subjek penerima" }, { text: item.modal, role: "Modal" }, { text: "not", role: "Negasi" }, { text: "be", role: "Be" }, { text: item.verb.participle, role: "Verb V3" }, { text: item.tail, role: "Keterangan" }]
        : [{ text: item.modal, role: "Modal" }, { text: item.subject.text, role: "Subjek penerima" }, { text: "be", role: "Be" }, { text: item.verb.participle, role: "Verb V3" }, { text: item.tail, role: "Keterangan" }];

    return {
      tense, mode: "passive", form, subject: item.subject, verb: item.verb, answer,
      focused: {
        label: "Passive Voice · Modal",
        pattern,
        instruction: "Susun modal passive dengan pola: modal + be + V3 (tetap pakai be, bukan is/are).",
        rows: [{
          label: "Bahan kalimat",
          detail: `Modal passive · ${FORM_LABELS[form]}`,
          cues: { subject: item.subject.text, modal: item.modal, verb: `${item.verb.base} (passive)`, time: item.tail },
        }],
        explanation: `Setelah modal (${item.modal}), pasif selalu memakai bentuk dasar "be" diikuti V3 (${item.modal} be ${item.verb.participle}).`,
        alternatives,
        analysis: { parts },
        en: {
          label: "Passive Voice · Modal",
          instruction: "Build a modal passive using: modal + be + V3 (always base “be”, never is/are).",
          rows: [{ label: "Sentence cues", detail: `Modal passive · ${FORM_LABELS[form]}` }],
          explanation: `After a modal (${item.modal}), passive voice always uses base “be” + V3 (${item.modal} be ${item.verb.participle}).`,
        },
      },
    };
  }

  if (pattern === "getPassive") {
    const candidates = getPassiveItems.map(item => {
      const getVerb = makeVerb("get", "gets", "got", "gotten", "getting", item.participle);
      return {
        item,
        getVerb,
        answer: conjugateVerbal(tense, item.subject, getVerb, form),
      };
    });
    const remaining = candidates.filter(c => c.answer !== previousAnswer);
    const { item, getVerb, answer } = pick(remaining.length ? remaining : candidates);
    const clusters = verbalClusters(tense, item.subject, getVerb);
    const parts = form === "positive"
      ? [{ text: item.subject.text, role: "Subjek penerima" }, { text: clusters.positiveCluster, role: "Get (sesuai tense)" }, { text: item.participle, role: "Verb V3" }]
      : form === "negative"
        ? [{ text: item.subject.text, role: "Subjek penerima" }, { text: clusters.aux, role: "Auxiliary" }, { text: "not", role: "Negasi" }, { text: clusters.afterAux, role: "Get" }, { text: item.participle, role: "Verb V3" }]
        : [{ text: clusters.aux, role: "Auxiliary" }, { text: item.subject.text, role: "Subjek penerima" }, { text: clusters.afterAux, role: "Get" }, { text: item.participle, role: "Verb V3" }];

    return {
      tense, mode: "passive", form, subject: item.subject, verb: getVerb, answer,
      focused: {
        label: "Passive Voice · Get-passive",
        pattern,
        instruction: "Susun get-passive (get berubah mengikuti tense + V3). Pada bentuk negatif dan pertanyaan, gunakan auxiliary do/does/did/will.",
        rows: [{
          label: "Bahan kalimat",
          detail: `Get-passive · ${detail}`,
          cues: {
            subject: item.subject.text,
            verb: "get",
            parts: [
              { text: item.subject.text, role: "subject" },
              { text: "get", role: "cue" },
              { text: `${item.verbBase} (V3)`, role: "cue" },
            ],
          },
        }],
        explanation: `Get-passive menyoroti kejadian atau perubahan (${item.subject.text} + get sesuai tense + ${item.participle}).`,
        alternatives: [],
        analysis: { parts },
        en: {
          label: "Passive Voice · Get-passive",
          instruction: "Build a get-passive (conjugate “get” for the tense + V3). Use do/does/did/will for negatives and questions.",
          rows: [{ label: "Sentence cues", detail: `Get-passive · ${detail}` }],
          explanation: `Get-passive highlights an event or change (${item.subject.text} + conjugated get + ${item.participle}).`,
        },
      },
    };
  }

  // reportingPassive
  const candidates = reportingItems.filter(item => item.tense === tense).map(item => ({
    item,
    answer: `${cap(item.subject.text)} ${item.be} ${item.reportingVerb} ${item.clauseOrInfinitive}.`,
  }));
  const remaining = candidates.filter(c => c.answer !== previousAnswer);
  const { item, answer } = pick(remaining.length ? remaining : candidates);
  return {
    tense, mode: "passive", form: "positive", subject: item.subject,
    verb: makeVerb(item.reportingBase, item.reportingBase, item.reportingVerb, item.reportingVerb, item.reportingBase),
    answer,
    focused: {
      label: "Passive Voice · Reporting",
      pattern,
      instruction: item.style === "itThat"
        ? "Susun reporting passive dengan pola: It + be + V3 (said/believed/known/reported) + that-clause."
        : "Susun reporting passive dengan pola: Subjek + be + V3 (expected/known/believed) + to V1.",
      rows: [{
        label: "Bahan kalimat",
        detail: `Reporting passive · ${detail}`,
        cues: {
          subject: item.subject.text,
          verb: item.reportingBase,
          parts: item.cueParts,
        },
      }],
      explanation: item.style === "itThat"
        ? `Reporting passive impersonal memakai pola It ${item.be} ${item.reportingVerb} ${item.clauseOrInfinitive}.`
        : `Reporting passive dengan subjek langsung memakai pola ${cap(item.subject.text)} ${item.be} ${item.reportingVerb} ${item.clauseOrInfinitive}.`,
      alternatives: [],
      analysis: {
        parts: [
          { text: item.subject.text, role: item.style === "itThat" ? "Subjek pengantar" : "Subjek" },
          { text: item.be, role: "Be" },
          { text: item.reportingVerb, role: "Reporting verb (V3)" },
          { text: item.clauseOrInfinitive, role: item.style === "itThat" ? "That-clause" : "To-infinitive" },
        ],
      },
      en: {
        label: "Passive Voice · Reporting",
        instruction: item.style === "itThat"
          ? "Build an impersonal reporting passive: It + be + V3 (said/believed/known/reported) + that-clause."
          : "Build a personal reporting passive: Subject + be + V3 (expected/known/believed) + to V1.",
        rows: [{ label: "Sentence cues", detail: `Reporting passive · ${detail}` }],
        explanation: item.style === "itThat"
          ? `Impersonal reporting passive uses: It ${item.be} ${item.reportingVerb} ${item.clauseOrInfinitive}.`
          : `Personal reporting passive uses: ${cap(item.subject.text)} ${item.be} ${item.reportingVerb} ${item.clauseOrInfinitive}.`,
      },
    },
  };
}
