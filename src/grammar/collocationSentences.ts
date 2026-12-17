import { SUBJECTS } from "./data/subjects";
import { conjugateVerbal, verbalClusters } from "./engine";
import { FORM_LABELS, TENSE_LABELS } from "./labels";
import type { Question, SentenceForm, Tense, Verb } from "./types";

export const COLLOCATION_PATTERNS = [
  { value: "makeDo", label: "make vs do", labelEn: "make vs do" },
  { value: "takeHave", label: "take & have", labelEn: "take & have" },
  { value: "highFrequency", label: "Ungkapan umum", labelEn: "Common chunks" },
  { value: "troublesomeVerbs", label: "raise/rise, set/sit, lay/lie", labelEn: "raise/rise, set/sit, lay/lie" },
] as const;

export type CollocationPattern = typeof COLLOCATION_PATTERNS[number]["value"];
export const COLLOCATION_TENSES: Tense[] = ["presentSimple", "pastSimple", "futureSimple"];
export const COLLOCATION_FORMS: SentenceForm[] = ["positive", "negative", "yesNoQuestion"];

interface CollocationEntry {
  pattern: CollocationPattern;
  base: string;
  thirdSingular: string;
  past: string;
  participle: string;
  ing: string;
  object: string;
  /** Cue shown without leaking the target verb. */
  cueBlank: string;
  choices: string;
  meaningId: string;
  meaningEn: string;
  explanationId: string;
  explanationEn: string;
}

const ENTRIES: readonly CollocationEntry[] = [
  // 1. make vs do
  {
    pattern: "makeDo", base: "make", thirdSingular: "makes", past: "made", participle: "made", ing: "making",
    object: "a decision", cueBlank: "___ a decision", choices: "make / do",
    meaningId: "membuat keputusan", meaningEn: "reach a decision",
    explanationId: "Pasangan kata alami untuk keputusan adalah “make a decision” (bukan do).",
    explanationEn: "The natural collocation is “make a decision” (not do).",
  },
  {
    pattern: "makeDo", base: "make", thirdSingular: "makes", past: "made", participle: "made", ing: "making",
    object: "great progress", cueBlank: "___ great progress", choices: "make / do",
    meaningId: "mencapai kemajuan besar", meaningEn: "advance significantly",
    explanationId: "“Progress” berpasangan dengan “make”: “make great progress”.",
    explanationEn: "“Progress” pairs naturally with “make”: “make great progress”.",
  },
  {
    pattern: "makeDo", base: "make", thirdSingular: "makes", past: "made", participle: "made", ing: "making",
    object: "a mistake", cueBlank: "___ a mistake", choices: "make / do",
    meaningId: "membuat kesalahan", meaningEn: "commit an error",
    explanationId: "Kesalahan berpasangan dengan “make”: “make a mistake”.",
    explanationEn: "Mistakes pair with “make”: “make a mistake”.",
  },
  {
    pattern: "makeDo", base: "make", thirdSingular: "makes", past: "made", participle: "made", ing: "making",
    object: "a reservation", cueBlank: "___ a reservation", choices: "make / do",
    meaningId: "melakukan reservasi", meaningEn: "book a table or room",
    explanationId: "Reservasi berpasangan dengan “make”: “make a reservation”.",
    explanationEn: "Reservations pair with “make”: “make a reservation”.",
  },
  {
    pattern: "makeDo", base: "do", thirdSingular: "does", past: "did", participle: "done", ing: "doing",
    object: "the homework", cueBlank: "___ the homework", choices: "make / do",
    meaningId: "mengerjakan PR", meaningEn: "complete the homework",
    explanationId: "Tugas/pekerjaan seperti “homework” berpasangan dengan “do” (bukan make).",
    explanationEn: "Tasks like “homework” pair with “do” (not make).",
  },
  {
    pattern: "makeDo", base: "do", thirdSingular: "does", past: "did", participle: "done", ing: "doing",
    object: "the assignment", cueBlank: "___ the assignment", choices: "make / do",
    meaningId: "mengerjakan tugas", meaningEn: "complete the assignment",
    explanationId: "“Assignment” berpasangan dengan “do”: “do the assignment”.",
    explanationEn: "“Assignment” pairs naturally with “do”: “do the assignment”.",
  },
  {
    pattern: "makeDo", base: "do", thirdSingular: "does", past: "did", participle: "done", ing: "doing",
    object: "business together", cueBlank: "___ business together", choices: "make / do",
    meaningId: "berbisnis bersama", meaningEn: "work together commercially",
    explanationId: "Ungkapan baku untuk berbisnis adalah “do business” (bukan make business).",
    explanationEn: "The natural collocation is “do business” (not make business).",
  },

  // 2. take & have
  {
    pattern: "takeHave", base: "take", thirdSingular: "takes", past: "took", participle: "taken", ing: "taking",
    object: "a short break", cueBlank: "___ a short break", choices: "take / make / do",
    meaningId: "beristirahat sejenak", meaningEn: "pause for a short rest",
    explanationId: "Istirahat sejenak berpasangan dengan “take”: “take a short break”.",
    explanationEn: "Breaks pair naturally with “take”: “take a short break”.",
  },
  {
    pattern: "takeHave", base: "take", thirdSingular: "takes", past: "took", participle: "taken", ing: "taking",
    object: "careful notes", cueBlank: "___ careful notes", choices: "take / do / give",
    meaningId: "mencatat dengan teliti", meaningEn: "write down careful notes",
    explanationId: "Mencatat berpasangan dengan “take”: “take notes”.",
    explanationEn: "Notes pair naturally with “take”: “take notes”.",
  },
  {
    pattern: "takeHave", base: "take", thirdSingular: "takes", past: "took", participle: "taken", ing: "taking",
    object: "responsibility", cueBlank: "___ responsibility", choices: "take / make / do",
    meaningId: "mengambil tanggung jawab", meaningEn: "accept accountability",
    explanationId: "“Responsibility” berpasangan dengan “take”: “take responsibility”.",
    explanationEn: "“Responsibility” pairs with “take”: “take responsibility”.",
  },
  {
    pattern: "takeHave", base: "have", thirdSingular: "has", past: "had", participle: "had", ing: "having",
    object: "a quick look", cueBlank: "___ a quick look", choices: "have / do / make",
    meaningId: "melihat sekilas", meaningEn: "glance quickly",
    explanationId: "“Have a quick look” adalah pasangan kata alami untuk melihat sekilas.",
    explanationEn: "“Have a quick look” is a natural collocation for glancing quickly.",
  },
  {
    pattern: "takeHave", base: "have", thirdSingular: "has", past: "had", participle: "had", ing: "having",
    object: "a useful conversation", cueBlank: "___ a useful conversation", choices: "have / do / make",
    meaningId: "melakukan percakapan yang berguna", meaningEn: "hold a useful conversation",
    explanationId: "Percakapan berpasangan dengan “have”: “have a conversation”.",
    explanationEn: "Conversations pair naturally with “have”: “have a conversation”.",
  },

  // 3. High-frequency chunks
  {
    pattern: "highFrequency", base: "meet", thirdSingular: "meets", past: "met", participle: "met", ing: "meeting",
    object: "the project deadline", cueBlank: "___ the project deadline", choices: "meet / catch / do",
    meaningId: "memenuhi tenggat waktu proyek", meaningEn: "finish on time before the deadline",
    explanationId: "Ungkapan baku untuk memenuhi tenggat waktu adalah “meet a deadline”.",
    explanationEn: "The natural collocation for finishing on time is “meet a deadline”.",
  },
  {
    pattern: "highFrequency", base: "pay", thirdSingular: "pays", past: "paid", participle: "paid", ing: "paying",
    object: "close attention", cueBlank: "___ close attention", choices: "pay / give / make",
    meaningId: "memperhatikan dengan saksama", meaningEn: "focus carefully",
    explanationId: "Memperhatikan berpasangan dengan “pay”: “pay attention”.",
    explanationEn: "Attention pairs naturally with “pay”: “pay attention”.",
  },
  {
    pattern: "highFrequency", base: "keep", thirdSingular: "keeps", past: "kept", participle: "kept", ing: "keeping",
    object: "the promise", cueBlank: "___ the promise", choices: "keep / hold / save",
    meaningId: "menepati janji", meaningEn: "fulfill a promise",
    explanationId: "Menepati janji berpasangan dengan “keep”: “keep a promise”.",
    explanationEn: "Fulfilling a promise pairs with “keep”: “keep a promise”.",
  },
  {
    pattern: "highFrequency", base: "save", thirdSingular: "saves", past: "saved", participle: "saved", ing: "saving",
    object: "a lot of time", cueBlank: "___ a lot of time", choices: "save / keep / hold",
    meaningId: "menghemat banyak waktu", meaningEn: "avoid wasting time",
    explanationId: "Menghemat waktu berpasangan dengan “save”: “save time”.",
    explanationEn: "Avoiding wasted time pairs with “save”: “save time”.",
  },
  {
    pattern: "highFrequency", base: "get", thirdSingular: "gets", past: "got", participle: "gotten", ing: "getting",
    object: "home early", cueBlank: "___ home early", choices: "get / reach / arrive",
    meaningId: "tiba di rumah lebih awal", meaningEn: "arrive home early",
    explanationId: "Ungkapan alami untuk tiba di rumah tanpa preposisi adalah “get home”.",
    explanationEn: "The natural everyday chunk for arriving home (without “to”) is “get home”.",
  },

  // 4. Troublesome verbs: raise/rise, set/sit, lay/lie
  {
    pattern: "troublesomeVerbs", base: "raise", thirdSingular: "raises", past: "raised", participle: "raised", ing: "raising",
    object: "the budget", cueBlank: "___ the budget", choices: "raise / rise",
    meaningId: "menaikkan anggaran (transitif + objek)", meaningEn: "increase the budget (transitive + object)",
    explanationId: "Karena ada objek langsung (“the budget”), gunakan kata kerja transitif “raise” (bukan rise).",
    explanationEn: "Because there is a direct object (“the budget”), use transitive “raise” (not rise).",
  },
  {
    pattern: "troublesomeVerbs", base: "rise", thirdSingular: "rises", past: "rose", participle: "risen", ing: "rising",
    object: "early every morning", cueBlank: "___ early every morning", choices: "raise / rise",
    meaningId: "bangun lebih pagi (intransitif, tanpa objek)", meaningEn: "get up early (intransitive, no object)",
    explanationId: "Tanpa objek langsung, gunakan kata kerja intransitif “rise” (Past: rose).",
    explanationEn: "With no direct object, use intransitive “rise” (Past: rose).",
  },
  {
    pattern: "troublesomeVerbs", base: "set", thirdSingular: "sets", past: "set", participle: "set", ing: "setting",
    object: "the folder on the desk", cueBlank: "___ the folder on the desk", choices: "set / sit",
    meaningId: "meletakkan map di meja (transitif + objek)", meaningEn: "place the folder on the desk (transitive + object)",
    explanationId: "Karena ada objek (“the folder”), gunakan transitif “set” (bukan sit).",
    explanationEn: "Because there is an object (“the folder”), use transitive “set” (not sit).",
  },
  {
    pattern: "troublesomeVerbs", base: "sit", thirdSingular: "sits", past: "sat", participle: "sat", ing: "sitting",
    object: "near the window", cueBlank: "___ near the window", choices: "set / sit",
    meaningId: "duduk di dekat jendela (intransitif, tanpa objek)", meaningEn: "be seated near the window (intransitive, no object)",
    explanationId: "Untuk duduk (tanpa objek), gunakan intransitif “sit” (Past: sat).",
    explanationEn: "For being seated (no object), use intransitive “sit” (Past: sat).",
  },
  {
    pattern: "troublesomeVerbs", base: "lay", thirdSingular: "lays", past: "laid", participle: "laid", ing: "laying",
    object: "the keys on the table", cueBlank: "___ the keys on the table", choices: "lay / lie",
    meaningId: "meletakkan kunci di meja (transitif + objek)", meaningEn: "put the keys on the table (transitive + object)",
    explanationId: "Meletakkan sesuatu (+ objek) memakai transitif “lay” (Past: laid).",
    explanationEn: "Placing an object uses transitive “lay” (Past: laid).",
  },
  {
    pattern: "troublesomeVerbs", base: "lie", thirdSingular: "lies", past: "lay", participle: "lain", ing: "lying",
    object: "on the sofa", cueBlank: "___ on the sofa", choices: "lay / lie",
    meaningId: "berbaring di sofa (intransitif, tanpa objek)", meaningEn: "recline on the sofa (intransitive, no object)",
    explanationId: "Berbaring (tanpa objek) memakai intransitif “lie” (Past: lay).",
    explanationEn: "Reclining (no object) uses intransitive “lie” (Past: lay).",
  },
];

const subjects = SUBJECTS.filter(s => ["I", "you", "we", "they", "he", "she", "Emma"].includes(s.text));

function toVerb(entry: CollocationEntry): Verb {
  return {
    base: entry.base,
    thirdSingular: entry.thirdSingular,
    past: entry.past,
    participle: entry.participle,
    ing: entry.ing,
    object: entry.object,
    transitive: true,
    stative: false,
    objectNumber: "singular",
    oddPassive: true,
  };
}

export function collocationPatternLabel(pattern: string | undefined, locale: "id" | "en" = "id"): string {
  const found = COLLOCATION_PATTERNS.find(item => item.value === pattern);
  if (!found) return locale === "en" ? "All patterns" : "Semua pola";
  return locale === "en" ? found.labelEn : found.label;
}

export function buildCollocationQuestion(
  tense: Tense,
  form: SentenceForm,
  pattern: CollocationPattern,
  previousAnswer?: string,
): Question {
  if (!COLLOCATION_TENSES.includes(tense) || !COLLOCATION_FORMS.includes(form)
    || !COLLOCATION_PATTERNS.some(p => p.value === pattern)) {
    throw new RangeError("Unsupported collocation combination");
  }

  const matching = ENTRIES.filter(e => e.pattern === pattern);
  const candidates = matching.flatMap(entry => subjects.map(subject => {
    const verb = toVerb(entry);
    const answer = conjugateVerbal(tense, subject, verb, form);
    return { entry, subject, verb, answer };
  }));

  const remaining = candidates.filter(item => item.answer !== previousAnswer);
  const pool = remaining.length ? remaining : candidates;
  const { entry, subject, verb, answer } = pool[Math.floor(Math.random() * pool.length)];
  const clusters = verbalClusters(tense, subject, verb);
  const patternInfo = COLLOCATION_PATTERNS.find(p => p.value === pattern)!;

  return {
    tense,
    mode: "verbal",
    form,
    subject,
    verb,
    answer,
    focused: {
      label: "Collocations & Natural Chunks",
      instruction: `Makna: ${entry.meaningId}. Pilih kata kerja pasangan yang alami (${entry.choices}) lalu susun kalimat sesuai tense dan bentuk pada label.`,
      rows: [{
        label: "Bahan kalimat",
        detail: `${patternInfo.label} · ${TENSE_LABELS[tense]} · Verbal · ${FORM_LABELS[form]}`,
        cues: {
          subject: subject.text,
          verb: entry.choices,
          complement: entry.cueBlank,
          parts: [
            { text: subject.text, role: "subject" },
            { text: entry.cueBlank, role: "cue" },
            { text: entry.choices, role: "cue" },
          ],
        },
      }],
      explanation: entry.explanationId,
      alternatives: [],
      analysis: {
        parts: [
          ...(form === "yesNoQuestion" ? [{ text: clusters.aux, role: "Auxiliary" }] : []),
          { text: subject.text, role: "Subjek" },
          ...(form === "negative" ? [{ text: clusters.aux, role: "Auxiliary" }, { text: "not", role: "Negasi" }] : []),
          { text: form === "positive" ? clusters.positiveCluster : clusters.afterAux, role: "Verb pasangan" },
          { text: entry.object, role: "Pasangan kata" },
        ],
      },
      en: {
        label: "Collocations & Natural Chunks",
        instruction: `Meaning: ${entry.meaningEn}. Choose the natural verb collocation (${entry.choices}) and build the sentence in the tense and form shown.`,
        rows: [{
          label: "Sentence cues",
          detail: `${patternInfo.labelEn} · ${TENSE_LABELS[tense]} · Verbal · ${FORM_LABELS[form]}`,
        }],
        explanation: entry.explanationEn,
      },
    },
  };
}
