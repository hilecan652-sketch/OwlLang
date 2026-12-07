import {
  Award,
  BookOpen,
  Compass,
  Crown,
  Flame,
  Gamepad2,
  Globe,
  Sparkles,
  Target,
} from 'lucide-react';
import type { BadgeDefinition } from '../types/app';

interface BadgeIconProps {
  badge: BadgeDefinition;
  unlocked: boolean;
  size?: 'sm' | 'md';
}

export function BadgeIcon({ badge, unlocked, size = 'md' }: BadgeIconProps) {
  const boxSize = size === 'sm' ? 'w-11 h-11' : 'w-14 h-14';
  const iconSize = size === 'sm' ? 'w-5 h-5' : 'w-6 h-6';

  const renderGlyph = () => {
    switch (badge.id) {
      case 'ilk_adim':
        return <BookOpen className={iconSize} aria-hidden="true" />;
      case 'seviye_2':
        return <Compass className={iconSize} aria-hidden="true" />;
      case 'seviye_3':
        return <Award className={iconSize} aria-hidden="true" />;
      case 'seviye_4':
        return <Sparkles className={iconSize} aria-hidden="true" />;
      case 'seviye_5':
        return <Award className={iconSize} aria-hidden="true" />;
      case 'seviye_6':
        return <Crown className={iconSize} aria-hidden="true" />;
      case 'seri_3':
      case 'seri_7':
        return <Flame className={iconSize} aria-hidden="true" />;
      case 'kusursuz_test':
        return <Target className={iconSize} aria-hidden="true" />;
      case 'zeki_oyuncu':
      case 'oyun_ustasi':
        return <Gamepad2 className={iconSize} aria-hidden="true" />;
      case 'dunya_gezgini':
        return <Globe className={iconSize} aria-hidden="true" />;
      default:
        return <Award className={iconSize} aria-hidden="true" />;
    }
  };

  return (
    <div
      style={{
        backgroundColor: unlocked ? `${badge.accentHex}15` : '#F2EFF8',
        borderColor: unlocked ? `${badge.accentHex}45` : '#DFD9EC',
        color: unlocked ? badge.accentHex : '#9A90AE',
      }}
      className={`${boxSize} shrink-0 rounded-2xl border flex items-center justify-center transition-colors`}
    >
      {renderGlyph()}
    </div>
  );
}
