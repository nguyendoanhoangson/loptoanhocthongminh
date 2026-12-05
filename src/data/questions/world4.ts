import { Question } from '../../types/game';
import { buildWorldQuestions } from './helper';
import { generateWorld4Math } from './mathBankGenerator';

export const WORLD_4_QUESTIONS: Question[] = buildWorldQuestions(
  4,
  'Biểu thức đại số, đa thức và tìm x',
  generateWorld4Math()
);
