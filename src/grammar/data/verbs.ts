import type { Verb, VerbObject } from "../types";

export const MANNER_ADVERBS: ReadonlySet<string> = new Set(["fast", "well", "hard", "smoothly"]);

/**
 * 107 common verbs with explicit V1/V2/V3/-ing/3rd-singular forms.
 * Forms are stored explicitly (not auto-derived) so irregular verbs and
 * spelling changes (study -> studies, stop -> stopping) are always correct.
 *
 * Flags:
 * - stative: rejects continuous (-ing) tenses.
 * - transitive: eligible for passive voice.
 * - objectNumber: agreement for the object when it becomes a passive subject.
 * - oddPassive: transitive but sounds wrong in passive with this object
 *   (e.g. "the bus is taken"), so excluded from passive generation.
 */
export const VERBS: Verb[] = [
  v("work", "worked", "worked", "working", "works", { object: "hard", longTerm: true }),
  v("play", "played", "played", "playing", "plays", { t: 1, object: "football", odd: true, longTerm: true, alt: ["tennis", "chess", "the guitar"] }),
  v("study", "studied", "studied", "studying", "studies", { t: 1, object: "English", odd: true, longTerm: true, alt: ["history", "science"] }),
  v("watch", "watched", "watched", "watching", "watches", { t: 1, object: "a movie", odd: true, alt: ["TV", "the news"] }),
  v("clean", "cleaned", "cleaned", "cleaning", "cleans", { t: 1, object: "the room", alt: ["the kitchen", pl("the windows")] }),
  v("cook", "cooked", "cooked", "cooking", "cooks", { t: 1, object: "dinner", alt: ["lunch"] }),
  v("open", "opened", "opened", "opening", "opens", { t: 1, object: "the door", punctual: true, alt: ["the gate"] }),
  v("close", "closed", "closed", "closing", "closes", { t: 1, object: "the window", punctual: true, alt: ["the door"] }),
  v("call", "called", "called", "calling", "calls", { t: 1, object: "a friend", odd: true }),
  v("help", "helped", "helped", "helping", "helps", { t: 1, object: "the children", on: "plural" }),
  v("finish", "finished", "finished", "finishing", "finishes", { t: 1, object: "the project", punctual: true, adultOnly: true, alt: ["the report"] }),
  v("start", "started", "started", "starting", "starts", { noWhat: true, t: 1, object: "the car", punctual: true, adultOnly: true }),
  v("paint", "painted", "painted", "painting", "paints", { t: 1, object: "the house", adultOnly: true, alt: [pl("the walls")] }),
  v("repair", "repaired", "repaired", "repairing", "repairs", { t: 1, object: "the road", adultOnly: true, alt: ["the roof", "the bridge"] }),
  v("build", "built", "built", "building", "builds", { t: 1, object: "a bridge", adultOnly: true, alt: ["a house", "a school"] }),
  v("write", "wrote", "written", "writing", "writes", { t: 1, object: "a letter", alt: ["a story"] }),
  v("read", "read", "read", "reading", "reads", { t: 1, object: "a book", alt: ["the newspaper"] }),
  v("eat", "ate", "eaten", "eating", "eats", { t: 1, object: "breakfast", odd: true, punctual: true, alt: ["lunch", "an apple"] }),
  v("drink", "drank", "drunk", "drinking", "drinks", { t: 1, object: "coffee", odd: true, adultOnly: true, alt: ["tea", "water"] }),
  v("make", "made", "made", "making", "makes", { t: 1, object: "a cake", alt: ["a sandwich"] }),
  v("take", "took", "taken", "taking", "takes", { noWhat: true, t: 1, object: "the bus", odd: true, punctual: true }),
  v("give", "gave", "given", "giving", "gives", { t: 1, object: "a gift", odd: true, punctual: true }),
  v("buy", "bought", "bought", "buying", "buys", { t: 1, object: "a car", odd: true, punctual: true, adultOnly: true, alt: ["a house"] }),
  v("sell", "sold", "sold", "selling", "sells", { t: 1, object: "the books", on: "plural", longTerm: true, adultOnly: true, alt: ["fruit", pl("vegetables")] }),
  v("send", "sent", "sent", "sending", "sends", { t: 1, object: "an email", punctual: true, alt: ["a message", "a letter"] }),
  v("bring", "brought", "brought", "bringing", "brings", { t: 1, object: "the documents", on: "plural", adultOnly: true, alt: [pl("the chairs")] }),
  v("teach", "taught", "taught", "teaching", "teaches", { t: 1, object: "mathematics", longTerm: true, adultOnly: true, alt: ["science", "history"] }),
  v("catch", "caught", "caught", "catching", "catches", { t: 1, object: "the ball", punctual: true }),
  v("throw", "threw", "thrown", "throwing", "throws", { t: 1, object: "the ball", punctual: true }),
  v("kick", "kicked", "kicked", "kicking", "kicks", { t: 1, object: "the ball", punctual: true }),
  v("drive", "drove", "driven", "driving", "drives", { t: 1, object: "a truck", longTerm: true, adultOnly: true, alt: ["a taxi"] }),
  v("ride", "rode", "ridden", "riding", "rides", { noWhat: true, t: 1, object: "a bike", odd: true }),
  v("wash", "washed", "washed", "washing", "washes", { t: 1, object: "the dishes", on: "plural", alt: ["the car", pl("the clothes")] }),
  v("fix", "fixed", "fixed", "fixing", "fixes", { t: 1, object: "the computer", adultOnly: true, alt: ["the printer", "the car"] }),
  v("wear", "wore", "worn", "wearing", "wears", { t: 1, object: "a jacket", odd: true, alt: ["a hat"] }),
  v("draw", "drew", "drawn", "drawing", "draws", { t: 1, object: "a picture", alt: ["a map"] }),
  v("win", "won", "won", "winning", "wins", { t: 1, object: "the game", odd: true, punctual: true, alt: ["the race"] }),
  v("lose", "lost", "lost", "losing", "loses", { t: 1, object: "the match", odd: true, punctual: true }),
  v("find", "found", "found", "finding", "finds", { t: 1, object: "the keys", on: "plural", odd: true, punctual: true, noContinuous: true }),
  v("meet", "met", "met", "meeting", "meets", { t: 1, object: "the manager", odd: true, punctual: true, adultOnly: true }),
  v("visit", "visited", "visited", "visiting", "visits", { t: 1, object: "the museum", alt: ["the zoo", "the library"] }),
  v("invite", "invited", "invited", "inviting", "invites", { t: 1, object: "the guests", on: "plural", punctual: true }),
  v("answer", "answered", "answered", "answering", "answers", { t: 1, object: "the question", punctual: true, alt: ["the phone", "the email"] }),
  v("ask", "asked", "asked", "asking", "asks", { t: 1, object: "a question", odd: true, punctual: true }),
  v("carry", "carried", "carried", "carrying", "carries", { t: 1, object: "the boxes", on: "plural", alt: [pl("the bags")] }),
  v("choose", "chose", "chosen", "choosing", "chooses", { t: 1, object: "a color", odd: true, punctual: true }),
  v("cut", "cut", "cut", "cutting", "cuts", { t: 1, object: "the paper", punctual: true, alt: ["the cake", "the bread"] }),
  v("explain", "explained", "explained", "explaining", "explains", { t: 1, object: "the lesson", adultOnly: true, alt: [pl("the rules"), "the problem"] }),
  v("follow", "followed", "followed", "following", "follows", { noWhat: true, t: 1, object: "the rules", on: "plural", odd: true, noContinuous: true }),
  v("grow", "grew", "grown", "growing", "grows", { t: 1, object: "vegetables", on: "plural", longTerm: true, broadActivity: true }),
  v("hold", "held", "held", "holding", "holds", { t: 1, object: "the bag", odd: true, punctual: true }),
  v("keep", "kept", "kept", "keeping", "keeps", { noWhat: true, t: 1, object: "a diary", odd: true, longTerm: true, broadActivity: true }),
  v("learn", "learned", "learned", "learning", "learns", { t: 1, object: "a language", odd: true, longTerm: true, broadActivity: true }),
  v("leave", "left", "left", "leaving", "leaves", { noWhat: true, t: 1, object: "the house", odd: true, punctual: true }),
  v("lead", "led", "led", "leading", "leads", { noWhat: true, t: 1, object: "the team", longTerm: true, adultOnly: true }),
  v("move", "moved", "moved", "moving", "moves", { t: 1, object: "the furniture", adultOnly: true }),
  v("pay", "paid", "paid", "paying", "pays", { noWhat: true, t: 1, object: "the bill", punctual: true, adultOnly: true }),
  v("plan", "planned", "planned", "planning", "plans", { t: 1, object: "the trip", alt: ["the party"] }),
  v("prepare", "prepared", "prepared", "preparing", "prepares", { t: 1, object: "the meal" }),
  v("produce", "produced", "produced", "producing", "produces", { t: 1, object: "goods", on: "plural", longTerm: true, adultOnly: true }),
  v("protect", "protected", "protected", "protecting", "protects", { noWhat: true, t: 1, object: "the environment", odd: true, longTerm: true, broadActivity: true }),
  v("push", "pushed", "pushed", "pushing", "pushes", { t: 1, object: "the cart" }),
  v("pull", "pulled", "pulled", "pulling", "pulls", { t: 1, object: "the rope" }),
  v("raise", "raised", "raised", "raising", "raises", { noWhat: true, t: 1, object: "money", odd: true, longTerm: true, adultOnly: true, broadActivity: true }),
  v("return", "returned", "returned", "returning", "returns", { t: 1, object: "the books", on: "plural", punctual: true }),
  v("save", "saved", "saved", "saving", "saves", { noWhat: true, t: 1, object: "money", odd: true, longTerm: true, broadActivity: true }),
  v("show", "showed", "shown", "showing", "shows", { t: 1, object: "the results", on: "plural", alt: [pl("the photos")] }),
  v("sign", "signed", "signed", "signing", "signs", { t: 1, object: "the contract", punctual: true, adultOnly: true }),
  v("solve", "solved", "solved", "solving", "solves", { t: 1, object: "the problem", alt: ["the puzzle"] }),
  v("speak", "spoke", "spoken", "speaking", "speaks", { noWhat: true, t: 1, object: "English", odd: true, longTerm: true, broadActivity: true }),
  v("spend", "spent", "spent", "spending", "spends", { noWhat: true, t: 1, object: "the money", odd: true, punctual: true }),
  v("develop", "developed", "developed", "developing", "develops", { t: 1, object: "the app", longTerm: true, adultOnly: true }),
  v("test", "tested", "tested", "testing", "tests", { t: 1, object: "the software", longTerm: true, adultOnly: true }),
  v("use", "used", "used", "using", "uses", { t: 1, object: "a computer" }),
  v("wait", "waited", "waited", "waiting", "waits", { object: "for the bus" }),
  v("sleep", "slept", "slept", "sleeping", "sleeps", {}),
  v("run", "ran", "run", "running", "runs", { object: "fast" }),
  // have (possession) and do (task) so arrange practice covers has/had/does/did as main verbs
  v("have", "had", "had", "having", "has", { noWhat: true, t: 1, object: "two phones", on: "plural", odd: true, noContinuous: true, stateLike: true }),
  v("do", "did", "done", "doing", "does", { noWhat: true, t: 1, object: "the homework", odd: true }),
  v("swim", "swam", "swum", "swimming", "swims", { object: "well" }),
  // curated durative & long-term action verbs
  v("practice", "practiced", "practiced", "practicing", "practices", { t: 1, object: "the piano", odd: true, longTerm: true, alt: ["the guitar"] }),
  v("manage", "managed", "managed", "managing", "manages", { t: 1, object: "the store", longTerm: true, adultOnly: true }),
  v("design", "designed", "designed", "designing", "designs", { t: 1, object: "websites", on: "plural", longTerm: true, adultOnly: true, alt: [pl("houses"), pl("clothes")] }),
  v("collect", "collected", "collected", "collecting", "collects", { t: 1, object: "stamps", on: "plural", odd: true, longTerm: true, broadActivity: true, alt: [pl("coins")] }),
  v("deliver", "delivered", "delivered", "delivering", "delivers", { t: 1, object: "the packages", on: "plural", adultOnly: true, alt: [pl("the letters")] }),
  v("search", "searched", "searched", "searching", "searches", { object: "for the keys" }),
  v("train", "trained", "trained", "training", "trains", { object: "for the race" }),
  v("organize", "organized", "organized", "organizing", "organizes", { t: 1, object: "the files", on: "plural", adultOnly: true }),
  // vocabulary expansion phase 1 (docs/roadmap-variasi-kosakata.md): high-frequency irregular verbs
  v("break", "broke", "broken", "breaking", "breaks", { t: 1, object: "the rules", on: "plural" }),
  v("hide", "hid", "hidden", "hiding", "hides", { t: 1, object: "the keys", on: "plural", punctual: true }),
  v("feed", "fed", "fed", "feeding", "feeds", { t: 1, object: "the cat", punctual: true }),
  v("forget", "forgot", "forgotten", "forgetting", "forgets", { t: 1, object: "the umbrella", odd: true, punctual: true, noContinuous: true }),
  v("sing", "sang", "sung", "singing", "sings", { t: 1, object: "the song" }),
  v("tell", "told", "told", "telling", "tells", { t: 1, object: "the story", punctual: true }),
  v("fly", "flew", "flown", "flying", "flies", { t: 1, object: "a kite", odd: true }),
  v("review", "reviewed", "reviewed", "reviewing", "reviews", { t: 1, object: "the report", adultOnly: true, alt: [pl("the documents")] }),
  // stative verbs (reject -ing) - used for the stative-verb trap drill
  v("know", "knew", "known", "knowing", "knows", { t: 1, stative: true, object: "him", odd: true }),
  v("like", "liked", "liked", "liking", "likes", { t: 1, stative: true, object: "coffee", odd: true, alt: ["chocolate"] }),
  v("understand", "understood", "understood", "understanding", "understands", { t: 1, stative: true, object: "the rule", odd: true }),
  v("remember", "remembered", "remembered", "remembering", "remembers", { t: 1, stative: true, object: "the name", odd: true }),
  v("believe", "believed", "believed", "believing", "believes", { t: 1, stative: true, object: "the story", odd: true }),
  v("own", "owned", "owned", "owning", "owns", { t: 1, stative: true, object: "a shop", odd: true, adultOnly: true }),
  v("prefer", "preferred", "preferred", "preferring", "prefers", { t: 1, stative: true, object: "tea", odd: true, alt: ["coffee"] }),
  v("want", "wanted", "wanted", "wanting", "wants", { t: 1, stative: true, object: "a new phone", odd: true, alt: ["a new laptop"] }),
  v("need", "needed", "needed", "needing", "needs", { t: 1, stative: true, object: "help", odd: true, alt: ["more time"] }),
  v("hate", "hated", "hated", "hating", "hates", { t: 1, stative: true, object: "the rain", odd: true, alt: ["traffic"] }),
  v("love", "loved", "loved", "loving", "loves", { t: 1, stative: true, object: "music", odd: true }),
];

interface Opt {
  /** transitive flag; 1 = true */
  t?: 1;
  stative?: boolean;
  object?: string;
  /** object number for passive agreement; defaults to singular */
  on?: "singular" | "plural";
  /** sounds odd in the passive with this object */
  odd?: boolean;
  /** punctual/achievement verb: excluded from Perfect Continuous duration drills */
  punctual?: boolean;
  /** excluded from all continuous tenses (e.g. "find the keys") */
  noContinuous?: boolean;
  /** compatible with multi-year durations ("for ten years by 2028") */
  longTerm?: boolean;
  /** adult/workplace activity: excluded for child subjects */
  adultOnly?: boolean;
  /** fixed verb+object chunk: "What" cannot replace the object */
  noWhat?: boolean;
  /** possession/state verb kept in general Simple/Perfect drills without action time signals */
  stateLike?: boolean;
  /** broad ongoing habit/initiative that clashes with narrow clock moments or single-day durations */
  broadActivity?: boolean;
  /** alternative objects (vocabulary phase 2); each must fit every flag above. Plain string = singular. */
  alt?: Array<string | VerbObject>;
}

function pl(text: string): VerbObject {
  return { text, number: "plural" };
}

function v(
  base: string,
  past: string,
  participle: string,
  ing: string,
  thirdSingular: string,
  o: Opt,
): Verb {
  return {
    base,
    past,
    participle,
    ing,
    thirdSingular,
    transitive: o.t === 1,
    stative: Boolean(o.stative),
    object: o.object ?? "",
    objectNumber: o.on ?? "singular",
    oddPassive: Boolean(o.odd),
    ...(o.punctual ? { punctual: true } : {}),
    ...(o.noContinuous ? { noContinuous: true } : {}),
    ...(o.longTerm ? { longTerm: true } : {}),
    ...(o.adultOnly ? { adultOnly: true } : {}),
    ...(o.stateLike ? { stateLike: true } : {}),
    ...(o.noWhat ? { noWhatObject: true } : {}),
    ...(o.broadActivity ? { broadActivity: true } : {}),
    ...(o.alt ? { altObjects: o.alt.map(item => typeof item === "string" ? { text: item, number: "singular" as const } : item) } : {}),
  };
}

/** Transitive verbs that read naturally in the passive. */
export const PASSIVE_VERBS = VERBS.filter((v) => v.transitive && !v.oddPassive && !v.stative);

/** Verbs usable in continuous tenses (non-stative and natural in progressive). */
export const DYNAMIC_VERBS = VERBS.filter((v) => !v.stative && !v.noContinuous);

/** Durative dynamic verbs suitable for Perfect Continuous duration drills. */
export const DURATIVE_VERBS = DYNAMIC_VERBS.filter((v) => !v.punctual);

/** Stative verbs for the "fallback" trap drill. */
export const STATIVE_VERBS = VERBS.filter((v) => v.stative);
