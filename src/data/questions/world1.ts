import { Question } from '../../types/game';
import { buildWorldQuestions } from './helper';
import { generateWorld1Math } from './mathBankGenerator';

export const WORLD_1_QUESTIONS: Question[] = buildWorldQuestions(
  1,
  'Số nguyên, lũy thừa và phép tính nhanh',
  generateWorld1Math()
);
