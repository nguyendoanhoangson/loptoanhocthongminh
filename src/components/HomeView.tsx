import React, { useState } from 'react';
import {
  Map,
  BookOpen,
  Star,
  Flame,
  CheckCircle2,
  Circle,
  Sparkles,
  History,
  X,
  Award,
  Lock,
  Gamepad2
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import {
  WORLDS,
  QUESTS,
  getPlayerRank,
  getNextPlayerRank
} from '../data/worlds';
import { getWorldById } from '../data/subjectsAndServers';
import { ExplorerAvatar } from './ExplorerAvatar';
import { getThemePalette } from '../utils/themePalettes';
import { soundManager } from '../utils/sound';
import { DiamondIcon } from './DiamondIcon';

export const HomeView: React.FC = () => {
  const {
    profile,
    levels,
    mistakes,
    history,
    arcadeRuns,
    isGuest,
    navigateTo,
    startLevelQuiz,
    startMistakeReviewQuiz
  } = useGame();
  const [isStarsModalOpen, setIsStarsModalOpen] = useState(false);

  const currentRank = getPlayerRank(profile.xp);
  const nextRank = getNextPlayerRank(profile.xp);
  const palette = getThemePalette(profile.theme);

  const levelStars = Object.values(levels).reduce((acc, l) => acc + l.stars, 0);
  const arcadeStars = arcadeRuns.reduce(
    (acc, r) => acc + (r.starsEarned ?? (r.won ? Math.max(1, Math.min(3, r.livesLeft)) : 0)),
    0
  );
  const totalStars = levelStars + arcadeStars;
  const unmasteredMistakes = Object.values(mistakes).filter((m) => !m.mastered);

  const nextLevelId = Math.min(100, profile.unlockedLevels);
  const nextWorldId = Math.floor((nextLevelId - 1) / 10) + 1;
  const currentMathWorld = WORLDS.find((w) => w.id === nextWorldId) || WORLDS[0];
  const heroBgImage = currentMathWorld.imageUrl;

  const xpProgressPercent = nextRank
    ? Math.min(
        100,
        Math.round(((profile.xp - currentRank.minXp) / (nextRank.minXp - currentRank.minXp)) * 100)
      )
    : 100;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-16 space-y-8">
      {/* Top Hero Expedition Banner */}
      <div
        className={`w-full max-w-3xl mx-auto relative overflow-hidden rounded-3xl bg-gradient-to-r ${palette.heroBg} border-2 ${palette.heroBorder} p-6 sm:p-7 text-white shadow-2xl`}
      >
        <div className="absolute inset-0">
          <img
            src={heroBgImage}
            alt={currentMathWorld.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-35 saturate-150"
          />
          <div className={`absolute inset-0 bg-gradient-to-r ${palette.heroOverlay}`} />
        </div>

        <div className="relative z-10 flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 min-w-0">
            {/* Live Customizable Kid Explorer Stage */}
            <button
              type="button"
              onClick={() => navigateTo('wardrobe')}
              title="Mở trang phục cho nhân vật"
              className="group relative w-32 h-32 sm:w-36 sm:h-36 rounded-3xl bg-gradient-to-b from-sky-200/35 via-rose-200/25 to-amber-200/30 border-2 border-amber-300/60 hover:border-amber-300 flex items-center justify-center shrink-0 overflow-hidden shadow-lg transition-all cursor-pointer"
            >
              <ExplorerAvatar
                gender={profile.characterGender}
                hat={profile.wardrobeHat}
                outfit={profile.wardrobeOutfit}
                accessory="none"
                hairColor={profile.wardrobeHairColor}
                size="lg"
                className="transition-transform duration-300 group-hover:scale-105"
              />
            </button>

            <div className="space-y-2.5 flex-1 min-w-0">
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl drop-shadow-xs whitespace-nowrap truncate">
                Xin chào, {profile.displayName}!
              </h1>

              <p className="text-sm text-white/95 leading-snug whitespace-nowrap truncate">
                Chặng Toán học kế tiếp:{' '}
                <span className="font-bold text-yellow-200">
                  Màn {nextLevelId} ({currentMathWorld.name})
                </span>
              </p>

              {/* Diamond Bar to Next Rank */}
              <div className="pt-1 w-full">
                <div className="flex items-center justify-between gap-3 text-xs font-mono-num mb-1.5 whitespace-nowrap">
                  <span className="inline-flex items-center gap-1.5 text-cyan-200 font-bold shrink-0">
                    <DiamondIcon className="w-4 h-4" />
                    <span>{profile.xp.toLocaleString('vi-VN')} kim cương</span>
                  </span>
                  <span className="text-white/90 truncate inline-flex items-center gap-1">
                    {nextRank ? (
                      <>
                        <span>Còn {(nextRank.minXp - profile.xp).toLocaleString('vi-VN')}</span>
                        <DiamondIcon className="w-3.5 h-3.5" />
                        <span>lên {nextRank.title}</span>
                      </>
                    ) : (
                      'Đã đạt cấp bậc tối đa!'
                    )}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-white/25 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-yellow-300 via-amber-300 to-cyan-300 transition-all duration-500"
                    style={{ width: `${xpProgressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Interactive Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => {
            soundManager.playClick();
            setIsStarsModalOpen(true);
          }}
          className={`p-5 rounded-2xl text-left transition-all hover:-translate-y-0.5 hover:shadow-xl cursor-pointer ${palette.card}`}
        >
          <div className={`flex items-center justify-between text-xs font-semibold ${palette.mutedText} mb-2`}>
            <span>Tổng số sao</span>
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <div className={`font-mono-num font-extrabold text-2xl ${palette.headingText}`}>
              {totalStars} <span className="text-sm font-bold text-amber-500">★</span>
            </div>
            <span className={`text-xs font-bold ${palette.linkText} whitespace-nowrap`}>
              Xem chi tiết →
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigateTo('analytics')}
          className={`p-5 rounded-2xl text-left transition-all hover:-translate-y-0.5 hover:shadow-xl cursor-pointer ${palette.card} ${
            isGuest ? 'opacity-85' : ''
          }`}
        >
          <div className={`flex items-center justify-between text-xs font-semibold ${palette.mutedText} mb-2`}>
            <span>Chuỗi đúng kỷ lục</span>
            {isGuest ? (
              <Lock className="w-4 h-4 text-rose-500" />
            ) : (
              <Flame className="w-4 h-4 text-orange-500" />
            )}
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <div className={`font-mono-num font-extrabold text-2xl ${palette.headingText}`}>
              {profile.bestStreak} <span className={`text-sm font-normal ${palette.mutedText}`}>câu</span>
            </div>
            <span
              className={`inline-flex items-center gap-1 text-xs font-bold ${
                isGuest ? 'text-rose-500' : palette.linkText
              } whitespace-nowrap`}
            >
              {isGuest ? (
                <>
                  <Lock className="w-3 h-3" />
                  <span>Đăng nhập →</span>
                </>
              ) : (
                <span>Thống kê →</span>
              )}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            unmasteredMistakes.length > 0 ? startMistakeReviewQuiz() : navigateTo('mistakes')
          }
          className={`p-5 rounded-2xl text-left transition-all hover:-translate-y-0.5 hover:shadow-xl cursor-pointer ${palette.card}`}
        >
          <div className={`flex items-center justify-between text-xs font-semibold ${palette.mutedText} mb-2`}>
            <span>Câu cần ôn tập</span>
            <BookOpen className="w-4 h-4 text-rose-500" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <div className={`font-mono-num font-extrabold text-2xl ${palette.headingText}`}>
              {unmasteredMistakes.length}
            </div>
            <span className={`text-xs font-bold ${palette.linkText} whitespace-nowrap`}>
              {unmasteredMistakes.length > 0 ? 'Ôn ngay →' : 'Mở sổ tay →'}
            </span>
          </div>
        </button>
      </div>

      {/* Main 2-Column Content: Quests & Current World + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Expedition Quests */}
        <div className="lg:col-span-2 space-y-6">
          <div className={`${palette.card} rounded-2xl p-6`}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className={`font-display font-extrabold text-lg flex items-center gap-2 ${palette.headingText}`}>
                  <Sparkles className={`w-5 h-5 ${palette.accentText}`} />
                  <span>Nhiệm vụ Toán học</span>
                </h2>
                <p className={`text-xs ${palette.mutedText}`}>
                  Hoàn thành theo tốc độ của riêng bạn, rèn luyện phản xạ tính toán và tư duy hình học.
                </p>
              </div>
              <button
                onClick={() => navigateTo('badges')}
                className={`inline-flex items-center gap-1 text-xs font-bold ${
                  isGuest ? 'text-rose-500' : palette.linkText
                } hover:underline cursor-pointer shrink-0`}
              >
                {isGuest && <Lock className="w-3.5 h-3.5" />}
                <span>Xem huy hiệu</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {QUESTS.map((q) => {
                const progress = q.getCurrentProgress(profile, levels, mistakes);
                const done = progress >= q.target;
                const pct = Math.min(100, Math.round((progress / q.target) * 100));
                return (
                  <div
                    key={q.id}
                    className={`p-4 rounded-xl transition-all ${
                      done ? palette.doneSubCard : palette.subCard
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className={`font-bold text-sm flex items-center gap-2 ${palette.headingText}`}>
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        ) : (
                          <Circle className={`w-4 h-4 ${palette.accentText} opacity-70 shrink-0`} />
                        )}
                        <span>{q.title}</span>
                      </h3>
                      <span className={`font-mono-num text-xs font-extrabold ${palette.accentText}`}>
                        {progress}/{q.target}
                      </span>
                    </div>
                    <p className={`text-xs ${palette.mutedText} mb-3 leading-relaxed`}>
                      {q.description}
                    </p>
                    <div className={`h-2 w-full rounded-full ${palette.progressTrack} overflow-hidden mb-2`}>
                      <div
                        className={`h-full rounded-full transition-all ${
                          done ? 'bg-emerald-500' : palette.progressFill
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className={`text-[11px] font-bold ${palette.accentText}`}>
                      {done ? 'Đã hoàn thành!' : q.rewardText}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Col: Recent Match History & Mistake Notebook CTA */}
        <div className="space-y-6">
          <div className={`${palette.card} rounded-2xl p-6`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className={`font-display font-extrabold text-base flex items-center gap-2 ${palette.headingText}`}>
                <History className={`w-4 h-4 ${palette.accentText}`} />
                <span>Lịch sử gần đây</span>
              </h2>
              <button
                onClick={() => navigateTo('analytics')}
                className={`inline-flex items-center gap-1 text-xs font-bold ${
                  isGuest ? 'text-rose-500' : palette.linkText
                } hover:underline cursor-pointer`}
              >
                {isGuest && <Lock className="w-3.5 h-3.5" />}
                <span>Chi tiết</span>
              </button>
            </div>

            {history.length === 0 ? (
              <div className={`py-8 text-center text-xs ${palette.mutedText}`}>
                Chưa có lượt chơi nào. Hãy chọn vùng đất Toán học và bắt đầu thử thách đầu tiên!
              </div>
            ) : (
              <div className="space-y-2.5">
                {history.slice(0, 5).map((h) => {
                  const w = getWorldById(h.worldId);
                  return (
                    <div
                      key={h.id}
                      onClick={() => startLevelQuiz(h.levelId)}
                      className={`p-3 rounded-xl ${palette.subCard} flex items-center justify-between gap-3 cursor-pointer transition-all`}
                    >
                      <div className="min-w-0">
                        <div className={`text-xs font-bold truncate ${palette.headingText}`}>
                          Màn {h.levelId} · {w.name}
                        </div>
                        <div className={`text-[11px] ${palette.mutedText} font-mono-num inline-flex items-center gap-1`}>
                          <span>{h.score}/{h.totalQuestions} câu đúng · +{h.xpEarned}</span>
                          <DiamondIcon className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div
                          className={`text-xs font-bold ${
                            h.passed ? 'text-emerald-500' : 'text-rose-500'
                          }`}
                        >
                          {h.passed ? `${h.starsEarned} ★` : 'Chưa đạt'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className={`${palette.ctaCard} rounded-2xl p-6 shadow-md`}>
            <h3 className={`font-display font-extrabold text-base mb-2 flex items-center gap-2 ${palette.headingText}`}>
              <BookOpen className={`w-4 h-4 ${palette.accentText}`} />
              <span>Sổ tay lỗi sai thông minh</span>
            </h3>
            <p className={`text-xs ${palette.mutedText} leading-relaxed mb-4`}>
              {unmasteredMistakes.length > 0
                ? `Bạn đang có ${unmasteredMistakes.length} bài toán chưa nắm vững. Ôn tập lại ngay để biến lỗi sai thành kiến thức chắc chắn!`
                : 'Tuyệt vời! Hiện bạn không còn bài toán lỗi sai nào chưa ôn tập.'}
            </p>
            <button
              onClick={() => navigateTo('mistakes')}
              className={`w-full py-2.5 px-4 rounded-xl ${palette.ctaBtn} font-bold text-xs shadow-sm transition-all cursor-pointer`}
            >
              Mở Sổ tay lỗi sai
            </button>
          </div>
        </div>
      </div>

      {/* Stars Detail Modal */}
      {isStarsModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
          onClick={() => setIsStarsModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg rounded-3xl p-6 space-y-5 ${palette.card}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
                  <Star className="w-6 h-6 fill-amber-400 text-amber-500" />
                </div>
                <div>
                  <h2 className={`font-display font-extrabold text-lg ${palette.headingText}`}>
                    Tổng Số Sao Thành Tích: {totalStars} ★
                  </h2>
                  <p className={`text-xs ${palette.mutedText}`}>
                    Tích lũy sao khi chiến thắng mini-game hoặc vượt ải trên bản đồ Toán học.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsStarsModalOpen(false)}
                className={`p-2 rounded-xl ${palette.inactiveTab} transition-colors cursor-pointer`}
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className={`p-4 rounded-2xl ${palette.subCard}`}>
                <div className={`text-xs font-semibold ${palette.mutedText}`}>Từ Trò chơi</div>
                <div className="font-mono-num font-extrabold text-2xl text-amber-500 mt-1">
                  {arcadeStars} ★
                </div>
                <div className={`text-[11px] ${palette.mutedText} mt-0.5`}>
                  Tối đa 3★ mỗi lượt thắng
                </div>
              </div>
              <div className={`p-4 rounded-2xl ${palette.subCard}`}>
                <div className={`text-xs font-semibold ${palette.mutedText}`}>Từ Bản đồ</div>
                <div className="font-mono-num font-extrabold text-2xl text-amber-500 mt-1">
                  {levelStars} ★
                </div>
                <div className={`text-[11px] ${palette.mutedText} mt-0.5`}>
                  Đạt 7–10/10 câu mỗi ải
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setIsStarsModalOpen(false);
                  navigateTo('badges');
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl ${palette.subCard} text-xs font-bold cursor-pointer ${
                  isGuest ? 'text-rose-500' : ''
                }`}
              >
                {isGuest ? <Lock className="w-4 h-4 text-rose-500" /> : <Award className="w-4 h-4" />}
                <span>Xem Huy hiệu</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsStarsModalOpen(false);
                  navigateTo('games');
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl ${palette.ctaBtn} text-xs font-bold cursor-pointer`}
              >
                <Gamepad2 className="w-4 h-4" />
                <span>Chơi Trò chơi</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsStarsModalOpen(false);
                  navigateTo('map');
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl ${palette.primaryBtn} text-xs font-bold cursor-pointer`}
              >
                <Map className="w-4 h-4" />
                <span>Mở Ôn tập</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
