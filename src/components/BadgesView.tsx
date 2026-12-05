import React from 'react';
import {
  Award,
  Footprints,
  Atom,
  Zap,
  Leaf,
  Flame,
  Trophy,
  Crown,
  Lock,
  CheckCircle2,
  Shield,
  Calculator,
  Sigma,
  Triangle
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { BADGES, PLAYER_RANKS, getPlayerRank } from '../data/worlds';
import { getThemePalette } from '../utils/themePalettes';
import { DiamondIcon } from './DiamondIcon';

export const BadgesView: React.FC = () => {
  const { profile, levels } = useGame();
  const currentRank = getPlayerRank(profile.xp);
  const palette = getThemePalette(profile.theme);

  const getBadgeIcon = (iconName: string, unlocked: boolean) => {
    const cls = `w-7 h-7 ${unlocked ? 'text-amber-400' : 'text-slate-400'}`;
    switch (iconName) {
      case 'Footprints':
        return <Footprints className={cls} />;
      case 'Calculator':
        return <Calculator className={cls} />;
      case 'Sigma':
        return <Sigma className={cls} />;
      case 'Triangle':
        return <Triangle className={cls} />;
      case 'Atom':
        return <Atom className={cls} />;
      case 'Zap':
        return <Zap className={cls} />;
      case 'Leaf':
        return <Leaf className={cls} />;
      case 'Flame':
        return <Flame className={cls} />;
      case 'Trophy':
        return <Trophy className={cls} />;
      default:
        return <Crown className={cls} />;
    }
  };

  const unlockedCount = BADGES.filter((b) => b.checkUnlocked(profile, levels)).length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pb-24 md:pb-12 space-y-10">
      {/* Badges Header */}
      <div className={`rounded-2xl p-5 ${palette.card}`}>
        <p className={`text-xs font-bold uppercase tracking-wider ${palette.accentText} mb-1`}>
          Vinh danh thành tựu
        </p>
        <h1 className={`font-display font-extrabold text-2xl sm:text-3xl flex items-center gap-2.5 ${palette.headingText}`}>
          <Award className="w-7 h-7 text-amber-500" />
          <span>Bộ sưu tập Huy hiệu</span>
        </h1>
        <p className={`text-xs sm:text-sm ${palette.mutedText} mt-1 font-mono-num`}>
          Đã mở khóa: {unlockedCount}/{BADGES.length} huy hiệu danh giá
        </p>
      </div>

      {/* 7 Badges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {BADGES.map((badge) => {
          const unlocked = badge.checkUnlocked(profile, levels);
          return (
            <div
              key={badge.id}
              className={`p-5 rounded-2xl transition-all flex items-start gap-4 ${
                unlocked
                  ? palette.doneSubCard
                  : `${palette.subCard} opacity-80`
              }`}
            >
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
                  unlocked
                    ? 'bg-amber-400/20 border border-amber-400/50'
                    : 'bg-current/10'
                }`}
              >
                {getBadgeIcon(badge.iconName, unlocked)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h3 className={`font-display font-bold text-base truncate ${palette.headingText}`}>{badge.title}</h3>
                  {unlocked ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <Lock className={`w-4 h-4 shrink-0 ${palette.mutedText}`} />
                  )}
                </div>
                <p className={`text-xs ${palette.mutedText} leading-relaxed`}>
                  {badge.description}
                </p>
                <div className="mt-2.5 text-[11px] font-bold">
                  {unlocked ? (
                    <span className="text-emerald-500">Đã đạt được</span>
                  ) : (
                    <span className={palette.mutedText}>Chưa mở khóa</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 6 Player Ranks Ladder */}
      <div className={`rounded-2xl p-6 ${palette.card}`}>
        <div className="mb-5">
          <h2 className={`font-display font-bold text-lg flex items-center gap-2 ${palette.headingText}`}>
            <Shield className={`w-5 h-5 ${palette.accentText}`} />
            <span>Hệ thống 6 Cấp bậc Nhà thám hiểm</span>
          </h2>
          <p className={`text-xs ${palette.mutedText} mt-0.5`}>
            Tích lũy kim cương qua mỗi câu trả lời đúng và vượt ải để thăng hạng danh hiệu.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {PLAYER_RANKS.map((r) => {
            const isCurrent = r.id === currentRank.id;
            const isAchieved = profile.xp >= r.minXp;
            return (
              <div
                key={r.id}
                className={`p-4 rounded-xl transition-all ${
                  isCurrent
                    ? `${palette.doneSubCard} ring-2 ring-amber-400/50`
                    : isAchieved
                    ? palette.subCard
                    : `${palette.subCard} opacity-65`
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span
                    className="font-display font-bold text-sm"
                    style={{ color: r.badgeColor }}
                  >
                    {r.title}
                  </span>
                  <span className={`font-mono-num text-[11px] font-bold inline-flex items-center gap-1 ${palette.mutedText}`}>
                    <span>
                      {r.maxXp
                        ? `${r.minXp.toLocaleString('vi-VN')}–${r.maxXp.toLocaleString('vi-VN')}`
                        : `≥ ${r.minXp.toLocaleString('vi-VN')}`}
                    </span>
                    <DiamondIcon className="w-3.5 h-3.5" />
                  </span>
                </div>
                <p className={`text-xs ${palette.mutedText} leading-relaxed`}>
                  {r.description}
                </p>
                {isCurrent && (
                  <div className={`mt-2 text-[11px] font-bold ${palette.accentText}`}>
                    ● Cấp bậc hiện tại của bạn
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
