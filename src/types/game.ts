export type DifficultyLevel = 'nhan_biet' | 'thong_hieu' | 'van_dung' | 'van_dung_cao';

export interface Question {
  id: string;
  grade: number;
  subject: string;
  topic: string;
  difficulty: DifficultyLevel;
  question: string;
  options: [string, string, string, string];
  correctAnswer: number; // 0, 1, 2, or 3
  explanation: string;
  worldId: number; // 1 to 10
  levelId: number; // 1 to 100
}

export interface WorldMetadata {
  id: number;
  name: string;
  subtitle: string;
  topic: string;
  domain: 'arithmetic' | 'algebra' | 'geometry' | 'applied';
  description: string;
  accentColor: string;
  bgGradient: string;
  imageUrl: string;
  iconName: string;
  startLevelId: number;
  endLevelId: number;
}

export interface LevelProgress {
  uid: string;
  levelId: number;
  worldId: number;
  stars: number; // 0 to 3
  bestScore: number; // 0 to 10
  completed: boolean;
  firstCompletedBonusClaimed: boolean;
  firstThreeStarsBonusClaimed: boolean;
  attempts: number;
  updatedAt: string;
}

export interface MistakeEntry {
  uid: string;
  questionId: string;
  worldId: number;
  levelId: number;
  topic: string;
  difficulty: DifficultyLevel;
  wrongCount: number;
  mastered: boolean;
  lastWrongOption: number;
  updatedAt: string;
}

export interface MatchHistoryEntry {
  id: string;
  uid: string;
  levelId: number;
  worldId: number;
  score: number;
  totalQuestions: number;
  starsEarned: number;
  xpEarned: number;
  passed: boolean;
  createdAt: string;
}

export type CompanionCharacterId = 'pi' | 'robot' | 'mun' | 'beo' | 'nam';

export type CharacterGender = CompanionCharacterId | 'boy' | 'girl' | 'unset';

export interface CompanionCharacterMeta {
  id: CompanionCharacterId;
  name: string;
  imageUrl: string;
  accentColor: string;
  ringClass: string;
  bgGradient: string;
  imageClassName?: string;
}

export type SubjectId = 'math';

export type BackgroundThemeId =
  | 'math_wonderland'
  | 'ocean'
  | 'forest'
  | 'space'
  | 'cloud'
  | 'meadow'
  | 'crystal'
  | 'sunset'
  | 'candy'
  | 'sakura'
  | 'aurora';

export interface SubjectDefinition {
  id: SubjectId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  accentColor: string;
  iconName: string;
  worldCountLabel: string;
}

export interface ServerBackground {
  id: BackgroundThemeId;
  name: string;
  subtitle: string;
  imageUrl?: string;
  gradientClass: string;
  accentColor: string;
  badgeText: string;
}

export interface GameServerRoom {
  id: string;
  name: string;
  subjectId: SubjectId;
  backgroundId: BackgroundThemeId;
  playersOnlineLabel: string;
  isCustom?: boolean;
}

export interface WardrobeOption {
  id: string;
  name: string;
  category: 'hat' | 'outfit' | 'accessory' | 'hair';
  previewColor: string;
  description: string;
}

export type AppThemeMode = 'light' | 'dark' | 'modern';

export interface UserProfile {
  uid: string;
  displayName: string;
  avatarId: string;
  xp: number;
  unlockedLevels: number; // 1 to 100 for Mathquiz
  bestStreak: number;
  totalAnswered: number;
  totalCorrect: number;
  reviewCompletedCount: number;
  theme: AppThemeMode;
  soundEnabled: boolean;
  reducedMotion: boolean;
  characterGender: CharacterGender;
  wardrobeHat: string;
  wardrobeOutfit: string;
  wardrobeAccessory: string;
  wardrobeHairColor: string;
  activeSubject: SubjectId;
  activeBackground: BackgroundThemeId;
  activeServerName: string;
  gameName?: string;
  gameLogoId?: string;
  customBrandAvatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlayerRank {
  id: string;
  title: string;
  minXp: number;
  maxXp: number | null;
  description: string;
  badgeColor: string;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  iconName: string;
  category: 'milestone' | 'domain' | 'streak' | 'mastery';
  checkUnlocked: (
    profile: UserProfile,
    levels: Record<number, LevelProgress>
  ) => boolean;
}

export interface QuestDefinition {
  id: string;
  title: string;
  description: string;
  target: number;
  rewardText: string;
  getCurrentProgress: (
    profile: UserProfile,
    levels: Record<number, LevelProgress>,
    mistakes: Record<string, MistakeEntry>
  ) => number;
}

export type AppPage =
  | 'welcome'
  | 'auth'
  | 'home'
  | 'map'
  | 'world_levels'
  | 'quiz'
  | 'result'
  | 'mistakes'
  | 'analytics'
  | 'badges'
  | 'wardrobe'
  | 'servers'
  | 'games'
  | 'profile'
  | 'settings';

export type MiniGameId =
  | 'obstacle_run'
  | 'rocket_race'
  | 'duck_race'
  | 'lucky_wheel'
  | 'ufo_beam'
  | 'passing_bomb'
  | 'balloon_pop'
  | 'spotlight_scan'
  | 'basketball_shot'
  | 'mystery_eggs'
  | 'secret_vault'
  | 'claw_machine';

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  characterGender: CharacterGender;
  wardrobeHat: string;
  wardrobeOutfit: string;
  bestScore: number;
  totalScore: number;
  bestStreak: number;
  gamesPlayed: number;
  favoriteGameId: MiniGameId;
  updatedAt: string;
  isLocalGuest?: boolean;
}

export interface ArcadeRunRecord {
  id: string;
  gameId: MiniGameId;
  gameTitle: string;
  subjectId: SubjectId;
  score: number;
  correctCount: number;
  totalAnswered: number;
  livesLeft: number;
  maxStreak: number;
  xpEarned: number;
  starsEarned?: number;
  won: boolean;
  createdAt: string;
}

export interface QuizSessionResult {
  mode: 'level' | 'review';
  subjectId: SubjectId;
  worldId: number;
  levelId: number;
  score: number;
  totalQuestions: number;
  starsEarned: number;
  passed: boolean;
  xpBreakdown: {
    correctAnswersXp: number;
    firstCompletionBonusXp: number;
    firstThreeStarsBonusXp: number;
    streakBonusXp: number;
    totalXp: number;
  };
  maxSessionStreak: number;
  unlockedNextLevel: boolean;
  newlyUnlockedBadges: string[];
  answeredDetails: {
    question: Question;
    selectedOption: number;
    isCorrect: boolean;
  }[];
}

