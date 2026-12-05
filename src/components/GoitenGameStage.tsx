import React from 'react';
import { motion } from 'motion/react';
import { MiniGameId } from '../types/game';

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

interface QuizModeStageProps {
  mode: 'quiz';
  gameId: MiniGameId;
  options: string[];
  correctAnswer: number;
  selectedOption: number | null;
  isAnswered: boolean;
  isCorrect: boolean | null;
  stepsCleared: number;
  totalQuestions: number;
  onSelectOption: (idx: number) => void;
}

interface ClassroomModeStageProps {
  mode: 'classroom';
  gameId: MiniGameId;
  candidates: string[];
  isRunning: boolean;
  highlightIdx: number;
  winnerName: string | null;
  spinAngle: number;
}

export type GoitenGameStageProps = QuizModeStageProps | ClassroomModeStageProps;

const BALLOON_COLORS = [
  'from-rose-400 to-pink-600',
  'from-amber-400 to-orange-500',
  'from-emerald-400 to-teal-600',
  'from-sky-400 to-indigo-600',
  'from-violet-400 to-fuchsia-600',
  'from-lime-400 to-emerald-500',
  'from-cyan-400 to-blue-600',
  'from-orange-400 to-red-500'
];

const WHEEL_COLORS = [
  '#F43F5E',
  '#F59E0B',
  '#10B981',
  '#0EA5E9',
  '#8B5CF6',
  '#EC4899',
  '#14B8A6',
  '#F97316'
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad)
  };
}

function createWheelSlicePath(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export const GoitenGameStage: React.FC<GoitenGameStageProps> = (props) => {
  const { gameId } = props;

  // Build unified items list (4 options in quiz mode, up to 8 candidates in classroom mode)
  const items: string[] =
    props.mode === 'quiz'
      ? props.options
      : props.candidates.slice(0, 8);

  const isQuiz = props.mode === 'quiz';
  const activeIdx = isQuiz ? props.selectedOption : props.highlightIdx;

  // 1. DUCK RACE (Đua vịt)
  if (gameId === 'duck_race') {
    const laneItems = isQuiz ? items : items.slice(0, 5);
    return (
      <div className="relative overflow-hidden rounded-2xl border-2 border-sky-300 bg-gradient-to-b from-sky-400 via-cyan-500 to-blue-600 p-4 sm:p-5 text-white shadow-inner">
        <div className="flex items-center justify-between text-xs font-bold mb-3">
          <span className="px-2.5 py-1 rounded-lg bg-slate-950/35 backdrop-blur-xs">
            🦆 Đường đua vịt trên sông
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-950/35 font-mono-num">
            {isQuiz ? `Tiến độ: ${props.stepsCleared}/${props.totalQuestions} chặng` : '🏁 Vạch đích'}
          </span>
        </div>

        <div className="space-y-2">
          {laneItems.map((label, idx) => {
            const isWinnerLane =
              (isQuiz && props.isAnswered && props.correctAnswer === idx) ||
              (!isQuiz && props.winnerName === label && !props.isRunning);
            const isHighlighted = activeIdx === idx;
            const pct = isQuiz
              ? isWinnerLane
                ? 88
                : isHighlighted
                ? 62
                : Math.min(78, 12 + props.stepsCleared * 7 + (idx % 2) * 5)
              : !props.isRunning && props.winnerName === label
              ? 88
              : props.isRunning
              ? 20 + ((props.highlightIdx * 17 + idx * 29) % 60)
              : 10;

            return (
              <div
                key={idx}
                onClick={() => {
                  if (isQuiz && !props.isAnswered) props.onSelectOption(idx);
                }}
                className={`relative h-12 rounded-xl bg-white/15 border border-white/25 px-3 flex items-center overflow-hidden ${
                  isQuiz && !props.isAnswered ? 'cursor-pointer hover:bg-white/25' : ''
                } ${isWinnerLane ? 'ring-2 ring-amber-300 bg-emerald-500/30' : ''}`}
              >
                <span className="text-xs font-bold z-10 truncate max-w-[52%] drop-shadow">
                  {isQuiz ? `${OPTION_LABELS[idx]}. ${label}` : label}
                </span>
                <motion.div
                  className="absolute z-20 flex items-center gap-1"
                  animate={{ left: `${pct}%`, y: [0, -3, 0] }}
                  transition={{ duration: 0.45 }}
                >
                  <span className="text-2xl drop-shadow">🦆</span>
                </motion.div>
                <span className="ml-auto text-base z-10">🏁</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 2. LUCKY WHEEL (Vòng quay may mắn)
  if (gameId === 'lucky_wheel') {
    const sliceItems = items.length > 0 ? items : ['Đang chờ'];
    const sliceDeg = 360 / sliceItems.length;
    const wheelRotation = isQuiz
      ? props.selectedOption !== null
        ? 360 * 2 - (props.selectedOption * sliceDeg + sliceDeg / 2)
        : 0
      : props.spinAngle;

    return (
      <div className="relative overflow-hidden rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-indigo-900 via-purple-900 to-fuchsia-900 p-4 sm:p-5 text-white shadow-inner">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <div className="relative w-52 h-52 sm:w-56 sm:h-56 shrink-0 flex items-center justify-center">
            {/* Pointer Triangle */}
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[10px] border-r-[10px] border-t-[18px] border-l-transparent border-r-transparent border-t-amber-300 drop-shadow-md" />
            <motion.svg
              viewBox="0 0 200 200"
              className="w-full h-full drop-shadow-2xl"
              animate={{ rotate: wheelRotation }}
              transition={{ duration: isQuiz ? 0.65 : 0.35, ease: 'easeOut' }}
            >
              {sliceItems.map((label, idx) => {
                const start = idx * sliceDeg;
                const end = start + sliceDeg;
                const mid = start + sliceDeg / 2;
                const textPos = polarToCartesian(100, 100, 62, mid);
                const shortLabel = isQuiz ? OPTION_LABELS[idx] : label.slice(0, 8);
                return (
                  <g
                    key={idx}
                    onClick={() => {
                      if (isQuiz && !props.isAnswered) props.onSelectOption(idx);
                    }}
                    className={isQuiz && !props.isAnswered ? 'cursor-pointer' : ''}
                  >
                    <path
                      d={createWheelSlicePath(100, 100, 94, start, end)}
                      fill={WHEEL_COLORS[idx % WHEEL_COLORS.length]}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <text
                      x={textPos.x}
                      y={textPos.y}
                      fill="#FFFFFF"
                      fontSize={isQuiz ? '15' : '9'}
                      fontWeight="800"
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      {shortLabel}
                    </text>
                  </g>
                );
              })}
              <circle cx="100" cy="100" r="18" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="4" />
            </motion.svg>
          </div>

          <div className="text-center sm:text-left space-y-2 max-w-xs">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
              🎡 Vòng quay may mắn
            </div>
            <div className="font-display font-extrabold text-lg">
              {isQuiz
                ? props.isAnswered
                  ? props.isCorrect
                    ? 'Trúng ô đáp án chuẩn xác!'
                    : 'Ôi! Kim chỉ nhầm ô rồi!'
                  : 'Bấm chọn A/B/C/D để quay kim!'
                : props.winnerName && !props.isRunning
                ? `🎉 Gọi tên: ${props.winnerName}`
                : props.isRunning
                ? 'Đang quay vòng quay...'
                : 'Nhấn Bắt đầu để quay vòng!'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. UFO BEAM (UFO săn tên / đáp án)
  if (gameId === 'ufo_beam') {
    const beamTarget = activeIdx !== null && activeIdx >= 0 ? activeIdx : 0;
    const colCount = Math.max(1, Math.min(4, items.length));
    const ufoLeftPct = ((beamTarget % colCount) + 0.5) * (100 / colCount);

    return (
      <div className="relative overflow-hidden rounded-2xl border-2 border-cyan-400 bg-gradient-to-b from-slate-950 via-indigo-950 to-cyan-950 p-4 sm:p-5 text-white shadow-inner">
        <div className="relative h-24 mb-2">
          <motion.div
            className="absolute top-1 -translate-x-1/2 flex flex-col items-center z-20"
            animate={{ left: `${ufoLeftPct}%` }}
            transition={{ duration: 0.35 }}
          >
            <div className="text-4xl drop-shadow-[0_0_12px_rgba(34,211,238,0.85)]">🛸</div>
            <div
              className="w-14 h-14 -mt-1 bg-gradient-to-b from-cyan-300/65 to-transparent"
              style={{ clipPath: 'polygon(28% 0%, 72% 0%, 100% 100%, 0% 100%)' }}
            />
          </motion.div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {items.slice(0, 8).map((label, idx) => {
            const focused = activeIdx === idx;
            const right = isQuiz && props.isAnswered && props.correctAnswer === idx;
            return (
              <button
                key={idx}
                type="button"
                disabled={!isQuiz || props.isAnswered}
                onClick={() => isQuiz && props.onSelectOption(idx)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  right
                    ? 'bg-emerald-500/40 border-emerald-300 ring-2 ring-emerald-300'
                    : focused
                    ? 'bg-cyan-500/35 border-cyan-300 ring-2 ring-cyan-300'
                    : 'bg-white/10 border-white/20'
                } ${isQuiz && !props.isAnswered ? 'cursor-pointer hover:bg-white/20' : 'cursor-default'}`}
              >
                <div className="text-[11px] font-bold text-cyan-300">
                  {isQuiz ? OPTION_LABELS[idx] : `#${idx + 1}`}
                </div>
                <div className="text-xs font-bold truncate">{label}</div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 4. PASSING BOMB (Bom nổ chuyền tay)
  if (gameId === 'passing_bomb') {
    const bombHolder = activeIdx !== null && activeIdx >= 0 ? activeIdx : 0;
    const exploded = (isQuiz && props.isAnswered) || (!isQuiz && !props.isRunning && Boolean(props.winnerName));
    return (
      <div className="relative overflow-hidden rounded-2xl border-2 border-orange-400 bg-gradient-to-br from-slate-900 via-rose-950 to-orange-950 p-4 sm:p-5 text-white shadow-inner">
        <div className="flex items-center justify-between text-xs font-bold mb-3">
          <span className="px-2.5 py-1 rounded-lg bg-white/15">💣 Bom nổ chuyền tay</span>
          <span className="px-2.5 py-1 rounded-lg bg-amber-400/20 text-amber-200">
            {exploded ? '💥 BÙM!' : '🔥 Tích tắc... Tích tắc...'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {items.slice(0, 8).map((label, idx) => {
            const holdsBomb = bombHolder === idx;
            return (
              <motion.button
                key={idx}
                type="button"
                disabled={!isQuiz || props.isAnswered}
                onClick={() => isQuiz && props.onSelectOption(idx)}
                animate={holdsBomb ? { scale: [1, 1.06, 1] } : undefined}
                transition={{ duration: 0.35, repeat: holdsBomb && !exploded ? Infinity : 0 }}
                className={`p-3 rounded-xl border text-center transition-all ${
                  holdsBomb
                    ? 'bg-rose-500/40 border-amber-300 ring-2 ring-amber-300 shadow-lg'
                    : 'bg-white/10 border-white/20'
                } ${isQuiz && !props.isAnswered ? 'cursor-pointer hover:bg-white/20' : 'cursor-default'}`}
              >
                <div className="text-2xl mb-1">{holdsBomb ? (exploded ? '💥' : '💣') : '🛡️'}</div>
                <div className="text-xs font-bold truncate">
                  {isQuiz ? `${OPTION_LABELS[idx]}. ${label}` : label}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  // 5. BALLOON POP (Bong bóng)
  if (gameId === 'balloon_pop') {
    return (
      <div className="relative overflow-hidden rounded-2xl border-2 border-pink-300 bg-gradient-to-b from-sky-200 via-pink-100 to-amber-100 p-4 sm:p-5 text-slate-900 shadow-inner">
        <div className="text-xs font-bold mb-3 flex items-center justify-between">
          <span className="px-2.5 py-1 rounded-lg bg-white/85">🎈 Chạm bong bóng bay</span>
          <span className="px-2.5 py-1 rounded-lg bg-white/85">
            {isQuiz ? 'Chọn bóng mang đáp án đúng!' : 'Bong bóng phát sáng'}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {items.slice(0, 8).map((label, idx) => {
            const popped = (isQuiz && props.selectedOption === idx) || (!isQuiz && props.winnerName === label && !props.isRunning);
            const active = activeIdx === idx;
            return (
              <motion.button
                key={idx}
                type="button"
                disabled={!isQuiz || props.isAnswered}
                onClick={() => isQuiz && props.onSelectOption(idx)}
                animate={popped ? { scale: [1, 1.2, 0.92, 1] } : { y: [0, idx % 2 === 0 ? -6 : 6, 0] }}
                transition={popped ? { duration: 0.35 } : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className={`p-3 rounded-2xl bg-gradient-to-br ${BALLOON_COLORS[idx % BALLOON_COLORS.length]} text-white shadow-md flex flex-col items-center justify-center min-h-[96px] ${
                  active ? 'ring-4 ring-white' : ''
                } ${isQuiz && !props.isAnswered ? 'cursor-pointer hover:brightness-105' : 'cursor-default'}`}
              >
                <span className="text-2xl mb-1">{popped ? '✨💥✨' : '🎈'}</span>
                <span className="text-xs font-extrabold line-clamp-2 text-center">
                  {isQuiz ? `${OPTION_LABELS[idx]}. ${label}` : label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  // 6. SPOTLIGHT SCAN (Đèn sân khấu quét lớp)
  if (gameId === 'spotlight_scan') {
    return (
      <div className="relative overflow-hidden rounded-2xl border-2 border-amber-400/70 bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 p-4 sm:p-5 text-white shadow-inner">
        <div className="text-xs font-bold mb-3 flex items-center justify-between">
          <span className="px-2.5 py-1 rounded-lg bg-amber-400/20 text-amber-300">
            🎯 Đèn sân khấu quét lớp
          </span>
          <span className="text-amber-200">
            {isQuiz ? 'Ánh đèn đang tìm đáp án đúng' : props.isRunning ? 'Đèn đang quét...' : 'Đã khóa mục tiêu!'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {items.slice(0, 8).map((label, idx) => {
            const lit = activeIdx === idx;
            return (
              <button
                key={idx}
                type="button"
                disabled={!isQuiz || props.isAnswered}
                onClick={() => isQuiz && props.onSelectOption(idx)}
                className={`relative p-3.5 rounded-xl border text-center transition-all ${
                  lit
                    ? 'bg-gradient-to-b from-amber-300/40 to-amber-500/20 border-amber-300 ring-2 ring-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.45)]'
                    : 'bg-white/5 border-white/15 opacity-65'
                } ${isQuiz && !props.isAnswered ? 'cursor-pointer hover:opacity-100' : 'cursor-default'}`}
              >
                <div className="text-xl mb-1">{lit ? '🌟' : '💺'}</div>
                <div className="text-xs font-bold truncate">
                  {isQuiz ? `${OPTION_LABELS[idx]}. ${label}` : label}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 7. BASKETBALL SHOT (Ném bóng vào rổ)
  if (gameId === 'basketball_shot') {
    const scored = (isQuiz && props.isCorrect === true) || (!isQuiz && Boolean(props.winnerName) && !props.isRunning);
    const missed = isQuiz && props.isCorrect === false;
    return (
      <div className="relative overflow-hidden rounded-2xl border-2 border-orange-400 bg-gradient-to-b from-amber-500 via-orange-600 to-rose-700 p-4 sm:p-5 text-white shadow-inner">
        <div className="flex items-center justify-between text-xs font-bold mb-3">
          <span className="px-2.5 py-1 rounded-lg bg-slate-950/35">🏀 Sân bóng rổ Mathquiz</span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-950/35">
            {scored ? '🔥 SWISH! Vào rổ!' : missed ? '💥 Bật vành rổ!' : 'Sẵn sàng ném rổ'}
          </span>
        </div>

        <div className="relative h-32 rounded-xl bg-slate-950/25 border border-white/25 flex items-center justify-between px-6 overflow-hidden">
          <div className="text-xs font-bold max-w-[45%]">
            {isQuiz
              ? props.isAnswered
                ? scored
                  ? 'Ném chuẩn xác 3 điểm!'
                  : 'Chệch rổ mất rồi!'
                : 'Chọn đáp án đúng để ném bóng vào rổ!'
              : props.winnerName && !props.isRunning
              ? `🏆 Cầu thủ ghi điểm: ${props.winnerName}`
              : 'Đang chuyền bóng tìm người ném...'}
          </div>

          <motion.div
            animate={
              scored
                ? { x: [0, 80, 120], y: [20, -45, 5], scale: [1, 1.15, 0.9] }
                : missed
                ? { x: [0, 75, 45], y: [20, -35, 18] }
                : { y: [0, -10, 0] }
            }
            transition={{ duration: 0.6 }}
            className="text-4xl z-10"
          >
            🏀
          </motion.div>

          <div className="flex flex-col items-center">
            <div className="w-14 h-10 rounded-md bg-white/90 border-2 border-rose-500 flex items-end justify-center p-1">
              <div className="w-8 h-1.5 bg-orange-500 rounded-full" />
            </div>
            <div className="w-9 h-7 border-x-2 border-b-2 border-dashed border-white/80 rounded-b-lg" />
          </div>
        </div>
      </div>
    );
  }

  // 8. MYSTERY EGGS (Ấp trứng bất ngờ)
  if (gameId === 'mystery_eggs') {
    return (
      <div className="relative overflow-hidden rounded-2xl border-2 border-amber-300 bg-gradient-to-b from-amber-100 via-yellow-100 to-lime-100 p-4 sm:p-5 text-slate-900 shadow-inner">
        <div className="text-xs font-bold mb-3 flex items-center justify-between">
          <span className="px-2.5 py-1 rounded-lg bg-white/85">🥚 Ấp trứng bất ngờ</span>
          <span className="px-2.5 py-1 rounded-lg bg-white/85">Chạm để nở trứng!</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {items.slice(0, 8).map((label, idx) => {
            const hatched = (isQuiz && props.selectedOption === idx) || (!isQuiz && props.winnerName === label && !props.isRunning);
            const active = activeIdx === idx;
            return (
              <motion.button
                key={idx}
                type="button"
                disabled={!isQuiz || props.isAnswered}
                onClick={() => isQuiz && props.onSelectOption(idx)}
                animate={active && !hatched ? { rotate: [-6, 6, -6, 0] } : undefined}
                transition={{ duration: 0.4, repeat: active && !hatched ? Infinity : 0 }}
                className={`p-3.5 rounded-2xl border-2 bg-white/90 text-center transition-all ${
                  hatched
                    ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-400'
                    : active
                    ? 'border-teal-500 ring-2 ring-teal-300'
                    : 'border-amber-200'
                } ${isQuiz && !props.isAnswered ? 'cursor-pointer hover:border-amber-400' : 'cursor-default'}`}
              >
                <div className="text-3xl mb-1">{hatched ? '🐣' : '🥚'}</div>
                <div className="text-xs font-bold truncate">
                  {isQuiz ? `${OPTION_LABELS[idx]}. ${label}` : label}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  // 9. SECRET VAULT (Mở két bí mật)
  if (gameId === 'secret_vault') {
    const unlocked = (isQuiz && props.isCorrect === true) || (!isQuiz && Boolean(props.winnerName) && !props.isRunning);
    return (
      <div className="relative overflow-hidden rounded-2xl border-2 border-emerald-400 bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 p-4 sm:p-5 text-white shadow-inner">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <motion.div
              animate={{ rotate: unlocked ? 180 : !isQuiz && props.isRunning ? [0, 90, 180, 270, 360] : 0 }}
              transition={{ duration: 0.6 }}
              className={`w-20 h-20 rounded-2xl border-4 flex items-center justify-center text-4xl shadow-xl ${
                unlocked ? 'bg-emerald-500/30 border-emerald-300' : 'bg-slate-700/70 border-slate-400'
              }`}
            >
              {unlocked ? '🔓' : '🔐'}
            </motion.div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                🔐 Két sắt bí mật Mathquiz
              </div>
              <div className="font-display font-extrabold text-lg mt-0.5">
                {isQuiz
                  ? props.isAnswered
                    ? unlocked
                      ? 'Mở két thành công! Nhận kho báu!'
                      : 'Sai mật mã két sắt rồi!'
                    : 'Chọn đáp án đúng để mở khóa két!'
                  : props.winnerName && !props.isRunning
                  ? `💎 Mở két gọi tên: ${props.winnerName}`
                  : 'Đang dò mật mã két bí mật...'}
              </div>
            </div>
          </div>

          <div className="px-4 py-2 rounded-xl bg-slate-950/60 border border-emerald-400/40 font-mono-num text-sm font-bold text-emerald-300">
            {isQuiz
              ? `Mật mã: ${props.selectedOption !== null ? OPTION_LABELS[props.selectedOption] : '----'}`
              : props.winnerName && !props.isRunning
              ? props.winnerName
              : items[Math.max(0, props.mode === 'classroom' ? props.highlightIdx : 0)] || '----'}
          </div>
        </div>
      </div>
    );
  }

  // 10. CLAW MACHINE (Máy gắp thú)
  const clawIdx = activeIdx !== null && activeIdx >= 0 ? activeIdx : 0;
  const clawCols = Math.max(1, Math.min(4, items.length));
  const clawLeft = ((clawIdx % clawCols) + 0.5) * (100 / clawCols);
  const grabbing = (isQuiz && props.isAnswered) || (!isQuiz && !props.isRunning && Boolean(props.winnerName));

  return (
    <div className="relative overflow-hidden rounded-2xl border-2 border-fuchsia-400 bg-gradient-to-b from-purple-900 via-fuchsia-900 to-indigo-950 p-4 sm:p-5 text-white shadow-inner">
      <div className="flex items-center justify-between text-xs font-bold mb-2">
        <span className="px-2.5 py-1 rounded-lg bg-white/15">🕹️ Máy gắp thú thông minh</span>
        <span className="px-2.5 py-1 rounded-lg bg-white/15">
          {grabbing ? '🎯 Đã gắp trúng!' : 'Cần gắp đang di chuyển'}
        </span>
      </div>

      {/* Claw Arm Track */}
      <div className="relative h-16 border-t-4 border-fuchsia-300/60 mb-2">
        <motion.div
          className="absolute top-0 -translate-x-1/2 flex flex-col items-center"
          animate={{ left: `${clawLeft}%` }}
          transition={{ duration: 0.35 }}
        >
          <div className="w-6 h-2.5 bg-amber-400 rounded-b-md" />
          <motion.div
            animate={{ height: grabbing ? 34 : 18 }}
            transition={{ duration: 0.3 }}
            className="w-1 bg-slate-200"
          />
          <div className="text-xl -mt-1">🦀</div>
        </motion.div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {items.slice(0, 8).map((label, idx) => {
          const picked = clawIdx === idx;
          return (
            <button
              key={idx}
              type="button"
              disabled={!isQuiz || props.isAnswered}
              onClick={() => isQuiz && props.onSelectOption(idx)}
              className={`p-3 rounded-2xl border text-center transition-all ${
                picked
                  ? 'bg-fuchsia-500/40 border-amber-300 ring-2 ring-amber-300'
                  : 'bg-white/10 border-white/25'
              } ${isQuiz && !props.isAnswered ? 'cursor-pointer hover:bg-white/20' : 'cursor-default'}`}
            >
              <div className="text-xl mb-1">{picked && grabbing ? '🧸' : '🔮'}</div>
              <div className="text-xs font-bold truncate">
                {isQuiz ? `${OPTION_LABELS[idx]}. ${label}` : label}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
