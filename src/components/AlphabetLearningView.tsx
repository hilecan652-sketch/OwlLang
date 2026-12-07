import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Gamepad2,
  Globe,
  HelpCircle,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { getAlphabetSectionsForLanguage } from '../data/alphabetPacks';
import { getLanguageByCode } from '../data/worldLanguages';
import type { AlphabetCharacterItem } from '../types/app';
import { OwlMascot } from './OwlMascot';

interface AlphabetLearningViewProps {
  languageCode: string;
  onChangeLanguage: () => void;
  onOpenGames: () => void;
  onStartLesson: () => void;
}

type AlphabetTabMode = 'chart' | 'practice';

const SPEECH_LANG_MAP: Record<string, string> = {
  ja: 'ja-JP',
  ko: 'ko-KR',
  zh: 'zh-CN',
  ru: 'ru-RU',
  ar: 'ar-SA',
  el: 'el-GR',
  hi: 'hi-IN',
  de: 'de-DE',
  fr: 'fr-FR',
  es: 'es-ES',
  it: 'it-IT',
  en: 'en-US',
};

function buildPracticeOptions(
  target: AlphabetCharacterItem,
  pool: AlphabetCharacterItem[],
  seed: number
): string[] {
  const uniqueOthers = Array.from(
    new Set(
      pool
        .filter((p) => p.reading !== target.reading)
        .map((p) => p.reading)
    )
  );
  const distractors: string[] = [];
  for (let i = 0; i < uniqueOthers.length && distractors.length < 3; i++) {
    const idx = (seed * 3 + i * 5) % uniqueOthers.length;
    const candidate = uniqueOthers[idx];
    if (!distractors.includes(candidate)) {
      distractors.push(candidate);
    }
  }
  while (distractors.length < 3) {
    const fallback = ['ma', 'ro', 'ta', 'ni', 'su'][distractors.length] ?? 'a';
    if (fallback !== target.reading && !distractors.includes(fallback)) {
      distractors.push(fallback);
    } else {
      distractors.push(`${fallback}-`);
    }
  }
  const combined = [target.reading, ...distractors];
  const rot = seed % combined.length;
  return [...combined.slice(rot), ...combined.slice(0, rot)];
}

export function AlphabetLearningView({
  languageCode,
  onChangeLanguage,
  onOpenGames,
  onStartLesson,
}: AlphabetLearningViewProps) {
  const language = getLanguageByCode(languageCode);
  const sections = useMemo(
    () => getAlphabetSectionsForLanguage(language),
    [language]
  );

  const [tabMode, setTabMode] = useState<AlphabetTabMode>('chart');
  const [activeSectionId, setActiveSectionId] = useState<string>(
    sections[0]?.id ?? ''
  );
  const [selectedItem, setSelectedItem] = useState<AlphabetCharacterItem | null>(
    sections[0]?.items[0] ?? null
  );

  // Practice quiz state
  const [practiceRoundSeed, setPracticeRoundSeed] = useState(1);
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [practiceFinished, setPracticeFinished] = useState(false);

  useEffect(() => {
    setActiveSectionId(sections[0]?.id ?? '');
    setSelectedItem(sections[0]?.items[0] ?? null);
    setPracticeIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setPracticeFinished(false);
  }, [sections]);

  const activeSection =
    sections.find((s) => s.id === activeSectionId) ?? sections[0];
  const allItems = useMemo(
    () => sections.flatMap((s) => s.items),
    [sections]
  );

  const practiceItems = useMemo(() => {
    const source = activeSection?.items.length ? activeSection.items : allItems;
    if (source.length === 0) return [];
    const picked: AlphabetCharacterItem[] = [];
    const count = Math.min(6, source.length);
    for (let i = 0; i < count; i++) {
      const idx = (i * 5 + practiceRoundSeed * 3) % source.length;
      const item = source[idx];
      if (!picked.some((p) => p.char === item.char)) {
        picked.push(item);
      } else {
        const nextUnused = source.find((c) => !picked.some((p) => p.char === c.char));
        if (nextUnused) picked.push(nextUnused);
      }
    }
    return picked;
  }, [activeSection, allItems, practiceRoundSeed]);

  const currentPracticeItem = practiceItems[practiceIndex] ?? null;
  const practiceOptions = useMemo(() => {
    if (!currentPracticeItem) return [];
    const pool = activeSection?.items.length ? activeSection.items : allItems;
    return buildPracticeOptions(
      currentPracticeItem,
      pool,
      practiceIndex + practiceRoundSeed
    );
  }, [activeSection, allItems, currentPracticeItem, practiceIndex, practiceRoundSeed]);

  const canSpeak =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  function speakCharacter(text: string) {
    if (!canSpeak) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = SPEECH_LANG_MAP[language.code] ?? 'en-US';
      utter.rate = 0.85;
      window.speechSynthesis.speak(utter);
    } catch {
      // Sessizce yoksay
    }
  }

  function handleSelectPracticeOption(opt: string) {
    if (!currentPracticeItem || selectedOption !== null) return;
    setSelectedOption(opt);
    if (opt === currentPracticeItem.reading) {
      setCorrectCount((c) => c + 1);
    }
  }

  function handleNextPractice() {
    if (practiceIndex + 1 < practiceItems.length) {
      setPracticeIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      setPracticeFinished(true);
    }
  }

  function restartPractice() {
    setPracticeRoundSeed((s) => s + 1);
    setPracticeIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setPracticeFinished(false);
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E6E2F0] rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#5C5370] flex flex-wrap items-center gap-2">
              <span>Aktif Dil: {language.turkishName}</span>
              <span aria-hidden="true">·</span>
              <span>{language.nativeName}</span>
              <span aria-hidden="true">·</span>
              <span>Yazı Sistemi: {language.script}</span>
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#181326] mt-1">
              {language.turkishName} Harf ve Okunuş Öğrenme
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onChangeLanguage}
              className="px-3.5 py-2 bg-[#F8F7FB] hover:bg-[#EFEBF8] border border-[#DDD6EE] text-xs font-semibold text-[#181326] rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Dili Değiştir</span>
            </button>

            <button
              type="button"
              onClick={onOpenGames}
              className="px-3.5 py-2 bg-[#F3EEFC] hover:bg-[#E7DDF9] text-xs font-semibold text-[#4C2699] rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Gamepad2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Zeka Oyununa Geç</span>
            </button>
          </div>
        </div>

        <OwlMascot
          size="md"
          mood="guide"
          title="Harf ve Okunuş Rehberi"
          message={`Her harfin tam altında nasıl okunduğunu görebilirsin! Bir harfe tıklayarak Türkçe ses ipucunu ve örnek kelimesini incele, ardından "Harf Tanıma Pratiği" ile kendini sına.`}
        />

        {/* Mod Seçimi */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div
            role="tablist"
            aria-label="Harf öğrenme modları"
            className="inline-flex flex-wrap items-center gap-1.5 p-1 bg-[#F2EFF8] rounded-2xl"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tabMode === 'chart'}
              onClick={() => setTabMode('chart')}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                tabMode === 'chart'
                  ? 'bg-white text-[#181326] shadow-xs'
                  : 'text-[#5C5370] hover:text-[#181326]'
              }`}
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Harf ve Okunuş Tablosu</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={tabMode === 'practice'}
              onClick={() => setTabMode('practice')}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                tabMode === 'practice'
                  ? 'bg-white text-[#181326] shadow-xs'
                  : 'text-[#5C5370] hover:text-[#181326]'
              }`}
            >
              <HelpCircle className="w-4 h-4" aria-hidden="true" />
              <span>Harf Tanıma Pratiği</span>
            </button>
          </div>

          {sections.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {sections.map((sec) => {
                const isActive = sec.id === activeSection?.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => {
                      setActiveSectionId(sec.id);
                      setSelectedItem(sec.items[0] ?? null);
                      setPracticeIndex(0);
                      setSelectedOption(null);
                      setCorrectCount(0);
                      setPracticeFinished(false);
                    }}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#6D3FC7] border-[#6D3FC7] text-white'
                        : 'bg-white border-[#DDD6EE] text-[#4B435E] hover:bg-[#F8F7FB]'
                    }`}
                  >
                    {sec.title.split(' (')[0]}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* MOD 1: HARF VE OKUNUŞ TABLOSU */}
      {tabMode === 'chart' && activeSection && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sol: Seçili Karakter Detayı */}
          <div className="lg:col-span-4 bg-white border border-[#E6E2F0] rounded-3xl p-6 space-y-4 lg:sticky lg:top-24">
            <p className="text-xs font-semibold text-[#6D3FC7]">
              Seçili Harf / Karakter
            </p>

            {selectedItem ? (
              <>
                <div className="p-6 rounded-2xl bg-[#F8F7FB] border border-[#E8E4F3] text-center space-y-2">
                  <p
                    dir={language.rtl ? 'rtl' : 'ltr'}
                    className="font-display text-5xl font-extrabold text-[#181326] leading-none"
                  >
                    {selectedItem.char}
                  </p>
                  <p className="font-mono text-lg font-bold text-[#6D3FC7]">
                    Okunuşu: {selectedItem.reading}
                  </p>

                  {canSpeak && (
                    <button
                      type="button"
                      onClick={() => speakCharacter(selectedItem.char)}
                      className="mt-2 px-3.5 py-1.5 bg-white hover:bg-[#F3EEFC] border border-[#DDD6EE] text-xs font-semibold text-[#4C2699] rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Telaffuzu Dinle</span>
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#5C5370]">
                    Ses İpucu
                  </p>
                  <p className="text-sm text-[#181326] leading-relaxed">
                    {selectedItem.soundTip}
                  </p>
                </div>

                {selectedItem.exampleWord && (
                  <div className="p-4 rounded-2xl bg-[#FAF9FD] border border-[#EAE4F5] space-y-1">
                    <p className="text-[11px] font-semibold text-[#6D3FC7]">
                      Örnek Kelime
                    </p>
                    <p
                      dir={language.rtl ? 'rtl' : 'ltr'}
                      className="font-display text-lg font-bold text-[#181326]"
                    >
                      {selectedItem.exampleWord}
                    </p>
                    {selectedItem.exampleReading && (
                      <p className="text-xs font-mono text-[#574E6B]">
                        Okunuşu: {selectedItem.exampleReading}
                      </p>
                    )}
                    {selectedItem.exampleMeaning && (
                      <p className="text-xs text-[#4B435E]">
                        Anlamı: {selectedItem.exampleMeaning}
                      </p>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={onStartLesson}
                  className="w-full py-2.5 px-4 bg-[#6D3FC7] hover:bg-[#5B32AC] text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Bu Dilde Derse Başla</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </>
            ) : (
              <p className="text-sm text-[#574E6B]">
                İncelemek için sağdaki harflerden birine tıkla.
              </p>
            )}
          </div>

          {/* Sağ: Altında Okunuşu Yazan Harf Kartları */}
          <div className="lg:col-span-8 bg-white border border-[#E6E2F0] rounded-3xl p-6 sm:p-7 space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold text-[#181326]">
                {activeSection.title}
              </h2>
              <p className="text-sm text-[#574E6B] mt-1">
                {activeSection.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-3">
              {activeSection.items.map((item, idx) => {
                const isSelected = selectedItem?.char === item.char;
                return (
                  <button
                    key={`${activeSection.id}-${item.char}-${idx}`}
                    type="button"
                    onClick={() => {
                      setSelectedItem(item);
                      speakCharacter(item.char);
                    }}
                    aria-label={`${item.char}, okunuşu ${item.reading}`}
                    className={`min-h-[84px] p-3 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#F3EEFC] border-[#6D3FC7] ring-2 ring-[#6D3FC7]/15'
                        : 'bg-[#FAF9FD] border-[#E4DFEF] hover:border-[#6D3FC7] hover:bg-white'
                    }`}
                  >
                    <span
                      dir={language.rtl ? 'rtl' : 'ltr'}
                      className="font-display text-2xl font-bold text-[#181326] leading-tight"
                    >
                      {item.char}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#6D3FC7]">
                      {item.reading}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MOD 2: HARF TANIMA PRATİĞİ */}
      {tabMode === 'practice' && (
        <div className="max-w-2xl mx-auto bg-white border border-[#E6E2F0] rounded-3xl p-6 sm:p-8 space-y-6">
          {!practiceFinished && currentPracticeItem ? (
            <>
              <div className="flex items-center justify-between text-xs font-semibold text-[#574E6B] tabular-nums">
                <span>
                  {activeSection?.title.split(' (')[0]} · Alıştırma {practiceIndex + 1} /{' '}
                  {practiceItems.length}
                </span>
                <span>Doğru: {correctCount}</span>
              </div>

              <div className="p-8 rounded-2xl bg-[#F8F7FB] border border-[#E8E4F3] text-center space-y-2">
                <p className="text-xs font-semibold text-[#6D3FC7]">
                  Bu karakter nasıl okunur?
                </p>
                <p
                  dir={language.rtl ? 'rtl' : 'ltr'}
                  className="font-display text-6xl font-extrabold text-[#181326] py-2"
                >
                  {currentPracticeItem.char}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {practiceOptions.map((opt) => {
                  const isChosen = selectedOption === opt;
                  const isCorrectOpt = opt === currentPracticeItem.reading;
                  const answered = selectedOption !== null;

                  let btnClass =
                    'bg-white border-[#DFD9EC] hover:border-[#6D3FC7] hover:bg-[#FAF8FE] text-[#181326]';
                  if (answered) {
                    if (isCorrectOpt) {
                      btnClass =
                        'bg-[#ECFDF5] border-[#10B981] text-[#065F46] font-bold';
                    } else if (isChosen) {
                      btnClass =
                        'bg-[#FEF2F2] border-[#EF4444] text-[#991B1B]';
                    } else {
                      btnClass =
                        'bg-[#F8F7FB] border-[#E8E4F3] text-[#7D7494]';
                    }
                  }

                  return (
                    <button
                      key={`prac-${opt}`}
                      type="button"
                      disabled={answered}
                      onClick={() => handleSelectPracticeOption(opt)}
                      className={`min-h-[54px] px-4 py-3 rounded-xl border font-mono text-base font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:cursor-default ${btnClass}`}
                    >
                      <span>{opt}</span>
                      {answered && isCorrectOpt && (
                        <CheckCircle2 className="w-4 h-4 text-[#059669]" aria-hidden="true" />
                      )}
                      {answered && isChosen && !isCorrectOpt && (
                        <XCircle className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div className="space-y-4">
                  <div
                    role="status"
                    className={`p-4 rounded-2xl border text-sm ${
                      selectedOption === currentPracticeItem.reading
                        ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                        : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                    }`}
                  >
                    <p className="font-bold">
                      {selectedOption === currentPracticeItem.reading
                        ? `Doğru! "${currentPracticeItem.char}" karakteri "${currentPracticeItem.reading}" okunur.`
                        : `Neden Yanlış? Seçtiğin "${selectedOption}" başka bir karaktere aittir; "${currentPracticeItem.char}" karakteri "${currentPracticeItem.reading}" şeklinde okunur.`}
                    </p>
                    <p className="mt-1 text-xs opacity-90">
                      {currentPracticeItem.soundTip}
                    </p>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextPractice}
                      className="px-5 py-2.5 bg-[#6D3FC7] hover:bg-[#5B32AC] text-white text-sm font-semibold rounded-xl inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>
                        {practiceIndex + 1 < practiceItems.length
                          ? 'Sonraki Karakter'
                          : 'Sonucu Gör'}
                      </span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center space-y-5 py-4">
              <h2 className="font-display text-2xl font-bold text-[#181326]">
                Harf Alıştırması Tamamlandı!
              </h2>
              <p className="text-base text-[#4B435E] tabular-nums">
                {practiceItems.length} karakterden{' '}
                <strong className="text-[#6D3FC7]">{correctCount}</strong> tanesini doğru tanıdın.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={restartPractice}
                  className="px-5 py-2.5 bg-[#6D3FC7] hover:bg-[#5B32AC] text-white text-sm font-semibold rounded-xl inline-flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Yeni Alıştırma Başlat</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenGames}
                  className="px-5 py-2.5 bg-[#F3EEFC] hover:bg-[#E7DDF9] text-[#4C2699] text-sm font-semibold rounded-xl inline-flex items-center gap-2 cursor-pointer"
                >
                  <Gamepad2 className="w-4 h-4" aria-hidden="true" />
                  <span>Zeka Oyunlarına Geç</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
