import { ArrowLeft, ArrowRight, BookOpen, Clock } from 'lucide-react';
import { getLanguageByCode } from '../data/worldLanguages';
import type { LessonConfig, LessonQuestion } from '../types/app';
import { getLevelInfo, selectBriefingQuestions } from '../utils/progression';
import { OwlMascot } from './OwlMascot';

interface LessonBriefingViewProps {
  config: LessonConfig;
  questions: LessonQuestion[];
  onBack: () => void;
  onStartTest: () => void;
}

export function LessonBriefingView({
  config,
  questions,
  onBack,
  onStartTest,
}: LessonBriefingViewProps) {
  const language = getLanguageByCode(config.languageCode);
  const levelInfo = getLevelInfo(config.level);
  const previewItems = selectBriefingQuestions(questions, 4);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#574E6B] hover:text-[#181326] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Ders Ayarlarına Dön</span>
        </button>

        <div className="text-xs font-medium text-[#5C5370] flex items-center gap-2 tabular-nums">
          <span>{language.turkishName}</span>
          <span aria-hidden="true">·</span>
          <span>
            Seviye {levelInfo.level} ({levelInfo.cefr})
          </span>
          <span aria-hidden="true">·</span>
          <span>{config.questionCount} Soru</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            {config.isTimed ? `${config.timerMinutes} dk Süreli` : 'Süresiz'}
          </span>
        </div>
      </div>

      <OwlMascot
        size="md"
        mood="guide"
        title="Test Öncesi Ön Bilgi · Şu Bu Demek"
        message={`Teste başlamadan önce ${language.turkishName} dersinde karşına çıkacak birkaç temel ifadeye birlikte bakalım. Hazır olduğunda "Testi Başlat" butonuna tıkla${config.isTimed ? '; süren testi başlattığında işleyecek' : ''}.`}
      />

      <div className="bg-white border border-[#E6E2F0] rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#181326] flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#6D3FC7]" aria-hidden="true" />
              <span>Kısa Öğrenme Kartları</span>
            </h1>
            <p className="text-sm text-[#574E6B] mt-1">
              Bu derste sorulacak ifadelerden {previewItems.length} tanesinin anlamını önceden incele.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {previewItems.map((item, idx) => {
            const correctMeaning = item.options[item.correctIndex] ?? '';
            return (
              <div
                key={`brief-${item.id}-${idx}`}
                className="p-4 rounded-2xl bg-[#F8F7FB] border border-[#E8E4F3] flex flex-col justify-between gap-2.5"
              >
                <div>
                  <p className="text-[11px] font-semibold text-[#6D3FC7] tabular-nums">
                    Ön Bilgi {idx + 1}
                  </p>
                  <p
                    dir={language.rtl ? 'rtl' : 'ltr'}
                    className="font-display text-lg font-bold text-[#181326] mt-1"
                  >
                    {item.targetPhrase}
                  </p>
                  {item.romanization && (
                    <p className="text-xs font-mono text-[#574E6B] mt-0.5">
                      Okunuş: {item.romanization}
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-[#E6E2F0] space-y-1">
                  <p className="text-xs font-semibold text-[#065F46]">
                    Şu demek → <span className="text-[#181326]">{correctMeaning}</span>
                  </p>
                  <p className="text-xs text-[#574E6B] leading-relaxed">
                    {item.owlTip}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-3 border-t border-[#EFEBF7] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-3 bg-white hover:bg-[#F7F5FC] text-[#2B2340] border border-[#DDD6EE] text-sm font-medium rounded-xl transition-colors cursor-pointer"
          >
            Ayarlara Dön
          </button>

          <button
            type="button"
            onClick={onStartTest}
            className="px-6 py-3 bg-[#6D3FC7] hover:bg-[#5B32AC] text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <span>Testi Başlat</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
