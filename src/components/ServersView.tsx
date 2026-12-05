import React, { useMemo, useState } from 'react';
import { Trophy, Crown, Medal, RefreshCw, Flame, Star } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { FEATURED_MINI_GAMES, MINI_GAMES } from '../data/subjectsAndServers';
import { MiniGameId } from '../types/game';
import { getThemePalette } from '../utils/themePalettes';
import { ExplorerAvatar } from './ExplorerAvatar';
import { DiamondIcon } from './DiamondIcon';

export const ServersView: React.FC = () => {
  const {
    profile,
    firebaseUser,
    levels,
    arcadeRuns,
    leaderboard,
    isLoadingLeaderboard,
    refreshLeaderboard
  } = useGame();

  const [gameFilter, setGameFilter] = useState<'all' | MiniGameId>('all');
  const palette = getThemePalette(profile.theme);

  const levelStars = Object.values(levels).reduce((acc, l) => acc + l.stars, 0);
  const arcadeStars = arcadeRuns.reduce(
    (acc, r) => acc + (r.starsEarned ?? (r.won ? Math.max(1, Math.min(3, r.livesLeft)) : 0)),
    0
  );
  const totalStars = levelStars + arcadeStars;

  const filteredLeaderboard = useMemo(() => {
    if (gameFilter === 'all') return leaderboard;
    return leaderboard.filter((entry) => entry.favoriteGameId === gameFilter);
  }, [leaderboard, gameFilter]);

  const isCurrentUserRow = (uid: string) =>
    uid === profile.uid || (Boolean(firebaseUser?.uid) && uid === firebaseUser?.uid);

  const allGames = [...FEATURED_MINI_GAMES, ...MINI_GAMES];
  const getGameMeta = (id: MiniGameId) =>
    allGames.find((g) => g.id === id) || FEATURED_MINI_GAMES[0];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pb-16 space-y-6">
      {/* Header */}
      <div className={`flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl p-5 sm:p-6 ${palette.card}`}>
        <div>
          <p className={`text-xs font-bold uppercase tracking-wider ${palette.accentText} mb-1`}>
            Thi đua thành tích Toán học
          </p>
          <h1 className={`font-display font-extrabold text-2xl sm:text-3xl flex items-center gap-2.5 ${palette.headingText}`}>
            <Trophy className="w-7 h-7 text-amber-500" />
            <span>Bảng xếp hạng</span>
          </h1>
          <p className={`text-xs sm:text-sm ${palette.mutedText} mt-1`}>
            Vinh danh các nhà thám hiểm đạt điểm cao nhất và chuỗi trả lời đúng ấn tượng trên Mathquiz.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => void refreshLeaderboard()}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${palette.subCard}`}
          >
            <RefreshCw className={`w-4 h-4 ${isLoadingLeaderboard ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* Current Explorer Stats Summary */}
      <div className={`rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${palette.doneSubCard}`}>
        <div className="flex items-center gap-3.5 min-w-0">
          <ExplorerAvatar
            gender={profile.characterGender}
            hat={profile.wardrobeHat}
            outfit={profile.wardrobeOutfit}
            accessory="none"
            hairColor={profile.wardrobeHairColor}
            size="md"
            className="!w-14 !h-14 shrink-0"
          />
          <div className="min-w-0">
            <div className={`text-[11px] font-bold uppercase tracking-wider ${palette.accentText}`}>
              Thành tích của bạn
            </div>
            <div className={`font-display font-extrabold text-lg truncate ${palette.headingText}`}>
              {profile.displayName}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:gap-5 font-mono-num">
          <div className={`px-3.5 py-2 rounded-xl text-center ${palette.subCard}`}>
            <div className={`text-[10px] font-bold uppercase ${palette.mutedText}`}>Kim cương</div>
            <div className="text-base font-extrabold text-sky-500 inline-flex items-center gap-1">
              <span>{profile.xp.toLocaleString('vi-VN')}</span>
              <DiamondIcon className="w-4 h-4" />
            </div>
          </div>
          <div className={`px-3.5 py-2 rounded-xl text-center ${palette.subCard}`}>
            <div className={`text-[10px] font-bold uppercase ${palette.mutedText}`}>Tổng sao</div>
            <div className="text-base font-extrabold text-amber-500 inline-flex items-center gap-1">
              <span>{totalStars}</span>
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            </div>
          </div>
          <div className={`px-3.5 py-2 rounded-xl text-center ${palette.subCard}`}>
            <div className={`text-[10px] font-bold uppercase ${palette.mutedText}`}>Chuỗi max</div>
            <div className={`text-base font-extrabold inline-flex items-center gap-1 ${palette.headingText}`}>
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              <span>{profile.bestStreak}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Rankings List */}
      <div className={`rounded-2xl p-5 sm:p-6 space-y-5 ${palette.card}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className={`font-display font-extrabold text-lg flex items-center gap-2 ${palette.headingText}`}>
            <Crown className="w-5 h-5 text-amber-500" />
            <span>Bảng Vàng Kỷ Lục</span>
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setGameFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
              gameFilter === 'all' ? palette.navActive : palette.subCard
            }`}
          >
            Tất cả trò chơi
          </button>
          {MINI_GAMES.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGameFilter(g.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                gameFilter === g.id ? palette.navActive : palette.subCard
              }`}
            >
              {g.emoji} {g.title}
            </button>
          ))}
        </div>

        {filteredLeaderboard.length === 0 ? (
          <div className={`py-12 text-center space-y-3 ${palette.mutedText}`}>
            <p className="text-sm">
              Chưa có kỷ lục nào trong mục này.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredLeaderboard.map((entry, idx) => {
              const isMe = isCurrentUserRow(entry.uid);
              const meta = getGameMeta(entry.favoriteGameId);
              return (
                <div
                  key={entry.uid}
                  className={`p-3.5 sm:p-4 rounded-2xl flex items-center justify-between gap-4 transition-all ${
                    isMe ? palette.doneSubCard : palette.subCard
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl font-mono-num font-extrabold text-sm flex items-center justify-center shrink-0 ${
                        idx === 0
                          ? 'bg-amber-400/25 text-amber-500 border border-amber-400/50'
                          : idx === 1
                          ? 'bg-slate-400/25 text-slate-500 border border-slate-400/40'
                          : idx === 2
                          ? 'bg-orange-400/25 text-orange-500 border border-orange-400/40'
                          : 'bg-current/10'
                      }`}
                    >
                      {idx === 0 ? <Medal className="w-4 h-4" /> : `#${idx + 1}`}
                    </div>

                    <ExplorerAvatar
                      gender={entry.characterGender}
                      hat={entry.wardrobeHat}
                      outfit={entry.wardrobeOutfit}
                      accessory="none"
                      size="sm"
                      className="!w-10 !h-10 shrink-0"
                    />

                    <div className="min-w-0">
                      <div className={`font-display font-bold text-sm truncate ${palette.headingText}`}>
                        {entry.displayName} {isMe && <span className={palette.accentText}>(Bạn)</span>}
                      </div>
                      <div className={`text-[11px] ${palette.mutedText} truncate`}>
                        {meta.emoji} {meta.title} · {entry.gamesPlayed} lượt · Chuỗi {entry.bestStreak}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0 font-mono-num">
                    <div className="font-extrabold text-base text-amber-500">
                      {entry.bestScore.toLocaleString('vi-VN')}
                    </div>
                    <div className={`text-[11px] ${palette.mutedText}`}>điểm</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
