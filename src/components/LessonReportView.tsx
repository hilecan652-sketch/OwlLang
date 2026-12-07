import { ArrowRight, CheckCircle2, Flame, Gamepad2, RotateCcw, Trophy, XCircle } from 'lucide-react';
import type { LessonReport } from '../types/app';
import { formatTimerSeconds, getWrongAnswerFeedback } from '../utils/progression';
import { BadgeIcon } from './BadgeIcon';
import { OwlMascot } from './OwlMascot';

interface LessonReportViewProps {
  report: LessonReport;
  onRepeatLesson: () => void;
  onOpenGames: () => void;
  onBackDashboard: () => void;
}

export function LessonReportView({
  report,
  onRepeatLesson,
  onOpenGames,
  onBackDashboard,
}: LessonReportViewProps) {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white border border-[#E6E2F0] rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#5C5370]">
              {report.languageName} · Seviye {report.level}
              {report.timedOut ? ' · Süre Doldu' : ''}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#181326] mt-1">
              Ders Sonu Başarı Raporun
            </h1>
          </div>
          <div className="text-right">
            <span className="font-display text-3xl font-extrabold text-[#6D3FC7] tabular-nums">
              %{report.accuracyPercent}
            </span>
            <p className="text-xs text-[#574E6B]">Genel Başarı</p>
          </div>
        </div>

        <OwlMascot
          size="md"
          mood="celebrate"
          title="Baykuşun Ders Raporu Yorumu"
          message={report.owlVerdict}
        />

        {/* Özet KPI Kutuları */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-4 rounded-2xl bg-[#F8F7FB] border border-[#E6E2F0]">
            <p className="text-xs text-[#6A617F]">Doğru / Yanlış</p>
            <p className="font-display text-xl font-bold text-[#181326] mt-1 tabular-nums">
              {report.correctCount} / {report.wrongCount}
            </p>
            <p className="text-[11px] text-[#574E6B] tabular-nums">
              Toplam {report.totalQuestions} soru
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F7FB] border border-[#E6E2F0]">
            <p className="text-xs text-[#6A617F]">Kazanılan Puan</p>
            <p className="font-display text-xl font-bold text-[#6D3FC7] mt-1 tabular-nums">
              +{report.xpEarned} XP
            </p>
            <p className="text-[11px] text-[#574E6B] tabular-nums">
              Seviye {report.newLevel}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F7FB] border border-[#E6E2F0]">
            <p className="text-xs text-[#6A617F]">Geçen Süre</p>
            <p className="font-display text-xl font-bold text-[#181326] mt-1 font-mono tabular-nums">
              {formatTimerSeconds(report.durationSeconds)}
            </p>
            <p className="text-[11px] text-[#574E6B]">Dakika : Saniye</p>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F7FB] border border-[#E6E2F0]">
            <p className="text-xs text-[#6A617F]">Günlük Seri</p>
            <p className="font-display text-xl font-bold text-[#EA580C] mt-1 inline-flex items-center gap-1.5 tabular-nums">
              <Flame className="w-5 h-5" aria-hidden="true" />
              <span>{report.streakAfter} Gün</span>
            </p>
            <p className="text-[11px] text-[#574E6B]">Bugün kaydedildi</p>
          </div>
        </div>

        {/* Seviye Atlama & Yeni Rozetler */}
        {(report.leveledUp || report.newlyUnlockedBadges.length > 0) && (
          <div className="p-5 rounded-2xl bg-[#F4F0FA] border border-[#DED4F4] space-y-4">
            <div className="flex items-center gap-2 text-[#5B32AC]">
              <Trophy className="w-5 h-5" aria-hidden="true" />
              <h2 className="font-display text-base font-bold">
                {report.leveledUp
                  ? `Tebrikler! Seviye ${report.previousLevel} → Seviye ${report.newLevel} oldun!`
                  : 'Yeni Rozet Kazandın!'}
              </h2>
            </div>

            {report.newlyUnlockedBadges.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {report.newlyUnlockedBadges.map((badge) => (
                  <div
                    key={badge.id}
                    className="flex items-center gap-3 p-3 bg-white border border-[#E4DCF5] rounded-xl"
                  >
                    <BadgeIcon badge={badge} unlocked size="sm" />
                    <div>
                      <p className="text-sm font-bold text-[#181326]">
                        {badge.title}
                      </p>
                      <p className="text-xs text-[#574E6B]">
                        {badge.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Aksiyon Butonları */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onRepeatLesson}
            className="px-5 py-3 bg-[#6D3FC7] hover:bg-[#5B32AC] text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Yeni Ders Başlat</span>
          </button>

          <button
            type="button"
            onClick={onOpenGames}
            className="px-4 py-3 bg-[#F3EEFC] hover:bg-[#E7DDF9] text-[#4C2699] text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <Gamepad2 className="w-4 h-4" aria-hidden="true" />
            <span>{report.languageName} Zeka Oyununa Geç</span>
          </button>

          <button
            type="button"
            onClick={onBackDashboard}
            className="px-4 py-3 bg-white hover:bg-[#F7F5FC] text-[#2B2340] border border-[#DDD6EE] text-sm font-medium rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Ana Sayfaya Dön</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Soru Bazlı Gözden Geçirme */}
      <div className="bg-white border border-[#E6E2F0] rounded-3xl p-6 sm:p-7">
        <h2 className="font-display text-lg font-bold text-[#181326] mb-4">
          Soru Bazlı İnceleme
        </h2>

        <div className="divide-y divide-[#EFEBF7]">
          {report.records.map((rec, idx) => (
            <div key={`${rec.question.id}-${idx}`} className="py-4 first:pt-0 last:pb-0">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-[#6A617F] tabular-nums">
                    Soru {idx + 1} · {rec.question.targetPhrase}
                  </p>
                  <p className="text-sm font-semibold text-[#181326] mt-0.5">
                    {rec.question.prompt}
                  </p>
                </div>

                {rec.isCorrect ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669] shrink-0">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    Doğru
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] shrink-0">
                    <XCircle className="w-4 h-4" aria-hidden="true" />
                    Yanlış
                  </span>
                )}
              </div>

              <div className="mt-2 text-xs text-[#4B435E] space-y-1.5">
                {!rec.isCorrect && (
                  <>
                    <p>
                      Senin cevabın:{' '}
                      <span className="font-semibold text-[#B91C1C]">
                        {rec.selectedIndex !== null
                          ? rec.question.options[rec.selectedIndex]
                          : 'Boş (süre doldu)'}
                      </span>{' '}
                      · Doğru cevap:{' '}
                      <span className="font-semibold text-[#059669]">
                        {rec.question.options[rec.question.correctIndex]}
                      </span>
                    </p>
                    <p className="text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3 py-2 leading-relaxed">
                      <span className="font-semibold">Neden yanlış? </span>
                      {getWrongAnswerFeedback(rec.question, rec.selectedIndex)}
                    </p>
                  </>
                )}
                <p className="text-[#574E6B]">{rec.question.explanation}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
