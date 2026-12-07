import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, X, XCircle } from 'lucide-react';
import { getLanguageByCode } from '../data/worldLanguages';
import type {
  AnsweredQuestionRecord,
  LessonConfig,
  LessonQuestion,
} from '../types/app';
import { formatTimerSeconds, getWrongAnswerFeedback } from '../utils/progression';
import { OwlMascot } from './OwlMascot';

interface LessonArenaViewProps {
  config: LessonConfig;
  questions: LessonQuestion[];
  submitting: boolean;
  onExit: () => void;
  onFinish: (params: {
    records: AnsweredQuestionRecord[];
    durationSeconds: number;
    timedOut: boolean;
  }) => void;
}

export function LessonArenaView({
  config,
  questions,
  submitting,
  onExit,
  onFinish,
}: LessonArenaViewProps) {
  const language = getLanguageByCode(config.languageCode);
  const totalSeconds = config.timerMinutes * 60;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [records, setRecords] = useState<AnsweredQuestionRecord[]>([]);
  const [secondsLeft, setSecondsLeft] = useState<number>(totalSeconds);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  const finishedRef = useRef(false);
  const recordsRef = useRef(records);
  recordsRef.current = records;
  const elapsedRef = useRef(elapsedSeconds);
  elapsedRef.current = elapsedSeconds;

  useEffect(() => {
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (config.isTimed) {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            if (!finishedRef.current) {
              finishedRef.current = true;
              const answeredIds = new Set(
                recordsRef.current.map((r) => r.question.id)
              );
              const remainingUnanswered: AnsweredQuestionRecord[] = questions
                .filter((q) => !answeredIds.has(q.id))
                .map((q) => ({
                  question: q,
                  selectedIndex: null,
                  isCorrect: false,
                }));
              onFinish({
                records: [...recordsRef.current, ...remainingUnanswered],
                durationSeconds: totalSeconds,
                timedOut: true,
              });
            }
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [config.isTimed, onFinish, questions, totalSeconds]);

  const currentQuestion = questions[currentIndex];
  if (!currentQuestion) return null;

  const hasAnsweredCurrent = selectedOption !== null;
  const isCurrentCorrect = selectedOption === currentQuestion.correctIndex;
  const wrongReason =
    hasAnsweredCurrent && !isCurrentCorrect
      ? getWrongAnswerFeedback(currentQuestion, selectedOption)
      : null;
  const progressPct = Math.round(((currentIndex + (hasAnsweredCurrent ? 1 : 0)) / questions.length) * 100);

  function handleSelectOption(index: number) {
    if (hasAnsweredCurrent || submitting) return;
    setSelectedOption(index);
    const isCorrect = index === currentQuestion.correctIndex;
    setRecords((prev) => [
      ...prev,
      {
        question: currentQuestion,
        selectedIndex: index,
        isCorrect,
      },
    ]);
  }

  function handleNextOrFinish() {
    if (!hasAnsweredCurrent || submitting) return;
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else if (!finishedRef.current) {
      finishedRef.current = true;
      onFinish({
        records,
        durationSeconds: elapsedRef.current,
        timedOut: false,
      });
    }
  }

  const owlGuidance = hasAnsweredCurrent
    ? isCurrentCorrect
      ? `Harika! ${currentQuestion.explanation}`
      : wrongReason ?? currentQuestion.explanation
    : currentQuestion.owlTip;

  const isLowTime = config.isTimed && secondsLeft <= 60;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Üst Ders İlerleme Çubuğu ve Süre Göstergesi */}
      <div className="bg-white border border-[#E6E2F0] rounded-2xl p-4 flex items-center gap-4">
        <button
          type="button"
          onClick={onExit}
          aria-label="Dersten çık"
          className="w-9 h-9 rounded-lg border border-[#E4DFEF] flex items-center justify-center text-[#574E6B] hover:text-[#181326] hover:bg-[#F5F3FA] shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between text-xs font-medium text-[#574E6B] mb-1.5">
            <span>
              {language.turkishName} · Seviye {config.level}
            </span>
            <span className="tabular-nums font-semibold text-[#181326]">
              Soru {currentIndex + 1} / {questions.length}
            </span>
          </div>
          <div className="h-2.5 bg-[#EFEBF8] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#6D3FC7] rounded-full transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {config.isTimed ? (
          <div
            className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold tabular-nums flex items-center gap-1.5 shrink-0 ${
              isLowTime
                ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                : 'bg-[#F8F7FB] border-[#E4DFEF] text-[#181326]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{formatTimerSeconds(secondsLeft)}</span>
          </div>
        ) : (
          <div className="px-3 py-1.5 rounded-xl bg-[#F8F7FB] border border-[#E4DFEF] text-xs font-medium text-[#574E6B] shrink-0">
            Süresiz
          </div>
        )}
      </div>

      {/* Mor Baykuş Rehber Mesajı */}
      <OwlMascot
        size="sm"
        mood={hasAnsweredCurrent ? (isCurrentCorrect ? 'celebrate' : 'encourage') : 'guide'}
        title={hasAnsweredCurrent ? 'Baykuş Değerlendirmesi' : 'Baykuş İpucu'}
        message={owlGuidance}
      />

      {/* Soru Kartı */}
      <div className="bg-white border border-[#E6E2F0] rounded-3xl p-6 sm:p-8">
        <p className="text-xs font-semibold text-[#6D3FC7] mb-2">
          {currentQuestion.category === 'kelime'
            ? 'Kelime Bilgisi'
            : currentQuestion.category === 'dilbilgisi'
              ? 'Cümle & Dilbilgisi'
              : currentQuestion.category === 'ifade'
                ? 'Günlük İfade'
                : 'Kültür & Kullanım'}
        </p>

        <h2 className="font-display text-lg sm:text-xl font-bold text-[#181326]">
          {currentQuestion.prompt}
        </h2>

        <div className="mt-4 p-5 rounded-2xl bg-[#F8F7FB] border border-[#E8E4F3]">
          <p
            dir={language.rtl ? 'rtl' : 'ltr'}
            className="font-display text-2xl sm:text-3xl font-bold text-[#181326] tracking-tight"
          >
            {currentQuestion.targetPhrase}
          </p>
          {currentQuestion.romanization && (
            <p className="text-sm text-[#574E6B] mt-1.5 font-mono">
              Okunuş: {currentQuestion.romanization}
            </p>
          )}
        </div>

        {/* Seçenekler */}
        <div className="mt-6 grid grid-cols-1 gap-3">
          {currentQuestion.options.map((opt, idx) => {
            const isSelected = selectedOption === idx;
            const isCorrectOption = idx === currentQuestion.correctIndex;

            let styleClass =
              'bg-white border-[#DFD9EC] hover:border-[#6D3FC7] hover:bg-[#FAF8FE] text-[#181326]';
            if (hasAnsweredCurrent) {
              if (isCorrectOption) {
                styleClass =
                  'bg-[#ECFDF5] border-[#10B981] text-[#065F46] font-semibold';
              } else if (isSelected && !isCorrectOption) {
                styleClass =
                  'bg-[#FEF2F2] border-[#EF4444] text-[#991B1B]';
              } else {
                styleClass =
                  'bg-[#F8F7FB] border-[#E8E4F3] text-[#7D7494]';
              }
            }

            return (
              <button
                key={`${currentQuestion.id}-opt-${idx}`}
                type="button"
                disabled={hasAnsweredCurrent}
                onClick={() => handleSelectOption(idx)}
                className={`w-full min-h-[52px] px-4 py-3.5 rounded-xl border text-left text-sm sm:text-[15px] transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${styleClass}`}
              >
                <span className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[#F2EFF8] text-[#4B435E] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <span>{opt}</span>
                </span>

                {hasAnsweredCurrent && isCorrectOption && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669] shrink-0">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    Doğru
                  </span>
                )}
                {hasAnsweredCurrent && isSelected && !isCorrectOption && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] shrink-0">
                    <XCircle className="w-4 h-4" aria-hidden="true" />
                    Seçimin
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {hasAnsweredCurrent && !isCurrentCorrect && wrongReason && (
          <div
            role="status"
            className="mt-5 p-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] space-y-1"
          >
            <p className="text-xs font-bold text-[#991B1B]">
              Neden Yanlış?
            </p>
            <p className="text-sm text-[#7F1D1D] leading-relaxed">
              {wrongReason}
            </p>
          </div>
        )}

        {/* Devam Butonu */}
        {hasAnsweredCurrent && (
          <div className="mt-6 pt-5 border-t border-[#EEEAF7] flex items-center justify-between gap-4">
            <div className="text-sm font-semibold">
              {isCurrentCorrect ? (
                <span className="text-[#059669]">Doğru yanıt!</span>
              ) : (
                <span className="text-[#DC2626]">
                  Doğru cevap: {currentQuestion.options[currentQuestion.correctIndex]}
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={handleNextOrFinish}
              className="px-5 py-2.5 bg-[#6D3FC7] hover:bg-[#5B32AC] disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>
                {submitting
                  ? 'Rapor Hazırlanıyor...'
                  : currentIndex + 1 < questions.length
                    ? 'Sonraki Soru'
                    : 'Başarı Raporunu Gör'}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
