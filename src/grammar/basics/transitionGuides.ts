import type { BasicsTopicGuide } from "./engine";
import { example, token as t, type GuideExample, type GuideToken } from "./guideVisuals";

const rule = (label: string, detail: string, formula: GuideToken[], examples: GuideExample[]) => ({
  label,
  detail,
  visual: { formula, examples },
});

/** Rule order is referenced by guidePatternMatch: contrast, result, addition, otherwise, punctuation. */
export const TRANSITION_GUIDE_ID: BasicsTopicGuide = {
  summary: "Linking words (transitions) menghubungkan dua kalimat yang terpisah: kalimat kedua dimulai dengan penghubung lalu koma. Berbeda dengan kata hubung seperti but, so, dan because yang menggabungkan dua klausa di dalam satu kalimat.",
  rules: [
    rule(
      "However / nevertheless · pertentangan",
      "However menyatakan pertentangan atau hal yang tidak diduga. Nevertheless/nonetheless lebih khusus: hal di kalimat kedua tetap terjadi meskipun ada keadaan di kalimat pertama. Untuk membandingkan dua sisi yang berbeda, pakai however atau on the other hand.",
      [t("Kalimat 1"), t(". "), t("However", "connector"), t(", "), t("kalimat 2", "clause"), t(".")],
      [
        example("correct", "Hujan tidak membatalkan rencana.", t("It rained all morning. "), t("However", "connector"), t(", we went to the beach.")),
        example("incorrect", "But dan however sama-sama pertentangan; pakai salah satu saja.", t("It rained. "), t("But however", "error"), t(", we went out.")),
      ],
    ),
    rule(
      "Therefore / as a result / consequently · akibat",
      "Kalimat kedua adalah akibat atau kesimpulan dari kalimat pertama. As a result menekankan hasil sebuah kejadian; consequently lebih formal. Berbeda dengan so, ketiganya memulai kalimat baru.",
      [t("Sebab"), t(". "), t("Therefore / As a result", "connector"), t(", "), t("akibat", "result"), t(".")],
      [
        example("correct", "Terlambatnya kereta menyebabkan rapat terlewat.", t("The train was late. "), t("As a result", "connector"), t(", we missed the meeting.")),
        example("compare", "So adalah kata hubung: cukup koma di dalam satu kalimat.", t("The train was late, "), t("so", "connector"), t(" we missed the meeting.")),
      ],
    ),
    rule(
      "In addition / moreover / furthermore · tambahan",
      "Menambah informasi atau alasan yang searah dengan kalimat pertama. Moreover dan furthermore lebih formal; also di awal kalimat terdengar santai.",
      [t("Poin 1"), t(". "), t("In addition / Moreover", "connector"), t(", "), t("poin 2", "clause"), t(".")],
      [
        example("correct", "Dua kelebihan apartemen yang searah.", t("This apartment is close to the station. "), t("In addition", "connector"), t(", it has a large kitchen.")),
        example("incorrect", "Kalimat kedua bertentangan, jadi gunakan however.", t("The hotel is small. "), t("Moreover", "error"), t(", the rooms are clean.")),
      ],
    ),
    rule(
      "Otherwise · kalau tidak",
      "Otherwise berarti “kalau tidak”. Kalimat pertama berisi saran, perintah, atau kebiasaan; kalimat kedua menyatakan akibat jika hal itu tidak dilakukan, biasanya dengan will. Jangan tambahkan if setelah otherwise.",
      [t("Saran / perintah"), t(". "), t("Otherwise", "connector"), t(", "), t("akibat", "result"), t(".")],
      [
        example("correct", "Akibat jika tidak membawa payung.", t("Take an umbrella. "), t("Otherwise", "connector"), t(", you will get wet.")),
        example("incorrect", "Otherwise sudah bermakna “kalau tidak”.", t("Take an umbrella. "), t("Otherwise if", "error"), t(", you will get wet.")),
      ],
    ),
    rule(
      "Tanda baca: titik, titik koma, dan koma",
      "Ada dua cara yang benar: dua kalimat (… . However, …) atau satu kalimat dengan titik koma (…; however, …). Koma saja di antara dua kalimat utuh adalah kesalahan (comma splice). Setelah penghubung di awal klausa, selalu beri koma. However dan therefore juga bisa di tengah kalimat dengan dua koma: We, however, went out.",
      [t("Kalimat 1"), t("; ", "connector"), t("however", "connector"), t(", "), t("kalimat 2", "clause"), t(".")],
      [
        example("correct", "Satu kalimat dengan titik koma.", t("The car is old"), t("; however,", "connector"), t(" it runs well.")),
        example("incorrect", "Comma splice: dua kalimat utuh hanya dipisah koma.", t("The car is old"), t(", however,", "error"), t(" it runs well.")),
      ],
    ),
  ],
  examples: [
    "It rained all morning. However, we went to the beach.",
    "The train was late. As a result, we missed the meeting.",
    "This apartment is close to the station. In addition, it has a large kitchen.",
    "Take an umbrella. Otherwise, you will get wet.",
    "The car is old; however, it runs well.",
  ],
};

export const TRANSITION_GUIDE_EN: BasicsTopicGuide = {
  summary: "Linking words (transitions) connect two separate sentences: the second sentence starts with the connector, followed by a comma. Conjunctions such as but, so, and because work differently: they join two clauses inside one sentence.",
  rules: [
    rule(
      "However / nevertheless · contrast",
      "However shows contrast or something unexpected. Nevertheless/nonetheless are narrower: the second sentence still happens despite the first. To compare two different sides, use however or on the other hand.",
      [t("Sentence 1"), t(". "), t("However", "connector"), t(", "), t("sentence 2", "clause"), t(".")],
      [
        example("correct", "The rain did not cancel the plan.", t("It rained all morning. "), t("However", "connector"), t(", we went to the beach.")),
        example("incorrect", "But and however both show contrast; use only one.", t("It rained. "), t("But however", "error"), t(", we went out.")),
      ],
    ),
    rule(
      "Therefore / as a result / consequently · result",
      "The second sentence is a result or conclusion of the first. As a result stresses the outcome of an event; consequently is more formal. Unlike so, all three start a new sentence.",
      [t("Cause"), t(". "), t("Therefore / As a result", "connector"), t(", "), t("result", "result"), t(".")],
      [
        example("correct", "The late train caused the missed meeting.", t("The train was late. "), t("As a result", "connector"), t(", we missed the meeting.")),
        example("compare", "So is a conjunction: a comma inside one sentence is enough.", t("The train was late, "), t("so", "connector"), t(" we missed the meeting.")),
      ],
    ),
    rule(
      "In addition / moreover / furthermore · addition",
      "Adds information or a reason in the same direction as the first sentence. Moreover and furthermore are more formal; also at the start of a sentence sounds informal.",
      [t("Point 1"), t(". "), t("In addition / Moreover", "connector"), t(", "), t("point 2", "clause"), t(".")],
      [
        example("correct", "Two advantages of the same apartment.", t("This apartment is close to the station. "), t("In addition", "connector"), t(", it has a large kitchen.")),
        example("incorrect", "The second sentence contrasts with the first, so use however.", t("The hotel is small. "), t("Moreover", "error"), t(", the rooms are clean.")),
      ],
    ),
    rule(
      "Otherwise · if not",
      "Otherwise means “if not”. The first sentence gives advice, an instruction, or a habit; the second says what happens if it is not followed, usually with will. Do not add if after otherwise.",
      [t("Advice / instruction"), t(". "), t("Otherwise", "connector"), t(", "), t("result", "result"), t(".")],
      [
        example("correct", "What happens without an umbrella.", t("Take an umbrella. "), t("Otherwise", "connector"), t(", you will get wet.")),
        example("incorrect", "Otherwise already means “if not”.", t("Take an umbrella. "), t("Otherwise if", "error"), t(", you will get wet.")),
      ],
    ),
    rule(
      "Punctuation: full stop, semicolon, and comma",
      "There are two correct options: two sentences (… . However, …) or one sentence with a semicolon (…; however, …). A comma alone between two complete sentences is a mistake (comma splice). Always put a comma after a connector that starts a clause. However and therefore can also sit mid-sentence between two commas: We, however, went out.",
      [t("Sentence 1"), t("; ", "connector"), t("however", "connector"), t(", "), t("sentence 2", "clause"), t(".")],
      [
        example("correct", "One sentence with a semicolon.", t("The car is old"), t("; however,", "connector"), t(" it runs well.")),
        example("incorrect", "Comma splice: two complete sentences joined only by commas.", t("The car is old"), t(", however,", "error"), t(" it runs well.")),
      ],
    ),
  ],
  examples: TRANSITION_GUIDE_ID.examples,
};
