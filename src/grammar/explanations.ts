import { MANNER_ADVERBS } from "./data/verbs";
import { nominalClusters, passiveClusters, verbalClusters } from "./engine";
import { isContinuous, isPerfectContinuous, TENSE_LABELS } from "./labels";
import type { Question, Tense, Verb } from "./types";
import { normalize, tokenize } from "./check/normalize";
import { signalReason } from "./tenseGuides";
import { resolveFocused } from "./focusedLocale";
import type { Locale } from "../i18n";

export interface SentenceGuide {
  formula: string;
  reasons: string[];
  notes: string[];
  parts: Array<{ text: string; role: string }>;
}

function verbTailLabel(verb: Verb, locale: Locale): string {
  const en = locale === "en";
  if (MANNER_ADVERBS.has(verb.object)) return en ? "Adverb of manner" : "Keterangan cara";
  if (verb.object === "early" || verb.object === "late") return en ? "Adverb of time" : "Keterangan waktu";
  if (verb.object.startsWith("to ")) return en ? "Destination" : "Keterangan tujuan";
  if (verb.object.startsWith("for ")) return en ? "Prepositional phrase" : "Frasa preposisi";
  return verb.transitive ? (en ? "Object" : "Objek") : (en ? "Complement" : "Pelengkap");
}

export function effectiveTense(q: Question): Tense {
  if ((q.mode === "nominal" || q.mode === "verbal" && q.verb?.stative) && isPerfectContinuous(q.tense)) {
    return q.tense.replace("Continuous", "") as Tense;
  }
  if (q.mode === "nominal" && q.tense === "futureContinuous") return "futureSimple";
  return q.tense;
}

const USES: Record<Tense, string> = {
  presentSimple: "Present Simple dipakai untuk kebiasaan, fakta, dan jadwal tetap (biasanya, selalu, setiap hari).",
  pastSimple: "Past Simple dipakai untuk kejadian yang sudah selesai pada waktu tertentu di masa lalu (kemarin, tadi, dulu).",
  futureSimple: "Future Simple dengan will dipakai untuk prediksi, keputusan saat berbicara, janji, atau tawaran (akan, nanti).",
  presentContinuous: "Present Continuous dipakai untuk kegiatan yang sedang berlangsung atau keadaan sementara (sedang, lagi).",
  pastContinuous: "Past Continuous dipakai untuk kegiatan yang sedang berlangsung pada suatu saat di masa lalu (waktu itu sedang).",
  futureContinuous: "Future Continuous dipakai untuk kegiatan yang akan sedang berlangsung pada waktu tertentu nanti (akan sedang).",
  presentPerfect: "Present Perfect dipakai untuk kejadian yang sudah terjadi dan masih terasa sekarang: pengalaman, hasil, atau keadaan yang berlanjut (sudah, pernah, belum).",
  pastPerfect: "Past Perfect dipakai untuk kejadian yang terjadi lebih dulu sebelum kejadian lain di masa lalu (sudah … sebelum …).",
  futurePerfect: "Future Perfect dipakai untuk hal yang akan sudah selesai sebelum batas waktu di masa depan (akan sudah, paling lambat …).",
  presentPerfectContinuous: "Present Perfect Continuous menekankan lamanya proses yang berlangsung sampai sekarang atau baru saja berhenti (sudah … selama …).",
  pastPerfectContinuous: "Past Perfect Continuous menekankan lamanya kegiatan sebelum kejadian lain di masa lalu (sudah … selama … ketika …).",
  futurePerfectContinuous: "Future Perfect Continuous menghitung lamanya kegiatan sampai titik tertentu di masa depan (akan sudah … selama …).",
};

const IMPLICIT_SITUATIONS: Record<Tense, string> = {
  presentSimple:
    "Situasi: Kebiasaan rutin, fakta umum, atau keadaan yang berlaku saat ini.",
  pastSimple:
    "Situasi: Kejadian atau keadaan yang terjadi dan selesai di masa lalu.",
  futureSimple:
    "Situasi: Prediksi, keputusan, atau hal yang akan terjadi di masa depan.",
  presentContinuous:
    "Situasi: Kegiatan atau perilaku sementara yang sedang berlangsung saat ini.",
  pastContinuous:
    "Situasi: Kegiatan yang sedang berlangsung pada suatu momen di masa lalu.",
  futureContinuous:
    "Situasi: Kegiatan yang akan sedang berlangsung pada waktu tertentu di masa depan.",
  presentPerfect:
    "Situasi: Kejadian yang sudah terjadi dan hasilnya masih berkaitan dengan keadaan sekarang.",
  pastPerfect:
    "Situasi: Kejadian yang sudah selesai lebih dulu sebelum waktu/kejadian lain di masa lalu.",
  futurePerfect:
    "Situasi: Hal yang akan sudah tuntas sebelum batas waktu tertentu di masa depan.",
  presentPerfectContinuous:
    "Situasi: Kegiatan yang dimulai di masa lalu dan proses/durasinya masih berlanjut hingga kini.",
  pastPerfectContinuous:
    "Situasi: Durasi kegiatan yang terus berlangsung sebelum titik waktu lain di masa lalu.",
  futurePerfectContinuous:
    "Situasi: Durasi kegiatan yang akan sudah berlangsung hingga titik waktu tertentu di masa depan.",
};

const USES_EN: Record<Tense, string> = {
  presentSimple: "Present Simple is used for habits, general facts, and fixed schedules.",
  pastSimple: "Past Simple is used for actions finished at a specific time in the past.",
  futureSimple: "Future Simple with will is used for predictions, instant decisions, promises, or offers.",
  presentContinuous: "Present Continuous is used for actions happening right now or temporary situations.",
  pastContinuous: "Past Continuous is used for actions in progress at a specific moment in the past.",
  futureContinuous: "Future Continuous is used for actions that will be in progress at a specific time in the future.",
  presentPerfect: "Present Perfect is used for experiences, past actions with a present result, or states continuing up to now.",
  pastPerfect: "Past Perfect is used for an action completed earlier than another event in the past.",
  futurePerfect: "Future Perfect is used for an action that will already be completed before a future deadline.",
  presentPerfectContinuous: "Present Perfect Continuous emphasizes the duration of an activity continuing up to now or just finished.",
  pastPerfectContinuous: "Present Perfect Continuous in the past (Past Perfect Continuous) emphasizes how long an activity continued before another past event.",
  futurePerfectContinuous: "Future Perfect Continuous measures how long an activity will have continued up to a future deadline.",
};

const IMPLICIT_SITUATIONS_EN: Record<Tense, string> = {
  presentSimple: "Situation: A regular habit, general fact, or present state.",
  pastSimple: "Situation: An event or state that happened and finished in the past.",
  futureSimple: "Situation: A prediction, decision, or future event.",
  presentContinuous: "Situation: An ongoing action or temporary behavior happening right now.",
  pastContinuous: "Situation: An action in progress at a specific moment in the past.",
  futureContinuous: "Situation: An action that will be in progress at a specific future time.",
  presentPerfect: "Situation: A past event whose result or relevance still connects to now.",
  pastPerfect: "Situation: An event completed earlier before another past time or event.",
  futurePerfect: "Situation: Something already completed before a future deadline.",
  presentPerfectContinuous: "Situation: An activity that started in the past and continues up to now.",
  pastPerfectContinuous: "Situation: The duration of an activity continuing before another past point.",
  futurePerfectContinuous: "Situation: The duration of an activity continuing up to a future point.",
};

export function implicitContextCue(q: Question, locale: Locale = "id"): string {
  const table = locale === "en" ? IMPLICIT_SITUATIONS_EN : IMPLICIT_SITUATIONS;
  return table[effectiveTense(q)];
}

export function sentenceGuide(q: Question, locale: Locale = "id"): SentenceGuide {
  const en = locale === "en";
  if (q.focused?.analysis) {
    const resolved = resolveFocused(q.focused, locale);
    const words = tokenize(normalize(q.answer));
    const roles: string[] = words.map(() => (en ? "Connector / preposition" : "Penghubung / preposisi"));
    const assigned = words.map(() => false);
    for (const part of resolved.analysis!.parts) {
      const spellings = [part.text, ...(part.alternatives ?? [])].sort((a, b) => tokenize(b).length - tokenize(a).length);
      for (const spelling of spellings) {
        const phrase = tokenize(normalize(spelling));
        const start = words.findIndex((_, i) => phrase.every((word, j) => words[i + j] === word && !assigned[i + j]));
        if (start >= 0) {
          phrase.forEach((_, i) => { roles[start + i] = part.role; assigned[start + i] = true; });
          break;
        }
      }
    }
    const parts: SentenceGuide["parts"] = [];
    words.forEach((word, i) => {
      const last = parts[parts.length - 1];
      if (last?.role === roles[i]) last.text += ` ${word}`;
      else parts.push({ text: word, role: roles[i] });
    });
    return { formula: parts.map(part => part.role).join(" + "), parts,
      reasons: [resolved.explanation], notes: [] };
  }
  const tense = effectiveTense(q);
  const agreement = q.mode === "passive" && q.verb
    ? { text: q.verb.object, person: 3 as const, number: q.verb.objectNumber }
    : q.subjectQuestion ? { text: "Who", person: 3 as const, number: "singular" as const }
    : q.subject;
  const symbolic = { ...q.verb, base: "V1", past: "V2", participle: "V3", ing: "V-ing", thirdSingular: "V1+s/es" } as Verb;
  const being = q.mode === "nominal" && ["presentContinuous", "pastContinuous"].includes(tense);
  const cluster = q.mode === "passive" ? passiveClusters(tense, agreement)
    : q.mode === "nominal" ? nominalClusters(tense, agreement, being)
    : verbalClusters(tense, agreement, symbolic);
  const isQuestion = q.form === "yesNoQuestion" || q.form === "whQuestion";
  const subjectLabel = q.mode === "passive"
    ? (en ? "Receiver (subject)" : "Subjek penerima tindakan")
    : (en ? "Subject" : "Subjek");
  const head = q.relativeClause
    ? (en ? `${subjectLabel} + ${q.relativeClause.pronoun}-clause` : `${subjectLabel} + sisipan ${q.relativeClause.pronoun}`)
    : subjectLabel;
  const formulaParts = q.subjectQuestion ? ["Who", cluster.positiveCluster]
    : q.form === "positive" ? [head, cluster.positiveCluster]
    : q.form === "negative" ? [head, cluster.aux, "not", cluster.afterAux]
    : [q.form === "whQuestion" ? q.whWord : "", cluster.aux, head, cluster.afterAux];
  if (q.mode === "passive") formulaParts.push("V3", ...(q.agentOmitted ? [] : [en ? "by + agent" : "by + pelaku"]));
  if (q.mode === "nominal" && !["What", "Where", "How"].includes(q.whWord ?? "")) formulaParts.push(en ? "Complement" : "Pelengkap");
  if (q.mode === "verbal" && q.verb?.object && q.whWord !== "What" && !(q.whWord === "How" && MANNER_ADVERBS.has(q.verb.object))) formulaParts.push(verbTailLabel(q.verb, locale));
  const reasons = [(en ? USES_EN : USES)[tense]];
  if (q.reasonClause) {
    const fronted = q.answer === q.reasonClause.frontedAnswer;
    if (fronted) formulaParts.unshift(en ? "Because + reason clause," : "Because + klausa alasan,");
    else formulaParts.push("because", en ? "reason clause" : "klausa alasan");
    reasons.push(en
      ? `This is a complex sentence. “Because ${q.reasonClause.clause}” explains the reason for the main clause.`
      : `Kalimat ini termasuk complex sentence. “Because ${q.reasonClause.clause}” menjelaskan alasan terjadinya peristiwa pada klausa utama.`);
  }
  if (q.relativeClause) {
    reasons.push(en
      ? `“${q.relativeClause.pronoun}” refers back to “${q.relativeClause.antecedent}”. Without the relative clause, the main sentence is “${q.relativeClause.mainSentence}”`
      : `“${q.relativeClause.pronoun}” merujuk pada “${q.relativeClause.antecedent}”. Jika sisipan dilepas, kalimat utamanya menjadi “${q.relativeClause.mainSentence}”`);
  }
  if (q.mode !== "passive" && q.subject.head) {
    reasons.push(en
      ? `The head noun of “${q.subject.text}” is “${q.subject.head}”. It is ${q.subject.number === "singular" ? "singular" : "plural"}, so the verb and auxiliary agree with it.`
      : `Kata inti subjek “${q.subject.text}” adalah “${q.subject.head}”. Subjek ini ${q.subject.number === "singular" ? "tunggal" : "jamak"} sehingga bentuk kata kerja dan kata bantu mengikuti kata inti tersebut.`);
  }
  if (q.mode === "passive") {
    reasons.push(en
      ? `In the passive voice, “${agreement.text}” becomes the subject receiving the action. The auxiliary agrees with it, not with the agent “${q.subject.text}”. The main verb uses V3${q.verb ? `: ${q.verb.participle}` : ""}.`
      : `Dalam passive, “${agreement.text}” menjadi subjek penerima tindakan. Kata bantu mengikuti subjek ini, bukan pelaku “${q.subject.text}”. Kata kerja utama memakai V3${q.verb ? `: ${q.verb.participle}` : ""}.`);
    if (q.agentOmitted) {
      reasons.push(q.form === "whQuestion"
        ? (en
          ? "Passive questions usually leave out the doer: the question is about the action itself. Adding “by …” is still grammatical but sounds heavy."
          : "Pertanyaan passive biasanya tidak menyebut pelaku karena yang ditanyakan adalah tindakannya. Menambahkan “by …” tetap benar secara grammar, tetapi terdengar berat.")
        : (en
          ? `The doer “${q.subject.text}” is a pronoun, so “by ${q.subject.objectForm}” adds no new information and is normally left out.`
          : `Pelaku “${q.subject.text}” berupa kata ganti, jadi “by ${q.subject.objectForm}” tidak menambah informasi dan biasanya dihilangkan.`));
    } else {
      reasons.push(en
        ? `“by ${q.subject.text}” is kept because the doer is new, useful information. When the doer is obvious or unimportant, the passive leaves it out.`
        : `“by ${q.subject.text}” dipertahankan karena pelakunya informasi penting. Jika pelaku sudah jelas atau tidak penting, passive biasanya tidak menyebutnya.`);
    }
  } else if (q.mode === "nominal") {
    reasons.push(being
      ? (en ? "Being + behavioral adjective describes temporary behavior, not a permanent trait." : "Being + kata sifat perilaku menyatakan cara bersikap sementara, bukan sifat tetap.")
      : (en ? "This sentence uses be to link the subject to an identity, quality, or place — no do/does/did auxiliary is used." : "Kalimat ini memakai be untuk menghubungkan subjek dengan identitas, sifat, atau tempat; tidak memakai do/does/did sebagai kata bantu."));
    if (q.complement?.kind === "noun" && q.subject.number === "plural") {
      reasons.push(en ? `A plural subject takes a plural noun complement: ${q.complement.plural}.` : `Subjek jamak memakai pelengkap jamak: ${q.complement.plural}.`);
    }
  } else if (q.verb) {
    if (q.subjectQuestion) {
      reasons.push(en
        ? `“Who” replaces the subject “${q.subject.text}”, so the question keeps statement order: no do/does/did and no inversion. “Who” takes a third-person singular verb${tense === "presentSimple" ? `: ${q.verb.thirdSingular}` : ""}, even if the answer is plural.`
        : `“Who” menggantikan subjek “${q.subject.text}”, jadi susunannya tetap seperti kalimat positif: tanpa do/does/did dan tanpa pembalikan. “Who” memakai kata kerja orang ketiga tunggal${tense === "presentSimple" ? `: ${q.verb.thirdSingular}` : ""}, walaupun jawabannya jamak.`);
    } else if (["presentSimple", "pastSimple"].includes(tense) && q.form !== "positive") {
      reasons.push(en
        ? `After ${cluster.aux}, use the base form (V1) “${q.verb.base}”. Tense and subject agreement are already carried by the auxiliary — do not add -s or V2 again.`
        : `Setelah ${cluster.aux}, gunakan V1 “${q.verb.base}”. Penanda waktu atau kesesuaian subjek sudah ada pada kata bantu; jangan menambahkan -s atau memakai V2 lagi.`);
    } else if (tense === "presentSimple") {
      reasons.push(agreement.person === 3 && agreement.number === "singular"
        ? (en
          ? `“${agreement.text}” is third-person singular, so the verb takes “${q.verb.thirdSingular}” (usually -s/-es; have becomes has).`
          : `“${agreement.text}” adalah orang ketiga tunggal. Bentuk kata kerjanya “${q.verb.thirdSingular}” (umumnya -s/-es; have menjadi has).`)
        : (en
          ? `With the subject “${agreement.text}”, use the base verb “${q.verb.base}” without -s/-es.`
          : `Dengan subjek “${agreement.text}”, gunakan bentuk dasar “${q.verb.base}” tanpa tambahan -s/-es.`));
    } else if (tense === "pastSimple") {
      reasons.push(en
        ? `Positive Past Simple uses V2 (past form): ${q.verb.base} → ${q.verb.past}.`
        : `Kalimat positif Past Simple memakai V2: ${q.verb.base} → ${q.verb.past}.`);
    } else if (isContinuous(tense)) {
      reasons.push(en
        ? `The main verb uses the -ing form: ${q.verb.ing}. The auxiliary chain follows the tense formula above.`
        : `Kata kerja utama memakai bentuk -ing: ${q.verb.ing}. Rangkaian kata bantu mengikuti tense pada pola di atas.`);
    } else if (tense.includes("Perfect")) {
      reasons.push(en
        ? `Perfect forms use V3 (past participle): ${q.verb.participle}, after have/has/had or will have.`
        : `Bentuk perfect memakai V3: ${q.verb.participle}, setelah have/has/had atau will have.`);
    } else {
      reasons.push(en
        ? `After will, always use the base verb (V1) “${q.verb.base}”.`
        : `Setelah will, gunakan bentuk dasar “${q.verb.base}”.`);
    }
  }
  if (q.form === "negative") {
    reasons.push(en ? `Place not right after the first auxiliary: ${cluster.aux} not.` : `Not diletakkan setelah kata bantu pertama: ${cluster.aux} not.`);
  }
  if (isQuestion && !q.subjectQuestion) {
    reasons.push(en
      ? `The first auxiliary (${cluster.aux}) moves before the subject${q.form === "whQuestion" ? `, right after ${q.whWord}` : ""}.`
      : `Kata bantu pertama (${cluster.aux}) berada sebelum subjek${q.form === "whQuestion" ? `, setelah kata tanya ${q.whWord}` : ""}.`);
  }
  if (q.timeSignal) reasons.push(signalReason(q.timeSignal, locale));
  const notes: string[] = [];
  if (tense !== q.tense) {
    notes.push(en
      ? `Although this item is labeled ${TENSE_LABELS[q.tense]}, the actual pattern used is ${TENSE_LABELS[tense]}. ${q.mode === "nominal" ? "A nominal substitute form is used because nominal continuous is restricted here." : `The verb “${q.verb?.base}” expresses a state in this meaning, so the non-continuous perfect form is used.`}`
      : `Pada soal berlabel ${TENSE_LABELS[q.tense]} ini, pola yang digunakan sebenarnya ${TENSE_LABELS[tense]}. ${q.mode === "nominal" ? "Generator memakai bentuk nominal pengganti; ini bukan pola continuous nominal tersendiri." : `Kata kerja “${q.verb?.base}” pada makna ini menyatakan keadaan, sehingga latihan memakai bentuk perfect tanpa -ing.`}`);
  }
  if (q.rare && q.mode === "passive") {
    notes.push(en
      ? "This passive form is grammatically valid, though rare in everyday conversation."
      : "Bentuk passive ini valid tetapi jarang dipakai dalam percakapan sehari-hari.");
  }
  return { formula: formulaParts.filter(Boolean).join(" + "), reasons, notes, parts: sentenceParts(q, locale) };
}

/** Label known spans before classifying auxiliaries; time clauses may contain their own verbs. */
function sentenceParts(q: Question, locale: Locale = "id"): SentenceGuide["parts"] {
  const en = locale === "en";
  const tokens = q.answer.split(/\s+/);
  const clean = (s: string) => s.toLowerCase().replace(/[.,!?]+$/g, "");
  const words = tokens.map(clean);
  const roles: Array<string | undefined> = tokens.map(() => undefined);
  function mark(phrase: string | undefined, role: string) {
    if (!phrase) return;
    const pattern = phrase.split(/\s+/).map(clean);
    for (let i = 0; i <= words.length - pattern.length; i++) {
      if (pattern.every((word, j) => words[i + j] === word && !roles[i + j])) {
        pattern.forEach((_, j) => { roles[i + j] = role; });
        return;
      }
    }
  }
  if (q.relativeClause) mark(q.relativeClause.clause, en ? "Relative clause" : "Klausa relatif");
  if (q.reasonClause) mark(`because ${q.reasonClause.clause}`, en ? "Reason clause" : "Klausa alasan");
  mark(q.timeSignal, en ? "Time / frequency signal" : "Keterangan waktu / frekuensi");
  mark(q.whWord, en ? "Question word" : "Kata tanya");
  if (q.mode === "passive") {
    mark(q.verb?.object, en ? "Receiver (subject)" : "Subjek penerima tindakan");
    if (!q.agentOmitted) mark(`by ${q.subject.objectForm ?? q.subject.text}`, en ? "Agent (doer)" : "Pelaku tindakan");
  } else if (!q.subjectQuestion) mark(q.subject.text, en ? "Subject" : "Subjek");
  if (q.mode === "nominal" && q.complement) mark(q.subject.number === "plural" && q.complement.kind === "noun" ? q.complement.plural : q.complement.text, en ? "Complement" : "Pelengkap");
  if (q.mode === "verbal" && q.verb) mark(q.verb.object, verbTailLabel(q.verb, locale));
  const verbForms = q.verb ? [q.verb.base, q.verb.thirdSingular, q.verb.past, q.verb.participle, q.verb.ing] : [];
  // Last unmatched verb-form occurrence is the main verb (e.g. "Does she do …?").
  if (q.mode !== "nominal") {
    for (let i = words.length - 1; i >= 0; i--) {
      if (!roles[i] && verbForms.includes(words[i])) {
        roles[i] = q.mode === "passive" ? (en ? "Main verb (V3)" : "Kata kerja V3") : (en ? "Main verb" : "Kata kerja utama");
        break;
      }
    }
  }
  words.forEach((word, i) => {
    if (roles[i]) return;
    roles[i] = word === "not"
      ? (en ? "Negation" : "Penyangkalan")
      : /^(am|is|are|was|were|be|being|been|do|does|did|have|has|had|will)$/.test(word)
        ? (q.mode === "nominal" && /^(am|is|are|was|were|be|being|been)$/.test(word)
          ? (en ? "Linking verb (be)" : "Bentuk be / penghubung")
          : (en ? "Auxiliary verb" : "Kata bantu"))
        : (en ? "Sentence part" : "Bagian kalimat");
  });
  const parts: SentenceGuide["parts"] = [];
  tokens.forEach((text, i) => {
    const role = roles[i]!;
    if (parts[parts.length - 1]?.role === role) parts[parts.length - 1].text += ` ${text}`;
    else parts.push({ text, role });
  });
  return parts;
}
