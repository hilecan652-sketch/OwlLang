import { LogOut, Trophy } from 'lucide-react';
import { getLanguageByCode } from '../data/worldLanguages';
import type { UserProfile } from '../types/app';
import { BADGE_CATALOG, getXpProgressInCurrentLevel } from '../utils/progression';
import { BadgeIcon } from './BadgeIcon';
import { OwlMascot } from './OwlMascot';

interface BadgesViewProps {
  user: UserProfile;
  onLogout: () => void;
}

export function BadgesView({ user, onLogout }: BadgesViewProps) {
  const { progress } = user;
  const xpInfo = getXpProgressInCurrentLevel(progress.xp);
  const unlockedCount = BADGE_CATALOG.filter((b) =>
    progress.unlockedBadgeIds.includes(b.id)
  ).length;

  return (
    <div className="space-y-8">
      <div className="bg-white border border-[#E6E2F0] rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="text-xs font-medium text-[#5C5370] flex items-center gap-2">
            <span>{user.username}</span>
            <span aria-hidden="true">·</span>
            <span>Seviye {xpInfo.currentLevel.level} ({xpInfo.currentLevel.cefr})</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{progress.xp} XP</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#181326]">
            Rozet Koleksiyonu ve Başarı Geçmişi
          </h1>
          <p className="text-sm text-[#574E6B] max-w-xl">
            Seviye atladıkça, günlük serini sürdürdükçe, kusursuz testler çözdükçe ve zeka oyunları kazandıkça yeni rozetler açılır.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <OwlMascot
            size="sm"
            mood="celebrate"
            title="Başarı Durumu"
            message={`${unlockedCount} / ${BADGE_CATALOG.length} rozet açıldı. Her yeni seviye koleksiyonunu büyütür!`}
          />
          <button
            type="button"
            onClick={onLogout}
            className="px-4 py-2.5 bg-white hover:bg-[#FEF2F2] text-[#991B1B] border border-[#E6E2F0] hover:border-[#FECACA] text-xs font-semibold rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Çıkış Yap</span>
          </button>
        </div>
      </div>

      {/* Tüm Rozetler Grid */}
      <section aria-label="Tüm rozetler">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-bold text-[#181326]">
            Tüm Rozetler ({unlockedCount} / {BADGE_CATALOG.length})
          </h2>
          <Trophy className="w-5 h-5 text-[#6D3FC7]" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BADGE_CATALOG.map((badge) => {
            const unlocked = progress.unlockedBadgeIds.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-2xl p-5 border flex items-start gap-4 ${
                  unlocked
                    ? 'bg-white border-[#D9CEF2]'
                    : 'bg-[#F5F3FA] border-[#E6E2F0] opacity-80'
                }`}
              >
                <BadgeIcon badge={badge} unlocked={unlocked} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-[#181326]">
                      {badge.title}
                    </h3>
                    <span
                      className={`text-[11px] font-semibold shrink-0 ${
                        unlocked ? 'text-[#059669]' : 'text-[#776D8C]'
                      }`}
                    >
                      {unlocked ? 'Kazanıldı' : 'Kilitli'}
                    </span>
                  </div>
                  <p className="text-xs text-[#574E6B] mt-1 leading-relaxed">
                    {badge.description}
                  </p>
                  <p className="text-[11px] font-medium text-[#6D3FC7] mt-2">
                    Koşul: {badge.requirementText}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Son Ders ve Oyun Geçmişi */}
      <section className="bg-white border border-[#E6E2F0] rounded-3xl p-6 sm:p-7">
        <h2 className="font-display text-lg font-bold text-[#181326] mb-4">
          Son Ders ve Oyun Etkinlikleri
        </h2>

        {progress.recentHistory.length === 0 ? (
          <p className="text-sm text-[#574E6B]">
            Henüz tamamlanmış bir ders veya zeka oyunu kaydı bulunmuyor.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#ECE8F5] text-xs text-[#6A617F]">
                  <th className="py-2.5 pr-4 font-semibold">Tür</th>
                  <th className="py-2.5 pr-4 font-semibold">Dil</th>
                  <th className="py-2.5 pr-4 font-semibold">Seviye</th>
                  <th className="py-2.5 pr-4 font-semibold">Başarı</th>
                  <th className="py-2.5 font-semibold text-right">Kazanılan XP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F0F9] tabular-nums">
                {progress.recentHistory.map((item) => {
                  const lang = getLanguageByCode(item.languageCode);
                  return (
                    <tr key={item.id}>
                      <td className="py-3 pr-4 font-medium text-[#181326]">
                        {item.kind === 'ders' ? 'Dil Dersi' : 'Zeka Oyunu'}
                      </td>
                      <td className="py-3 pr-4 text-[#4B435E]">
                        {lang.turkishName}
                      </td>
                      <td className="py-3 pr-4 text-[#4B435E]">
                        Seviye {item.level}
                      </td>
                      <td className="py-3 pr-4 text-[#059669] font-semibold">
                        %{item.accuracyPercent}
                      </td>
                      <td className="py-3 font-semibold text-[#6D3FC7] text-right">
                        +{item.xpEarned} XP
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
