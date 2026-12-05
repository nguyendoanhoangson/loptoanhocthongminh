import React from 'react';
import {
  Compass,
  Rocket,
  Star,
  Crown,
  Sparkles,
  BookOpen,
  Sun,
  Heart,
  Calculator
} from 'lucide-react';

export interface BrandLogoPreset {
  id: string;
  label: string;
  gradientClass: string;
  shadowClass: string;
}

export const BRAND_LOGO_PRESETS: BrandLogoPreset[] = [
  {
    id: 'calculator',
    label: 'Toán học',
    gradientClass: 'from-sky-400 via-teal-500 to-amber-400',
    shadowClass: 'shadow-teal-500/25'
  },
  {
    id: 'compass',
    label: 'La bàn',
    gradientClass: 'from-amber-400 via-rose-500 to-violet-600',
    shadowClass: 'shadow-rose-500/25'
  },
  {
    id: 'rocket',
    label: 'Tên lửa',
    gradientClass: 'from-sky-400 via-indigo-500 to-purple-600',
    shadowClass: 'shadow-indigo-500/25'
  },
  {
    id: 'star',
    label: 'Ngôi sao',
    gradientClass: 'from-yellow-400 via-amber-500 to-orange-500',
    shadowClass: 'shadow-amber-500/25'
  },
  {
    id: 'crown',
    label: 'Vương miện',
    gradientClass: 'from-amber-300 via-orange-500 to-rose-500',
    shadowClass: 'shadow-orange-500/25'
  },
  {
    id: 'sparkles',
    label: 'Phép màu',
    gradientClass: 'from-pink-400 via-fuchsia-500 to-violet-600',
    shadowClass: 'shadow-fuchsia-500/25'
  },
  {
    id: 'book',
    label: 'Sách tri thức',
    gradientClass: 'from-emerald-400 via-teal-500 to-cyan-600',
    shadowClass: 'shadow-teal-500/25'
  },
  {
    id: 'sun',
    label: 'Mặt trời',
    gradientClass: 'from-amber-400 via-yellow-500 to-lime-500',
    shadowClass: 'shadow-yellow-500/25'
  },
  {
    id: 'heart',
    label: 'Yêu thích',
    gradientClass: 'from-rose-400 via-pink-500 to-red-500',
    shadowClass: 'shadow-rose-500/25'
  }
];

function renderPresetIcon(logoId: string, iconSizeClass: string) {
  switch (logoId) {
    case 'rocket':
      return <Rocket className={iconSizeClass} />;
    case 'star':
      return <Star className={iconSizeClass} />;
    case 'crown':
      return <Crown className={iconSizeClass} />;
    case 'sparkles':
      return <Sparkles className={iconSizeClass} />;
    case 'book':
      return <BookOpen className={iconSizeClass} />;
    case 'sun':
      return <Sun className={iconSizeClass} />;
    case 'heart':
      return <Heart className={iconSizeClass} />;
    case 'compass':
      return <Compass className={iconSizeClass} />;
    case 'calculator':
    default:
      return <Calculator className={iconSizeClass} />;
  }
}

interface BrandLogoBadgeProps {
  logoId?: string;
  customImage?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const BrandLogoBadge: React.FC<BrandLogoBadgeProps> = ({
  logoId = 'calculator',
  customImage,
  size = 'md',
  className = ''
}) => {
  const preset =
    BRAND_LOGO_PRESETS.find((p) => p.id === logoId) || BRAND_LOGO_PRESETS[0];

  const boxSize =
    size === 'sm'
      ? 'w-7 h-7 rounded-lg'
      : size === 'lg'
      ? 'w-14 h-14 rounded-2xl'
      : 'w-9 h-9 rounded-xl';

  const iconSize =
    size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-7 h-7' : 'w-5 h-5';

  if (customImage && logoId === 'custom') {
    return (
      <div
        className={`${boxSize} overflow-hidden border-2 border-white/80 dark:border-slate-700 shadow-md shadow-rose-500/20 bg-slate-100 dark:bg-slate-800 shrink-0 ${className}`}
      >
        <img
          src={customImage}
          alt="Avatar trò chơi"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${boxSize} bg-gradient-to-br ${preset.gradientClass} flex items-center justify-center text-white shadow-md ${preset.shadowClass} shrink-0 ${className}`}
    >
      {renderPresetIcon(preset.id, iconSize)}
    </div>
  );
};
