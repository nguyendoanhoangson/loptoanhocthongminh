import { Question } from '../../types/game';
import { WORLD_1_QUESTIONS } from './world1';
import { WORLD_2_QUESTIONS } from './world2';
import { WORLD_3_QUESTIONS } from './world3';
import { WORLD_4_QUESTIONS } from './world4';
import { WORLD_5_QUESTIONS } from './world5';
import { WORLD_6_QUESTIONS } from './world6';
import { WORLD_7_QUESTIONS } from './world7';
import { WORLD_8_QUESTIONS } from './world8';
import { WORLD_9_QUESTIONS } from './world9';
import { WORLD_10_QUESTIONS } from './world10';

export const ALL_QUESTIONS: Question[] = [
  ...WORLD_1_QUESTIONS,
  ...WORLD_2_QUESTIONS,
  ...WORLD_3_QUESTIONS,
  ...WORLD_4_QUESTIONS,
  ...WORLD_5_QUESTIONS,
  ...WORLD_6_QUESTIONS,
  ...WORLD_7_QUESTIONS,
  ...WORLD_8_QUESTIONS,
  ...WORLD_9_QUESTIONS,
  ...WORLD_10_QUESTIONS
];

const questionByIdMap = new Map<string, Question>();
const questionsByLevelMap = new Map<number, Question[]>();
const questionsByWorldMap = new Map<number, Question[]>();

for (const q of ALL_QUESTIONS) {
  questionByIdMap.set(q.id, q);

  const lvlList = questionsByLevelMap.get(q.levelId) || [];
  lvlList.push(q);
  questionsByLevelMap.set(q.levelId, lvlList);

  const wList = questionsByWorldMap.get(q.worldId) || [];
  wList.push(q);
  questionsByWorldMap.set(q.worldId, wList);
}

/**
 * Shuffles options of a question while updating `correctAnswer` to point to the new index
 */
export function shuffleQuestionOptions(q: Question, seedOffset = 0): Question {
  const correctText = q.options[q.correctAnswer];
  const indices = [0, 1, 2, 3];
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor((Math.random() + seedOffset * 0) * (i + 1));
    const temp = indices[i];
    indices[i] = indices[j];
    indices[j] = temp;
  }
  const newOptions = indices.map((idx) => q.options[idx]) as [string, string, string, string];
  const newCorrectAnswer = newOptions.indexOf(correctText);
  return {
    ...q,
    options: newOptions,
    correctAnswer: newCorrectAnswer >= 0 ? newCorrectAnswer : 0
  };
}

/**
 * Returns the 10 Math questions for a specific level (1..100).
 * When `shuffle` is true, shuffles the order of questions and shuffles the 4 options A/B/C/D.
 */
export function getQuestionsByLevel(levelId: number, shuffle = true): Question[] {
  const raw = questionsByLevelMap.get(levelId) || [];
  const cloned = raw.map((q) => (shuffle ? shuffleQuestionOptions(q) : { ...q }));
  if (shuffle) {
    for (let i = cloned.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = cloned[i];
      cloned[i] = cloned[j];
      cloned[j] = temp;
    }
  }
  return cloned;
}

export function getQuestionById(id: string): Question | undefined {
  return questionByIdMap.get(id);
}

export function getQuestionsByWorld(worldId: number): Question[] {
  return questionsByWorldMap.get(worldId) || [];
}
