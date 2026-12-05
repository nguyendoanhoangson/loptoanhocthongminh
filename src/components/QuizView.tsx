import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  XCircle,
  Flame,
  ArrowRight,
  LogOut,
  Lightbulb
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { getDifficultyDisplayName } from '../data/worlds';
import { getWorldById } from '../data/subjectsAndServers';
import { soundManager } from '../utils/sound';
import { Question } from '../types/game';
import { GamePlayStage } from './GamePlayStage';
import { getThemePalette } from '../utils/themePalettes';
import { DiamondIcon } from './DiamondIcon';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const QuizView: React.FC = () => {
  const {
    profile,
    activeQuizQuestions,
    activeQuizMode,
    selectedWorldId,
    selectedLevelId,
    recordMistake,
    completeQuizSession,
    navigateTo
  } = useGame();
  const palette = getThemePalette(profile.theme);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [sessionXp, setSessionXp] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [maxSessionStreak, setMaxSessionStreak] = useState(0);
  const [streakMilestones, setStreakMilestones] = useState(0);
  const [answeredDetails, setAnsweredDetails] = useState<
    { question: Question; selectedOption: number; isCorrect: boolean; alreadyRecorded?: boolean }[]
  >([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsConfirmed(false);
    setSessionXp(0);
    setCurrentStreak(0);
    setMaxSessionStreak(0);
    setStreakMilestones(0);
    setAnsweredDetails([]);
    setIsSubmitting(false);
  }, [activeQuizQuestions]);

  if (!activeQuizQuestions || activeQuizQuestions.length === 0) {
    return (
      <div className={`max-w-xl mx-auto my-12 px-6 py-12 text-center rounded-2xl ${palette.card}`}>
        <p className={`${palette.mutedText} mb-4`}>Không tìm thấy câu hỏi cho màn chơi này.</p>
        <button
          onClick={() => navigateTo('map')}
          className={`px-5 py-2.5 rounded-xl ${palette.primaryBtn} font-bold text-sm cursor-pointer`}
        >
          Quay lại bản đồ
        </button>
      </div>
    );
  }

  const currentQuestion = activeQuizQuestions[currentIndex];
  const world = getWorldById(currentQuestion?.worldId || selectedWorldId);
  const totalQuestions = activeQuizQuestions.length;
  const progressPercent = Math.round(((currentIndex + (isConfirmed ? 1 : 0)) / totalQuestions) * 100);

  const handleSelectOption = (idx: number) => {
    if (isConfirmed) return;
    soundManager.playClick();
    setSelectedOption(idx);
  };

  const handleConfirmAnswer = () => {
    if (selectedOption === null || isConfirmed) return;
    const isCorrect = selectedOption === currentQuestion.correctAnswer;

    setIsConfirmed(true);

    if (isCorrect) {
      soundManager.playCorrect();
      const nextStreak = currentStreak + 1;
      setCurrentStreak(nextStreak);
      setMaxSessionStreak((prev) => Math.max(prev, nextStreak));

      let earned = 10;
      if (nextStreak > 0 && nextStreak % 5 === 0) {
        earned += 10;
        setStreakMilestones((prev) => prev + 1);
      }
      setSessionXp((prev) => prev + earned);
    } else {
      soundManager.playWrong();
      setCurrentStreak(0);
      void recordMistake(currentQuestion, selectedOption);
    }

    setAnsweredDetails((prev) => [
      ...prev,
      {
        question: currentQuestion,
        selectedOption,
        isCorrect,
        alreadyRecorded: !isCorrect
      }
    ]);
  };

  const handleNext = async () => {
    if (!isConfirmed || isSubmitting) return;
    if (currentIndex + 1 < totalQuestions) {
      soundManager.playClick();
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsConfirmed(false);
    } else {
      setIsSubmitting(true);
      await completeQuizSession(answeredDetails, maxSessionStreak, streakMilestones);
    }
  };

  const isCorrectCurrent =
    isConfirmed && selectedOption !== null && selectedOption === currentQuestion.correctAnswer;
  const correctCount = answeredDetails.filter((d) => d.isCorrect).length;
  const wrongCount = answeredDetails.filter((d) => !d.isCorrect).length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-20 space-y-5">
      {/* Quiz Top Bar */}
      <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 ${palette.card}`}>
        <div>
          <div className={`text-xs font-bold uppercase tracking-wider ${palette.accentText}`}>
            {activeQuizMode === 'review'
              ? 'Chế độ Ôn tập Sổ tay lỗi sai'
              : `Ngọn núi ${world.id}: ${world.name} · Màn ${selectedLevelId}`}
          </div>
          <div className={`text-xs ${palette.mutedText} mt-0.5`}>
            Chủ đề: {currentQuestion.topic} · Mức độ:{' '}
            <span className={`font-bold ${palette.headingText}`}>
              {getDifficultyDisplayName(currentQuestion.difficulty)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className={`hidden sm:flex items-center gap-2 text-xs font-mono-num ${palette.mutedText}`}>
            <span className={`font-bold ${palette.headingText}`}>
              Câu {currentIndex + 1}/{totalQuestions}
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <span>Tổng: {(profile.xp + sessionXp).toLocaleString('vi-VN')}</span>
              <DiamondIcon className="w-3.5 h-3.5" />
            </span>
          </div>

          <button
            onClick={() =>
              navigateTo(activeQuizMode === 'review' ? 'mistakes' : 'world_levels')
            }
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold ${palette.inactiveTab} hover:text-rose-500 transition-colors cursor-pointer`}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Thoát</span>
          </button>
        </div>
      </div>

      {/* Two-Column Play Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5">
          <GamePlayStage
            theme={profile.theme}
            levelId={selectedLevelId}
            worldName={world.name}
            currentIndex={currentIndex}
            totalQuestions={totalQuestions}
            correctCount={correctCount}
            wrongCount={wrongCount}
            currentStreak={currentStreak}
            sessionXp={sessionXp}
            isConfirmed={isConfirmed}
            isCorrectCurrent={isCorrectCurrent}
            characterGender={profile.characterGender}
            wardrobeHat={profile.wardrobeHat}
            wardrobeOutfit={profile.wardrobeOutfit}
            wardrobeAccessory="none"
            wardrobeHairColor={profile.wardrobeHairColor}
            reducedMotion={profile.reducedMotion}
          />
        </div>

        <div className="lg:col-span-7 flex flex-col">
          {/* Progress Bar */}
          <div className={`rounded-2xl p-3.5 mb-4 ${palette.card}`}>
            <div className="flex items-center justify-between text-xs font-mono-num mb-2">
              <div className={`font-bold ${palette.headingText}`}>
                Câu hỏi {currentIndex + 1} / {totalQuestions}
              </div>

              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1 text-orange-500 font-bold">
                  <Flame className="w-3.5 h-3.5 fill-orange-500" />
                  <span>Chuỗi: {currentStreak}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-sky-500 font-bold">
                  <DiamondIcon className="w-4 h-4" />
                  <span>+{sessionXp}</span>
                </span>
              </div>
            </div>

            <div className={`h-2.5 w-full rounded-full ${palette.progressTrack} overflow-hidden`}>
              <div
                className={`h-full rounded-full ${palette.progressFill} transition-all duration-300`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Question Card */}
          <motion.div
            key={currentQuestion.id + '_' + currentIndex}
            initial={profile.reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className={`flex-1 rounded-2xl p-5 sm:p-7 ${palette.card}`}
          >
            <h2 className={`font-display font-bold text-lg sm:text-xl ${palette.headingText} leading-relaxed mb-5`}>
              {currentQuestion.question}
            </h2>

            <div className="space-y-3">
              {currentQuestion.options.map((optText, idx) => {
                const isSelected = selectedOption === idx;
                const isRightAnswer = idx === currentQuestion.correctAnswer;

                let cardStyle = palette.subCard;
                let badgeStyle = palette.badgeBg;

                if (!isConfirmed && isSelected) {
                  cardStyle = `${palette.doneSubCard} ring-2 ring-amber-400/60`;
                  badgeStyle = palette.navActive;
                } else if (isConfirmed) {
                  if (isRightAnswer) {
                    cardStyle = 'border-2 border-emerald-500 bg-emerald-500/20 ring-1 ring-emerald-500/40';
                    badgeStyle = 'bg-emerald-500 text-white';
                  } else if (isSelected && !isRightAnswer) {
                    cardStyle = 'border-2 border-rose-500 bg-rose-500/20 ring-1 ring-rose-500/40';
                    badgeStyle = 'bg-rose-500 text-white';
                  } else {
                    cardStyle = `${palette.subCard} opacity-60`;
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isConfirmed}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full text-left p-4 rounded-xl transition-all flex items-start gap-3.5 ${cardStyle} ${
                      isConfirmed ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono-num font-bold text-xs shrink-0 mt-0.5 transition-colors ${badgeStyle}`}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className={`text-sm sm:text-base ${palette.headingText} leading-relaxed flex-1 font-medium`}>
                      {optText}
                    </span>
                    {isConfirmed && isRightAnswer && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    )}
                    {isConfirmed && isSelected && !isRightAnswer && (
                      <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>

            {isConfirmed && (
              <motion.div
                initial={profile.reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-6 p-5 rounded-xl border-2 ${
                  isCorrectCurrent
                    ? 'bg-emerald-500/15 border-emerald-500'
                    : 'bg-rose-500/15 border-rose-500'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div
                    className={`font-display font-bold text-sm flex items-center gap-2 ${
                      isCorrectCurrent ? 'text-emerald-500' : 'text-rose-500'
                    }`}
                  >
                    {isCorrectCurrent ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="inline-flex items-center gap-1">
                          <span>Chính xác! +10</span>
                          <DiamondIcon className="w-4 h-4" />
                        </span>
                        {currentStreak > 0 && currentStreak % 5 === 0 && (
                          <span className="ml-1 px-2 py-0.5 rounded-md bg-sky-300 text-slate-950 text-xs inline-flex items-center gap-1">
                            <span>+10</span>
                            <DiamondIcon className="w-3.5 h-3.5" />
                            <span>Chuỗi {currentStreak}!</span>
                          </span>
                        )}
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        <span>
                          Chưa đúng — Đáp án đúng là {OPTION_LETTERS[currentQuestion.correctAnswer]} (Đã
                          lưu vào Sổ tay lỗi sai)
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className={`flex items-start gap-2.5 text-xs sm:text-sm ${palette.bodyText} leading-relaxed mt-2`}>
                  <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <p>
                    <span className="font-semibold">Giải thích Toán học: </span>
                    {currentQuestion.explanation}
                  </p>
                </div>
              </motion.div>
            )}

            <div className="mt-6 flex items-center justify-end gap-3">
              {!isConfirmed ? (
                <button
                  type="button"
                  disabled={selectedOption === null}
                  onClick={handleConfirmAnswer}
                  className={`w-full sm:w-auto px-7 py-3.5 rounded-xl ${palette.primaryBtn} hover:brightness-105 disabled:opacity-45 font-display font-bold text-sm transition-all cursor-pointer disabled:cursor-not-allowed`}
                >
                  Kiểm tra đáp án
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleNext}
                  className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl ${palette.ctaBtn} hover:brightness-110 font-display font-bold text-sm shadow-md transition-all cursor-pointer`}
                >
                  <span>
                    {isSubmitting
                      ? 'Đang tổng kết...'
                      : currentIndex + 1 < totalQuestions
                      ? 'Câu tiếp theo'
                      : 'Xem kết quả'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
