import { useMemo, useState } from 'react';
import { BookOpen, Check, Gamepad2, Search } from 'lucide-react';
import { LANGUAGE_REGIONS, WORLD_LANGUAGES } from '../data/worldLanguages';
import type { LanguageRegion, WorldLanguage } from '../types/app';
import { OwlMascot } from './OwlMascot';

interface LanguagesViewProps {
  selectedLanguageCode: string;
  languageLevels: Record<string, number>;
  onSelectLanguage: (code: string) => void;
  onStartLessonInLanguage: (code: string) => void;
  onPlayGameInLanguage: (code: string) => void;
}

export function LanguagesView({
  selectedLanguageCode,
  languageLevels,
  onSelectLanguage,
  onStartLessonInLanguage,
  onPlayGameInLanguage,
}: LanguagesViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeRegion, setActiveRegion] = useState<'Tümü' | LanguageRegion>('Tümü');

  const filteredLanguages = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    return WORLD_LANGUAGES.filter((lang) => {
      const regionMatch =
        activeRegion === 'Tümü' || lang.region === activeRegion;
      if (!regionMatch) return false;
      if (!q) return true;
      return (
        lang.turkishName.toLocaleLowerCase('tr-TR').includes(q) ||
        lang.nativeName.toLocaleLowerCase('tr-TR').includes(q) ||
        lang.script.toLocaleLowerCase('tr-TR').includes(q) ||
        lang.code.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, activeRegion]);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E6E2F0] rounded-3xl p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#181326]">
              Dünyadaki Tüm Diller ({WORLD_LANGUAGES.length} Dil)
            </h1>
            <p className="text-sm text-[#574E6B] mt-1">
              Avrupa’dan Asya’ya, Afrika’dan Okyanusya ve klasik dillere kadar dilediğin dili seç; dersler ve zeka oyunları anında o dile göre uyarlansın.
            </p>
          </div>
          <div className="lg:max-w-md w-full">
            <OwlMascot
              size="sm"
              title="Baykuş Rehber"
              message="Hangi dili seçersen seç, dersler ve zeka oyunları hemen o dilin alfabesine ve seviyesine göre hazırlanır!"
            />
          </div>
        </div>

        {/* Arama ve Bölge Filtreleri */}
        <div className="mt-6 space-y-4">
          <div className="relative max-w-md">
            <label htmlFor="language-search" className="sr-only">
              Dünya dilleri içinde ara
            </label>
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-[#776D8C] absolute left-3.5 top-1/2 -translate-y-1/2"
            />
            <input
              id="language-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Dil adı, yerel ad veya alfabe ara (ör. Japonca, Arapça, Swahili)..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F8F7FB] border border-[#DDD6EE] rounded-xl text-[#181326] placeholder:text-[#8E84A5] focus:outline-none focus:bg-white focus:border-[#6D3FC7]"
            />
          </div>

          <div
            role="tablist"
            aria-label="Bölge filtreleri"
            className="flex flex-wrap items-center gap-1.5"
          >
            {(['Tümü', ...LANGUAGE_REGIONS] as const).map((region) => {
              const active = activeRegion === region;
              return (
                <button
                  key={region}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveRegion(region)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#6D3FC7] text-white'
                      : 'bg-[#F2EFF8] text-[#4B435E] hover:bg-[#E7E0F5]'
                  }`}
                >
                  {region}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sonuç Sayısı */}
      <div className="flex items-center justify-between text-xs text-[#574E6B] px-1">
        <span className="tabular-nums">
          {filteredLanguages.length} dil listeleniyor
        </span>
        <span>Bir dili seçerek aktif çalışma dilin yapabilirsin</span>
      </div>

      {filteredLanguages.length === 0 ? (
        <div className="bg-white border border-[#E6E2F0] rounded-3xl p-10 text-center">
          <p className="font-display text-lg font-bold text-[#181326]">
            Aradığın kriterde bir dil bulunamadı
          </p>
          <p className="text-sm text-[#574E6B] mt-1">
            Arama kutusunu temizleyip farklı bir bölge veya dil adı deneyebilirsin.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveRegion('Tümü');
            }}
            className="mt-4 px-4 py-2 bg-[#6D3FC7] text-white text-sm font-semibold rounded-xl cursor-pointer"
          >
            Filtreleri Sıfırla
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLanguages.map((lang: WorldLanguage) => {
            const isSelected = lang.code === selectedLanguageCode;
            const userLangLevel = languageLevels[lang.code] ?? 1;
            return (
              <div
                key={lang.code}
                className={`bg-white rounded-2xl p-5 border transition-colors flex flex-col justify-between ${
                  isSelected
                    ? 'border-[#6D3FC7] ring-2 ring-[#6D3FC7]/15'
                    : 'border-[#E6E2F0] hover:border-[#C5B7E6]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-display text-base font-bold text-[#181326]">
                        {lang.turkishName}
                      </h2>
                      <p className="text-xs text-[#574E6B] mt-0.5 flex flex-wrap items-center gap-1.5">
                        <span>{lang.nativeName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{lang.region}</span>
                        <span aria-hidden="true">·</span>
                        <span>{lang.script}</span>
                      </p>
                    </div>

                    {isSelected && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6D3FC7] shrink-0">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        Seçili
                      </span>
                    )}
                  </div>

                  <div className="mt-3 pt-3 border-t border-[#F1EEF8] flex items-center justify-between text-xs">
                    <span className="text-[#6A617F]">
                      Selam:{' '}
                      <strong
                        dir={lang.rtl ? 'rtl' : 'ltr'}
                        className="text-[#181326] font-semibold"
                      >
                        {lang.greeting}
                      </strong>
                    </span>
                    <span className="text-[#574E6B] tabular-nums">
                      Seviye {userLangLevel}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectLanguage(lang.code)}
                    className={`flex-1 py-2 px-3 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'bg-[#F3EEFC] text-[#4C2699]'
                        : 'bg-[#F6F4FA] hover:bg-[#ECE7F7] text-[#2B2340]'
                    }`}
                  >
                    {isSelected ? 'Aktif Dil' : 'Dili Seç'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onStartLessonInLanguage(lang.code)}
                    aria-label={`${lang.turkishName} dersine başla`}
                    className="py-2 px-3 bg-[#6D3FC7] hover:bg-[#5B32AC] text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Ders</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onPlayGameInLanguage(lang.code)}
                    aria-label={`${lang.turkishName} zeka oyunu oyna`}
                    className="py-2 px-3 bg-white hover:bg-[#F3EEFC] text-[#5B32AC] border border-[#DDD6EE] text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Gamepad2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Oyun</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
