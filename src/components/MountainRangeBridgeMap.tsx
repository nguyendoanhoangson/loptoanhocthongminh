import React, { useState } from 'react';
import { Play, RotateCcw, Lock } from 'lucide-react';
import { AppThemeMode, LevelProgress, WorldMetadata } from '../types/game';
import { getThemePalette } from '../utils/themePalettes';

interface MountainRangeBridgeMapProps {
  worlds: WorldMetadata[];
  highlightedWorldIds: Set<number>;
  unlockedLevels: number;
  levels: Record<number, LevelProgress>;
  theme: AppThemeMode;
  onSelectWorld: (worldId: number) => void;
  onStartLevel: (levelId: number) => void;
}

const PEAK_Y_POSITIONS = [132, 104, 124, 96, 118, 90, 120, 96, 110, 76];

export const MountainRangeBridgeMap: React.FC<MountainRangeBridgeMapProps> = ({
  worlds,
  highlightedWorldIds,
  unlockedLevels,
  levels,
  theme,
  onSelectWorld,
  onStartLevel
}) => {
  const isDark = theme === 'dark' || theme === 'modern';
  const palette = getThemePalette(theme);

  const defaultFocusedId =
    worlds.find((w) => unlockedLevels >= w.startLevelId && unlockedLevels <= w.endLevelId)?.id ??
    worlds[0]?.id ??
    1;
  const [focusedWorldId, setFocusedWorldId] = useState<number>(defaultFocusedId);

  const mountainNodes = worlds.map((world, idx) => {
    const x = 55 + idx * 99;
    const peakY = PEAK_Y_POSITIONS[idx] ?? 108;
    const isUnlocked = unlockedLevels >= world.startLevelId;

    let completedCount = 0;
    let stars = 0;
    let nextPlayableLevel = world.startLevelId;
    for (let id = world.startLevelId; id <= world.endLevelId; id++) {
      if (levels[id]?.completed) completedCount++;
      stars += levels[id]?.stars ?? 0;
      if (id <= unlockedLevels && !levels[id]?.completed) {
        nextPlayableLevel = id;
      }
    }
    if (completedCount === 10) {
      nextPlayableLevel = world.endLevelId;
    }

    const isCompleted = completedCount === 10;
    const isCurrentActive =
      isUnlocked && !isCompleted && unlockedLevels <= world.endLevelId;
    const isHighlighted = highlightedWorldIds.has(world.id);

    return {
      world,
      idx,
      x,
      peakY,
      isUnlocked,
      isCompleted,
      isCurrentActive,
      isHighlighted,
      completedCount,
      stars,
      nextPlayableLevel
    };
  });

  const activeNode =
    mountainNodes.find((n) => n.world.id === focusedWorldId) || mountainNodes[0];

  return (
    <div
      className={`rounded-2xl overflow-hidden border shadow-xl ${
        isDark
          ? 'bg-slate-900/90 border-indigo-400/25'
          : 'bg-white/95 border-sky-200'
      }`}
    >
      <div className="px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2 border-b border-current/10">
        <div className="text-xs sm:text-sm font-display font-bold">
          Hành trình 10 Ngọn núi & Cầu nối Toán học
        </div>
        <div
          className={`flex flex-wrap items-center gap-3 text-[11px] font-medium ${
            isDark ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
            <span>Đã chinh phục</span>
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-sky-500 inline-block" />
            <span>Đang mở</span>
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-400 inline-block" />
            <span>Chưa mở</span>
          </span>
        </div>
      </div>

      <div className="relative w-full overflow-x-auto">
        <svg
          viewBox="0 0 1000 265"
          className="w-full min-w-[720px] h-64 sm:h-80 md:h-[360px] block select-none"
          role="img"
          aria-label="Bản đồ 10 ngọn núi có cầu nối bắc qua"
        >
          <defs>
            <linearGradient id="mountainSky" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop
                offset="0%"
                stopColor={
                  theme === 'modern'
                    ? '#1E1B4B'
                    : theme === 'dark'
                    ? '#0F172A'
                    : '#7DD3FC'
                }
              />
              <stop
                offset="68%"
                stopColor={
                  theme === 'modern'
                    ? '#312E81'
                    : theme === 'dark'
                    ? '#1E293B'
                    : '#BAE6FD'
                }
              />
              <stop
                offset="100%"
                stopColor={
                  theme === 'modern'
                    ? '#1E293B'
                    : theme === 'dark'
                    ? '#0F172A'
                    : '#E0F2FE'
                }
              />
            </linearGradient>

            <linearGradient id="valleyWater" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={isDark ? '#0C4A6E' : '#38BDF8'} />
              <stop offset="50%" stopColor={isDark ? '#0369A1' : '#0EA5E9'} />
              <stop offset="100%" stopColor={isDark ? '#0C4A6E' : '#38BDF8'} />
            </linearGradient>
          </defs>

          {/* Sky Canvas */}
          <rect width="1000" height="265" fill="url(#mountainSky)" />

          {/* Sun / Moon + Soft Clouds or Stars */}
          {isDark ? (
            <g fill="#F8FAFC">
              <circle cx="90" cy="38" r="18" fill="#FDE68A" fillOpacity="0.9" />
              <circle cx="190" cy="30" r="1.6" opacity="0.8" />
              <circle cx="310" cy="46" r="1.4" opacity="0.7" />
              <circle cx="430" cy="26" r="1.8" opacity="0.85" />
              <circle cx="560" cy="40" r="1.3" opacity="0.65" />
              <circle cx="690" cy="28" r="1.7" opacity="0.8" />
              <circle cx="820" cy="42" r="1.5" opacity="0.75" />
              <circle cx="925" cy="30" r="1.6" opacity="0.85" />
            </g>
          ) : (
            <g>
              <circle cx="910" cy="44" r="22" fill="#FACC15" />
              <circle cx="910" cy="44" r="33" fill="#FEF08A" fillOpacity="0.4" />
              <g fill="#FFFFFF" fillOpacity="0.85">
                <circle cx="135" cy="46" r="14" />
                <circle cx="153" cy="41" r="18" />
                <circle cx="172" cy="48" r="13" />
                <circle cx="480" cy="36" r="12" />
                <circle cx="497" cy="32" r="16" />
                <circle cx="515" cy="37" r="12" />
                <circle cx="760" cy="46" r="13" />
                <circle cx="778" cy="40" r="16" />
                <circle cx="795" cy="47" r="12" />
              </g>
            </g>
          )}

          {/* Distant Background Silhouette Ridge */}
          <polygon
            points="0,214 95,126 195,178 305,104 420,168 540,108 665,172 785,100 900,160 1000,114 1000,214"
            fill={isDark ? '#1E293B' : '#93C5FD'}
            fillOpacity={isDark ? 0.55 : 0.45}
          />

          {/* Mountain Valley Stream */}
          <rect x="0" y="210" width="1000" height="55" fill="url(#valleyWater)" fillOpacity="0.9" />
          <path
            d="M0,218 Q125,213 250,218 T500,218 T750,218 T1000,218"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.35"
            strokeWidth="1.5"
          />

          {/* Suspension Bridges Arching Across Between Adjacent Mountains */}
          {mountainNodes.slice(0, -1).map((leftNode, idx) => {
            const rightNode = mountainNodes[idx + 1];
            const x1 = leftNode.x + 24;
            const y1 = leftNode.peakY + 36;
            const x2 = rightNode.x - 24;
            const y2 = rightNode.peakY + 36;
            const midX = (x1 + x2) / 2;
            const midY = (y1 + y2) / 2 + 14;
            const bridgeActive = rightNode.isUnlocked;
            const bridgeDimmed = !leftNode.isHighlighted && !rightNode.isHighlighted;

            const hangerTs = [0.22, 0.4, 0.6, 0.78];

            return (
              <g
                key={`bridge_${leftNode.world.id}_${rightNode.world.id}`}
                opacity={bridgeDimmed ? 0.32 : 1}
              >
                {/* Bridge End Posts */}
                <line
                  x1={x1}
                  y1={y1}
                  x2={x1}
                  y2={y1 - 13}
                  stroke={bridgeActive ? '#92400E' : isDark ? '#475569' : '#64748B'}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <line
                  x1={x2}
                  y1={y2}
                  x2={x2}
                  y2={y2 - 13}
                  stroke={bridgeActive ? '#92400E' : isDark ? '#475569' : '#64748B'}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Upper Suspension Cable */}
                <path
                  d={`M ${x1},${y1 - 12} Q ${midX},${midY - 8} ${x2},${y2 - 12}`}
                  fill="none"
                  stroke={bridgeActive ? '#FCD34D' : isDark ? '#64748B' : '#94A3B8'}
                  strokeWidth="1.7"
                  strokeDasharray={bridgeActive ? undefined : '3 3'}
                />

                {/* Vertical Hanger Ropes */}
                {hangerTs.map((t) => {
                  const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * midX + t * t * x2;
                  const topY =
                    (1 - t) * (1 - t) * (y1 - 12) +
                    2 * (1 - t) * t * (midY - 8) +
                    t * t * (y2 - 12);
                  const botY =
                    (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * midY + t * t * y2;
                  return (
                    <line
                      key={t}
                      x1={bx}
                      y1={topY}
                      x2={bx}
                      y2={botY}
                      stroke={bridgeActive ? '#FDE68A' : isDark ? '#64748B' : '#94A3B8'}
                      strokeWidth="1.2"
                      strokeOpacity={bridgeActive ? 0.9 : 0.65}
                    />
                  );
                })}

                {/* Bridge Wooden/Stone Deck */}
                <path
                  d={`M ${x1},${y1} Q ${midX},${midY} ${x2},${y2}`}
                  fill="none"
                  stroke={bridgeActive ? '#D97706' : isDark ? '#475569' : '#94A3B8'}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={bridgeActive ? undefined : '4 3'}
                />
                {bridgeActive && (
                  <path
                    d={`M ${x1},${y1} Q ${midX},${midY} ${x2},${y2}`}
                    fill="none"
                    stroke="#FEF3C7"
                    strokeWidth="1.3"
                    strokeDasharray="4 4"
                  />
                )}
              </g>
            );
          })}

          {/* 10 Foreground Mountains */}
          {mountainNodes.map((node) => {
            const {
              world,
              x,
              peakY,
              isUnlocked,
              isCompleted,
              isCurrentActive,
              isHighlighted,
              completedCount,
              stars
            } = node;
            const baseY = 214;
            const leftX = x - 58;
            const rightX = x + 58;
            const isSelected = activeNode.world.id === world.id;

            const leftSlopeFill = isCompleted
              ? '#10B981'
              : isUnlocked
              ? '#0EA5E9'
              : isDark
              ? '#334155'
              : '#94A3B8';
            const rightSlopeFill = isCompleted
              ? '#047857'
              : isUnlocked
              ? '#0369A1'
              : isDark
              ? '#1E293B'
              : '#64748B';
            const snowFill = isUnlocked ? '#F8FAFC' : isDark ? '#475569' : '#CBD5E1';

            const snowLeftX = x - 18;
            const snowRightX = x + 18;
            const snowY = peakY + 36;

            return (
              <g
                key={world.id}
                onMouseEnter={() => setFocusedWorldId(world.id)}
                onFocus={() => setFocusedWorldId(world.id)}
                onClick={() => onSelectWorld(world.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectWorld(world.id);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Ngọn núi ${world.id}: ${world.name}`}
                className="cursor-pointer focus:outline-none"
                opacity={isHighlighted ? 1 : 0.36}
              >
                <title>{`Ngọn núi ${world.id}: ${world.name}`}</title>

                {/* Left & Right Mountain Facets */}
                <polygon
                  points={`${x},${peakY} ${leftX},${baseY} ${x},${baseY}`}
                  fill={leftSlopeFill}
                  stroke={isSelected ? '#FDE047' : 'none'}
                  strokeWidth={isSelected ? '1.5' : '0'}
                />
                <polygon
                  points={`${x},${peakY} ${x},${baseY} ${rightX},${baseY}`}
                  fill={rightSlopeFill}
                  stroke={isSelected ? '#FDE047' : 'none'}
                  strokeWidth={isSelected ? '1.5' : '0'}
                />

                {/* Snow / Crystal Summit Cap */}
                <polygon
                  points={`${x},${peakY} ${snowLeftX},${snowY} ${x - 6},${snowY - 6} ${x},${snowY + 3} ${x + 7},${snowY - 5} ${snowRightX},${snowY}`}
                  fill={snowFill}
                />

                {/* Peak Flag on Current or Completed Mountain */}
                {(isCurrentActive || isCompleted) && (
                  <g>
                    <line
                      x1={x}
                      y1={peakY}
                      x2={x}
                      y2={peakY - 20}
                      stroke="#F8FAFC"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <polygon
                      points={`${x},${peakY - 20} ${x + 16},${peakY - 14} ${x},${peakY - 9}`}
                      fill={isCompleted ? '#10B981' : '#F59E0B'}
                    />
                  </g>
                )}

                {/* Mountain Number Marker */}
                <circle
                  cx={x}
                  cy={baseY - 28}
                  r="13.5"
                  fill={
                    isCompleted
                      ? '#10B981'
                      : isUnlocked
                      ? '#F59E0B'
                      : isDark
                      ? '#0F172A'
                      : '#FFFFFF'
                  }
                  stroke={isSelected ? '#FEF08A' : isUnlocked ? '#FFFFFF' : '#94A3B8'}
                  strokeWidth={isSelected ? '2.5' : '2'}
                />
                <text
                  x={x}
                  y={baseY - 23.5}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="800"
                  fill={isUnlocked ? '#FFFFFF' : isDark ? '#CBD5E1' : '#475569'}
                >
                  {world.id}
                </text>

                {/* Valley Label & Progress */}
                <text
                  x={x}
                  y={233}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="800"
                  fill="#FFFFFF"
                >
                  {`Núi ${world.id}`}
                </text>
                <text
                  x={x}
                  y={248}
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="600"
                  fill="#E0F2FE"
                >
                  {`${completedCount}/10 · ${stars}★`}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Single Quick-Action Strip for the Selected / Hovered Mountain */}
      <div className="px-4 sm:px-5 py-3.5 border-t border-current/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className={`text-xs font-bold ${palette.accentText}`}>
            Ngọn núi {activeNode.world.id} · Màn {activeNode.world.startLevelId}–{activeNode.world.endLevelId} · {activeNode.completedCount}/10 màn · {activeNode.stars}/30 ★
          </div>
          <div className={`font-display font-bold text-sm sm:text-base truncate ${palette.headingText}`}>
            {activeNode.world.name} — <span className={`font-normal text-xs sm:text-sm ${palette.mutedText}`}>{activeNode.world.topic}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSelectWorld(activeNode.world.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${palette.subCard}`}
          >
            Xem 10 màn
          </button>

          {activeNode.isUnlocked ? (
            <button
              type="button"
              onClick={() => onStartLevel(activeNode.nextPlayableLevel)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${palette.primaryBtn}`}
            >
              {activeNode.isCompleted ? (
                <RotateCcw className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current" />
              )}
              <span>
                {activeNode.isCompleted
                  ? 'Chơi lại'
                  : `Thử thách Màn ${activeNode.nextPlayableLevel}`}
              </span>
            </button>
          ) : (
            <span
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap ${palette.subCard} opacity-80`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Cần qua Màn {activeNode.world.startLevelId - 1}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
