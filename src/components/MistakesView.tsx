import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Play,
  CheckCircle2,
  AlertCircle,
  Filter,
  Sparkles,
  RotateCcw,
  XCircle
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { getDifficultyDisplayName } from '../data/worlds';
import { getAllWorlds, getWorldById } from '../data/subjectsAndServers';
import { getQuestionById } from '../data/questions';
import { DifficultyLevel } from '../types/game';
import { getThemePalette } from '../utils/themePalettes';

export const MistakesView: React.FC = () => {
  const { profile, mistakes, startMistakeReviewQuiz, markMistakeMastered, navigateTo } = useGame();
  const [worldFilter, setWorldFilter] = useState<number | 'all'>('all');
  const [diffFilter, setDiffFilter] = useState<DifficultyLevel | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unmastered' | 'mastered'>('unmastered');
  const palette = getThemePalette(profile.theme);

  const allEntries = useMemo(() => Object.values(mistakes), [mistakes]);
  const unmasteredEntries = useMemo(() => allEntries.filter((m) => !m.mastered), [allEntries]);
  const masteredEntries = useMemo(() => allEntries.filter((m) => m.mastered), [allEntries]);

  // Weak topics summary
  const weakTopics = useMemo(() => {
    const map = new Map<string, { worldId: number; topic: string; totalWrong: number; unmastered: number }>();
    for (const m of allEntries) {
      const existing = map.get(m.topic) || {
        worldId: m.worldId,
        topic: m.topic,
        totalWrong: 0,
        unmastered: 0
      };
      existing.totalWrong += m.wrongCount;
      if (!m.mastered) existing.unmastered += 1;
      map.set(m.topic, existing);
    }
    return Array.from(map.values()).sort((a, b) => b.totalWrong - a.totalWrong);
  }, [allEntries]);

  const filteredList = useMemo(() => {
    return allEntries
      .filter((m) => {
        if (worldFilter !== 'all' && m.worldId !== worldFilter) return false;
        if (diffFilter !== 'all' && m.difficulty !== diffFilter) return false;
        if (statusFilter === 'unmastered' && m.mastered) return false;
        if (statusFilter === 'mastered' && !m.mastered) return false;
        return true;
      })
      .sort((a, b) => b.wrongCount - a.wrongCount);
  }, [allEntries, worldFilter, diffFilter, statusFilter]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pb-24 md:pb-12 space-y-6">
      {/* Header */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl p-5 ${palette.card}`}>
        <div>
          <p className={`text-xs font-bold uppercase tracking-wider ${palette.accentText} mb-1`}>
            Ôn tập thông minh
          </p>
          <h1 className={`font-display font-extrabold text-2xl sm:text-3xl flex items-center gap-2.5 ${palette.headingText}`}>
            <BookOpen className={`w-7 h-7 ${palette.accentText}`} />
            <span>Sổ tay lỗi sai</span>
          </h1>
          <p className={`text-xs sm:text-sm ${palette.mutedText} mt-1 font-mono-num`}>
            Cần ôn tập: {unmasteredEntries.length} câu · Đã nắm vững: {masteredEntries.length} câu · Tổng ghi nhận: {allEntries.length}
          </p>
        </div>

        {unmasteredEntries.length > 0 && (
          <button
            onClick={() =>
              startMistakeReviewQuiz(filteredList.map((m) => m.questionId))
            }
            className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl ${palette.primaryBtn} hover:brightness-105 font-display font-bold text-sm transition-all cursor-pointer shrink-0`}
          >
            <Play className="w-4 h-4 fill-current" />
            <span>
              Ôn tập ngay ({Math.min(10, filteredList.length || unmasteredEntries.length)} câu)
            </span>
          </button>
        )}
      </div>

      {/* Weak Topics Summary */}
      {weakTopics.length > 0 && (
        <div className={`rounded-2xl p-5 ${palette.card}`}>
          <h2 className={`font-display font-bold text-sm mb-3 flex items-center gap-2 ${palette.headingText}`}>
            <AlertCircle className="w-4 h-4 text-rose-500" />
            <span>Chủ đề cần ưu tiên củng cố</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {weakTopics.slice(0, 6).map((wt) => {
              const world = getWorldById(wt.worldId);
              return (
                <div
                  key={wt.topic}
                  onClick={() => setWorldFilter(wt.worldId)}
                  className={`p-3.5 rounded-xl transition-all cursor-pointer ${palette.subCard}`}
                >
                  <div className={`text-xs font-bold ${palette.accentText}`}>
                    Vùng {wt.worldId}: {world.name}
                  </div>
                  <div className={`text-xs font-semibold mt-0.5 line-clamp-1 ${palette.headingText}`}>
                    {wt.topic}
                  </div>
                  <div className={`text-[11px] font-mono-num ${palette.mutedText} mt-1.5`}>
                    {wt.totalWrong} lượt sai · {wt.unmastered} câu chưa nắm vững
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className={`rounded-2xl p-4 flex flex-wrap items-center gap-3 ${palette.card}`}>
        <div className={`flex items-center gap-1.5 text-xs font-bold ${palette.accentText}`}>
          <Filter className="w-4 h-4" />
          <span>Bộ lọc:</span>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | 'unmastered' | 'mastered')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold focus:outline-none ${palette.input}`}
        >
          <option value="unmastered">Chưa nắm vững ({unmasteredEntries.length})</option>
          <option value="mastered">Đã nắm vững ({masteredEntries.length})</option>
          <option value="all">Tất cả ({allEntries.length})</option>
        </select>

        <select
          value={worldFilter}
          onChange={(e) =>
            setWorldFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
          }
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold focus:outline-none ${palette.input}`}
        >
          <option value="all">Tất cả các vùng đất</option>
          {getAllWorlds().map((w) => (
            <option key={w.id} value={w.id}>
              Vùng {w.id}: {w.name}
            </option>
          ))}
        </select>

        <select
          value={diffFilter}
          onChange={(e) => setDiffFilter(e.target.value as DifficultyLevel | 'all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold focus:outline-none ${palette.input}`}
        >
          <option value="all">Mọi độ khó</option>
          <option value="nhan_biet">Nhận biết</option>
          <option value="thong_hieu">Thông hiểu</option>
          <option value="van_dung">Vận dụng</option>
          <option value="van_dung_cao">Vận dụng nâng cao</option>
        </select>
      </div>

      {/* Mistakes List or Empty State */}
      {allEntries.length === 0 ? (
        <div className={`rounded-2xl p-12 text-center ${palette.card}`}>
          <div className={`w-14 h-14 rounded-2xl ${palette.badgeBg} border flex items-center justify-center mx-auto mb-4`}>
            <Sparkles className="w-7 h-7" />
          </div>
          <h3 className={`font-display font-bold text-lg mb-2 ${palette.headingText}`}>Sổ tay lỗi sai đang trống</h3>
          <p className={`text-sm ${palette.mutedText} max-w-md mx-auto mb-6`}>
            Mỗi khi bạn trả lời chưa đúng trong quá trình thám hiểm, câu hỏi sẽ tự động được lưu
            vào đây kèm lời giải chi tiết để bạn ôn tập lại.
          </p>
          <button
            onClick={() => navigateTo('map')}
            className={`px-5 py-2.5 rounded-xl ${palette.primaryBtn} hover:brightness-105 font-bold text-sm cursor-pointer`}
          >
            Khám phá bản đồ ngay
          </button>
        </div>
      ) : filteredList.length === 0 ? (
        <div className={`rounded-2xl p-10 text-center text-sm ${palette.mutedText} ${palette.card}`}>
          Không có câu hỏi nào phù hợp với bộ lọc hiện tại.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredList.map((entry) => {
            const q = getQuestionById(entry.questionId);
            if (!q) return null;
            const world = getWorldById(entry.worldId);
            const hasDistinctWrongText =
              entry.lastWrongOption >= 0 &&
              entry.lastWrongOption < q.options.length &&
              entry.lastWrongOption !== q.correctAnswer;
            const wrongOptionText = hasDistinctWrongText
              ? q.options[entry.lastWrongOption]
              : null;

            return (
              <div
                key={entry.questionId}
                className={`p-5 rounded-2xl transition-all ${
                  entry.mastered
                    ? palette.doneSubCard
                    : palette.card
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-2.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className={`px-2 py-0.5 rounded-md font-bold border ${palette.badgeBg}`}>
                        {q.subject}
                      </span>
                      <span className={`font-bold ${palette.accentText}`}>
                        Vùng {entry.worldId}: {world?.name} · Màn {entry.levelId}
                      </span>
                      <span className={palette.mutedText}>·</span>
                      <span className={`font-semibold ${palette.bodyText}`}>
                        {getDifficultyDisplayName(entry.difficulty)}
                      </span>
                      <span className={palette.mutedText}>·</span>
                      <span className="font-mono-num font-bold text-rose-500">
                        Sai {entry.wrongCount} lần
                      </span>
                      {entry.mastered && (
                        <span className="inline-flex items-center gap-1 text-emerald-500 font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Đã nắm vững</span>
                        </span>
                      )}
                    </div>

                    <h3 className={`font-display font-bold text-base ${palette.headingText}`}>
                      {q.question}
                    </h3>

                    <div className="space-y-2 text-xs leading-relaxed">
                      <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/35 text-rose-500">
                        <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                        <div>
                          <span className="font-bold">Bạn đã chọn sai: </span>
                          <span className={`font-medium ${palette.bodyText}`}>
                            {wrongOptionText || 'Bạn đã trả lời chưa đúng ở lần làm trước'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/35 text-emerald-500">
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" />
                        <div>
                          <span className="font-bold">Đáp án đúng: </span>
                          <span className={`font-semibold ${palette.headingText}`}>{q.options[q.correctAnswer]}</span>
                        </div>
                      </div>

                      <div className={`p-3 rounded-xl ${palette.subCard}`}>
                        <span className={`font-bold ${palette.headingText}`}>Giải thích để học lại: </span>
                        <span className={palette.mutedText}>{q.explanation}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex sm:flex-col gap-2 shrink-0">
                    <button
                      onClick={() => startMistakeReviewQuiz([entry.questionId])}
                      className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl ${palette.ctaBtn} text-xs font-bold transition-all cursor-pointer`}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Làm lại câu này</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void markMistakeMastered(entry.questionId, !entry.mastered)}
                      className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        entry.mastered
                          ? 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100'
                          : 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{entry.mastered ? 'Đưa lại vào cần ôn' : 'Đã hiểu'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
