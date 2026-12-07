import test from 'node:test';
import assert from 'node:assert/strict';
import type { LessonQuestion } from '../types/app';
import { getLanguageByCode } from '../data/worldLanguages';
import { getAlphabetSectionsForLanguage } from '../data/alphabetPacks';
import {
  filterScrambleEligibleWords,
  getCharacterReading,
  getWordCharacterReadings,
} from './scriptReadings';
import {
  calculateLevelFromXp,
  calculateLessonXp,
  createInitialProgress,
  evaluateUnlockedBadges,
  formatTimerSeconds,
  getWrongAnswerFeedback,
  scrambleWordLetters,
  selectBriefingQuestions,
  updateDailyStreak,
} from './progression';

test('calculateLevelFromXp maps XP thresholds accurately', () => {
  assert.equal(calculateLevelFromXp(0), 1);
  assert.equal(calculateLevelFromXp(149), 1);
  assert.equal(calculateLevelFromXp(150), 2);
  assert.equal(calculateLevelFromXp(400), 3);
  assert.equal(calculateLevelFromXp(800), 4);
  assert.equal(calculateLevelFromXp(1400), 5);
  assert.equal(calculateLevelFromXp(2200), 6);
});

test('calculateLessonXp includes timed and perfect bonuses', () => {
  const normal = calculateLessonXp({
    correctCount: 4,
    totalQuestions: 5,
    isTimed: false,
    level: 1,
  });
  assert.equal(normal, 4 * 15 + 10);

  const perfectTimed = calculateLessonXp({
    correctCount: 5,
    totalQuestions: 5,
    isTimed: true,
    level: 1,
  });
  assert.equal(perfectTimed, 5 * 15 + 25 + 15 + 10);
});

test('updateDailyStreak increments on consecutive days, stays idempotent same day, resets on gap', () => {
  const first = updateDailyStreak(0, null, [], '2026-12-01');
  assert.equal(first.streakCount, 1);
  assert.deepEqual(first.activeDates, ['2026-12-01']);

  const sameDay = updateDailyStreak(
    first.streakCount,
    first.lastActiveDate,
    first.activeDates,
    '2026-12-01'
  );
  assert.equal(sameDay.streakCount, 1);

  const nextDay = updateDailyStreak(
    sameDay.streakCount,
    sameDay.lastActiveDate,
    sameDay.activeDates,
    '2026-12-02'
  );
  assert.equal(nextDay.streakCount, 2);

  const afterGap = updateDailyStreak(
    nextDay.streakCount,
    nextDay.lastActiveDate,
    nextDay.activeDates,
    '2026-12-05'
  );
  assert.equal(afterGap.streakCount, 1);
});

test('evaluateUnlockedBadges unlocks level, streak, and perfect test badges', () => {
  const progress = createInitialProgress();
  progress.xp = 200;
  progress.level = 2;
  progress.streakCount = 3;
  progress.completedLessonsCount = 1;
  progress.gamesWonCount = 1;
  progress.languagesPracticed = ['en', 'de', 'ja'];

  const badges = evaluateUnlockedBadges(progress, { accuracyPercent: 100 });
  const ids = badges.map((b) => b.id);
  assert.ok(ids.includes('ilk_adim'));
  assert.ok(ids.includes('seviye_2'));
  assert.ok(ids.includes('seri_3'));
  assert.ok(ids.includes('kusursuz_test'));
  assert.ok(ids.includes('zeki_oyuncu'));
  assert.ok(ids.includes('dunya_gezgini'));
});

test('formatTimerSeconds formats MM:SS cleanly', () => {
  assert.equal(formatTimerSeconds(0), '00:00');
  assert.equal(formatTimerSeconds(65), '01:05');
  assert.equal(formatTimerSeconds(1500), '25:00');
});

test('scrambleWordLetters preserves multiset and changes letter order when possible', () => {
  const scrambled = scrambleWordLetters('Merhaba', 3);
  assert.equal(scrambled.length, 7);
  assert.notEqual(scrambled.join(''), 'Merhaba');
  assert.equal(
    [...scrambled].sort().join(''),
    [...'Merhaba'].sort().join('')
  );
});

test('selectBriefingQuestions returns unique preview items up to maxItems', () => {
  const mkQuestion = (id: string, targetPhrase: string): LessonQuestion => ({
    id,
    prompt: `"${targetPhrase}" ne demek?`,
    targetPhrase,
    options: ['Günaydın', 'İyi geceler', 'Teşekkürler', 'Hoşça kal'],
    correctIndex: 0,
    owlTip: 'Sabah selamı.',
    explanation: `${targetPhrase} günaydın demektir.`,
    category: 'kelime',
  });

  const list = [
    mkQuestion('1', 'Good morning'),
    mkQuestion('2', 'good morning'),
    mkQuestion('3', 'Thank you'),
    mkQuestion('4', 'Library'),
    mkQuestion('5', 'Wisdom'),
    mkQuestion('6', 'Journey'),
  ];

  const preview = selectBriefingQuestions(list, 3);
  assert.equal(preview.length, 3);
  assert.deepEqual(
    preview.map((q) => q.targetPhrase),
    ['Good morning', 'Thank you', 'Library']
  );
});

test('getWrongAnswerFeedback returns specific wrong reason or deterministic fallback', () => {
  const qWithReasons: LessonQuestion = {
    id: 'q1',
    prompt: '"Library" ne demek?',
    targetPhrase: 'Library',
    options: ['Hastane', 'Kütüphane', 'Eczane', 'Park'],
    correctIndex: 1,
    owlTip: 'Kitap okunan yer.',
    explanation: '"Library" kütüphane demektir.',
    wrongExplanations: [
      'Hastane "Hospital" demektir; "Library" ise kitapların bulunduğu kütüphanedir.',
      'Doğru! "Library" kütüphane demektir.',
      'Eczane "Pharmacy" demektir.',
      'Park "Park" demektir.',
    ],
    category: 'kelime',
  };

  assert.equal(
    getWrongAnswerFeedback(qWithReasons, 0),
    'Hastane "Hospital" demektir; "Library" ise kitapların bulunduğu kütüphanedir.'
  );

  const qWithoutReasons: LessonQuestion = {
    ...qWithReasons,
    wrongExplanations: undefined,
  };
  const fallback = getWrongAnswerFeedback(qWithoutReasons, 2);
  assert.ok(fallback.includes('Eczane'));
  assert.ok(fallback.includes('Kütüphane'));

  const timeoutMsg = getWrongAnswerFeedback(qWithoutReasons, null);
  assert.ok(timeoutMsg.includes('Süre dolduğu için'));
});

test('getWordCharacterReadings resolves Japanese Hiragana, Kanji, and Korean Hangul readings', () => {
  assert.equal(getCharacterReading('こ', 'ja'), 'ko');
  assert.equal(getCharacterReading('ん', 'ja'), 'n');
  assert.equal(getCharacterReading('知', 'ja'), 'chi');
  assert.equal(getCharacterReading('안', 'ko'), 'an');
  assert.equal(getCharacterReading('녕', 'ko'), 'nyeong');

  const jaReadings = getWordCharacterReadings('ふくろう', 'ja');
  assert.deepEqual(
    jaReadings.map((r) => r.reading),
    ['fu', 'ku', 'ro', 'u']
  );

  const explicitReadings = getWordCharacterReadings('こんにちは', 'ja', ['ko', 'n', 'ni', 'chi', 'wa']);
  assert.equal(explicitReadings[4].reading, 'wa');
});

test('filterScrambleEligibleWords avoids 1-char words when multi-char words exist', () => {
  const words = [
    { id: '1', targetWord: '星', turkishMeaning: 'Yıldız', owlHint: 'Yıldız' },
    { id: '2', targetWord: 'さくら', turkishMeaning: 'Kiraz çiçeği', owlHint: 'Çiçek' },
    { id: '3', targetWord: 'みず', turkishMeaning: 'Su', owlHint: 'Su' },
    { id: '4', targetWord: 'ふくろう', turkishMeaning: 'Baykuş', owlHint: 'Baykuş' },
  ];
  const filtered = filterScrambleEligibleWords(words);
  assert.equal(filtered.length, 3);
  assert.ok(filtered.every((w) => Array.from(w.targetWord).length >= 2));
});

test('getAlphabetSectionsForLanguage provides Japanese Hiragana, Katakana, and Kanji sections', () => {
  const ja = getLanguageByCode('ja');
  const sections = getAlphabetSectionsForLanguage(ja);
  assert.equal(sections.length, 3);
  assert.ok(sections[0].items.length >= 40);
  assert.equal(sections[0].items[0].char, 'あ');
  assert.equal(sections[0].items[0].reading, 'a');
});
