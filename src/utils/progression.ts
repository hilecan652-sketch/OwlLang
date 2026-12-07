import type {
  AnsweredQuestionRecord,
  BadgeDefinition,
  LessonQuestion,
  LessonReport,
  ProficiencyLevelInfo,
  UserProgress,
} from '../types/app';

export const PROFICIENCY_LEVELS: ProficiencyLevelInfo[] = [
  {
    level: 1,
    cefr: 'A1',
    title: 'Başlangıç Yavrusu',
    description: 'Temel selamlaşmalar, günlük kelimeler ve ilk cümleler',
    minXp: 0,
  },
  {
    level: 2,
    cefr: 'A2',
    title: 'Kaşif Baykuş',
    description: 'Sayılar, aile, zaman ifadeleri ve basit diyaloglar',
    minXp: 150,
  },
  {
    level: 3,
    cefr: 'B1',
    title: 'Orman Gezgini',
    description: 'Seyahat, yemek kültürü, fiil çekimleri ve günlük konuşma',
    minXp: 400,
  },
  {
    level: 4,
    cefr: 'B2',
    title: 'Bilge Kanat',
    description: 'İş hayatı, bağlaçlar, fikir ifade etme ve akıcı metinler',
    minXp: 800,
  },
  {
    level: 5,
    cefr: 'C1',
    title: 'Akademik Üstat',
    description: 'Deyimler, soyut kavramlar ve ileri dilbilgisi yapıları',
    minXp: 1400,
  },
  {
    level: 6,
    cefr: 'C2',
    title: 'Efsanevi Bilge',
    description: 'Edebiyat, atasözleri ve ana dil düzeyinde incelikler',
    minXp: 2200,
  },
];

export const BADGE_CATALOG: BadgeDefinition[] = [
  {
    id: 'ilk_adim',
    title: 'İlk Kanat Çırpışı',
    description: 'İlk dil dersini başarıyla tamamladın.',
    requirementText: '1 ders tamamla',
    category: 'lesson',
    accentHex: '#7C4DFF',
  },
  {
    id: 'seviye_2',
    title: 'Kaşif Baykuş Rozeti',
    description: 'Seviye 2 (A2) aşamasına yükselerek temel ifadeleri fethettin.',
    requirementText: 'Seviye 2’ye ulaş',
    category: 'level',
    accentHex: '#6D3FC7',
  },
  {
    id: 'seviye_3',
    title: 'Orman Gezgini Rozeti',
    description: 'Seviye 3 (B1) aşamasına ulaşıp günlük diyaloglarda ustalaştın.',
    requirementText: 'Seviye 3’e ulaş',
    category: 'level',
    accentHex: '#0EA5E9',
  },
  {
    id: 'seviye_4',
    title: 'Bilge Kanat Rozeti',
    description: 'Seviye 4 (B2) ile akıcı ve karmaşık cümleler kurabiliyorsun.',
    requirementText: 'Seviye 4’e ulaş',
    category: 'level',
    accentHex: '#10B981',
  },
  {
    id: 'seviye_5',
    title: 'Akademik Üstat Rozeti',
    description: 'Seviye 5 (C1) düzeyinde deyim ve ileri yapılara hakimsin.',
    requirementText: 'Seviye 5’e ulaş',
    category: 'level',
    accentHex: '#D97706',
  },
  {
    id: 'seviye_6',
    title: 'Altın Baykuş Tacı',
    description: 'En yüksek aşama olan Seviye 6 (C2) ustalığına eriştin.',
    requirementText: 'Seviye 6’ya ulaş',
    category: 'level',
    accentHex: '#B45309',
  },
  {
    id: 'seri_3',
    title: '3 Günlük Kararlılık',
    description: 'Üst üste 3 gün pratik yaparak serini ateşledin.',
    requirementText: '3 günlük seri yap',
    category: 'streak',
    accentHex: '#EA580C',
  },
  {
    id: 'seri_7',
    title: 'Haftalık Seri Ustası',
    description: 'Tam 7 gün kesintisiz çalışarak alışkanlık kazandın.',
    requirementText: '7 günlük seri yap',
    category: 'streak',
    accentHex: '#DC2626',
  },
  {
    id: 'kusursuz_test',
    title: 'Keskin Göz',
    description: 'Bir dersteki tüm soruları sıfır hatayla yanıtladın.',
    requirementText: 'Bir testte %100 başarı',
    category: 'lesson',
    accentHex: '#059669',
  },
  {
    id: 'zeki_oyuncu',
    title: 'Zeka Kıvılcımı',
    description: 'İlk dile özel zeka oyununu başarıyla bitirdin.',
    requirementText: '1 zeka oyunu kazan',
    category: 'game',
    accentHex: '#2563EB',
  },
  {
    id: 'oyun_ustasi',
    title: 'Bulmaca Şampiyonu',
    description: 'Toplam 5 zeka oyunu kazanarak hafızanı kanıtladın.',
    requirementText: '5 zeka oyunu kazan',
    category: 'game',
    accentHex: '#4F46E5',
  },
  {
    id: 'dunya_gezgini',
    title: 'Dünya Gezgini',
    description: 'En az 3 farklı dünya dilinde pratik yaptın.',
    requirementText: '3 farklı dil çalış',
    category: 'polyglot',
    accentHex: '#9333EA',
  },
];

export function calculateLevelFromXp(xp: number): number {
  let currentLevel = 1;
  for (const tier of PROFICIENCY_LEVELS) {
    if (xp >= tier.minXp) {
      currentLevel = tier.level;
    }
  }
  return currentLevel;
}

export function getLevelInfo(level: number): ProficiencyLevelInfo {
  return (
    PROFICIENCY_LEVELS.find((l) => l.level === level) ??
    PROFICIENCY_LEVELS[0]
  );
}

export function getXpProgressInCurrentLevel(xp: number): {
  currentLevel: ProficiencyLevelInfo;
  nextLevel: ProficiencyLevelInfo | null;
  progressPercent: number;
  xpIntoLevel: number;
  xpNeededForNext: number;
} {
  const levelNum = calculateLevelFromXp(xp);
  const currentLevel = getLevelInfo(levelNum);
  const nextLevel =
    PROFICIENCY_LEVELS.find((l) => l.level === levelNum + 1) ?? null;

  if (!nextLevel) {
    return {
      currentLevel,
      nextLevel: null,
      progressPercent: 100,
      xpIntoLevel: xp - currentLevel.minXp,
      xpNeededForNext: 0,
    };
  }

  const span = nextLevel.minXp - currentLevel.minXp;
  const xpIntoLevel = Math.max(0, xp - currentLevel.minXp);
  const progressPercent = Math.min(100, Math.round((xpIntoLevel / span) * 100));

  return {
    currentLevel,
    nextLevel,
    progressPercent,
    xpIntoLevel,
    xpNeededForNext: Math.max(0, nextLevel.minXp - xp),
  };
}

export function calculateLessonXp(params: {
  correctCount: number;
  totalQuestions: number;
  isTimed: boolean;
  level: number;
}): number {
  const { correctCount, totalQuestions, isTimed, level } = params;
  const basePerCorrect = 15 + (level - 1) * 3;
  const accuracy = totalQuestions > 0 ? correctCount / totalQuestions : 0;
  const perfectBonus = accuracy === 1 && totalQuestions >= 5 ? 25 : 0;
  const timedBonus = isTimed && correctCount > 0 ? 15 : 0;
  const completionXp = 10;
  return correctCount * basePerCorrect + perfectBonus + timedBonus + completionXp;
}

export function getLocalIsoDate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getPreviousIsoDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  return getLocalIsoDate(dt);
}

export function updateDailyStreak(
  currentStreak: number,
  lastActiveDate: string | null,
  activeDates: string[],
  todayIso: string = getLocalIsoDate()
): {
  streakCount: number;
  lastActiveDate: string;
  activeDates: string[];
} {
  const updatedDates = activeDates.includes(todayIso)
    ? [...activeDates]
    : [...activeDates, todayIso].slice(-60);

  if (lastActiveDate === todayIso) {
    return {
      streakCount: Math.max(1, currentStreak),
      lastActiveDate: todayIso,
      activeDates: updatedDates,
    };
  }

  const yesterdayIso = getPreviousIsoDate(todayIso);
  if (lastActiveDate === yesterdayIso) {
    return {
      streakCount: currentStreak + 1,
      lastActiveDate: todayIso,
      activeDates: updatedDates,
    };
  }

  return {
    streakCount: 1,
    lastActiveDate: todayIso,
    activeDates: updatedDates,
  };
}

export function evaluateUnlockedBadges(
  progress: UserProgress,
  context?: { accuracyPercent?: number }
): BadgeDefinition[] {
  const already = new Set(progress.unlockedBadgeIds);
  const newlyUnlocked: BadgeDefinition[] = [];

  const check = (id: string, condition: boolean) => {
    if (condition && !already.has(id)) {
      const def = BADGE_CATALOG.find((b) => b.id === id);
      if (def) {
        newlyUnlocked.push(def);
        already.add(id);
      }
    }
  };

  check('ilk_adim', progress.completedLessonsCount >= 1);
  check('seviye_2', progress.level >= 2);
  check('seviye_3', progress.level >= 3);
  check('seviye_4', progress.level >= 4);
  check('seviye_5', progress.level >= 5);
  check('seviye_6', progress.level >= 6);
  check('seri_3', progress.streakCount >= 3);
  check('seri_7', progress.streakCount >= 7);
  check('kusursuz_test', (context?.accuracyPercent ?? 0) === 100);
  check('zeki_oyuncu', progress.gamesWonCount >= 1);
  check('oyun_ustasi', progress.gamesWonCount >= 5);
  check('dunya_gezgini', progress.languagesPracticed.length >= 3);

  return newlyUnlocked;
}

export function getOwlVerdict(accuracyPercent: number, leveledUp: boolean): string {
  if (leveledUp) {
    return 'Muhteşem! Yeni bir seviyeye kanat açtın ve rozet koleksiyonunu güçlendirdin.';
  }
  if (accuracyPercent === 100) {
    return 'Kusursuz bir performans! Her soruyu tam isabetle çözdün, seninle gurur duyuyorum.';
  }
  if (accuracyPercent >= 80) {
    return 'Harika bir ders çıkardın! Küçük pürüzleri de gözden geçirince tamamen ustalaşacaksın.';
  }
  if (accuracyPercent >= 50) {
    return 'Güzel bir ilerleme! Yanlış yaptığın kelimeleri tekrar ederek bir sonraki turda çok daha iyi olacaksın.';
  }
  return 'Endişelenme, her bilge baykuş ilk uçuşunda pratik yapar! Yanlışlarına göz atıp tekrar deneyelim.';
}

export function buildLessonReport(params: {
  languageCode: string;
  languageName: string;
  level: number;
  records: AnsweredQuestionRecord[];
  durationSeconds: number;
  isTimed: boolean;
  timedOut: boolean;
  previousProgress: UserProgress;
  xpEarned: number;
  newLevel: number;
  streakAfter: number;
  newlyUnlockedBadges: BadgeDefinition[];
}): LessonReport {
  const totalQuestions = params.records.length;
  const correctCount = params.records.filter((r) => r.isCorrect).length;
  const wrongCount = totalQuestions - correctCount;
  const accuracyPercent =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const leveledUp = params.newLevel > params.previousProgress.level;

  return {
    languageCode: params.languageCode,
    languageName: params.languageName,
    level: params.level,
    totalQuestions,
    correctCount,
    wrongCount,
    accuracyPercent,
    xpEarned: params.xpEarned,
    durationSeconds: params.durationSeconds,
    timedOut: params.timedOut,
    previousLevel: params.previousProgress.level,
    newLevel: params.newLevel,
    leveledUp,
    streakBefore: params.previousProgress.streakCount,
    streakAfter: params.streakAfter,
    newlyUnlockedBadges: params.newlyUnlockedBadges,
    owlVerdict: getOwlVerdict(accuracyPercent, leveledUp),
    records: params.records,
  };
}

export function formatTimerSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function scrambleWordLetters(word: string, seed = 7): string[] {
  const chars = Array.from(word.trim());
  if (chars.length <= 1) return chars;
  const arr = [...chars];
  // Deterministic Fisher-Yates using linear congruential generator
  let s = seed + chars.length * 13;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Ensure order differs from original when possible
  if (arr.join('') === chars.join('') && new Set(chars).size > 1) {
    [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
  }
  return arr;
}

export function selectBriefingQuestions(
  questions: LessonQuestion[],
  maxItems = 4
): LessonQuestion[] {
  if (!Array.isArray(questions) || questions.length === 0 || maxItems <= 0) {
    return [];
  }
  const seenPhrases = new Set<string>();
  const picked: LessonQuestion[] = [];
  for (const q of questions) {
    const key = q.targetPhrase.trim().toLowerCase();
    if (!seenPhrases.has(key)) {
      seenPhrases.add(key);
      picked.push(q);
      if (picked.length >= maxItems) break;
    }
  }
  return picked;
}

export function getWrongAnswerFeedback(
  question: LessonQuestion,
  selectedIndex: number | null
): string {
  const correctAnswer = question.options[question.correctIndex] ?? '';
  const romNote = question.romanization ? ` (${question.romanization})` : '';

  if (selectedIndex === null || selectedIndex < 0 || selectedIndex >= question.options.length) {
    return `Süre dolduğu için bu soru boş kaldı. "${question.targetPhrase}"${romNote} ifadesinin doğru anlamı "${correctAnswer}" demektir.`;
  }

  if (selectedIndex === question.correctIndex) {
    return question.explanation;
  }

  const specific = question.wrongExplanations?.[selectedIndex];
  if (typeof specific === 'string' && specific.trim().length > 0) {
    return specific.trim();
  }

  const selectedOption = question.options[selectedIndex];
  return `Seçtiğin "${selectedOption}" anlamı farklı bir sözcüğü ifade eder; "${question.targetPhrase}"${romNote} ise Türkçe'de "${correctAnswer}" demektir.`;
}

export function createInitialProgress(): UserProgress {
  return {
    xp: 0,
    level: 1,
    streakCount: 0,
    lastActiveDate: null,
    activeDates: [],
    unlockedBadgeIds: [],
    selectedLanguageCode: 'en',
    completedLessonsCount: 0,
    gamesWonCount: 0,
    languagesPracticed: [],
    languageLevels: {},
    recentHistory: [],
  };
}
