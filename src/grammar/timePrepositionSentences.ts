import { SUBJECTS } from "./data/subjects";
import { VERBS } from "./data/verbs";
import { conjugateVerbal, verbalClusters } from "./engine";
import { FORM_LABELS, TENSE_LABELS } from "./labels";
import type { Question, SentenceForm, Tense, Verb } from "./types";
import type { Locale } from "../i18n";

export const TIME_PREPOSITION_PATTERNS = [
  { value: "timeClock", label: "Waktu · jam & titik (at)", labelEn: "Time · clock & moments (at)" },
  { value: "timeDay", label: "Waktu · hari & tanggal (on)", labelEn: "Time · days & dates (on)" },
  { value: "timePeriod", label: "Waktu · bulan & bagian hari (in)", labelEn: "Time · months & parts of day (in)" },
  { value: "timeBare", label: "Waktu · tanpa preposisi", labelEn: "Time · no preposition" },
  { value: "placeAt", label: "Tempat · titik & lokasi (at)", labelEn: "Place · points & spots (at)" },
  { value: "placeOn", label: "Tempat · permukaan & lantai (on)", labelEn: "Place · surfaces & floors (on)" },
  { value: "placeIn", label: "Tempat · ruang & wilayah (in)", labelEn: "Place · enclosed spaces & areas (in)" },
  { value: "timeFor", label: "Waktu - durasi (for)", labelEn: "Time - duration (for)" },
  { value: "timeSince", label: "Waktu - titik awal (since)", labelEn: "Time - starting point (since)" },
  { value: "timeBy", label: "Waktu - batas akhir (by)", labelEn: "Time - deadline (by)" },
  { value: "timeDuring", label: "Waktu - selama peristiwa (during)", labelEn: "Time - during an event (during)" },
  { value: "placeUnder", label: "Tempat - di bawah (under)", labelEn: "Place - under" },
  { value: "placeBehind", label: "Tempat - di belakang (behind)", labelEn: "Place - behind" },
  { value: "placeBetween", label: "Tempat - di antara (between)", labelEn: "Place - between" },
  { value: "placeNextTo", label: "Tempat - di sebelah (next to)", labelEn: "Place - next to" },
  { value: "placeTo", label: "Gerak - tujuan (to)", labelEn: "Movement - destination (to)" },
  { value: "placeInto", label: "Gerak - masuk (into)", labelEn: "Movement - into" },
  { value: "placeOutOf", label: "Gerak - keluar (out of)", labelEn: "Movement - out of" },
  { value: "placeAcross", label: "Gerak - melintasi (across)", labelEn: "Movement - across" },
  { value: "placeThrough", label: "Gerak - melewati (through)", labelEn: "Movement - through" },
  { value: "depDepend", label: "Verb - depend on", labelEn: "Verb - depend on" },
  { value: "depListen", label: "Verb - listen to", labelEn: "Verb - listen to" },
  { value: "depWait", label: "Verb - wait for", labelEn: "Verb - wait for" },
  { value: "depBelieve", label: "Verb - believe in", labelEn: "Verb - believe in" },
  { value: "depInterested", label: "Adjective - interested in", labelEn: "Adjective - interested in" },
  { value: "depAfraid", label: "Adjective - afraid of", labelEn: "Adjective - afraid of" },
  { value: "depGood", label: "Adjective - good at", labelEn: "Adjective - good at" },
  { value: "depProud", label: "Adjective - proud of", labelEn: "Adjective - proud of" },
  { value: "depReason", label: "Noun - reason for", labelEn: "Noun - reason for" },
  { value: "depSolution", label: "Noun - solution to", labelEn: "Noun - solution to" },
  { value: "depInterest", label: "Noun - interest in", labelEn: "Noun - interest in" },
  { value: "depNeed", label: "Noun - need for", labelEn: "Noun - need for" },
  { value: "meansBy", label: "Alat transportasi (by)", labelEn: "Transport (by)" },
  { value: "meansWith", label: "Alat (with)", labelEn: "Instrument (with)" },
  { value: "purposeFor", label: "Penerima (for)", labelEn: "Recipient (for)" },
  { value: "relationOf", label: "Hubungan (of)", labelEn: "Relation (of)" },
  { value: "relationFrom", label: "Asal (from)", labelEn: "Source (from)" },
  { value: "phraseHome", label: "Frasa - at home", labelEn: "Phrase - at home" },
  { value: "phraseWork", label: "Frasa - at work", labelEn: "Phrase - at work" },
  { value: "phraseOnTime", label: "Frasa - on time", labelEn: "Phrase - on time" },
  { value: "phraseAdvance", label: "Frasa - in advance", labelEn: "Phrase - in advance" },
  { value: "phraseMistake", label: "Frasa - by mistake", labelEn: "Phrase - by mistake" },
  { value: "phraseFront", label: "Frasa - in front of", labelEn: "Phrase - in front of" },
] as const;

export function timePrepositionPatternLabel(value: string | undefined, locale: Locale = "id"): string {
  const found = TIME_PREPOSITION_PATTERNS.find(p => p.value === value);
  if (!found) return locale === "en" ? "All patterns" : "Semua pola";
  return locale === "en" ? found.labelEn : found.label;
}
export const TIME_PREPOSITION_TENSES: Tense[] = ["presentSimple", "pastSimple", "futureSimple", "presentPerfect"];
export const TIME_PREPOSITION_FORMS: SentenceForm[] = ["positive", "negative", "yesNoQuestion"];
type Pattern = typeof TIME_PREPOSITION_PATTERNS[number]["value"];
type PrepKind = "time" | "place" | "dependent" | "usage" | "phrase";
type PrepItem = {
  pattern: Pattern;
  kind: PrepKind;
  cue: string;
  preposition: string;
  tenses: Tense[];
  verbs?: Verb[];
};
const all: Tense[] = ["presentSimple", "pastSimple", "futureSimple"];
const subjects = SUBJECTS.filter(s => ["I", "you", "we", "they", "he", "she", "Emma", "the students"].includes(s.text));
const actions = VERBS.filter(v => ["work", "study", "read"].includes(v.base)).map(v => ({
  ...v, object: v.base === "work" ? "" : v.base === "read" ? "some books" : "English",
}));
const makeVerb = (base: string, thirdSingular: string, past: string, participle: string, ing: string, object = ""): Verb => ({
  base, thirdSingular, past, participle, ing, object,
  transitive: Boolean(object), stative: false, objectNumber: "singular", oddPassive: true,
});
const waitVerb = makeVerb("wait", "waits", "waited", "waited", "waiting");
const workVerb = actions.find(v => v.base === "work")!;
const studyVerb = actions.find(v => v.base === "study")!;
const readVerb = actions.find(v => v.base === "read")!;
const cookVerb = makeVerb("cook", "cooks", "cooked", "cooked", "cooking", "dinner");
const leaveKeysVerb = makeVerb("leave", "leaves", "left", "left", "leaving", "the keys");
const putBookVerb = makeVerb("put", "puts", "put", "put", "putting", "the book");

const liveVerb = makeVerb("live", "lives", "lived", "lived", "living");
const walkVerb = makeVerb("walk", "walks", "walked", "walked", "walking");
const hideVerb = makeVerb("hide", "hides", "hid", "hidden", "hiding");
const finishVerb = makeVerb("finish", "finishes", "finished", "finished", "finishing", "the report");

const dependVerb = makeVerb("depend", "depends", "depended", "depended", "depending");
const listenVerb = makeVerb("listen", "listens", "listened", "listened", "listening");
const believeVerb = makeVerb("believe", "believes", "believed", "believed", "believing");
const seemInterested = makeVerb("seem", "seems", "seemed", "seemed", "seeming", "interested");
const seemAfraid = makeVerb("seem", "seems", "seemed", "seemed", "seeming", "afraid");
const seemGood = makeVerb("seem", "seems", "seemed", "seemed", "seeming", "good");
const seemProud = makeVerb("seem", "seems", "seemed", "seemed", "seeming", "proud");
const discussReason = makeVerb("discuss", "discusses", "discussed", "discussed", "discussing", "the reason");
const findSolution = makeVerb("find", "finds", "found", "found", "finding", "a solution");
const showInterest = makeVerb("show", "shows", "showed", "shown", "showing", "an interest");
const discussNeed = makeVerb("discuss", "discusses", "discussed", "discussed", "discussing", "the need");

const travelVerb = makeVerb("travel", "travels", "traveled", "traveled", "traveling");
const writeVerb = makeVerb("write", "writes", "wrote", "written", "writing", "the note");
const prepareGift = makeVerb("prepare", "prepares", "prepared", "prepared", "preparing", "a gift");
const readTitle = makeVerb("read", "reads", "read", "read", "reading", "the title");
const receiveLetter = makeVerb("receive", "receives", "received", "received", "receiving", "a letter");
const arriveVerb = makeVerb("arrive", "arrives", "arrived", "arrived", "arriving");
const bookTickets = makeVerb("book", "books", "booked", "booked", "booking", "the tickets");
const dropKeys = makeVerb("drop", "drops", "dropped", "dropped", "dropping", "the keys");
const leaveBook = makeVerb("leave", "leaves", "left", "left", "leaving", "the book");

const items: PrepItem[] = [
  ...["7 a.m.", "9 p.m.", "noon", "midnight"].map(cue => ({ pattern: "timeClock" as const, kind: "time" as const, cue, preposition: "at" as const, tenses: all })),
  { pattern: "timeDay", kind: "time", cue: "Mondays", preposition: "on", tenses: ["presentSimple"] },
  { pattern: "timeDay", kind: "time", cue: "Friday mornings", preposition: "on", tenses: ["presentSimple"] },
  ...["Monday", "May 20"].map(cue => ({ pattern: "timeDay" as const, kind: "time" as const, cue, preposition: "on" as const, tenses: ["pastSimple", "futureSimple"] as Tense[] })),
  ...["March", "July", "the morning", "the afternoon", "the evening"].map(cue => ({ pattern: "timePeriod" as const, kind: "time" as const, cue, preposition: "in" as const, tenses: all })),
  { pattern: "timePeriod", kind: "time", cue: "2020", preposition: "in", tenses: ["pastSimple"] },
  { pattern: "timeBare", kind: "time", cue: "today", preposition: "", tenses: all },
  { pattern: "timeBare", kind: "time", cue: "this week", preposition: "", tenses: all },
  ...["every Monday", "every evening"].map(cue => ({ pattern: "timeBare" as const, kind: "time" as const, cue, preposition: "" as const, tenses: ["presentSimple"] as Tense[] })),
  ...["yesterday", "last night", "last week"].map(cue => ({ pattern: "timeBare" as const, kind: "time" as const, cue, preposition: "" as const, tenses: ["pastSimple"] as Tense[] })),
  ...["tomorrow", "next Monday", "next year"].map(cue => ({ pattern: "timeBare" as const, kind: "time" as const, cue, preposition: "" as const, tenses: ["futureSimple"] as Tense[] })),
  // Prepositions of place
  { pattern: "placeAt", kind: "place", cue: "the bus stop", preposition: "at", tenses: all, verbs: [waitVerb] },
  { pattern: "placeAt", kind: "place", cue: "the station", preposition: "at", tenses: all, verbs: [waitVerb] },
  { pattern: "placeAt", kind: "place", cue: "the entrance", preposition: "at", tenses: all, verbs: [waitVerb] },
  { pattern: "placeAt", kind: "place", cue: "the office", preposition: "at", tenses: all, verbs: [workVerb] },
  { pattern: "placeOn", kind: "place", cue: "the second floor", preposition: "on", tenses: all, verbs: [workVerb, studyVerb] },
  { pattern: "placeOn", kind: "place", cue: "the table", preposition: "on", tenses: all, verbs: [leaveKeysVerb, putBookVerb] },
  { pattern: "placeOn", kind: "place", cue: "the desk", preposition: "on", tenses: all, verbs: [leaveKeysVerb, putBookVerb] },
  { pattern: "placeOn", kind: "place", cue: "the shelf", preposition: "on", tenses: all, verbs: [putBookVerb] },
  { pattern: "placeIn", kind: "place", cue: "the library", preposition: "in", tenses: all, verbs: [studyVerb, readVerb] },
  { pattern: "placeIn", kind: "place", cue: "the kitchen", preposition: "in", tenses: all, verbs: [cookVerb] },
  { pattern: "placeIn", kind: "place", cue: "Jakarta", preposition: "in", tenses: all, verbs: [workVerb, studyVerb] },
  { pattern: "placeIn", kind: "place", cue: "the park", preposition: "in", tenses: all, verbs: [readVerb] },
  ...["two years", "six months"].map(cue => ({ pattern: "timeFor" as const, kind: "time" as const, cue, preposition: "for", tenses: ["presentPerfect"] as Tense[], verbs: [liveVerb] })),
  ...["2020", "January"].map(cue => ({ pattern: "timeSince" as const, kind: "time" as const, cue, preposition: "since", tenses: ["presentPerfect"] as Tense[], verbs: [liveVerb] })),
  ...["tomorrow", "Friday"].map(cue => ({ pattern: "timeBy" as const, kind: "time" as const, cue, preposition: "by", tenses: ["futureSimple"] as Tense[], verbs: [finishVerb] })),
  ...["the meeting", "the lesson"].map(cue => ({ pattern: "timeDuring" as const, kind: "time" as const, cue, preposition: "during", tenses: all, verbs: [studyVerb] })),
  { pattern: "placeUnder", kind: "place", cue: "the table", preposition: "under", tenses: all, verbs: [hideVerb] },
  { pattern: "placeUnder", kind: "place", cue: "the bed", preposition: "under", tenses: all, verbs: [hideVerb] },
  { pattern: "placeBehind", kind: "place", cue: "the door", preposition: "behind", tenses: all, verbs: [hideVerb] },
  { pattern: "placeBehind", kind: "place", cue: "the curtain", preposition: "behind", tenses: all, verbs: [hideVerb] },
  { pattern: "placeBetween", kind: "place", cue: "the two buildings", preposition: "between", tenses: all, verbs: [walkVerb] },
  { pattern: "placeBetween", kind: "place", cue: "the two trees", preposition: "between", tenses: all, verbs: [walkVerb] },
  { pattern: "placeNextTo", kind: "place", cue: "the window", preposition: "next to", tenses: all, verbs: [waitVerb] },
  { pattern: "placeNextTo", kind: "place", cue: "the entrance", preposition: "next to", tenses: all, verbs: [waitVerb] },
  { pattern: "placeTo", kind: "place", cue: "the station", preposition: "to", tenses: all, verbs: [walkVerb] },
  { pattern: "placeTo", kind: "place", cue: "the park", preposition: "to", tenses: all, verbs: [walkVerb] },
  { pattern: "placeInto", kind: "place", cue: "the room", preposition: "into", tenses: all, verbs: [walkVerb] },
  { pattern: "placeInto", kind: "place", cue: "the building", preposition: "into", tenses: all, verbs: [walkVerb] },
  { pattern: "placeOutOf", kind: "place", cue: "the room", preposition: "out of", tenses: all, verbs: [walkVerb] },
  { pattern: "placeOutOf", kind: "place", cue: "the building", preposition: "out of", tenses: all, verbs: [walkVerb] },
  { pattern: "placeAcross", kind: "place", cue: "the street", preposition: "across", tenses: all, verbs: [walkVerb] },
  { pattern: "placeAcross", kind: "place", cue: "the bridge", preposition: "across", tenses: all, verbs: [walkVerb] },
  { pattern: "placeThrough", kind: "place", cue: "the tunnel", preposition: "through", tenses: all, verbs: [walkVerb] },
  { pattern: "placeThrough", kind: "place", cue: "the forest", preposition: "through", tenses: all, verbs: [walkVerb] },

  { pattern: "depDepend", kind: "dependent", cue: "the team", preposition: "on", tenses: all, verbs: [dependVerb] },
  { pattern: "depDepend", kind: "dependent", cue: "the weather", preposition: "on", tenses: all, verbs: [dependVerb] },
  { pattern: "depListen", kind: "dependent", cue: "the teacher", preposition: "to", tenses: all, verbs: [listenVerb] },
  { pattern: "depListen", kind: "dependent", cue: "the radio", preposition: "to", tenses: all, verbs: [listenVerb] },
  { pattern: "depWait", kind: "dependent", cue: "the bus", preposition: "for", tenses: all, verbs: [waitVerb] },
  { pattern: "depWait", kind: "dependent", cue: "the teacher", preposition: "for", tenses: all, verbs: [waitVerb] },
  { pattern: "depBelieve", kind: "dependent", cue: "the plan", preposition: "in", tenses: all, verbs: [believeVerb] },
  { pattern: "depBelieve", kind: "dependent", cue: "the team", preposition: "in", tenses: all, verbs: [believeVerb] },
  { pattern: "depInterested", kind: "dependent", cue: "music", preposition: "in", tenses: all, verbs: [seemInterested] },
  { pattern: "depInterested", kind: "dependent", cue: "science", preposition: "in", tenses: all, verbs: [seemInterested] },
  { pattern: "depAfraid", kind: "dependent", cue: "spiders", preposition: "of", tenses: all, verbs: [seemAfraid] },
  { pattern: "depAfraid", kind: "dependent", cue: "the dark", preposition: "of", tenses: all, verbs: [seemAfraid] },
  { pattern: "depGood", kind: "dependent", cue: "math", preposition: "at", tenses: all, verbs: [seemGood] },
  { pattern: "depGood", kind: "dependent", cue: "chess", preposition: "at", tenses: all, verbs: [seemGood] },
  { pattern: "depProud", kind: "dependent", cue: "the team", preposition: "of", tenses: all, verbs: [seemProud] },
  { pattern: "depProud", kind: "dependent", cue: "the result", preposition: "of", tenses: all, verbs: [seemProud] },
  { pattern: "depReason", kind: "dependent", cue: "the delay", preposition: "for", tenses: all, verbs: [discussReason] },
  { pattern: "depReason", kind: "dependent", cue: "the decision", preposition: "for", tenses: all, verbs: [discussReason] },
  { pattern: "depSolution", kind: "dependent", cue: "the problem", preposition: "to", tenses: all, verbs: [findSolution] },
  { pattern: "depSolution", kind: "dependent", cue: "the puzzle", preposition: "to", tenses: all, verbs: [findSolution] },
  { pattern: "depInterest", kind: "dependent", cue: "music", preposition: "in", tenses: all, verbs: [showInterest] },
  { pattern: "depInterest", kind: "dependent", cue: "science", preposition: "in", tenses: all, verbs: [showInterest] },
  { pattern: "depNeed", kind: "dependent", cue: "more time", preposition: "for", tenses: all, verbs: [discussNeed] },
  { pattern: "depNeed", kind: "dependent", cue: "help", preposition: "for", tenses: all, verbs: [discussNeed] },

  { pattern: "meansBy", kind: "usage", cue: "bus", preposition: "by", tenses: all, verbs: [travelVerb] },
  { pattern: "meansBy", kind: "usage", cue: "train", preposition: "by", tenses: all, verbs: [travelVerb] },
  { pattern: "meansWith", kind: "usage", cue: "a pen", preposition: "with", tenses: all, verbs: [writeVerb] },
  { pattern: "meansWith", kind: "usage", cue: "a pencil", preposition: "with", tenses: all, verbs: [writeVerb] },
  { pattern: "purposeFor", kind: "usage", cue: "Emma", preposition: "for", tenses: all, verbs: [prepareGift] },
  { pattern: "purposeFor", kind: "usage", cue: "the teacher", preposition: "for", tenses: all, verbs: [prepareGift] },
  { pattern: "relationOf", kind: "usage", cue: "the book", preposition: "of", tenses: all, verbs: [readTitle] },
  { pattern: "relationOf", kind: "usage", cue: "the report", preposition: "of", tenses: all, verbs: [readTitle] },
  { pattern: "relationFrom", kind: "usage", cue: "Emma", preposition: "from", tenses: all, verbs: [receiveLetter] },
  { pattern: "relationFrom", kind: "usage", cue: "the teacher", preposition: "from", tenses: all, verbs: [receiveLetter] },
  { pattern: "phraseHome", kind: "phrase", cue: "home", preposition: "at", tenses: all, verbs: [workVerb, studyVerb] },
  { pattern: "phraseWork", kind: "phrase", cue: "work", preposition: "at", tenses: all, verbs: [readVerb, studyVerb] },
  { pattern: "phraseOnTime", kind: "phrase", cue: "time", preposition: "on", tenses: all, verbs: [arriveVerb] },
  { pattern: "phraseAdvance", kind: "phrase", cue: "advance", preposition: "in", tenses: all, verbs: [bookTickets] },
  { pattern: "phraseMistake", kind: "phrase", cue: "mistake", preposition: "by", tenses: all, verbs: [dropKeys, leaveBook] },
  { pattern: "phraseFront", kind: "phrase", cue: "the building", preposition: "in front of", tenses: all, verbs: [waitVerb] },
  { pattern: "phraseFront", kind: "phrase", cue: "the station", preposition: "in front of", tenses: all, verbs: [waitVerb] },

];

export function supportsTimePreposition(pattern: string | undefined, tense: Tense): boolean {
  return items.some(item => (!pattern || item.pattern === pattern) && item.tenses.includes(tense));
}

export function buildTimePrepositionQuestion(tense: Tense, form: SentenceForm, pattern?: string, previousAnswer?: string): Question {
  if (!TIME_PREPOSITION_FORMS.includes(form) || !supportsTimePreposition(pattern, tense)) {
    throw new RangeError("Unsupported time-preposition combination");
  }
  const candidates = items.filter(item => (!pattern || item.pattern === pattern) && item.tenses.includes(tense))
    .flatMap(item => subjects.filter(subject => !(item.kind === "usage" && subject.text === item.cue)).flatMap(subject => (item.verbs ?? actions).map(verb => {
      const phrase = [item.preposition, item.cue].filter(Boolean).join(" ");
      return { item, subject, verb, phrase, answer: conjugateVerbal(tense, subject, verb, form, { tail: phrase }) };
    })));
  const remaining = candidates.filter(entry => entry.answer !== previousAnswer);
  const pool = remaining.length ? remaining : candidates;
  const { item, subject, verb, phrase, answer } = pool[Math.floor(Math.random() * pool.length)];
  const clusters = verbalClusters(tense, subject, verb);

  const isPlace = item.kind === "place";
  const isDependent = item.kind === "dependent";
  const isUsage = item.kind === "usage";
  const isPhrase = item.kind === "phrase";
  const isOther = isDependent || isUsage || isPhrase;
  const alternatives: string[] = [];
  if (!isPlace && !isOther) {
    const plain = conjugateVerbal(tense, subject, verb, form);
    const embedded = form === "yesNoQuestion" || subject.text[0] === subject.text[0].toLowerCase()
      ? plain[0].toLowerCase() + plain.slice(1) : plain;
    alternatives.push(`${phrase[0].toUpperCase() + phrase.slice(1)}, ${embedded}`);
  }

  const extraExplanation: Record<string, [string, string]> = {
    meansBy: ["Gunakan by untuk menyatakan moda transportasi.", "Use by to describe a means of transport."],
    meansWith: ["Gunakan with untuk menyatakan alat yang dipakai.", "Use with to describe the instrument used."],
    purposeFor: ["Gunakan for untuk menyatakan penerima hadiah.", "Use for to identify the recipient of a gift."],
    relationOf: ["Gunakan of untuk menghubungkan judul dengan karya.", "Use of to connect a title to a work."],
    relationFrom: ["Gunakan from untuk menyatakan pengirim atau asal.", "Use from to identify the sender or source."],
    phraseHome: ["At home berarti di rumah.", "At home means at one's home."],
    phraseWork: ["At work berarti di tempat kerja.", "At work means at one's workplace."],
    phraseOnTime: ["On time berarti tepat waktu sesuai jadwal.", "On time means punctually, according to the schedule."],
    phraseAdvance: ["In advance berarti sebelum waktu yang diperlukan.", "In advance means ahead of the expected time."],
    phraseMistake: ["By mistake berarti secara tidak sengaja.", "By mistake means accidentally."],
    phraseFront: ["In front of berarti di depan sesuatu.", "In front of indicates a position before something."],
    timeFor: ["Gunakan for untuk durasi.", "Use for for a duration."] ,
    timeSince: ["Gunakan since untuk titik awal.", "Use since for a starting point."] ,
    timeBy: ["Gunakan by untuk batas akhir.", "Use by for a deadline."] ,
    timeDuring: ["Gunakan during untuk waktu berlangsungnya peristiwa.", "Use during for the time of an event."] ,
    placeUnder: ["Gunakan under untuk posisi di bawah.", "Use under for a position below."] ,
    placeBehind: ["Gunakan behind untuk posisi di belakang.", "Use behind for a position behind."] ,
    placeBetween: ["Gunakan between untuk posisi di antara dua hal.", "Use between for a position between two things."] ,
    placeNextTo: ["Gunakan next to untuk posisi di sebelah.", "Use next to for a position beside."] ,
    placeTo: ["Gunakan to untuk tujuan.", "Use to for a destination."] ,
    placeInto: ["Gunakan into untuk gerakan masuk.", "Use into for movement inside."] ,
    placeOutOf: ["Gunakan out of untuk gerakan keluar.", "Use out of for movement outside."] ,
    placeAcross: ["Gunakan across untuk gerakan melintasi.", "Use across for movement across."] ,
    placeThrough: ["Gunakan through untuk gerakan melewati suatu ruang.", "Use through for movement through a space."] ,
  };
  const explanation = isDependent ? `Gunakan pasangan ${timePrepositionPatternLabel(item.pattern).split(" - ")[1]} bersama objeknya.` : extraExplanation[item.pattern]?.[0] ?? (isPlace
    ? item.preposition === "at" ? "Gunakan at untuk titik atau lokasi spesifik seperti the bus stop, the station, atau the office."
      : item.preposition === "on" ? "Gunakan on untuk permukaan (the table, the desk, the shelf) atau lantai gedung (the second floor)."
      : "Gunakan in untuk ruang tertutup atau wilayah yang lebih luas seperti the library, the kitchen, the park, atau nama kota."
    : item.preposition === "at" ? "Gunakan at untuk jam atau titik waktu seperti noon dan midnight."
      : item.preposition === "on" ? "Gunakan on untuk hari, tanggal, dan bagian hari yang menyebut hari tertentu."
      : item.preposition === "in" ? "Gunakan in untuk bulan, tahun, dan bagian hari seperti the morning."
      : "Today, yesterday, dan tomorrow serta frasa waktu dengan this, last, next, atau every tidak memakai at/on/in.");

  const explanationEn = isDependent ? `Use ${timePrepositionPatternLabel(item.pattern, "en").split(" - ")[1]} with its object.` : extraExplanation[item.pattern]?.[1] ?? (isPlace
    ? item.preposition === "at" ? "Use “at” for a specific point or location such as the bus stop, the station, or the office."
      : item.preposition === "on" ? "Use “on” for a surface (the table, the desk, the shelf) or a building floor (the second floor)."
      : "Use “in” for enclosed spaces or larger areas like the library, the kitchen, the park, or a city."
    : item.preposition === "at" ? "Use “at” for exact clock times and specific moments like noon or midnight."
      : item.preposition === "on" ? "Use “on” for days, dates, and specific parts of named days."
      : item.preposition === "in" ? "Use “in” for months, years, and parts of the day like the morning."
      : "Do not use at/on/in before today, yesterday, tomorrow, or time phrases starting with this, last, next, or every.");

  return {
    tense, mode: "verbal", form, subject, verb, timeSignal: isPlace || isOther ? undefined : phrase, answer,
    focused: {
      label: isPhrase ? "Frasa preposisi" : isUsage ? "Penggunaan preposisi" : isDependent ? "Dependent prepositions" : isPlace ? "Preposisi tempat" : "Preposisi waktu",
      pattern: item.pattern,
      instruction: `${timePrepositionPatternLabel(item.pattern)}. ` + (isUsage || isPhrase
        ? "Susun kalimat dengan preposisi atau frasa yang sesuai." : isDependent
        ? "Susun kalimat dan gunakan pasangan kata dengan preposisi yang sesuai." : isPlace
        ? "Susun kalimat sesuai tense dan bentuk pada label. Gunakan pola preposisi yang dipilih untuk lokasi atau gerakan yang diberikan."
        : "Susun kalimat sesuai tense dan bentuk pada label. Gunakan pola preposisi yang dipilih untuk bahan waktu. Keterangan waktu boleh di awal atau akhir."),
      rows: [{
        label: "Bahan kalimat",
        detail: `${TENSE_LABELS[tense]} · Verbal · ${FORM_LABELS[form]}`,
        cues: {
          subject: subject.text,
          verb: verb.base,
          complement: verb.object || undefined,
          ...(isOther ? { objectComplement: item.cue } : isPlace ? { place: item.cue } : { time: item.cue }),
        },
      }],
      explanation,
      alternatives,
      analysis: { parts: [
        { text: subject.text, role: "Subjek" },
        ...(form === "positive" ? [{ text: clusters.positiveCluster, role: "Verb utama" }]
          : [{ text: clusters.aux, role: "Auxiliary" }, { text: clusters.afterAux, role: "Verb utama" },
            ...(form === "negative" ? [{ text: "not", role: "Negasi" }] : [])]),
        ...(verb.object ? [{ text: verb.object, role: "Objek" }] : []),
        ...(item.preposition ? [{ text: item.preposition, role: isOther ? "Preposisi" : isPlace ? "Preposisi tempat" : "Preposisi waktu" }] : []),
        { text: item.cue, role: isOther ? "Objek preposisi" : isPlace ? "Keterangan tempat" : "Keterangan waktu" },
      ] },
      en: {
        label: isPhrase ? "Prepositional Phrases" : isUsage ? "Preposition Uses" : isDependent ? "Dependent Prepositions" : isPlace ? "Prepositions of Place" : "Time Prepositions",
        instruction: `${timePrepositionPatternLabel(item.pattern, "en")}. ` + (isUsage || isPhrase
          ? "Build the sentence using the appropriate preposition or phrase." : isDependent
          ? "Build the sentence using the appropriate word and preposition pair." : isPlace
          ? "Build a sentence matching the tense and form labels. Use the selected preposition pattern for the place or movement cue."
          : "Build a sentence matching the tense and form labels. Use the selected preposition pattern for the time cue. Time expressions may go at the start or end."),
        rows: [{ label: "Sentence cues" }],
        explanation: explanationEn,
      },
    },
  };
}
