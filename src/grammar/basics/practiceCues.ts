import { VERBS } from "../data/verbs";
import type { Locale } from "../../i18n";
import type { BasicsQuestion, BasicsTopic } from "./engine";

export type PracticeCue = { kind: "baseVerb" | "baseWord" | "words" | "context"; text: string };

// Explicit form families avoid guessing irregular roots by stripping suffixes.
const verbFamilies = [
  ...VERBS.map(v => [v.base, v.past, v.participle, v.ing, v.thirdSingular]),
  ["be", "am", "is", "are", "was", "were", "been", "being"],
  ["do", "does", "did", "done", "doing"],
  ["have", "has", "had", "having"],
  ["keep", "keeps", "kept", "keeping"],
  ["stand", "stands", "stood", "standing"],
  ["sign", "signs", "signed", "signing"],
  ["feel", "feels", "felt", "feeling"],
  ["build", "builds", "built", "building"],
  ["graduate", "graduates", "graduated", "graduating"],
  ["travel", "travels", "traveled", "travelled", "traveling", "travelling"],
  ["purchase", "purchases", "purchased", "purchasing"],
  ["close", "closes", "closed", "closing"],
  ["renew", "renews", "renewed", "renewing"],
  ["steal", "steals", "stole", "stolen", "stealing"],
  ["arrive", "arrives", "arrived", "arriving"],
  ["need", "needs", "needed", "needing"],
  ["lead", "leads", "led", "leading"],
  ["require", "requires", "required", "requiring"],
  ["walk", "walks", "walked", "walking"],
  ["pack", "packs", "packed", "packing"],
  ["laugh", "laughs", "laughed", "laughing"],
  ["say", "says", "said", "saying"],
];
const wordFamilies = [
  ["book", "books"], ["student", "students"], ["water", "waters"],
  ["advice", "advices"], ["furniture", "furnitures"], ["luggage", "luggages"],
  ["often", "oftens"],
  ["late", "lately"], ["near", "nearly"],
];
const phraseBases: Record<string, string> = {
  "having finished / finishing": "finish",
  "not knowing / knowing not": "know",
  "having been / having": "be",
  "had lost / has lost": "lose",
  "will stop / would stop": "stop",
  "arrived / was arrived": "arrive",
  "lived / did live": "live",
};

const contextByTopic: Record<BasicsTopic, [string, string]> = {
  articles: ["Check whether the noun is general or specific, countable or uncountable.", "Perhatikan apakah kata benda bermakna umum atau spesifik, dapat dihitung atau tidak."],
  prepositions: ["Consider the time, place, or relationship expressed here.", "Perhatikan waktu, tempat, atau hubungan yang dinyatakan dalam kalimat."],
  habits: ["Distinguish a past habit from being accustomed to something.", "Bedakan kebiasaan masa lalu dengan keadaan sudah terbiasa."],
  plurals: ["Check number, countability, and noun agreement.", "Perhatikan jumlah, sifat dapat dihitung, dan kesesuaian kata benda."],
  pronouns: ["Check who or what is referred to and the word's role in the sentence.", "Perhatikan siapa atau apa yang dirujuk dan peran katanya dalam kalimat."],
  quantifiers: ["Consider quantity and whether the noun is countable.", "Perhatikan jumlah dan apakah kata bendanya dapat dihitung."],
  comparatives: ["Consider the comparison and the structure around the blank.", "Perhatikan perbandingan dan susunan kata di sekitar bagian kosong."],
  adjectives: ["Consider the meaning and position of the adjective or adverb.", "Perhatikan makna dan posisi kata sifat atau kata keterangan."],
  gerunds: ["Check the verb pattern required by the preceding expression.", "Perhatikan pola kata kerja yang dibutuhkan oleh ungkapan sebelumnya."],
  relatives: ["Check what the relative clause refers to and the role of the missing word.", "Perhatikan rujukan klausa relatif dan peran kata yang belum lengkap."],
  modals: ["Consider the speaker's meaning: ability, advice, obligation, or possibility.", "Perhatikan maksud pembicara: kemampuan, saran, kewajiban, atau kemungkinan."],
  conjunctions: ["Consider the relationship between the two ideas.", "Perhatikan hubungan antara kedua gagasan."],
  conditionals: ["Consider the condition and its relationship to the result.", "Perhatikan syarat dan hubungannya dengan hasil."],
  collocations: ["Use the word that naturally pairs with the expression around the blank.", "Gunakan kata yang berpasangan secara alami dengan ungkapan di sekitar bagian kosong."],
  determiners: ["Consider number, specificity, and whether a noun follows the blank.", "Perhatikan jumlah, kekhususan, dan apakah ada kata benda setelah bagian kosong."],
  reportedSpeech: ["Consider the reporting context, time, and statement word order.", "Perhatikan konteks pelaporan, waktu, dan urutan kata dalam pernyataan."],
  nounClauses: ["Consider the clause's meaning and statement word order.", "Perhatikan makna klausa dan urutan kata dalam pernyataan."],
  participles: ["Consider whether the subject performs or receives the action.", "Perhatikan apakah subjek melakukan atau menerima tindakan."],
  inversion: ["Check the opening expression and the position of the subject and auxiliary.", "Perhatikan ungkapan pembuka serta posisi subjek dan kata bantu."],
  questions: ["Check the question type, auxiliary, and subject order.", "Perhatikan jenis pertanyaan, kata bantu, dan urutan subjek."],
  phrasalVerbs: ["Consider the meaning of the phrasal verb and the position of its object.", "Perhatikan makna phrasal verb dan posisi objeknya."],
  causatives: ["Check the verb pattern and who performs or receives the action.", "Perhatikan pola kata kerja dan siapa yang melakukan atau menerima tindakan."],
  sentenceStructure: ["Identify the sentence parts and the role needed in the blank.", "Kenali bagian kalimat dan peran yang diperlukan pada bagian kosong."],
  thereIt: ["Consider whether the sentence introduces existence or describes a situation.", "Perhatikan apakah kalimat menyatakan keberadaan atau menjelaskan situasi."],
  agreement: ["Find the subject's head and check singular or plural agreement.", "Temukan inti subjek dan periksa kesesuaian tunggal atau jamak."],
  passiveVoice: ["Consider who receives the action and the sentence's time reference.", "Perhatikan siapa yang menerima tindakan dan waktu dalam kalimat."],
  wishes: ["Distinguish a real possibility from an imagined or regretted situation.", "Bedakan kemungkinan nyata dengan keadaan yang diandaikan atau disesali."],
  ellipsis: ["Use the earlier clause to identify what is being omitted or replaced.", "Gunakan klausa sebelumnya untuk mengenali bagian yang dihilangkan atau diganti."],
  dependentPrepositions: ["Recall which preposition the word always takes, then check what follows it.", "Ingat preposisi yang selalu mengikuti kata tersebut, lalu perhatikan kata sesudahnya."],
  transitions: ["Decide how the second sentence relates to the first: contrast, result, addition, or alternative.", "Tentukan hubungan kalimat kedua dengan kalimat pertama: pertentangan, akibat, tambahan, atau alternatif."],
};

function prepositionContext(q: BasicsQuestion, locale: Locale): string {
  const en = locale === "en";
  if (q.cue === "by / until") return en
    ? "Consider whether the action finishes before a deadline or continues up to that time."
    : "Perhatikan apakah tindakan selesai sebelum batas waktu atau berlangsung hingga waktu tersebut.";
  if (q.cue === "during / while") return en
    ? "Check whether the blank is followed by a noun phrase or a clause."
    : "Perhatikan apakah bagian kosong diikuti frasa benda atau klausa.";
  if (q.cue === "to / for") return en
    ? "Consider direction, the recipient, or who benefits from the action."
    : "Perhatikan arah, penerima, atau siapa yang mendapat manfaat dari tindakan.";
  if (/\b(good|afraid|responsible|interested|depend|rely|listen)\b/i.test(q.prompt)) return en
    ? "Consider the fixed relationship between the nearby word and its complement."
    : "Perhatikan pasangan tetap antara kata di dekat bagian kosong dan pelengkapnya.";
  if (/\b(since|years?|months?|weeks?|days?|hours?|minutes?|ago|\d{4})\b/i.test(q.prompt)) return en
    ? "Consider whether the phrase describes a starting point, duration, or time period."
    : "Perhatikan apakah frasa menyatakan titik awal, durasi, atau periode waktu.";
  if (/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|morning|afternoon|evening|night|january|february|march|april|may|june|july|august|september|october|november|december|noon|midnight)\b|\d:\d{2}/i.test(q.prompt)) return en
    ? "Consider whether the time expression is a day, date, clock time, or part of the day."
    : "Perhatikan apakah keterangan waktunya berupa hari, tanggal, jam, atau bagian hari.";
  return contextByTopic.prepositions[en ? 0 : 1];
}

/** Presentation only: answer keys, accepted variants, and the topic cycle remain unchanged. */
export function getPracticeCue(q: BasicsQuestion, locale: Locale): PracticeCue | undefined {
  if (q.topic === "prepositions") return { kind: "context", text: prepositionContext(q, locale) };
  if (!q.cue) return undefined;
  if (!q.cue.includes("/")) return { kind: "baseWord", text: q.cue };
  const key = q.cue.toLowerCase().trim();
  if (phraseBases[key]) return { kind: "baseVerb", text: phraseBases[key] };
  const forms = key.split(/\s*\/\s*/).map(form => form.replace(/^to /, ""));
  const verb = verbFamilies.find(family => forms.every(form => family.includes(form)));
  if (verb) return { kind: "baseVerb", text: verb[0] };
  const word = wordFamilies.find(family => forms.every(form => family.includes(form)));
  if (word) return { kind: "baseWord", text: word[0] };
  // Word-order drills still need their vocabulary, without presenting completed phrases.
  const choices = key.split(/\s*\/\s*/).map(choice => choice.split(/\s+/).sort());
  if (choices[0].length > 1 && choices.every(words => words.join(" ") === choices[0].join(" "))) {
    return { kind: "words", text: choices[0].map(word => verbFamilies.find(family => family.includes(word))?.[0] ?? word).sort().join(" · ") };
  }
  return { kind: "context", text: contextByTopic[q.topic][locale === "en" ? 0 : 1] };
}
