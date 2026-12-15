import { separableEntries } from "./phrasalVerbSentences";
import { SUBJECTS } from "./data/subjects";
import { gerundVerb } from "./gerundSentenceData";
import type { Question, Subject } from "./types";

interface Exercise {
  subject: Subject;
  cues: string[];
  words: string[];
  patterns: [string, string];
  alternatives?: string[];
  instruction?: { id: string; en: string };
  followUp?: Exercise;
  explanation: { id: string; en: string };
}

export const combinedTopics = ["gerunds", "modals", "passiveVoice", "questions", "habits", "phrasalVerbs", "pronouns"] as const;
export type CombinedTopic = typeof combinedTopics[number];
export const combinedModifiers = ["presentSimple", "pastSimple", "should", "can", "must"] as const;
export type CombinedModifier = typeof combinedModifiers[number];

export interface CombinedSelection {
  primary?: CombinedTopic;
  partner?: CombinedTopic;
  modifier?: CombinedModifier;
}

interface Family {
  topics: [CombinedTopic, CombinedTopic];
  questionsPerItem?: number;
  modalAt?: (index: number) => string;
  tense: Question["tense"];
  mode: Question["mode"];
  form: Question["form"];
  size: number;
  build(index: number): Exercise;
}

// Store the vocabulary choices. Build only the sentence the learner is about to see.
function family<S, P>(
  topics: Family["topics"], tense: Family["tense"], mode: Family["mode"], form: Family["form"],
  subjects: readonly S[], predicates: readonly P[], build: (subject: S, predicate: P) => Exercise,
  modalOf?: (predicate: P) => string,
): Family {
  return {
    topics, tense, mode, form, modalAt: modalOf && (index => modalOf(predicates[index % predicates.length])),
    size: subjects.length * predicates.length,
    build: index => build(subjects[Math.floor(index / predicates.length)], predicates[index % predicates.length]),
  };
}

const subjectNames = ["I", "you", "we", "they", "he", "she", "Emma", "James", "my brother", "my parents", "the students", "the teacher"];
const people = SUBJECTS.filter(subject => subjectNames.includes(subject.text));
const activities = [
  ["speak", "English"], ["write", "emails"], ["read", "aloud"], ["swim", ""],
  ["paint", "landscapes"], ["draw", "portraits"], ["play", "the piano"], ["cook", "rice"],
  ["ride", "a bicycle"], ["solve", "puzzles"], ["catch", "a ball"], ["throw", "a ball"],
  ["make", "bread"], ["explain", "ideas"], ["read", ""], ["paint", ""],
].map(([base, object]) => ({ verb: gerundVerb(base), object }));

// Each object is paired only with actions that make sense for that object.
const passiveVocabulary = [
  { nouns: ["form", "contract"], verbs: ["sign", "send", "check", "return", "submit"] },
  { nouns: ["bridge", "house"], verbs: ["build", "repair", "design", "paint"] },
  { nouns: ["bicycle", "car"], verbs: ["repair", "wash", "sell", "return"] },
  { nouns: ["letter", "invitation"], verbs: ["write", "send", "deliver", "read"] },
].flatMap(({ nouns, verbs }) => nouns.flatMap(noun => [false, true].flatMap(plural => {
  const subject: Subject = { text: "the " + noun + (plural ? "s" : ""), person: 3, number: plural ? "plural" : "singular", entity: "thing" };
  return verbs.map(base => ({ subject, verb: gerundVerb(base) }));
})));

const modals = ["should", "can", "must"];
const whActions = [
  ["where", "meet"], ["when", "meet"], ["when", "leave"], ["where", "wait"],
  ["when", "start"], ["how", "prepare"], ["when", "return"], ["where", "study"],
].map(([wh, base]) => ({ wh, base }));

const families = [
  ...(["presentSimple", "pastSimple"] as const).map(tense => family(["gerunds", "gerunds"], tense, "verbal", "positive", people,
    ["need", "want", "plan"].flatMap(main => ["practice", "keep"].flatMap(link => activities.map(activity => ({ main, link, activity })))),
    (subject, { main, link, activity: { verb, object } }) => {
      const finite = tense === "pastSimple" ? gerundVerb(main).past : subject.person === 3 && subject.number === "singular" ? gerundVerb(main).thirdSingular : main;
      return {
        subject, cues: [subject.text, main, link, verb.base, object], words: [subject.text, finite, "to", link, verb.ing, object],
        patterns: [main + " + to + verb", link + " + verb-ing"],
        explanation: {
          id: `${finite} diikuti to ${link}. Kegiatan setelah ${link} memakai bentuk ${verb.ing}.`,
          en: `${finite} takes to ${link}. The activity after ${link} takes the form ${verb.ing}.`,
        },
      };
    })),
  family(["modals", "gerunds"], "presentSimple", "verbal", "positive", people,
    modals.flatMap(modal => ["keep", "practice"].flatMap(link => {
      const choices = link === "keep" ? [...activities, { verb: gerundVerb("practice"), object: "" }] : activities;
      return choices.map(activity => ({ modal, link, activity }));
    })),
    (subject, { modal, link, activity: { verb, object } }) => ({
      subject, cues: [subject.text, modal, link, verb.base, object], words: [subject.text, modal, link, verb.ing, object],
      patterns: [modal + " + verb", link + " + verb-ing"],
      explanation: {
        id: `Setelah ${modal}, gunakan bentuk dasar ${link}. Setelah ${link}, gunakan ${verb.ing}.`,
        en: `Use the base form ${link} after ${modal}. Follow ${link} with ${verb.ing}.`,
      },
    }), predicate => predicate.modal),
  family(["modals", "passiveVoice"], "presentSimple", "passive", "positive", passiveVocabulary, modals, ({ subject, verb }, modal) => ({
    subject, cues: [subject.text, modal, "be", verb.base], words: [subject.text, modal, "be", verb.participle],
    patterns: [modal + " + verb", "be + past participle"],
    explanation: {
      id: `Setelah ${modal}, gunakan be. Subjek menerima tindakan, sehingga ${verb.base} menjadi ${verb.participle}.`,
      en: `Use be after ${modal}. The subject receives the action, so use the past participle ${verb.participle}.`,
    },
  }), modal => modal),
  family(["questions", "modals"], "presentSimple", "verbal", "whQuestion", people,
    modals.flatMap(modal => whActions.map(action => ({ modal, ...action }))),
    (subject, { modal, wh, base }) => {
      const words = [wh, modal, subject.text, base];
      if (base === "meet" && subject.number === "singular") words.push("the team");
      return {
        subject, cues: words, words,
        patterns: ["WH + modal + subject", modal + " + verb"],
        explanation: {
          id: `Mulai dengan ${wh}, lalu letakkan ${modal} sebelum subjek ${subject.text}. Gunakan bentuk dasar ${base}.`,
          en: `Start with ${wh}, then place ${modal} before the subject ${subject.text}. Use the base form ${base}.`,
        },
      };
    }, predicate => predicate.modal),
  family(["questions", "passiveVoice"], "pastSimple", "passive", "whQuestion", passiveVocabulary, ["when", "how", "why"], ({ subject, verb }, wh) => {
    const be = subject.number === "plural" ? "were" : "was";
    return {
      subject, cues: [wh, "be", subject.text, verb.base], words: [wh, be, subject.text, verb.participle],
      patterns: ["WH + be + subject", "be + past participle"],
      explanation: {
        id: `Letakkan ${be} sebelum ${subject.text}. Setelah subjek, gunakan past participle ${verb.participle}.`,
        en: `Place ${be} before ${subject.text}. Follow the subject with the past participle ${verb.participle}.`,
      },
    };
  }),
  family(["habits", "gerunds"], "pastSimple", "verbal", "positive", people,
    ["enjoy", "practice"].flatMap(link => activities.map(activity => ({ link, activity }))),
    (subject, { link, activity: { verb, object } }) => ({
      subject, cues: [subject.text, "used to", link, verb.base, object], words: [subject.text, "used to", link, verb.ing, object],
      patterns: ["used to + verb", link + " + verb-ing"],
      explanation: {
        id: `Used to diikuti bentuk dasar ${link} untuk menyatakan kebiasaan dahulu. Setelah ${link}, gunakan ${verb.ing}.`,
        en: `Used to takes the base form ${link} for a past habit. Follow ${link} with ${verb.ing}.`,
      },
    })),
  {
    ...family(["phrasalVerbs", "pronouns"], "presentSimple", "verbal", "positive", people, separableEntries,
      (subject, entry) => {
        const { base, particle, noun, pronoun } = entry;
        const verb = subject.person === 3 && subject.number === "singular" ? entry.thirdSingular : base;
        const split = [subject.text, verb, noun, particle];
        return {
          subject, words: [subject.text, verb, particle, noun], cues: [subject.text, base, particle, noun],
          alternatives: [sentenceText(split, false)],
          patterns: ["separable phrasal verb", "noun object"],
          instruction: { id: "1/2. Tulis kalimat memakai objek kata benda.", en: "1/2. Write the sentence using the noun object." },
          explanation: {
            id: `Objek ${noun} boleh mengikuti ${particle} atau berada di antara ${verb} dan ${particle}.`,
            en: `The noun object ${noun} can follow ${particle} or go between ${verb} and ${particle}.`,
          },
          followUp: {
            subject, words: [subject.text, verb, pronoun, particle], cues: [subject.text, base, noun + " \u2192 ?", particle],
            patterns: ["separable phrasal verb", "object pronoun"],
            instruction: { id: `2/2. Ganti ${noun} dengan kata ganti objek yang sesuai.`, en: `2/2. Replace ${noun} with the matching object pronoun.` },
            explanation: {
              id: `${noun} menjadi ${pronoun}. Letakkan ${pronoun} di antara ${verb} dan ${particle}.`,
              en: `${pronoun} replaces ${noun}. Place ${pronoun} between ${verb} and ${particle}.`,
            },
          },
        };
      }),
    questionsPerItem: 2,
  },
];

function matches(group: Family, { primary, partner }: CombinedSelection) {
  const [a, b] = group.topics;
  if (!primary) return !partner;
  return a === primary && (!partner || b === partner) || b === primary && (!partner || a === partner);
}

export function combinedPartners(primary: CombinedTopic) {
  return combinedTopics.filter(partner => families.some(group => matches(group, { primary, partner })));
}

export function availableModifiers(selection: CombinedSelection) {
  return combinedModifiers.filter(modifier => combinedCount({ ...selection, modifier }) > 0);
}

const pools = families.map(group => {
  const all = Array.from({ length: group.size }, (_, i) => i);
  const byModifier = new Map<string, number[]>();
  for (const i of all) {
    const key = group.modalAt?.(i) ?? group.tense;
    const indices = byModifier.get(key) ?? [];
    indices.push(i);
    byModifier.set(key, indices);
  }
  return { group, all, byModifier };
});

function selectedPools(selection: CombinedSelection) {
  return pools.filter(({ group }) => matches(group, selection)).map(({ group, all, byModifier }) => ({
    group, indices: selection.modifier ? byModifier.get(selection.modifier) ?? [] : all,
  })).filter(({ indices }) => indices.length > 0);
}

export function combinedCount(selection: CombinedSelection = {}) {
  return selectedPools(selection).reduce((sum, pool) => sum + pool.indices.length * (pool.group.questionsPerItem ?? 1), 0);
}

export const combinedSentenceCount = combinedCount();

function draw<T>(bag: T[]): T {
  const index = Math.floor(Math.random() * bag.length);
  const value = bag[index];
  bag[index] = bag[bag.length - 1];
  bag.pop();
  return value;
}

export function createCombinedPatternCycle(selection: CombinedSelection = {}): () => Question {
  const selected = selectedPools(selection);
  if (!selected.length) throw new RangeError("No matching combined patterns");
  let pending: Question | undefined;
  let bags: number[][] = [];
  let round: number[][] = [];
  return () => {
    if (pending) {
      const followUp = pending;
      pending = undefined;
      return followUp;
    }
    if (!round.length) {
      if (!bags.some(bag => bag.length)) bags = selected.map(({ indices }) => [...indices]);
      const pairs = new Map<string, number[]>();
      selected.forEach(({ group }, i) => {
        if (!bags[i].length) return;
        const key = group.topics.join("/");
        const pair = pairs.get(key) ?? [];
        pair.push(i);
        pairs.set(key, pair);
      });
      round = [...pairs.values()];
    }
    const variants = draw(round);
    const familyIndex = draw(variants);
    const { group } = selected[familyIndex];
    const exercise = group.build(draw(bags[familyIndex]));
    if (exercise.followUp) pending = combinedQuestion(group, exercise.followUp);
    return combinedQuestion(group, exercise);
  };
}

function sentenceText(words: string[], question: boolean) {
  const statement = words.filter(Boolean).join(" ");
  return statement[0].toUpperCase() + statement.slice(1) + (question ? "?" : ".");
}

function combinedQuestion(group: Family, exercise: Exercise): Question {
  const { subject, cues, words, patterns, explanation, instruction } = exercise;
  const question = group.form === "whQuestion";
  const answer = sentenceText(words, question);
  const british = answer.replace(/\bpractice\b/g, "practise").replace(/\bpracticing\b/g, "practising");
  const past = group.tense === "pastSimple";
  return {
    subject, tense: group.tense, mode: group.mode, form: group.form, answer, combinedPatterns: patterns,
    focused: {
      label: "Gabungan Pola", instruction: instruction?.id ?? "Susun kalimat dari bahan yang berurutan. Sesuaikan bentuk kata kerjanya.",
      rows: [{ label: "Petunjuk kata", detail: [question ? "Pertanyaan langsung" : "Pernyataan", past ? "Masa lampau" : "Situasi sekarang"].join(" · "),
        cues: { verb: "", parts: cues.filter(Boolean).map(text => ({ text, role: "cue" })) } }],
      alternatives: exercise.alternatives ?? (british === answer ? [] : [british]), explanation: explanation.id,
      en: {
        label: "Combined patterns", instruction: instruction?.en ?? "Build a sentence from the ordered cues. Use the appropriate verb forms.",
        rows: [{ label: "Word cues", detail: [question ? "Direct question" : "Statement", past ? "Past" : "Current situation"].join(" · ") }],
        explanation: explanation.en,
      },
    },
  };
}
