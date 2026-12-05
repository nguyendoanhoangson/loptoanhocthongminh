import { Question } from '../../types/game';
import { buildWorldQuestions } from './helper';
import { generateWorld8Math } from './mathBankGenerator';

export const WORLD_8_QUESTIONS: Question[] = buildWorldQuestions(
  8,
  'Hình hộp chữ nhật, lập phương, lăng trụ và thể tích',
  generateWorld8Math()
);
