import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Brain,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  HelpCircle,
  Languages,
  LayoutGrid,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Wand2,
  Zap,
} from 'lucide-react';
import { getLanguageByCode } from '../data/worldLanguages';
import {
  completeBrainGameRequest,
  generateBrainGameWords,
} from '../services/api';
import type {
  BadgeDefinition,
  BrainGameMode,
  BrainGameWordItem,
  UserProgress,
} from '../types/app';
import {
  containsNonLatinScript,
  filterScrambleEligibleWords,
  getWordCharacterReadings,
} from '../utils/scriptReadings';
import { BadgeIcon } from './BadgeIcon';
import { OwlMascot } from './OwlMascot';

interface BrainGamesViewProps {
  languageCode: string;
  userLevel: number;
  onChangeLanguage: () => void;
  onOpenAlphabet: () => void;
  onProgressUpdated: (progress: UserProgress) => void;
}

type GameScreenState = 'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY';

interface MemoryCard {
  uid: string;
  pairId: string;
  label: string;
  sublabel?: string;
  kind: 'target' | 'turkish';
}

interface ScrambleTile {
  char: string;
  reading: string | null;
  origIndex: number;
}

interface GameCatalogItem {
  mode: BrainGameMode;
  title: string;
  scopeLabel: string;
  description: string;
}

const GAME_CATALOG: GameCatalogItem[] = [
  {
    mode: 'memory',
    title: 'Kelime Hafıza Kartları',
    scopeLabel: '6 Çift · 12 Kart',
    description:
      'Kapalı kartları açarak hedef dildeki kelimeleri (ve okunuşlarını) doğru Türkçe anlamlarıyla eşleştir.',
  },
  {
    mode: 'scramble',
    title: 'Harf Avı (Kelime Kur)',
    scopeLabel: '5 Kelime Bulmacası',
    description:
      'Karışık harflerin altındaki okunuş ipuçlarından yararlanarak harfleri doğru sıraya diz.',
  },
  {
    mode: 'speed',
    title: 'Hızlı Anlam Eşleştirme',
    scopeLabel: '5 Hızlı Eşleştirme',
    description:
      'Soldaki yabancı kelimeyi ve okunuşunu incele, sağ sütundaki doğru Türkçe karşılığıyla eşleştir.',
  },
];

function buildScrambledTiles(
  word: BrainGameWordItem,
  languageCode: string,
  seed: number
): ScrambleTile[] {
  const tokenPairs = getWordCharacterReadings(
    word.targetWord,
    languageCode,
    word.charReadings
  ).map((item, idx) => ({
    char: item.char,
    reading: item.reading,
    origIndex: idx,
  }));

  if (tokenPairs.length <= 1) return tokenPairs;
  const arr = [...tokenPairs];
  let s = seed + arr.length * 17;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.map((t) => t.char).join('') === tokenPairs.map((t) => t.char).join('')) {
    [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
  }
  return arr;
}

export function BrainGamesView({
  languageCode,
  userLevel,
  onChangeLanguage,
  onOpenAlphabet,
  onProgressUpdated,
}: BrainGamesViewProps) {
  const language = getLanguageByCode(languageCode);
  const isNonLatinLanguage = containsNonLatinScript(language.greeting);

  const [gameState, setGameState] = useState<GameScreenState>('TITLE_MENU');
  const [mode, setMode] = useState<BrainGameMode>('memory');
  const [words, setWords] = useState<BrainGameWordItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [preferAi, setPreferAi] = useState(false);
  const [showReadings, setShowReadings] = useState(true);

  const [roundSummary, setRoundSummary] = useState<{
    mode: BrainGameMode;
    statLabel: string;
    xpEarned: number | null;
    badges: BadgeDefinition[];
  } | null>(null);

  // Memory state
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [memoryMoves, setMemoryMoves] = useState(0);
  const [memoryLocked, setMemoryLocked] = useState(false);

  // Scramble state
  const [scrambleIdx, setScrambleIdx] = useState(0);
  const [scrambleSeedOffset, setScrambleSeedOffset] = useState(0);
  const [pickedTileIndices, setPickedTileIndices] = useState<number[]>([]);
  const [scrambleSolvedCount, setScrambleSolvedCount] = useState(0);
  const [scrambleFeedback, setScrambleFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showScrambleHint, setShowScrambleHint] = useState(false);

  // Speed match state
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const [speedMatchedIds, setSpeedMatchedIds] = useState<string[]>([]);
  const [speedCombo, setSpeedCombo] = useState(0);
  const [speedMistakes, setSpeedMistakes] = useState(0);

  const loadWords = useCallback(
    async (useAi: boolean) => {
      setLoading(true);
      setError(null);
      setRoundSummary(null);
      try {
        const res = await generateBrainGameWords({
          languageCode,
          level: userLevel,
          preferAi: useAi,
        });
        setWords(res.words);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Oyun verisi yüklenemedi.');
        setWords([]);
      } finally {
        setLoading(false);
      }
    },
    [languageCode, userLevel]
  );

  useEffect(() => {
    void loadWords(preferAi);
  }, [loadWords, preferAi]);

  const resetRoundProgress = useCallback(() => {
    setRoundSummary(null);
    setFlippedIds([]);
    setMatchedPairIds([]);
    setMemoryMoves(0);
    setMemoryLocked(false);

    setScrambleIdx(0);
    setScrambleSeedOffset((s) => s + 1);
    setPickedTileIndices([]);
    setScrambleSolvedCount(0);
    setScrambleFeedback('idle');
    setShowScrambleHint(false);

    setSelectedTargetId(null);
    setSpeedMatchedIds([]);
    setSpeedCombo(0);
    setSpeedMistakes(0);
  }, []);

  useEffect(() => {
    setGameState('TITLE_MENU');
    resetRoundProgress();
  }, [languageCode, resetRoundProgress]);

  const memoryCards: MemoryCard[] = useMemo(() => {
    const subset = words.slice(0, 6);
    const cards: MemoryCard[] = [];
    subset.forEach((w) => {
      cards.push({
        uid: `t-${w.id}`,
        pairId: w.id,
        label: w.targetWord,
        sublabel: w.romanization,
        kind: 'target',
      });
      cards.push({
        uid: `tr-${w.id}`,
        pairId: w.id,
        label: w.turkishMeaning,
        kind: 'turkish',
      });
    });
    const arranged = [...cards];
    for (let i = arranged.length - 1; i > 0; i--) {
      const j = (i * 7 + 3) % (i + 1);
      [arranged[i], arranged[j]] = [arranged[j], arranged[i]];
    }
    return arranged;
  }, [words]);

  const speedWords = useMemo(() => words.slice(0, 5), [words]);
  const shuffledTurkishSpeed = useMemo(() => {
    const arr = [...speedWords];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = (i * 5 + 2) % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [speedWords]);

  const scrambleWords = useMemo(
    () => filterScrambleEligibleWords(words),
    [words]
  );
  const activeScrambleWord = scrambleWords[scrambleIdx] ?? null;
  const targetCharsWithReadings = useMemo(() => {
    if (!activeScrambleWord) return [];
    return getWordCharacterReadings(
      activeScrambleWord.targetWord,
      languageCode,
      activeScrambleWord.charReadings
    );
  }, [activeScrambleWord, languageCode]);

  const scrambledTiles = useMemo(() => {
    if (!activeScrambleWord) return [];
    return buildScrambledTiles(
      activeScrambleWord,
      languageCode,
      scrambleIdx + 11 + scrambleSeedOffset
    );
  }, [activeScrambleWord, languageCode, scrambleIdx, scrambleSeedOffset]);

  function startSelectedGame(chosenMode: BrainGameMode) {
    setMode(chosenMode);
    resetRoundProgress();
    setGameState('PLAYING');
  }

  function returnToTitleMenu() {
    resetRoundProgress();
    setGameState('TITLE_MENU');
  }

  async function finishRound(
    completedMode: BrainGameMode,
    score: number,
    statLabel: string
  ) {
    setRoundSummary({
      mode: completedMode,
      statLabel,
      xpEarned: null,
      badges: [],
    });
    setGameState('ROUND_SUMMARY');

    try {
      const res = await completeBrainGameRequest({
        languageCode,
        score,
      });
      onProgressUpdated(res.progress);
      setRoundSummary({
        mode: completedMode,
        statLabel,
        xpEarned: res.xpEarned,
        badges: res.newlyUnlockedBadges,
      });
    } catch {
      setRoundSummary({
        mode: completedMode,
        statLabel,
        xpEarned: Math.min(120, Math.max(25, Math.round(score))),
        badges: [],
      });
    }
  }

  // Memory card click
  function handleMemoryClick(card: MemoryCard) {
    if (memoryLocked) return;
    if (matchedPairIds.includes(card.pairId)) return;
    if (flippedIds.includes(card.uid)) return;

    const nextFlipped = [...flippedIds, card.uid];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      const nextMoves = memoryMoves + 1;
      setMemoryMoves(nextMoves);
      const first = memoryCards.find((c) => c.uid === nextFlipped[0]);
      const second = memoryCards.find((c) => c.uid === nextFlipped[1]);

      if (first && second && first.pairId === second.pairId) {
        const nextMatched = [...matchedPairIds, first.pairId];
        setMatchedPairIds(nextMatched);
        setFlippedIds([]);

        const pairGoal = Math.min(6, words.length);
        if (nextMatched.length === pairGoal) {
          const score = Math.max(35, 95 - nextMoves * 3);
          void finishRound(
            'memory',
            score,
            `${pairGoal} çifti ${nextMoves} hamlede eşleştirdin.`
          );
        }
      } else {
        setMemoryLocked(true);
        window.setTimeout(() => {
          setFlippedIds([]);
          setMemoryLocked(false);
        }, 650);
      }
    }
  }

  // Scramble evaluation helper
  function evaluatePickedScramble(nextPicked: number[]) {
    if (!activeScrambleWord) return;
    if (nextPicked.length === scrambledTiles.length) {
      const built = nextPicked.map((i) => scrambledTiles[i].char).join('');
      if (built === activeScrambleWord.targetWord) {
        setScrambleFeedback('correct');
        const nextSolved = scrambleSolvedCount + 1;
        setScrambleSolvedCount(nextSolved);
        if (scrambleIdx + 1 >= scrambleWords.length) {
          void finishRound(
            'scramble',
            75,
            `${nextSolved} / ${scrambleWords.length} kelime bulmacasını tamamladın.`
          );
        }
      } else {
        setScrambleFeedback('wrong');
      }
    }
  }

  function handlePickScrambleTile(tileIdx: number) {
    if (!activeScrambleWord || scrambleFeedback === 'correct') return;
    if (pickedTileIndices.includes(tileIdx)) return;

    const nextPicked = [...pickedTileIndices, tileIdx];
    setPickedTileIndices(nextPicked);
    setScrambleFeedback('idle');
    evaluatePickedScramble(nextPicked);
  }

  function handlePlaceNextHintLetter() {
    if (!activeScrambleWord || scrambleFeedback === 'correct') return;
    const targetChars = Array.from(activeScrambleWord.targetWord);

    // Keep any already-correct prefix, discard mismatched suffix so hint stays reliable
    let validPrefixLen = 0;
    for (let i = 0; i < pickedTileIndices.length; i++) {
      const chosenChar = scrambledTiles[pickedTileIndices[i]]?.char;
      if (chosenChar === targetChars[i]) {
        validPrefixLen++;
      } else {
        break;
      }
    }

    const cleanPrefix = pickedTileIndices.slice(0, validPrefixLen);
    if (validPrefixLen >= targetChars.length) return;

    const neededChar = targetChars[validPrefixLen];
    const usedSet = new Set(cleanPrefix);
    const matchingTileIdx = scrambledTiles.findIndex(
      (tile, idx) => !usedSet.has(idx) && tile.char === neededChar
    );

    if (matchingTileIdx === -1) return;
    const nextPicked = [...cleanPrefix, matchingTileIdx];
    setPickedTileIndices(nextPicked);
    setScrambleFeedback('idle');
    evaluatePickedScramble(nextPicked);
  }

  function handleNextScrambleWord() {
    if (scrambleIdx + 1 < scrambleWords.length) {
      setScrambleIdx((i) => i + 1);
      setPickedTileIndices([]);
      setScrambleFeedback('idle');
      setShowScrambleHint(false);
    }
  }

  // Speed Match interactions
  function handleTurkishMatchClick(pairId: string) {
    if (!selectedTargetId || speedMatchedIds.includes(pairId)) return;
    if (selectedTargetId === pairId) {
      const nextMatched = [...speedMatchedIds, pairId];
      setSpeedMatchedIds(nextMatched);
      setSpeedCombo((c) => c + 1);
      setSelectedTargetId(null);

      if (nextMatched.length === speedWords.length) {
        const score = Math.max(40, 85 - speedMistakes * 10);
        void finishRound(
          'speed',
          score,
          `${speedWords.length} kelimeyi ${speedMistakes} hata ile eşleştirdin.`
        );
      }
    } else {
      setSpeedCombo(0);
      setSpeedMistakes((m) => m + 1);
      setSelectedTargetId(null);
    }
  }

  const activeCatalog = GAME_CATALOG.find((item) => item.mode === mode) ?? GAME_CATALOG[0];

  const owlGameMessage =
    mode === 'memory'
      ? `${language.turkishName} kelimelerini altındaki okunuşları ve Türkçe anlamlarıyla eşleştir!`
      : mode === 'scramble'
        ? `Her harfin altındaki okunuş ipucuna bakarak harfleri sıraya diz. Takılırsan "Sıradaki Harfi Yerleştir" butonunu kullanabilirsin!`
        : `Soldaki ${language.turkishName} kelimeyi seç ve sağdaki doğru Türkçe anlamıyla eşleştir!`;

  return (
    <div className="space-y-6">
      {/* DURUM 1: OYUN ANA MENÜSÜ */}
      {gameState === 'TITLE_MENU' && (
        <div className="bg-white border border-[#E6E2F0] rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#5C5370] flex flex-wrap items-center gap-2">
                <span>Aktif Oyun Dili: {language.turkishName}</span>
                <span aria-hidden="true">·</span>
                <span>{language.nativeName}</span>
                <span aria-hidden="true">·</span>
                <span>Seviye {userLevel}</span>
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#181326] mt-1">
                Zeka Oyunları Ana Menüsü
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenAlphabet}
                className="px-3.5 py-2 bg-[#F3EEFC] hover:bg-[#E7DDF9] text-xs font-semibold text-[#4C2699] rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Languages className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{language.turkishName} Harflerini Öğren</span>
              </button>

              {language.hasCuratedPack && (
                <button
                  type="button"
                  onClick={() => setPreferAi((p) => !p)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                    preferAi
                      ? 'bg-[#F3EEFC] border-[#6D3FC7] text-[#4C2699]'
                      : 'bg-white border-[#DDD6EE] text-[#4B435E] hover:bg-[#F8F7FB]'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{preferAi ? 'Özgün AI Kelimeleri' : 'Yeni Kelimeler Üret'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={onChangeLanguage}
                className="px-3.5 py-2 bg-[#F8F7FB] hover:bg-[#EFEBF8] border border-[#DDD6EE] text-xs font-semibold text-[#181326] rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Dili Değiştir</span>
              </button>
            </div>
          </div>

          <OwlMascot
            size="md"
            mood="guide"
            title="Oyun Ana Menüsü · Baykuş Rehberi"
            message={`${language.turkishName} kelimeleriyle hazırlanmış 3 farklı zeka oyunundan birini seç ve hemen oynamaya başla! ${isNonLatinLanguage ? 'Harfleri tanımakta zorlanırsan oyun içinde her harfin altında okunuşunu göreceksin; istersen önce Harf Öğrenme bölümüne de göz atabilirsin.' : ''}`}
          />

          {loading && (
            <div className="p-8 rounded-2xl bg-[#F8F7FB] border border-[#E6E2F0] text-center">
              <p className="text-sm font-medium text-[#4B435E]">
                {language.turkishName} zeka oyunu kelimeleri hazırlanıyor...
              </p>
            </div>
          )}

          {!loading && error && (
            <div
              role="alert"
              className="bg-[#FEF2F2] border border-[#FECACA] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 text-[#991B1B]"
            >
              <div className="flex items-start gap-2.5 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={onChangeLanguage}
                className="px-4 py-2 bg-[#991B1B] text-white text-xs font-semibold rounded-xl cursor-pointer"
              >
                Hazır Müfredatlı Dil Seç
              </button>
            </div>
          )}

          {!loading && !error && words.length > 0 && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {GAME_CATALOG.map((item) => (
                  <div
                    key={item.mode}
                    className="p-5 rounded-3xl bg-[#FAF9FD] border border-[#E4DCF5] hover:border-[#6D3FC7] hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="w-11 h-11 rounded-2xl bg-[#EFE9FA] text-[#5B32AC] flex items-center justify-center shrink-0">
                          {item.mode === 'memory' ? (
                            <LayoutGrid className="w-5 h-5" aria-hidden="true" />
                          ) : item.mode === 'scramble' ? (
                            <Brain className="w-5 h-5" aria-hidden="true" />
                          ) : (
                            <Zap className="w-5 h-5" aria-hidden="true" />
                          )}
                        </div>
                        <span className="text-xs font-semibold text-[#5C5370] tabular-nums">
                          {item.scopeLabel}
                        </span>
                      </div>

                      <div>
                        <h2 className="font-display text-lg font-bold text-[#181326]">
                          {item.title}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#574E6B] mt-1 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => startSelectedGame(item.mode)}
                      className="w-full py-2.5 px-4 bg-[#6D3FC7] hover:bg-[#5B32AC] text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Play className="w-4 h-4" aria-hidden="true" />
                      <span>Oyunu Başlat</span>
                    </button>
                  </div>
                ))}
              </div>

              {/* Dil Odaklı Kelime & Okunuş Önizlemesi */}
              <div className="pt-3 border-t border-[#EFEBF7] space-y-2.5">
                <p className="text-xs font-semibold text-[#5C5370]">
                  {language.turkishName} Oyun Kelimelerinden Örnekler
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {words.slice(0, 4).map((w) => (
                    <div
                      key={`menu-prev-${w.id}`}
                      className="p-3.5 rounded-2xl bg-[#F8F7FB] border border-[#E8E4F3]"
                    >
                      <p
                        dir={language.rtl ? 'rtl' : 'ltr'}
                        className="font-display text-sm font-bold text-[#181326] truncate"
                      >
                        {w.targetWord}
                      </p>
                      {w.romanization && (
                        <p className="text-[11px] font-mono font-semibold text-[#6D3FC7] truncate">
                          {w.romanization}
                        </p>
                      )}
                      <p className="text-xs text-[#574E6B] truncate mt-0.5">
                        {w.turkishMeaning}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* DURUM 2: AKTİF OYUN ALANI */}
      {gameState === 'PLAYING' && (
        <>
          <div className="bg-white border border-[#E6E2F0] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={returnToTitleMenu}
                className="px-3.5 py-2 bg-[#F8F7FB] hover:bg-[#EFEBF8] border border-[#DDD6EE] text-xs font-semibold text-[#181326] rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Oyun Ana Menüsü</span>
              </button>

              <div>
                <p className="text-[11px] font-medium text-[#5C5370]">
                  {language.turkishName} · {activeCatalog.scopeLabel}
                </p>
                <h1 className="font-display text-base sm:text-lg font-bold text-[#181326]">
                  {activeCatalog.title}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {mode === 'scramble' && (
                <button
                  type="button"
                  onClick={() => setShowReadings((v) => !v)}
                  className="px-3 py-2 text-xs font-semibold text-[#4C2699] bg-[#F3EEFC] hover:bg-[#E7DDF9] rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {showReadings ? (
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{showReadings ? 'Okunuşları Gizle' : 'Okunuşları Göster'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={onOpenAlphabet}
                className="px-3 py-2 text-xs font-semibold text-[#4B435E] hover:text-[#181326] border border-[#DDD6EE] rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Languages className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Harf Öğrenme</span>
              </button>

              <button
                type="button"
                onClick={resetRoundProgress}
                className="px-3 py-2 text-xs font-semibold text-[#6D3FC7] hover:bg-[#F3EEFC] rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Turu Sıfırla</span>
              </button>
            </div>
          </div>

          <OwlMascot
            size="sm"
            title="Oyun Rehberi"
            message={owlGameMessage}
          />

          {/* 1. OYUN: KELİME HAFIZA KARTLARI */}
          {mode === 'memory' && memoryCards.length > 0 && (
            <div className="bg-white border border-[#E6E2F0] rounded-3xl p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between">
                <div className="text-xs font-semibold text-[#574E6B] flex items-center gap-3 tabular-nums">
                  <span>
                    Bulunan Çift: {matchedPairIds.length} / {Math.min(6, words.length)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Hamle: {memoryMoves}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {memoryCards.map((card) => {
                  const isMatched = matchedPairIds.includes(card.pairId);
                  const isFlipped = flippedIds.includes(card.uid) || isMatched;

                  return (
                    <button
                      key={card.uid}
                      type="button"
                      disabled={isMatched}
                      onClick={() => handleMemoryClick(card)}
                      aria-label={
                        isFlipped
                          ? `${card.label}${card.sublabel ? ` (${card.sublabel})` : ''}`
                          : 'Kapalı hafıza kartı'
                      }
                      className={`min-h-[100px] p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center cursor-pointer ${
                        isMatched
                          ? 'bg-[#ECFDF5] border-[#10B981] text-[#065F46]'
                          : isFlipped
                            ? 'bg-[#F3EEFC] border-[#6D3FC7] text-[#181326]'
                            : 'bg-[#F8F7FB] border-[#DFD9EC] hover:border-[#6D3FC7] text-[#6D3FC7]'
                      }`}
                    >
                      {isFlipped ? (
                        <>
                          <span
                            dir={card.kind === 'target' && language.rtl ? 'rtl' : 'ltr'}
                            className="font-display text-sm sm:text-base font-bold leading-snug"
                          >
                            {card.label}
                          </span>
                          {card.sublabel && (
                            <span className="text-xs font-semibold text-[#6D3FC7] mt-1 font-mono">
                              {card.sublabel}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="font-display text-xl font-bold select-none">
                          ?
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. OYUN: HARF AVI / KELİME KURMA */}
          {mode === 'scramble' && activeScrambleWord && (
            <div className="bg-white border border-[#E6E2F0] rounded-3xl p-6 sm:p-7 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#574E6B] tabular-nums">
                  Bulmaca {scrambleIdx + 1} / {scrambleWords.length} · Çözülen: {scrambleSolvedCount}
                </span>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={scrambleFeedback === 'correct'}
                    onClick={handlePlaceNextHintLetter}
                    className="text-xs font-semibold text-[#4C2699] bg-[#F3EEFC] hover:bg-[#E7DDF9] disabled:opacity-50 px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Wand2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sıradaki Harfi Yerleştir</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowScrambleHint((s) => !s)}
                    className="text-xs font-semibold text-[#6D3FC7] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{showScrambleHint ? 'İpucunu Gizle' : 'Baykuş İpucu'}</span>
                  </button>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#F8F7FB] border border-[#E6E2F0] space-y-1.5">
                <p className="text-xs text-[#6A617F]">Türkçe Anlamı</p>
                <p className="font-display text-2xl font-bold text-[#181326]">
                  {activeScrambleWord.turkishMeaning}
                </p>
                {activeScrambleWord.romanization && (
                  <p className="text-sm text-[#6D3FC7] font-mono font-semibold">
                    Okunuşu: {activeScrambleWord.romanization}
                  </p>
                )}
                {showScrambleHint && (
                  <p className="text-xs text-[#5B32AC] pt-1">
                    İpucu: {activeScrambleWord.owlHint}
                  </p>
                )}
              </div>

              {/* Yerleştirilen Harfler */}
              <div>
                <p className="text-xs font-medium text-[#574E6B] mb-2">
                  Oluşturduğun Kelime ({language.turkishName}):
                </p>
                <div
                  dir={language.rtl ? 'rtl' : 'ltr'}
                  className="min-h-[76px] p-3 rounded-2xl bg-[#FAF9FD] border border-dashed border-[#C9BBE8] flex flex-wrap items-center gap-2"
                >
                  {pickedTileIndices.length === 0 ? (
                    <span className="text-xs text-[#8C83A3]">
                      Aşağıdaki harflere sırayla tıkla (yerleştirdiğin harfe tekrar tıklayarak geri alabilirsin)...
                    </span>
                  ) : (
                    pickedTileIndices.map((tileIdx, pos) => {
                      const tile = scrambledTiles[tileIdx];
                      if (!tile) return null;
                      return (
                        <button
                          key={`picked-${pos}-${tileIdx}`}
                          type="button"
                          disabled={scrambleFeedback === 'correct'}
                          onClick={() => {
                            setPickedTileIndices((prev) =>
                              prev.filter((_, i) => i !== pos)
                            );
                            setScrambleFeedback('idle');
                          }}
                          aria-label={`${tile.char}${tile.reading ? ` (${tile.reading})` : ''} — geri al`}
                          className="min-w-[52px] min-h-[56px] px-3 py-1.5 rounded-xl bg-[#6D3FC7] text-white flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                        >
                          <span className="font-display font-bold text-lg leading-tight">
                            {tile.char === ' ' ? '␣' : tile.char}
                          </span>
                          {showReadings && tile.reading && (
                            <span className="font-mono text-[11px] font-semibold text-white/90 leading-none">
                              {tile.reading}
                            </span>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Karışık Harf Havuzu */}
              <div>
                <p className="text-xs font-medium text-[#574E6B] mb-2">
                  Harf Havuzu {showReadings ? '(Her harfin altında okunuşu yazar)' : ''}
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  {scrambledTiles.map((tile, idx) => {
                    const used = pickedTileIndices.includes(idx);
                    return (
                      <button
                        key={`pool-${idx}`}
                        type="button"
                        disabled={used || scrambleFeedback === 'correct'}
                        onClick={() => handlePickScrambleTile(idx)}
                        aria-label={`${tile.char}${tile.reading ? `, okunuşu ${tile.reading}` : ''}`}
                        className={`min-w-[56px] min-h-[60px] px-3.5 py-2 rounded-2xl border flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                          used
                            ? 'bg-[#F2EFF8] border-[#E5E0F0] text-[#B4ABC9] cursor-default opacity-50'
                            : 'bg-white border-[#D6CEE8] hover:border-[#6D3FC7] hover:-translate-y-0.5 text-[#181326]'
                        }`}
                      >
                        <span className="font-display font-bold text-xl leading-tight">
                          {tile.char === ' ' ? '␣' : tile.char}
                        </span>
                        {showReadings && tile.reading && (
                          <span
                            className={`font-mono text-[11px] font-semibold leading-none ${
                              used ? 'text-[#B4ABC9]' : 'text-[#6D3FC7]'
                            }`}
                          >
                            {tile.reading}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EFEBF7]">
                <div className="text-sm font-semibold">
                  {scrambleFeedback === 'correct' && (
                    <span className="text-[#059669] inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      Harika! Doğru kelime: {activeScrambleWord.targetWord}
                      {activeScrambleWord.romanization
                        ? ` (${activeScrambleWord.romanization})`
                        : ''}
                    </span>
                  )}
                  {scrambleFeedback === 'wrong' && (
                    <span className="text-[#DC2626] block">
                      Harf sırası tam uyuşmadı. İlk harf{' '}
                      <strong>
                        {targetCharsWithReadings[0]?.char}
                        {targetCharsWithReadings[0]?.reading
                          ? ` (${targetCharsWithReadings[0].reading})`
                          : ''}
                      </strong>{' '}
                      olmalı — harfleri geri alıp tekrar dene.
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPickedTileIndices([]);
                      setScrambleFeedback('idle');
                    }}
                    className="px-3.5 py-2 text-xs font-semibold text-[#574E6B] hover:text-[#181326] border border-[#E4DFEF] rounded-xl cursor-pointer"
                  >
                    Harfleri Geri Al
                  </button>

                  {scrambleFeedback === 'correct' &&
                    scrambleIdx + 1 < scrambleWords.length && (
                      <button
                        type="button"
                        onClick={handleNextScrambleWord}
                        className="px-4 py-2 bg-[#6D3FC7] hover:bg-[#5B32AC] text-white text-xs font-semibold rounded-xl cursor-pointer"
                      >
                        Sonraki Kelime
                      </button>
                    )}
                </div>
              </div>
            </div>
          )}

          {/* 3. OYUN: HIZLI ANLAM EŞLEŞTİRME */}
          {mode === 'speed' && speedWords.length > 0 && (
            <div className="bg-white border border-[#E6E2F0] rounded-3xl p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#574E6B] tabular-nums">
                <span>
                  Eşleşen: {speedMatchedIds.length} / {speedWords.length} · Seri Kombo: {speedCombo}x
                </span>
                <span>Hata: {speedMistakes}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-[#6A617F]">
                    {language.turkishName} Kelimeler
                  </p>
                  {speedWords.map((item) => {
                    const matched = speedMatchedIds.includes(item.id);
                    const selected = selectedTargetId === item.id;
                    return (
                      <button
                        key={`sp-t-${item.id}`}
                        type="button"
                        disabled={matched}
                        onClick={() => setSelectedTargetId(item.id)}
                        className={`w-full min-h-[58px] px-4 py-3 rounded-xl border text-left transition-colors cursor-pointer ${
                          matched
                            ? 'bg-[#ECFDF5] border-[#10B981] text-[#065F46]'
                            : selected
                              ? 'bg-[#6D3FC7] border-[#6D3FC7] text-white'
                              : 'bg-[#F8F7FB] border-[#E4DFEF] hover:border-[#6D3FC7] text-[#181326]'
                        }`}
                      >
                        <span
                          dir={language.rtl ? 'rtl' : 'ltr'}
                          className="font-display text-sm font-bold block"
                        >
                          {item.targetWord}
                        </span>
                        {item.romanization && (
                          <span
                            className={`text-xs font-mono font-semibold ${
                              selected ? 'text-white/90' : 'text-[#6D3FC7]'
                            }`}
                          >
                            Okunuş: {item.romanization}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-[#6A617F]">
                    Türkçe Karşılıkları
                  </p>
                  {shuffledTurkishSpeed.map((item) => {
                    const matched = speedMatchedIds.includes(item.id);
                    return (
                      <button
                        key={`sp-tr-${item.id}`}
                        type="button"
                        disabled={matched || !selectedTargetId}
                        onClick={() => handleTurkishMatchClick(item.id)}
                        className={`w-full min-h-[58px] px-4 py-3 rounded-xl border text-left text-sm font-semibold transition-colors cursor-pointer disabled:cursor-default ${
                          matched
                            ? 'bg-[#ECFDF5] border-[#10B981] text-[#065F46]'
                            : selectedTargetId
                              ? 'bg-white border-[#C5B7E6] hover:bg-[#F3EEFC] text-[#181326]'
                              : 'bg-white border-[#E4DFEF] text-[#6A617F]'
                        }`}
                      >
                        {item.turkishMeaning}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* DURUM 3: OYUN SONU ÖZET EKRANI */}
      {gameState === 'ROUND_SUMMARY' && roundSummary && (
        <div className="bg-white border border-[#E6E2F0] rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#5C5370]">
                {language.turkishName} · {activeCatalog.title}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#181326] mt-1">
                Oyun Tamamlandı!
              </h1>
            </div>

            <div className="flex items-center gap-2 text-[#059669] font-display text-2xl font-extrabold tabular-nums">
              <Trophy className="w-6 h-6" aria-hidden="true" />
              <span>
                {roundSummary.xpEarned !== null
                  ? `+${roundSummary.xpEarned} XP`
                  : 'XP Hesaplanıyor...'}
              </span>
            </div>
          </div>

          <OwlMascot
            size="md"
            mood="celebrate"
            title="Harika Oyun Performansı"
            message={`${roundSummary.statLabel} ${language.turkishName} kelime hafızan her turda daha da güçleniyor.`}
          />

          {roundSummary.badges.length > 0 && (
            <div className="p-4 rounded-2xl bg-[#F4F0FA] border border-[#DED4F4] space-y-3">
              <p className="text-xs font-bold text-[#5B32AC]">
                Bu Oyunda Yeni Rozet Kazandın!
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {roundSummary.badges.map((badge) => (
                  <div
                    key={badge.id}
                    className="flex items-center gap-3 p-3 bg-white border border-[#E4DCF5] rounded-xl"
                  >
                    <BadgeIcon badge={badge} unlocked size="sm" />
                    <div>
                      <p className="text-sm font-bold text-[#181326]">{badge.title}</p>
                      <p className="text-xs text-[#574E6B]">{badge.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => startSelectedGame(roundSummary.mode)}
              className="px-5 py-3 bg-[#6D3FC7] hover:bg-[#5B32AC] text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Tekrar Oyna</span>
            </button>

            <button
              type="button"
              onClick={returnToTitleMenu}
              className="px-5 py-3 bg-white hover:bg-[#F7F5FC] text-[#2B2340] border border-[#DDD6EE] text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Oyun Ana Menüsü</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
