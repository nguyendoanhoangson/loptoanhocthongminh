import { Question } from '../../types/game';
import { buildWorldQuestions } from './helper';
import { generateWorld7Math } from './mathBankGenerator';

export const WORLD_7_QUESTIONS: Question[] = buildWorldQuestions(
  7,
  'Tam giác, tứ giác, chu vi và diện tích',
  generateWorld7Math()
);
