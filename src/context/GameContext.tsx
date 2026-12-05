import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  TwitterAuthProvider,
  FacebookAuthProvider,
  GithubAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  updateProfile as updateFirebaseAuthProfile,
  User
} from 'firebase/auth';
import { auth } from '../firebase/config';
import {
  UserProfile,
  LevelProgress,
  MistakeEntry,
  MatchHistoryEntry,
  AppPage,
  Question,
  QuizSessionResult,
  CharacterGender,
  SubjectId,
  BackgroundThemeId,
  GameServerRoom,
  ArcadeRunRecord,
  LeaderboardEntry
} from '../types/game';
import {
  loadGuestState,
  saveGuestState,
  resetGuestState,
  loadOrCreateFirestoreUser,
  syncUserProfileToFirestore,
  syncLevelProgressToFirestore,
  syncMistakeEntryToFirestore,
  createMatchHistoryInFirestore,
  loadCustomServers,
  saveCustomServers,
  loadCustomBrandAvatar,
  saveCustomBrandAvatar,
  loadArcadeRuns,
  saveArcadeRuns,
  loadLocalLeaderboard,
  saveLocalLeaderboard,
  fetchGlobalLeaderboard,
  syncLeaderboardToFirestore
} from '../services/storageService';
import { getQuestionsByLevel, getQuestionById, shuffleQuestionOptions } from '../data/questions';
import { BADGES } from '../data/worlds';
import { DEFAULT_SERVER_ROOMS } from '../data/subjectsAndServers';
import { soundManager } from '../utils/sound';

type UpdatableProfileFields = Partial<
  Pick<
    UserProfile,
    | 'displayName'
    | 'avatarId'
    | 'theme'
    | 'soundEnabled'
    | 'reducedMotion'
    | 'characterGender'
    | 'wardrobeHat'
    | 'wardrobeOutfit'
    | 'wardrobeAccessory'
    | 'wardrobeHairColor'
    | 'activeSubject'
    | 'activeBackground'
    | 'activeServerName'
    | 'gameName'
    | 'gameLogoId'
    | 'customBrandAvatar'
  >
>;

interface GameContextValue {
  firebaseUser: User | null;
  isGuest: boolean;
  isAuthReady: boolean;
  isLoadingData: boolean;
  profile: UserProfile;
  levels: Record<number, LevelProgress>;
  mistakes: Record<string, MistakeEntry>;
  history: MatchHistoryEntry[];
  customServers: GameServerRoom[];
  allServers: GameServerRoom[];
  customBrandAvatar: string | null;
  arcadeRuns: ArcadeRunRecord[];
  leaderboard: LeaderboardEntry[];
  isLoadingLeaderboard: boolean;
  currentPage: AppPage;
  authTab: 'login' | 'register' | 'reset';
  selectedWorldId: number;
  selectedLevelId: number;
  activeQuizQuestions: Question[];
  activeQuizMode: 'level' | 'review';
  lastQuizResult: QuizSessionResult | null;
  authGateFeature: string | null;
  navigateTo: (page: AppPage) => void;
  openAuthPage: (tab?: 'login' | 'register' | 'reset') => void;
  requireLoginForFeature: (featureName: string) => boolean;
  closeAuthGate: () => void;
  selectWorld: (worldId: number) => void;
  startLevelQuiz: (levelId: number) => void;
  startMistakeReviewQuiz: (questionIds?: string[]) => void;
  recordMistake: (question: Question, selectedOption: number) => Promise<void>;
  markMistakeMastered: (questionId: string, mastered: boolean) => Promise<void>;
  refreshLeaderboard: () => Promise<void>;
  submitArcadeResult: (result: Omit<ArcadeRunRecord, 'id' | 'createdAt'>) => Promise<ArcadeRunRecord>;
  completeQuizSession: (
    answeredDetails: {
      question: Question;
      selectedOption: number;
      isCorrect: boolean;
      alreadyRecorded?: boolean;
    }[],
    maxSessionStreak: number,
    streakMilestonesReached: number
  ) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginWithTwitter: () => Promise<void>;
  loginWithFacebook: () => Promise<void>;
  loginWithGithub: () => Promise<void>;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, pass: string) => Promise<void>;
  sendResetPassword: (email: string) => Promise<void>;
  continueAsGuest: () => void;
  completeOnboarding: (options: {
    displayName: string;
    characterGender: CharacterGender;
    subjectId?: SubjectId;
    backgroundId?: BackgroundThemeId;
    theme?: 'light' | 'dark' | 'modern';
    serverName?: string;
  }) => Promise<void>;
  addCustomServer: (name: string, subjectId: SubjectId, backgroundId: BackgroundThemeId) => Promise<GameServerRoom>;
  selectServerRoom: (room: GameServerRoom) => Promise<void>;
  updateGameBranding: (options: {
    gameName: string;
    gameLogoId: string;
    customAvatarDataUrl?: string | null;
  }) => Promise<void>;
  logoutUser: () => Promise<void>;
  updateUserProfile: (updates: UpdatableProfileFields) => Promise<void>;
  resetGuestProgress: () => void;
}

const GameContext = createContext<GameContextValue | undefined>(undefined);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialGuest = loadGuestState();
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState<boolean>(true);
  const [isAuthReady, setIsAuthReady] = useState<boolean>(false);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);

  const [profile, setProfile] = useState<UserProfile>(initialGuest.profile);
  const profileRef = useRef<UserProfile>(initialGuest.profile);
  profileRef.current = profile;
  const [levels, setLevels] = useState<Record<number, LevelProgress>>(initialGuest.levels);
  const [mistakes, setMistakes] = useState<Record<string, MistakeEntry>>(initialGuest.mistakes);
  const mistakesRef = useRef<Record<string, MistakeEntry>>(initialGuest.mistakes);
  mistakesRef.current = mistakes;
  const pendingUserInitRef = useRef<Promise<void> | null>(null);
  const explicitSignInRef = useRef<boolean>(false);
  const [history, setHistory] = useState<MatchHistoryEntry[]>(initialGuest.history);
  const [customServers, setCustomServers] = useState<GameServerRoom[]>(() =>
    loadCustomServers(initialGuest.profile.uid)
  );
  const [customBrandAvatar, setCustomBrandAvatar] = useState<string | null>(() =>
    loadCustomBrandAvatar(initialGuest.profile.uid)
  );
  const [arcadeRuns, setArcadeRuns] = useState<ArcadeRunRecord[]>(() =>
    loadArcadeRuns(initialGuest.profile.uid)
  );
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => loadLocalLeaderboard());
  const [isLoadingLeaderboard, setIsLoadingLeaderboard] = useState<boolean>(false);

  const [currentPage, setCurrentPage] = useState<AppPage>('auth');
  const [authTab, setAuthTab] = useState<'login' | 'register' | 'reset'>('login');
  const [authGateFeature, setAuthGateFeature] = useState<string | null>(null);
  const [selectedWorldId, setSelectedWorldId] = useState<number>(1);
  const [selectedLevelId, setSelectedLevelId] = useState<number>(1);
  const [activeQuizQuestions, setActiveQuizQuestions] = useState<Question[]>([]);
  const [activeQuizMode, setActiveQuizMode] = useState<'level' | 'review'>('level');
  const [lastQuizResult, setLastQuizResult] = useState<QuizSessionResult | null>(null);

  const allServers = useMemo(
    () => [...DEFAULT_SERVER_ROOMS, ...customServers],
    [customServers]
  );

  // Sync light / dark / modern mode, reduced-motion, document title & sound settings
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', profile.theme === 'dark' || profile.theme === 'modern');
    root.classList.toggle('theme-modern', profile.theme === 'modern');
    root.classList.toggle('reduce-motion', profile.reducedMotion);
    soundManager.setEnabled(profile.soundEnabled);
    const titleName = profile.gameName?.trim() || 'Mathquiz';
    document.title = `${titleName} — Hành Trình Chinh Phục Toán Học`;
  }, [profile.theme, profile.soundEnabled, profile.reducedMotion, profile.gameName]);

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setIsLoadingData(true);
      if (user) {
        setFirebaseUser(user);
        setIsGuest(false);
        setAuthGateFeature(null);
        if (explicitSignInRef.current) {
          explicitSignInRef.current = false;
          setCurrentPage((prev) => (prev === 'auth' ? 'welcome' : prev));
        }

        const initPromise = (async () => {
          try {
            const cloudState = await loadOrCreateFirestoreUser(
              user.uid,
              user.displayName,
              user.email
            );
            profileRef.current = cloudState.profile;
            setProfile(cloudState.profile);
            setLevels(cloudState.levels);
            mistakesRef.current = cloudState.mistakes;
            setMistakes(cloudState.mistakes);
            setHistory(cloudState.history);
            setCustomServers(loadCustomServers(user.uid));
            const cloudAvatar = cloudState.profile.customBrandAvatar || null;
            const localAvatar = loadCustomBrandAvatar(user.uid);
            const resolvedAvatar =
              cloudState.profile.gameLogoId === 'custom'
                ? cloudAvatar || localAvatar
                : cloudAvatar;
            if (resolvedAvatar) {
              saveCustomBrandAvatar(user.uid, resolvedAvatar);
            } else {
              saveCustomBrandAvatar(user.uid, null);
            }
            setCustomBrandAvatar(resolvedAvatar);
            setArcadeRuns(loadArcadeRuns(user.uid));
          } catch (err) {
            console.error('Error loading user data from Firestore:', err);
          }
        })();

        pendingUserInitRef.current = initPromise;
        try {
          await initPromise;
        } finally {
          if (pendingUserInitRef.current === initPromise) {
            pendingUserInitRef.current = null;
          }
        }
      } else {
        pendingUserInitRef.current = null;
        setFirebaseUser(null);
        setIsGuest(true);
        const guestState = loadGuestState();
        setProfile(guestState.profile);
        setLevels(guestState.levels);
        setMistakes(guestState.mistakes);
        setHistory(guestState.history);
        setCustomServers(loadCustomServers('guest'));
        setCustomBrandAvatar(loadCustomBrandAvatar('guest'));
        setArcadeRuns(loadArcadeRuns('guest'));
      }
      setIsAuthReady(true);
      setIsLoadingData(false);
    });
    return () => unsubscribe();
  }, []);

  const mergeLeaderboards = useCallback(
    (cloudList: LeaderboardEntry[], localList: LeaderboardEntry[]): LeaderboardEntry[] => {
      const byUid = new Map<string, LeaderboardEntry>();
      for (const entry of localList) {
        byUid.set(entry.uid, entry);
      }
      for (const entry of cloudList) {
        const prev = byUid.get(entry.uid);
        if (!prev || entry.bestScore >= prev.bestScore) {
          byUid.set(entry.uid, entry);
        }
      }
      return Array.from(byUid.values()).sort((a, b) => b.bestScore - a.bestScore);
    },
    []
  );

  const refreshLeaderboard = useCallback(async () => {
    setIsLoadingLeaderboard(true);
    try {
      const [cloud, local] = await Promise.all([
        fetchGlobalLeaderboard(),
        Promise.resolve(loadLocalLeaderboard())
      ]);
      setLeaderboard(mergeLeaderboards(cloud, local));
    } finally {
      setIsLoadingLeaderboard(false);
    }
  }, [mergeLeaderboards]);

  useEffect(() => {
    void refreshLeaderboard();
  }, [refreshLeaderboard]);

  const closeAuthGate = useCallback(() => {
    setAuthGateFeature(null);
  }, []);

  const requireLoginForFeature = useCallback(
    (featureName: string): boolean => {
      if (!isGuest) return true;
      soundManager.playClick();
      setAuthGateFeature(featureName);
      return false;
    },
    [isGuest]
  );

  const navigateTo = useCallback(
    (page: AppPage) => {
      soundManager.playClick();
      if (isGuest) {
        if (page === 'servers') {
          setAuthGateFeature('Bảng xếp hạng');
          return;
        }
        if (page === 'analytics') {
          setAuthGateFeature('Thống kê chi tiết');
          return;
        }
        if (page === 'badges') {
          setAuthGateFeature('Huy hiệu & Danh hiệu');
          return;
        }
      }
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [isGuest]
  );

  const openAuthPage = useCallback((tab: 'login' | 'register' | 'reset' = 'login') => {
    soundManager.playClick();
    setAuthGateFeature(null);
    setAuthTab(tab);
    setCurrentPage('auth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const selectWorld = useCallback((worldId: number) => {
    soundManager.playClick();
    setSelectedWorldId(worldId);
    setCurrentPage('world_levels');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const startLevelQuiz = useCallback((levelId: number) => {
    soundManager.playClick();
    const qs = getQuestionsByLevel(levelId, true);
    const worldId = qs[0]?.worldId || Math.min(10, Math.max(1, Math.floor((levelId - 1) / 10) + 1));
    setSelectedWorldId(worldId);
    setSelectedLevelId(levelId);
    setActiveQuizQuestions(qs);
    setActiveQuizMode('level');
    setCurrentPage('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const startMistakeReviewQuiz = useCallback(
    (questionIds?: string[]) => {
      soundManager.playClick();
      const targetIds =
        questionIds && questionIds.length > 0
          ? questionIds
          : Object.values(mistakes)
              .filter((m) => !m.mastered)
              .map((m) => m.questionId);

      const fallbackIds = targetIds.length > 0 ? targetIds : Object.keys(mistakes);

      const questions: Question[] = [];
      for (const id of fallbackIds.slice(0, 10)) {
        const q = getQuestionById(id);
        if (q) {
          questions.push(shuffleQuestionOptions(q));
        }
      }
      if (questions.length === 0) return;

      setActiveQuizQuestions(questions);
      setActiveQuizMode('review');
      setSelectedWorldId(questions[0].worldId);
      setSelectedLevelId(questions[0].levelId);
      setCurrentPage('quiz');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [mistakes]
  );

  const resolveOriginalOptionIndex = useCallback((question: Question, selectedOption: number): number => {
    const origQ = getQuestionById(question.id);
    const selectedText = question.options[selectedOption];
    const origIdx = origQ && selectedText !== undefined ? origQ.options.indexOf(selectedText) : -1;
    if (origIdx >= 0 && origIdx <= 3) return origIdx;
    return Math.min(3, Math.max(0, selectedOption));
  }, []);

  const recordMistake = useCallback(
    async (question: Question, selectedOption: number) => {
      const nowIso = new Date().toISOString();
      const currentMistakes = mistakesRef.current;
      const prevMistake = currentMistakes[question.id];
      const isNew = !prevMistake;
      const originalWrongOption = resolveOriginalOptionIndex(question, selectedOption);

      const updatedMistake: MistakeEntry = {
        uid: profile.uid,
        questionId: question.id,
        worldId: question.worldId,
        levelId: question.levelId,
        topic: question.topic,
        difficulty: question.difficulty,
        wrongCount: (prevMistake?.wrongCount ?? 0) + 1,
        mastered: false,
        lastWrongOption: originalWrongOption,
        updatedAt: nowIso
      };

      const nextMistakes = {
        ...currentMistakes,
        [question.id]: updatedMistake
      };
      mistakesRef.current = nextMistakes;
      setMistakes(nextMistakes);

      if (isGuest || profile.uid === 'guest') {
        saveGuestState({
          profile,
          levels,
          mistakes: nextMistakes,
          history
        });
      } else {
        try {
          await syncMistakeEntryToFirestore(updatedMistake, isNew);
        } catch (err) {
          console.error('Failed to record mistake to Firestore:', err);
        }
      }
    },
    [history, isGuest, levels, profile, resolveOriginalOptionIndex]
  );

  const markMistakeMastered = useCallback(
    async (questionId: string, mastered: boolean) => {
      const currentMistakes = mistakesRef.current;
      const existing = currentMistakes[questionId];
      if (!existing) return;

      const nowIso = new Date().toISOString();
      const updatedEntry: MistakeEntry = {
        ...existing,
        mastered,
        updatedAt: nowIso
      };
      const nextMistakes = {
        ...currentMistakes,
        [questionId]: updatedEntry
      };
      mistakesRef.current = nextMistakes;
      setMistakes(nextMistakes);

      const shouldBumpReview = mastered && !existing.mastered;
      const nextProfile: UserProfile = shouldBumpReview
        ? {
            ...profile,
            reviewCompletedCount: profile.reviewCompletedCount + 1,
            updatedAt: nowIso
          }
        : profile;
      if (shouldBumpReview) {
        setProfile(nextProfile);
      }

      if (isGuest || profile.uid === 'guest') {
        saveGuestState({
          profile: nextProfile,
          levels,
          mistakes: nextMistakes,
          history
        });
      } else {
        try {
          await syncMistakeEntryToFirestore(updatedEntry, false);
          if (shouldBumpReview) {
            await syncUserProfileToFirestore(nextProfile);
          }
        } catch (err) {
          console.error('Failed to update mistake status in Firestore:', err);
        }
      }
    },
    [history, isGuest, levels, profile]
  );

  const completeQuizSession = useCallback(
    async (
      answeredDetails: {
        question: Question;
        selectedOption: number;
        isCorrect: boolean;
        alreadyRecorded?: boolean;
      }[],
      maxSessionStreak: number,
      streakMilestonesReached: number
    ) => {
      const totalQuestions = answeredDetails.length;
      const score = answeredDetails.filter((a) => a.isCorrect).length;
      const nowIso = new Date().toISOString();

      let starsEarned = 0;
      let passed = false;
      if (activeQuizMode === 'level') {
        if (score === 10) {
          starsEarned = 3;
          passed = true;
        } else if (score >= 8) {
          starsEarned = 2;
          passed = true;
        } else if (score === 7) {
          starsEarned = 1;
          passed = true;
        }
      } else {
        const ratio = totalQuestions > 0 ? score / totalQuestions : 0;
        passed = ratio >= 0.7;
        starsEarned = ratio === 1 ? 3 : ratio >= 0.8 ? 2 : ratio >= 0.7 ? 1 : 0;
      }

      const previouslyUnlockedBadgeIds = new Set(
        BADGES.filter((b) => b.checkUnlocked(profile, levels)).map((b) => b.id)
      );

      const correctAnswersXp = score * 10;
      const streakBonusXp = streakMilestonesReached * 10;
      let firstCompletionBonusXp = 0;
      let firstThreeStarsBonusXp = 0;

      const existingLevel = levels[selectedLevelId];
      const isNewLevelDoc = !existingLevel;

      if (activeQuizMode === 'level') {
        if (passed && (!existingLevel || !existingLevel.firstCompletedBonusClaimed)) {
          firstCompletionBonusXp = 30;
        }
        if (starsEarned === 3 && (!existingLevel || !existingLevel.firstThreeStarsBonusClaimed)) {
          firstThreeStarsBonusXp = 20;
        }
      }

      const totalXpEarned =
        correctAnswersXp + firstCompletionBonusXp + firstThreeStarsBonusXp + streakBonusXp;

      const nextLevels = { ...levels };
      let updatedLevelObj: LevelProgress | null = null;
      let unlockedNextLevel = false;
      let newUnlockedLevelsCount = profile.unlockedLevels;

      if (activeQuizMode === 'level') {
        const worldId =
          answeredDetails[0]?.question.worldId ||
          Math.min(10, Math.max(1, Math.floor((selectedLevelId - 1) / 10) + 1));
        updatedLevelObj = {
          uid: profile.uid,
          levelId: selectedLevelId,
          worldId,
          stars: Math.max(existingLevel?.stars ?? 0, starsEarned),
          bestScore: Math.max(existingLevel?.bestScore ?? 0, score),
          completed: (existingLevel?.completed ?? false) || passed,
          firstCompletedBonusClaimed:
            (existingLevel?.firstCompletedBonusClaimed ?? false) || firstCompletionBonusXp > 0,
          firstThreeStarsBonusClaimed:
            (existingLevel?.firstThreeStarsBonusClaimed ?? false) || firstThreeStarsBonusXp > 0,
          attempts: (existingLevel?.attempts ?? 0) + 1,
          updatedAt: nowIso
        };
        nextLevels[selectedLevelId] = updatedLevelObj;

        if (
          passed &&
          selectedLevelId < 100 &&
          profile.unlockedLevels <= selectedLevelId
        ) {
          newUnlockedLevelsCount = selectedLevelId + 1;
          unlockedNextLevel = true;
        }
      }

      const nextMistakes = { ...mistakesRef.current };
      const mistakeSyncQueue: { entry: MistakeEntry; isNew: boolean }[] = [];
      let newlyMasteredInReview = 0;

      for (const item of answeredDetails) {
        const q = item.question;
        const prevMistake = nextMistakes[q.id];

        if (!item.isCorrect) {
          if (item.alreadyRecorded && prevMistake) {
            continue;
          }
          const isNew = !prevMistake;
          const originalWrongOption = resolveOriginalOptionIndex(q, item.selectedOption);
          const updatedMistake: MistakeEntry = {
            uid: profile.uid,
            questionId: q.id,
            worldId: q.worldId,
            levelId: q.levelId,
            topic: q.topic,
            difficulty: q.difficulty,
            wrongCount: (prevMistake?.wrongCount ?? 0) + 1,
            mastered: false,
            lastWrongOption: originalWrongOption,
            updatedAt: nowIso
          };
          nextMistakes[q.id] = updatedMistake;
          mistakeSyncQueue.push({ entry: updatedMistake, isNew });
        } else if (activeQuizMode === 'review' && prevMistake) {
          if (!prevMistake.mastered) {
            newlyMasteredInReview++;
          }
          const updatedMistake: MistakeEntry = {
            ...prevMistake,
            mastered: true,
            updatedAt: nowIso
          };
          nextMistakes[q.id] = updatedMistake;
          mistakeSyncQueue.push({ entry: updatedMistake, isNew: false });
        }
      }
      mistakesRef.current = nextMistakes;

      const nextProfile: UserProfile = {
        ...profile,
        xp: profile.xp + totalXpEarned,
        unlockedLevels: newUnlockedLevelsCount,
        bestStreak: Math.max(profile.bestStreak, maxSessionStreak),
        totalAnswered: profile.totalAnswered + totalQuestions,
        totalCorrect: profile.totalCorrect + score,
        reviewCompletedCount:
          profile.reviewCompletedCount +
          (activeQuizMode === 'review' ? Math.max(newlyMasteredInReview, score) : 0),
        updatedAt: nowIso
      };

      const newlyUnlockedBadges = BADGES.filter(
        (b) => !previouslyUnlockedBadgeIds.has(b.id) && b.checkUnlocked(nextProfile, nextLevels)
      ).map((b) => b.title);

      const historyEntry: MatchHistoryEntry = {
        id: `hist_${Date.now()}_${selectedLevelId}`,
        uid: profile.uid,
        levelId: selectedLevelId,
        worldId: selectedWorldId,
        score,
        totalQuestions,
        starsEarned,
        xpEarned: totalXpEarned,
        passed,
        createdAt: nowIso
      };
      const nextHistory = [historyEntry, ...history].slice(0, 50);

      setProfile(nextProfile);
      setLevels(nextLevels);
      setMistakes(nextMistakes);
      setHistory(nextHistory);

      const sessionResult: QuizSessionResult = {
        mode: activeQuizMode,
        subjectId: profile.activeSubject,
        worldId: selectedWorldId,
        levelId: selectedLevelId,
        score,
        totalQuestions,
        starsEarned,
        passed,
        xpBreakdown: {
          correctAnswersXp,
          firstCompletionBonusXp,
          firstThreeStarsBonusXp,
          streakBonusXp,
          totalXp: totalXpEarned
        },
        maxSessionStreak,
        unlockedNextLevel,
        newlyUnlockedBadges,
        answeredDetails
      };

      setLastQuizResult(sessionResult);
      if (passed) {
        soundManager.playVictory();
      }
      setCurrentPage('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (isGuest || nextProfile.uid === 'guest') {
        saveGuestState({
          profile: nextProfile,
          levels: nextLevels,
          mistakes: nextMistakes,
          history: nextHistory
        });
      } else {
        try {
          await syncUserProfileToFirestore(nextProfile);
          if (updatedLevelObj) {
            await syncLevelProgressToFirestore(updatedLevelObj, isNewLevelDoc);
          }
          for (const mItem of mistakeSyncQueue) {
            await syncMistakeEntryToFirestore(mItem.entry, mItem.isNew);
          }
          if (activeQuizMode === 'level' && totalQuestions === 10) {
            await createMatchHistoryInFirestore(historyEntry);
          }
        } catch (err) {
          console.error('Failed to sync quiz completion to Firestore:', err);
        }
      }
    },
    [
      activeQuizMode,
      history,
      isGuest,
      levels,
      profile,
      resolveOriginalOptionIndex,
      selectedLevelId,
      selectedWorldId
    ]
  );

  const submitArcadeResult = useCallback(
    async (result: Omit<ArcadeRunRecord, 'id' | 'createdAt'>): Promise<ArcadeRunRecord> => {
      const nowIso = new Date().toISOString();
      const record: ArcadeRunRecord = {
        ...result,
        id: `arc_${Date.now()}`,
        createdAt: nowIso
      };

      const nextRuns = [record, ...arcadeRuns].slice(0, 30);
      setArcadeRuns(nextRuns);
      saveArcadeRuns(profile.uid, nextRuns);

      const nextProfile: UserProfile = {
        ...profile,
        xp: profile.xp + record.xpEarned,
        bestStreak: Math.max(profile.bestStreak, record.maxStreak),
        totalAnswered: profile.totalAnswered + record.totalAnswered,
        totalCorrect: profile.totalCorrect + record.correctCount,
        updatedAt: nowIso
      };
      setProfile(nextProfile);

      if (isGuest || profile.uid === 'guest') {
        saveGuestState({
          profile: nextProfile,
          levels,
          mistakes: mistakesRef.current,
          history
        });

        const localList = loadLocalLeaderboard();
        const guestKey = `guest_${profile.displayName.trim().toLowerCase().replace(/\s+/g, '_') || 'player'}`;
        const existingIdx = localList.findIndex((e) => e.uid === guestKey || e.uid === 'guest');
        const prev = existingIdx >= 0 ? localList[existingIdx] : null;
        const updatedEntry: LeaderboardEntry = {
          uid: guestKey,
          displayName: profile.displayName,
          characterGender: profile.characterGender,
          wardrobeHat: profile.wardrobeHat,
          wardrobeOutfit: profile.wardrobeOutfit,
          bestScore: Math.max(prev?.bestScore ?? 0, record.score),
          totalScore: (prev?.totalScore ?? 0) + record.score,
          bestStreak: Math.max(prev?.bestStreak ?? 0, record.maxStreak),
          gamesPlayed: (prev?.gamesPlayed ?? 0) + 1,
          favoriteGameId: record.gameId,
          updatedAt: nowIso,
          isLocalGuest: true
        };
        const nextLocal =
          existingIdx >= 0
            ? localList.map((e, i) => (i === existingIdx ? updatedEntry : e))
            : [updatedEntry, ...localList];
        saveLocalLeaderboard(nextLocal);
        setLeaderboard((curr) => mergeLeaderboards(curr, nextLocal));
      } else {
        try {
          await syncUserProfileToFirestore(nextProfile);
          await syncLeaderboardToFirestore(
            nextProfile,
            record.score,
            record.maxStreak,
            record.gameId
          );
          await refreshLeaderboard();
        } catch (err) {
          console.error('Failed to sync arcade result to Firestore:', err);
        }
      }

      return record;
    },
    [arcadeRuns, history, isGuest, levels, mergeLeaderboards, profile, refreshLeaderboard]
  );

  const updateUserProfile = useCallback(
    async (updates: UpdatableProfileFields) => {
      if (!isGuest && pendingUserInitRef.current) {
        await pendingUserInitRef.current;
      }

      const currentProfile = profileRef.current;
      const nextProfile: UserProfile = {
        ...currentProfile,
        ...updates,
        displayName:
          updates.displayName !== undefined
            ? updates.displayName.trim().slice(0, 64) || 'Nhà Thám Hiểm Nhí'
            : currentProfile.displayName,
        activeSubject: 'math',
        activeServerName:
          updates.activeServerName !== undefined
            ? updates.activeServerName.trim().slice(0, 64) || 'Thung Lũng Toán Học'
            : currentProfile.activeServerName,
        gameName:
          updates.gameName !== undefined
            ? updates.gameName.trim().slice(0, 40) || 'Mathquiz'
            : currentProfile.gameName || 'Mathquiz',
        gameLogoId:
          updates.gameLogoId !== undefined
            ? updates.gameLogoId.trim().slice(0, 32) || 'calculator'
            : currentProfile.gameLogoId || 'calculator',
        customBrandAvatar:
          updates.customBrandAvatar !== undefined
            ? updates.customBrandAvatar
            : currentProfile.customBrandAvatar,
        updatedAt: new Date().toISOString()
      };
      profileRef.current = nextProfile;
      setProfile(nextProfile);

      if (isGuest || nextProfile.uid === 'guest') {
        saveGuestState({
          profile: nextProfile,
          levels,
          mistakes: mistakesRef.current,
          history
        });
      } else {
        await syncUserProfileToFirestore(nextProfile);
      }
    },
    [history, isGuest, levels]
  );

  const completeOnboarding = useCallback(
    async (options: {
      displayName: string;
      characterGender: CharacterGender;
      subjectId?: SubjectId;
      backgroundId?: BackgroundThemeId;
      theme?: 'light' | 'dark' | 'modern';
      serverName?: string;
    }) => {
      soundManager.playVictory();
      if (pendingUserInitRef.current) {
        await pendingUserInitRef.current;
      }

      const targetBg = options.backgroundId || profile.activeBackground || 'math_wonderland';
      const matchedRoom = DEFAULT_SERVER_ROOMS.find(
        (r) => r.subjectId === 'math' && r.backgroundId === targetBg
      );
      const serverLabel =
        options.serverName?.trim() ||
        matchedRoom?.name ||
        `Server ${options.displayName.trim()}`;

      await updateUserProfile({
        displayName: options.displayName,
        characterGender: options.characterGender,
        activeSubject: 'math',
        activeBackground: targetBg,
        theme: options.theme || profile.theme || 'light',
        activeServerName: serverLabel
      });

      setCurrentPage('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [profile.activeBackground, profile.theme, updateUserProfile]
  );

  const addCustomServer = useCallback(
    async (name: string, _subjectId: SubjectId, backgroundId: BackgroundThemeId) => {
      soundManager.playClick();
      const room: GameServerRoom = {
        id: `custom_${Date.now()}`,
        name: name.trim().slice(0, 64) || 'Phòng Toán Học Mới',
        subjectId: 'math',
        backgroundId,
        playersOnlineLabel: 'Server riêng của bạn',
        isCustom: true
      };
      const updated = [room, ...customServers];
      setCustomServers(updated);
      saveCustomServers(profile.uid, updated);

      await updateUserProfile({
        activeSubject: 'math',
        activeBackground: backgroundId,
        activeServerName: room.name
      });
      return room;
    },
    [customServers, profile.uid, updateUserProfile]
  );

  const selectServerRoom = useCallback(
    async (room: GameServerRoom) => {
      soundManager.playClick();
      await updateUserProfile({
        activeSubject: 'math',
        activeBackground: room.backgroundId,
        activeServerName: room.name
      });
    },
    [updateUserProfile]
  );

  const applySignedInUser = useCallback((user: User) => {
    explicitSignInRef.current = false;
    setFirebaseUser(user);
    setIsGuest(false);
    setAuthGateFeature(null);
    setCurrentPage((prev) => (prev === 'auth' ? 'welcome' : prev));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const loginWithGoogle = useCallback(async () => {
    explicitSignInRef.current = true;
    const provider = new GoogleAuthProvider();
    const cred = await signInWithPopup(auth, provider);
    applySignedInUser(cred.user);
  }, [applySignedInUser]);

  const loginWithTwitter = useCallback(async () => {
    explicitSignInRef.current = true;
    const provider = new TwitterAuthProvider();
    const cred = await signInWithPopup(auth, provider);
    applySignedInUser(cred.user);
  }, [applySignedInUser]);

  const loginWithFacebook = useCallback(async () => {
    explicitSignInRef.current = true;
    const provider = new FacebookAuthProvider();
    const cred = await signInWithPopup(auth, provider);
    applySignedInUser(cred.user);
  }, [applySignedInUser]);

  const loginWithGithub = useCallback(async () => {
    explicitSignInRef.current = true;
    const provider = new GithubAuthProvider();
    const cred = await signInWithPopup(auth, provider);
    applySignedInUser(cred.user);
  }, [applySignedInUser]);

  const loginWithEmail = useCallback(
    async (email: string, pass: string) => {
      explicitSignInRef.current = true;
      const cred = await signInWithEmailAndPassword(auth, email.trim(), pass);
      applySignedInUser(cred.user);
    },
    [applySignedInUser]
  );

  const registerWithEmail = useCallback(
    async (name: string, email: string, pass: string) => {
      explicitSignInRef.current = true;
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), pass);
      if (name.trim()) {
        await updateFirebaseAuthProfile(cred.user, { displayName: name.trim().slice(0, 64) });
      }
      applySignedInUser(cred.user);
    },
    [applySignedInUser]
  );

  const sendResetPassword = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const updateGameBranding = useCallback(
    async (options: {
      gameName: string;
      gameLogoId: string;
      customAvatarDataUrl?: string | null;
    }) => {
      soundManager.playCorrect();
      const nextName = options.gameName.trim().slice(0, 40) || 'Mathquiz';
      const nextLogoId = options.gameLogoId.trim().slice(0, 32) || 'calculator';

      if (options.customAvatarDataUrl !== undefined) {
        setCustomBrandAvatar(options.customAvatarDataUrl);
        saveCustomBrandAvatar(profileRef.current.uid, options.customAvatarDataUrl);
      }

      await updateUserProfile({
        gameName: nextName,
        gameLogoId: nextLogoId,
        customBrandAvatar:
          options.customAvatarDataUrl !== undefined
            ? options.customAvatarDataUrl || ''
            : profileRef.current.customBrandAvatar || ''
      });
    },
    [updateUserProfile]
  );

  const continueAsGuest = useCallback(() => {
    soundManager.playClick();
    setIsGuest(true);
    const guestState = loadGuestState();
    setProfile(guestState.profile);
    setLevels(guestState.levels);
    setMistakes(guestState.mistakes);
    setHistory(guestState.history);
    setCustomServers(loadCustomServers('guest'));
    setCustomBrandAvatar(loadCustomBrandAvatar('guest'));
    setCurrentPage('welcome');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const logoutUser = useCallback(async () => {
    soundManager.playClick();
    explicitSignInRef.current = false;
    setCustomBrandAvatar(null);
    await signOut(auth);
    setCurrentPage('auth');
  }, []);

  const resetGuestProgress = useCallback(() => {
    soundManager.playClick();
    if (!isGuest) return;
    const fresh = resetGuestState();
    setProfile(fresh.profile);
    setLevels(fresh.levels);
    setMistakes(fresh.mistakes);
    setHistory(fresh.history);
    setCustomServers([]);
    saveCustomServers('guest', []);
  }, [isGuest]);

  return (
    <GameContext.Provider
      value={{
        firebaseUser,
        isGuest,
        isAuthReady,
        isLoadingData,
        profile,
        levels,
        mistakes,
        history,
        customServers,
        allServers,
        customBrandAvatar,
        arcadeRuns,
        leaderboard,
        isLoadingLeaderboard,
        currentPage,
        authTab,
        selectedWorldId,
        selectedLevelId,
        activeQuizQuestions,
        activeQuizMode,
        lastQuizResult,
        authGateFeature,
        navigateTo,
        openAuthPage,
        requireLoginForFeature,
        closeAuthGate,
        selectWorld,
        startLevelQuiz,
        startMistakeReviewQuiz,
        recordMistake,
        markMistakeMastered,
        refreshLeaderboard,
        submitArcadeResult,
        completeQuizSession,
        loginWithGoogle,
        loginWithTwitter,
        loginWithFacebook,
        loginWithGithub,
        loginWithEmail,
        registerWithEmail,
        sendResetPassword,
        continueAsGuest,
        completeOnboarding,
        addCustomServer,
        selectServerRoom,
        updateGameBranding,
        logoutUser,
        updateUserProfile,
        resetGuestProgress
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return ctx;
}
