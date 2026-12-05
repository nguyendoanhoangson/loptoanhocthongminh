import { Question } from '../../types/game';
import { buildWorldQuestions } from './helper';
import { generateWorld9Math } from './mathBankGenerator';

export const WORLD_9_QUESTIONS: Question[] = buildWorldQuestions(
  9,
  'Bảng số liệu, trung bình cộng và xác suất thực nghiệm',
  generateWorld9Math()
);
