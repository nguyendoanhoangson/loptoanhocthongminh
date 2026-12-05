import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';
import {
  BarChart3,
  Trophy,
  Star,
  Target,
  TrendingUp,
  AlertTriangle,
  ShieldCheck,
  History
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { WORLDS } from '../data/worlds';
import { getWorldById } from '../data/subjectsAndServers';
import { validateQuestionBank } from '../utils/questionValidator';
import { getThemePalette } from '../utils/themePalettes';
import { DiamondIcon } from './DiamondIcon';

export const AnalyticsView: React.FC = () => {
  const { profile, levels, mistakes, history, arcadeRuns, startLevelQuiz } = useGame();
  const [showQaDetails, setShowQaDetails] = useState(false);
  const palette = getThemePalette(profile.theme);
  const isDarkLike = profile.theme === 'dark' || profile.theme === 'modern';

  const completedLevels = Object.values(levels).filter((l) => l.completed).length;
  const levelStars = Object.values(levels).reduce((acc, l) => acc + l.stars, 0);
  const arcadeStars = arcadeRuns.reduce(
    (acc, r) => acc + (r.starsEarned ?? (r.won ? Math.max(1, Math.min(3, r.livesLeft)) : 0)),
    0
  );
  const totalStars = levelStars + arcadeStars;
  const accuracyPct =
    profile.totalAnswered > 0
      ? Math.round((profile.totalCorrect / profile.totalAnswered) * 100)
      : 0;
  const mapProgressPct = Math.round((completedLevels / 100) * 100);

  // Per-world real accuracy & progress data for Recharts
  const worldStats = useMemo(() => {
    return WORLDS.map((w) => {
      const worldMatches = history.filter((h) => h.worldId === w.id);
      let answered = 0;
      let correct = 0;
      for (const m of worldMatches) {
        answered += m.totalQuestions;
        correct += m.score;
      }

      // If user has level bestScore data even without history entries, include completed levels
      let completedInWorld = 0;
      let starsInWorld = 0;
      for (let id = w.startLevelId; id <= w.endLevelId; id++) {
        if (levels[id]?.completed) completedInWorld++;
        starsInWorld += levels[id]?.stars ?? 0;
      }

      const mistakeCount = Object.values(mistakes).filter(
        (m) => m.worldId === w.id && !m.mastered
      ).length;

      const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;

      return {
        worldId: w.id,
        shortName: `Vùng ${w.id}`,
        name: w.name,
        topic: w.topic,
        accuracy,
        answered,
        completedInWorld,
        starsInWorld,
        mistakeCount
      };
    });
  }, [history, levels, mistakes]);

  const playedWorlds = worldStats.filter((w) => w.answered > 0);
  const strongestWorld = useMemo(() => {
    if (playedWorlds.length === 0) return null;
    return [...playedWorlds].sort((a, b) => b.accuracy - a.accuracy)[0];
  }, [playedWorlds]);

  const weakestWorld = useMemo(() => {
    if (playedWorlds.length === 0) return null;
    return [...playedWorlds].sort(
      (a, b) => a.accuracy - b.accuracy || b.mistakeCount - a.mistakeCount
    )[0];
  }, [playedWorlds]);

  const qaReport = useMemo(() => validateQuestionBank(), []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-24 md:pb-12 space-y-6">
      {/* Header */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl p-5 ${palette.card}`}>
        <div>
          <p className={`text-xs font-bold uppercase tracking-wider ${palette.accentText} mb-1`}>
            Phân tích năng lực học tập thực tế
          </p>
          <h1 className={`font-display font-extrabold text-2xl sm:text-3xl flex items-center gap-2.5 ${palette.headingText}`}>
            <BarChart3 className={`w-7 h-7 ${palette.accentText}`} />
            <span>Thống kê học tập</span>
          </h1>
        </div>

        <button
          onClick={() => setShowQaDetails((v) => !v)}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-bold cursor-pointer ${palette.badgeBg}`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Kiểm định ngân hàng 1.000 câu hỏi</span>
        </button>
      </div>

      {/* Optional QA Audit Report Panel */}
      {showQaDetails && (
        <div className={`rounded-2xl p-5 text-xs font-mono-num space-y-2 ${palette.doneSubCard}`}>
          <div className={`font-bold text-sm ${palette.accentText}`}>
            Báo cáo kiểm thử tự động ngân hàng 1.000 câu hỏi Toán học
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div>Tổng số câu: {qaReport.totalQuestions}/1.000</div>
            <div>Màn đủ 10 câu: {qaReport.levelsWithCorrectCount}/100</div>
            <div>ID trùng lặp: {qaReport.duplicateIds.length}</div>
            <div>Nội dung trùng: {qaReport.duplicateQuestions.length}</div>
            <div>Nhận biết: {qaReport.difficultyCounts.nhan_biet}</div>
            <div>Thông hiểu: {qaReport.difficultyCounts.thong_hieu}</div>
            <div>Vận dụng: {qaReport.difficultyCounts.van_dung}</div>
            <div>Vận dụng cao: {qaReport.difficultyCounts.van_dung_cao}</div>
          </div>
        </div>
      )}

      {/* 6 Core Telemetry Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className={`p-4 rounded-2xl ${palette.card}`}>
          <div className={`text-xs ${palette.mutedText} mb-1`}>Tổng kim cương</div>
          <div className="font-mono-num font-extrabold text-xl text-sky-500 flex items-center gap-1.5">
            <span>{profile.xp.toLocaleString('vi-VN')}</span>
            <DiamondIcon className="w-4 h-4" />
          </div>
        </div>

        <div className={`p-4 rounded-2xl ${palette.card}`}>
          <div className={`text-xs ${palette.mutedText} mb-1`}>Câu đã trả lời</div>
          <div className={`font-mono-num font-extrabold text-xl ${palette.headingText}`}>
            {profile.totalAnswered.toLocaleString('vi-VN')}
          </div>
        </div>

        <div className={`p-4 rounded-2xl ${palette.card}`}>
          <div className={`text-xs ${palette.mutedText} mb-1`}>Tỉ lệ chính xác</div>
          <div className={`font-mono-num font-extrabold text-xl ${palette.accentText}`}>
            {accuracyPct}%
          </div>
        </div>

        <div className={`p-4 rounded-2xl ${palette.card}`}>
          <div className={`text-xs ${palette.mutedText} mb-1`}>Màn hoàn thành</div>
          <div className={`font-mono-num font-extrabold text-xl ${palette.headingText}`}>
            {completedLevels}/100
          </div>
        </div>

        <div className={`p-4 rounded-2xl ${palette.card}`}>
          <div className={`text-xs ${palette.mutedText} mb-1`}>Tổng số sao</div>
          <div className="font-mono-num font-extrabold text-xl text-amber-500 flex items-center gap-1">
            <span>{totalStars}</span>
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
          </div>
        </div>

        <div className={`p-4 rounded-2xl ${palette.card}`}>
          <div className={`text-xs ${palette.mutedText} mb-1`}>Tiến trình bản đồ</div>
          <div className={`font-mono-num font-extrabold text-xl ${palette.accentText}`}>
            {mapProgressPct}%
          </div>
        </div>
      </div>

      {/* Strongest & Weakest Topics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className={`p-5 rounded-2xl flex items-start gap-4 ${palette.card}`}>
          <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-emerald-600 uppercase tracking-wider">
              Chủ đề mạnh nhất
            </div>
            {strongestWorld ? (
              <>
                <h3 className={`font-display font-bold text-base mt-0.5 ${palette.headingText}`}>
                  {strongestWorld.name} ({strongestWorld.accuracy}% chính xác)
                </h3>
                <p className={`text-xs ${palette.mutedText} mt-0.5`}>
                  {strongestWorld.topic}
                </p>
              </>
            ) : (
              <p className={`text-xs ${palette.mutedText} mt-1`}>
                Chưa có dữ liệu. Hãy hoàn thành ít nhất một màn chơi để phân tích!
              </p>
            )}
          </div>
        </div>

        <div className={`p-5 rounded-2xl flex items-start gap-4 ${palette.card}`}>
          <div className="w-11 h-11 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-amber-500 uppercase tracking-wider">
              Chủ đề cần cải thiện
            </div>
            {weakestWorld ? (
              <>
                <h3 className={`font-display font-bold text-base mt-0.5 ${palette.headingText}`}>
                  {weakestWorld.name} ({weakestWorld.accuracy}% chính xác)
                </h3>
                <p className={`text-xs ${palette.mutedText} mt-0.5`}>
                  {weakestWorld.topic} · {weakestWorld.mistakeCount} câu cần ôn tập
                </p>
              </>
            ) : (
              <p className={`text-xs ${palette.mutedText} mt-1`}>
                Chưa có dữ liệu. Dữ liệu sẽ tự động cập nhật sau các lượt làm bài của bạn.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Recharts Bar Chart by Topic/World */}
      <div className={`rounded-2xl p-6 ${palette.card}`}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className={`font-display font-bold text-lg flex items-center gap-2 ${palette.headingText}`}>
              <Target className={`w-5 h-5 ${palette.accentText}`} />
              <span>Tỉ lệ trả lời đúng theo 10 Vùng đất (%)</span>
            </h2>
            <p className={`text-xs ${palette.mutedText}`}>
              Tính trực tiếp từ lịch sử các lượt làm bài thực tế của bạn.
            </p>
          </div>
        </div>

        {playedWorlds.length === 0 ? (
          <div className={`h-64 flex items-center justify-center text-sm ${palette.mutedText} border-2 border-dashed border-current/15 rounded-xl ${palette.subCard}`}>
            Biểu đồ sẽ hiển thị ngay sau khi bạn hoàn thành lượt thử thách đầu tiên.
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={worldStats} margin={{ top: 10, right: 10, left: -15, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDarkLike ? '#334155' : '#CBD5E1'} opacity={0.5} />
                <XAxis
                  dataKey="shortName"
                  tick={{ fontSize: 12, fill: isDarkLike ? '#CBD5E1' : '#475569' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 12, fill: isDarkLike ? '#CBD5E1' : '#475569' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDarkLike ? '#0F172A' : '#FFFFFF',
                    borderColor: isDarkLike ? '#38BDF8' : '#F59E0B',
                    borderRadius: '12px',
                    color: isDarkLike ? '#F8FAFC' : '#0F172A',
                    fontSize: '12px'
                  }}
                  formatter={(value) => [`${value ?? 0}%`, 'Độ chính xác']}
                  labelFormatter={(label, payload) =>
                    payload?.[0]?.payload?.name ? `${label}: ${payload[0].payload.name}` : String(label)
                  }
                />
                <Bar dataKey="accuracy" fill={isDarkLike ? '#22D3EE' : '#14B8A6'} radius={[8, 8, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Match History Table */}
      <div className={`rounded-2xl p-6 ${palette.card}`}>
        <h2 className={`font-display font-bold text-lg mb-4 flex items-center gap-2 ${palette.headingText}`}>
          <History className={`w-5 h-5 ${palette.accentText}`} />
          <span>Lịch sử các lượt chơi</span>
        </h2>

        {history.length === 0 ? (
          <div className={`py-10 text-center text-sm ${palette.mutedText}`}>
            Chưa có lượt chơi nào được ghi nhận.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className={`border-b border-current/15 ${palette.mutedText} text-xs`}>
                  <th className="py-3 pr-4">Màn chơi</th>
                  <th className="py-3 pr-4">Vùng đất</th>
                  <th className="py-3 pr-4">Kết quả</th>
                  <th className="py-3 pr-4">Sao</th>
                  <th className="py-3 pr-4">Kim cương</th>
                  <th className="py-3 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-current/10">
                {history.map((h) => {
                  const w = getWorldById(h.worldId);
                  return (
                    <tr key={h.id} className="hover:bg-current/5 transition-colors">
                      <td className={`py-3 pr-4 font-mono-num font-bold ${palette.headingText}`}>Màn {h.levelId}</td>
                      <td className={`py-3 pr-4 ${palette.bodyText}`}>{w.name}</td>
                      <td className="py-3 pr-4 font-mono-num">
                        <span className={h.passed ? 'text-emerald-500 font-bold' : 'text-rose-500 font-bold'}>
                          {h.score}/{h.totalQuestions}
                        </span>
                      </td>
                      <td className="py-3 pr-4 font-mono-num text-amber-500 font-bold">
                        {h.starsEarned} ★
                      </td>
                      <td className="py-3 pr-4 font-mono-num text-sky-500 font-semibold">
                        <span className="inline-flex items-center gap-1">
                          <span>+{h.xpEarned}</span>
                          <DiamondIcon className="w-3.5 h-3.5" />
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => startLevelQuiz(h.levelId)}
                          className={`text-xs font-bold ${palette.linkText} hover:underline cursor-pointer`}
                        >
                          Chơi lại
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
