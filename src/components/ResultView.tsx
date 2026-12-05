import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Star,
  RotateCcw,
  ArrowRight,
  Map,
  Trophy,
  CheckCircle2,
  XCircle,
  BookOpen,
  Unlock
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { getWorldById } from '../data/subjectsAndServers';
import { getThemePalette } from '../utils/themePalettes';
import { DiamondIcon } from './DiamondIcon';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const ResultView: React.FC = () => {
  const {
    profile,
    lastQuizResult,
    startLevelQuiz,
    startMistakeReviewQuiz,
    navigateTo
  } = useGame();
  const palette = getThemePalette(profile.theme);

  useEffect(() => {
    if (lastQuizResult?.passed && !profile.reducedMotion) {
      confetti({
        particleCount: lastQuizResult.starsEarned === 3 ? 110 : 60,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [lastQuizResult, profile.reducedMotion]);

  if (!lastQuizResult) {
    return (
      <div className={`max-w-xl mx-auto my-12 px-6 py-12 text-center rounded-2xl ${palette.card}`}>
        <p className={`${palette.mutedText} mb-4`}>Chưa có kết quả lượt chơi gần đây.</p>
        <button
          onClick={() => navigateTo('map')}
          className={`px-5 py-2.5 rounded-xl ${palette.primaryBtn} font-bold text-sm cursor-pointer`}
        >
          Về bản đồ thế giới
        </button>
      </div>
    );
  }

  const world = getWorldById(lastQuizResult.worldId);
  const nextLevelId = lastQuizResult.levelId + 1;
  const canPlayNext =
    lastQuizResult.mode === 'level' &&
    nextLevelId <= 100 &&
    nextLevelId <= profile.unlockedLevels;

  const wrongIds = lastQuizResult.answeredDetails
    .filter((d) => !d.isCorrect)
    .map((d) => d.question.id);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 pb-16 space-y-6">
      <div className={`rounded-2xl p-6 sm:p-8 text-center ${palette.card}`}>
        <div className={`text-xs font-bold uppercase tracking-wider ${palette.accentText} mb-3`}>
          {lastQuizResult.mode === 'review'
            ? 'Kết quả Ôn tập Sổ tay lỗi sai'
            : `Ngọn núi ${world.id}: ${world.name} · Màn ${lastQuizResult.levelId}`}
        </div>

        <div className="flex items-center justify-center gap-3 mb-4">
          {[1, 2, 3].map((s) => (
            <Star
              key={s}
              className={`w-11 h-11 transition-transform ${
                s <= lastQuizResult.starsEarned
                  ? 'text-amber-400 fill-amber-400 scale-110 drop-shadow-[0_0_12px_rgba(251,191,36,0.45)]'
                  : 'text-slate-400 opacity-35'
              }`}
            />
          ))}
        </div>

        <h1 className={`font-display font-extrabold text-2xl sm:text-3xl mb-2 ${palette.headingText}`}>
          {lastQuizResult.passed
            ? lastQuizResult.starsEarned === 3
              ? 'Xuất sắc! Chinh phục hoàn hảo!'
              : 'Chúc mừng! Bạn đã vượt ải!'
            : 'Chưa vượt ải — Hãy thử lại nhé!'}
        </h1>

        <p className={`text-sm ${palette.mutedText} mb-6 font-mono-num`}>
          Trả lời đúng{' '}
          <span className={`font-bold ${palette.headingText}`}>
            {lastQuizResult.score}/{lastQuizResult.totalQuestions}
          </span>{' '}
          câu · Chuỗi đúng cao nhất:{' '}
          <span className="font-bold text-orange-500">{lastQuizResult.maxSessionStreak}</span>
          {!lastQuizResult.passed && lastQuizResult.mode === 'level' && (
            <span> · Cần tối thiểu 7/10 câu đúng để vượt ải</span>
          )}
        </p>

        {lastQuizResult.unlockedNextLevel && (
          <div className="max-w-md mx-auto mb-4 p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-500 text-emerald-500 text-xs font-bold flex items-center justify-center gap-2">
            <Unlock className="w-4 h-4" />
            <span>Đã mở khóa Màn {nextLevelId}!</span>
          </div>
        )}

        {lastQuizResult.newlyUnlockedBadges.length > 0 && (
          <div className="max-w-md mx-auto mb-5 p-3.5 rounded-xl bg-amber-500/20 border border-amber-500 text-amber-500 text-xs font-bold flex items-center justify-center gap-2">
            <Trophy className="w-4 h-4" />
            <span>Huy hiệu mới: {lastQuizResult.newlyUnlockedBadges.join(', ')}</span>
          </div>
        )}

        <div className={`max-w-md mx-auto rounded-xl p-4 text-xs font-mono-num space-y-2 mb-7 text-left ${palette.subCard}`}>
          <div className={`flex items-center justify-between ${palette.bodyText}`}>
            <span className="inline-flex items-center gap-1">
              <span>Trả lời đúng ({lastQuizResult.score} × 10</span>
              <DiamondIcon className="w-3.5 h-3.5" />
              <span>)</span>
            </span>
            <span className="font-bold inline-flex items-center gap-1 text-sky-500">
              <span>+{lastQuizResult.xpBreakdown.correctAnswersXp}</span>
              <DiamondIcon className="w-3.5 h-3.5" />
            </span>
          </div>
          {lastQuizResult.xpBreakdown.firstCompletionBonusXp > 0 && (
            <div className="flex items-center justify-between text-emerald-500">
              <span>Thưởng vượt ải lần đầu</span>
              <span className="font-bold inline-flex items-center gap-1">
                <span>+{lastQuizResult.xpBreakdown.firstCompletionBonusXp}</span>
                <DiamondIcon className="w-3.5 h-3.5" />
              </span>
            </div>
          )}
          {lastQuizResult.xpBreakdown.firstThreeStarsBonusXp > 0 && (
            <div className="flex items-center justify-between text-amber-500">
              <span>Thưởng đạt 3 sao lần đầu</span>
              <span className="font-bold inline-flex items-center gap-1">
                <span>+{lastQuizResult.xpBreakdown.firstThreeStarsBonusXp}</span>
                <DiamondIcon className="w-3.5 h-3.5" />
              </span>
            </div>
          )}
          {lastQuizResult.xpBreakdown.streakBonusXp > 0 && (
            <div className="flex items-center justify-between text-orange-500">
              <span>Thưởng chuỗi 5 câu đúng liên tiếp</span>
              <span className="font-bold inline-flex items-center gap-1">
                <span>+{lastQuizResult.xpBreakdown.streakBonusXp}</span>
                <DiamondIcon className="w-3.5 h-3.5" />
              </span>
            </div>
          )}
          <div className="pt-2 border-t border-current/10 flex items-center justify-between text-sm font-extrabold text-sky-500">
            <span className="flex items-center gap-1.5">
              <DiamondIcon className="w-4 h-4" />
              <span>Tổng kim cương nhận được</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span>+{lastQuizResult.xpBreakdown.totalXp}</span>
              <DiamondIcon className="w-4 h-4" />
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {lastQuizResult.mode === 'level' && (
            <button
              onClick={() => startLevelQuiz(lastQuizResult.levelId)}
              className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl ${palette.subCard} font-bold text-sm transition-all cursor-pointer`}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Chơi lại Màn {lastQuizResult.levelId}</span>
            </button>
          )}

          {canPlayNext && (
            <button
              onClick={() => startLevelQuiz(nextLevelId)}
              className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl ${palette.primaryBtn} hover:brightness-105 font-display font-bold text-sm transition-all cursor-pointer`}
            >
              <span>Chinh phục Màn {nextLevelId}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          {wrongIds.length > 0 && (
            <button
              onClick={() => startMistakeReviewQuiz(wrongIds)}
              className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl ${palette.ctaBtn} font-bold text-sm transition-all cursor-pointer`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Ôn lại {wrongIds.length} câu sai</span>
            </button>
          )}

          <button
            onClick={() => navigateTo('map')}
            className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl ${palette.subCard} text-sm font-bold transition-all cursor-pointer`}
          >
            <Map className="w-4 h-4" />
            <span>Bản đồ thế giới</span>
          </button>
        </div>
      </div>

      <div className={`rounded-2xl p-6 ${palette.card}`}>
        <h2 className={`font-display font-bold text-lg mb-4 ${palette.headingText}`}>
          Chi tiết bài làm ({lastQuizResult.answeredDetails.length} câu)
        </h2>

        <div className="space-y-4">
          {lastQuizResult.answeredDetails.map((item, idx) => (
            <div
              key={item.question.id + '_' + idx}
              className={`p-4 rounded-xl border ${
                item.isCorrect
                  ? 'border-emerald-500/70 bg-emerald-500/15'
                  : 'border-rose-500/70 bg-rose-500/15'
              }`}
            >
              <div className="flex items-start gap-3">
                {item.isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1.5 flex-1">
                  <div className={`text-sm font-bold ${palette.headingText}`}>
                    Câu {idx + 1}: {item.question.question}
                  </div>
                  <div className="text-xs flex flex-wrap gap-x-4 gap-y-1">
                    <span
                      className={
                        item.isCorrect
                          ? 'text-emerald-500 font-semibold'
                          : 'text-rose-500 font-semibold'
                      }
                    >
                      Bạn chọn: {OPTION_LETTERS[item.selectedOption]}.{' '}
                      {item.question.options[item.selectedOption]}
                    </span>
                    {!item.isCorrect && (
                      <span className="text-emerald-500 font-semibold">
                        Đáp án đúng: {OPTION_LETTERS[item.question.correctAnswer]}.{' '}
                        {item.question.options[item.question.correctAnswer]}
                      </span>
                    )}
                  </div>
                  <p className={`text-xs ${palette.bodyText} leading-relaxed pt-1`}>
                    <span className="font-semibold">Giải thích: </span>
                    {item.question.explanation}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
