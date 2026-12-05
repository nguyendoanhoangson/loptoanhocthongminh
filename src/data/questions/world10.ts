import { Question } from '../../types/game';
import { buildWorldQuestions } from './helper';
import { generateWorld10Math } from './mathBankGenerator';

export const WORLD_10_QUESTIONS: Question[] = buildWorldQuestions(
  10,
  'Toán đố chuyển động, năng suất và tư duy tổng hợp',
  generateWorld10Math()
);
