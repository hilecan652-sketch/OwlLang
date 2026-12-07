import { useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, Clock, Infinity as InfinityIcon, Sparkles } from 'lucide-react';
import { getLanguageByCode } from '../data/worldLanguages';
import type {
  LessonConfig,
  QuestionCountOption,
  TimerMinutesOption,
} from '../types/app';
import { PROFICIENCY_LEVELS } from '../utils/progression';
import { OwlMascot } from './OwlMascot';

interface LessonSetupViewProps {
  languageCode: string;
  defaultLevel: number;
  loading: boolean;
  error: string | null;
  onBack: () => void;
  onChangeLanguage: () => void;
  onStart: (config: LessonConfig, preferAi: boolean) => void;
}

const QUESTION_COUNTS: QuestionCountOption[] = [5, 10, 15];
const TIMER_OPTIONS: TimerMinutesOption[] = [5, 10, 15, 20, 25];

export function LessonSetupView({
  languageCode,
  defaultLevel,
  loading,
  error,
  onBack,
  onChangeLanguage,
  onStart,
}: LessonSetupViewProps) {
  const language = getLanguageByCode(languageCode);
  const [level, setLevel] = useState<number>(Math.min(6, Math.max(1, defaultLevel)));
  const [questionCount, setQuestionCount] = useState<QuestionCountOption>(5);
  const [isTimed, setIsTimed] = useState<boolean>(false);
  const [timerMinutes, setTimerMinutes] = useState<TimerMinutesOption>(10);
  const [preferAi, setPreferAi] = useState<boolean>(false);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#574E6B] hover:text-[#181326] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Ana Sayfaya Dön</span>
        </button>

        <button
          type="button"
          onClick={onChangeLanguage}
          className="text-xs font-semibold text-[#6D3FC7] hover:underline cursor-pointer"
        >
          Farklı Dil Seç ({language.turkishName})
        </button>
      </div>

      <div className="bg-white border border-[#E6E2F0] rounded-3xl p-6 sm:p-8 space-y-7">
        <div>
          <div className="text-xs font-medium text-[#5C5370] flex items-center gap-2">
            <span>{language.turkishName}</span>
            <span aria-hidden="true">·</span>
            <span>{language.nativeName}</span>
            <span aria-hidden="true">·</span>
            <span>{language.script}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#181326] mt-1">
            Ders Tercihlerini Belirle
          </h1>
        </div>

        <OwlMascot
          size="md"
          title="Mor Baykuş Soruyor"
          message={`Harika! ${language.turkishName} dersine başlamadan önce bana söyle: Bu derste kaç soru çözmek istiyorsun ve süreli mi yoksa süresiz mi çalışalım?`}
        />

        {/* 1. Seviye Seçimi */}
        <div>
          <p className="text-sm font-semibold text-[#181326] mb-3">
            1. Hangi seviyede soru çözelim?
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {PROFICIENCY_LEVELS.map((tier) => {
              const active = level === tier.level;
              return (
                <button
                  key={tier.level}
                  type="button"
                  onClick={() => setLevel(tier.level)}
                  className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F3EEFC] border-[#6D3FC7] text-[#181326]'
                      : 'bg-white border-[#E4DFEF] hover:border-[#C5B7E6] text-[#4B435E]'
                  }`}
                >
                  <p className="font-display text-xs font-bold text-[#6D3FC7] tabular-nums">
                    Seviye {tier.level} · {tier.cefr}
                  </p>
                  <p className="text-xs font-semibold text-[#181326] mt-0.5 truncate">
                    {tier.title}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Soru Sayısı */}
        <div>
          <p className="text-sm font-semibold text-[#181326] mb-3">
            2. Bu derste kaç soru çözmek istiyorsun?
          </p>
          <div className="grid grid-cols-3 gap-3">
            {QUESTION_COUNTS.map((count) => {
              const active = questionCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => setQuestionCount(count)}
                  className={`py-3.5 px-4 rounded-xl border text-center transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#6D3FC7] border-[#6D3FC7] text-white'
                      : 'bg-[#F8F7FB] border-[#E4DFEF] text-[#181326] hover:bg-[#EFEBF8]'
                  }`}
                >
                  <span className="font-display text-xl font-bold tabular-nums block">
                    {count}
                  </span>
                  <span
                    className={`text-xs ${
                      active ? 'text-white/90' : 'text-[#574E6B]'
                    }`}
                  >
                    Soru
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Süreli mi Süresiz mi? */}
        <div className="space-y-4">
          <p className="text-sm font-semibold text-[#181326]">
            3. Süreli mi, süresiz mi olsun?
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setIsTimed(false)}
              className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-colors cursor-pointer ${
                !isTimed
                  ? 'bg-[#F3EEFC] border-[#6D3FC7]'
                  : 'bg-white border-[#E4DFEF] hover:border-[#C5B7E6]'
              }`}
            >
              <InfinityIcon
                className={`w-5 h-5 shrink-0 mt-0.5 ${
                  !isTimed ? 'text-[#6D3FC7]' : 'text-[#6A617F]'
                }`}
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-[#181326]">
                  Süresiz Mod
                </p>
                <p className="text-xs text-[#574E6B] mt-0.5">
                  Zaman baskısı olmadan baykuş ipuçlarıyla rahatça öğren.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setIsTimed(true)}
              className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-colors cursor-pointer ${
                isTimed
                  ? 'bg-[#F3EEFC] border-[#6D3FC7]'
                  : 'bg-white border-[#E4DFEF] hover:border-[#C5B7E6]'
              }`}
            >
              <Clock
                className={`w-5 h-5 shrink-0 mt-0.5 ${
                  isTimed ? 'text-[#6D3FC7]' : 'text-[#6A617F]'
                }`}
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-[#181326]">
                  Süreli Mod (+15 Bonus XP)
                </p>
                <p className="text-xs text-[#574E6B] mt-0.5">
                  5 ile 25 dakika arası süre seçerek hızını test et.
                </p>
              </div>
            </button>
          </div>

          {isTimed && (
            <div className="p-4 rounded-2xl bg-[#F8F7FB] border border-[#E6E2F0]">
              <p className="text-xs font-semibold text-[#4B435E] mb-2.5">
                Süre Seçeneğini Belirle:
              </p>
              <div className="grid grid-cols-5 gap-2">
                {TIMER_OPTIONS.map((mins) => {
                  const active = timerMinutes === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setTimerMinutes(mins)}
                      className={`py-2.5 px-2 rounded-xl border text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#6D3FC7] border-[#6D3FC7] text-white'
                          : 'bg-white border-[#DDD6EE] text-[#181326] hover:bg-[#EFEBF8]'
                      }`}
                    >
                      {mins} dk
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Opsiyonel: Hazır Müfredat vs Dinamik Soru Üretimi */}
        {language.hasCuratedPack && (
          <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#F8F7FB] border border-[#E6E2F0]">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-[#6D3FC7] shrink-0" aria-hidden="true" />
              <span className="text-xs text-[#4B435E]">
                Bu dil için hazır ders paketi mevcut. İstersen yeni özgün sorular da üretebilirsin.
              </span>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#181326] shrink-0 cursor-pointer">
              <input
                type="checkbox"
                checked={preferAi}
                onChange={(e) => setPreferAi(e.target.checked)}
                className="w-4 h-4 accent-[#6D3FC7]"
              />
              <span>Özgün Sorular Üret</span>
            </label>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 p-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-sm"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={onChangeLanguage}
              className="text-xs font-semibold underline shrink-0 cursor-pointer"
            >
              Dil Seç
            </button>
          </div>
        )}

        <div className="pt-2 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-3 text-sm font-medium text-[#574E6B] hover:text-[#181326] cursor-pointer"
          >
            Vazgeç
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() =>
              onStart(
                {
                  languageCode,
                  level,
                  questionCount,
                  isTimed,
                  timerMinutes,
                },
                preferAi
              )
            }
            className="px-6 py-3 bg-[#6D3FC7] hover:bg-[#5B32AC] disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <span>{loading ? 'Sorular Hazırlanıyor...' : 'Dersi Başlat'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
