import React, { useState } from 'react';
import { Map as MapIcon } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { WORLDS } from '../data/worlds';
import { WorldMetadata } from '../types/game';
import { getThemePalette } from '../utils/themePalettes';
import { soundManager } from '../utils/sound';
import { MountainRangeBridgeMap } from './MountainRangeBridgeMap';

type DomainFilter = 'all' | 'arithmetic' | 'algebra' | 'geometry' | 'applied';

export const WorldMapView: React.FC = () => {
  const { profile, levels, selectWorld, startLevelQuiz } = useGame();
  const [filter, setFilter] = useState<DomainFilter>('all');
  const palette = getThemePalette(profile.theme);

  const displayedWorlds: WorldMetadata[] =
    filter === 'all' ? WORLDS : WORLDS.filter((w) => w.domain === filter);

  const mathCompleted = Object.entries(levels)
    .filter(([id, l]) => Number(id) <= 100 && l.completed)
    .length;
  const mathStars = Object.entries(levels)
    .filter(([id]) => Number(id) <= 100)
    .reduce((s, [, l]) => s + l.stars, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pb-16 space-y-6">
      {/* Header & Domain Filter */}
      <div className={`flex flex-col lg:flex-row lg:items-end justify-between gap-4 rounded-2xl p-5 ${palette.card}`}>
        <div>
          <p className={`text-xs font-bold uppercase tracking-wider ${palette.accentText} mb-1`}>
            Ôn tập & Lộ trình 10 Ngọn núi · Mathquiz
          </p>
          <h1 className={`font-display font-extrabold text-2xl sm:text-3xl flex items-center gap-2.5 ${palette.headingText}`}>
            <MapIcon className={`w-7 h-7 ${palette.accentText}`} />
            <span>Bản đồ 10 Ngọn núi Toán học</span>
          </h1>
          <p className={`text-xs sm:text-sm ${palette.mutedText} mt-1 font-mono-num`}>
            Tiến trình bản đồ: {mathCompleted}/100 màn · Tổng sao: {mathStars}/300 ★ · Màn đã mở: Màn 1–{profile.unlockedLevels}
          </p>
        </div>

        <div className={`flex flex-wrap gap-1.5 p-1.5 rounded-xl ${palette.subCard}`}>
          {[
            { id: 'all', label: 'Tất cả (10)' },
            { id: 'arithmetic', label: 'Số học & Tỉ lệ (1–3)' },
            { id: 'algebra', label: 'Đại số & Quy luật (4–5)' },
            { id: 'geometry', label: 'Hình học (6–8)' },
            { id: 'applied', label: 'Xác suất & Toán đố (9–10)' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as DomainFilter)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                filter === tab.id ? palette.navActive : palette.inactiveTab
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive 10-Mountain Panorama with Bridges Crossing Across */}
      <MountainRangeBridgeMap
        worlds={WORLDS}
        highlightedWorldIds={new Set(displayedWorlds.map((w) => w.id))}
        unlockedLevels={profile.unlockedLevels}
        levels={levels}
        theme={profile.theme}
        onSelectWorld={(worldId) => {
          soundManager.playClick();
          selectWorld(worldId);
        }}
        onStartLevel={(levelId) => {
          soundManager.playClick();
          startLevelQuiz(levelId);
        }}
      />
    </div>
  );
};
