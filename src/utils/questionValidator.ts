import { DifficultyLevel, Question } from '../types/game';
import { ALL_QUESTIONS } from '../data/questions';

export interface QuestionBankValidationReport {
  isValid: boolean;
  totalQuestions: number;
  expectedTotal: number;
  worldCounts: Record<number, number>;
  levelsWithCorrectCount: number;
  totalLevelsChecked: number;
  difficultyCounts: Record<DifficultyLevel, number>;
  duplicateIds: string[];
  duplicateQuestions: { id1: string; id2: string; text: string }[];
  invalidOptionQuestions: string[];
  missingExplanations: string[];
}

export function normalizeQuestionText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFC')
    .replace(/\s+/g, ' ')
    .trim();
}

export function validateQuestionBank(questions: Question[] = ALL_QUESTIONS): QuestionBankValidationReport {
  const worldCounts: Record<number, number> = {};
  const levelCounts: Record<number, number> = {};
  const difficultyCounts: Record<DifficultyLevel, number> = {
    nhan_biet: 0,
    thong_hieu: 0,
    van_dung: 0,
    van_dung_cao: 0
  };

  const seenIds = new Set<string>();
  const duplicateIds: string[] = [];

  const seenTexts = new Map<string, string>();
  const duplicateQuestions: { id1: string; id2: string; text: string }[] = [];

  const invalidOptionQuestions: string[] = [];
  const missingExplanations: string[] = [];

  for (const q of questions) {
    // Check unique ID
    if (seenIds.has(q.id)) {
      duplicateIds.push(q.id);
    } else {
      seenIds.add(q.id);
    }

    // Check unique normalized question content
    const norm = normalizeQuestionText(q.question);
    const existingId = seenTexts.get(norm);
    if (existingId) {
      duplicateQuestions.push({ id1: existingId, id2: q.id, text: q.question });
    } else {
      seenTexts.set(norm, q.id);
    }

    // Count worlds & levels
    worldCounts[q.worldId] = (worldCounts[q.worldId] || 0) + 1;
    levelCounts[q.levelId] = (levelCounts[q.levelId] || 0) + 1;

    // Count difficulty
    if (difficultyCounts[q.difficulty] !== undefined) {
      difficultyCounts[q.difficulty]++;
    }

    // Check 4 distinct options & valid correctAnswer
    if (
      !Array.isArray(q.options) ||
      q.options.length !== 4 ||
      q.options.some((opt) => !opt || opt.trim().length === 0) ||
      new Set(q.options.map((o) => o.trim().toLowerCase())).size !== 4 ||
      q.correctAnswer < 0 ||
      q.correctAnswer > 3
    ) {
      invalidOptionQuestions.push(q.id);
    }

    if (!q.explanation || q.explanation.trim().length < 10) {
      missingExplanations.push(q.id);
    }
  }

  let levelsWithCorrectCount = 0;
  for (let lvl = 1; lvl <= 100; lvl++) {
    if (levelCounts[lvl] === 10) {
      levelsWithCorrectCount++;
    }
  }

  const allWorldsHave100 =
    Object.keys(worldCounts).length === 10 &&
    Array.from({ length: 10 }, (_, i) => i + 1).every((w) => worldCounts[w] === 100);

  const isValid =
    questions.length === 1000 &&
    allWorldsHave100 &&
    levelsWithCorrectCount === 100 &&
    duplicateIds.length === 0 &&
    duplicateQuestions.length === 0 &&
    invalidOptionQuestions.length === 0 &&
    missingExplanations.length === 0 &&
    difficultyCounts.nhan_biet === 300 &&
    difficultyCounts.thong_hieu === 300 &&
    difficultyCounts.van_dung === 300 &&
    difficultyCounts.van_dung_cao === 100;

  return {
    isValid,
    totalQuestions: questions.length,
    expectedTotal: 1000,
    worldCounts,
    levelsWithCorrectCount,
    totalLevelsChecked: 100,
    difficultyCounts,
    duplicateIds,
    duplicateQuestions,
    invalidOptionQuestions,
    missingExplanations
  };
}
