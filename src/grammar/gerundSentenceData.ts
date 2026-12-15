import { VERBS } from "./data/verbs";
import type { SentenceForm, Subject, Tense, Verb } from "./types";

export const GERUND_FAMILIES = [
  { value: "gerund", label: "Gerund", description: "Kegiatan sebagai subjek atau setelah verb dan preposisi." },
  { value: "infinitive", label: "To-infinitive", description: "Keinginan, permintaan, tujuan, adjective, dan tugas." },
  { value: "contrast", label: "Perbandingan & makna", description: "Dua bentuk yang diterima atau yang mengubah makna." },
  { value: "advanced", label: "Bentuk lanjutan", description: "Negasi kegiatan, passive, perfect, dan continuous infinitive." },
] as const;
export type GerundFamily = typeof GERUND_FAMILIES[number]["value"];
export const GERUND_PATTERNS = [
  { value: "enjoy", family: "gerund", label: "enjoy + V-ing", rule: "Enjoy langsung diikuti kegiatan berbentuk V-ing.", example: "She enjoys reading some books." },
  { value: "avoid", family: "gerund", label: "avoid + V-ing", rule: "Avoid diikuti kegiatan yang dihindari dalam bentuk V-ing.", example: "We avoid driving at night." },
  { value: "verbGerund", family: "gerund", label: "Verb lain + V-ing", rule: "Finish, keep, mind, suggest, miss, dan practice memakai V-ing pada pola kegiatan ini.", example: "She finished writing the report." },
  { value: "gerundSubject", family: "gerund", label: "Gerund sebagai subjek", rule: "Gunakan frasa V-ing sebagai subjek kegiatan. Satu frasa kegiatan diperlakukan sebagai subjek tunggal.", example: "Reading some books takes time." },
  { value: "gerundComplement", family: "gerund", label: "Gerund sebagai pelengkap", rule: "Frasa gerund setelah be dapat menjelaskan kegiatan yang menjadi hobi atau aktivitas. Pada latihan ini gunakan V-ing sebagai pelengkap.", example: "My hobby is reading some books." },
  { value: "prepositionGerund", family: "gerund", label: "Preposition + V-ing", rule: "Kegiatan yang melengkapi preposisi memakai V-ing. Pelajari preposisi bersama ungkapannya.", example: "She is interested in learning English." },
  { value: "prepositionalTo", family: "gerund", label: "Preposisi to + V-ing", rule: "To dalam look forward to, object to, dan be used to adalah preposisi. Kegiatan sesudahnya memakai V-ing.", example: "I look forward to meeting you." },
  { value: "want", family: "infinitive", label: "want + to V1", rule: "Want langsung diikuti to + V1 untuk kegiatan yang diinginkan.", example: "She wants to learn a language." },
  { value: "infinitiveSubject", family: "infinitive", label: "To-infinitive sebagai subjek", rule: "Frasa to-infinitive dapat menjadi subjek, terutama pada gaya formal. Pada latihan ini gunakan to-infinitive sebagai subjek tunggal.", example: "To learn a new language takes time." },
  { value: "verbInfinitive", family: "infinitive", label: "Verb lain + to V1", rule: "Decide, plan, hope, promise, agree, need, dan refuse memakai to + V1 pada pola ini.", example: "They decided to leave early." },
  { value: "objectInfinitive", family: "infinitive", label: "Verb + orang + to V1", rule: "Orang setelah ask, tell, want, remind, atau encourage adalah pelaku kegiatan berikutnya. Gunakan kata ganti objek seperti me dan him.", example: "She asked me to wait outside." },
  { value: "purposeInfinitive", family: "infinitive", label: "Tujuan tindakan: to V1", rule: "To + V1 menyebut tujuan tindakan utama. Pelaku tujuan pada latihan ini sama dengan pelaku tindakan utama.", example: "I called her to confirm the meeting." },
  { value: "adjectiveInfinitive", family: "infinitive", label: "Adjective + to V1", rule: "Adjective tertentu dilengkapi to + V1. Adjective dengan preposisi, seperti interested in, mengikuti pola preposisinya.", example: "I am happy to help." },
  { value: "complementInfinitive", family: "infinitive", label: "Tugas / sasaran + be + to V1", rule: "To-infinitive setelah be menjelaskan isi tugas atau sasaran. Pada latihan ini gunakan to-infinitive sebagai pelengkap.", example: "My responsibility was to check the data." },
  { value: "nounInfinitive", family: "infinitive", label: "Noun / something + to V1", rule: "To-infinitive dapat melengkapi noun atau something/someone untuk menjelaskan kegiatan yang mungkin dilakukan.", example: "We have an opportunity to learn English." },
  { value: "tooEnough", family: "infinitive", label: "Too / enough + to V1", rule: "Too berada sebelum adjective, sedangkan enough sesudah adjective. Kegiatan berikutnya memakai to + V1.", example: "The box is too heavy to carry." },
  { value: "bothForms", family: "contrast", label: "Kedua bentuk diterima", rule: "Like, love, hate, prefer, start, dan begin menerima V-ing atau to + V1 dalam situasi yang dipilih di sini. Kedua jawaban diterima.", example: "I like reading. / I like to read." },
  { value: "wouldLike", family: "contrast", label: "Would like + to V1", rule: "Like untuk kesukaan umum dapat menerima dua bentuk. Would like untuk keinginan atau tawaran ini memakai to + V1.", example: "I would like to visit London." },
  { value: "stopMeaning", family: "contrast", label: "Stop: berhenti atau jeda", rule: "Stop + V-ing mengakhiri kegiatan itu. Stop + to V1 menjeda kegiatan lain untuk melakukan tujuan baru. Ikuti konteks soal.", example: "We stopped talking. / We stopped to talk." },
  { value: "rememberMeaning", family: "contrast", label: "Remember: ingatan atau tugas", rule: "Remember + V-ing mengenang tindakan sebelumnya. Remember + to V1 berkaitan dengan tugas yang perlu diingat untuk dilakukan.", example: "I remember locking the door. / I remember to lock the door." },
  { value: "tryMeaning", family: "contrast", label: "Try: mencoba cara atau berusaha", rule: "Try + V-ing mencoba suatu cara. Try + to V1 menekankan usaha melakukan tindakan; keberhasilan belum dipastikan.", example: "Try restarting the app. / Try to restart the app." },
  { value: "forgetMeaning", family: "contrast", label: "Forget: kenangan atau tugas", rule: "Forget + V-ing berkaitan dengan kenangan kejadian sebelumnya. Forget + to V1 berkaitan dengan tugas yang terlewat karena lupa.", example: "I will not forget meeting her. / I forgot to call her." },
  { value: "regretMeaning", family: "contrast", label: "Regret: penyesalan atau kabar", rule: "Regret + V-ing menyesali tindakan sebelumnya. Regret to inform/tell digunakan saat menyampaikan kabar buruk dengan sopan.", example: "I regret spending the money. / We regret to inform you of the delay." },
  { value: "meanMeaning", family: "contrast", label: "Mean: akibat atau niat", rule: "Mean + V-ing menyebut konsekuensi. Mean + to V1 menyatakan maksud atau niat.", example: "This delay means missing the train. / I mean to help the team." },
  { value: "goOnMeaning", family: "contrast", label: "Go on: lanjut atau tahap berikutnya", rule: "Go on + V-ing melanjutkan kegiatan yang sama. Go on + to V1 beralih ke kegiatan atau tahap berikutnya.", example: "She went on talking. / She went on to explain the result." },
  { value: "needPassive", family: "contrast", label: "Need + V-ing / to be V3", rule: "Untuk benda yang memerlukan tindakan, needs cleaning bermakna pasif dan setara dengan needs to be cleaned. Kedua bentuk diterima.", example: "The car needs cleaning. / The car needs to be cleaned." },
  { value: "negativeInfinitive", family: "advanced", label: "Not to V1", rule: "Not to V1 menegasikan kegiatan infinitive. Verb utama tetap positif pada latihan ini: decided not to leave berbeda dari did not decide to leave.", example: "She decided not to leave." },
  { value: "negativeGerund", family: "advanced", label: "Not + V-ing", rule: "Not sebelum gerund menegasikan kegiatan tersebut. Verb utama tetap positif pada latihan ini.", example: "He regrets not studying English." },
  { value: "passiveNonfinite", family: "advanced", label: "Being V3 / to be V3", rule: "Being + V3 atau to be + V3 menyatakan bahwa subjek menerima tindakan. Bentuk gerund/infinitive mengikuti verb utama.", example: "She enjoys being invited. / She hopes to be invited." },
  { value: "perfectNonfinite", family: "advanced", label: "Having V3 / to have V3", rule: "Having + V3 atau to have + V3 menempatkan kegiatan sebelum waktu verb utama. Bentuk perfect diminta secara eksplisit pada latihan ini.", example: "He admitted having broken the window. / She claims to have finished the project." },
  { value: "continuousInfinitive", family: "advanced", label: "To be + V-ing", rule: "To be + V-ing menyoroti kegiatan yang sedang berlangsung pada waktu yang dirujuk verb utama.", example: "She seems to be working hard." },
  { value: "perfectPassive", family: "advanced", label: "Perfect + passive", rule: "Having been + V3 atau to have been + V3 menyatakan tindakan yang diterima sebelum waktu verb utama.", example: "He recalls having been invited. / She claims to have been invited." },
] as const;
export type GerundPattern = typeof GERUND_PATTERNS[number]["value"];
export type NonfiniteShape = "ing" | "to" | "notIng" | "notTo" | "passiveIng" | "passiveTo" | "perfectIng" | "perfectTo" | "continuousTo" | "perfectPassiveIng" | "perfectPassiveTo";

// Explicit forms prevent extensions from producing decideed, finishs or stoped.
const extraForms: [string, string, string, string, string][] = [
  ["submit", "submits", "submitted", "submitted", "submitting"],
  ["enjoy", "enjoys", "enjoyed", "enjoyed", "enjoying"], ["avoid", "avoids", "avoided", "avoided", "avoiding"],
  ["want", "wants", "wanted", "wanted", "wanting"], ["keep", "keeps", "kept", "kept", "keeping"],
  ["mind", "minds", "minded", "minded", "minding"], ["suggest", "suggests", "suggested", "suggested", "suggesting"],
  ["miss", "misses", "missed", "missed", "missing"], ["practice", "practices", "practiced", "practiced", "practicing"],
  ["decide", "decides", "decided", "decided", "deciding"], ["hope", "hopes", "hoped", "hoped", "hoping"],
  ["promise", "promises", "promised", "promised", "promising"], ["agree", "agrees", "agreed", "agreed", "agreeing"],
  ["refuse", "refuses", "refused", "refused", "refusing"], ["remind", "reminds", "reminded", "reminded", "reminding"],
  ["encourage", "encourages", "encouraged", "encouraged", "encouraging"], ["confirm", "confirms", "confirmed", "confirmed", "confirming"],
  ["ensure", "ensures", "ensured", "ensured", "ensuring"], ["stop", "stops", "stopped", "stopped", "stopping"],
  ["remember", "remembers", "remembered", "remembered", "remembering"], ["try", "tries", "tried", "tried", "trying"],
  ["restart", "restarts", "restarted", "restarted", "restarting"], ["smoke", "smokes", "smoked", "smoked", "smoking"],
  ["regret", "regrets", "regretted", "regretted", "regretting"], ["inform", "informs", "informed", "informed", "informing"],
  ["mean", "means", "meant", "meant", "meaning"], ["go on", "goes on", "went on", "gone on", "going on"],
  ["look forward to", "looks forward to", "looked forward to", "looked forward to", "looking forward to"],
  ["object to", "objects to", "objected to", "objected to", "objecting to"],
  ["admit", "admits", "admitted", "admitted", "admitting"], ["claim", "claims", "claimed", "claimed", "claiming"],
  ["seem", "seems", "seemed", "seemed", "seeming"], ["recall", "recalls", "recalled", "recalled", "recalling"],
  ["would like", "would like", "would like", "would like", ""],
  ["would mind", "would mind", "would mind", "would mind", ""],
  ["check", "checks", "checked", "checked", "checking"], ["stay", "stays", "stayed", "stayed", "staying"],
  ["see", "sees", "saw", "seen", "seeing"], ["arrive", "arrives", "arrived", "arrived", "arriving"],
  ["need", "needs", "needed", "needed", "needing"], ["exercise", "exercises", "exercised", "exercised", "exercising"],
  ["say", "says", "said", "said", "saying"], ["talk", "talks", "talked", "talked", "talking"],
  ["improve", "improves", "improved", "improved", "improving"], ["rest", "rests", "rested", "rested", "resting"],
  ["thank", "thanks", "thanked", "thanked", "thanking"], ["hear", "hears", "heard", "heard", "hearing"],
  ["wake", "wakes", "woke", "woken", "waking"], ["tell", "tells", "told", "told", "telling"],
  ["lock", "locks", "locked", "locked", "locking"], ["borrow", "borrows", "borrowed", "borrowed", "borrowing"],
  ["join", "joins", "joined", "joined", "joining"], ["have", "has", "had", "had", "having"],
  ["travel", "travels", "traveled", "traveled", "traveling"], ["love", "loves", "loved", "loved", "loving"],
  ["hate", "hates", "hated", "hated", "hating"], ["prefer", "prefers", "preferred", "preferred", "preferring"],
  ["begin", "begins", "began", "begun", "beginning"], ["forget", "forgets", "forgot", "forgotten", "forgetting"],
  ["discuss", "discusses", "discussed", "discussed", "discussing"], ["break", "breaks", "broke", "broken", "breaking"],
];
const lexicon = new Map(VERBS.map(verb => [verb.base, verb]));
extraForms.forEach(([base, thirdSingular, past, participle, ing]) => lexicon.set(base, {
  base, thirdSingular, past, participle, ing, object: "", transitive: true, stative: false, objectNumber: "singular", oddPassive: true,
}));
export function gerundVerb(base: string): Verb {
  const verb = lexicon.get(base);
  if (!verb) throw new RangeError(`Missing gerund curriculum verb: ${base}`);
  return verb;
}
export interface Activity { base: string; object?: string; time?: string }
export interface GerundPiece { text: string; role: string; cue?: string }
export interface GerundTemplate {
  id: string; main: string; shape: NonfiniteShape; activities: Activity[];
  before?: GerundPiece[]; subjects?: Subject[]; subjectActivity?: boolean;
  tenses?: Tense[]; forms?: SentenceForm[]; alternatives?: NonfiniteShape[];
  context?: string; instruction?: string; splitPurpose?: boolean;
}
const a = (base: string, object?: string, time?: string): Activity => ({ base, object, time });
const p = (text: string, role = "Pelengkap", cue?: string): GerundPiece => ({ text, role, cue });
const noun = (text: string, number: Subject["number"] = "singular"): Subject => ({ text, person: 3, number, entity: "thing" });
const one = (main: string, shape: NonfiniteShape, activities: Activity[], options: Omit<Partial<GerundTemplate>, "main" | "shape" | "activities"> = {}): GerundTemplate => ({ id: main, main, shape, activities, ...options });
const presentPast: Tense[] = ["presentSimple", "pastSimple"];
const statements: SentenceForm[] = ["positive"];
const everyday = [a("read", "some books"), a("cook", "a meal"), a("play", "football"), a("learn", "a language")];

/** Curated frames keep activities, people and complements compatible. */
export const GERUND_TEMPLATES: Record<GerundPattern, GerundTemplate[]> = {
  enjoy: [one("enjoy", "ing", everyday)],
  avoid: [one("avoid", "ing", [a("eat", "too much sugar"), a("drive", undefined, "at night"), a("use", "the phone", "before bed"), a("spend", "too much money")])],
  want: [one("want", "to", [a("read", "some books"), a("cook", "a meal"), a("buy", "a new book"), a("learn", "a language")])],
  verbGerund: [
    one("finish", "ing", [a("write", "the report"), a("clean", "the kitchen"), a("read", "the book")]),
    one("keep", "ing", [a("try"), a("practice", "English"), a("work", "hard")]),
    one("would mind", "ing", [a("open", "the window"), a("wait", "outside")], { id: "mind-request", subjects: [{ text: "you", person: 2, number: "singular", entity: "person" }], tenses: ["presentSimple"], forms: ["yesNoQuestion"], context: "Minta dengan sopan apakah lawan bicara bersedia melakukan kegiatan ini. Gunakan Would you mind." }),
    one("mind", "ing", [a("open", "the window"), a("wait", "outside")], { id: "mind-negative", forms: ["negative"] }),
    one("suggest", "ing", [a("take", "the morning train"), a("check", "the data")]),
    one("miss", "ing", [a("play", "football"), a("work", "with the team")]),
    one("practice", "ing", [a("speak", "English"), a("play", "the guitar")]),
  ],
  verbInfinitive: [
    one("decide", "to", [a("leave", "early"), a("stay", "at home")]),
    one("plan", "to", [a("visit", "Bandung"), a("study", "English")]),
    one("hope", "to", [a("see", "you soon"), a("visit", "London")]),
    one("promise", "to", [a("arrive", "on time"), a("help", "the team")]),
    one("agree", "to", [a("help", "the team"), a("check", "the report")]),
    one("need", "to", [a("check", "the schedule"), a("buy", "a new book")]),
    one("refuse", "to", [a("sign", "the document"), a("leave", "the room")]),
  ],
  gerundSubject: [
    one("take", "ing", [a("read", "some books"), a("learn", "a new language")], { id: "activity-takes-time", subjectActivity: true, before: [p("time")], instruction: "Gunakan gerund sebagai subjek kegiatan; predikat utama adalah take time." }),
    one("be", "ing", [a("swim", undefined, "every morning"), a("exercise", undefined, "regularly")], { id: "activity-is-healthy", subjectActivity: true, before: [p("healthy")], instruction: "Gunakan gerund sebagai subjek kegiatan dan be sebagai predikat utama." }),
    one("help", "ing", [a("read", "books"), a("practice", "English")], { id: "activity-helps", subjectActivity: true, before: [p("the students")], instruction: "Gunakan gerund sebagai subjek kegiatan. Satu frasa kegiatan memakai agreement tunggal." }),
  ],
  gerundComplement: [one("be", "ing", [a("read", "some books"), a("play", "the guitar"), a("swim")], {
    subjects: [noun("my hobby"), noun("my favorite activity")], instruction: "Gunakan gerund sebagai pelengkap setelah be untuk menyebut kegiatan yang menjadi hobi." })],
  infinitiveSubject: [one("take", "to", [a("learn", "a new language"), a("build", "a website")], {
    subjectActivity: true, before: [p("time")], instruction: "Gunakan to-infinitive sebagai subjek tunggal pada kalimat formal ini; predikat utama adalah take time." })],
  prepositionGerund: [
    one("be", "ing", [a("learn", "English"), a("make", "short films"), a("swim")], { id: "interested-in", before: [p("interested in", "Adjective + preposisi")] }),
    one("be", "ing", [a("solve", "problems"), a("cook", "a meal")], { id: "good-at", before: [p("good at", "Adjective + preposisi")] }),
    one("be", "ing", [a("ensure", "data accuracy"), a("check", "the reports")], { id: "responsible-for", before: [p("responsible for", "Adjective + preposisi")] }),
    one("be", "ing", [a("improve", "customer engagement"), a("check", "the data")], { id: "useful-for", subjects: [noun("this tool"), noun("these tools", "plural")], before: [p("useful for", "Adjective + preposisi")] }),
    one("leave", "ing", [a("say", "goodbye"), a("check", "the schedule")], { id: "without", before: [p("without", "Preposisi")] }),
    one("talk", "ing", [a("start", "a new business"), a("visit", "London")], { id: "about", before: [p("about", "Preposisi")] }),
    one("improve", "ing", [a("practice", "English"), a("read", "books")], { id: "by", before: [p("by", "Preposisi")] }),
    one("wash", "ing", [a("eat", "dinner"), a("cook", "a meal")], { id: "before", before: [p("the dishes", "Objek"), p("before", "Preposisi")] }),
    one("rest", "ing", [a("finish", "the work"), a("clean", "the kitchen")], { id: "after", before: [p("after", "Preposisi")] }),
    one("thank", "ing", [a("help", "the team"), a("check", "the data")], { id: "for", before: [p("her", "Objek orang"), p("for", "Preposisi")] }),
  ],
  prepositionalTo: [
    one("look forward to", "ing", [a("meet", "you"), a("visit", "London"), a("hear", "from you")]),
    one("object to", "ing", [a("work", "late"), a("pay", "extra fees")]),
    one("be", "ing", [a("work", "late"), a("wake", "up early")], { id: "be-used-to", before: [p("used to", "Ungkapan + preposisi")], context: "Makna yang diminta adalah sudah terbiasa, bukan kebiasaan masa lalu yang berhenti." }),
  ],
  objectInfinitive: [
    one("ask", "to", [a("wait", "outside"), a("check", "the report")], { before: [p("me", "Objek orang")] }),
    one("tell", "to", [a("close", "the door"), a("stay", "at home")], { before: [p("him", "Objek orang")] }),
    one("want", "to", [a("help", "the team"), a("arrive", "on time")], { before: [p("her", "Objek orang")] }),
    one("remind", "to", [a("call", "Ana"), a("lock", "the door")], { before: [p("us", "Objek orang")] }),
    one("encourage", "to", [a("practice", "English"), a("try", "a new activity")], { before: [p("them", "Objek orang")] }),
  ],
  purposeInfinitive: [
    one("call", "to", [a("confirm", "the meeting"), a("ask", "a question")], { before: [p("her", "Objek orang")], splitPurpose: true }),
    one("visit", "to", [a("borrow", "some books"), a("read", "some books")], { before: [p("the library", "Objek")], splitPurpose: true }),
    one("save", "to", [a("buy", "a new bike"), a("visit", "London")], { before: [p("money", "Objek")], splitPurpose: true }),
  ],
  adjectiveInfinitive: [
    one("be", "to", [a("help"), a("join", "the team")], { id: "happy", before: [p("happy", "Adjective")] }),
    one("be", "to", [a("leave"), a("start", "the lesson")], { id: "ready", before: [p("ready", "Adjective")] }),
    one("be", "to", [a("check", "the data"), a("practice", "English")], { id: "important", subjects: [noun("it")], before: [p("important", "Adjective")] }),
    one("be", "to", [a("follow"), a("use")], { id: "easy", subjects: [noun("this map"), noun("these maps", "plural")], before: [p("easy", "Adjective")] }),
  ],
  complementInfinitive: [
    one("be", "to", [a("ensure", "data accuracy"), a("check", "each report")], { id: "responsibility", subjects: [noun("my responsibility")], instruction: "Jelaskan isi tanggung jawab dengan pelengkap to-infinitive setelah be." }),
    one("be", "to", [a("finish", "the course"), a("learn", "English")], { id: "goal", subjects: [noun("my goal"), noun("our goal")], instruction: "Jelaskan sasaran dengan pelengkap to-infinitive setelah be." }),
    one("be", "to", [a("build", "websites"), a("help", "the students")], { id: "job", subjects: [noun("my job")], instruction: "Jelaskan tugas dengan pelengkap to-infinitive setelah be." }),
  ],
  nounInfinitive: [
    one("have", "to", [a("learn", "English"), a("visit", "London")], { id: "opportunity", before: [p("an opportunity", "Noun")] }),
    one("need", "to", [a("read"), a("eat")], { id: "something", before: [p("something", "Kata ganti tak tentu")] }),
    one("have", "to", [a("talk", "to")], { id: "someone", before: [p("someone", "Kata ganti tak tentu")] }),
  ],
  tooEnough: [
    one("be", "to", [a("carry"), a("move")], { id: "too-heavy", subjects: [noun("the box"), noun("these boxes", "plural")], before: [p("too heavy", "Too + adjective", "too · heavy")] }),
    one("be", "to", [a("drive"), a("travel", "alone")], { id: "old-enough", before: [p("old enough", "Adjective + enough", "old · enough")] }),
  ],
  bothForms: ["like", "love", "hate", "prefer", "start", "begin"].map(main => one(main, "ing", [a("read", "some books"), a("learn", "English")], { alternatives: ["to"], context: "Kegiatan umum; V-ing dan to + V1 sama-sama diterima pada soal ini." })),
  wouldLike: [one("would like", "to", [a("visit", "London"), a("buy", "a new book"), a("learn", "English")], { tenses: ["presentSimple"], context: "Sampaikan keinginan atau tawaran sopan dengan would like. Label Present merujuk pada situasi sekarang; gunakan would, bukan will." })],
  stopMeaning: [
    one("stop", "ing", [a("talk"), a("smoke"), a("use", "the phone")], { id: "stop-activity", context: "Kegiatan pada bahan adalah kegiatan yang dihentikan, bukan tujuan suatu jeda." }),
    one("stop", "to", [a("talk"), a("buy", "some coffee"), a("eat", "lunch")], { id: "stop-purpose", context: "Pelaku menjeda perjalanan atau kegiatan lain untuk melakukan kegiatan pada bahan." }),
  ],
  rememberMeaning: [
    one("remember", "ing", [a("lock", "the door"), a("meet", "Ana")], { id: "remember-memory", context: "Yang dibahas adalah ingatan tentang kejadian yang sudah berlangsung sebelum diingat." }),
    one("remember", "to", [a("lock", "the door"), a("call", "Ana")], { id: "remember-task", context: "Yang dibahas adalah mengingat suatu tugas agar dilakukan, bukan mengenang pengalaman." }),
  ],
  tryMeaning: [
    one("try", "ing", [a("restart", "the app"), a("read", "a book")], { id: "try-method", context: "Kegiatan ini dicoba sebagai cara mengatasi masalah untuk melihat apakah cara itu membantu." }),
    one("try", "to", [a("restart", "the app"), a("open", "the door")], { id: "try-effort", context: "Kegiatan ini membutuhkan usaha karena ada hambatan. Yang ditekankan adalah upaya, bukan menguji suatu solusi." }),
  ],
  forgetMeaning: [
    one("forget", "ing", [a("meet", "Ana"), a("visit", "London")], { id: "forget-memory", tenses: ["futureSimple"], forms: ["negative"], context: "Nyatakan bahwa kenangan tentang pengalaman yang sudah terjadi tidak akan dilupakan." }),
    one("forget", "to", [a("call", "Ana"), a("lock", "the door")], { id: "forget-task", tenses: presentPast, context: "Yang dibahas adalah tugas yang terlewat karena lupa, bukan hilangnya kenangan suatu pengalaman." }),
  ],
  regretMeaning: [
    one("regret", "ing", [a("spend", "too much money"), a("leave", "the team")], { id: "regret-past", context: "Yang dibahas adalah penyesalan atas tindakan sebelumnya." }),
    one("regret", "to", [a("inform", "you of the delay"), a("tell", "you the bad news")], { id: "regret-news", tenses: ["presentSimple"], forms: statements, context: "Sampaikan kabar buruk dengan sopan menggunakan regret; kabarnya disampaikan sekarang." }),
  ],
  meanMeaning: [
    one("mean", "ing", [a("miss", "the train"), a("work", "late")], { id: "mean-result", subjects: [noun("this delay"), noun("these delays", "plural")], context: "Mean menyebut konsekuensi keterlambatan ini; tidak menyatakan niat seseorang." }),
    one("mean", "to", [a("help", "the team"), a("call", "Ana")], { id: "mean-intention", context: "Mean menyatakan maksud atau niat pelaku melakukan kegiatan pada bahan." }),
  ],
  goOnMeaning: [
    one("go on", "ing", [a("talk"), a("work", "on the report")], { id: "go-on-same", context: "Pelaku melanjutkan kegiatan yang sama seperti sebelumnya." }),
    one("go on", "to", [a("explain", "the result"), a("discuss", "the next topic")], { id: "go-on-next", context: "Setelah menyelesaikan kegiatan sebelumnya, pelaku beralih ke kegiatan berikutnya pada bahan." }),
  ],
  needPassive: [one("need", "ing", [a("clean"), a("repair")], { id: "car-needs", subjects: [noun("the car"), noun("these cars", "plural")], alternatives: ["passiveTo"], context: "Benda pada subjek memerlukan tindakan dari seseorang. Maknanya pasif; kedua pola yang setara diterima." })],
  negativeInfinitive: [one("decide", "notTo", [a("leave"), a("buy", "the car")], { forms: statements, context: "Keputusan dibuat untuk tidak melakukan kegiatan tersebut. Negasi berada pada kegiatan infinitive; verb decide tetap positif." })],
  negativeGerund: [one("regret", "notIng", [a("study", "English"), a("help", "the team")], { forms: statements, context: "Pelaku menyesali tidak dilakukannya kegiatan tersebut. Regret tetap positif; negasikan gerund." })],
  passiveNonfinite: [
    one("enjoy", "passiveIng", [a("invite", "to meetings"), a("ask", "for advice")], { context: "Subjek menerima tindakan, bukan melakukan tindakan pada orang lain. Gunakan gerund pasif." }),
    one("hope", "passiveTo", [a("invite", "to the meeting"), a("choose", "for the team")], { context: "Subjek berharap menerima tindakan dari seseorang. Gunakan infinitive pasif." }),
  ],
  perfectNonfinite: [
    one("admit", "perfectIng", [a("break", "the window"), a("make", "a mistake")], { context: "Tindakan sudah terjadi sebelum pengakuan. Pada soal ini gunakan gerund perfect (having + V3)." }),
    one("claim", "perfectTo", [a("finish", "the project"), a("check", "the data")], { context: "Menurut pernyataan pelaku, tindakan sudah selesai sebelum pernyataan itu. Gunakan infinitive perfect (to have + V3)." }),
  ],
  continuousInfinitive: [one("seem", "continuousTo", [a("work", "hard"), a("read", "some books")], { tenses: presentPast, context: "Kegiatan tampaknya sedang berlangsung pada waktu yang dirujuk seem. Gunakan infinitive continuous (to be + V-ing)." })],
  perfectPassive: [
    one("recall", "perfectPassiveIng", [a("invite", "to the meeting"), a("choose", "for the team")], { context: "Subjek mengingat tindakan yang telah diterimanya sebelumnya. Gunakan gerund perfect passive (having been + V3)." }),
    one("claim", "perfectPassiveTo", [a("invite", "to the meeting"), a("choose", "for the team")], { context: "Subjek menyatakan telah menerima tindakan sebelum pernyataannya. Gunakan infinitive perfect passive (to have been + V3)." }),
  ],
};
