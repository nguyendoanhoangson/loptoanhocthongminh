import React, { useMemo, useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Gamepad2,
  Trophy,
  Heart,
  Flame,
  Play,
  RotateCcw,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  Crown,
  Medal,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  Star,
  Lock,
  Footprints,
  Rocket
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import {
  LeaderboardEntry,
  MiniGameId,
  Question
} from '../types/game';
import { getQuestionsByLevel } from '../data/questions';
import { ExplorerAvatar } from './ExplorerAvatar';
import { getThemePalette } from '../utils/themePalettes';
import { soundManager } from '../utils/sound';
import { DiamondIcon } from './DiamondIcon';
import {
  FEATURED_MINI_GAMES,
  MINI_GAMES,
  MiniGameMeta
} from '../data/subjectsAndServers';

type ArcadeTab = 'lobby' | 'leaderboard';
type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'VICTORY' | 'GAME_OVER';

const MAX_LIVES = 3;
const TOTAL_QUESTIONS = 10;
const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

const ALL_GAME_META: MiniGameMeta[] = [...FEATURED_MINI_GAMES, ...MINI_GAMES];

function shuffleList<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function buildArcadeQuestions(count = TOTAL_QUESTIONS): Question[] {
  const levelPool = shuffleList(Array.from({ length: 100 }, (_, i) => i + 1));
  const collected: Question[] = [];
  const seenIds = new Set<string>();
  for (const lvlId of levelPool) {
    const qs = getQuestionsByLevel(lvlId, true);
    if (qs.length > 0 && !seenIds.has(qs[0].id)) {
      seenIds.add(qs[0].id);
      collected.push(qs[0]);
    }
    if (collected.length >= count) break;
  }
  return collected;
}

function getGameMeta(id: MiniGameId): MiniGameMeta {
  return ALL_GAME_META.find((g) => g.id === id) || FEATURED_MINI_GAMES[0];
}

export const ArcadeGamesView: React.FC = () => {
  const {
    profile,
    isGuest,
    leaderboard,
    isLoadingLeaderboard,
    refreshLeaderboard,
    submitArcadeResult,
    recordMistake,
    requireLoginForFeature
  } = useGame();

  const palette = getThemePalette(profile.theme);

  const [activeTab, setActiveTab] = useState<ArcadeTab>('lobby');
  const [selectedGameId, setSelectedGameId] = useState<MiniGameId>('obstacle_run');
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');

  const [questions, setQuestions] = useState<Question[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [stepsCleared, setStepsCleared] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    gainedPoints: number;
    explanation: string;
    correctText: string;
  } | null>(null);
  const [earnedXpThisRun, setEarnedXpThisRun] = useState(0);
  const [earnedStarsThisRun, setEarnedStarsThisRun] = useState(0);
  const [leaderboardFilter, setLeaderboardFilter] = useState<'all' | MiniGameId>('all');

  const autoAdvanceTimerRef = useRef<number | null>(null);
  const submittedRunRef = useRef(false);

  const clearTimers = () => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const startGame = (gameId: MiniGameId) => {
    clearTimers();
    soundManager.playClick();
    const qs = buildArcadeQuestions(TOTAL_QUESTIONS);
    setSelectedGameId(gameId);
    setQuestions(qs);
    setQuestionIndex(0);
    setLives(MAX_LIVES);
    setScore(0);
    setCorrectCount(0);
    setStreak(0);
    setMaxStreak(0);
    setStepsCleared(0);
    setSelectedOption(null);
    setFeedback(null);
    setEarnedXpThisRun(0);
    setEarnedStarsThisRun(0);
    submittedRunRef.current = false;
    setActiveTab('lobby');
    setPhase('PLAYING');
  };

  const exitToLobby = () => {
    clearTimers();
    soundManager.playClick();
    setPhase('TITLE_MENU');
    setFeedback(null);
    setSelectedOption(null);
  };

  const finishGameSession = (
    won: boolean,
    finalScore: number,
    finalCorrect: number,
    finalAnswered: number,
    finalMaxStreak: number,
    finalLivesLeft: number
  ) => {
    clearTimers();
    const xp = finalCorrect * 10 + (won ? finalLivesLeft * 15 + 25 : 5);
    const stars = won
      ? Math.max(1, Math.min(3, finalLivesLeft))
      : finalCorrect >= 5
      ? 1
      : 0;
    setEarnedXpThisRun(xp);
    setEarnedStarsThisRun(stars);
    setPhase(won ? 'VICTORY' : 'GAME_OVER');
    if (won) {
      soundManager.playVictory();
    } else {
      soundManager.playWrong();
    }

    if (!submittedRunRef.current) {
      submittedRunRef.current = true;
      void submitArcadeResult({
        gameId: selectedGameId,
        gameTitle: getGameMeta(selectedGameId).title,
        subjectId: 'math',
        score: finalScore,
        correctCount: finalCorrect,
        totalAnswered: finalAnswered,
        maxStreak: finalMaxStreak,
        livesLeft: finalLivesLeft,
        won,
        xpEarned: xp,
        starsEarned: stars
      });
    }
  };

  const advanceOrFinish = (
    nextIdx: number,
    currLives: number,
    currScore: number,
    currCorrect: number,
    currMaxStreak: number
  ) => {
    clearTimers();
    if (currLives <= 0) {
      finishGameSession(false, currScore, currCorrect, nextIdx, currMaxStreak, 0);
      return;
    }
    if (nextIdx >= questions.length) {
      finishGameSession(true, currScore, currCorrect, questions.length, currMaxStreak, currLives);
      return;
    }
    setQuestionIndex(nextIdx);
    setSelectedOption(null);
    setFeedback(null);
  };

  const handleSelectOption = (optionIdx: number) => {
    if (phase !== 'PLAYING' || feedback !== null) return;
    const currentQ = questions[questionIndex];
    if (!currentQ) return;

    const isCorrect = optionIdx === currentQ.correctAnswer;
    setSelectedOption(optionIdx);

    if (isCorrect) {
      soundManager.playCorrect();
      const nextStreak = streak + 1;
      const nextMaxStreak = Math.max(maxStreak, nextStreak);
      const gained = 100 + nextStreak * 25;
      const nextScore = score + gained;
      const nextCorrect = correctCount + 1;

      setStreak(nextStreak);
      setMaxStreak(nextMaxStreak);
      setScore(nextScore);
      setCorrectCount(nextCorrect);
      setStepsCleared((prev) => prev + 1);
      setFeedback({
        isCorrect: true,
        gainedPoints: gained,
        explanation: currentQ.explanation,
        correctText: currentQ.options[currentQ.correctAnswer]
      });

      autoAdvanceTimerRef.current = window.setTimeout(() => {
        advanceOrFinish(questionIndex + 1, lives, nextScore, nextCorrect, nextMaxStreak);
      }, 1150);
    } else {
      soundManager.playWrong();
      const nextLives = Math.max(0, lives - 1);
      setLives(nextLives);
      setStreak(0);
      void recordMistake(currentQ, optionIdx);

      setFeedback({
        isCorrect: false,
        gainedPoints: 0,
        explanation: currentQ.explanation,
        correctText: currentQ.options[currentQ.correctAnswer]
      });

      if (nextLives <= 0) {
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          advanceOrFinish(questionIndex + 1, 0, score, correctCount, maxStreak);
        }, 1500);
      }
    }
  };

  const currentQuestion = questions[questionIndex];
  const currentGameMeta = getGameMeta(selectedGameId);

  const filteredLeaderboard = useMemo(() => {
    const base =
      leaderboardFilter === 'all'
        ? leaderboard
        : leaderboard.filter((entry) => entry.favoriteGameId === leaderboardFilter);
    return [...base].sort((a, b) => b.bestScore - a.bestScore);
  }, [leaderboard, leaderboardFilter]);

  const isCurrentUserRow = (entry: LeaderboardEntry) => {
    if (!isGuest && entry.uid === profile.uid) return true;
    if (isGuest && entry.isLocalGuest) {
      const normalized = `guest_${profile.displayName.trim().toLowerCase().replace(/\s+/g, '_') || 'player'}`;
      return entry.uid === normalized || entry.displayName === profile.displayName;
    }
    return false;
  };

  const renderGameIcon = (gameId: MiniGameId) =>
    gameId === 'rocket_race' ? (
      <Rocket className="w-6 h-6 text-white" />
    ) : (
      <Footprints className="w-6 h-6 text-white" />
    );

  const renderVisualTrack = () => {
    const total = Math.max(1, questions.length);
    const runnerPct = Math.min(90, 6 + Math.round((stepsCleared / total) * 82));

    if (selectedGameId === 'obstacle_run') {
      const obstacles = ['🔥', '🪨', '⚡', '🔥', '🪨', '⚡', '🔥', '🪨', '⚡', '🏁'];
      return (
        <div className="relative overflow-hidden rounded-2xl border-2 border-orange-300 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 p-4 sm:p-5 text-white shadow-inner">
          <div className="flex items-center justify-between text-xs font-bold mb-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/35">
              <Footprints className="w-3.5 h-3.5" />
              <span>Chạy Vượt Chướng Ngại Vật</span>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-950/35 font-mono-num">
              Đã vượt {stepsCleared}/{total} chướng ngại
            </span>
          </div>

          <div className="relative h-28 rounded-xl bg-slate-950/25 border border-white/25 overflow-hidden px-4 flex items-end pb-3">
            {/* Track floor */}
            <div className="absolute inset-x-0 bottom-0 h-3 bg-slate-950/35" />

            {/* Obstacles along the lane */}
            <div className="relative w-full flex items-center justify-between pl-10 pr-2 pb-1">
              {obstacles.map((icon, idx) => {
                const cleared = idx < stepsCleared;
                return (
                  <span
                    key={idx}
                    className={`text-lg sm:text-xl transition-opacity duration-300 ${
                      cleared ? 'opacity-30 scale-90' : 'opacity-100'
                    }`}
                  >
                    {icon}
                  </span>
                );
              })}
            </div>

            {/* Player Avatar Jumping */}
            <motion.div
              className="absolute bottom-3 z-20 -translate-x-1/2"
              animate={{
                left: `${runnerPct}%`,
                y:
                  feedback?.isCorrect === true
                    ? [0, -34, 0]
                    : feedback?.isCorrect === false
                    ? [0, -6, 0]
                    : 0
              }}
              transition={{ duration: 0.55 }}
            >
              <div className="w-11 h-11 rounded-full bg-white/95 border-2 border-amber-300 shadow-lg flex items-center justify-center overflow-hidden">
                <ExplorerAvatar
                  gender={profile.characterGender}
                  hat={profile.wardrobeHat}
                  outfit={profile.wardrobeOutfit}
                  accessory="none"
                  hairColor={profile.wardrobeHairColor}
                  size="sm"
                  className="!w-10 !h-10"
                />
              </div>
            </motion.div>
          </div>
        </div>
      );
    }

    // rocket_race
    const rivalPct = Math.min(86, 8 + Math.round((questionIndex / total) * 68));
    return (
      <div className="relative overflow-hidden rounded-2xl border-2 border-fuchsia-400 bg-gradient-to-r from-indigo-950 via-purple-900 to-fuchsia-900 p-4 sm:p-5 text-white shadow-inner">
        <div className="flex items-center justify-between text-xs font-bold mb-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/45">
            <Rocket className="w-3.5 h-3.5 text-amber-300" />
            <span>Đua Tên Lửa Siêu Tốc</span>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-950/45 font-mono-num">
            Nhiên liệu: {stepsCleared}/{total} · Đang dẫn {stepsCleared >= questionIndex ? 'Dẫn đầu!' : 'Bám đuổi!'}
          </span>
        </div>

        <div className="space-y-2.5">
          {/* Player Rocket Lane */}
          <div className="relative h-12 rounded-xl bg-white/10 border border-fuchsia-300/40 px-3 flex items-center overflow-hidden">
            <span className="text-xs font-bold z-10 text-amber-200">Tên lửa của bạn</span>
            <motion.div
              className="absolute z-20 flex items-center gap-1"
              animate={{ left: `${runnerPct}%` }}
              transition={{ duration: 0.45 }}
            >
              <span className="text-2xl drop-shadow">🚀</span>
            </motion.div>
            <span className="ml-auto text-lg z-10">🪐</span>
          </div>

          {/* Robot Rival Lane */}
          <div className="relative h-12 rounded-xl bg-white/5 border border-white/20 px-3 flex items-center overflow-hidden">
            <span className="text-xs font-bold z-10 text-cyan-200">Robot Tia Chớp</span>
            <motion.div
              className="absolute z-20 flex items-center gap-1"
              animate={{ left: `${rivalPct}%` }}
              transition={{ duration: 0.45 }}
            >
              <span className="text-2xl drop-shadow">🤖</span>
            </motion.div>
            <span className="ml-auto text-lg z-10">🪐</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pb-16 space-y-6">
      {/* Header */}
      <div className={`rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${palette.card}`}>
        <div>
          <p className={`text-xs font-bold uppercase tracking-wider ${palette.accentText} mb-1`}>
            Đấu trường giải Toán tốc độ · Mathquiz
          </p>
          <h1 className={`font-display font-extrabold text-2xl sm:text-3xl flex items-center gap-2.5 ${palette.headingText}`}>
            <Gamepad2 className={`w-7 h-7 ${palette.accentText}`} />
            <span>Trò Chơi Toán Học</span>
          </h1>
          <p className={`text-xs sm:text-sm ${palette.mutedText} mt-1`}>
            Trả lời nhanh các câu hỏi Toán học để vượt chướng ngại vật hoặc tăng tốc tên lửa về đích!
          </p>
        </div>

        <div className={`flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl shrink-0 ${palette.subCard}`}>
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              setActiveTab('lobby');
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'lobby' ? palette.navActive : palette.inactiveTab
            }`}
          >
            <Gamepad2 className="w-4 h-4" />
            <span>Trò chơi</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!requireLoginForFeature('Bảng Xếp Hạng Trò Chơi')) return;
              soundManager.playClick();
              setActiveTab('leaderboard');
              void refreshLeaderboard();
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'leaderboard'
                ? palette.navActive
                : isGuest
                ? `${palette.inactiveTab} opacity-75`
                : palette.inactiveTab
            }`}
          >
            {isGuest ? <Lock className="w-4 h-4 text-rose-500" /> : <Trophy className="w-4 h-4" />}
            <span>Bảng Xếp Hạng</span>
          </button>
        </div>
      </div>

      {/* LOBBY: 2 FEATURED GAME CARDS */}
      {activeTab === 'lobby' && phase === 'TITLE_MENU' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {FEATURED_MINI_GAMES.map((game) => (
            <div
              key={game.id}
              className={`group rounded-3xl overflow-hidden shadow-xl transition-transform hover:-translate-y-0.5 flex flex-col justify-between ${palette.card}`}
            >
              <div className={`relative p-5 sm:p-6 bg-gradient-to-r ${game.gradient} text-white`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/25 backdrop-blur-xs border border-white/45 flex items-center justify-center shrink-0">
                    {renderGameIcon(game.id)}
                  </div>
                  <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-950/35 text-xs font-bold">
                    <Heart className="w-3.5 h-3.5 fill-rose-400 text-rose-300" />
                    <Heart className="w-3.5 h-3.5 fill-rose-400 text-rose-300" />
                    <Heart className="w-3.5 h-3.5 fill-rose-400 text-rose-300" />
                    <span className="ml-1">3 mạng</span>
                  </div>
                </div>

                <h2 className="font-display font-extrabold text-xl sm:text-2xl mt-4 drop-shadow-xs">
                  {game.title}
                </h2>
                <p className="text-xs sm:text-sm text-white/95 mt-1 leading-relaxed">
                  {game.subtitle}
                </p>
              </div>

              <div className="p-4 sm:p-5 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => startGame(game.id)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-500 via-purple-600 to-indigo-500 hover:brightness-105 text-white font-display font-bold text-sm shadow-md shadow-purple-500/25 transition-all cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Chơi ngay</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ACTIVE GAMEPLAY */}
      {activeTab === 'lobby' && phase === 'PLAYING' && currentQuestion && (
        <div className="space-y-5">
          <div className={`rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 ${palette.card}`}>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={exitToLobby}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl ${palette.subCard} text-xs font-bold cursor-pointer`}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Thoát</span>
              </button>
              <div>
                <div className={`font-display font-extrabold text-sm sm:text-base ${palette.headingText}`}>
                  {currentGameMeta.emoji} {currentGameMeta.title}
                </div>
                <div className={`text-[11px] font-semibold ${palette.mutedText}`}>
                  Toán học · Câu {questionIndex + 1}/{questions.length}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-400/40">
                {Array.from({ length: MAX_LIVES }).map((_, idx) => (
                  <Heart
                    key={idx}
                    className={`w-4 h-4 ${
                      idx < lives ? 'fill-rose-500 text-rose-500' : 'text-slate-400 opacity-40'
                    }`}
                  />
                ))}
                <span className="text-xs font-mono-num font-extrabold text-rose-500 ml-1">
                  {lives}/{MAX_LIVES}
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-xs font-mono-num font-extrabold text-amber-500">
                <Flame className="w-4 h-4" />
                <span>Chuỗi: {streak}</span>
              </div>

              <div className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl ${palette.badgeBg} border text-xs font-mono-num font-extrabold`}>
                <Trophy className="w-4 h-4" />
                <span>{score.toLocaleString('vi-VN')} điểm</span>
              </div>
            </div>
          </div>

          {renderVisualTrack()}

          <div className={`rounded-2xl p-5 sm:p-6 space-y-5 ${palette.card}`}>
            <div className="flex items-center justify-between gap-2 text-xs font-bold">
              <span className={palette.accentText}>{currentQuestion.topic}</span>
              <span className={`font-mono-num ${palette.mutedText}`}>
                Câu {questionIndex + 1} / {questions.length}
              </span>
            </div>

            <h2 className={`font-display font-bold text-lg sm:text-xl leading-snug ${palette.headingText}`}>
              {currentQuestion.question}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isRight = idx === currentQuestion.correctAnswer;
                const answered = feedback !== null;

                let btnStyle = palette.subCard;
                if (answered) {
                  if (isRight) {
                    btnStyle = 'bg-emerald-500/20 border-2 border-emerald-500 shadow-sm';
                  } else if (isSelected && !isRight) {
                    btnStyle = 'bg-rose-500/20 border-2 border-rose-500 shadow-sm';
                  } else {
                    btnStyle = `${palette.subCard} opacity-60`;
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={answered}
                    onClick={() => handleSelectOption(idx)}
                    className={`p-4 rounded-xl text-left transition-all flex items-start gap-3 cursor-pointer disabled:cursor-default ${btnStyle}`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg font-display font-extrabold text-xs flex items-center justify-center shrink-0 ${
                        answered && isRight
                          ? 'bg-emerald-500 text-white'
                          : answered && isSelected && !isRight
                          ? 'bg-rose-500 text-white'
                          : palette.badgeBg
                      }`}
                    >
                      {OPTION_LABELS[idx]}
                    </span>
                    <span className={`text-sm font-semibold leading-snug pt-0.5 ${palette.headingText}`}>
                      {opt}
                    </span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence>
              {feedback && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`rounded-2xl p-4 border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    feedback.isCorrect
                      ? 'bg-emerald-500/15 border-emerald-500'
                      : 'bg-rose-500/15 border-rose-500'
                  }`}
                >
                  <div className="space-y-1">
                    <div className={`flex items-center gap-2 font-display font-extrabold text-sm ${palette.headingText}`}>
                      {feedback.isCorrect ? (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                          <span>Chính xác! +{feedback.gainedPoints} điểm</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                          <span>
                            Chưa đúng! Còn {lives}/{MAX_LIVES} mạng — Đáp án đúng: {feedback.correctText}
                          </span>
                        </>
                      )}
                    </div>
                    <p className={`text-xs ${palette.bodyText} leading-relaxed`}>
                      {feedback.explanation}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      advanceOrFinish(
                        questionIndex + 1,
                        lives,
                        score,
                        correctCount,
                        maxStreak
                      )
                    }
                    className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-xs cursor-pointer whitespace-nowrap shrink-0 ${
                      feedback.isCorrect
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-rose-600 hover:bg-rose-700 text-white'
                    }`}
                  >
                    <span>{lives <= 0 ? 'Xem kết quả' : 'Tiếp tục'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* VICTORY OR GAME OVER SUMMARY */}
      {activeTab === 'lobby' && (phase === 'VICTORY' || phase === 'GAME_OVER') && (
        <div className={`rounded-3xl p-6 sm:p-8 text-center space-y-6 ${palette.card}`}>
          <div className="flex justify-center">
            <div
              className={`w-20 h-20 rounded-3xl flex items-center justify-center text-white shadow-xl bg-gradient-to-br ${
                phase === 'VICTORY'
                  ? 'from-amber-400 via-orange-500 to-rose-500'
                  : 'from-slate-500 via-rose-500 to-orange-500'
              }`}
            >
              {phase === 'VICTORY' ? <Trophy className="w-10 h-10" /> : <ShieldAlert className="w-10 h-10" />}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`w-7 h-7 ${
                    s <= earnedStarsThisRun ? 'fill-amber-400 text-amber-400' : 'text-slate-400 opacity-30'
                  }`}
                />
              ))}
            </div>
            <h2 className={`font-display font-extrabold text-2xl sm:text-3xl ${palette.headingText}`}>
              {phase === 'VICTORY' ? 'Chiến thắng rực rỡ!' : 'Hết mạng thử thách!'}
            </h2>
            <p className={`text-sm ${palette.mutedText}`}>
              {currentGameMeta.emoji} {currentGameMeta.title} · Bạn trả lời đúng {correctCount}/{questions.length} câu
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
            <div className={`p-4 rounded-2xl ${palette.subCard}`}>
              <div className={`text-xs ${palette.mutedText}`}>Điểm số</div>
              <div className={`font-mono-num font-extrabold text-xl ${palette.headingText}`}>
                {score.toLocaleString('vi-VN')}
              </div>
            </div>
            <div className={`p-4 rounded-2xl ${palette.subCard}`}>
              <div className={`text-xs ${palette.mutedText}`}>Chuỗi dài nhất</div>
              <div className="font-mono-num font-extrabold text-xl text-amber-500">{maxStreak}</div>
            </div>
            <div className={`p-4 rounded-2xl ${palette.subCard}`}>
              <div className={`text-xs ${palette.mutedText}`}>Kim cương nhận được</div>
              <div className="font-mono-num font-extrabold text-xl text-sky-500 inline-flex items-center justify-center gap-1">
                <span>+{earnedXpThisRun}</span>
                <DiamondIcon className="w-4 h-4" />
              </div>
            </div>
            <div className={`p-4 rounded-2xl ${palette.subCard}`}>
              <div className={`text-xs ${palette.mutedText}`}>Số sao</div>
              <div className="font-mono-num font-extrabold text-xl text-amber-500">{earnedStarsThisRun} ★</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => startGame(selectedGameId)}
              className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm cursor-pointer ${palette.primaryBtn}`}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Chơi lại</span>
            </button>
            <button
              type="button"
              onClick={exitToLobby}
              className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm cursor-pointer ${palette.ctaBtn}`}
            >
              <span>Chọn trò chơi khác</span>
            </button>
          </div>
        </div>
      )}

      {/* LEADERBOARD */}
      {activeTab === 'leaderboard' && (
        <div className={`rounded-2xl p-5 sm:p-6 space-y-5 ${palette.card}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className={`font-display font-extrabold text-xl flex items-center gap-2 ${palette.headingText}`}>
                <Crown className="w-6 h-6 text-amber-500" />
                <span>Bảng Xếp Hạng Kỷ Lục</span>
              </h2>
              <p className={`text-xs ${palette.mutedText}`}>
                Xếp hạng theo điểm cao nhất trong khu trò chơi Toán học.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void refreshLeaderboard()}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${palette.subCard}`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingLeaderboard ? 'animate-spin' : ''}`} />
              <span>Làm mới</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setLeaderboardFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                leaderboardFilter === 'all' ? palette.navActive : palette.subCard
              }`}
            >
              Tất cả
            </button>
            {FEATURED_MINI_GAMES.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setLeaderboardFilter(g.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  leaderboardFilter === g.id ? palette.navActive : palette.subCard
                }`}
              >
                {g.emoji} {g.title}
              </button>
            ))}
          </div>

          {filteredLeaderboard.length === 0 ? (
            <div className={`py-12 text-center text-sm ${palette.mutedText}`}>
              Chưa có kỷ lục nào trong bảng này. Hãy chơi một lượt để ghi tên đầu tiên!
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredLeaderboard.map((entry, idx) => {
                const isMe = isCurrentUserRow(entry);
                const gameMeta = getGameMeta(entry.favoriteGameId);
                return (
                  <div
                    key={entry.uid}
                    className={`p-3.5 rounded-2xl flex items-center justify-between gap-4 ${
                      isMe ? palette.doneSubCard : palette.subCard
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-500 font-mono-num font-extrabold text-sm flex items-center justify-center shrink-0">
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
                          {entry.displayName} {isMe && '(Bạn)'}
                        </div>
                        <div className={`text-[11px] ${palette.mutedText} truncate`}>
                          {gameMeta.emoji} {gameMeta.title} · {entry.gamesPlayed} lượt · Chuỗi {entry.bestStreak}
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
      )}
    </div>
  );
};
