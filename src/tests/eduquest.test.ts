import assert from 'node:assert/strict';
import { validateQuestionBank } from '../utils/questionValidator';
import { getQuestionsByLevel, getQuestionById, shuffleQuestionOptions } from '../data/questions';
import { WORLDS, BADGES, getPlayerRank } from '../data/worlds';
import {
  SUBJECTS,
  MINI_GAMES,
  COMPANION_CHARACTERS,
  normalizeCompanionCharacter,
  getWorldById
} from '../data/subjectsAndServers';
import { THEME_MODE_META, THEME_PALETTES, getThemePalette } from '../utils/themePalettes';
import { LevelProgress, UserProfile } from '../types/game';

function runTests() {
  console.log('Running Mathquiz automated QA tests...');

  // 1. Validate 1,000-question Math bank
  const report = validateQuestionBank();
  assert.equal(report.totalQuestions, 1000, 'Must have exactly 1,000 questions');
  assert.equal(report.levelsWithCorrectCount, 100, 'All 100 levels must have 10 questions');
  assert.equal(report.duplicateIds.length, 0, 'Must have 0 duplicate question IDs');
  assert.equal(report.duplicateQuestions.length, 0, 'Must have 0 duplicate question contents');
  assert.equal(report.invalidOptionQuestions.length, 0, 'All questions must have 4 distinct options');
  assert.equal(report.missingExplanations.length, 0, 'All questions must have detailed explanations');
  assert.equal(report.difficultyCounts.nhan_biet, 300, 'Must have 300 nhan_biet questions');
  assert.equal(report.difficultyCounts.thong_hieu, 300, 'Must have 300 thong_hieu questions');
  assert.equal(report.difficultyCounts.van_dung, 300, 'Must have 300 van_dung questions');
  assert.equal(report.difficultyCounts.van_dung_cao, 100, 'Must have 100 van_dung_cao questions');
  assert.equal(report.isValid, true, 'Question bank report must be valid');

  // 2. Validate Math-only specialization & 10 Math worlds metadata
  assert.equal(SUBJECTS.length, 1, 'Mathquiz must focus solely on Math');
  assert.equal(SUBJECTS[0].id, 'math');
  assert.equal(WORLDS.length, 10, 'Must have 10 Math worlds');
  for (let w = 1; w <= 10; w++) {
    assert.equal(WORLDS[w - 1].startLevelId, (w - 1) * 10 + 1);
    assert.equal(WORLDS[w - 1].endLevelId, w * 10);
  }
  assert.equal(getWorldById(1).name, 'Đảo Số Nguyên & Phép Tính');
  assert.equal(getWorldById(10).name, 'Thành Trì Toán Đố Tổng Hợp');

  // 3. Validate shuffling preserves exact correct answer text across all 100 levels
  for (let lvl = 1; lvl <= 100; lvl++) {
    const raw = getQuestionsByLevel(lvl, false);
    assert.equal(raw.length, 10, `Level ${lvl} must return 10 questions`);
    for (const q of raw) {
      assert.equal(q.subject, 'Toán học', `Question ${q.id} must be Toán học`);
      const expectedAnswerText = q.options[q.correctAnswer];
      const shuffled = shuffleQuestionOptions(q);
      assert.equal(
        shuffled.options[shuffled.correctAnswer],
        expectedAnswerText,
        `Shuffling options for ${q.id} must preserve correctAnswer text`
      );
    }
  }

  // 4. Validate Player Ranks progression
  assert.equal(getPlayerRank(0).title, 'Tân binh Toán học');
  assert.equal(getPlayerRank(500).title, 'Nhà thám hiểm Số học');
  assert.equal(getPlayerRank(1500).title, 'Kiến trúc sư Hình học');
  assert.equal(getPlayerRank(3000).title, 'Chuyên gia Giải thuật');
  assert.equal(getPlayerRank(5000).title, 'Bậc thầy Toán học');
  assert.equal(getPlayerRank(8000).title, 'Huyền thoại Mathquiz');

  // 5. Validate Badge checks
  const mockProfile: UserProfile = {
    uid: 'test',
    displayName: 'Test',
    avatarId: 'chemist',
    characterGender: 'pi',
    wardrobeHat: 'none',
    wardrobeOutfit: 'explorer_teal',
    wardrobeAccessory: 'magnifier',
    wardrobeHairColor: 'dark',
    activeSubject: 'math',
    activeBackground: 'math_wonderland',
    activeServerName: 'Thung Lũng Toán Học · Số Học',
    xp: 1200,
    unlockedLevels: 31,
    bestStreak: 10,
    totalAnswered: 300,
    totalCorrect: 280,
    reviewCompletedCount: 5,
    theme: 'dark',
    soundEnabled: true,
    reducedMotion: false,
    createdAt: '',
    updatedAt: ''
  };
  const mockLevels: Record<number, LevelProgress> = {};
  for (let i = 1; i <= 30; i++) {
    mockLevels[i] = {
      uid: 'test',
      levelId: i,
      worldId: Math.floor((i - 1) / 10) + 1,
      stars: 3,
      bestScore: 10,
      completed: true,
      firstCompletedBonusClaimed: true,
      firstThreeStarsBonusClaimed: true,
      attempts: 1,
      updatedAt: ''
    };
  }
  const unlockedIds = BADGES.filter((b) => b.checkUnlocked(mockProfile, mockLevels)).map((b) => b.id);
  assert.ok(unlockedIds.includes('first_step'));
  assert.ok(unlockedIds.includes('number_master'));
  assert.ok(unlockedIds.includes('streak_10'));
  assert.ok(unlockedIds.includes('complete_10_levels'));
  assert.ok(!unlockedIds.includes('conquer_all_map'));

  // 6. Validate 3 brightness themes (Sáng / Tối / Hiện đại), 10 Goiten mini-games & getQuestionById lookup
  assert.equal(THEME_MODE_META.length, 3, 'Must have 3 brightness modes: light, dark, modern');
  for (const mode of THEME_MODE_META) {
    const pal = getThemePalette(mode.id);
    assert.equal(pal.id, mode.id, `Palette must match theme mode ${mode.id}`);
    assert.equal(THEME_PALETTES[mode.id].label.length > 0, true);
  }
  assert.equal(MINI_GAMES.length, 10, 'Must include all 10 goiten.io.vn mini-games');
  assert.ok(getQuestionById('w1_l1_q1'), 'Must resolve Math question by ID');
  assert.deepEqual(
    COMPANION_CHARACTERS.map((c) => c.id),
    ['pi', 'robot', 'mun', 'beo', 'nam'],
    'Must include the 5 companion characters: Pi, Robot, Mun, Beo, Nam'
  );
  assert.equal(normalizeCompanionCharacter('boy'), 'pi');
  assert.equal(normalizeCompanionCharacter('girl'), 'mun');
  assert.equal(normalizeCompanionCharacter('robot'), 'robot');

  console.log('All Mathquiz QA assertions passed successfully!');
}

runTests();

