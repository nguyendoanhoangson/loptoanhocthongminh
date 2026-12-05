import { Question } from '../../types/game';
import { buildWorldQuestions } from './helper';
import { generateWorld3Math } from './mathBankGenerator';

export const WORLD_3_QUESTIONS: Question[] = buildWorldQuestions(
  3,
  'Tỉ số, phần trăm và đại lượng tỉ lệ',
  generateWorld3Math()
);
