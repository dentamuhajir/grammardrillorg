import { BASICS_TOPIC_GUIDES, type BasicsTopic, type BasicsTopicGuide } from "./engine";
import { example, groupedExample, token, type GuideExample, type GuideToken } from "./guideVisuals";
import { GERUND_GUIDE_VISUALS_EN } from "./guideVisualsEn";
import { BASICS_TOPIC_GUIDES_EN_EXTRA } from "./topicGuidesEnExtra";
import { TRANSITION_GUIDE_EN } from "./transitionGuides";
import { DEPENDENT_PREPOSITION_GUIDE_EN } from "./dependentPrepositionGuides";
import type { Locale } from "../../i18n";

const t = token;
const ex = example;
const rule = (
  label: string,
  detail: string,
  formula: GuideToken[],
  examples: GuideExample[],
  options: { collapsible?: boolean; formulaLabel?: string } = {},
) => ({
  label,
  detail,
  visual: { formula, examples, ...options },
});

export const BASICS_TOPIC_GUIDES_EN: Record<BasicsTopic, BasicsTopicGuide> = {
  ...BASICS_TOPIC_GUIDES_EN_EXTRA,
  transitions: TRANSITION_GUIDE_EN,
  dependentPrepositions: DEPENDENT_PREPOSITION_GUIDE_EN,
  sentenceStructure: {
    summary: "Understand the role of each sentence part and how English word order works. Different verbs take different core patterns — not every sentence needs an object.",
    rules: [
      rule(
        "Subject, verb, object, complement",
        "The subject is who or what the sentence is about. The verb expresses an action or state. Objects follow transitive verbs. Complements describe the subject or object, while adverbials add manner, place, or time.",
        [t("Subject", "subject"), t(" + "), t("Verb", "verb"), t(" + "), t("Object / Complement", "object"), t(" + "), t("Adverbial", "adverb")],
        [ex("correct", "Clear core order: Subject + Verb + Object + Adverbial.", t("Maya", "subject"), t(" "), t("reads", "verb"), t(" "), t("some books", "object"), t(" "), t("at home", "adverb"), t("."))],
      ),
      rule(
        "S–V and S–V–O",
        "Intransitive verbs stand without an object (The baby sleeps). Transitive verbs take a direct object right after the verb (Maya reads some books).",
        [t("Subject", "subject"), t(" + "), t("Verb", "verb"), t(" (+ "), t("Object", "object"), t(")")],
        [
          ex("correct", "Sleep needs no object (S–V).", t("The baby", "subject"), t(" "), t("sleeps", "verb"), t(".")),
          ex("correct", "Some books is one object phrase (S–V–O).", t("Maya", "subject"), t(" "), t("reads", "verb"), t(" "), t("some books", "object"), t(".")),
        ],
      ),
      rule(
        "S–V–C: subject complement",
        "After linking verbs like be or seem, a complement describes the subject's identity or state — it is not an action object.",
        [t("Subject", "subject"), t(" + "), t("be / seem", "verb"), t(" + "), t("Complement", "object")],
        [
          ex("correct", "A teacher identifies the subject Maya.", t("Maya", "subject"), t(" "), t("is", "verb"), t(" "), t("a teacher", "object"), t(".")),
          ex("correct", "Tired describes their state.", t("They", "subject"), t(" "), t("seem", "verb"), t(" "), t("tired", "object"), t(".")),
        ],
      ),
      rule(
        "S–V–O–O: two objects",
        "With verbs like give and send, place the recipient before the thing (gives her brother some books), or use thing + to + recipient (gives some books to her brother).",
        [t("Verb", "verb"), t(" + "), t("recipient", "object"), t(" + "), t("thing", "object")],
        [
          ex("compare", "Recipient comes first without to.", t("Maya", "subject"), t(" "), t("gives", "verb"), t(" "), t("her brother", "object"), t(" "), t("some books", "object"), t(".")),
          ex("compare", "Thing first uses to + recipient.", t("Maya", "subject"), t(" "), t("gives", "verb"), t(" "), t("some books", "object"), t(" "), t("to her brother", "preposition"), t(".")),
        ],
      ),
      rule(
        "S–V–O–C: object complement",
        "Some verbs take an object followed by a complement that describes the resulting state of that object.",
        [t("Subject", "subject"), t(" + "), t("Verb", "verb"), t(" + "), t("Object", "object"), t(" + "), t("Complement", "adjective")],
        [ex("correct", "Blue describes the result on the door.", t("They", "subject"), t(" "), t("painted", "verb"), t(" "), t("the door", "object"), t(" "), t("blue", "adjective"), t("."))],
      ),
      rule(
        "Time expression position",
        "Time adverbials normally go at the end of a sentence, or at the beginning for emphasis (often followed by a comma).",
        [t("Clause + "), t("Time", "adverb"), t(" · "), t("Time,", "adverb"), t(" + Clause")],
        [
          ex("correct", "Standard end position.", t("They visited the museum "), t("yesterday", "adverb"), t(".")),
          ex("correct", "Fronted time expression for emphasis.", t("Yesterday,", "adverb"), t(" they visited the museum.")),
        ],
      ),
      rule(
        "Manner → place → time",
        "When multiple adverbials appear at the end of a sentence, the natural English order is manner, then place, then time.",
        [t("Manner", "adverb"), t(" → "), t("Place", "adverb"), t(" → "), t("Time", "adverb")],
        [ex("correct", "Quietly (manner) → at home (place) → every morning (time).", t("Maya works "), t("quietly", "adverb"), t(" "), t("at home", "adverb"), t(" "), t("every morning", "adverb"), t("."))],
      ),
      rule(
        "Time clauses",
        "When a time clause comes before the main clause, separate it with a comma. When it comes at the end, no comma is needed.",
        [t("When + clause,", "clause"), t(" + "), t("Main clause", "result")],
        [
          groupedExample("correct", "Comma after a fronted time clause.", { label: "Time clause", tokens: [t("When the film started,", "clause")] }, { label: "Main clause", tokens: [t("we stopped talking.", "result")] }),
        ],
      ),
      rule(
        "Parallel structure",
        "Items joined by and, but, or, or paired conjunctions (both…and, not only…but also) must share the same grammatical form: all gerunds (reading, hiking, and cooking), all adjectives (clear, accurate, and helpful), or all matching verb tenses.",
        [t("Item A", "chunk"), t(", "), t("Item B", "chunk"), t(", and "), t("Item C (same form)", "chunk")],
        [
          ex("correct", "All three items are gerunds (-ing).", t("Maya enjoys "), t("reading, hiking, and cooking", "gerund"), t(".")),
          ex("incorrect", "Do not mix gerunds with a to-infinitive in the same list.", t("Maya enjoys reading, hiking, and "), t("to cook", "error"), t(".")),
        ],
      ),
    ],
    examples: [
      "The baby sleeps.",
      "Maya is a teacher.",
      "Maya gives her brother some books.",
      "They painted the door blue.",
      "Maya works quietly at home every morning.",
      "When the film started, we stopped talking.",
    ],
  },

  thereIt: {
    summary: "There and It can fill the subject position without naming an agent. Choose between them based on meaning: existence (There) vs weather, clock time, or evaluating an activity (It).",
    rules: [
      rule(
        "There: existence",
        "Use There + be to introduce that something exists. Match be to the noun that follows: is/was for singular, are/were for plural.",
        [t("There", "subject"), t(" + "), t("is / are / was / were", "verb"), t(" + "), t("noun", "noun")],
        [
          ex("correct", "Singular noun a book takes is.", t("There", "subject"), t(" "), t("is", "verb"), t(" "), t("a book", "noun"), t(" on the desk.")),
          ex("correct", "Plural noun some books takes are.", t("There", "subject"), t(" "), t("are", "verb"), t(" "), t("some books", "noun"), t(" on the desk.")),
        ],
      ),
      rule(
        "Negatives & questions with There",
        "Put not after be in negatives (There are not any books), and invert be before there in questions (Are there any books?).",
        [t("Is / Are", "verb"), t(" + "), t("there", "subject"), t(" + "), t("noun?", "noun")],
        [
          ex("correct", "Negative plural with any.", t("There ", "subject"), t("are not", "verb"), t(" any books on the desk.")),
          ex("correct", "Question moves are before there.", t("Are", "verb"), t(" "), t("there", "subject"), t(" any books on the desk?")),
        ],
      ),
      rule(
        "It: weather and clock time",
        "Use dummy subject It for weather (It is cold / It is raining) and clock time or dates (It is five o'clock).",
        [t("It", "subject"), t(" + "), t("be", "verb"), t(" + "), t("weather / time", "object")],
        [
          ex("correct", "Weather with adjective.", t("It", "subject"), t(" "), t("is", "verb"), t(" "), t("cold", "adjective"), t(" today.")),
          ex("correct", "Clock time.", t("It", "subject"), t(" "), t("is", "verb"), t(" "), t("five o'clock", "object"), t(".")),
        ],
      ),
      rule(
        "It + be + adjective + to V1",
        "Use introductory It to evaluate an activity naturally: It is important to practise every day.",
        [t("It", "subject"), t(" + "), t("be", "verb"), t(" + "), t("adjective", "adjective"), t(" + "), t("to + V1", "infinitive")],
        [ex("correct", "It introduces the evaluation; to practise names the activity.", t("It", "subject"), t(" "), t("is", "verb"), t(" "), t("important", "adjective"), t(" "), t("to practise", "infinitive"), t(" every day."))],
      ),
      rule(
        "Dummy It vs referring It",
        "In “I bought a book. It is interesting”, it refers back to a book (pronoun). In “It is raining”, it is a dummy subject with no noun antecedent.",
        [t("Referring it", "subject"), t(" = specific noun · "), t("Dummy it", "subject"), t(" = weather/time")],
        [
          ex("compare", "It refers back to a book.", t("I bought a book. "), t("It", "subject"), t(" is interesting.")),
          ex("compare", "Dummy it for weather.", t("It", "subject"), t(" is raining outside.")),
        ],
      ),
      rule(
        "Existential There vs location there",
        "“There is a book” introduces existence; “The book is there” tells you the book's location.",
        [t("There is + noun", "subject"), t(" (existence) ≠ "), t("be + there", "adverb"), t(" (place)")],
        [
          ex("compare", "Introduces existence.", t("There", "subject"), t(" is a book on the desk.")),
          ex("compare", "Names a location.", t("The book is "), t("there", "adverb"), t(".")),
        ],
      ),
    ],
    examples: [
      "There is a book on the desk.",
      "There were some books on the desk.",
      "Are there any books on the desk?",
      "It is cold.",
      "It is five o'clock.",
      "It is important to practise every day.",
    ],
  },

  adjectives: {
    summary: "Adjectives describe nouns or the subject's state after a linking verb. Adverbs modify verbs, adjectives, or other adverbs — including manner and frequency.",
    rules: [
      rule(
        "Word order (OSASCOMP), too/enough & so/such",
        "Place adjectives in natural order before a noun: Opinion → Size → Age → Shape → Color → Origin → Material (a small wooden box, a nice blue coat). Place too before an adjective (too hot), enough after it (light enough), so + adjective/adverb, and such + (a/an) + adjective + noun.",
        [t("Opinion → Size → Age → Shape → Color → Material", "adjective"), t(" + "), t("noun", "noun")],
        [
          ex("correct", "Size comes before material.", t("She bought "), t("a small wooden box", "noun"), t(".")),
          ex("correct", "Enough follows the adjective.", t("The box is "), t("light enough", "adjective"), t(" to carry.")),
          ex("correct", "Such precedes a noun phrase.", t("It was "), t("such a good movie", "noun"), t(".")),
        ],
      ),
      rule(
        "Frequency adverb placement",
        "Place adverbs like usually, often, and always before the main verb (she usually eats), after be (he is always late), or after the first auxiliary (they have often finished early). In negatives, place them after not.",
        [t("Subject + "), t("adverb", "adverb"), t(" + main verb · "), t("be / aux + "), t("adverb", "adverb")],
        [
          ex("correct", "Before the main verb in Present Simple.", t("She "), t("usually", "adverb"), t(" "), t("eats", "verb"), t(" breakfast at 7.")),
          ex("correct", "After be.", t("He "), t("is", "verb"), t(" "), t("always", "adverb"), t(" polite.")),
          ex("correct", "After not in negative sentences.", t("They do "), t("not", "verb"), t(" "), t("often", "adverb"), t(" cook at home.")),
        ],
      ),
      rule(
        "Adjective vs Adverb (-ly) & manner position",
        "Use adjectives after linking verbs like be/seem to describe the subject (Maya is careful). Use manner adverbs to describe how an action is done, and place them after the verb and direct object (not between the verb and its object).",
        [t("be + "), t("adjective", "adjective"), t(" · verb + "), t("object", "object"), t(" + "), t("manner adverb", "adverb")],
        [
          ex("correct", "Careful describes Maya.", t("Maya is "), t("careful", "adjective"), t(".")),
          ex("correct", "Manner adverb goes after the object.", t("Emma writes "), t("the report", "object"), t(" "), t("carefully", "adverb"), t(".")),
          ex("incorrect", "Do not place the adverb between the verb and its direct object.", t("Emma writes "), t("carefully the report", "error"), t(".")),
        ],
      ),
      rule(
        "Irregular adverbs & confusing pairs",
        "good → well · fast → fast · hard (with effort) vs hardly (almost not) · late (not on time) vs lately (recently) · near (close) vs nearly (almost).",
        [t("good → "), t("well", "adverb"), t(" · hard ≠ "), t("hardly", "adverb")],
        [ex("correct", "Well is the adverb form of good.", t("He worked "), t("hard", "adverb"), t(" and performed "), t("well", "adverb"), t("."))],
      ),
      rule(
        "-ed vs -ing feeling adjectives",
        "-ed adjectives describe how someone feels (bored, tired, interested); -ing adjectives describe what causes that feeling (boring, tiring, interesting).",
        [t("-ed", "adjective"), t(" = feeling · "), t("-ing", "adjective"), t(" = cause")],
        [
          ex("compare", "Describes the meeting (cause).", t("The meeting was "), t("exhausting", "adjective"), t(".")),
          ex("compare", "Describes how people felt.", t("Everyone felt "), t("exhausted", "adjective"), t(".")),
        ],
      ),
    ],
    examples: [
      "She usually reads before bed, and she is always on time.",
      "She is a fluent speaker and speaks English fluently.",
      "It was such a good movie that we watched it twice.",
      "The long meeting was exhausting, so everyone felt exhausted.",
    ],
  },

  modals: {
    summary: "Core modals (can, could, should, had better, must, might, may, would) and semi-modals (be able to, have to, be allowed to) express ability, permission, advice, obligation, possibility, or deduction.",
    rules: [
      rule(
        "Modal / had better + V1",
        "Core modals are always followed by the base verb (V1) without to or -s. In negatives add not; in questions invert modal and subject without do/does/did.",
        [t("Subject + "), t("modal", "verb"), t(" + "), t("V1", "verb")],
        [
          ex("correct", "No -s and no to after can.", t("She "), t("can swim", "verb"), t(".")),
          ex("incorrect", "Do not add to or -s after a modal.", t("She "), t("can to swims", "error"), t(".")),
        ],
      ),
      rule(
        "Past modals & past deduction",
        "Use should have + V3 for past advice/regret, might/may have + V3 for past possibility, must have + V3 for strong past deduction, and can't have + V3 for past impossibility.",
        [t("modal + "), t("have + V3", "verb")],
        [
          ex("correct", "Past advice/regret.", t("You "), t("should have studied", "verb"), t(" earlier.")),
          ex("correct", "Strong deduction about the past.", t("She "), t("must have known", "verb"), t(" the answer.")),
        ],
      ),
      rule(
        "can vs could vs was/were able to",
        "Use can for present ability, could for general past ability, and was/were able to for succeeding on one specific past occasion (= managed to).",
        [t("General past: "), t("could", "verb"), t(" · Specific success: "), t("was/were able to", "verb")],
        [
          ex("compare", "General past ability.", t("She "), t("could swim", "verb"), t(" when she was six.")),
          ex("compare", "One specific past success.", t("Everyone "), t("was able to escape", "verb"), t(" the fire.")),
        ],
      ),
      rule(
        "Permission: can / may / could & be allowed to",
        "Use can, may (more formal), or could (polite requests) for present permission. For past or future permission, use was/were allowed to or will be allowed to.",
        [t("Present: "), t("can / may / could", "verb"), t(" · Past/Future: "), t("be allowed to + V1", "verb")],
        [
          ex("correct", "Polite present permission request.", t("Could", "verb"), t(" I borrow your notes?")),
          ex("correct", "Past permission uses was/were allowed to.", t("We "), t("were allowed to", "verb"), t(" leave early.")),
        ],
      ),
      rule(
        "Should / had better (Advice)",
        "Use should for general advice and had better + V1 for urgent advice with a consequence if ignored.",
        [t("should / had better", "verb"), t(" + "), t("V1", "verb")],
        [
          ex("correct", "Friendly advice.", t("You "), t("should", "verb"), t(" get some rest.")),
          ex("correct", "Urgent warning.", t("We "), t("had better", "verb"), t(" leave before the rain starts.")),
        ],
      ),
      rule(
        "must vs must not · deduction must be vs can't be",
        "For rules, must means obligation and must not means prohibition. For logical deduction, must means “I'm sure it is true” and cannot (can't) means “it is impossible”.",
        [t("must + V1", "verb"), t(" (sure) · "), t("cannot + V1", "verb"), t(" (impossible)")],
        [
          ex("correct", "Logical impossibility uses can't.", t("She just ate lunch, so she "), t("can't be", "verb"), t(" hungry.")),
        ],
      ),
      rule(
        "Obligation across time: have to / had to / will have to vs must not",
        "Must not means prohibition (forbidden), while do/does not have to means no obligation (optional). Use had to (did not have to) for past obligation and will have to for future obligation.",
        [t("must not", "verb"), t(" = forbidden · "), t("had to / will have to", "verb"), t(" = past/future obligation")],
        [
          ex("compare", "Prohibition: not allowed.", t("You "), t("must not", "verb"), t(" park here.")),
          ex("compare", "No obligation: optional.", t("You "), t("do not have to", "verb"), t(" come early.")),
          ex("correct", "Past obligation uses had to.", t("She "), t("had to", "verb"), t(" finish the report yesterday.")),
        ],
      ),
      rule(
        "might / may / could (Possibility)",
        "Use may, might, or could + V1 to express uncertain present or future possibility.",
        [t("may / might / could", "verb"), t(" + "), t("V1", "verb")],
        [
          ex("correct", "Uncertain future possibility.", t("It "), t("might", "verb"), t(" rain this evening.")),
        ],
      ),
      rule(
        "Expectations (be supposed to) & polite requests (Would you mind)",
        "Use be supposed to + V1 for scheduled or expected actions (present or past unfulfilled expectations). Use Would you mind + V-ing to ask someone to do something, and Would you mind if I + V2 to ask for permission.",
        [t("be supposed to + V1", "verb"), t(" · "), t("Would you mind + V-ing / if I + V2", "chunk")],
        [
          ex("correct", "Expected schedule.", t("The meeting "), t("is supposed to", "verb"), t(" start at nine.")),
          ex("correct", "Polite request takes V-ing.", t("Would you mind "), t("closing", "gerund"), t(" the window?")),
          ex("correct", "Asking permission with if I takes V2.", t("Would you mind if I "), t("borrowed", "verb"), t(" your notes?")),
        ],
      ),
      rule(
        "Progressive modals (modal + be + V-ing)",
        "Use modal + be + V-ing for a deduction or possibility about an action in progress right now, and modal + have been + V-ing for an ongoing action in the past.",
        [t("must / might + be + V-ing", "verb"), t(" · "), t("must + have been + V-ing", "verb")],
        [
          ex("correct", "Strong deduction about right now.", t("She isn't answering; she "), t("must be sleeping", "verb"), t(".")),
          ex("correct", "Ongoing past deduction.", t("They "), t("must have been waiting", "verb"), t(" for hours.")),
        ],
      ),
    ],
    examples: [
      "She can speak three languages, and everyone was able to escape.",
      "You look tired; you should get some sleep.",
      "You must not enter without a badge, but you don't have to wear a tie.",
      "She just ate lunch, so she can't be hungry already.",
    ],
  },

  prepositions: {
    summary: "Prepositions connect times, places, durations, and fixed word pairs. Time expressions follow clear patterns for at, on, in, and zero preposition.",
    rules: [
      rule(
        "at / on / in for time",
        "Use at for exact clock times and specific points (at 7 a.m., at noon, at midnight), on for days and dates (on Monday, on May 20), and in for months, years, and parts of the day (in July, in 2020, in the morning).",
        [t("at", "preposition"), t(" (clock) · "), t("on", "preposition"), t(" (day/date) · "), t("in", "preposition"), t(" (month/year/period)")],
        [
          ex("correct", "Day uses on; clock time uses at.", t("The meeting is "), t("on", "preposition"), t(" Monday "), t("at", "preposition"), t(" 9 a.m.")),
          ex("correct", "Part of the day uses in.", t("She studies "), t("in", "preposition"), t(" the morning.")),
        ],
      ),
      rule(
        "No preposition (this, last, next, every)",
        "Do not use at/on/in before today, yesterday, tomorrow, or time phrases beginning with this, last, next, or every (next Monday, last week, every day).",
        [t("∅ + "), t("today / yesterday / next Monday / every day", "adverb")],
        [
          ex("correct", "No preposition before next Monday.", t("We will meet "), t("next Monday", "adverb"), t(".")),
          ex("incorrect", "Do not add on before next Monday.", t("We will meet "), t("on next Monday", "error"), t(".")),
        ],
      ),
      rule(
        "in / on / at for place",
        "Use in for enclosed spaces or areas (in the box, in Jakarta), on for surfaces (on the table), and at for specific points (at the bus stop).",
        [t("in", "preposition"), t(" (inside) · "), t("on", "preposition"), t(" (surface) · "), t("at", "preposition"), t(" (point)")],
        [ex("correct", "Surface uses on; city uses in.", t("The keys are "), t("on", "preposition"), t(" the desk "), t("in", "preposition"), t(" the office."))],
      ),
      rule(
        "for / since / during · by / until",
        "Use for + duration (for three hours), since + starting point (since 2022), during + noun (during the flight), by for a deadline, and until for a continuing state up to a point.",
        [t("for", "preposition"), t(" (length) · "), t("since", "preposition"), t(" (start) · "), t("by", "preposition"), t(" (deadline) · "), t("until", "preposition"), t(" (up to)")],
        [ex("correct", "By marks the deadline.", t("The report is due "), t("by", "preposition"), t(" Friday."))],
      ),
      rule(
        "Uses: with, for, of, from",
        "with = instrument (write with a pen) · for = recipient (a gift for Emma) · of = part or title (the title of the book) · from = source or sender (a letter from Emma). Fixed pairs such as interested in and depend on are covered in the Dependent Prepositions topic.",
        [t("with", "preposition"), t(" (tool) · "), t("for", "preposition"), t(" (recipient) · "), t("of", "preposition"), t(" (part) · "), t("from", "preposition"), t(" (source)")],
        [ex("correct", "With names the tool used.", t("She wrote the note "), t("with", "preposition"), t(" a pencil.")),
          ex("correct", "From names the sender.", t("I received a letter "), t("from", "preposition"), t(" Emma."))],
      ),
    ],
    examples: [
      "The meeting is on Monday at 9 a.m., and the report is due by Friday.",
      "She studies English in the morning, but she works next Monday.",
      "She has lived in Jakarta since 2022.",
      "Who are you waiting for?",
    ],
  },

  comparatives: {
    summary: "Comparatives compare two items (… than), while Superlatives single out the extreme member within a group (the … in / of).",
    rules: [
      rule(
        "Comparative (… than)",
        "Most one-syllable adjectives add -er (taller, bigger). Longer adjectives use more (more expensive). Two-syllable adjectives ending in -y change to -ier (heavier). Never combine more with -er.",
        [t("adj + -er / more + adj", "adjective"), t(" + "), t("than", "connector")],
        [
          ex("correct", "Short adjective adds -er + than.", t("Tower B is "), t("taller", "adjective"), t(" "), t("than", "connector"), t(" Tower A.")),
          ex("correct", "Long adjective uses more + than.", t("Laptop C is "), t("more expensive", "adjective"), t(" "), t("than", "connector"), t(" Laptop A.")),
        ],
      ),
      rule(
        "Superlative (the … in / of)",
        "Use the + -est or the most + adjective to compare one item against a whole group. Use in for places/groups (in the group, in the world) and of for time periods.",
        [t("the", "determiner"), t(" + "), t("adj + -est / most + adj", "adjective"), t(" + in / of")],
        [ex("correct", "Always include the before a superlative.", t("Room C is "), t("the biggest", "adjective"), t(" in the group."))],
      ),
      rule(
        "Irregular forms",
        "good → better → the best · bad → worse → the worst · far → farther/further → the farthest/furthest.",
        [t("good → better → the best", "adjective"), t(" · "), t("bad → worse → the worst", "adjective")],
        [ex("correct", "Irregular comparative of good.", t("Hotel B is "), t("better", "adjective"), t(" than Hotel A."))],
      ),
      rule(
        "Spelling changes",
        "Double the final consonant in short CVC words (big → bigger/biggest), change -y to -i (heavy → heavier/heaviest), and add just -r/-st after -e (nice → nicer/nicest).",
        [t("big → bigger", "adjective"), t(" · "), t("heavy → heavier", "adjective")],
        [ex("correct", "y changes to ier.", t("Box C is "), t("heavier", "adjective"), t(" than Box A."))],
      ),
      rule(
        "Modifiers & double comparatives",
        "Use much, far, a lot, or a bit before comparatives (much faster, never very faster). Use The + comparative …, the + comparative … for proportional change.",
        [t("much / far + comparative", "adverb"), t(" · "), t("The more …, the more …", "chunk")],
        [ex("correct", "Much intensifies the comparative.", t("This laptop is "), t("much faster", "adjective"), t(" than my old one."))],
      ),
    ],
    examples: [
      "Room B is bigger than Room A.",
      "Laptop C is the most expensive in the group.",
      "This laptop is much faster than my old one.",
      "The more you practice, the more confident you will become.",
    ],
  },

  quantifiers: {
    summary: "Quantifiers express amounts depending on whether the noun is countable (plural) or uncountable, and whether the sentence is positive, negative, or a question.",
    rules: [
      rule(
        "Countable vs uncountable nouns",
        "Countable nouns have singular and plural forms (one book, many books). Uncountable nouns (water, time, money, sugar) take singular verbs and do not add -s.",
        [t("Countable plural", "noun"), t(": books, chairs · "), t("Uncountable", "noun"), t(": water, time, money")],
        [ex("correct", "Uncountable noun takes singular verb.", t("Much "), t("water", "noun"), t(" "), t("is", "verb"), t(" available."))],
      ),
      rule(
        "many vs much",
        "Use many with plural countable nouns (many books, many apples). Use much with uncountable nouns (much water, much time), especially in negatives and questions.",
        [t("many", "determiner"), t(" + plural countable · "), t("much", "determiner"), t(" + uncountable")],
        [
          ex("correct", "Books is plural countable.", t("They need "), t("many", "determiner"), t(" "), t("books", "noun"), t(".")),
          ex("correct", "Time is uncountable.", t("We do not need "), t("much", "determiner"), t(" "), t("time", "noun"), t(".")),
        ],
      ),
      rule(
        "some vs any",
        "Use some in positive statements and polite offers; use any in negative sentences and neutral questions. Both work with plural countable and uncountable nouns.",
        [t("some", "determiner"), t(" (positive) · "), t("any", "determiner"), t(" (negative / question)")],
        [
          ex("correct", "Positive statement uses some.", t("She needs "), t("some", "determiner"), t(" "), t("apples", "noun"), t(".")),
          ex("correct", "Question uses any.", t("Does she need "), t("any", "determiner"), t(" "), t("water", "noun"), t("?")),
        ],
      ),
      rule(
        "a few vs a little",
        "Use a few with plural countable nouns (a few emails, a few chairs) and a little with uncountable nouns (a little sugar, a little money).",
        [t("a few", "determiner"), t(" + plural countable · "), t("a little", "determiner"), t(" + uncountable")],
        [
          ex("correct", "Plural countable uses a few.", t("I only need "), t("a few", "determiner"), t(" "), t("minutes", "noun"), t(".")),
          ex("correct", "Uncountable uses a little.", t("Add "), t("a little", "determiner"), t(" "), t("sugar", "noun"), t(".")),
        ],
      ),
    ],
    examples: [
      "How much money and how many books did you bring?",
      "I only need a few minutes and a little rest.",
      "Do you have any water? Yes, I have some water.",
    ],
  },

  habits: {
    summary: "“Used to”, “would”, and “be/get used to” all talk about habits, but they differ in time reference, meaning, and the verb form that follows.",
    rules: [
      rule(
        "used to + V1 (past habits & states)",
        "Describes a past habit or state that is no longer true now. Always followed by the base verb (V1).",
        [t("Subject + "), t("used to", "chunk"), t(" + "), t("V1", "verb")],
        [
          ex("correct", "Past habit that stopped.", t("I "), t("used to", "chunk"), t(" "), t("walk", "verb"), t(" to school.")),
          ex("correct", "Past state (only used to, not would).", t("She "), t("used to", "chunk"), t(" "), t("live", "verb"), t(" in Bali.")),
        ],
      ),
      rule(
        "Negatives & questions with used to",
        "With did or did not (didn't), drop the -d and write use to + V1: I didn't use to like coffee. / Did you use to live here?",
        [t("did(n't) + "), t("use to", "chunk"), t(" + "), t("V1", "verb")],
        [
          ex("correct", "No -d after didn't.", t("I didn't "), t("use to", "chunk"), t(" "), t("drink", "verb"), t(" coffee.")),
          ex("incorrect", "Avoid used after did.", t("Did you "), t("used to", "error"), t(" play football?")),
        ],
      ),
      rule(
        "be used to + V-ing / noun (accustomed)",
        "Means “already accustomed to” something. Here “to” is a preposition, so follow it with V-ing or a noun — never V1.",
        [t("be", "verb"), t(" + "), t("used to", "chunk"), t(" + "), t("V-ing / noun", "gerund")],
        [
          ex("correct", "V-ing follows the preposition to.", t("I am "), t("used to", "chunk"), t(" "), t("waking", "gerund"), t(" up early.")),
          ex("incorrect", "Do not use V1 after be used to.", t("I am used to "), t("wake", "error"), t(" up early.")),
        ],
      ),
      rule(
        "get used to + V-ing / noun (adapting)",
        "Describes the process of becoming accustomed to something new: I am getting used to working late.",
        [t("get", "verb"), t(" + "), t("used to", "chunk"), t(" + "), t("V-ing / noun", "gerund")],
        [ex("correct", "Focuses on the adaptation process.", t("She is "), t("getting used to", "chunk"), t(" "), t("driving", "gerund"), t(" in the city."))],
      ),
    ],
    examples: [
      "I used to wake up late, but now I am used to waking up early.",
      "Did you use to play football at school?",
      "I am getting used to waking up early.",
    ],
  },

  causatives: {
    summary: "Causative structures describe arranging, persuading, forcing, or allowing someone else to do something. Watch whether the verb is followed by a person (active) or a thing (passive).",
    rules: [
      rule(
        "have + person + V1",
        "Used when assigning or arranging for someone to do a task. Follow the person with the bare base verb (V1) without to.",
        [t("have", "verb"), t(" + "), t("person", "object"), t(" + "), t("V1", "verb")],
        [
          ex("correct", "No to after have + person.", t("I'll "), t("have", "verb"), t(" "), t("IT", "object"), t(" "), t("check", "verb"), t(" the laptop.")),
          ex("incorrect", "Do not add to here.", t("I'll have IT "), t("to check", "error"), t(" the laptop.")),
        ],
      ),
      rule(
        "get + person + to V1",
        "Used when persuading or convincing someone to do something. Unlike have, get + person requires to + V1.",
        [t("get", "verb"), t(" + "), t("person", "object"), t(" + "), t("to + V1", "infinitive")],
        [ex("correct", "Get + person takes to + V1.", t("I'll "), t("get", "verb"), t(" "), t("IT", "object"), t(" "), t("to check", "infinitive"), t(" the laptop."))],
      ),
      rule(
        "have / get + thing + V3",
        "Used when an object receives a service or action from someone else (passive meaning). Always use V3 (past participle).",
        [t("have / get", "verb"), t(" + "), t("thing", "object"), t(" + "), t("V3", "verb")],
        [ex("correct", "The bike receives the repair → V3.", t("I "), t("had", "verb"), t(" "), t("my bike", "object"), t(" "), t("repaired", "verb"), t("."))],
      ),
      rule(
        "make / let + person + V1",
        "In active sentences, make (force/cause) and let (allow) take a person + bare V1 without to. In passive voice, be made takes to V1 (were made to wait).",
        [t("make / let", "verb"), t(" + "), t("person", "object"), t(" + "), t("V1", "verb")],
        [
          ex("correct", "Active make uses bare V1.", t("The teacher "), t("made", "verb"), t(" "), t("us", "object"), t(" "), t("rewrite", "verb"), t(" the essay.")),
          ex("correct", "Active let uses bare V1.", t("She "), t("let", "verb"), t(" "), t("me", "object"), t(" "), t("leave", "verb"), t(" early.")),
        ],
      ),
    ],
    examples: [
      "I'll have IT check the laptop.",
      "I'll get IT to check the laptop.",
      "I had my bike repaired yesterday.",
      "The passengers were made to wait for two hours.",
    ],
  },

  relatives: {
    summary: "Relative clauses (who, whom, which, that, whose, where, when) add essential or extra information about a person, thing, possession, or place.",
    rules: [
      rule(
        "Defining vs Non-defining (commas)",
        "Defining clauses identify which noun you mean (no commas; who/which/that). Non-defining clauses add extra information between commas — use who (people) or which (things), never that.",
        [t("Defining: no commas (", "clause"), t("who/which/that", "connector"), t(") · Non-defining: , "), t("who/which", "connector"), t(" ,")],
        [
          ex("correct", "Non-defining clause between commas uses which.", t("My laptop, "), t("which", "connector"), t(" I bought last year, still works well.")),
          ex("incorrect", "Never use that after a comma.", t("My laptop, "), t("that", "error"), t(" I bought last year, still works well.")),
        ],
      ),
      rule(
        "Subject pronoun (required)",
        "When who/which/that is the subject of the verb in the relative clause, it must be included and cannot be omitted.",
        [t("Noun + "), t("who / which / that", "connector"), t(" + "), t("Verb", "verb")],
        [ex("correct", "Who is the subject of called and cannot be dropped.", t("The woman "), t("who", "connector"), t(" "), t("called", "verb"), t(" me lives next door."))],
      ),
      rule(
        "Object pronoun (can be omitted)",
        "In a defining relative clause without commas, when the pronoun is the object (followed by another subject + verb), you may include or omit it.",
        [t("Noun + ("), t("who / which / that", "connector"), t(") + "), t("Subject + Verb", "clause")],
        [
          ex("correct", "Both with and without that/which are valid.", t("The book "), t("(that)", "connector"), t(" "), t("I bought", "clause"), t(" is expensive.")),
        ],
      ),
      rule(
        "whose (possession) & where (place)",
        "Use whose + noun to show possession (the student whose laptop was lost) and where for a place where an action happens (the cafe where we met).",
        [t("whose + noun", "connector"), t(" · "), t("where + clause", "connector")],
        [
          ex("correct", "Whose replaces his/her.", t("The student "), t("whose", "connector"), t(" laptop was lost called IT.")),
          ex("correct", "Where identifies the place.", t("This is the cafe "), t("where", "connector"), t(" we usually study.")),
        ],
      ),
    ],
    examples: [
      "The woman who called you earlier is our new manager.",
      "The book (that) I bought is very useful.",
      "My laptop, which I bought three years ago, still works well.",
      "This is the quiet cafe where I usually study.",
    ],
  },

  conjunctions: {
    summary: "Conjunctions, prepositions, and transitions link ideas by logical relationship: contrast, cause and effect, purpose, condition, or time.",
    rules: [
      rule(
        "Contrast: but vs although vs despite / in spite of",
        "But joins two equal clauses after a comma. Although / even though takes a full clause (S + V) — never add but after although. Despite / in spite of takes a noun phrase or V-ing.",
        [t("Although", "connector"), t(" + S + V · "), t("Despite", "preposition"), t(" + noun / V-ing")],
        [
          ex("correct", "No but when using although.", t("Although", "connector"), t(" it rained, Maya went out.")),
          ex("correct", "Despite is followed by a noun phrase.", t("Despite", "preposition"), t(" the heavy traffic, we arrived on time.")),
          ex("incorrect", "Avoid although … but together.", t("Although", "connector"), t(" it rained, "), t("but", "error"), t(" Maya went out.")),
        ],
      ),
      rule(
        "Cause, Result & Purpose: because vs because of · so vs so that",
        "Because takes a clause (S + V), while because of / due to takes a noun phrase. So introduces a result, while so that + S + can/could/will expresses purpose. Do not use both because and so together.",
        [t("because", "connector"), t(" + S + V · "), t("because of", "preposition"), t(" + noun · "), t("so that", "connector"), t(" + purpose")],
        [
          groupedExample("correct", "Because explains why she stayed home.", { label: "Main clause", tokens: [t("Maya stayed home", "result")] }, { label: "Reason", tokens: [t("because", "connector"), t(" she was tired.")] }),
          ex("correct", "So that expresses purpose.", t("She spoke slowly "), t("so that", "connector"), t(" everyone could understand.")),
        ],
      ),
      rule(
        "Conditions & Paired Conjunctions",
        "Use if for a condition and unless for “if … not”. Paired (correlative) conjunctions connect balanced elements: both … and, not only … but also, either … or, neither … nor.",
        [t("unless", "connector"), t(" (= if not) · "), t("not only … but also / either … or", "connector")],
        [
          ex("correct", "Unless already carries negative meaning.", t("You will miss the train "), t("unless", "connector"), t(" you leave now.")),
        ],
      ),
      rule(
        "Time: while vs until",
        "While links two simultaneous actions happening at the same time; until marks the stopping point or time limit.",
        [t("while", "connector"), t(" (during the same time) · "), t("until", "connector"), t(" (up to that time)")],
        [
          ex("correct", "Until marks the stopping point.", t("We waited "), t("until", "connector"), t(" the rain stopped.")),
        ],
      ),
      rule(
        "Sequence: when, before, after",
        "When connects events in time, while before and after show clear sequence between two actions.",
        [t("when / before / after", "connector"), t(" + "), t("clause", "clause")],
        [
          ex("correct", "Before marks the later action.", t("Maya washed her hands "), t("before", "connector"), t(" she ate lunch.")),
        ],
      ),
      rule(
        "Clause order & commas",
        "Subordinate clauses starting with because, although, when, before, or after can come first or second. Add a comma when the connector clause comes first; omit it when it comes second.",
        [t("Connector + clause,", "clause"), t(" Main clause · Main clause + "), t("connector + clause", "clause")],
        [
          ex("compare", "Comma after fronted clause.", t("Before she ate lunch,", "clause"), t(" Maya washed her hands.")),
          ex("compare", "No comma when connector clause is second.", t("Maya washed her hands "), t("before she ate lunch.", "clause")),
        ],
      ),
      rule(
        "Transitions & punctuation: therefore, however, otherwise",
        "Transitions link two complete sentences and take a period (.) or semicolon (;) before them and a comma (,) after: therefore / consequently (result), however / nevertheless (contrast), and otherwise (negative condition = “if not”).",
        [t("Sentence 1; ", "clause"), t("therefore / however / otherwise,", "connector"), t(" Sentence 2.")],
        [
          ex("correct", "Therefore introduces a result between two sentences.", t("It rained heavily; "), t("therefore,", "connector"), t(" the match was canceled.")),
          ex("correct", "However introduces contrast after a period or semicolon.", t("The exam was hard. "), t("However,", "connector"), t(" Maya passed easily.")),
          ex("correct", "Otherwise introduces a negative condition.", t("Submit the form today; "), t("otherwise,", "connector"), t(" your spot will be canceled.")),
        ],
      ),
    ],
    examples: [
      "Although it was raining heavily, they continued the match.",
      "Despite the heavy traffic, we arrived on time.",
      "It rained heavily; therefore, the outdoor match was canceled.",
      "Submit the form today; otherwise, your registration will be canceled.",
    ],
  },

  conditionals: {
    summary: "Conditionals connect a condition (If-clause) and a result clause. Each type matches a specific pair of tenses based on how real or imaginary the situation is.",
    rules: [
      rule(
        "Zero Conditional (facts & general truths)",
        "If + Present Simple, Present Simple describes facts and habits that are always true.",
        [t("If + Present Simple", "condition"), t(", "), t("Present Simple", "result")],
        [groupedExample("correct", "Always true scientific fact.", { label: "Condition", tokens: [t("If you heat ice,", "condition")] }, { label: "Result", tokens: [t("it melts.", "result")] })],
      ),
      rule(
        "First Conditional (real future possibility)",
        "If + Present Simple, will + V1 describes likely situations and results in the future. Do not put will inside the if-clause.",
        [t("If + Present Simple", "condition"), t(", "), t("will + V1", "result")],
        [
          groupedExample("correct", "Likely future result.", { label: "Condition", tokens: [t("If it rains,", "condition")] }, { label: "Result", tokens: [t("I will stay home.", "result")] }),
          ex("incorrect", "Avoid will inside the if-clause.", t("If it "), t("will rain", "error"), t(", I will stay home.")),
        ],
      ),
      rule(
        "Second Conditional (unreal present/future)",
        "If + Past Simple, would + V1 imagines an unreal or unlikely situation now or in the future. Use were for all subjects with be (If I were rich).",
        [t("If + Past Simple", "condition"), t(", "), t("would + V1", "result")],
        [groupedExample("correct", "Imaginary present situation.", { label: "Condition", tokens: [t("If I were rich,", "condition")] }, { label: "Result", tokens: [t("I would travel the world.", "result")] })],
      ),
      rule(
        "Third Conditional (unreal past)",
        "If + had + V3, would have + V3 imagines a different past condition and past result.",
        [t("If + had + V3", "condition"), t(", "), t("would have + V3", "result")],
        [groupedExample("correct", "Past situation that did not happen.", { label: "Condition", tokens: [t("If she had studied,", "condition")] }, { label: "Result", tokens: [t("she would have passed the exam.", "result")] })],
      ),
      rule(
        "Clause order & commas",
        "You can place the if-clause first (with a comma) or second (without a comma). Negatives and questions apply to the Result clause.",
        [t("If-clause,", "condition"), t(" Result · "), t("Result", "result"), t(" "), t("if-clause", "condition")],
        [
          ex("compare", "Comma after fronted if-clause.", t("If I have time,", "condition"), t(" "), t("I will study.", "result")),
          ex("compare", "No comma when if-clause is second.", t("I will study", "result"), t(" "), t("if I have time.", "condition")),
        ],
      ),
      rule(
        "Progressive & implied conditionals",
        "Use progressive forms in conditionals for ongoing unreal situations (If it weren't raining right now, we would eat outside). Conditions can also be implied without if using Without… or but… (Without your help, I would have missed the deadline).",
        [t("If + were + V-ing", "condition"), t(" · "), t("Without + noun, would (have) …", "result")],
        [
          ex("correct", "Ongoing unreal situation right now.", t("If it "), t("weren't raining", "condition"), t(" right now, we would eat outside.")),
          ex("correct", "Implied condition using Without.", t("Without your help,", "condition"), t(" I "), t("would have missed", "result"), t(" the deadline.")),
        ],
      ),
    ],
    examples: [
      "Zero: If you heat ice, it melts.",
      "First: If it rains, I will stay home.",
      "Second: If I were rich, I would travel the world.",
      "Third: If she had studied, she would have passed the exam.",
    ],
  },

  reportedSpeech: {
    summary: "Reported speech reports someone's statement, question, or request indirectly without quoting their exact words.",
    rules: [
      rule(
        "Statements & tense backshift",
        "After a past reporting verb (said / told), shift tenses one step back: am/is → was, Present Simple → Past Simple, Past Simple / Present Perfect → Past Perfect (had + V3), will → would, can → could.",
        [t("Subject + "), t("said / told", "verb"), t(" (that) + "), t("shifted clause", "clause")],
        [ex("correct", "am tired shifts to was tired.", t("Maya "), t("said", "verb"), t(" "), t("she was tired", "clause"), t("."))],
      ),
      rule(
        "Say vs Tell",
        "Use said (that) without a listener, or said to someone. Use told + direct listener without to (told me that).",
        [t("said (that)", "verb"), t(" · "), t("told + person (that)", "verb")],
        [
          ex("correct", "Told takes an object directly.", t("He "), t("told me", "verb"), t(" that he was ready.")),
          ex("incorrect", "Do not put a direct person after said without to.", t("He "), t("said me", "error"), t(" that he was ready.")),
        ],
      ),
      rule(
        "Reported questions (statement word order)",
        "Use statement word order (Subject + Verb) without do/does/did and end with a period. For Yes/No questions, use if or whether.",
        [t("asked + "), t("if / whether / WH", "connector"), t(" + "), t("Subject + Verb", "clause")],
        [
          ex("correct", "Statement word order after where.", t("She asked "), t("where", "connector"), t(" "), t("I lived", "clause"), t(".")),
          ex("incorrect", "Do not use question inversion.", t("She asked "), t("where did I live", "error"), t(".")),
        ],
      ),
      rule(
        "Reported requests & commands",
        "Use asked / told + person + to V1 for requests/commands, and not to V1 for negative instructions.",
        [t("asked / told + "), t("person", "object"), t(" + "), t("(not) to + V1", "infinitive")],
        [
          ex("correct", "Positive request.", t("He asked "), t("me", "object"), t(" "), t("to wait", "infinitive"), t(".")),
          ex("correct", "Negative command places not before to.", t("She told "), t("us", "object"), t(" "), t("not to leave", "infinitive"), t(".")),
        ],
      ),
    ],
    examples: [
      "Maya said she was tired.",
      "She asked whether I had a reservation.",
      "The doctor told him not to smoke.",
      "He asked me to wait outside.",
    ],
  },

  wishes: {
    summary: "Wishes & Unreal Past express wishes, regrets, and hypothetical preferences. A past verb form does not always refer to past time — “I wish I knew” talks about right now.",
    rules: [
      rule(
        "wish / if only + Past Simple (present unreal)",
        "Use wish or if only + Past Simple to imagine a different present situation. With be, were is standard for all subjects (was is also heard in informal speech).",
        [t("wish / if only + "), t("Past Simple", "verb"), t(" (present unreal)")],
        [
          ex("correct", "I don't know the answer right now.", t("I wish I "), t("knew", "verb"), t(" the answer.")),
          ex("correct", "Subjunctive were for unreal present.", t("I wish I "), t("were", "verb"), t(" at home.")),
        ],
      ),
      rule(
        "wish / if only + Past Perfect (past regret)",
        "Use wish or if only + had (not) + V3 to express regret about something that already happened in the past.",
        [t("wish / if only + "), t("had (not) + V3", "verb"), t(" (past regret)")],
        [
          ex("correct", "Regret about past studying.", t("I wish I "), t("had studied", "verb"), t(" harder.")),
          ex("correct", "Negative past regret.", t("I wish we "), t("had not left", "verb"), t(" late.")),
        ],
      ),
      rule(
        "It's (high) time + subject + Past Simple",
        "Use It is (high) time + subject + Past Simple (V2) to say something is overdue and should happen now.",
        [t("It's (high) time + "), t("subject", "subject"), t(" + "), t("Past Simple", "verb")],
        [ex("correct", "Past form went expresses present urgency.", t("It is high time "), t("we", "subject"), t(" "), t("went", "verb"), t(" home."))],
      ),
      rule(
        "would rather + different subject + Past Simple",
        "With the same subject, use would rather + V1 (I'd rather stay). With a different subject, use Past Simple for present/future preferences (I'd rather you waited).",
        [t("would rather + "), t("other subject", "subject"), t(" + "), t("Past Simple", "verb")],
        [
          ex("compare", "Same subject takes V1.", t("I'd rather "), t("stay", "verb"), t(" home.")),
          ex("compare", "Different subject takes Past Simple.", t("I would rather "), t("you", "subject"), t(" "), t("waited", "verb"), t(" outside.")),
        ],
      ),
    ],
    examples: [
      "I wish I knew the answer.",
      "I wish I had studied harder.",
      "It is high time we went home.",
      "I would rather you waited outside.",
    ],
  },

  gerunds: {
    summary: "Gerunds (V-ing) name activities and act like nouns (subjects, objects, after prepositions). To-infinitives (to + V1) express wishes, goals, purpose, and complements. Choose the form from the word pattern and meaning.",
    rules: [
      { visual: GERUND_GUIDE_VISUALS_EN.subject, label: "Gerund as subject", detail: "Use a V-ing phrase as a singular subject naming an activity: Swimming is healthy." },
      { visual: GERUND_GUIDE_VISUALS_EN.continuous, label: "Gerund vs Continuous", detail: "Not every -ing form is a gerund: Swimming is healthy (gerund subject) vs She is swimming (Present Continuous)." },
      { visual: GERUND_GUIDE_VISUALS_EN.preposition, label: "Preposition + gerund (V-ing)", detail: "When a verb directly follows a preposition (for, in, without, by), use V-ing: interested in learning." },
      { visual: GERUND_GUIDE_VISUALS_EN.twoTo, label: "Two functions of to", detail: "After want, to marks an infinitive (want to learn). In look forward to and be used to, to is a preposition followed by V-ing (look forward to meeting)." },
      { visual: GERUND_GUIDE_VISUALS_EN.verbGerund, label: "Verb + gerund (V-ing)", detail: "Verbs such as enjoy, finish, avoid, mind, keep, and suggest are followed by V-ing." },
      { visual: GERUND_GUIDE_VISUALS_EN.verbInfinitive, label: "Verb + to-infinitive (to + V1)", detail: "Verbs such as want, decide, plan, hope, promise, agree, and need take to + V1." },
      { visual: GERUND_GUIDE_VISUALS_EN.person, label: "Verb + person + to V1", detail: "Use object pronouns (me/him/her/us/them) between the main verb and to + V1: She asked me to wait." },
      { visual: GERUND_GUIDE_VISUALS_EN.purpose, label: "To-infinitive of purpose", detail: "Use to + V1 (not for + V1) to express why an action is done: I called her to confirm the meeting." },
      { visual: GERUND_GUIDE_VISUALS_EN.both, label: "Verbs accepting both forms", detail: "Like, love, hate, prefer, start, and begin accept either V-ing or to + V1 in general statements." },
      { visual: GERUND_GUIDE_VISUALS_EN.stop, label: "Stop: quit vs pause for another purpose", detail: "Stop + V-ing quits the activity; stop + to V1 pauses something else in order to do the new action." },
      { visual: GERUND_GUIDE_VISUALS_EN.remember, label: "Remember: memory vs task", detail: "Remember + V-ing recalls a past event; remember + to V1 reminds you to do a task." },
      { visual: GERUND_GUIDE_VISUALS_EN.try, label: "Try: test a method vs make an effort", detail: "Try + V-ing tests a solution; try + to V1 emphasizes making an effort." },
      { label: "Verbs of perception: see / hear / watch + O + V1 vs V-ing", detail: "After see, hear, watch, or feel + object, use V1 for a complete action from start to finish (We watched the sun set) and V-ing for an action in progress (I saw her crossing the street)." },
      { label: "Go + V-ing & special expressions + V-ing", detail: "Recreational activities use go + V-ing (go shopping, go hiking, go swimming). Expressions like have fun/trouble/a hard time and spend/waste time also take V-ing (spent two hours preparing)." },
    ],
    examples: [
      "Swimming every morning keeps my body fit.",
      "I look forward to meeting you.",
      "She asked me to wait outside.",
      "I called her to confirm the meeting.",
    ],
  },
};

export function getBasicsTopicGuide(topic: BasicsTopic, locale: Locale = "id"): BasicsTopicGuide {
  return locale === "en" ? BASICS_TOPIC_GUIDES_EN[topic] : BASICS_TOPIC_GUIDES[topic];
}
