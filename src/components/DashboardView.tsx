import { ArrowRight, Check, Flame, Gamepad2, Globe, Languages, LogOut, Trophy } from 'lucide-react';
import { getLanguageByCode, WORLD_LANGUAGES } from '../data/worldLanguages';
import type { UserProfile } from '../types/app';
import {
  BADGE_CATALOG,
  getLocalIsoDate,
  getXpProgressInCurrentLevel,
  PROFICIENCY_LEVELS,
} from '../utils/progression';
import { BadgeIcon } from './BadgeIcon';
import { OwlMascot } from './OwlMascot';

interface DashboardViewProps {
  user: UserProfile;
  onStartLesson: () => void;
  onOpenAlphabet: () => void;
  onOpenLanguages: () => void;
  onOpenGames: () => void;
  onOpenBadges: () => void;
  onLogout: () => void;
}

function getLast7Days(): Array<{ iso: string; label: string }> {
  const days = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  const result: Array<{ iso: string; label: string }> = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const dt = new Date(today);
    dt.setDate(today.getDate() - i);
    result.push({
      iso: getLocalIsoDate(dt),
      label: days[dt.getDay()],
    });
  }
  return result;
}

export function DashboardView({
  user,
  onStartLesson,
  onOpenAlphabet,
  onOpenLanguages,
  onOpenGames,
  onOpenBadges,
  onLogout,
}: DashboardViewProps) {
  const { progress } = user;
  const activeLanguage = getLanguageByCode(progress.selectedLanguageCode);
  const xpInfo = getXpProgressInCurrentLevel(progress.xp);
  const langLevelNum = progress.languageLevels[activeLanguage.code] ?? 1;
  const unlockedBadges = BADGE_CATALOG.filter((b) =>
    progress.unlockedBadgeIds.includes(b.id)
  );
  const last7Days = getLast7Days();

  const owlGreeting =
    progress.streakCount > 0
      ? `Harikasın ${user.username}! ${progress.streakCount} günlük serin devam ediyor. Bugün ${activeLanguage.turkishName} dersinde yeni kelimeler keşfetmeye hazır mısın?`
      : `Hoş geldin ${user.username}! Ben mor baykuş rehberin. Bugün ilk dersini veya zeka oyununu tamamlayarak günlük serini başlatabilirsin.`;

  return (
    <div className="space-y-8">
      {/* Üst Hero Kartı ve 7 Günlük Seri Özeti */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-white border border-[#E6E2F0] rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-medium text-[#5C5370] flex items-center gap-2">
                <span>Aktif Dil: {activeLanguage.turkishName}</span>
                <span aria-hidden="true">·</span>
                <span>{activeLanguage.nativeName}</span>
                <span aria-hidden="true">·</span>
                <span>Seviye {langLevelNum}</span>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B6180] hover:text-[#181326] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Çıkış Yap ({user.username})</span>
              </button>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#181326] mt-3 text-balance">
              {activeLanguage.turkishName} Öğrenme Yolculuğun
            </h1>

            <div className="mt-5">
              <OwlMascot
                size="lg"
                title="Mor Baykuş Rehberin"
                message={owlGreeting}
              />
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-[#EEEAF7] flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartLesson}
              className="px-5 py-3 bg-[#6D3FC7] hover:bg-[#5B32AC] text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Derse Başla</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenAlphabet}
              className="px-4 py-3 bg-[#F3EEFC] hover:bg-[#E7DDF9] text-[#4C2699] text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Languages className="w-4 h-4" aria-hidden="true" />
              <span>Harf Öğrenme</span>
            </button>

            <button
              type="button"
              onClick={onOpenGames}
              className="px-4 py-3 bg-[#F3EEFC] hover:bg-[#E7DDF9] text-[#4C2699] text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Gamepad2 className="w-4 h-4" aria-hidden="true" />
              <span>{activeLanguage.turkishName} Zeka Oyunları</span>
            </button>

            <button
              type="button"
              onClick={onOpenLanguages}
              className="px-4 py-3 bg-white hover:bg-[#F7F5FC] text-[#2B2340] border border-[#DDD6EE] text-sm font-medium rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe className="w-4 h-4" aria-hidden="true" />
              <span>Dil Değiştir ({WORLD_LANGUAGES.length} Dil)</span>
            </button>
          </div>
        </div>

        {/* Sağ Günlük Seri Kartı */}
        <div className="lg:col-span-4 bg-white border border-[#E6E2F0] rounded-3xl p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#181326]">
                Günlük Seri
              </h2>
              <Flame
                className={`w-5 h-5 ${
                  progress.streakCount > 0 ? 'text-[#EA580C]' : 'text-[#A097B5]'
                }`}
                aria-hidden="true"
              />
            </div>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="font-display text-4xl font-extrabold text-[#181326] tabular-nums">
                {progress.streakCount}
              </span>
              <span className="text-sm font-medium text-[#574E6B]">
                gün kesintisiz seri
              </span>
            </div>

            <p className="text-xs text-[#6A617F] mt-2 leading-relaxed">
              Her gün en az bir ders veya zeka oyunu tamamlayarak serini büyüt ve seri rozetlerini aç.
            </p>
          </div>

          <div className="mt-6">
            <p className="text-xs font-semibold text-[#4B435E] mb-3">
              Son 7 Günlük Takvim
            </p>
            <div className="grid grid-cols-7 gap-1.5">
              {last7Days.map((day) => {
                const isDone = progress.activeDates.includes(day.iso);
                return (
                  <div key={day.iso} className="flex flex-col items-center gap-1.5">
                    <div
                      aria-label={`${day.label}: ${isDone ? 'Tamamlandı' : 'Henüz tamamlanmadı'}`}
                      className={`w-9 h-9 rounded-xl border flex items-center justify-center text-xs font-semibold ${
                        isDone
                          ? 'bg-[#EA580C] border-[#EA580C] text-white'
                          : 'bg-[#F8F7FB] border-[#E4DFEF] text-[#9A90AE]'
                      }`}
                    >
                      {isDone ? (
                        <Check className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <span aria-hidden="true">-</span>
                      )}
                    </div>
                    <span className="text-[11px] font-medium text-[#574E6B]">
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4 Sütunlu İstatistik Şeridi */}
      <section
        aria-label="İlerleme özeti"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="bg-white border border-[#E6E2F0] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#6A617F]">Genel Seviye</p>
          <p className="font-display text-2xl font-bold text-[#181326] mt-1 tabular-nums">
            Seviye {xpInfo.currentLevel.level} · {xpInfo.currentLevel.cefr}
          </p>
          <p className="text-xs text-[#574E6B] mt-1">{xpInfo.currentLevel.title}</p>
          <div className="mt-3 h-2 bg-[#EFEBF8] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#6D3FC7] rounded-full transition-all duration-300"
              style={{ width: `${xpInfo.progressPercent}%` }}
            />
          </div>
          <p className="text-xs text-[#6A617F] mt-1.5 tabular-nums">
            {xpInfo.nextLevel
              ? `${progress.xp} XP · Sonraki seviye için ${xpInfo.xpNeededForNext} XP`
              : `${progress.xp} XP · Maksimum seviye`}
          </p>
        </div>

        <div className="bg-white border border-[#E6E2F0] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#6A617F]">Kazanılan Rozetler</p>
          <p className="font-display text-2xl font-bold text-[#181326] mt-1 tabular-nums">
            {unlockedBadges.length} / {BADGE_CATALOG.length}
          </p>
          <p className="text-xs text-[#574E6B] mt-1">
            Seviye atladıkça ve seri yaptıkça yeni rozetler açılır
          </p>
          <button
            type="button"
            onClick={onOpenBadges}
            className="mt-3 text-xs font-semibold text-[#6D3FC7] hover:underline cursor-pointer"
          >
            Tüm Rozetleri İncele
          </button>
        </div>

        <div className="bg-white border border-[#E6E2F0] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#6A617F]">Tamamlanan Etkinlik</p>
          <p className="font-display text-2xl font-bold text-[#181326] mt-1 tabular-nums">
            {progress.completedLessonsCount} Ders · {progress.gamesWonCount} Oyun
          </p>
          <p className="text-xs text-[#574E6B] mt-1">
            Her derste 5, 10 veya 15 soruluk süreli/süresiz pratik
          </p>
        </div>

        <div className="bg-white border border-[#E6E2F0] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#6A617F]">Dünya Dilleri</p>
          <p className="font-display text-2xl font-bold text-[#181326] mt-1 tabular-nums">
            {progress.languagesPracticed.length} / {WORLD_LANGUAGES.length}
          </p>
          <p className="text-xs text-[#574E6B] mt-1">
            7 kıta ve bölgeden tüm dünya dilleri hazır
          </p>
          <button
            type="button"
            onClick={onOpenLanguages}
            className="mt-3 text-xs font-semibold text-[#6D3FC7] hover:underline cursor-pointer"
          >
            Dilleri Keşfet
          </button>
        </div>
      </section>

      {/* Seviye Seviye Yolculuk ve Son Rozetler */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E6E2F0] rounded-3xl p-6 sm:p-7">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#181326]">
                Seviye Seviye Dil Yolculuğu
              </h2>
              <p className="text-xs text-[#574E6B] mt-0.5">
                Her yeni seviye daha zengin kelime ve cümlelerle birlikte özel bir rozet kazandırır.
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#EFEBF7]">
            {PROFICIENCY_LEVELS.map((tier) => {
              const reached = progress.level >= tier.level;
              const isCurrent = progress.level === tier.level;
              return (
                <div
                  key={tier.level}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-display text-sm font-bold shrink-0 tabular-nums ${
                        reached
                          ? 'bg-[#6D3FC7] text-white'
                          : 'bg-[#F3F0F9] text-[#7D7494]'
                      }`}
                    >
                      {tier.cefr}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#181326] truncate">
                        Seviye {tier.level} · {tier.title}
                      </p>
                      <p className="text-xs text-[#574E6B] truncate">
                        {tier.description}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        isCurrent
                          ? 'text-[#6D3FC7]'
                          : reached
                            ? 'text-[#059669]'
                            : 'text-[#8C83A3]'
                      }`}
                    >
                      {isCurrent
                        ? 'Mevcut Seviyen'
                        : reached
                          ? 'Tamamlandı'
                          : `${tier.minXp} XP`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E6E2F0] rounded-3xl p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-[#181326]">
                Rozet Vitrini
              </h2>
              <Trophy className="w-5 h-5 text-[#6D3FC7]" aria-hidden="true" />
            </div>

            {unlockedBadges.length === 0 ? (
              <div className="p-5 rounded-2xl bg-[#F8F7FB] border border-[#E6E2F0] text-center">
                <p className="text-sm font-medium text-[#2B2340]">
                  Henüz rozet kazanılmadı
                </p>
                <p className="text-xs text-[#574E6B] mt-1 leading-relaxed">
                  İlk dersini tamamla veya bir zeka oyunu kazanarak ilk rozetini vitrine ekle.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {unlockedBadges.slice(0, 4).map((badge) => (
                  <div
                    key={badge.id}
                    className="flex items-center gap-3.5 p-3 rounded-2xl bg-[#F9F8FC] border border-[#ECE8F5]"
                  >
                    <BadgeIcon badge={badge} unlocked size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#181326] truncate">
                        {badge.title}
                      </p>
                      <p className="text-xs text-[#574E6B] truncate">
                        {badge.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenBadges}
            className="mt-5 w-full py-2.5 px-4 bg-[#F3EEFC] hover:bg-[#E7DDF9] text-[#4C2699] text-sm font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Tüm Rozet Koleksiyonunu Gör ({unlockedBadges.length}/{BADGE_CATALOG.length})
          </button>
        </div>
      </section>
    </div>
  );
}
