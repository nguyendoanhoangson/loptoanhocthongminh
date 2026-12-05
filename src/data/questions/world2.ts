import { Question } from '../../types/game';
import { buildWorldQuestions } from './helper';
import { generateWorld2Math } from './mathBankGenerator';

export const WORLD_2_QUESTIONS: Question[] = buildWorldQuestions(
  2,
  'Phân số, số thập phân và số hữu tỉ',
  generateWorld2Math()
);
