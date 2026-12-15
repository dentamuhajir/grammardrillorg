import { createContext, useCallback, useContext, useState, useSyncExternalStore, type Dispatch, type ReactNode, type SetStateAction } from "react";
import type { MultiQuizFilter } from "../grammar/generator";
import type { SentencePracticeMode } from "../grammar/practiceMode";
import { INITIAL_SENTENCE_SESSION, sentenceSessionReducer } from "./sentenceSession";

type ProgressEvent = Parameters<typeof sentenceSessionReducer>[1];

/** One browser-tab workspace. Generator closures and canonical question identities stay in memory. */
export class PracticeWorkspace {
  private values = new Map<string, unknown>();
  private listeners = new Map<string, Set<() => void>>();
  private settled = new WeakSet<object>();
  private questionIds = new WeakMap<object, string>();
  private sequence = 0;

  read<T>(key: string): T | undefined { return this.values.get(key) as T | undefined; }

  ensure<T>(key: string, initial: T | (() => T)): T {
    if (!this.values.has(key)) this.values.set(key, typeof initial === "function" ? (initial as () => T)() : initial);
    return this.values.get(key) as T;
  }

  write<T>(key: string, value: T) {
    if (Object.is(this.values.get(key), value) && this.values.has(key)) return;
    this.values.set(key, value);
    this.listeners.get(key)?.forEach(listener => listener());
  }

  subscribe(key: string, listener: () => void) {
    const listeners = this.listeners.get(key) ?? new Set();
    this.listeners.set(key, listeners);
    listeners.add(listener);
    return () => { listeners.delete(listener); if (!listeners.size) this.listeners.delete(key); };
  }

  questionKey(question: object) {
    if (!this.questionIds.has(question)) this.questionIds.set(question, `question-${++this.sequence}`);
    return this.questionIds.get(question)!;
  }

  record(event: ProgressEvent) {
    if (this.settled.has(event.question)) return;
    if (event.type === "correct" || event.type === "revealed") this.settled.add(event.question);
    const current = this.ensure("progress", INITIAL_SENTENCE_SESSION);
    this.write("progress", sentenceSessionReducer(current, event));
  }
}

const WorkspaceContext = createContext<PracticeWorkspace | null>(null);

export function PracticeWorkspaceProvider({ children }: { children: ReactNode }) {
  const [workspace] = useState(() => new PracticeWorkspace());
  return <WorkspaceContext.Provider value={workspace}>{children}</WorkspaceContext.Provider>;
}

export function usePracticeWorkspace() { return useContext(WorkspaceContext); }

/** Standalone components retain their original local lifetime without a provider. */
export function usePracticeState<T>(scope: string, field: string, initial: T | (() => T)): [T, Dispatch<SetStateAction<T>>] {
  const shared = usePracticeWorkspace();
  const [local] = useState(() => new PracticeWorkspace());
  const workspace = shared ?? local;
  const key = `${scope}\0${field}`;
  const subscribe = useCallback((listener: () => void) => workspace.subscribe(key, listener), [workspace, key]);
  const snapshot = useCallback(() => workspace.ensure(key, initial), [workspace, key]);
  const value = useSyncExternalStore(subscribe, snapshot, snapshot);
  const update = useCallback<Dispatch<SetStateAction<T>>>(next => {
    const current = workspace.ensure(key, initial);
    workspace.write(key, typeof next === "function" ? (next as (current: T) => T)(current) : next);
  }, [workspace, key]);
  return [value, update];
}

export function usePracticeProgress() {
  const shared = usePracticeWorkspace();
  const [local] = useState(() => new PracticeWorkspace());
  const workspace = shared ?? local;
  const subscribe = useCallback((listener: () => void) => workspace.subscribe("progress", listener), [workspace]);
  const snapshot = useCallback(() => workspace.ensure("progress", INITIAL_SENTENCE_SESSION), [workspace]);
  const progress = useSyncExternalStore(subscribe, snapshot, snapshot);
  const record = useCallback((event: ProgressEvent) => workspace.record(event), [workspace]);
  return [progress, record] as const;
}

export function usePracticeQuestionKey(question: object) {
  const shared = usePracticeWorkspace();
  const [local] = useState(() => new PracticeWorkspace());
  return (shared ?? local).questionKey(question);
}

export function sentencePracticeKey(filter: MultiQuizFilter, mode: SentencePracticeMode): string {
  return "sentence:" + JSON.stringify({ focus: filter.focus ?? "general", mode,
    tenses: [...filter.tenses].sort(), modes: [...filter.modes].sort(), forms: [...filter.forms].sort(), includeRare: filter.includeRare,
    combined: filter.focus === "combined" ? filter.combined : undefined,
    focusPattern: filter.focusPattern, mixedLevel: filter.focus === "mixed" ? (filter.mixedLevel ?? "all") : undefined, gerundFamily: filter.gerundFamily,
    modalFunction: filter.modalFunction, modalTime: filter.modalTime, modalPattern: filter.modalPattern });
}
