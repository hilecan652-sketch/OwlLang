export type LanguageRegion =
  | 'Avrupa'
  | 'Asya'
  | 'Orta Doğu'
  | 'Afrika'
  | 'Amerika'
  | 'Okyanusya'
  | 'Evrensel & Klasik';

export interface WorldLanguage {
  code: string;
  turkishName: string;
  nativeName: string;
  region: LanguageRegion;
  script: string;
  greeting: string;
  rtl?: boolean;
  hasCuratedPack?: boolean;
}

export type QuestionCountOption = 5 | 10 | 15;
export type TimerMinutesOption = 5 | 10 | 15 | 20 | 25;

export interface LessonConfig {
  languageCode: string;
  level: number;
  questionCount: QuestionCountOption;
  isTimed: boolean;
  timerMinutes: TimerMinutesOption;
}

export interface LessonQuestion {
  id: string;
  prompt: string;
  targetPhrase: string;
  romanization?: string;
  options: string[];
  correctIndex: number;
  owlTip: string;
  explanation: string;
  wrongExplanations?: string[];
  category: 'kelime' | 'dilbilgisi' | 'ifade' | 'kültür';
}

export interface AnsweredQuestionRecord {
  question: LessonQuestion;
  selectedIndex: number | null;
  isCorrect: boolean;
}

export interface LessonReport {
  languageCode: string;
  languageName: string;
  level: number;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  accuracyPercent: number;
  xpEarned: number;
  durationSeconds: number;
  timedOut: boolean;
  previousLevel: number;
  newLevel: number;
  leveledUp: boolean;
  streakBefore: number;
  streakAfter: number;
  newlyUnlockedBadges: BadgeDefinition[];
  owlVerdict: string;
  records: AnsweredQuestionRecord[];
}

export type BrainGameMode = 'memory' | 'scramble' | 'speed';

export interface BrainGameWordItem {
  id: string;
  targetWord: string;
  turkishMeaning: string;
  romanization?: string;
  charReadings?: string[];
  owlHint: string;
}

export interface AlphabetCharacterItem {
  char: string;
  reading: string;
  soundTip: string;
  exampleWord?: string;
  exampleReading?: string;
  exampleMeaning?: string;
}

export interface AlphabetSection {
  id: string;
  title: string;
  subtitle: string;
  items: AlphabetCharacterItem[];
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  requirementText: string;
  category: 'level' | 'streak' | 'lesson' | 'game' | 'polyglot';
  accentHex: string;
}

export interface LessonHistoryEntry {
  id: string;
  date: string;
  languageCode: string;
  languageName: string;
  level: number;
  accuracyPercent: number;
  xpEarned: number;
  kind: 'ders' | 'oyun';
}

export interface UserProgress {
  xp: number;
  level: number;
  streakCount: number;
  lastActiveDate: string | null;
  activeDates: string[];
  unlockedBadgeIds: string[];
  selectedLanguageCode: string;
  completedLessonsCount: number;
  gamesWonCount: number;
  languagesPracticed: string[];
  languageLevels: Record<string, number>;
  recentHistory: LessonHistoryEntry[];
}

export interface UserProfile {
  id: string;
  username: string;
  createdAt: string;
  progress: UserProgress;
}

export interface ProficiencyLevelInfo {
  level: number;
  cefr: string;
  title: string;
  description: string;
  minXp: number;
}
