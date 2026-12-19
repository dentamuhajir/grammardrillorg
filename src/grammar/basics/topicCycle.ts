import { BASICS_LABELS } from "../labels";
import { hasFillInExercises, topicsForMixedLevel, type MixedTopicLevel } from "../topicCatalog";
import { SUBJECTS } from "../data/subjects";
import { AGREEMENT_FORMS, AGREEMENT_PATTERNS, AGREEMENT_SUBJECTS } from "./agreementBlueprint";
import { agreementSelections, generateAgreementQuestion } from "./agreementGenerator";
import { BASICS_POOL, type BasicsFilter, type BasicsQuestion, type BasicsTopic } from "./engine";
import { questionPattern, type QuestionPatternFilter } from "./questionPatterns";

/** Basic study/studies is covered by the pilot; all special agreement cases stay curated. */
export const REPLACED_AGREEMENT_IDS: ReadonlySet<string> = new Set(["topic-agreement-third-person"]);

function shuffledBag<T>(values: readonly T[], random: () => number): () => T {
  if (!values.length) throw new RangeError("Empty topic cycle");
  let remaining: T[] = [];
  let previous: T | undefined;
  return () => {
    if (!remaining.length) {
      remaining = [...values];
      for (let i = remaining.length - 1; i > 0; i--) {
        const value = random();
        if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError("Topic random source must return a value in [0, 1)");
        const j = Math.floor(value * (i + 1));
        [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
      }
      if (remaining.length > 1 && remaining[0] === previous) [remaining[0], remaining[1]] = [remaining[1], remaining[0]];
    }
    previous = remaining.shift()!;
    return previous;
  };
}

function agreementCycle(random: () => number): () => BasicsQuestion {
  const pattern = shuffledBag(AGREEMENT_PATTERNS.map(p => p.id), random);
  const subjects = new Map(AGREEMENT_SUBJECTS.map(spec => {
    const subject = SUBJECTS.find(s => s.text === spec.text)!;
    return [spec.id, `${subject.person}:${subject.number}`];
  }));
  const schedules = new Map(AGREEMENT_PATTERNS.map(p => {
    const selections = agreementSelections({ patternId: p.id, form: "all" });
    const groups = [...new Set(selections.map(s => subjects.get(s.subjectId)!))];
    return [p.id, {
      form: shuffledBag(AGREEMENT_FORMS, random),
      groups: new Map(AGREEMENT_FORMS.map(form => [form, shuffledBag(groups, random)])),
      variants: new Map(AGREEMENT_FORMS.flatMap(form => groups.map(group => [`${form}:${group}`,
        shuffledBag(selections.filter(s => s.form === form && subjects.get(s.subjectId) === group), random)] as const))),
    }];
  }));
  const recent: string[] = [];
  return () => {
    const patternId = pattern();
    const schedule = schedules.get(patternId)!;
    const form = schedule.form();
    const draw = schedule.variants.get(`${form}:${schedule.groups.get(form)!()}`)!;
    let selection = draw();
    const key = () => `${selection.patternId}:${selection.form}:${selection.subjectId}:${selection.materialId}`;
    // Group rotation keeps small I/you groups from repeating in the recent window.
    while (recent.includes(key())) selection = draw();
    recent.push(key());
    if (recent.length > 8) recent.shift();
    return generateAgreementQuestion(selection);
  };
}

/** Session-owned stream. Call only to advance; retain its current result across renders. */
export function createTopicQuestionCycle(filter: BasicsFilter, random: () => number = Math.random, pattern: QuestionPatternFilter = "all", mixedLevel: MixedTopicLevel = "all"): () => BasicsQuestion {
  if (pattern !== "all" && filter !== "questions") throw new RangeError("Question patterns require the Questions topic");
  const topics = (filter === "all"
    ? (mixedLevel === "all" ? Object.keys(BASICS_LABELS) as BasicsTopic[] : [...topicsForMixedLevel(mixedLevel)])
    : [filter]).filter(hasFillInExercises);
  const nextTopic = shuffledBag(topics, random);
  const curated = new Map(topics.map(topic => [topic, shuffledBag(BASICS_POOL.filter(q =>
    q.topic === topic && !(topic === "agreement" && REPLACED_AGREEMENT_IDS.has(q.id))
    && (pattern === "all" || questionPattern(q) === pattern)), random)]));
  const nextAgreement = agreementCycle(random);
  let dynamic = true;
  return () => {
    const topic = nextTopic();
    if (topic === "agreement") {
      const useDynamic = dynamic;
      dynamic = !dynamic;
      if (useDynamic) return nextAgreement();
    }
    // A fresh canonical object distinguishes another occurrence of a curated question.
    return { ...curated.get(topic)!() };
  };
}
