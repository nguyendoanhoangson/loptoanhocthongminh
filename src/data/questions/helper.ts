import { Question, DifficultyLevel } from '../../types/game';

export type RawQ =
  | {
      q: string;
      o: [string, string, string, string];
      c: number;
      e: string;
    }
  | {
      question: string;
      options: [string, string, string, string];
      correctAnswer: number;
      explanation: string;
    };

export function buildWorldQuestions(
  worldId: number,
  topic: string,
  items: RawQ[]
): Question[] {
  return items.map((item, idx) => {
    const levelInWorld = Math.floor(idx / 10) + 1; // 1 to 10
    const levelId = (worldId - 1) * 10 + levelInWorld;
    let difficulty: DifficultyLevel = 'nhan_biet';
    if (levelInWorld >= 4 && levelInWorld <= 6) {
      difficulty = 'thong_hieu';
    } else if (levelInWorld >= 7 && levelInWorld <= 9) {
      difficulty = 'van_dung';
    } else if (levelInWorld === 10) {
      difficulty = 'van_dung_cao';
    }

    const qNum = idx + 1;
    const id = `w${worldId}_l${levelId}_q${qNum}`;

    const questionText = 'q' in item ? item.q : item.question;
    const optionsList = 'o' in item ? item.o : item.options;
    const correctIdx = 'c' in item ? item.c : item.correctAnswer;
    const explanationText = 'e' in item ? item.e : item.explanation;

    return {
      id,
      grade: 7,
      subject: 'Toán học',
      topic,
      difficulty,
      question: questionText,
      options: optionsList,
      correctAnswer: correctIdx,
      explanation: explanationText,
      worldId,
      levelId,
    };
  });
}
