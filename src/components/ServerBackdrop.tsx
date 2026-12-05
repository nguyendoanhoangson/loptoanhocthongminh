import React from 'react';
import { AppThemeMode, BackgroundThemeId } from '../types/game';
import {
  MATH_BG_LIGHT_IMAGE,
  MATH_BG_DARK_IMAGE,
  MATH_BG_MODERN_IMAGE
} from '../data/subjectsAndServers';

interface ServerBackdropProps {
  theme?: AppThemeMode;
  backgroundId?: BackgroundThemeId;
  className?: string;
}

const THEME_SCENE_MAP: Record<
  AppThemeMode,
  {
    imageUrl: string;
    alt: string;
    baseBgClass: string;
    imageOpacityClass: string;
    veilClass: string;
    symbolColorClass: string;
    symbols: { char: string; posClass: string }[];
  }
> = {
  light: {
    imageUrl: MATH_BG_LIGHT_IMAGE,
    alt: 'Phông nền Mathquiz Sáng — Đảo hình khối Toán học ban ngày',
    baseBgClass: 'bg-gradient-to-br from-sky-100 via-cyan-50 to-amber-50',
    imageOpacityClass: 'opacity-85',
    veilClass: 'bg-gradient-to-b from-white/30 via-sky-50/20 to-white/40',
    symbolColorClass: 'text-teal-800/15',
    symbols: [
      { char: '+', posClass: 'top-[12%] left-[5%] text-3xl -rotate-12' },
      { char: 'π', posClass: 'top-[18%] right-[6%] text-3xl rotate-12' },
      { char: '÷', posClass: 'bottom-[18%] right-[7%] text-3xl -rotate-6' },
      { char: '×', posClass: 'bottom-[12%] left-[12%] text-2xl rotate-12' }
    ]
  },
  dark: {
    imageUrl: MATH_BG_DARK_IMAGE,
    alt: 'Phông nền Mathquiz Tối — Đài thiên văn chòm sao hình học ban đêm',
    baseBgClass: 'bg-gradient-to-br from-slate-950 via-[#0a1628] to-[#071f26]',
    imageOpacityClass: 'opacity-82',
    veilClass: 'bg-gradient-to-b from-slate-950/45 via-slate-950/25 to-slate-950/55',
    symbolColorClass: 'text-cyan-200/15',
    symbols: [
      { char: '△', posClass: 'top-[14%] left-[5%] text-2xl -rotate-12' },
      { char: 'π', posClass: 'top-[20%] right-[7%] text-3xl rotate-12' },
      { char: '√', posClass: 'bottom-[18%] left-[10%] text-2xl rotate-6' },
      { char: '∑', posClass: 'bottom-[14%] right-[9%] text-2xl -rotate-12' }
    ]
  },
  modern: {
    imageUrl: MATH_BG_MODERN_IMAGE,
    alt: 'Phông nền Mathquiz Hiện đại — Không gian tọa độ Toán học 3D',
    baseBgClass: 'bg-gradient-to-br from-[#050818] via-[#111038] to-[#091a33]',
    imageOpacityClass: 'opacity-85',
    veilClass: 'bg-gradient-to-b from-slate-950/38 via-indigo-950/22 to-slate-950/55',
    symbolColorClass: 'text-cyan-300/20',
    symbols: [
      { char: '∫', posClass: 'top-[13%] left-[6%] text-3xl -rotate-12' },
      { char: '∞', posClass: 'top-[19%] right-[7%] text-3xl rotate-12' },
      { char: 'π', posClass: 'bottom-[18%] left-[11%] text-2xl rotate-12' },
      { char: '∑', posClass: 'bottom-[14%] right-[8%] text-2xl -rotate-12' }
    ]
  }
};

export const ServerBackdrop: React.FC<ServerBackdropProps> = ({
  theme = 'light',
  className = ''
}) => {
  const scene = THEME_SCENE_MAP[theme] || THEME_SCENE_MAP.light;

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-300 ${scene.baseBgClass} ${className}`}
    >
      <img
        src={scene.imageUrl}
        alt={scene.alt}
        referrerPolicy="no-referrer"
        className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500 ${scene.imageOpacityClass}`}
      />

      <div className={`absolute inset-0 ${scene.veilClass}`} />

      <div className={`absolute inset-0 select-none overflow-hidden font-display font-extrabold ${scene.symbolColorClass}`}>
        {scene.symbols.map((sym, idx) => (
          <span key={idx} className={`absolute ${sym.posClass}`}>
            {sym.char}
          </span>
        ))}
      </div>
    </div>
  );
};
