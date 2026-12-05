import React from 'react';
import { motion } from 'motion/react';
import { Heart, Flame, Compass, Flag } from 'lucide-react';
import { AppThemeMode, CharacterGender } from '../types/game';
import { ExplorerAvatar } from './ExplorerAvatar';
import { getThemePalette } from '../utils/themePalettes';
import { DiamondIcon } from './DiamondIcon';

interface GamePlayStageProps {
  theme: AppThemeMode;
  levelId: number;
  worldName: string;
  currentIndex: number;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  currentStreak: number;
  sessionXp: number;
  isConfirmed: boolean;
  isCorrectCurrent: boolean;
  characterGender: CharacterGender;
  wardrobeHat: string;
  wardrobeOutfit: string;
  wardrobeAccessory: string;
  wardrobeHairColor: string;
  reducedMotion: boolean;
}

const ISLAND_PATH_COORDS: { x: number; y: number }[] = [
  { x: 14, y: 76 },
  { x: 28, y: 69 },
  { x: 43, y: 74 },
  { x: 58, y: 65 },
  { x: 74, y: 58 },
  { x: 84, y: 45 },
  { x: 70, y: 36 },
  { x: 52, y: 40 },
  { x: 35, y: 32 },
  { x: 54, y: 21 }
];

const GRID_PATH_COORDS: { x: number; y: number }[] = [
  { x: 13, y: 72 },
  { x: 27, y: 72 },
  { x: 41, y: 72 },
  { x: 41, y: 52 },
  { x: 55, y: 52 },
  { x: 69, y: 52 },
  { x: 69, y: 32 },
  { x: 55, y: 32 },
  { x: 73, y: 24 },
  { x: 87, y: 28 }
];

export const GamePlayStage: React.FC<GamePlayStageProps> = ({
  theme,
  levelId,
  worldName,
  currentIndex,
  totalQuestions,
  correctCount,
  wrongCount,
  currentStreak,
  sessionXp,
  isConfirmed,
  isCorrectCurrent,
  characterGender,
  wardrobeHat,
  wardrobeOutfit,
  wardrobeAccessory,
  wardrobeHairColor,
  reducedMotion
}) => {
  const palette = getThemePalette(theme);
  const backgroundId: string = theme === 'modern' ? 'crystal' : theme === 'dark' ? 'space' : 'math_wonderland';
  const isGridMode = theme === 'dark' || theme === 'modern';
  const baseCoords = isGridMode ? GRID_PATH_COORDS : ISLAND_PATH_COORDS;

  const stepPositions = Array.from({ length: Math.max(1, totalQuestions) }, (_, idx) => {
    if (totalQuestions <= 1) return baseCoords[baseCoords.length - 1];
    const mappedIndex = Math.round((idx / (totalQuestions - 1)) * (baseCoords.length - 1));
    return baseCoords[mappedIndex];
  });

  const activeStepIdx = Math.min(
    stepPositions.length - 1,
    currentIndex + (isConfirmed && isCorrectCurrent ? 1 : 0)
  );
  const playerPos = stepPositions[activeStepIdx] || stepPositions[0];

  const heartsFilled = Math.max(0, 5 - wrongCount);

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border-2 ${palette.heroBorder} shadow-2xl flex flex-col justify-between min-h-[260px] lg:min-h-[470px] select-none ${
        isGridMode
          ? 'bg-gradient-to-b from-indigo-900 via-slate-900 to-cyan-950 text-white'
          : 'bg-gradient-to-b from-sky-400 via-sky-300 to-emerald-200 text-slate-900'
      }`}
    >
      {/* Top Game HUD Bar */}
      <div className={`relative z-20 p-3 sm:p-4 flex flex-wrap items-center justify-between gap-2 ${palette.navbar}`}>
        <div className="flex items-center gap-2.5 text-xs font-mono-num">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-extrabold ${palette.navActive}`}>
            <Compass className="w-3.5 h-3.5" />
            <span>MÀN {levelId}</span>
          </span>
          <span className={`font-bold ${palette.headingText}`}>
            Nhiệm vụ: {correctCount}/{totalQuestions}
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono-num">
          <div className="flex items-center gap-0.5" title="Năng lượng thám hiểm">
            {[1, 2, 3, 4, 5].map((h) => (
              <Heart
                key={h}
                className={`w-3.5 h-3.5 transition-all ${
                  h <= heartsFilled
                    ? 'text-rose-500 fill-rose-500 scale-100'
                    : 'text-slate-400 opacity-35 scale-90'
                }`}
              />
            ))}
          </div>

          <span className="inline-flex items-center gap-1 text-orange-500 font-bold">
            <Flame className="w-3.5 h-3.5 fill-orange-500" />
            <span>{currentStreak}</span>
          </span>

          <span className="inline-flex items-center gap-1 text-sky-500 font-bold">
            <DiamondIcon className="w-4 h-4" />
            <span>+{sessionXp}</span>
          </span>
        </div>
      </div>

      {/* Main Playable 2D Stage */}
      <div className="relative flex-1 w-full min-h-[210px] lg:min-h-[360px] overflow-hidden">
        {isGridMode ? (
          /* SCI-FI / SPACE PORTAL GRID STAGE */
          <svg
            viewBox="0 0 500 380"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full"
          >
            <defs>
              <radialGradient id="nebulaGlow" cx="50%" cy="40%" r="65%">
                <stop offset="0%" stopColor={backgroundId === 'crystal' ? '#EC4899' : '#6366F1'} stopOpacity="0.45" />
                <stop offset="60%" stopColor="#1E1B4B" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#0F172A" stopOpacity="1" />
              </radialGradient>
            </defs>
            <rect width="500" height="380" fill="url(#nebulaGlow)" />

            {/* Decorative Planets & Stars */}
            <circle cx="70" cy="52" r="22" fill="#F59E0B" />
            <ellipse cx="70" cy="52" rx="34" ry="8" fill="none" stroke="#FDE047" strokeWidth="3" transform="rotate(-18 70 52)" />
            <circle cx="425" cy="60" r="18" fill="#EC4899" />
            <circle cx="240" cy="36" r="12" fill="#22D3EE" />
            <circle cx="150" cy="34" r="2.5" fill="#FFFFFF" />
            <circle cx="320" cy="48" r="3" fill="#FDE047" />
            <circle cx="460" cy="110" r="2" fill="#FFFFFF" />

            {/* Grid Board Floor */}
            <rect x="24" y="64" width="452" height="278" rx="16" fill="#1E295E" stroke="#38BDF8" strokeOpacity="0.4" strokeWidth="3" />
            {/* Caution stripe header */}
            <rect x="24" y="64" width="452" height="14" rx="4" fill="#0F172A" />

            {/* 7x4 Interactive Grid Tiles */}
            {Array.from({ length: 4 }).map((_, row) =>
              Array.from({ length: 7 }).map((__, col) => {
                const tx = 38 + col * 62;
                const ty = 92 + row * 60;
                const isPathHighlight = (row + col) % 2 === 0;
                return (
                  <g key={`${row}_${col}`}>
                    <rect
                      x={tx}
                      y={ty}
                      width="54"
                      height="50"
                      rx="8"
                      fill={isPathHighlight ? '#60A5FA' : '#93C5FD'}
                      fillOpacity={isPathHighlight ? 0.85 : 0.72}
                      stroke="#E0F2FE"
                      strokeWidth="2"
                    />
                    <rect
                      x={tx + 4}
                      y={ty + 4}
                      width="46"
                      height="42"
                      rx="6"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeOpacity="0.35"
                      strokeWidth="1.5"
                    />
                  </g>
                );
              })
            )}
          </svg>
        ) : (
          /* ISOMETRIC FLOATING ISLAND ADVENTURE STAGE (Ocean / Forest / Cloud / Meadow) */
          <svg
            viewBox="0 0 500 380"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full"
          >
            <defs>
              <linearGradient id="skySunny" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop
                  offset="0%"
                  stopColor={
                    backgroundId === 'sunset'
                      ? '#FB923C'
                      : backgroundId === 'candy'
                      ? '#F472B6'
                      : backgroundId === 'sakura'
                      ? '#7DD3FC'
                      : backgroundId === 'cloud'
                      ? '#F472B6'
                      : backgroundId === 'ocean'
                      ? '#0EA5E9'
                      : '#38BDF8'
                  }
                />
                <stop
                  offset="65%"
                  stopColor={
                    backgroundId === 'sunset'
                      ? '#FDA4AF'
                      : backgroundId === 'candy'
                      ? '#FEF08A'
                      : backgroundId === 'sakura'
                      ? '#FBCFE8'
                      : backgroundId === 'cloud'
                      ? '#FDE047'
                      : backgroundId === 'ocean'
                      ? '#67E8F9'
                      : '#BAE6FD'
                  }
                />
                <stop offset="100%" stopColor="#FEF9C3" />
              </linearGradient>
            </defs>

            <rect width="500" height="380" fill="url(#skySunny)" />

            {/* Fluffy cheerful clouds + Sun */}
            <circle cx="430" cy="54" r="28" fill="#FACC15" />
            <circle cx="430" cy="54" r="38" fill="#FDE047" fillOpacity="0.35" />
            <g fill="#FFFFFF" fillOpacity="0.85">
              <circle cx="80" cy="54" r="18" />
              <circle cx="102" cy="48" r="22" />
              <circle cx="124" cy="56" r="16" />
              <circle cx="290" cy="40" r="14" />
              <circle cx="308" cy="36" r="18" />
              <circle cx="326" cy="42" r="14" />
            </g>

            {/* Floating Island 3D Cliff Base */}
            <path
              d="M38 250 L250 355 L462 245 L462 278 L250 374 L38 280 Z"
              fill={
                backgroundId === 'ocean' || backgroundId === 'sunset'
                  ? '#D97706'
                  : backgroundId === 'candy' || backgroundId === 'sakura'
                  ? '#DB2777'
                  : '#854D0E'
              }
            />
            <path
              d="M38 250 L250 130 L462 245 L250 355 Z"
              fill={
                backgroundId === 'ocean'
                  ? '#FDE68A'
                  : backgroundId === 'sunset'
                  ? '#FDBA74'
                  : backgroundId === 'candy'
                  ? '#99F6E4'
                  : backgroundId === 'sakura'
                  ? '#FECDD3'
                  : backgroundId === 'cloud'
                  ? '#FBCFE8'
                  : '#84CC16'
              }
              stroke="#FFFFFF"
              strokeOpacity="0.5"
              strokeWidth="3"
            />

            {/* Winding sparkling stream */}
            <path
              d="M150 205 Q250 245 340 295 L305 315 Q215 262 115 224 Z"
              fill={
                backgroundId === 'cloud'
                  ? '#A78BFA'
                  : backgroundId === 'candy'
                  ? '#F472B6'
                  : backgroundId === 'sakura'
                  ? '#FB7185'
                  : '#38BDF8'
              }
              fillOpacity="0.85"
            />

            {/* Cute Pine Trees & Flowers */}
            <g transform="translate(88, 145)">
              <rect x="-4" y="22" width="8" height="16" fill="#78350F" />
              <polygon points="0,-12 -18,16 18,16" fill="#15803D" />
              <polygon points="0,-24 -14,2 14,2" fill="#22C55E" />
            </g>
            <g transform="translate(405, 160)">
              <rect x="-4" y="22" width="8" height="16" fill="#78350F" />
              <polygon points="0,-12 -18,16 18,16" fill="#15803D" />
              <polygon points="0,-24 -14,2 14,2" fill="#22C55E" />
            </g>
            <g transform="translate(260, 82)">
              <rect x="-3" y="18" width="6" height="14" fill="#78350F" />
              <polygon points="0,-8 -15,14 15,14" fill="#16A34A" />
              <polygon points="0,-20 -11,2 11,2" fill="#4ADE80" />
            </g>

            {/* Colorful flowers */}
            <circle cx="115" cy="272" r="5" fill="#F43F5E" />
            <circle cx="388" cy="252" r="5" fill="#F59E0B" />
            <circle cx="195" cy="175" r="4.5" fill="#EC4899" />
          </svg>
        )}

        {/* Dashed Adventure Path Connecting Step Tiles */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
        >
          <polyline
            fill="none"
            stroke={isGridMode ? '#38BDF8' : '#FFFFFF'}
            strokeOpacity="0.85"
            strokeWidth="1.2"
            strokeDasharray="2.2 2"
            points={stepPositions.map((p) => `${p.x},${p.y}`).join(' ')}
          />
        </svg>

        {/* Stepping Tiles + Collectible Gems */}
        {stepPositions.map((pos, idx) => {
          const isPassed = idx < activeStepIdx;
          const isCurrent = idx === activeStepIdx;
          const isPortal = idx === stepPositions.length - 1;

          return (
            <div
              key={idx}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none"
            >
              {isPortal ? (
                /* Glowing Golden Spiral Portal Goal */
                <div className="relative flex flex-col items-center">
                  <div
                    className={`w-12 h-14 sm:w-14 sm:h-16 rounded-t-full border-2 border-amber-300 bg-gradient-to-b from-amber-300 via-orange-400 to-rose-500 shadow-[0_0_20px_rgba(251,191,36,0.85)] flex items-center justify-center ${
                      !reducedMotion ? 'animate-pulse' : ''
                    }`}
                  >
                    <div className="w-7 h-9 rounded-t-full bg-gradient-to-tr from-yellow-200 via-amber-400 to-orange-500 border-2 border-white/80 flex items-center justify-center">
                      <Flag className="w-4 h-4 text-slate-950" />
                    </div>
                  </div>
                  <div className="w-12 h-2.5 rounded-full bg-slate-950/35 -mt-1" />
                </div>
              ) : (
                /* Stepping Tile + Floating Gem/Star */
                <div className="flex flex-col items-center">
                  {!isPassed && !isCurrent && (
                    <span className="w-3 h-3 rounded-full bg-rose-500 border-2 border-white shadow-sm mb-0.5" />
                  )}
                  <div
                    className={`w-7 h-5 sm:w-8 sm:h-6 rounded-lg border-2 flex items-center justify-center text-[10px] font-mono-num font-extrabold shadow-md transition-colors ${
                      isPassed
                        ? 'bg-emerald-400 border-white text-slate-950'
                        : isCurrent
                        ? 'bg-amber-400 border-white text-slate-950 scale-110'
                        : isGridMode
                        ? 'bg-sky-300/90 border-white text-slate-950'
                        : 'bg-white/95 border-emerald-500 text-slate-900'
                    }`}
                  >
                    {idx + 1}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* Live Customizable Player Explorer Moving Along the Path */}
        <motion.div
          animate={{
            left: `${playerPos.x}%`,
            top: `${playerPos.y}%`,
            y: isConfirmed && isCorrectCurrent && !reducedMotion ? [-10, 0] : 0
          }}
          transition={{
            type: reducedMotion ? 'tween' : 'spring',
            stiffness: 220,
            damping: 20,
            duration: reducedMotion ? 0 : 0.4
          }}
          style={{ left: `${playerPos.x}%`, top: `${playerPos.y}%` }}
          className="absolute -translate-x-1/2 -translate-y-[82%] z-20 pointer-events-none flex flex-col items-center"
        >
          {isConfirmed && (
            <div
              className={`mb-0.5 px-2 py-0.5 rounded-md text-[10px] font-extrabold shadow-md whitespace-nowrap ${
                isCorrectCurrent
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-rose-500 text-white'
              }`}
            >
              {isCorrectCurrent ? (
                <span className="inline-flex items-center gap-1">
                  <span>Tuyệt vời! +10</span>
                  <DiamondIcon className="w-3.5 h-3.5" />
                </span>
              ) : (
                'Cố lên nhé!'
              )}
            </div>
          )}
          <ExplorerAvatar
            gender={characterGender}
            hat={wardrobeHat}
            outfit={wardrobeOutfit}
            accessory={wardrobeAccessory}
            hairColor={wardrobeHairColor}
            size="md"
            className="drop-shadow-[0_6px_8px_rgba(15,23,42,0.4)]"
          />
        </motion.div>

        {/* Bottom Portal Destination Badge */}
        <div className="absolute bottom-2.5 left-3 right-3 z-20 flex items-center justify-between text-[11px] font-bold">
          <span className={`px-2.5 py-1 rounded-lg backdrop-blur-sm shadow-sm ${palette.subCard}`}>
            Giao diện {palette.label} · {worldName}
          </span>
          <span className={`px-2.5 py-1 rounded-lg font-mono-num shadow-sm ${palette.navActive}`}>
            Bước {Math.min(totalQuestions, currentIndex + 1)}/{totalQuestions}
          </span>
        </div>
      </div>
    </div>
  );
};
