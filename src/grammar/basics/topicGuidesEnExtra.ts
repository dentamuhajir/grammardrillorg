import type { BasicsTopicGuide } from "./engine";
import { QUESTION_GUIDE_ADDITIONS } from "./questionPatterns";
import { example, groupedExample, token, type GuideExample, type GuideToken } from "./guideVisuals";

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

export type ExtraGuideTopic =
  | "articles"
  | "questions"
  | "plurals"
  | "pronouns"
  | "agreement"
  | "passiveVoice"
  | "ellipsis"
  | "collocations"
  | "phrasalVerbs"
  | "determiners"
  | "nounClauses"
  | "participles"
  | "inversion";

export const BASICS_TOPIC_GUIDES_EN_EXTRA: Record<ExtraGuideTopic, BasicsTopicGuide> = {
  articles: {
    summary: "Articles (a, an, the, or zero article) show whether a noun is general/unidentified or specific and already known to the speaker and listener.",
    rules: [
      rule(
        "a + consonant sound",
        "Use a before singular countable nouns when the next word starts with a consonant sound: a doctor, a university (/juː/). Choose by sound, not spelling.",
        [t("a", "determiner"), t(" + consonant sound (a doctor, a university)")],
        [
          ex("correct", "University starts with a /y/ consonant sound.", t("She is "), t("a", "determiner"), t(" university student.")),
          ex("incorrect", "Choose by sound, not the letter u.", t("She is "), t("an", "error"), t(" university student.")),
        ],
      ),
      rule(
        "an + vowel sound",
        "Use an before singular countable nouns starting with a vowel sound: an engineer, an honest person (silent h).",
        [t("an", "determiner"), t(" + vowel sound (an engineer, an honest person)")],
        [ex("correct", "The h in honest is silent, so it starts with a vowel sound.", t("Maya is "), t("an", "determiner"), t(" honest person."))],
      ),
      rule(
        "the (specific, unique, instruments & groups)",
        "Use the for nouns already mentioned, uniquely identified (the sun, the book I bought), musical instruments (play the piano), oceans/rivers/mountain ranges (the Alps), and the + adjective for groups (the elderly).",
        [t("the", "determiner"), t(" + specific / unique noun")],
        [
          ex("correct", "Second mention makes the book specific.", t("I bought a book. "), t("The", "determiner"), t(" book is very interesting.")),
          ex("correct", "Musical instruments take the.", t("Maya plays "), t("the", "determiner"), t(" piano.")),
        ],
      ),
      rule(
        "Zero article (—)",
        "Use no article for languages (English), sports (badminton), single mountains/lakes (Mount Rinjani, Lake Toba), plural or uncountable nouns in general (Cats need water), and institutions used for their main purpose (at school, in hospital, go to bed).",
        [t("∅", "determiner"), t(" + general plural / uncountable / languages / sports")],
        [ex("correct", "No article before languages or sports.", t("We speak "), t("English", "noun"), t(" and play "), t("badminton", "noun"), t("."))],
      ),
    ],
    examples: [
      "Rina is an engineer at a technology company.",
      "I bought a book yesterday. The book is very interesting.",
      "Maya plays the piano, while her brother plays badminton.",
      "We speak English at the office.",
    ],
  },

  questions: {
    summary: "Choose a question pattern for its purpose: ask for information, check an expectation, seek an opinion or confirm news. Start with direct questions, then practise negative questions, indirect questions, tags and conversational confirmation.",
    rules: [
      rule(
        "Yes/No & WH- questions",
        "Place the auxiliary before the subject: Does she work? / Where does she work? After do, does, or did, return the main verb to base form (V1).",
        [t("(WH) + ", "wh"), t("do / does / did", "verb"), t(" + "), t("Subject", "subject"), t(" + "), t("V1?", "verb")],
        [
          ex("correct", "After did, use base verb go.", t("Where", "wh"), t(" "), t("did", "verb"), t(" "), t("she", "subject"), t(" "), t("go", "verb"), t("?")),
          ex("incorrect", "Do not use V2 after did.", t("Where did she "), t("went", "error"), t("?")),
        ],
      ),
      rule(
        "Be & modal questions",
        "Invert be or a modal directly before the subject without adding do/does/did: Are they ready? / What can you do?",
        [t("(WH) + ", "wh"), t("be / modal", "verb"), t(" + "), t("Subject", "subject")],
        [ex("correct", "Be moves directly before the subject.", t("Are", "verb"), t(" "), t("they", "subject"), t(" ready?"))],
      ),
      rule(
        "Who as subject vs object",
        "When who asks for the subject (doer), no do/does/did is used: Who called you? When who asks for the object, use an auxiliary: Who did you call?",
        [t("Subject: ", "wh"), t("Who + Verb?", "verb"), t(" · Object: "), t("Who + did + Subject + V1?", "verb")],
        [
          ex("compare", "Asks who did the calling.", t("Who", "wh"), t(" "), t("called", "verb"), t(" you?")),
          ex("compare", "Asks who received the call.", t("Who", "wh"), t(" "), t("did you call", "verb"), t("?")),
        ],
      ),
      rule(
        "Question tags & special exceptions",
        "In the usual opposite-polarity pattern, positive statements take negative tags (She's ready, isn't she?), and negative statements take positive tags (They don't drive, do they?). Watch special tags: I am → aren't I?, Let's → shall we?, Everyone → they, and never/rarely/hardly take positive tags. Other conversational tag patterns can carry different meanings.",
        [t("Positive, "), t("negative tag?", "verb"), t(" · Negative, "), t("positive tag?", "verb")],
        [
          ex("correct", "Special tag for I am.", t("I'm on the list, "), t("aren't I", "verb"), t("?")),
          ex("correct", "Never makes the clause negative → positive tag.", t("He never complains, "), t("does he", "verb"), t("?")),
        ],
      ),
      rule(
        "Indirect polite questions",
        "After expressions like Could you tell me or Do you know, the embedded clause uses statement word order (Subject + Verb), without question inversion. Embed yes/no questions with if or whether: Do you know if she is coming? Negative clauses can still need do-support: Do you know why she doesn't work here?",
        [t("Could you tell me + "), t("WH / if", "wh"), t(" + "), t("Subject + Verb?", "clause")],
        [
          ex("correct", "Statement order inside the clause.", t("Could you tell me "), t("where she works", "clause"), t("?")),
          ex("incorrect", "Avoid question inversion after Could you tell me.", t("Could you tell me "), t("where does she work", "error"), t("?")),
        ],
      ),
      ...QUESTION_GUIDE_ADDITIONS.en,
    ],
    examples: [
      "Where did she go?",
      "Who called you?",
      "I'm on the list, aren't I?",
      "Let's take a break, shall we?",
      "Could you tell me where she works?",
      "Isn't she coming?",
      "Do you know if she is coming?",
      "Do you think she will join us?",
      "You're moving to Bali?",
      "Are you going to apply for the job?",
    ],
  },

  plurals: {
    summary: "Singular & Plural rules govern regular and irregular noun forms, uncountable nouns, always-plural nouns, and hyphenated compound modifiers.",
    rules: [
      rule(
        "Regular plurals (+s / +es) & -y endings",
        "Most nouns add -s (books). Nouns ending in -s, -x, -ch, -sh add -es (boxes, buses). Consonant + y changes to -ies (baby → babies); vowel + y simply adds -s (toy → toys).",
        [t("book → "), t("books", "noun"), t(" · box → "), t("boxes", "noun"), t(" · baby → "), t("babies", "noun")],
        [ex("correct", "Box ends in -x and adds -es.", t("There are three "), t("boxes", "noun"), t(" on the floor."))],
      ),
      rule(
        "Irregular plurals",
        "Some common nouns change form or stay identical: child → children, person → people, mouse → mice, foot → feet, tooth → teeth, sheep → sheep.",
        [t("child → "), t("children", "noun"), t(" · person → "), t("people", "noun"), t(" · sheep → "), t("sheep", "noun")],
        [ex("correct", "Irregular plural of child.", t("The "), t("children", "noun"), t(" are playing outside."))],
      ),
      rule(
        "Uncountable, always-plural, -ics & compound modifiers",
        "Furniture, luggage, information, and advice are uncountable singular (no -s). Police and paired items (scissors, trousers, glasses) take plural verbs. Academic subjects ending in -ics (Mathematics, Physics) take singular verbs. Hyphenated number modifiers before a noun stay singular (a fifteen-minute break).",
        [t("furniture is", "noun"), t(" · "), t("the police are", "noun"), t(" · "), t("a fifteen-minute break", "adjective")],
        [
          ex("correct", "Furniture is uncountable singular.", t("All the "), t("furniture", "noun"), t(" in this room "), t("is", "verb"), t(" new.")),
          ex("correct", "Hyphenated modifier before a noun stays singular.", t("We had a "), t("fifteen-minute", "adjective"), t(" break.")),
        ],
      ),
      rule(
        "Subject–verb agreement with nouns",
        "Match the verb to the head noun of the subject: Everyone is ready; the basket of apples is heavy; the students are ready.",
        [t("Singular head + "), t("is / V1-s", "verb"), t(" · Plural head + "), t("are / V1", "verb")],
        [ex("correct", "Head noun basket is singular.", t("The "), t("basket", "subject"), t(" of apples "), t("is", "verb"), t(" on the desk."))],
      ),
    ],
    examples: [
      "There is one book on the desk, and there are three boxes on the floor.",
      "All the furniture in this room is new.",
      "The police are investigating the case.",
      "We had a fifteen-minute break.",
    ],
  },

  pronouns: {
    summary: "Pronouns & Possessives replace nouns depending on grammatical role: subject, object, possessive adjective, independent possessive pronoun, reflexive, reciprocal, or indefinite.",
    rules: [
      rule(
        "Subject vs Object pronouns",
        "Use subject pronouns (I, you, he, she, it, we, they) as subjects, and object pronouns (me, you, him, her, it, us, them) after verbs or prepositions.",
        [t("Subject: ", "subject"), t("I / she / they", "subject"), t(" · Object: "), t("me / her / them", "object")],
        [
          ex("correct", "Object pronouns follow verbs and prepositions.", t("She", "subject"), t(" called "), t("me", "object"), t(". This gift is for "), t("them", "object"), t(".")),
        ],
      ),
      rule(
        "Possessive adjectives vs Possessive pronouns",
        "Possessive adjectives stand before a noun (my, your, his, her, its, our, their). Possessive pronouns stand alone without a noun (mine, yours, his, hers, ours, theirs). Note: its (possessive) has no apostrophe; it's = it is / it has.",
        [t("my / her / its", "determiner"), t(" + noun · "), t("mine / hers / theirs", "object"), t(" (standalone)")],
        [
          ex("correct", "Hers and mine stand without nouns.", t("This umbrella is "), t("hers", "object"), t(", and that one is "), t("mine", "object"), t(".")),
          ex("incorrect", "It's means it is, not possessive.", t("The cat hurt "), t("it's", "error"), t(" paw.")),
        ],
      ),
      rule(
        "Possessive nouns & double possessive (of mine)",
        "Add 's to singular owners (Rina's book) and irregular plurals (children's toys), and an apostrophe after plural -s (students' room). After a friend/colleague of, use a possessive pronoun (a colleague of mine, not of me).",
        [t("Rina's book", "noun"), t(" · "), t("students' room", "noun"), t(" · "), t("a friend of mine", "chunk")],
        [ex("correct", "Double possessive uses mine.", t("He is a colleague of "), t("mine", "object"), t("."))],
      ),
      rule(
        "Reflexive (-self) vs Reciprocal (each other) & Indefinites",
        "Use -self/-selves when subject and object are the same person (taught himself). Use each other / one another for mutual two-way actions (known each other). Place adjectives after indefinite pronouns (anything new, something important).",
        [t("same person → "), t("-self/-selves", "object"), t(" · mutual → "), t("each other", "object")],
        [
          ex("compare", "Mutual action between Maya and Rina.", t("Maya and Rina have known "), t("each other", "object"), t(" for years.")),
          ex("correct", "Adjective follows anything.", t("Did you learn "), t("anything new", "object"), t("?")),
        ],
      ),
    ],
    examples: [
      "She called me yesterday to borrow my notebook.",
      "This umbrella is hers, and that one is mine.",
      "Maya and Rina have known each other for years.",
      "Did you learn anything new at the workshop?",
    ],
  },

  agreement: {
    summary: "Subject–verb agreement means matching the verb or auxiliary to the true head of the subject — not merely the noun closest to the verb.",
    rules: [
      rule(
        "Head noun vs intervening phrases",
        "Ignore prepositional phrases (of apples, with her team) and parenthetical phrases (as well as, along with, together with) when finding the head noun.",
        [t("Head noun", "subject"), t(" (+ prepositional phrase) + "), t("matching verb", "verb")],
        [ex("correct", "Basket is singular, even though apples is plural.", t("The "), t("basket", "subject"), t(" of apples "), t("is", "verb"), t(" on the table."))],
      ),
      rule(
        "Each, every, neither of & indefinites",
        "Each, every, everyone, someone, nobody, and Each of + plural noun take singular verbs. Neither of / None of + plural noun takes a singular verb in formal English (plural is also common in everyday speech).",
        [t("Each / Every / Everyone", "subject"), t(" + "), t("singular verb", "verb")],
        [ex("correct", "Each of the students takes singular has.", t("Each", "subject"), t(" of the students "), t("has", "verb"), t(" a notebook."))],
      ),
      rule(
        "A number of vs The number of",
        "A number of + plural noun means “many” and takes a plural verb. The number of + plural noun refers to the count itself and takes a singular verb.",
        [t("A number of", "determiner"), t(" + plural verb · "), t("The number of", "determiner"), t(" + singular verb")],
        [
          ex("compare", "Means many students.", t("A number of students "), t("are", "verb"), t(" absent.")),
          ex("compare", "Refers to the figure itself.", t("The number of students "), t("is", "verb"), t(" increasing.")),
        ],
      ),
      rule(
        "Either … or / Neither … nor & clause/gerund subjects",
        "With either … or / neither … nor, the verb agrees with the subject closer to the verb. A single gerund phrase or noun clause acting as subject takes a singular verb.",
        [t("either A or B → agrees with "), t("B", "subject"), t(" · "), t("What-clause / V-ing", "subject"), t(" + singular verb")],
        [
          ex("correct", "Verb agrees with the closer subject the manager.", t("Neither the interns nor "), t("the manager", "subject"), t(" "), t("was", "verb"), t(" informed.")),
          ex("correct", "A noun clause subject is singular.", t("What she said", "subject"), t(" "), t("was", "verb"), t(" important.")),
        ],
      ),
      rule(
        "Collective nouns (US vs UK)",
        "Group nouns (committee, team, government) usually take singular verbs in American English (seen as one unit), while British English also allows plural verbs when emphasizing individual members.",
        [t("Unit → singular", "subject"), t(" · Members (UK) → plural acceptable")],
        [
          ex("compare", "Treated as a single body.", t("The committee", "subject"), t(" "), t("has", "verb"), t(" approved the plan.")),
          ex("compare", "British English emphasizing individual members.", t("The team", "subject"), t(" "), t("have", "verb"), t(" arrived.")),
        ],
      ),
    ],
    examples: [
      "The basket of apples is on the table.",
      "Each of the students has a notebook.",
      "A number of students are absent, but the number of students is increasing.",
      "What she said was important.",
    ],
  },

  passiveVoice: {
    summary: "Passive voice puts the focus on the receiver of the action. The verb be carries the tense and subject agreement, while the main verb stays in past participle form (V3).",
    rules: [
      rule(
        "Core · focus and role shift",
        "The object of the active sentence becomes the passive subject: Maya wrote the report → The report was written by Maya. Passive requires a transitive verb (arrive cannot become was arrived).",
        [t("Receiver", "subject"), t(" + "), t("be + V3", "verb"), t(" (+ by agent)")],
        [groupedExample("compare", "Focus shifts from doer to receiver.", { label: "Active", tokens: [t("Maya", "subject"), t(" wrote "), t("the report", "object"), t(".")] }, { label: "Passive", tokens: [t("The report", "subject"), t(" "), t("was written", "verb"), t(" by Maya.")] })],
      ),
      rule(
        "Core · tense and agreement on be",
        "Present Simple uses is/are + V3; Past Simple uses was/were + V3. Be agrees with the passive subject, while V3 never changes for plural subjects.",
        [t("is / are / was / were", "verb"), t(" + "), t("V3", "verb")],
        [
          ex("correct", "Plural rooms takes are.", t("These rooms", "subject"), t(" "), t("are cleaned", "verb"), t(" daily.")),
          ex("correct", "Singular bridge in the past takes was.", t("The bridge", "subject"), t(" "), t("was built", "verb"), t(" in 1998.")),
        ],
      ),
      rule(
        "Core · negatives, questions, and agent (by vs with)",
        "Place not after the first auxiliary (was not sent) and invert the first auxiliary for questions (Were the documents signed?). Use by for the doer and with for the tool.",
        [t("by + agent", "preposition"), t(" · "), t("with + tool", "preposition")],
        [
          ex("correct", "Not goes right after was.", t("The letter "), t("was not sent", "verb"), t(" yesterday.")),
          ex("correct", "Maya is the doer; scissors is the tool.", t("The paper was cut "), t("by Maya", "object"), t(" "), t("with scissors", "preposition"), t(".")),
        ],
      ),
      rule(
        "Extended · continuous, perfect & modal passive",
        "Continuous passive: is/was being + V3. Perfect passive: has/have/had been + V3. Modal passive: modal + be + V3. Future passive: will be + V3.",
        [t("is being / has been / must be", "verb"), t(" + "), t("V3", "verb")],
        [
          ex("correct", "Ongoing passive action.", t("The road "), t("is being repaired", "verb"), t(" now.")),
          ex("correct", "Completed passive action.", t("The report "), t("has been checked", "verb"), t(".")),
          ex("correct", "Modal passive uses modal + be + V3.", t("The form "), t("must be signed", "verb"), t(".")),
        ],
      ),
      rule(
        "Extended · get-passive vs causative",
        "Get + V3 (got injured, got invited) is common in everyday English for events happening to the subject. Contrast this with causative have/get + thing + V3 (I had my bike repaired).",
        [t("get + V3", "verb"), t(" · "), t("have/get + thing + V3", "chunk")],
        [
          ex("compare", "Event happening to the subject.", t("He "), t("got injured", "verb"), t(" during the match.")),
          ex("compare", "Arranging a service.", t("I "), t("had my bike repaired", "chunk"), t(".")),
        ],
      ),
      rule(
        "Extended · stative passive & fixed prepositions",
        "Be + V3 can also describe an existing state rather than an action (The door is locked). Many stative passives take fixed prepositions instead of by: married to, interested in, composed of, bored with, made of/from.",
        [t("Subject", "subject"), t(" + "), t("be + V3 (state)", "verb"), t(" + "), t("fixed preposition", "preposition")],
        [
          ex("compare", "Describes the current state of the door.", t("The door "), t("is locked", "verb"), t(" right now.")),
          ex("correct", "Married pairs with to, not with.", t("Maya "), t("is married", "verb"), t(" "), t("to", "preposition"), t(" an architect.")),
          ex("correct", "Composed pairs with of.", t("The team "), t("is composed", "verb"), t(" "), t("of", "preposition"), t(" five engineers.")),
        ],
      ),
      rule(
        "Extended · indirect objects as passive subjects",
        "With two-object verbs (give, send, offer, tell, show), the recipient commonly becomes the passive subject: They gave Maya a scholarship → Maya was given a scholarship.",
        [t("Recipient", "subject"), t(" + "), t("be + V3", "verb"), t(" + "), t("thing", "object")],
        [groupedExample("compare", "The recipient becomes the passive subject.", { label: "Active", tokens: [t("They", "subject"), t(" gave "), t("Maya", "object"), t(" a scholarship.")] }, { label: "Passive", tokens: [t("Maya", "subject"), t(" "), t("was given", "verb"), t(" a scholarship.")] })],
      ),
      rule(
        "Advanced · reporting passive with it",
        "Use “It is said/believed/reported that …” to share general claims or news without naming a specific source.",
        [t("It", "subject"), t(" + "), t("is said / believed", "verb"), t(" + "), t("that-clause", "clause")],
        [groupedExample("correct", "Impersonal reporting passive.", { label: "Report", tokens: [t("It is said", "verb")] }, { label: "Claim", tokens: [t("that the building is safe", "clause"), t(".")] })],
      ),
      rule(
        "Advanced · reporting passive with a personal subject",
        "Use Subject + be + V3 + to V1 for present states, to have + V3 for earlier events, and to have been + V3 for earlier passive actions.",
        [t("Subject", "subject"), t(" + is believed + "), t("to V1 / to have V3", "infinitive")],
        [
          ex("compare", "Present state.", t("Maya is believed "), t("to live", "infinitive"), t(" abroad.")),
          ex("compare", "Earlier past event.", t("He is believed "), t("to have left", "infinitive"), t(" yesterday.")),
        ],
      ),
    ],
    examples: [
      "The report was written by Maya.",
      "The road is being repaired now.",
      "The door is locked right now, and Maya is married to an architect.",
      "Maya was given a scholarship last year.",
      "It is believed that he left yesterday. / He is believed to have left yesterday.",
    ],
  },

  ellipsis: {
    summary: "Ellipsis omits words already clear from context, while substitution replaces repeated words with pro-forms like one, ones, do, so, or neither.",
    rules: [
      rule(
        "So + auxiliary + subject (positive agreement)",
        "To agree with a positive statement, use So + auxiliary/be/modal + subject, matching the tense and the new subject.",
        [t("So", "chunk"), t(" + "), t("auxiliary", "verb"), t(" + "), t("subject", "subject")],
        [groupedExample("correct", "Ben enjoys reading too.", { label: "Ana", tokens: [t("I enjoy reading.")] }, { label: "Ben", tokens: [t("So", "chunk"), t(" "), t("do", "verb"), t(" "), t("I", "subject"), t(".")] })],
      ),
      rule(
        "Neither / nor & not … either (negative agreement)",
        "After a negative statement, use Neither/Nor + positive auxiliary + subject (never add not after neither), or subject + negative auxiliary + either.",
        [t("Neither + aux + subject", "chunk"), t(" · "), t("subject + neg aux + either", "chunk")],
        [
          groupedExample("correct", "Neither already carries negation.", { label: "Ana", tokens: [t("I can't swim.")] }, { label: "Ben", tokens: [t("Neither "), t("can", "verb"), t(" I.")] }),
          ex("incorrect", "Do not double-negate with neither.", t("Neither "), t("can't", "error"), t(" I.")),
        ],
      ),
      rule(
        "Clause substitution: so / not",
        "Use so or not after verbs like think, hope, believe, suppose to stand for a whole previous clause: I think so. / I hope not.",
        [t("think / hope + "), t("so / not", "chunk")],
        [groupedExample("correct", "So replaces “the shop is open”.", { label: "Question", tokens: [t("Is the shop open?")] }, { label: "Reply", tokens: [t("I think "), t("so", "chunk"), t(".")] })],
      ),
      rule(
        "One / ones & ellipsis after auxiliaries or to",
        "Use one to replace a singular countable noun and ones after a modifier for plural nouns (the red ones). After auxiliaries, modals, or want to, omit the repeated verb phrase.",
        [t("one / ones", "noun"), t(" · "), t("aux / modal / to", "verb"), t(" + [understood verb]")],
        [
          ex("correct", "Ones replaces shirts after red.", t("I prefer the blue shirts to the red "), t("ones", "noun"), t(".")),
          ex("correct", "Keep to when omitting the repeated verb.", t("I wanted "), t("to", "infinitive"), t(", but I had no time.")),
        ],
      ),
    ],
    examples: [
      "I enjoy reading. — So do I.",
      "I cannot swim. — Neither can I.",
      "I wanted to, but I had no time.",
      "I prefer the blue shirts to the red ones.",
    ],
  },

  collocations: {
    summary: "Collocations are natural word pairings native speakers use together (make a decision, do homework, meet a deadline). Learn the whole phrase rather than translating word by word.",
    rules: [
      rule(
        "make + results, decisions & progress",
        "Common pairings with make: make a decision, make progress, make a mistake, make an effort, make a reservation.",
        [t("make", "verb"), t(" + "), t("a decision / progress / a mistake / an effort", "object")],
        [ex("correct", "Progress pairs naturally with make.", t("You will "), t("make great progress", "chunk"), t(" if you practice daily."))],
      ),
      rule(
        "do + tasks, work & favors",
        "Common pairings with do: do homework, do an assignment, do your best, do someone a favor, do business.",
        [t("do", "verb"), t(" + "), t("homework / your best / a favor", "object")],
        [ex("correct", "Tasks and favors pair with do.", t("Could you "), t("do me a favor", "chunk"), t("?"))],
      ),
      rule(
        "take + actions, breaks & responsibility",
        "Common pairings with take: take responsibility, take a break, take notes, take a risk, take a look.",
        [t("take", "verb"), t(" + "), t("a break / notes / responsibility", "object")],
        [ex("correct", "Notes pairs with take.", t("Please pay attention and "), t("take notes", "chunk"), t("."))],
      ),
      rule(
        "High-frequency chunks & common verbs (get, have, go)",
        "Learn everyday expressions as units: meet a deadline, pay attention, keep a promise, save time, get home (arrive), get tired (become), It depends on…, Would you mind + V-ing?",
        [t("meet a deadline", "chunk"), t(" · "), t("pay attention", "chunk"), t(" · "), t("get home", "chunk")],
        [ex("correct", "Deadlines pair with meet.", t("Our team worked hard to "), t("meet the deadline", "chunk"), t("."))],
      ),
      rule(
        "Troublesome verbs: raise/rise, set/sit, lay/lie",
        "Raise, set, and lay are transitive (they take a direct object): raise your hand, set the book down, lay the keys on the table (past: laid). Rise, sit, and lie are intransitive (no object): the sun rises, sit down, lie on the sofa (past: lay).",
        [t("Transitive (+ object): ", "verb"), t("raise / set / lay", "verb"), t(" · Intransitive: "), t("rise / sit / lie", "verb")],
        [
          ex("compare", "Raise takes an object (your hand).", t("Please "), t("raise", "verb"), t(" "), t("your hand", "object"), t(".")),
          ex("compare", "Rise takes no object.", t("The sun "), t("rises", "verb"), t(" in the east.")),
        ],
      ),
    ],
    examples: [
      "You will make great progress if you practice every day.",
      "Our team worked hard to meet the project deadline.",
      "Please pay attention and take notes during the presentation.",
    ],
  },

  phrasalVerbs: {
    summary: "Phrasal verbs combine a verb with one or two particles to form a new meaning. Pay attention to whether the phrasal verb is separable (object pronoun goes in the middle) or inseparable. Here the particle changes the meaning (give up = stop trying); verbs that simply take a fixed preposition, like depend on, belong to the Dependent Prepositions topic.",
    rules: [
      rule(
        "Separable phrasal verbs (figure out, turn down, put off, look up)",
        "With separable phrasal verbs, a noun object can go in the middle or at the end, but a pronoun object (it, them) MUST go in the middle: figure it out (never figure out it).",
        [t("verb + "), t("pronoun (it/them)", "object"), t(" + "), t("particle", "preposition")],
        [
          ex("correct", "Pronoun it must sit between figure and out.", t("I "), t("figured it out", "chunk"), t(" on the bus.")),
          ex("incorrect", "Never put a pronoun after a separable particle.", t("I "), t("figured out it", "error"), t(" on the bus.")),
        ],
      ),
      rule(
        "Inseparable & three-word phrasal verbs",
        "Inseparable verbs (look after) and three-word phrasal verbs (run out of, look forward to, put up with, come up with, get along with, cut down on) keep all particles together before the object.",
        [t("verb + particle(s)", "chunk"), t(" + "), t("object", "object")],
        [
          ex("correct", "Keep run out of together before the noun.", t("We "), t("ran out of", "chunk"), t(" "), t("milk", "object"), t(" this morning.")),
          ex("correct", "Look forward to is followed by V-ing or a noun.", t("We "), t("look forward to", "chunk"), t(" "), t("hearing", "gerund"), t(" from you.")),
        ],
      ),
      rule(
        "Everyday conversational expressions",
        "Go ahead (please proceed), be into (really like), be up to (doing / someone's choice), be about to + V1 (just going to happen).",
        [t("go ahead", "chunk"), t(" · "), t("be into", "chunk"), t(" · "), t("be about to + V1", "chunk")],
        [ex("correct", "About to + V1 means very soon.", t("The train is "), t("about to leave", "chunk"), t("."))],
      ),
    ],
    examples: [
      "I figured it out on the bus.",
      "We ran out of milk this morning.",
      "They put off the concert because of the storm.",
      "We look forward to hearing from you.",
    ],
  },

  determiners: {
    summary: "Determiners clarify which specific noun or how much/many you mean: demonstratives (this/these/that/those), distributives (each/every, both/either/neither), and contrasts like another vs other or all vs whole.",
    rules: [
      rule(
        "Demonstratives (this/these · that/those)",
        "Use this (singular) / these (plural) for things near in space or time, and that (singular) / those (plural) for things farther away.",
        [t("Near: ", "determiner"), t("this / these", "determiner"), t(" · Far: "), t("that / those", "determiner")],
        [ex("correct", "Plural books near the speaker takes these.", t("These", "determiner"), t(" books are mine."))],
      ),
      rule(
        "Each / every & Both / either / neither",
        "Each and every take a singular countable noun and singular verb. For two choices: both + plural noun, either/neither + singular noun.",
        [t("each / every / either / neither", "determiner"), t(" + singular · "), t("both", "determiner"), t(" + plural")],
        [ex("correct", "Every + singular noun + singular verb.", t("Every", "determiner"), t(" student "), t("has", "verb"), t(" a name."))],
      ),
      rule(
        "Another, other, others, the other(s)",
        "Another + singular unspecific noun (another cup) or block of time (another ten minutes). Other + plural noun (other people). Others stands alone. Add the (the other / the others) for the specific remainder.",
        [t("another + singular", "determiner"), t(" · "), t("other + plural", "determiner"), t(" · "), t("the other(s)", "determiner")],
        [ex("correct", "The other refers to the remaining one of two.", t("One is a teacher, and "), t("the other", "determiner"), t(" is an engineer."))],
      ),
      rule(
        "All vs whole · no vs none",
        "Use the whole + singular noun (the whole afternoon) vs all (the) + noun (all the lights). Use no directly before a noun (no milk), while none stands alone or takes of (none of these keys).",
        [t("the whole + singular", "determiner"), t(" · "), t("no + noun", "determiner"), t(" · "), t("none (of)", "determiner")],
        [ex("correct", "The whole precedes singular afternoon.", t("She spent "), t("the whole afternoon", "noun"), t(" reading."))],
      ),
    ],
    examples: [
      "These books are mine.",
      "Every student has a name.",
      "One is a teacher, and the other is an engineer.",
      "She spent the whole afternoon reading.",
    ],
  },

  nounClauses: {
    summary: "A noun clause is a full clause that works like a single noun — as subject, verb object, preposition object, or complement.",
    rules: [
      rule(
        "That-clauses (subject vs object)",
        "That introduces a statement or fact. As an object, that is optional (I know [that] she is busy). As a subject at the start of a sentence, that is required (That she passed is good news).",
        [t("That + Subject + Verb", "clause"), t(" (subject: that required)")],
        [ex("correct", "The entire that-clause is the singular subject.", t("That she passed", "clause"), t(" "), t("is", "verb"), t(" good news."))],
      ),
      rule(
        "Embedded / indirect questions",
        "Inside a noun clause (I know…, Do you know…), keep statement word order (Subject + Verb) without question inversion or do/does/did.",
        [t("WH-word + "), t("Subject + Verb", "clause")],
        [
          ex("correct", "Statement order inside the noun clause.", t("Do you know "), t("what time the train leaves", "clause"), t("?")),
          ex("incorrect", "No auxiliary inversion inside a noun clause.", t("Do you know "), t("what time does the train leave", "error"), t("?")),
        ],
      ),
      rule(
        "Whether vs if",
        "Both whether and if introduce indirect Yes/No clauses, but ONLY whether is used after a preposition (depends on whether…) or before a to-infinitive (whether to accept).",
        [t("preposition + "), t("whether", "connector"), t(" · "), t("whether + to V1", "connector")],
        [ex("correct", "Use whether (not if) after the preposition on.", t("Our decision depends on "), t("whether", "connector"), t(" the budget is approved."))],
      ),
      rule(
        "Question words + to-infinitive",
        "Question words (what, where, when, how, whether) can be followed directly by to + V1 to shorten a noun clause: I don't know what to do, Can you show me how to fix this?, They haven't decided where to go.",
        [t("what / where / how / whether", "wh"), t(" + "), t("to + V1", "infinitive")],
        [
          ex("correct", "Shortened noun clause with how + to V1.", t("Can you show me "), t("how", "wh"), t(" "), t("to fix", "infinitive"), t(" this printer?")),
        ],
      ),
      rule(
        "What / whoever & Mandative subjunctive",
        "What (= the thing that) fills a noun role inside its clause (What we need is a plan). After verbs of demand or recommendation (suggest, recommend, insist, demand + that), formal English uses the bare base verb (V1) regardless of subject (suggested that he go / not be late).",
        [t("suggest / insist + that + Subject + "), t("(not) V1", "verb")],
        [
          ex("correct", "Mandative subjunctive uses base verb be.", t("They suggested that she "), t("not be", "verb"), t(" late.")),
        ],
      ),
    ],
    examples: [
      "That she passed is good news.",
      "Do you know what time the train leaves?",
      "Our decision depends on whether the budget is approved.",
      "What we need right now is a clear plan.",
    ],
  },

  participles: {
    summary: "Participle clauses and reduced relative clauses condense relative or adverbial clauses using V-ing (active), V3 (passive), or Having + V3 (earlier completed action).",
    rules: [
      rule(
        "Reduced relative clauses: active (V-ing) vs passive (V3)",
        "Use V-ing when the noun performs the action (The woman standing there = who is standing there). Use V3 when the noun receives the action (The package sent yesterday = that was sent yesterday).",
        [t("Active: noun + "), t("V-ing", "gerund"), t(" · Passive: noun + "), t("V3", "verb")],
        [
          ex("compare", "The woman is doing the standing → V-ing.", t("The woman "), t("standing", "gerund"), t(" there is my aunt.")),
          ex("compare", "The package was sent → V3.", t("The package "), t("sent", "verb"), t(" yesterday arrived today.")),
        ],
      ),
      rule(
        "Adverbial participle clauses (reason, time, sequence)",
        "When both clauses share the same subject, shorten the opening clause with V-ing (simultaneous/reason), Having + V3 (completed earlier), or V3 (passive). Negatives start with Not.",
        [t("V-ing / Having + V3 / V3,", "clause"), t(" + "), t("Main clause", "result")],
        [
          ex("correct", "Simultaneous reason with the same subject.", t("Feeling tired,", "clause"), t(" Maya went straight to bed.")),
          ex("correct", "Having + V3 shows an earlier completed action.", t("Having finished all her work,", "clause"), t(" Rina relaxed.")),
        ],
      ),
      rule(
        "Check the main predicate",
        "Don't mistake a participle modifier for the main verb: in “The documents signed by the manager are here”, signed modifies documents while are is the main verb.",
        [t("Subject + "), t("participle phrase", "clause"), t(" + "), t("main verb", "verb")],
        [ex("correct", "Signed modifies documents; are is the main verb.", t("The documents "), t("signed by the manager", "clause"), t(" "), t("are", "verb"), t(" here."))],
      ),
    ],
    examples: [
      "The woman standing there is my aunt.",
      "The package sent yesterday arrived today.",
      "Feeling tired, Maya went straight to bed.",
      "Having finished all her assignments, Rina relaxed.",
    ],
  },

  inversion: {
    summary: "Negative inversion places an auxiliary before the subject after a fronted negative or restrictive adverbial for formal emphasis, while cleft sentences spotlight a specific part of the sentence.",
    rules: [
      rule(
        "Negative adverbials (Never, Seldom, Rarely, Little)",
        "When a negative or restrictive adverbial opens the sentence, invert the auxiliary and subject like a question: Never have I seen… / Seldom do we see… / Little did he know…",
        [t("Never / Seldom / Rarely / Little", "adverb"), t(" + "), t("auxiliary", "verb"), t(" + "), t("subject", "subject")],
        [ex("correct", "Auxiliary have precedes subject I.", t("Never", "adverb"), t(" "), t("have", "verb"), t(" "), t("I", "subject"), t(" seen that."))],
      ),
      rule(
        "Not only … but also & Under no circumstances",
        "Invert the clause right after Not only or Under no circumstances: Not only did she call, but she also wrote.",
        [t("Not only / Under no circumstances", "adverb"), t(" + "), t("aux + subject", "verb")],
        [ex("correct", "Inversion occurs in the first clause.", t("Not only", "adverb"), t(" "), t("did she call", "verb"), t(", but she also wrote."))],
      ),
      rule(
        "Only then / Only after / Not until",
        "With Only after / Only when / Not until + clause, inversion happens in the MAIN clause (not inside the opening time clause).",
        [t("Only after / Not until + clause + "), t("aux + subject", "verb")],
        [ex("correct", "Inversion happens in the main clause did I realize.", t("Only after the meeting ended", "clause"), t(" "), t("did I realize", "verb"), t(" the issue."))],
      ),
      rule(
        "Hardly … when & No sooner … than",
        "Pair Hardly / Scarcely + had + subject + V3 with when, and No sooner + had + subject + V3 with than.",
        [t("Hardly had … "), t("when", "connector"), t(" · No sooner had … "), t("than", "connector")],
        [ex("correct", "Hardly pairs with when.", t("Hardly", "adverb"), t(" "), t("had I left", "verb"), t(" the office "), t("when", "connector"), t(" it started to rain."))],
      ),
      rule(
        "Conditional inversion, Cleft sentences & Emphatic do",
        "Formal conditionals without if: Should you need help (Type 1), Were I you (Type 2), Had we known (Type 3). Cleft sentences spotlight focus: It was Maya who… / What I appreciate is…",
        [t("Had / Were / Should + subject", "verb"), t(" · "), t("It was X who…", "chunk")],
        [
          ex("correct", "Formal Type 3 conditional without if.", t("Had we known", "verb"), t(" earlier, we would have taken the train.")),
          ex("correct", "Cleft sentence spotlights Maya.", t("It was Maya who", "chunk"), t(" discovered the bug.")),
        ],
      ),
    ],
    examples: [
      "Never have I seen that.",
      "Hardly had I left the office when it started to rain.",
      "Had we known earlier, we would have taken the train.",
      "It was Maya who discovered the bug.",
    ],
  },
};
