import type { BasicsTopicGuide } from "./engine";
import { example, token as t, type GuideExample, type GuideToken } from "./guideVisuals";

const rule = (label: string, detail: string, formula: GuideToken[], examples: GuideExample[]) => ({
  label,
  detail,
  visual: { formula, examples },
});

/** Rule order is referenced by guidePatternMatch: verb, adjective, noun, gerund, verb + object, contrast. */
export const DEPENDENT_PREPOSITION_GUIDE_ID: BasicsTopicGuide = {
  summary: "Banyak verb, adjective, dan noun selalu diikuti preposisi tertentu: depend on, interested in, reason for. Preposisinya tidak bisa ditebak dari arti katanya, jadi pelajari kata dan preposisinya sebagai satu pasangan. Berbeda dengan phrasal verb, preposisinya tidak mengubah arti kata: depend on tetap berarti bergantung, sedangkan give up berarti menyerah.",
  rules: [
    rule(
      "Verb + preposisi",
      "depend on, listen to, wait for, belong to, believe in, agree with, apologize for. Preposisi diletakkan tepat sebelum objeknya. Dalam pertanyaan, preposisi sering tetap di akhir: Who are you waiting for?",
      [t("verb", "verb"), t(" + "), t("preposisi", "preposition"), t(" + objek", "object")],
      [
        example("correct", "Depend selalu memakai on.", t("Our plans "), t("depend", "verb"), t(" "), t("on", "preposition"), t(" the weather.")),
        example("incorrect", "Listen memerlukan to sebelum objeknya.", t("The students listen "), t("the teacher", "error"), t(".")),
      ],
    ),
    rule(
      "Adjective + preposisi",
      "interested in, afraid of, good at, proud of, responsible for, worried about, famous for. Pola lengkapnya: be + adjective + preposisi + kata benda.",
      [t("be + "), t("adjective", "adjective"), t(" + "), t("preposisi", "preposition"), t(" + kata benda", "noun")],
      [
        example("correct", "Interested memakai in.", t("Maya is "), t("interested", "adjective"), t(" "), t("in", "preposition"), t(" science.")),
        example("incorrect", "Afraid memakai of, bukan with.", t("My brother is afraid "), t("with", "error"), t(" the dark.")),
      ],
    ),
    rule(
      "Noun + preposisi",
      "a solution to, the reason for, an increase in, a problem with, an interest in, the need for, an effect on. Preposisinya mengikuti kata benda, bukan kata kerjanya: find a solution to (✗ a solution of).",
      [t("kata benda", "noun"), t(" + "), t("preposisi", "preposition"), t(" + kata benda", "noun")],
      [
        example("correct", "Solution berpasangan dengan to.", t("The engineers found a "), t("solution", "noun"), t(" "), t("to", "preposition"), t(" the problem.")),
        example("incorrect", "Reason berpasangan dengan for.", t("He explained the reason "), t("of", "error"), t(" the delay.")),
      ],
    ),
    rule(
      "Preposisi + V-ing",
      "Kata kerja setelah preposisi selalu berbentuk V-ing: interested in learning, good at cooking, tired of waiting, apologize for being late, insist on paying. Look forward to juga diikuti V-ing karena to di sini adalah preposisi.",
      [t("pasangan kata + "), t("preposisi", "preposition"), t(" + "), t("V-ing", "gerund")],
      [
        example("correct", "Setelah at, kegiatan memakai V-ing.", t("My father is good "), t("at", "preposition"), t(" "), t("cooking", "gerund"), t(".")),
        example("incorrect", "Look forward to + V-ing, bukan V1.", t("I look forward to "), t("meet", "error"), t(" you.")),
      ],
    ),
    rule(
      "Verb + objek + preposisi",
      "thank someone for, remind someone of, protect something from, spend money on, borrow something from, congratulate someone on, explain something to someone. Objek langsung diletakkan di antara verb dan preposisi.",
      [t("verb", "verb"), t(" + "), t("objek", "object"), t(" + "), t("preposisi", "preposition"), t(" + hal")],
      [
        example("correct", "Objek her neighbor berada sebelum for.", t("Maya "), t("thanked", "verb"), t(" "), t("her neighbor", "object"), t(" "), t("for", "preposition"), t(" the cake.")),
        example("incorrect", "Explain something to someone: orangnya setelah to.", t("The teacher explained "), t("the students", "error"), t(" the rule.")),
      ],
    ),
    rule(
      "Pasangan yang sering tertukar",
      "good at (pandai) vs good for (bermanfaat) · angry with/at + orang vs angry about + hal · arrive in + kota/negara vs arrive at + gedung/titik (jangan pakai arrive to).",
      [t("kata", "chunk"), t(" + "), t("preposisi A / B", "preposition"), t(" → makna berbeda")],
      [
        example("compare", "Good for: bermanfaat bagi kesehatan.", t("Fruit is good "), t("for", "preposition"), t(" your health.")),
        example("compare", "Good at: pandai melakukan sesuatu.", t("Maya is good "), t("at", "preposition"), t(" languages.")),
        example("incorrect", "Arrive to tidak dipakai; gunakan at untuk bandara.", t("We arrived "), t("to", "error"), t(" the airport.")),
      ],
    ),
  ],
  examples: [
    "Our plans depend on the weather.",
    "Maya is interested in learning Japanese.",
    "The engineers found a solution to the problem.",
    "Maya thanked her neighbor for the cake.",
    "Fruit is good for your health.",
  ],
};

export const DEPENDENT_PREPOSITION_GUIDE_EN: BasicsTopicGuide = {
  summary: "Many verbs, adjectives, and nouns are always followed by a particular preposition: depend on, interested in, reason for. The preposition cannot be guessed from the meaning, so learn the word and its preposition as one pair. Unlike a phrasal verb, the preposition does not change the meaning: depend on still means depend, while give up means stop trying.",
  rules: [
    rule(
      "Verb + preposition",
      "depend on, listen to, wait for, belong to, believe in, agree with, apologize for. The preposition goes right before its object. In questions it often stays at the end: Who are you waiting for?",
      [t("verb", "verb"), t(" + "), t("preposition", "preposition"), t(" + object", "object")],
      [
        example("correct", "Depend always takes on.", t("Our plans "), t("depend", "verb"), t(" "), t("on", "preposition"), t(" the weather.")),
        example("incorrect", "Listen needs to before its object.", t("The students listen "), t("the teacher", "error"), t(".")),
      ],
    ),
    rule(
      "Adjective + preposition",
      "interested in, afraid of, good at, proud of, responsible for, worried about, famous for. The full pattern is be + adjective + preposition + noun.",
      [t("be + "), t("adjective", "adjective"), t(" + "), t("preposition", "preposition"), t(" + noun", "noun")],
      [
        example("correct", "Interested takes in.", t("Maya is "), t("interested", "adjective"), t(" "), t("in", "preposition"), t(" science.")),
        example("incorrect", "Afraid takes of, not with.", t("My brother is afraid "), t("with", "error"), t(" the dark.")),
      ],
    ),
    rule(
      "Noun + preposition",
      "a solution to, the reason for, an increase in, a problem with, an interest in, the need for, an effect on. The preposition follows the noun, not the verb: find a solution to (✗ a solution of).",
      [t("noun", "noun"), t(" + "), t("preposition", "preposition"), t(" + noun", "noun")],
      [
        example("correct", "Solution pairs with to.", t("The engineers found a "), t("solution", "noun"), t(" "), t("to", "preposition"), t(" the problem.")),
        example("incorrect", "Reason pairs with for.", t("He explained the reason "), t("of", "error"), t(" the delay.")),
      ],
    ),
    rule(
      "Preposition + V-ing",
      "A verb after a preposition always takes the -ing form: interested in learning, good at cooking, tired of waiting, apologize for being late, insist on paying. Look forward to also takes V-ing because to is a preposition here.",
      [t("word pair + "), t("preposition", "preposition"), t(" + "), t("V-ing", "gerund")],
      [
        example("correct", "After at, the activity takes V-ing.", t("My father is good "), t("at", "preposition"), t(" "), t("cooking", "gerund"), t(".")),
        example("incorrect", "Look forward to + V-ing, not the base form.", t("I look forward to "), t("meet", "error"), t(" you.")),
      ],
    ),
    rule(
      "Verb + object + preposition",
      "thank someone for, remind someone of, protect something from, spend money on, borrow something from, congratulate someone on, explain something to someone. The direct object sits between the verb and the preposition.",
      [t("verb", "verb"), t(" + "), t("object", "object"), t(" + "), t("preposition", "preposition"), t(" + thing")],
      [
        example("correct", "The object her neighbor comes before for.", t("Maya "), t("thanked", "verb"), t(" "), t("her neighbor", "object"), t(" "), t("for", "preposition"), t(" the cake.")),
        example("incorrect", "Explain something to someone: the person follows to.", t("The teacher explained "), t("the students", "error"), t(" the rule.")),
      ],
    ),
    rule(
      "Commonly confused pairs",
      "good at (skilled) vs good for (beneficial) · angry with/at + a person vs angry about + a thing · arrive in + a city/country vs arrive at + a building/point (do not use arrive to).",
      [t("word", "chunk"), t(" + "), t("preposition A / B", "preposition"), t(" → different meaning")],
      [
        example("compare", "Good for: beneficial to your health.", t("Fruit is good "), t("for", "preposition"), t(" your health.")),
        example("compare", "Good at: skilled at something.", t("Maya is good "), t("at", "preposition"), t(" languages.")),
        example("incorrect", "Arrive to is not used; use at for an airport.", t("We arrived "), t("to", "error"), t(" the airport.")),
      ],
    ),
  ],
  examples: DEPENDENT_PREPOSITION_GUIDE_ID.examples,
};
