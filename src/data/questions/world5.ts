import { Question } from '../../types/game';
import { buildWorldQuestions } from './helper';
import { generateWorld5Math } from './mathBankGenerator';

export const WORLD_5_QUESTIONS: Question[] = buildWorldQuestions(
  5,
  'Dãy số có quy luật và suy luận số học',
  generateWorld5Math()
);
