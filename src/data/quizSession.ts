import { useSyncExternalStore } from 'react';
import {
  ALL_QUIZ_TOPIC_FILTERS,
  QuizFormatFilter,
  QuizTopicFilter,
  buildShuffledTopicDeckIds,
  getQuestionById,
  getTopicQuestions,
} from '../engine/quizGenerator';

export interface TopicRunState {
  /** Shuffled question IDs for this topic's current run */
  deckIds: string[];
  /** Question IDs already answered in this topic's current run */
  answeredIds: string[];
  /** Number of correct answers in this topic's current run */
  runCorrect: number;
  /** Next / active unanswered question ID for this topic (null when all matching questions are answered) */
  currentQuestionId: string | null;
  /** Seed for deterministic option ordering within this run */
  shuffleSeed: number;
}

export interface QuizSessionState {
  activeTopic: QuizTopicFilter;
  activeFormat: QuizFormatFilter;
  runs: Record<QuizTopicFilter, TopicRunState>;
}

const QUIZ_SESSION_STORAGE_KEY = 'mens-style-blueprint-quiz-session-v1';

const VALID_TOPICS = new Set<string>(ALL_QUIZ_TOPIC_FILTERS);
const VALID_FORMATS = new Set<string>(['all', 'rate', 'complete', 'spot']);

const listeners = new Set<() => void>();
let cachedSession: QuizSessionState | null = null;

export function findNextUnansweredId(
  deckIds: string[],
  answeredIds: string[],
  format: QuizFormatFilter
): string | null {
  const answeredSet = new Set(answeredIds);
  for (const id of deckIds) {
    if (answeredSet.has(id)) continue;
    const q = getQuestionById(id);
    if (!q) continue;
    if (format === 'all' || q.kind === format) {
      return id;
    }
  }
  return null;
}

export function resolveActiveQuestionId(
  run: TopicRunState,
  format: QuizFormatFilter
): string | null {
  const answeredSet = new Set(run.answeredIds);
  if (
    run.currentQuestionId &&
    !answeredSet.has(run.currentQuestionId) &&
    run.deckIds.includes(run.currentQuestionId)
  ) {
    const q = getQuestionById(run.currentQuestionId);
    if (q && (format === 'all' || q.kind === format)) {
      return run.currentQuestionId;
    }
  }
  return findNextUnansweredId(run.deckIds, run.answeredIds, format);
}

export function getTopicFormatProgress(
  run: TopicRunState,
  format: QuizFormatFilter
): {
  total: number;
  answered: number;
  remaining: number;
  currentStepNumber: number;
} {
  const answeredSet = new Set(run.answeredIds);
  const matchingIds = run.deckIds.filter((id) => {
    const q = getQuestionById(id);
    return Boolean(q) && (format === 'all' || q!.kind === format);
  });
  const answered = matchingIds.filter((id) => answeredSet.has(id)).length;
  const total = matchingIds.length;
  const remaining = Math.max(0, total - answered);
  const currentStepNumber = remaining > 0 ? Math.min(total, answered + 1) : total;
  return { total, answered, remaining, currentStepNumber };
}

export function createFreshTopicRun(
  topic: QuizTopicFilter,
  format: QuizFormatFilter = 'all',
  deterministic = false
): TopicRunState {
  const deckIds = deterministic
    ? getTopicQuestions(topic).map((q) => q.id)
    : buildShuffledTopicDeckIds(topic);
  const shuffleSeed = deterministic
    ? 1001
    : Math.floor(Math.random() * 1_000_000_000) + 1;

  const base: TopicRunState = {
    deckIds,
    answeredIds: [],
    runCorrect: 0,
    currentQuestionId: null,
    shuffleSeed,
  };
  return {
    ...base,
    currentQuestionId: resolveActiveQuestionId(base, format),
  };
}

function sanitizeTopicRun(
  topic: QuizTopicFilter,
  raw: unknown,
  format: QuizFormatFilter
): TopicRunState {
  const validPool = getTopicQuestions(topic);
  const validIdSet = new Set(validPool.map((q) => q.id));

  if (!raw || typeof raw !== 'object') {
    return createFreshTopicRun(topic, format);
  }

  const obj = raw as Partial<TopicRunState>;
  const seenDeck = new Set<string>();
  const deckIds: string[] = [];

  if (Array.isArray(obj.deckIds)) {
    for (const id of obj.deckIds) {
      if (typeof id === 'string' && validIdSet.has(id) && !seenDeck.has(id)) {
        seenDeck.add(id);
        deckIds.push(id);
      }
    }
  }

  // Append any newly added questions not yet present in a saved deck
  const missingIds = buildShuffledTopicDeckIds(topic).filter((id) => !seenDeck.has(id));
  const fullDeck = deckIds.length > 0 ? [...deckIds, ...missingIds] : buildShuffledTopicDeckIds(topic);

  const seenAnswered = new Set<string>();
  const answeredIds: string[] = [];
  if (Array.isArray(obj.answeredIds)) {
    for (const id of obj.answeredIds) {
      if (typeof id === 'string' && validIdSet.has(id) && !seenAnswered.has(id)) {
        seenAnswered.add(id);
        answeredIds.push(id);
      }
    }
  }

  const runCorrect =
    typeof obj.runCorrect === 'number' && obj.runCorrect >= 0
      ? Math.min(obj.runCorrect, answeredIds.length)
      : 0;

  const shuffleSeed =
    typeof obj.shuffleSeed === 'number' && Number.isFinite(obj.shuffleSeed)
      ? obj.shuffleSeed
      : Math.floor(Math.random() * 1_000_000_000) + 1;

  const candidate: TopicRunState = {
    deckIds: fullDeck,
    answeredIds,
    runCorrect,
    currentQuestionId:
      typeof obj.currentQuestionId === 'string' ? obj.currentQuestionId : null,
    shuffleSeed,
  };

  return {
    ...candidate,
    currentQuestionId: resolveActiveQuestionId(candidate, format),
  };
}

function createInitialSession(deterministic = false): QuizSessionState {
  const runs = {} as Record<QuizTopicFilter, TopicRunState>;
  for (const topic of ALL_QUIZ_TOPIC_FILTERS) {
    runs[topic] = createFreshTopicRun(topic, 'all', deterministic);
  }
  return {
    activeTopic: 'all',
    activeFormat: 'all',
    runs,
  };
}

function readFromStorage(): QuizSessionState {
  if (typeof window === 'undefined') {
    return SSR_SNAPSHOT;
  }
  try {
    const raw = window.localStorage.getItem(QUIZ_SESSION_STORAGE_KEY);
    if (!raw) {
      const fresh = createInitialSession(false);
      window.localStorage.setItem(QUIZ_SESSION_STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw) as Partial<QuizSessionState>;
    const activeTopic: QuizTopicFilter =
      typeof parsed.activeTopic === 'string' && VALID_TOPICS.has(parsed.activeTopic)
        ? (parsed.activeTopic as QuizTopicFilter)
        : 'all';
    const activeFormat: QuizFormatFilter =
      typeof parsed.activeFormat === 'string' && VALID_FORMATS.has(parsed.activeFormat)
        ? (parsed.activeFormat as QuizFormatFilter)
        : 'all';

    const rawRuns =
      parsed.runs && typeof parsed.runs === 'object'
        ? (parsed.runs as Record<string, unknown>)
        : {};

    const runs = {} as Record<QuizTopicFilter, TopicRunState>;
    for (const topic of ALL_QUIZ_TOPIC_FILTERS) {
      const fmtForTopic = topic === activeTopic ? activeFormat : 'all';
      runs[topic] = sanitizeTopicRun(topic, rawRuns[topic], fmtForTopic);
    }

    return {
      activeTopic,
      activeFormat,
      runs,
    };
  } catch {
    return createInitialSession(false);
  }
}

function writeToStorage(next: QuizSessionState): void {
  cachedSession = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(QUIZ_SESSION_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }
  listeners.forEach((fn) => fn());
}

export function getQuizSession(): QuizSessionState {
  if (cachedSession === null) {
    cachedSession = readFromStorage();
  }
  return cachedSession;
}

export function setQuizActiveTopic(topic: QuizTopicFilter): void {
  const prev = getQuizSession();
  const targetRun = prev.runs[topic];
  const resolvedId = resolveActiveQuestionId(targetRun, prev.activeFormat);
  const next: QuizSessionState = {
    ...prev,
    activeTopic: topic,
    runs: {
      ...prev.runs,
      [topic]: {
        ...targetRun,
        currentQuestionId: resolvedId,
      },
    },
  };
  writeToStorage(next);
}

export function setQuizActiveFormat(format: QuizFormatFilter): void {
  const prev = getQuizSession();
  const topic = prev.activeTopic;
  const targetRun = prev.runs[topic];
  const resolvedId = resolveActiveQuestionId(targetRun, format);
  const next: QuizSessionState = {
    ...prev,
    activeFormat: format,
    runs: {
      ...prev.runs,
      [topic]: {
        ...targetRun,
        currentQuestionId: resolvedId,
      },
    },
  };
  writeToStorage(next);
}

/**
 * Records a question as answered in the active topic's run and immediately
 * advances persisted `currentQuestionId` to the next unanswered question so
 * navigating away or refreshing resumes cleanly without repeating questions.
 */
export function recordQuizQuestionAnswered(
  topic: QuizTopicFilter,
  questionId: string,
  isCorrect: boolean
): void {
  const prev = getQuizSession();
  const prevRun = prev.runs[topic];
  if (prevRun.answeredIds.includes(questionId)) {
    return;
  }

  const nextAnswered = [...prevRun.answeredIds, questionId];
  const nextRunCorrect = prevRun.runCorrect + (isCorrect ? 1 : 0);
  const nextQuestionId = findNextUnansweredId(
    prevRun.deckIds,
    nextAnswered,
    prev.activeFormat
  );

  const next: QuizSessionState = {
    ...prev,
    runs: {
      ...prev.runs,
      [topic]: {
        ...prevRun,
        answeredIds: nextAnswered,
        runCorrect: nextRunCorrect,
        currentQuestionId: nextQuestionId,
      },
    },
  };
  writeToStorage(next);
}

/**
 * Resets ONLY the specified topic's answered history and freshly reshuffles
 * its deck so the user can replay that category without affecting other topics.
 */
export function resetQuizTopicRun(topic: QuizTopicFilter): void {
  const prev = getQuizSession();
  const freshRun = createFreshTopicRun(
    topic,
    topic === prev.activeTopic ? prev.activeFormat : 'all',
    false
  );
  const next: QuizSessionState = {
    ...prev,
    runs: {
      ...prev.runs,
      [topic]: freshRun,
    },
  };
  writeToStorage(next);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== 'undefined') {
    const onStorage = (e: StorageEvent) => {
      if (e.key === QUIZ_SESSION_STORAGE_KEY || e.key === null) {
        cachedSession = readFromStorage();
        listener();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', onStorage);
    };
  }
  return () => {
    listeners.delete(listener);
  };
}

const SSR_SNAPSHOT: QuizSessionState = createInitialSession(true);

export function useQuizSession(): QuizSessionState {
  return useSyncExternalStore(
    subscribe,
    getQuizSession,
    () => (typeof window === 'undefined' ? SSR_SNAPSHOT : getQuizSession())
  );
}
