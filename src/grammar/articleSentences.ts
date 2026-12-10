import { SUBJECTS } from "./data/subjects";
import { VERBS } from "./data/verbs";
import { conjugateVerbal } from "./engine";
import type { Question } from "./types";

// Each action and noun pair is curated; the context fixes definiteness.
const items = [
  ["read", "book", "a"], ["write", "letter", "a"], ["wear", "jacket", "a"],
  ["draw", "picture", "a"], ["watch", "movie", "a"], ["ride", "bike", "a"],
  ["eat", "apple", "an"], ["send", "email", "an"], ["buy", "umbrella", "an"],
  ["read", "article", "an"], ["wear", "orange scarf", "an"], ["buy", "old camera", "an"],
] as const;
const subjects = SUBJECTS.filter(s => ["I", "you", "we", "they", "he", "she", "Emma"].includes(s.text));

export function buildArticleQuestion(pattern?: string, previousAnswer?: string): Question {
  if (pattern && pattern !== "articleIndefinite" && pattern !== "articleDefinite") throw new RangeError("Unsupported article pattern");
  const candidates = items.flatMap(([action, noun, indefinite]) => subjects.flatMap(subject =>
    (pattern === "articleIndefinite" ? [indefinite] : pattern === "articleDefinite" ? ["the"] : [indefinite, "the"]).map(article => {
      const source = VERBS.find(v => v.base === action);
      if (!source) throw new Error(`Missing verb: ${action}`);
      const verb = { ...source, object: `${article} ${noun}` };
      return { subject, verb, noun, article, answer: conjugateVerbal("presentSimple", subject, verb, "positive") };
    })));
  const pool = candidates.filter(item => item.answer !== previousAnswer);
  const { subject, verb, noun, article, answer } = (pool.length ? pool : candidates)[Math.floor(Math.random() * (pool.length || candidates.length))];
  const definite = article === "the";
  return {
    tense: "presentSimple", mode: "verbal", form: "positive", subject, verb, answer,
    focused: {
      label: "Articles",
      instruction: definite
        ? `Pembicara dan pendengar sama-sama tahu ${noun} mana yang dimaksud. Susun kalimat dan pilih artikelnya.`
        : `Tidak ada ${noun} tertentu yang dimaksud. Susun kalimat dan pilih artikelnya.`,
      rows: [{ label: "Bahan kalimat", detail: "Present Simple · Verbal · Positif (+)", cues: { subject: subject.text, verb: verb.base, complement: noun } }],
      explanation: definite ? "Gunakan the untuk benda tertentu yang diketahui pembicara dan pendengar."
        : `Gunakan ${article} untuk satu benda yang tidak spesifik. Pilihan a atau an mengikuti bunyi awal kata berikutnya.`,
      alternatives: [],
      analysis: { parts: [{ text: subject.text, role: "Subjek" }, { text: subject.person === 3 && subject.number === "singular" ? verb.thirdSingular : verb.base, role: "Verb" }, { text: article, role: "Article" }, { text: noun, role: "Objek" }] },
      en: { label: "Articles", instruction: definite
        ? `Both people know which ${noun} is meant. Arrange the sentence and choose its article.`
        : `No particular ${noun} is meant. Arrange the sentence and choose its article.`,
        rows: [{ label: "Sentence cues", detail: "Present Simple · Verbal · Positive (+)" }],
        explanation: definite ? "Use the for a specific thing known to the speaker and listener."
          : `Use ${article} for one non-specific thing. Choose a or an based on the following sound.` },
    },
  };
}

