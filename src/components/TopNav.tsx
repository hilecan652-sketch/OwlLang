import { Award, BookOpen, Gamepad2, Globe, Home, Languages } from 'lucide-react';

export type AppTab = 'dashboard' | 'alphabet' | 'languages' | 'games' | 'badges';

interface TopNavProps {
  activeTab: AppTab | null;
  onNavigate: (tab: AppTab) => void;
  onStartLessonClick: () => void;
}

export function TopNav({
  activeTab,
  onNavigate,
  onStartLessonClick,
}: TopNavProps) {
  const navItems: Array<{ id: AppTab; label: string; icon: typeof Home }> = [
    { id: 'dashboard', label: 'Ana Sayfa', icon: Home },
    { id: 'alphabet', label: 'Harf Öğrenme', icon: Languages },
    { id: 'languages', label: 'Tüm Diller', icon: Globe },
    { id: 'games', label: 'Zeka Oyunları', icon: Gamepad2 },
    { id: 'badges', label: 'Rozetler', icon: Award },
  ];

  return (
    <header className="sticky top-0 z-30 bg-[#F8F7FB]/90 backdrop-blur-md border-b border-[#E6E2F0]/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand mark */}
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="inline-flex items-center gap-2.5 font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#1E1535] hover:text-[#6D3FC7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="w-8 h-8 rounded-xl bg-[#EFE9FA] border border-[#DDD2F4] overflow-hidden flex items-center justify-center shrink-0">
            <img
              src="/assets/aistudio/1796674233532_6bb93a9b.jpg"
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain scale-[1.6]"
            />
          </span>
          <span>BilgeBaykuş</span>
        </button>

        {/* Zone 2: Soft curved horizontal navigation dock */}
        <nav
          aria-label="Ana menü"
          className="hidden lg:flex items-center gap-1 p-1 rounded-2xl bg-[#EFEAF8]/80 border border-[#E2DAF0]"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-all inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#4C2699] font-semibold shadow-xs'
                    : 'text-[#574E6B] hover:text-[#1E1535] hover:bg-white/60'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onStartLessonClick}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#6D3FC7] hover:bg-[#5B32AC] rounded-xl transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D3FC7]"
          >
            <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Derse Başla</span>
          </button>
        </div>
      </div>

      {/* Tablet & Mobile soft wrapped navigation */}
      <nav
        aria-label="Mobil menü"
        className="flex lg:hidden flex-wrap items-center justify-center gap-1.5 border-t border-[#ECE8F5] px-3 py-2 bg-white/95"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={`mob-${item.id}`}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-xl inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'text-[#4C2699] font-semibold bg-[#F3EEFC]'
                  : 'text-[#574E6B] hover:bg-[#F6F4FA]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
