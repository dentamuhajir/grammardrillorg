import type { Verb } from "../types";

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
  v("play", "played", "played", "playing", "plays", { t: 1, object: "football", odd: true, longTerm: true }),
  v("study", "studied", "studied", "studying", "studies", { t: 1, object: "English", odd: true, longTerm: true }),
  v("watch", "watched", "watched", "watching", "watches", { t: 1, object: "a movie", odd: true }),
  v("clean", "cleaned", "cleaned", "cleaning", "cleans", { t: 1, object: "the room" }),
  v("cook", "cooked", "cooked", "cooking", "cooks", { t: 1, object: "dinner" }),
  v("open", "opened", "opened", "opening", "opens", { t: 1, object: "the door", punctual: true }),
  v("close", "closed", "closed", "closing", "closes", { t: 1, object: "the window", punctual: true }),
  v("call", "called", "called", "calling", "calls", { t: 1, object: "a friend", odd: true }),
  v("help", "helped", "helped", "helping", "helps", { t: 1, object: "the children", on: "plural" }),
  v("finish", "finished", "finished", "finishing", "finishes", { t: 1, object: "the project", punctual: true, adultOnly: true }),
  v("start", "started", "started", "starting", "starts", { noWhat: true, t: 1, object: "the car", punctual: true, adultOnly: true }),
  v("paint", "painted", "painted", "painting", "paints", { t: 1, object: "the house", adultOnly: true }),
  v("repair", "repaired", "repaired", "repairing", "repairs", { t: 1, object: "the road", adultOnly: true }),
  v("build", "built", "built", "building", "builds", { t: 1, object: "a bridge", adultOnly: true }),
  v("write", "wrote", "written", "writing", "writes", { t: 1, object: "a letter" }),
  v("read", "read", "read", "reading", "reads", { t: 1, object: "a book" }),
  v("eat", "ate", "eaten", "eating", "eats", { t: 1, object: "breakfast", odd: true, punctual: true }),
  v("drink", "drank", "drunk", "drinking", "drinks", { t: 1, object: "coffee", odd: true, adultOnly: true }),
  v("make", "made", "made", "making", "makes", { t: 1, object: "a cake" }),
  v("take", "took", "taken", "taking", "takes", { noWhat: true, t: 1, object: "the bus", odd: true, punctual: true }),
  v("give", "gave", "given", "giving", "gives", { t: 1, object: "a gift", odd: true, punctual: true }),
  v("buy", "bought", "bought", "buying", "buys", { t: 1, object: "a car", odd: true, punctual: true, adultOnly: true }),
  v("sell", "sold", "sold", "selling", "sells", { t: 1, object: "the books", on: "plural", longTerm: true, adultOnly: true }),
  v("send", "sent", "sent", "sending", "sends", { t: 1, object: "an email", punctual: true }),
  v("bring", "brought", "brought", "bringing", "brings", { t: 1, object: "the documents", on: "plural", adultOnly: true }),
  v("teach", "taught", "taught", "teaching", "teaches", { t: 1, object: "mathematics", longTerm: true, adultOnly: true }),
  v("catch", "caught", "caught", "catching", "catches", { t: 1, object: "the ball", punctual: true }),
  v("throw", "threw", "thrown", "throwing", "throws", { t: 1, object: "the ball", punctual: true }),
  v("kick", "kicked", "kicked", "kicking", "kicks", { t: 1, object: "the ball", punctual: true }),
  v("drive", "drove", "driven", "driving", "drives", { t: 1, object: "a truck", longTerm: true, adultOnly: true }),
  v("ride", "rode", "ridden", "riding", "rides", { noWhat: true, t: 1, object: "a bike", odd: true }),
  v("wash", "washed", "washed", "washing", "washes", { t: 1, object: "the dishes", on: "plural" }),
  v("fix", "fixed", "fixed", "fixing", "fixes", { t: 1, object: "the computer", adultOnly: true }),
  v("wear", "wore", "worn", "wearing", "wears", { t: 1, object: "a jacket", odd: true }),
  v("draw", "drew", "drawn", "drawing", "draws", { t: 1, object: "a picture" }),
  v("win", "won", "won", "winning", "wins", { t: 1, object: "the game", odd: true, punctual: true }),
  v("lose", "lost", "lost", "losing", "loses", { t: 1, object: "the match", odd: true, punctual: true }),
  v("find", "found", "found", "finding", "finds", { t: 1, object: "the keys", on: "plural", odd: true, punctual: true, noContinuous: true }),
  v("meet", "met", "met", "meeting", "meets", { t: 1, object: "the manager", odd: true, punctual: true, adultOnly: true }),
  v("visit", "visited", "visited", "visiting", "visits", { t: 1, object: "the museum" }),
  v("invite", "invited", "invited", "inviting", "invites", { t: 1, object: "the guests", on: "plural", punctual: true }),
  v("answer", "answered", "answered", "answering", "answers", { t: 1, object: "the question", punctual: true }),
  v("ask", "asked", "asked", "asking", "asks", { t: 1, object: "a question", odd: true, punctual: true }),
  v("carry", "carried", "carried", "carrying", "carries", { t: 1, object: "the boxes", on: "plural" }),
  v("choose", "chose", "chosen", "choosing", "chooses", { t: 1, object: "a color", odd: true, punctual: true }),
  v("cut", "cut", "cut", "cutting", "cuts", { t: 1, object: "the paper", punctual: true }),
  v("explain", "explained", "explained", "explaining", "explains", { t: 1, object: "the lesson", adultOnly: true }),
  v("follow", "followed", "followed", "following", "follows", { noWhat: true, t: 1, object: "the rules", on: "plural", odd: true, noContinuous: true }),
  v("grow", "grew", "grown", "growing", "grows", { t: 1, object: "vegetables", on: "plural", longTerm: true, broadActivity: true }),
  v("hold", "held", "held", "holding", "holds", { t: 1, object: "the bag", odd: true, punctual: true }),
  v("keep", "kept", "kept", "keeping", "keeps", { noWhat: true, t: 1, object: "a diary", odd: true, longTerm: true, broadActivity: true }),
  v("learn", "learned", "learned", "learning", "learns", { t: 1, object: "a language", odd: true, longTerm: true, broadActivity: true }),
  v("leave", "left", "left", "leaving", "leaves", { noWhat: true, t: 1, object: "the house", odd: true, punctual: true }),
  v("lead", "led", "led", "leading", "leads", { noWhat: true, t: 1, object: "the team", longTerm: true, adultOnly: true }),
  v("move", "moved", "moved", "moving", "moves", { t: 1, object: "the furniture", adultOnly: true }),
  v("pay", "paid", "paid", "paying", "pays", { noWhat: true, t: 1, object: "the bill", punctual: true, adultOnly: true }),
  v("plan", "planned", "planned", "planning", "plans", { t: 1, object: "the trip" }),
  v("prepare", "prepared", "prepared", "preparing", "prepares", { t: 1, object: "the meal" }),
  v("produce", "produced", "produced", "producing", "produces", { t: 1, object: "goods", on: "plural", longTerm: true, adultOnly: true }),
  v("protect", "protected", "protected", "protecting", "protects", { noWhat: true, t: 1, object: "the environment", odd: true, longTerm: true, broadActivity: true }),
  v("push", "pushed", "pushed", "pushing", "pushes", { t: 1, object: "the cart" }),
  v("pull", "pulled", "pulled", "pulling", "pulls", { t: 1, object: "the rope" }),
  v("raise", "raised", "raised", "raising", "raises", { noWhat: true, t: 1, object: "money", odd: true, longTerm: true, adultOnly: true, broadActivity: true }),
  v("return", "returned", "returned", "returning", "returns", { t: 1, object: "the books", on: "plural", punctual: true }),
  v("save", "saved", "saved", "saving", "saves", { noWhat: true, t: 1, object: "money", odd: true, longTerm: true, broadActivity: true }),
  v("show", "showed", "shown", "showing", "shows", { t: 1, object: "the results", on: "plural" }),
  v("sign", "signed", "signed", "signing", "signs", { t: 1, object: "the contract", punctual: true, adultOnly: true }),
  v("solve", "solved", "solved", "solving", "solves", { t: 1, object: "the problem" }),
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
  v("practice", "practiced", "practiced", "practicing", "practices", { t: 1, object: "the piano", odd: true, longTerm: true }),
  v("manage", "managed", "managed", "managing", "manages", { t: 1, object: "the store", longTerm: true, adultOnly: true }),
  v("design", "designed", "designed", "designing", "designs", { t: 1, object: "websites", on: "plural", longTerm: true, adultOnly: true }),
  v("collect", "collected", "collected", "collecting", "collects", { t: 1, object: "stamps", on: "plural", odd: true, longTerm: true, broadActivity: true }),
  v("deliver", "delivered", "delivered", "delivering", "delivers", { t: 1, object: "the packages", on: "plural", adultOnly: true }),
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
  v("review", "reviewed", "reviewed", "reviewing", "reviews", { t: 1, object: "the report", adultOnly: true }),
  // stative verbs (reject -ing) - used for the stative-verb trap drill
  v("know", "knew", "known", "knowing", "knows", { t: 1, stative: true, object: "him", odd: true }),
  v("like", "liked", "liked", "liking", "likes", { t: 1, stative: true, object: "coffee", odd: true }),
  v("understand", "understood", "understood", "understanding", "understands", { t: 1, stative: true, object: "the rule", odd: true }),
  v("remember", "remembered", "remembered", "remembering", "remembers", { t: 1, stative: true, object: "the name", odd: true }),
  v("believe", "believed", "believed", "believing", "believes", { t: 1, stative: true, object: "the story", odd: true }),
  v("own", "owned", "owned", "owning", "owns", { t: 1, stative: true, object: "a shop", odd: true, adultOnly: true }),
  v("prefer", "preferred", "preferred", "preferring", "prefers", { t: 1, stative: true, object: "tea", odd: true }),
  v("want", "wanted", "wanted", "wanting", "wants", { t: 1, stative: true, object: "a new phone", odd: true }),
  v("need", "needed", "needed", "needing", "needs", { t: 1, stative: true, object: "help", odd: true }),
  v("hate", "hated", "hated", "hating", "hates", { t: 1, stative: true, object: "the rain", odd: true }),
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
