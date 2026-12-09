import type { Locale } from "../../i18n";
import type { BasicsQuestion, BasicsTopicGuide } from "./engine";
import type { BasicsQuestionEn } from "./questionsEnTypes";
import { example, token } from "./guideVisuals";

export const QUESTION_PATTERNS = [
  { id: "direct", idLabel: "Pertanyaan langsung · Yes/No & WH", enLabel: "Direct questions · Yes/No & WH",
    guidance: "Write a direct question, preserving the reference's specific auxiliary or subject/object question target." },
  { id: "negative", idLabel: "Pertanyaan negatif", enLabel: "Negative questions",
    guidance: "Write a negative yes/no QUESTION to check an expectation or express surprise. Provide a situation making the expectation clear. Do not ask for a negative statement or just an answer to the tutor. Accept contracted auxiliary + n't + subject and uncontracted auxiliary + subject + not where natural." },
  { id: "indirect", idLabel: "Pertanyaan tidak langsung", enLabel: "Indirect questions",
    guidance: "Write a polite indirect QUESTION to a character, using statement word order in the embedded clause. Preserve the reference's WH vs yes/no subtype; yes/no embedding needs if/whether. The learner must compose the whole question, not answer the information question." },
  { id: "opinion", idLabel: "Pengantar opini · Do you think…?", enLabel: "Opinion questions · Do you think…?",
    guidance: "Write a QUESTION asking for someone's opinion with Do you think/suppose + (that) + subject + verb. Do not put if/whether after think in this pattern or invert the embedded clause. This asks for a belief, unlike Do you know if which asks about knowledge." },
  { id: "tags", idLabel: "Question tags", enLabel: "Question tags",
    guidance: "Write a statement plus a QUESTION TAG to seek confirmation. Keep the specific tag subtype in the reference, including any I am, let's, imperative, or negative-adverb exception. Supply a new clear situation. Accept appropriate natural tag variants for imperatives; opposite polarity is the starting pattern, not a rule for all conversational tags." },
  { id: "confirmation", idLabel: "Konfirmasi · You’re leaving?", enLabel: "Statement questions · You’re leaving?",
    guidance: "Write a STATEMENT QUESTION with subject + verb + ? to confirm surprising or partly known information. Supply what the character just said so confirmation makes sense. Require statement word order rather than auxiliary inversion for this task. Assess written wording and context only; never claim to assess spoken intonation from text." },
  { id: "plans", idLabel: "Rencana · be going to", enLabel: "Plans · be going to",
    guidance: "Write a QUESTION about an already intended future plan using am/is/are + subject + going to + base verb. Preserve any WH target in the reference. Do not replace going to with will automatically: the task is about intention, not just future time." },
] as const;

export type QuestionPattern = typeof QUESTION_PATTERNS[number]["id"];
export type QuestionPatternFilter = QuestionPattern | "all";

export function questionPattern(q: Pick<BasicsQuestion, "id" | "topic" | "questionPattern">): QuestionPattern | undefined {
  if (q.topic !== "questions") return undefined;
  if (q.questionPattern) return q.questionPattern;
  if (q.id.startsWith("ext-tag-")) return "tags";
  if (q.id === "question-formation-11") return "indirect";
  return "direct";
}

export function questionPatternLabel(pattern: QuestionPattern, locale: Locale): string {
  const spec = QUESTION_PATTERNS.find(p => p.id === pattern)!;
  return locale === "en" ? spec.enLabel : spec.idLabel;
}

/** Select the existing guide sections for the current question, in each locale's ordering. */
export function questionPatternGuide(guide: BasicsTopicGuide, pattern: QuestionPattern, locale: Locale): BasicsTopicGuide {
  const summaries: Record<Locale, Record<QuestionPattern, string>> = {
    id: {
      direct: "Gunakan pertanyaan langsung untuk meminta jawaban ya/tidak atau informasi tertentu.",
      indirect: "Gunakan pertanyaan tidak langsung untuk meminta informasi dengan lebih sopan.",
      tags: "Tambahkan question tag setelah pernyataan untuk meminta konfirmasi.",
      negative: "Gunakan pertanyaan negatif untuk memeriksa dugaan, menyatakan keheranan, atau menawarkan sesuatu.",
      opinion: "Gunakan pertanyaan opini untuk meminta pendapat atau perkiraan seseorang.",
      confirmation: "Gunakan urutan pernyataan dengan tanda tanya untuk memastikan informasi yang baru didengar.",
      plans: "Gunakan be going to dalam pertanyaan tentang niat atau rencana.",
    },
    en: {
      direct: "Use direct questions to ask for a yes/no answer or specific information.",
      indirect: "Use indirect questions to ask for information more politely.",
      tags: "Add a question tag after a statement to ask for confirmation.",
      negative: "Use negative questions to check an expectation, express surprise, or make an offer.",
      opinion: "Use opinion questions to ask what someone thinks or expects.",
      confirmation: "Use statement word order with a question mark to confirm information you have just heard.",
      plans: "Use be going to in questions about intentions or plans.",
    },
  };
  const sections: Record<Locale, Record<QuestionPattern, number[]>> = {
    id: { direct: [0, 1, 2, 3], indirect: [4], tags: [5], negative: [6], opinion: [7], confirmation: [8], plans: [9] },
    en: { direct: [0, 1, 2], tags: [3], indirect: [4], negative: [5], opinion: [6], confirmation: [7], plans: [8] },
  };
  return { summary: summaries[locale][pattern], rules: sections[locale][pattern].map(index => guide.rules[index]).filter(Boolean), examples: [] };
}

export function questionApplicationGuidance(q: BasicsQuestion): string {
  const pattern = questionPattern(q);
  return QUESTION_PATTERNS.find(p => p.id === pattern)?.guidance ?? "";
}

type Row = {
  key: string; pattern: QuestionPattern; prompt: string; cue: string; answer: string; acceptedAnswers?: string[];
  context: [string, string]; hint: [string, string]; explanation: [string, string];
};
const rows: Row[] = [
  { key: "negative-be", pattern: "negative", prompt: "___ she coming to the meeting?", cue: "Isn't / Doesn't", answer: "Isn't",
    context: ["Kamu mengira Rina akan datang, tetapi namanya tidak ada di daftar. Tanyakan untuk memastikan.", "You expected Rina to come, but her name is missing from the list. Check your expectation."],
    hint: ["Pertanyaan negatif Present Continuous tetap memakai be, tanpa do/does.", "A negative Present Continuous question still uses be, without do/does."],
    explanation: ["Isn't she coming? memeriksa dugaan bahwa ia akan datang. Isn't sudah memuat is + not sebelum subjek.", "Isn't she coming? checks an expectation that she will come. Isn't combines is + not before the subject."] },
  { key: "negative-do", pattern: "negative", prompt: "___ you work here?", cue: "Don't / Aren't", answer: "Don't",
    context: ["Kamu mengenali seseorang sebagai pegawai toko ini, tetapi ia memakai kartu pengunjung. Konfirmasikan dugaanmu.", "You recognise someone as an employee here, but they are wearing a visitor badge. Check your assumption."],
    hint: ["Work adalah verb utama Present Simple; pertanyaan negatif untuk you memakai do.", "Work is the main verb in Present Simple; a negative question with you uses do."],
    explanation: ["Don't you work here? memeriksa dugaan pembicara. Setelah don't, work tetap V1.", "Don't you work here? checks the speaker's assumption. After don't, work stays in the base form."] },
  { key: "negative-full", pattern: "negative", prompt: "Will you ___ be at the office tomorrow?", cue: "not / don't", answer: "not",
    context: ["Kamu terkejut mendengar rekanmu mungkin tidak hadir besok. Gunakan pertanyaan negatif tanpa kontraksi.", "You are surprised that your colleague may be absent tomorrow. Use an uncontracted negative question."],
    hint: ["Pada bentuk tanpa kontraksi, not diletakkan setelah subjek.", "In an uncontracted negative question, not follows the subject."],
    explanation: ["Will you not be…? menempatkan will sebelum you dan not setelahnya. Bentuk berkontraksi adalah Won't you be…?, bukan Will not you be…?.", "Will you not be…? puts will before you and not after it. The contracted version is Won't you be…?, not Will not you be…?."] },
  { key: "negative-offer", pattern: "negative", prompt: "___ you like a cup of tea?", cue: "Wouldn't / Don't", answer: "Wouldn't",
    context: ["Tawarkan teh sambil memperhalus ajakan dengan pola would like dalam pertanyaan negatif.", "Offer tea using a negative question with the would like pattern."],
    hint: ["Pertahankan pola would like; tambahkan not pada modalnya.", "Keep the would like pattern and negate its modal."],
    explanation: ["Wouldn't you like…? dapat menguatkan tawaran atau ajakan. Nada dan situasi menentukan apakah terdengar ramah atau mendesak.", "Wouldn't you like…? can strengthen an offer or invitation. Tone and context determine whether it sounds friendly or insistent."] },
  { key: "indirect-if", pattern: "indirect", prompt: "Do you know ___ the shop is open?", cue: "if / that", answer: "if", acceptedAnswers: ["whether"],
    context: ["Kamu ingin mengetahui apakah toko buka, bukan menyatakan bahwa toko pasti buka.", "You want to find out whether the shop is open, rather than assert that it is open."],
    hint: ["Pertanyaan yes/no yang ditanamkan memakai penghubung apakah.", "An embedded yes/no question needs if or whether."],
    explanation: ["If atau whether memperkenalkan pertanyaan yes/no. Klausa di dalamnya memakai the shop is, bukan is the shop.", "If or whether introduces the embedded yes/no question. Its clause uses the shop is, not is the shop."] },
  { key: "indirect-order", pattern: "indirect", prompt: "Could you tell me ___?", cue: "whether the train has left / whether has the train left", answer: "whether the train has left", acceptedAnswers: ["if the train has left"],
    context: ["Tanyakan dengan sopan kepada petugas apakah kereta sudah berangkat.", "Politely ask a staff member whether the train has already left."],
    hint: ["Pertanyaan utama sudah memakai Could you…; jangan membalik has dan subjek lagi.", "The main question already begins Could you…; do not invert has and the embedded subject again."],
    explanation: ["Dalam klausa setelah whether/if, gunakan the train has left. Bentuk Has the train left? hanya untuk pertanyaan langsung.", "After whether/if, use the train has left. Has the train left? is the direct-question form."] },
  { key: "indirect-wh", pattern: "indirect", prompt: "Could you tell me where ___?", cue: "she works / does she work", answer: "she works",
    context: ["Tanyakan tempat kerja Maya dengan pengantar sopan.", "Ask where Maya works using a polite introductory question."],
    hint: ["Setelah where dalam pertanyaan tidak langsung, gunakan subjek lalu verb.", "After where in an indirect question, use subject followed by verb."],
    explanation: ["Where she works memakai urutan pernyataan. Jangan menambahkan does di dalam klausa tersebut.", "Where she works uses statement word order. Do not add does inside that clause."] },
  { key: "opinion-think", pattern: "opinion", prompt: "Do you think ___ join us tomorrow?", cue: "she will / will she", answer: "she will",
    context: ["Mintalah perkiraan teman tentang kehadiran Rina besok.", "Ask your friend for a prediction about Rina joining you tomorrow."],
    hint: ["Bagian setelah think memakai urutan pernyataan.", "The clause after think uses statement word order."],
    explanation: ["Do you think she will…? meminta pendapat. Pertanyaan utamanya Do you think; bagian she will join tetap berurutan normal.", "Do you think she will…? asks for an opinion. Do you think is the main question; she will join keeps normal statement order."] },
  { key: "opinion-that", pattern: "opinion", prompt: "Do you think ___ she will accept the offer?", cue: "that / if / -", answer: "that", acceptedAnswers: ["∅", "-", "none"],
    context: ["Mintalah pendapat dengan pola think + klausa. Penghubungnya juga boleh dihilangkan.", "Ask for an opinion using think + a clause. The connector may also be omitted."],
    hint: ["Think di sini diikuti klausa pernyataan, bukan penghubung whether/if. Ketik - untuk tanpa kata.", "Think here takes a statement clause, not whether/if. Type - for no word."],
    explanation: ["Do you think (that) she will…? memakai that yang opsional. Do you know if she will…? memiliki fungsi berbeda: menanyakan pengetahuan.", "Do you think (that) she will…? allows optional that. Do you know if she will…? has a different function: asking about knowledge."] },
  { key: "opinion-suppose", pattern: "opinion", prompt: "Do you suppose ___ enough time?", cue: "we have / do we have", answer: "we have",
    context: ["Mintalah perkiraan apakah waktu kalian cukup untuk menyelesaikan pekerjaan.", "Ask for an estimate of whether you have enough time to finish the work."],
    hint: ["Seperti think, suppose diikuti urutan subjek dan verb.", "Like think, suppose is followed by subject–verb order."],
    explanation: ["Do you suppose we have…? meminta perkiraan. Tidak ada do tambahan sebelum we dalam klausa di dalamnya.", "Do you suppose we have…? asks for an estimate. There is no extra do before we in the embedded clause."] },
  { key: "confirmation-moving", pattern: "confirmation", prompt: "You ___ to Bali next month?", cue: "are moving / moving are", answer: "are moving",
    context: ["Temanmu baru mengatakan akan pindah ke Bali. Kamu mengulang informasinya dengan heran untuk memastikan; gunakan urutan pernyataan.", "Your friend has just said they are moving to Bali. Echo the news in surprise to confirm it; keep statement word order."],
    hint: ["Pada pertanyaan konfirmasi ini, subjek tetap sebelum be.", "In this statement question, the subject still comes before be."],
    explanation: ["You are moving…? bisa menjadi pertanyaan konfirmasi dalam percakapan atau chat. Konteks dan tanda tanya membantu pada tulisan; intonasi lisan tidak dinilai oleh soal ini.", "You are moving…? can check surprising news in conversation or chat. Context and the question mark help in writing; this exercise does not assess spoken intonation."] },
  { key: "confirmation-finished", pattern: "confirmation", prompt: "You ___ the whole report already?", cue: "have finished / finished have", answer: "have finished",
    context: ["Rekanmu mengatakan laporannya selesai lebih cepat dari perkiraanmu. Pastikan kabar itu dengan urutan pernyataan.", "Your colleague says the report is finished sooner than you expected. Confirm the news using statement word order."],
    hint: ["Pertahankan you sebelum have; ini bukan pola Have you…?.", "Keep you before have; this task does not use the Have you…? pattern."],
    explanation: ["You have finished…? mengonfirmasi informasi yang baru didengar. Have you finished…? juga gramatikal, tetapi merupakan pertanyaan langsung dengan susunan berbeda.", "You have finished…? confirms information just heard. Have you finished…? is also grammatical, but is a direct question with a different word order."] },
  { key: "confirmation-negative", pattern: "confirmation", prompt: "You ___ coming tomorrow?", cue: "aren't / don't", answer: "aren't", acceptedAnswers: ["are not"],
    context: ["Temanmu baru membatalkan kehadirannya. Konfirmasikan kabar itu dengan pernyataan bernada tanya.", "Your friend has just cancelled. Confirm this news using a negative statement question."],
    hint: ["You tetap di awal; coming memerlukan be dalam pola ini.", "Keep you first; coming needs be in this pattern."],
    explanation: ["You aren't coming tomorrow? mempertahankan urutan pernyataan negatif. Aren't you coming tomorrow? memakai inversi dan dapat memeriksa dugaan yang berbeda.", "You aren't coming tomorrow? keeps negative statement order. Aren't you coming tomorrow? uses inversion and can check a different expectation."] },
  { key: "plans-be", pattern: "plans", prompt: "___ you going to apply for the job?", cue: "Are / Do", answer: "Are",
    context: ["Temanmu sudah mempertimbangkan pekerjaan baru. Tanyakan niatnya menggunakan be going to.", "Your friend has been considering a new job. Ask about their intention using be going to."],
    hint: ["Going to diikuti V1 memakai be yang sesuai dengan you.", "Going to followed by a base verb uses the form of be matching you."],
    explanation: ["Are you going to apply…? menanyakan niat. Jangan menambahkan do sebelum you going to.", "Are you going to apply…? asks about an intention. Do not add do before you going to."] },
  { key: "plans-nominal", pattern: "plans", prompt: "Is she going to ___ a chef next year?", cue: "be / is", answer: "be",
    context: ["Rina sudah memilih pendidikan kuliner. Tanyakan rencananya menjadi koki.", "Rina has chosen culinary training. Ask about her plan to become a chef."],
    hint: ["Setelah going to, gunakan bentuk dasar be sebelum profesi.", "After going to, use base-form be before a profession."],
    explanation: ["Is she going to be…? sudah memakai is sebelum subjek. Be setelah going to tetap bentuk dasar. Going to adalah konstruksi future, bukan tense baru tersendiri.", "Is she going to be…? already has is before the subject. Be after going to stays in its base form. Going to is a future construction, not a separate new tense."] },
  { key: "plans-wh", pattern: "plans", prompt: "What are you going to ___ this weekend?", cue: "do / doing", answer: "do",
    context: ["Tanyakan kegiatan akhir pekan yang sudah direncanakan temanmu.", "Ask what your friend has already planned to do this weekend."],
    hint: ["To pada going to diikuti verb dasar, bukan V-ing.", "Going to is followed by a base verb, not V-ing."],
    explanation: ["What are you going to do…? menanyakan kegiatan yang direncanakan. Going adalah bagian konstruksi; verb kegiatan setelah to tetap do.", "What are you going to do…? asks about planned activities. Going belongs to the construction; the activity verb after to stays do."] },
];

export const QUESTION_PATTERN_QUESTIONS: BasicsQuestion[] = rows.map(row => ({
  id: `question-pattern-${row.key}`, topic: "questions", questionPattern: row.pattern,
  rule: questionPatternLabel(row.pattern, "id"), prompt: row.prompt, cue: row.cue, answer: row.answer,
  ...(row.acceptedAnswers ? { acceptedAnswers: [row.answer, ...row.acceptedAnswers] } : {}),
  context: row.context[0], hint: row.hint[0], explanation: row.explanation[0],
}));
export const QUESTION_PATTERN_QUESTIONS_EN: Record<string, BasicsQuestionEn> = Object.fromEntries(rows.map(row => [
  `question-pattern-${row.key}`, { rule: questionPatternLabel(row.pattern, "en"), context: row.context[1], hint: row.hint[1], explanation: row.explanation[1] },
]));

const t = token;
const ex = example;
export const QUESTION_GUIDE_ADDITIONS: Record<Locale, BasicsTopicGuide["rules"]> = {
  id: [
    { label: "Pertanyaan negatif · dugaan, rasa heran, dan tawaran", detail: "Gunakan auxiliary + n't + subjek: Isn't she coming? / Don't you work here? Bentuk tanpa kontraksi menempatkan not setelah subjek: Is she not coming? Pilih berdasarkan konteks, bukan sekadar menambahkan not. Saat menjawab, Yes, she is berarti ia datang; No, she isn't berarti ia tidak datang.",
      visual: { formula: [t("Auxiliary + n't", "verb"), t(" + subjek + predikat? · Auxiliary + subjek + "), t("not", "verb"), t(" + predikat?")], examples: [ex("compare", "Dugaan pembicara: orang tersebut akan datang.", t("Isn't", "verb"), t(" she coming?")), ex("correct", "Not setelah subjek pada bentuk tanpa kontraksi.", t("Is she "), t("not", "verb"), t(" coming?")), ex("incorrect", "Jangan menempatkan not utuh sebelum subjek dalam pola ini.", t("Is not she", "error"), t(" coming?"))] } },
    { label: "Pengantar opini berbeda dari pertanyaan informasi", detail: "Do you think (that) she will come? meminta pendapat; Do you know if/whether she will come? menanyakan pengetahuan. Think/suppose diikuti klausa pernyataan dengan that opsional; embedded yes/no setelah know memakai if/whether. Do you wonder whether…? menanyakan apakah seseorang bertanya-tanya, bukan otomatis menanyakan kejadian itu sendiri.",
      visual: { formula: [t("Do you think/suppose + (that) + "), t("subjek + verb", "clause"), t("? ≠ Do you know + if/whether + klausa?")], examples: [ex("compare", "Meminta perkiraan atau pendapat.", t("Do you think "), t("she will join us", "clause"), t("?")), ex("compare", "Menanyakan apakah lawan bicara memiliki informasinya.", t("Do you know "), t("if she will join us", "clause"), t("?"))] } },
    { label: "Konfirmasi dengan urutan pernyataan", detail: "You are moving to Bali? mempertahankan subjek + verb untuk memeriksa informasi yang baru didengar. Bentuk ini lazim dalam percakapan dan dapat ditulis di chat dengan konteks dan tanda tanya; bukan hanya mengubah semua pernyataan menjadi pertanyaan netral. Latihan teks tidak menilai intonasi lisan.",
      visual: { formula: [t("Subjek", "subject"), t(" + "), t("verb", "verb"), t(" + …? (konfirmasi)")], examples: [ex("compare", "Teman baru mengatakan akan pindah; kamu terkejut dan memastikan.", t("You", "subject"), t(" are moving to Bali?")), ex("compare", "Pertanyaan langsung memakai inversi.", t("Are", "verb"), t(" you moving to Bali?"))] } },
    { label: "Rencana masa depan · be going to", detail: "Are you going to apply? menanyakan niat atau rencana. Polanya be + subjek + going to + V1; untuk profesi gunakan going to be. Will dan going to tidak selalu dapat ditukar tanpa mengubah nuansa. May I…? melatih izin; jangan menganggap may/might/can/could sebagai pengganti will yang bebas untuk semua pertanyaan kemungkinan.",
      visual: { formula: [t("(WH +) "), t("am/is/are", "verb"), t(" + subjek + "), t("going to + V1", "infinitive"), t("?")], examples: [ex("correct", "Tanyakan niat dengan be sebelum subjek.", t("Are you going to apply", "verb"), t(" for the job?")), ex("correct", "Be setelah going to tetap bentuk dasar.", t("Is she going to "), t("be", "verb"), t(" a chef?"))] } },
  ],
  en: [
    { label: "Negative questions · expectations, surprise and offers", detail: "Use auxiliary + n't + subject: Isn't she coming? / Don't you work here? Uncontracted questions put not after the subject: Is she not coming? Choose the form for its context, rather than simply adding not. In replies, Yes, she is means she is coming; No, she isn't means she is not coming.",
      visual: { formula: [t("Auxiliary + n't", "verb"), t(" + subject + predicate? · Auxiliary + subject + "), t("not", "verb"), t(" + predicate?")], examples: [ex("compare", "The speaker expected the person to come.", t("Isn't", "verb"), t(" she coming?")), ex("correct", "Not follows the subject in the uncontracted form.", t("Is she "), t("not", "verb"), t(" coming?")), ex("incorrect", "Do not place full not before the subject in this pattern.", t("Is not she", "error"), t(" coming?"))] } },
    { label: "Opinion introductions versus information questions", detail: "Do you think (that) she will come? asks for an opinion; Do you know if/whether she will come? asks about knowledge. Think/suppose takes a statement clause with optional that; embedded yes/no questions after know use if/whether. Do you wonder whether…? asks whether someone wonders, rather than directly asking about the event.",
      visual: { formula: [t("Do you think/suppose + (that) + "), t("subject + verb", "clause"), t("? ≠ Do you know + if/whether + clause?")], examples: [ex("compare", "Asks for a prediction or opinion.", t("Do you think "), t("she will join us", "clause"), t("?")), ex("compare", "Asks whether the other person has the information.", t("Do you know "), t("if she will join us", "clause"), t("?"))] } },
    { label: "Confirmation with statement word order", detail: "You are moving to Bali? keeps subject + verb to check information just heard. It is used in conversation and can be written in chat with context and a question mark; not every statement becomes a neutral information question this way. Text practice does not assess spoken intonation.",
      visual: { formula: [t("Subject", "subject"), t(" + "), t("verb", "verb"), t(" + …? (confirmation)")], examples: [ex("compare", "Your friend has just announced a move; you confirm the surprising news.", t("You", "subject"), t(" are moving to Bali?")), ex("compare", "A direct question uses inversion.", t("Are", "verb"), t(" you moving to Bali?"))] } },
    { label: "Future plans · be going to", detail: "Are you going to apply? asks about an intention or plan. Use be + subject + going to + V1; use going to be before a profession. Will and going to are not always interchangeable in meaning. May I…? practises permission; do not treat may/might/can/could as free replacements for will in every possibility question.",
      visual: { formula: [t("(WH +) "), t("am/is/are", "verb"), t(" + subject + "), t("going to + V1", "infinitive"), t("?")], examples: [ex("correct", "Ask about an intention, with be before the subject.", t("Are you going to apply", "verb"), t(" for the job?")), ex("correct", "Be after going to stays in its base form.", t("Is she going to "), t("be", "verb"), t(" a chef?"))] } },
  ],
};
