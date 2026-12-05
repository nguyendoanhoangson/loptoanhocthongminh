import { Question } from '../../types/game';
import { buildWorldQuestions } from './helper';
import { generateWorld6Math } from './mathBankGenerator';

export const WORLD_6_QUESTIONS: Question[] = buildWorldQuestions(
  6,
  'Góc, hai đường thẳng song song và vuông góc',
  generateWorld6Math()
);
