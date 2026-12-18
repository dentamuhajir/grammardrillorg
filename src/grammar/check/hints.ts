import { effectiveTense, sentenceGuide } from "../explanations";
import { TENSE_LABELS } from "../labels";
import type { Question } from "../types";
import type { DiffToken } from "./diff";
import { normalize, tokenize } from "./normalize";
import type { Locale } from "../../i18n";

const AUX = new Set(["do", "does", "did", "am", "is", "are", "was", "were", "be", "being", "been", "have", "has", "had", "will"]);
const MID = new Set(["usually", "often", "always", "already", "just", "never", "sometimes"]);
const ARTICLES = new Set(["a", "an", "the"]);

/** Explain the actual mismatched slot, rather than guessing from the tense alone. */
export function buildHint(q: Question, diff: DiffToken[], locale: Locale = "id"): string {
  const en = locale === "en";
  const issues = diff.filter(d => d.op !== "match");
  const issue = issues[0];
  if (!issue) return en ? "Your answer matches." : "Jawaban sudah sesuai.";
  const expected = issue.correct ?? "";
  const typed = issue.user ?? "";
  const tense = effectiveTense(q);
  if (q.verb?.stative && issues.some(d => d.user === q.verb?.ing)) {
    return en
      ? `The verb “${q.verb.base}” is a stative verb, so it does not take -ing here. Use the perfect form with V3: “${q.verb.participle}”.`
      : `Kata kerja “${q.verb.base}” menyatakan keadaan (stative verb) sehingga tidak memakai bentuk -ing. Gunakan bentuk perfect dengan V3: “${q.verb.participle}”.`;
  }
  if (expected === "yet" && typed === "already") {
    return en
      ? "Use “yet” at the end of negatives and questions; “already” is mainly used in positive sentences."
      : "Gunakan “yet” di akhir kalimat negatif atau tanya; “already” umumnya dipakai pada kalimat positif.";
  }
  if (q.subjectQuestion) {
    const subjectWords = new Set(normalize(q.subject.text).split(" "));
    const typedWords = issues.map(d => d.user).filter((word): word is string => Boolean(word));
    if (typedWords.some(word => ["do", "does", "did"].includes(word) || subjectWords.has(word))) {
      return en
        ? `“Who” is the subject here. Do not add do/does/did or “${q.subject.text}”: keep statement order, e.g. “Who ${q.answer.split(" ").slice(1).join(" ")}”`
        : `“Who” sudah menjadi subjek. Jangan tambahkan do/does/did atau “${q.subject.text}”; pakai susunan kalimat positif, misalnya “Who ${q.answer.split(" ").slice(1).join(" ")}”`;
    }
  }
  const roles = sentenceGuide(q, "id").parts.flatMap(part => tokenize(normalize(part.text)).map(() => part.role));
  const role = issue.correctIndex === undefined ? "" : roles[issue.correctIndex];
  if (q.reasonClause && role === "Klausa alasan") {
    if (expected === "because") {
      return en
        ? "Use “because” right before the clause that answers “why?”."
        : "Gunakan because sebelum bagian yang menjawab pertanyaan “mengapa?”.";
    }
    return en
      ? `Check the reason clause after because. Use the subject “${q.reasonClause.cues.subject}” and ${TENSE_LABELS[q.tense]}.`
      : `Periksa bagian alasan setelah because. Gunakan subjek “${q.reasonClause.cues.subject}” dan bentuk kata kerja ${TENSE_LABELS[q.tense]}.`;
  }
  if (q.relativeClause && role === "Klausa relatif") {
    const { pronoun, antecedent, tense: clauseTense } = q.relativeClause;
    if (expected === pronoun) {
      if (en) {
        const reference = pronoun === "who" ? "a person" : "a thing";
        const rule = typed === "that" ? "“That” cannot be used in non-defining relative clauses between commas. " : "";
        return `${rule}Use “${pronoun}” because this clause between commas describes ${reference}: “${antecedent}”.`;
      }
      const reference = pronoun === "who" ? "orang" : "benda";
      const rule = typed === "that" ? "That hanya bisa dipakai dalam relative clause yang membatasi makna kata benda. " : "";
      return `${rule}Gunakan “${pronoun}” karena sisipan di antara koma ini menjelaskan ${reference}, yaitu “${antecedent}”.`;
    }
    return en
      ? `Check the relative clause after “${antecedent}”. This clause uses ${TENSE_LABELS[clauseTense]}.`
      : `Periksa susunan sisipan setelah “${antecedent}”. Sisipan ini memakai ${TENSE_LABELS[clauseTense]}.`;
  }
  const missing = new Set(issues.filter(d => d.correct).map(d => d.correct));
  const moved = issues.map(d => d.user).find(word => word && missing.has(word));
  if (moved) {
    if (MID.has(moved)) {
      return en
        ? `Check the position of “${moved}”. Put it before the main verb (without an auxiliary) or after the first auxiliary / be.`
        : `Posisi “${moved}” belum sesuai. Pada pola latihan ini, kata tersebut berada sebelum kata kerja utama tanpa kata bantu, atau setelah kata bantu pertama / be.`;
    }
    if (AUX.has(moved) && (q.form === "whQuestion" || q.form === "yesNoQuestion")) {
      return en
        ? `In this question, place the auxiliary “${moved}” before the subject${q.whWord ? ` and right after ${q.whWord}` : ""}.`
        : `Pada pertanyaan ini, kata bantu “${moved}” berada sebelum subjek${q.whWord ? ` dan setelah ${q.whWord}` : ""}.`;
    }
    return en
      ? `The word “${moved}” is present, but its position doesn't match the pattern. Compare the word order with the reference.`
      : `Kata “${moved}” sudah ada, tetapi posisinya belum sesuai pola soal. Bandingkan urutannya dengan kalimat acuan.`;
  }
  if (ARTICLES.has(expected) || ARTICLES.has(typed)) {
    return en
      ? `Check the article here: ${expected ? `this sentence needs “${expected}”` : `“${typed}” is not needed here`}. Use a/an by sound, and the for a specific noun.`
      : `Periksa artikel pada frasa ini: ${expected ? `soal memerlukan “${expected}”` : `“${typed}” tidak diperlukan di posisi ini`}. A/an mengikuti bunyi awal kata berikutnya; the menunjuk sesuatu yang dapat diidentifikasi. Pertahankan frasa yang diberikan soal.`;
  }
  if (q.verb?.object && !q.focused && (role === "Keterangan cara" || role === "Keterangan waktu" || role === "Objek")) {
    const roleName = { "Keterangan cara": "adverb of manner", "Keterangan waktu": "adverb of time", "Objek": "object" }[role];
    return en ? `Check the ${roleName} in the cues: “${q.verb.object}”.`
      : `Periksa ${role.toLowerCase()} pada bahan kalimat: “${q.verb.object}”.`;
  }
  if (role === "Keterangan waktu / frekuensi") {
    return en
      ? `Check the time signal “${q.timeSignal}”. ${expected ? `Expected “${expected}” here.` : "Use the time expression given in the prompt."}`
      : `Periksa keterangan “${q.timeSignal}”. ${expected ? `Bagian yang diharapkan di sini adalah “${expected}”.` : "Gunakan keterangan yang diberikan soal."} Kesalahan ini ada pada keterangan, bukan otomatis pada rumus tense.`;
  }
  if (role === "Kata kerja utama" || role === "Kata kerja V3") {
    const v = q.verb!;
    if (q.mode === "passive") {
      return en
        ? `Passive voice uses V3 (past participle) after be: use “${v.participle}”.`
        : `Passive memakai V3 setelah rangkaian be: gunakan “${v.participle}”. Walaupun bentuk V2 dan V3 bisa sama, fungsi kata ini adalah V3.`;
    }
    if (["presentSimple", "pastSimple"].includes(tense) && q.form !== "positive") {
      return en
        ? `After do/does/did, the main verb returns to V1: “${v.base}”. Tense and subject agreement are already in the auxiliary.`
        : `Setelah do/does/did, kata kerja utama kembali ke V1: “${v.base}”. Jangan memakai “${typed || "bentuk lain"}” di posisi ini; penanda waktu atau subjek sudah ada pada kata bantu.`;
    }
    if (tense === "presentSimple") {
      return q.subject.person === 3 && q.subject.number === "singular"
        ? (en
          ? `“${q.subject.text}” is third-person singular. Use “${v.thirdSingular}” in positive sentences (usually -s/-es; have → has).`
          : `Subjek “${q.subject.text}” adalah orang ketiga tunggal. Gunakan “${v.thirdSingular}” pada kalimat positif (umumnya -s/-es; have menjadi has).`)
        : (en
          ? `With the subject “${q.subject.text}”, use the base verb “${v.base}” without -s/-es.`
          : `Dengan subjek “${q.subject.text}”, gunakan bentuk dasar “${v.base}”, tanpa tambahan -s/-es.`);
    }
    if (tense === "pastSimple") {
      return en
        ? `Positive Past Simple uses V2 (past form): ${v.base} → ${v.past}.`
        : `Kalimat positif Past Simple memakai V2: ${v.base} → ${v.past}.`;
    }
    if (expected === v.ing) {
      return en
        ? `This continuous pattern uses the -ing form “${v.ing}” after the auxiliary chain.`
        : `Pola continuous ini memakai bentuk -ing: “${v.ing}”, setelah rangkaian kata bantu yang sesuai.`;
    }
    if (expected === v.participle) {
      return en
        ? `This perfect pattern uses V3 (past participle): “${v.participle}”.${tense !== q.tense ? " This stative verb uses the perfect form instead of perfect continuous." : ""}`
        : `Pola perfect ini memakai V3: “${v.participle}”.${tense !== q.tense ? " Kata kerja keadaan pada soal ini memakai bentuk perfect, bukan perfect continuous." : ""}`;
    }
    if (expected === v.base) {
      return en ? `After will, use the base verb (V1): “${v.base}”.` : `Setelah will, gunakan V1: “${v.base}”.`;
    }
    return en ? `Use the verb form “${expected}” to match this pattern.` : `Gunakan bentuk kata kerja “${expected}” sesuai pola soal.`;
  }
  if (role === "Penyangkalan" || typed === "not") {
    return en
      ? "Place “not” right after the first auxiliary verb."
      : "Letakkan not tepat setelah kata bantu pertama. Pada pertanyaan negatif pun, posisi not perlu mengikuti pola yang diminta soal.";
  }
  if (role === "Kata bantu" || role === "Bentuk be / penghubung") {
    const subject = q.mode === "passive" ? q.verb?.object : q.subject.text;
    if (["do", "does", "did"].includes(expected)) {
      return en
        ? `Use “${expected}” as the auxiliary for “${subject}” in this tense. Keep the main verb in V1.`
        : `Gunakan “${expected}” sebagai kata bantu untuk subjek “${subject}” dan tense ini. Kata kerja setelahnya tetap V1.`;
    }
    if (["am", "is", "are", "was", "were"].includes(expected)) {
      return en
        ? `The form of be for “${subject}” here is “${expected}”.${q.mode === "passive" ? " In passive voice, be agrees with the receiver, not the agent." : ""}`
        : `Bentuk be untuk subjek “${subject}” pada soal ini adalah “${expected}”.${q.mode === "passive" ? " Dalam passive, kesesuaian mengikuti penerima tindakan, bukan pelakunya." : ""}`;
    }
    if (["have", "has", "had"].includes(expected)) {
      return en
        ? `Use “${expected}” in this perfect pattern (has for 3rd-person singular, had for past perfect, have after will).`
        : `Gunakan “${expected}” pada rangkaian perfect ini. Has mengikuti orang ketiga tunggal; had dipakai untuk past perfect; setelah will gunakan have.`;
    }
    if (expected === "been") return en ? "Use “been” (the past participle of be) in this perfect pattern." : "Gunakan been, bentuk V3 dari be, pada rangkaian perfect ini.";
    if (expected === "being") return en ? "Use “being” for continuous passive or temporary behavior with be." : "Gunakan being untuk continuous passive atau perilaku sementara dengan be.";
    if (expected === "be") return en ? "After will, keep the base form “be” — don't change it to is/are." : "Setelah will, bentuk dasar be tetap be; jangan menggantinya dengan is/are.";
    if (expected === "will") return en ? "This future pattern starts with the auxiliary “will”." : "Pola future pada soal ini memakai will sebagai kata bantu pertama.";
  }
  if (role === "Pelengkap" && q.complement?.kind === "noun" && q.subject.number === "plural") {
    return en
      ? `A plural subject needs a plural noun complement here: “${q.complement.plural}”.`
      : `Subjek jamak memerlukan pelengkap jamak pada soal ini: “${q.complement.plural}”.`;
  }
  if (role === "Subjek" || role === "Subjek penerima tindakan") {
    return en
      ? `Check the subject: use “${q.mode === "passive" ? q.verb?.object : q.subject.text}”.${q.mode === "passive" ? " The object of the active sentence becomes the passive subject." : ""}`
      : `Periksa subjek: gunakan “${q.mode === "passive" ? q.verb?.object : q.subject.text}”.${q.mode === "passive" ? " Objek kalimat aktif menjadi subjek kalimat passive." : ""}`;
  }
  if (role === "Kata tanya") {
    return en ? `Use the question word “${q.whWord}” as shown in the prompt.` : `Gunakan kata tanya “${q.whWord}” sesuai petunjuk soal.`;
  }
  if (role === "Pelaku tindakan") {
    return en
      ? `Put the agent after by: “by ${q.subject.objectForm ?? q.subject.text}”. Use object pronouns (him/her/them) when needed.`
      : `Pelaku dalam passive ditulis setelah by: “by ${q.subject.objectForm ?? q.subject.text}”. Gunakan bentuk objek seperti him/her/them bila pelakunya kata ganti.`;
  }
  if (issue.op === "missing") {
    return en ? `A word is missing: “${expected}”. Check the prompt chips.` : `Ada kata yang belum ditulis: “${expected}”. Periksa frasa yang diberikan soal.`;
  }
  if (issue.op === "extra") {
    return en ? `The word “${typed}” is not needed in this position.` : `Kata “${typed}” tidak diperlukan pada posisi ini dalam pola soal.`;
  }
  return en
    ? `Check this ${role === "Objek / pelengkap" || role === "Pelengkap" ? "object or complement" : "word"}: you wrote “${typed || "—"}”, while the reference uses “${expected || "—"}”.`
    : `Periksa ${role === "Objek / pelengkap" || role === "Pelengkap" ? "objek atau pelengkap" : "kata ini"}: kamu menulis “${typed || "—"}”, sedangkan soal menggunakan “${expected || "—"}”. Ini belum tentu kesalahan tense.`;
}
