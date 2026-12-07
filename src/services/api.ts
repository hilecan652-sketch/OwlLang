import type {
  AnsweredQuestionRecord,
  BadgeDefinition,
  BrainGameWordItem,
  LessonQuestion,
  LessonReport,
  QuestionCountOption,
  UserProfile,
  UserProgress,
} from '../types/app';

const DEFAULT_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json',
  'X-Requested-With': 'XMLHttpRequest',
};

async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    ...options,
    credentials: 'include',
    headers: {
      ...DEFAULT_HEADERS,
      ...(options.headers as Record<string, string> | undefined),
    },
  });

  const data = (await res.json().catch(() => ({}))) as T & {
    error?: string;
    code?: string;
  };

  if (!res.ok) {
    const err = new Error(data.error || `İstek başarısız oldu (${res.status})`);
    (err as Error & { code?: string }).code = data.code;
    throw err;
  }

  return data;
}

export function fetchCurrentUser(): Promise<{ user: UserProfile | null }> {
  return requestJson('/api/auth/me', { method: 'GET' });
}

export function registerAccount(
  username: string,
  password: string
): Promise<{ user: UserProfile }> {
  return requestJson('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export function loginAccount(
  username: string,
  password: string
): Promise<{ user: UserProfile }> {
  return requestJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export function logoutAccount(): Promise<{ ok: boolean }> {
  return requestJson('/api/auth/logout', { method: 'POST' });
}

export function saveSelectedLanguage(
  languageCode: string
): Promise<{ progress: UserProgress }> {
  return requestJson('/api/progress/select-language', {
    method: 'POST',
    body: JSON.stringify({ languageCode }),
  });
}

export function generateLessonQuestions(params: {
  languageCode: string;
  level: number;
  questionCount: QuestionCountOption;
  preferAi?: boolean;
}): Promise<{ questions: LessonQuestion[]; source: 'curated' | 'gemini' }> {
  return requestJson('/api/lesson/generate', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export function generateBrainGameWords(params: {
  languageCode: string;
  level: number;
  preferAi?: boolean;
}): Promise<{ words: BrainGameWordItem[]; source: 'curated' | 'gemini' }> {
  return requestJson('/api/game/generate', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export function completeLessonRequest(params: {
  languageCode: string;
  level: number;
  isTimed: boolean;
  timedOut: boolean;
  durationSeconds: number;
  records: AnsweredQuestionRecord[];
}): Promise<{ progress: UserProgress; report: LessonReport }> {
  return requestJson('/api/progress/complete-lesson', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export function completeBrainGameRequest(params: {
  languageCode: string;
  score: number;
}): Promise<{
  progress: UserProgress;
  xpEarned: number;
  newlyUnlockedBadges: BadgeDefinition[];
}> {
  return requestJson('/api/progress/complete-game', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}
