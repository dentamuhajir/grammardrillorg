import { SUBJECTS } from "./data/subjects";
import { conjugateNominal, conjugateVerbal, nominalClusters, verbalClusters } from "./engine";
import { FORM_LABELS, MODE_LABELS, TENSE_LABELS } from "./labels";
import type { ClauseCues, Mode, Question, SentenceForm, Subject, Tense } from "./types";
import type { BasicsTopicGuide } from "./basics/engine";
import { GERUND_GUIDE_VISUALS } from "./basics/guideVisuals";
import { GERUND_GUIDE_VISUALS_EN } from "./basics/guideVisualsEn";
import { GERUND_FAMILIES, GERUND_PATTERNS, GERUND_TEMPLATES, gerundVerb,
  type Activity, type GerundFamily, type GerundPattern, type GerundTemplate, type NonfiniteShape } from "./gerundSentenceData";
import {
  GERUND_FAMILIES_EN,
  GERUND_PATTERN_CONTEXT_EN,
  GERUND_PATTERNS_EN,
  GERUND_TEMPLATE_CONTEXT_EN,
  GERUND_TEMPLATE_INSTRUCTION_EN,
} from "./gerundSentenceEn";
import type { Locale } from "../i18n";
export { GERUND_FAMILIES, GERUND_PATTERNS, GERUND_TEMPLATES, gerundVerb };
export type { GerundFamily, GerundPattern };

export const GERUND_TENSES: Tense[] = ["presentSimple", "pastSimple", "futureSimple", "presentPerfect"];
export const GERUND_FORMS: SentenceForm[] = ["positive", "negative", "yesNoQuestion", "whQuestion"];
const subjects = SUBJECTS.filter(s => ["I", "you", "we", "they", "he", "she", "Emma", "the students"].includes(s.text));
const join = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(" ");

export interface GerundSelection { focusPattern?: string; gerundFamily?: GerundFamily }
export function gerundPatterns(selection: GerundSelection = {}) {
  return GERUND_PATTERNS.filter(p => (!selection.focusPattern || p.value === selection.focusPattern)
    && (!selection.gerundFamily || p.family === selection.gerundFamily));
}
export function supportsGerund(pattern?: string): boolean { return gerundPatterns({ focusPattern: pattern }).length > 0; }
export function gerundPatternLabel(pattern?: string, locale: Locale = "id"): string {
  const found = GERUND_PATTERNS.find(p => p.value === pattern);
  if (!found) return locale === "en" ? "All patterns" : "Semua pola";
  return locale === "en" ? GERUND_PATTERNS_EN[found.value].label : found.label;
}
export function gerundFamilyInfo(family: GerundFamily, locale: Locale = "id") {
  const base = GERUND_FAMILIES.find(f => f.value === family)!;
  return locale === "en" ? { ...base, ...GERUND_FAMILIES_EN[family] } : base;
}
export function gerundPatternRule(pattern: GerundPattern, locale: Locale = "id"): string {
  return locale === "en" ? GERUND_PATTERNS_EN[pattern].rule : GERUND_PATTERNS.find(p => p.value === pattern)!.rule;
}
export interface GerundCombination { tense: Tense; mode: Mode; form: SentenceForm; gerundPattern: GerundPattern; gerundVariant: string }
export function gerundCombinations(selection: GerundSelection = {}): GerundCombination[] {
  return gerundPatterns(selection).flatMap(pattern => GERUND_TEMPLATES[pattern.value].flatMap(template =>
    (template.tenses ?? GERUND_TENSES).flatMap(tense => (template.forms ?? GERUND_FORMS).map(form => ({
      tense, mode: template.main === "be" ? "nominal" as const : "verbal" as const, form,
      gerundPattern: pattern.value, gerundVariant: template.id,
    })))));
}
export function gerundGuide(selection: GerundSelection = {}, locale: Locale = "id"): BasicsTopicGuide {
  const en = locale === "en";
  const patterns = gerundPatterns(selection);
  const visualKeys: Partial<Record<GerundPattern, string>> = { enjoy: "verbGerund", avoid: "verbGerund", verbGerund: "verbGerund",
    gerundSubject: "subject", prepositionGerund: "preposition", prepositionalTo: "twoTo", want: "verbInfinitive",
    verbInfinitive: "verbInfinitive", objectInfinitive: "person", purposeInfinitive: "purpose", adjectiveInfinitive: "adjective",
    complementInfinitive: "responsibility", bothForms: "both", stopMeaning: "stop", rememberMeaning: "remember", tryMeaning: "try" };
  const visuals = en ? GERUND_GUIDE_VISUALS_EN : GERUND_GUIDE_VISUALS;
  return {
    summary: en
      ? "Choose the verb form based on its grammatical role, the preceding word pattern, and context. Tense and sentence form apply to the main predicate."
      : "Tentukan bentuk kegiatan dari fungsi, pola kata sebelumnya, dan konteks makna. Tense dan bentuk kalimat berlaku pada predikat utama. Bentuk lanjutan memiliki petunjuk tersendiri.",
    rules: patterns.map(p => {
      const label = en ? GERUND_PATTERNS_EN[p.value].label : p.label;
      const rule = en ? GERUND_PATTERNS_EN[p.value].rule : p.rule;
      return {
        label,
        detail: rule,
        pattern: p.value,
        visual: visuals[visualKeys[p.value] ?? ""] ?? {
          formulaLabel: en ? "Pattern" : "Pola",
          formula: [{ text: label }],
          examples: [{ status: "correct", tokens: [{ text: p.example }], note: rule }],
        },
      };
    }),
    examples: [
      en ? "Reading is useful. (Gerund as subject)" : "Reading is useful. (Gerund sebagai subjek)",
      en ? "She is reading. (Continuous: action in progress)" : "She is reading. (Continuous: kegiatan sedang berlangsung)",
      ...patterns.slice(0, 4).map(p => p.example),
    ],
  };
}
export function nonfinite(base: string, shape: NonfiniteShape): string {
  const v = gerundVerb(base);
  switch (shape) {
    case "ing": return v.ing;
    case "to": return `to ${v.base}`;
    case "notIng": return `not ${v.ing}`;
    case "notTo": return `not to ${v.base}`;
    case "passiveIng": return `being ${v.participle}`;
    case "passiveTo": return `to be ${v.participle}`;
    case "perfectIng": return `having ${v.participle}`;
    case "perfectTo": return `to have ${v.participle}`;
    case "continuousTo": return `to be ${v.ing}`;
    case "perfectPassiveIng": return `having been ${v.participle}`;
    case "perfectPassiveTo": return `to have been ${v.participle}`;
  }
}
const roleFor = (shape: NonfiniteShape) => ["ing", "notIng", "passiveIng", "perfectIng", "perfectPassiveIng"].includes(shape)
  ? "Gerund: kegiatan" : "To-infinitive: kegiatan";
const activityText = (a: Activity, shape: NonfiniteShape) => join(nonfinite(a.base, shape), a.object, a.time);

function compatibleSubject(template: GerundTemplate, activity: Activity, subject: Subject): boolean {
  // These frames teach object pronouns, not reflexives. Avoid "I ask me" and
  // "you look forward to meeting you" while retaining compatible people.
  const conflicts: Record<string, string[]> = { me: ["I", "we"], you: ["you"], him: ["he"], her: ["she"],
    us: ["I", "we"], them: ["they", "the students"] };
  const objects = [...(template.before ?? []).filter(p => p.role === "Objek orang").map(p => p.text),
    activity.object?.match(/^(?:from |with |to )?(me|you|him|her|us|them)(?:\s|$)/)?.[1]];
  return objects.every(object => !object || !conflicts[object]?.includes(subject.text));
}

/** Dedicated construction engine; the shared renderer still owns agreement. */
export function buildGerundQuestion(tense: Tense, form: SentenceForm, pattern?: string, previousAnswer?: string,
  options: { mode?: Mode; family?: GerundFamily; variant?: string } = {}): Question {
  const compatible = gerundCombinations({ focusPattern: pattern, gerundFamily: options.family }).filter(c =>
    c.tense === tense && c.form === form && (!options.mode || c.mode === options.mode)
    && (!options.variant || c.gerundVariant === options.variant));
  if (!compatible.length) throw new RangeError("Unsupported gerund/infinitive combination");
  const construction = compatible[Math.floor(Math.random() * compatible.length)];
  const template = GERUND_TEMPLATES[construction.gerundPattern].find(t => t.id === construction.gerundVariant)!;
  // Preserve the original subject-first vocabulary ordering for existing drills.
  const candidates = template.subjectActivity ? template.activities.map(activity => renderQuestion(construction, template, activity,
    { text: activityText(activity, template.shape), person: 3, number: "singular", entity: "thing" }))
    : (template.subjects ?? subjects).flatMap(subject => template.activities.filter(activity => compatibleSubject(template, activity, subject))
      .map(activity => renderQuestion(construction, template, activity, subject)));
  const remaining = candidates.filter(q => q.answer !== previousAnswer);
  const pool = remaining.length ? remaining : candidates;
  return pool[Math.floor(Math.random() * pool.length)];
}

function renderQuestion(c: GerundCombination, template: GerundTemplate, activity: Activity, subject: Subject): Question {
  const { tense, form, mode, gerundPattern: pattern } = c;
  const metadata = GERUND_PATTERNS.find(p => p.value === pattern)!;
  const subjectActivity = Boolean(template.subjectActivity);
  const secondary = nonfinite(activity.base, template.shape);
  const prefix = join(...(template.before ?? []).map(p => p.text));
  const tail = subjectActivity ? prefix : join(prefix, activityText(activity, template.shape));
  const whWord = form === "whQuestion" ? "Why" as const : undefined;
  const verb = template.main === "be" ? undefined : { ...gerundVerb(template.main), object: tail };
  const modal = template.main.startsWith("would ");
  const modalVerb = template.main.slice("would ".length);
  const render = (content: string): string => {
    if (modal) {
      const body = form === "positive" ? `${subject.text} would ${modalVerb} ${content}`
        : form === "negative" ? `${subject.text} would not ${modalVerb} ${content}`
        : `${whWord ? `${whWord} ` : ""}would ${subject.text} ${modalVerb} ${content}`;
      return body[0].toUpperCase() + body.slice(1) + (form === "positive" || form === "negative" ? "." : "?");
    }
    return mode === "nominal" ? conjugateNominal(tense, subject, { text: content, kind: "adjective" }, form, { wh: whWord })
      : conjugateVerbal(tense, subject, { ...verb!, object: content }, form, { wh: whWord });
  };
  const answer = render(tail);
  const alternatives = subjectActivity ? [] : (template.alternatives ?? []).map(shape => render(join(prefix, activityText(activity, shape))));
  if (template.shape === "notTo") alternatives.push(render(join(prefix, `to not ${activity.base}`, activity.object, activity.time)));
  if (pattern === "purposeInfinitive") {
    alternatives.push(render(join(prefix, `in order ${secondary}`, activity.object, activity.time)));
    if (form === "positive" || form === "negative") {
      const main = render(prefix).slice(0, -1);
      const fronted = activityText(activity, template.shape);
      alternatives.push(`${fronted[0].toUpperCase()}${fronted.slice(1)}, ${main.startsWith("I ") ? main : main[0].toLowerCase() + main.slice(1)}.`);
    }
  }
  const clusters = modal ? { positiveCluster: template.main, aux: "would", afterAux: modalVerb }
    : mode === "nominal" ? nominalClusters(tense, subject, false) : verbalClusters(tense, subject, verb!);
  type Part = NonNullable<NonNullable<Question["focused"]>["analysis"]>["parts"][number];
  const subjectPart: Part = { text: subject.text, role: subjectActivity ? `${roleFor(template.shape).split(":")[0]}: subjek kegiatan` : "Subjek" };
  const parts: Part[] = form === "positive" ? [subjectPart, { text: clusters.positiveCluster, role: "Verb utama" }]
    : form === "negative" ? [subjectPart, { text: clusters.aux, role: "Auxiliary" }, { text: "not", role: "Negasi verb utama" }, { text: clusters.afterAux, role: "Verb utama" }]
    : [...(whWord ? [{ text: whWord, role: "Kata tanya" }] : []), { text: clusters.aux, role: "Auxiliary" }, subjectPart, { text: clusters.afterAux, role: "Verb utama" }];
  parts.push(...(template.before ?? []).map(p => ({ text: p.text, role: p.role })));
  if (!subjectActivity) parts.push({ text: secondary, role: roleFor(template.shape),
    alternatives: [...(template.alternatives ?? []).map(shape => nonfinite(activity.base, shape)),
      ...(template.shape === "notTo" ? [`to not ${activity.base}`] : [])] },
    ...(activity.object ? [{ text: activity.object, role: "Pelengkap kegiatan" }] : []),
    ...(activity.time ? [{ text: activity.time, role: "Keterangan waktu kegiatan" }] : []));
  const cueParts: NonNullable<ClauseCues["parts"]> = [
    ...(whWord ? [{ text: whWord, role: "wh" as const }] : []),
    ...(subjectActivity ? [{ text: activity.base, role: "cue" as const },
      ...(activity.object ? [{ text: activity.object, role: "object" as const }] : []),
      ...(activity.time ? [{ text: activity.time, role: "time" as const }] : [])] : [{ text: subject.text, role: "subject" as const }]),
    { text: template.main, role: "cue" },
    ...(template.before ?? []).map(p => ({ text: p.cue ?? p.text, role: "object" as const })),
    ...(!subjectActivity ? [{ text: activity.base, role: "cue" as const },
      ...(activity.object ? [{ text: activity.object, role: "object" as const }] : []),
      ...(activity.time ? [{ text: activity.time, role: "time" as const }] : [])] : []),
  ];
  const detail = `${TENSE_LABELS[tense]} · ${MODE_LABELS[mode].split(" (")[0]} · ${FORM_LABELS[form]}${modal ? ` · ${template.main}` : ""}`;
  const cues: ClauseCues = { subject: subjectActivity ? activity.base : subject.text, verb: template.main,
    secondaryVerb: subjectActivity ? undefined : activity.base, complement: activity.object, time: activity.time, parts: cueParts };
  const rows = template.splitPurpose ? [
    { label: "Tindakan utama", detail, cues: { verb: template.main, parts: cueParts.slice(0, cueParts.length - (activity.object ? 2 : 1)) } },
    { label: "Tujuan", detail: "Pelaku sama dengan subjek tindakan utama · gunakan to-infinitive", cues: { verb: activity.base, complement: activity.object } },
  ] : [{ label: "Bahan kalimat", detail, cues }];
  const explanation = `${metadata.rule} ${subjectActivity ? "Bentuk subjek kegiatan mengikuti instruksi; perubahan tense ada pada predikat utama."
    : `${template.main} ${secondary}. Tense dan bentuk berlaku pada verb utama; bentuk kegiatan mengikuti pola yang diminta.`}`;
  const enPattern = GERUND_PATTERNS_EN[pattern];
  const explanationEn = `${enPattern.rule} ${subjectActivity ? "The activity subject follows the instruction; tense changes apply to the main predicate."
    : `${template.main} ${secondary}. Tense and sentence form apply to the main verb; the activity follows the required pattern.`}`;
  const contextEn = template.context
    ? (GERUND_TEMPLATE_CONTEXT_EN[template.id] ?? GERUND_PATTERN_CONTEXT_EN[pattern] ?? template.context)
    : undefined;
  const baseInstructionEn = template.instruction
    ? (GERUND_TEMPLATE_INSTRUCTION_EN[template.id] ?? GERUND_TEMPLATE_INSTRUCTION_EN[pattern] ?? "Build one sentence from the cues below. Choose the activity form that fits the pattern and context.")
    : "Build one sentence from the cues below. Choose the activity form that fits the pattern and context.";
  const enRows = template.splitPurpose
    ? [
        { label: "Main action" },
        { label: "Purpose", detail: "Same subject as main action · use to-infinitive" },
      ]
    : [{ label: "Sentence cues" }];
  return { tense, mode, form, subject, verb, whWord, answer,
    ...(mode === "nominal" ? { complement: { text: tail, kind: "adjective" as const } } : {}),
    focused: { label: "Gerund & To-infinitive", pattern, family: metadata.family, variant: template.id,
      context: template.context,
      instruction: `${template.instruction ?? "Susun satu kalimat dari bahan berikut. Tentukan bentuk kegiatan sesuai pola dan konteks."} Tense, jenis, dan bentuk pada baris berlaku untuk predikat utama.${form === "whQuestion" ? " Gunakan Why." : ""}`,
      rows, explanation, alternatives, analysis: { parts: parts.filter(p => p.text) },
      en: {
        context: contextEn,
        instruction: `${baseInstructionEn} Tense, type, and form labels apply to the main predicate.${form === "whQuestion" ? " Use Why." : ""}`,
        rows: enRows,
        explanation: explanationEn,
      } },
  };
}
