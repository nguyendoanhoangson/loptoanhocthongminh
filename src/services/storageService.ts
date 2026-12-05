import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  getDocs,
  writeBatch,
  serverTimestamp,
  Timestamp,
  query,
  where,
  orderBy,
  limit
} from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../firebase/config';
import {
  UserProfile,
  LevelProgress,
  MistakeEntry,
  MatchHistoryEntry,
  GameServerRoom,
  SubjectId,
  BackgroundThemeId,
  CharacterGender,
  ArcadeRunRecord,
  LeaderboardEntry,
  MiniGameId
} from '../types/game';

const GUEST_STORAGE_KEY = 'eduquest_guest_state_v1';

const VALID_BACKGROUNDS: Set<BackgroundThemeId> = new Set([
  'math_wonderland',
  'ocean',
  'forest',
  'space',
  'cloud',
  'meadow',
  'crystal',
  'sunset',
  'candy',
  'sakura',
  'aurora'
]);

function normalizeBackgroundId(bg: unknown): BackgroundThemeId {
  if (typeof bg === 'string' && VALID_BACKGROUNDS.has(bg as BackgroundThemeId)) {
    return bg as BackgroundThemeId;
  }
  return 'math_wonderland';
}

function normalizeServerName(name: unknown): string {
  if (typeof name === 'string' && name.trim()) {
    if (name.includes('KHTN 7') || name.includes('Tiếng Việt') || name.includes('English') || name.includes('Tin Học')) {
      return 'Thung Lũng Toán Học · Số Học';
    }
    return name.trim().slice(0, 64);
  }
  return 'Thung Lũng Toán Học · Số Học';
}

function normalizeGameName(name: unknown): string {
  if (typeof name === 'string' && name.trim()) {
    const trimmed = name.trim().slice(0, 40);
    return trimmed === 'EduQuest' ? 'Mathquiz' : trimmed;
  }
  return 'Mathquiz';
}

function normalizeLogoId(logoId: unknown): string {
  if (typeof logoId === 'string' && logoId.trim()) {
    const trimmed = logoId.trim().slice(0, 32);
    return trimmed === 'compass' ? 'calculator' : trimmed;
  }
  return 'calculator';
}

function normalizeTheme(val: unknown): 'light' | 'dark' | 'modern' {
  if (val === 'dark' || val === 'modern' || val === 'light') {
    return val;
  }
  return 'light';
}

const VALID_MINI_GAMES: Set<MiniGameId> = new Set([
  'obstacle_run',
  'rocket_race',
  'duck_race',
  'lucky_wheel',
  'ufo_beam',
  'passing_bomb',
  'balloon_pop',
  'spotlight_scan',
  'basketball_shot',
  'mystery_eggs',
  'secret_vault',
  'claw_machine'
]);

const LEGACY_GAME_MAP: Record<string, MiniGameId> = {
  target_shooter: 'ufo_beam',
  treasure_leap: 'mystery_eggs'
};

export function normalizeMiniGameId(val: unknown): MiniGameId {
  if (typeof val === 'string') {
    if (VALID_MINI_GAMES.has(val as MiniGameId)) {
      return val as MiniGameId;
    }
    if (LEGACY_GAME_MAP[val]) {
      return LEGACY_GAME_MAP[val];
    }
  }
  return 'obstacle_run';
}

export interface FullGameState {
  profile: UserProfile;
  levels: Record<number, LevelProgress>;
  mistakes: Record<string, MistakeEntry>;
  history: MatchHistoryEntry[];
}

export function createDefaultProfile(uid = 'guest', displayName = 'Nhà Thám Hiểm Nhí'): UserProfile {
  const now = new Date().toISOString();
  return {
    uid,
    displayName: displayName.trim().slice(0, 64) || 'Nhà Thám Hiểm Nhí',
    avatarId: 'chemist',
    xp: 0,
    unlockedLevels: 1,
    bestStreak: 0,
    totalAnswered: 0,
    totalCorrect: 0,
    reviewCompletedCount: 0,
    theme: 'light',
    soundEnabled: true,
    reducedMotion: false,
    characterGender: 'pi',
    wardrobeHat: 'none',
    wardrobeOutfit: 'explorer_teal',
    wardrobeAccessory: 'magnifier',
    wardrobeHairColor: 'dark',
    activeSubject: 'math',
    activeBackground: 'math_wonderland',
    activeServerName: 'Thung Lũng Toán Học · Số Học',
    gameName: 'Mathquiz',
    gameLogoId: 'calculator',
    createdAt: now,
    updatedAt: now
  };
}

export function loadGuestState(): FullGameState {
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as FullGameState;
      if (parsed && parsed.profile) {
        const merged = {
          ...createDefaultProfile('guest'),
          ...parsed.profile,
          uid: 'guest',
          theme: normalizeTheme(parsed.profile.theme),
          activeSubject: 'math' as SubjectId,
          activeBackground: normalizeBackgroundId(parsed.profile.activeBackground),
          activeServerName: normalizeServerName(parsed.profile.activeServerName),
          gameName: normalizeGameName(parsed.profile.gameName),
          gameLogoId: normalizeLogoId(parsed.profile.gameLogoId)
        };
        return {
          profile: merged,
          levels: parsed.levels || {},
          mistakes: parsed.mistakes || {},
          history: parsed.history || []
        };
      }
    }
  } catch (e) {
    console.warn('Could not read guest state from localStorage:', e);
  }
  return {
    profile: createDefaultProfile('guest'),
    levels: {},
    mistakes: {},
    history: []
  };
}

export function saveGuestState(state: FullGameState): void {
  try {
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Could not save guest state to localStorage:', e);
  }
}

export function resetGuestState(): FullGameState {
  const fresh: FullGameState = {
    profile: createDefaultProfile('guest'),
    levels: {},
    mistakes: {},
    history: []
  };
  saveGuestState(fresh);
  return fresh;
}

export function loadCustomServers(uid: string): GameServerRoom[] {
  try {
    const raw = localStorage.getItem(`eduquest_custom_servers_${uid}`);
    if (raw) {
      const parsed = JSON.parse(raw) as GameServerRoom[];
      if (Array.isArray(parsed)) {
        return parsed.map((room) => ({
          ...room,
          subjectId: 'math',
          backgroundId: normalizeBackgroundId(room.backgroundId)
        }));
      }
    }
  } catch {
    // ignore
  }
  return [];
}

export function saveCustomServers(uid: string, rooms: GameServerRoom[]): void {
  try {
    localStorage.setItem(`eduquest_custom_servers_${uid}`, JSON.stringify(rooms));
  } catch {
    // ignore
  }
}

export function loadCustomBrandAvatar(uid: string): string | null {
  try {
    const val = localStorage.getItem(`eduquest_brand_avatar_${uid}`);
    return val && val.startsWith('data:image/') ? val : null;
  } catch {
    return null;
  }
}

export function saveCustomBrandAvatar(uid: string, dataUrl: string | null): void {
  try {
    const key = `eduquest_brand_avatar_${uid}`;
    if (!dataUrl) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, dataUrl);
    }
  } catch {
    // ignore quota errors
  }
}

function timestampToIso(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') {
    return val;
  }
  return new Date().toISOString();
}

export async function loadOrCreateFirestoreUser(
  uid: string,
  displayName: string | null,
  email: string | null
): Promise<FullGameState> {
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  let profile: UserProfile;
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const safeName = (
        (displayName || '').trim() ||
        (email ? email.split('@')[0].trim() : '') ||
        'Nhà Thám Hiểm Nhí'
      ).slice(0, 64);
      const batch = writeBatch(db);

      const newProfilePayload = {
        uid,
        displayName: safeName,
        avatarId: 'chemist',
        xp: 0,
        unlockedLevels: 1,
        bestStreak: 0,
        totalAnswered: 0,
        totalCorrect: 0,
        reviewCompletedCount: 0,
        theme: 'light' as const,
        soundEnabled: true,
        reducedMotion: false,
        characterGender: 'pi' as CharacterGender,
        wardrobeHat: 'none',
        wardrobeOutfit: 'explorer_teal',
        wardrobeAccessory: 'magnifier',
        wardrobeHairColor: 'dark',
        activeSubject: 'math' as SubjectId,
        activeBackground: 'math_wonderland' as BackgroundThemeId,
        activeServerName: 'Thung Lũng Toán Học · Số Học',
        gameName: 'Mathquiz',
        gameLogoId: 'calculator',
        customBrandAvatar: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      batch.set(userRef, newProfilePayload);

      if (email && email.length >= 3) {
        const privRef = doc(db, 'users', uid, 'private', 'info');
        batch.set(privRef, {
          uid,
          email: email.slice(0, 256),
          createdAt: serverTimestamp()
        });
      }

      await batch.commit();
      profile = createDefaultProfile(uid, safeName);
    } else {
      const data = snap.data();
      profile = {
        uid: data.uid,
        displayName: data.displayName || 'Nhà Thám Hiểm Nhí',
        avatarId: data.avatarId || 'chemist',
        xp: data.xp ?? 0,
        unlockedLevels: data.unlockedLevels ?? 1,
        bestStreak: data.bestStreak ?? 0,
        totalAnswered: data.totalAnswered ?? 0,
        totalCorrect: data.totalCorrect ?? 0,
        reviewCompletedCount: data.reviewCompletedCount ?? 0,
        theme: normalizeTheme(data.theme),
        soundEnabled: data.soundEnabled ?? true,
        reducedMotion: data.reducedMotion ?? false,
        characterGender: (data.characterGender as CharacterGender) || 'pi',
        wardrobeHat: data.wardrobeHat || 'none',
        wardrobeOutfit: data.wardrobeOutfit || 'explorer_teal',
        wardrobeAccessory: data.wardrobeAccessory || 'magnifier',
        wardrobeHairColor: data.wardrobeHairColor || 'dark',
        activeSubject: 'math',
        activeBackground: normalizeBackgroundId(data.activeBackground),
        activeServerName: normalizeServerName(data.activeServerName),
        gameName: normalizeGameName(data.gameName),
        gameLogoId: normalizeLogoId(data.gameLogoId),
        customBrandAvatar:
          typeof data.customBrandAvatar === 'string' && data.customBrandAvatar.startsWith('data:image/')
            ? data.customBrandAvatar
            : '',
        createdAt: timestampToIso(data.createdAt),
        updatedAt: timestampToIso(data.updatedAt)
      };
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
  }

  // Load subcollections
  const levels: Record<number, LevelProgress> = {};
  const mistakes: Record<string, MistakeEntry> = {};
  const history: MatchHistoryEntry[] = [];

  try {
    const levelsSnap = await getDocs(
      query(collection(db, 'users', uid, 'levels'), where('uid', '==', uid))
    );
    levelsSnap.forEach((d) => {
      const data = d.data();
      levels[data.levelId] = {
        uid: data.uid,
        levelId: data.levelId,
        worldId: data.worldId,
        stars: data.stars,
        bestScore: data.bestScore,
        completed: data.completed,
        firstCompletedBonusClaimed: data.firstCompletedBonusClaimed,
        firstThreeStarsBonusClaimed: data.firstThreeStarsBonusClaimed,
        attempts: data.attempts,
        updatedAt: timestampToIso(data.updatedAt)
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `users/${uid}/levels`);
  }

  try {
    const mistakesSnap = await getDocs(
      query(collection(db, 'users', uid, 'mistakes'), where('uid', '==', uid))
    );
    mistakesSnap.forEach((d) => {
      const data = d.data();
      mistakes[data.questionId] = {
        uid: data.uid,
        questionId: data.questionId,
        worldId: data.worldId,
        levelId: data.levelId,
        topic: data.topic,
        difficulty: data.difficulty,
        wrongCount: data.wrongCount,
        mastered: data.mastered,
        lastWrongOption: data.lastWrongOption,
        updatedAt: timestampToIso(data.updatedAt)
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `users/${uid}/mistakes`);
  }

  try {
    const historySnap = await getDocs(
      query(collection(db, 'users', uid, 'history'), where('uid', '==', uid))
    );
    historySnap.forEach((d) => {
      const data = d.data();
      history.push({
        id: d.id,
        uid: data.uid,
        levelId: data.levelId,
        worldId: data.worldId,
        score: data.score,
        totalQuestions: data.totalQuestions,
        starsEarned: data.starsEarned,
        xpEarned: data.xpEarned,
        passed: data.passed,
        createdAt: timestampToIso(data.createdAt)
      });
    });
    history.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `users/${uid}/history`);
  }

  return { profile, levels, mistakes, history };
}

export async function syncUserProfileToFirestore(profile: UserProfile): Promise<void> {
  if (profile.uid === 'guest') return;
  const userPath = `users/${profile.uid}`;
  const userRef = doc(db, 'users', profile.uid);
  try {
    await updateDoc(userRef, {
      displayName: profile.displayName.trim().slice(0, 64) || 'Nhà Thám Hiểm Nhí',
      avatarId: profile.avatarId,
      xp: Math.min(1000000, Math.max(0, Math.floor(profile.xp))),
      unlockedLevels: Math.min(300, Math.max(1, Math.floor(profile.unlockedLevels))),
      bestStreak: Math.min(10000, Math.max(0, Math.floor(profile.bestStreak))),
      totalAnswered: Math.min(1000000, Math.max(0, Math.floor(profile.totalAnswered))),
      totalCorrect: Math.min(profile.totalAnswered, Math.max(0, Math.floor(profile.totalCorrect))),
      reviewCompletedCount: Math.min(1000000, Math.max(0, Math.floor(profile.reviewCompletedCount))),
      theme: profile.theme,
      soundEnabled: profile.soundEnabled,
      reducedMotion: profile.reducedMotion,
      characterGender: profile.characterGender || 'pi',
      wardrobeHat: (profile.wardrobeHat || 'none').slice(0, 32) || 'none',
      wardrobeOutfit: (profile.wardrobeOutfit || 'explorer_teal').slice(0, 32) || 'explorer_teal',
      wardrobeAccessory: (profile.wardrobeAccessory || 'magnifier').slice(0, 32) || 'magnifier',
      wardrobeHairColor: (profile.wardrobeHairColor || 'dark').slice(0, 32) || 'dark',
      activeSubject: 'math',
      activeBackground: (profile.activeBackground || 'math_wonderland').slice(0, 32) || 'math_wonderland',
      activeServerName: profile.activeServerName.trim().slice(0, 64) || 'Thung Lũng Toán Học',
      gameName: (profile.gameName || 'Mathquiz').trim().slice(0, 40) || 'Mathquiz',
      gameLogoId: (profile.gameLogoId || 'calculator').trim().slice(0, 32) || 'calculator',
      customBrandAvatar:
        profile.customBrandAvatar &&
        /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(profile.customBrandAvatar) &&
        profile.customBrandAvatar.length <= 65536
          ? profile.customBrandAvatar
          : '',
      updatedAt: serverTimestamp()
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, userPath);
  }
}

export async function syncLevelProgressToFirestore(
  levelProgress: LevelProgress,
  isNewDoc: boolean
): Promise<void> {
  if (levelProgress.uid === 'guest') return;
  const docId = `level_${levelProgress.levelId}`;
  const path = `users/${levelProgress.uid}/levels/${docId}`;
  const ref = doc(db, 'users', levelProgress.uid, 'levels', docId);
  try {
    if (isNewDoc) {
      await setDoc(ref, {
        uid: levelProgress.uid,
        levelId: levelProgress.levelId,
        worldId: levelProgress.worldId,
        stars: levelProgress.stars,
        bestScore: levelProgress.bestScore,
        completed: levelProgress.completed,
        firstCompletedBonusClaimed: levelProgress.firstCompletedBonusClaimed,
        firstThreeStarsBonusClaimed: levelProgress.firstThreeStarsBonusClaimed,
        attempts: levelProgress.attempts,
        updatedAt: serverTimestamp()
      });
    } else {
      await updateDoc(ref, {
        stars: levelProgress.stars,
        bestScore: levelProgress.bestScore,
        completed: levelProgress.completed,
        firstCompletedBonusClaimed: levelProgress.firstCompletedBonusClaimed,
        firstThreeStarsBonusClaimed: levelProgress.firstThreeStarsBonusClaimed,
        attempts: levelProgress.attempts,
        updatedAt: serverTimestamp()
      });
    }
  } catch (err) {
    handleFirestoreError(err, isNewDoc ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function syncMistakeEntryToFirestore(
  entry: MistakeEntry,
  isNewDoc: boolean
): Promise<void> {
  if (entry.uid === 'guest') return;
  const safeWrongCount = Math.min(100000, Math.max(1, Math.floor(entry.wrongCount || 1)));
  const safeWrongOption = Math.min(3, Math.max(0, Math.floor(entry.lastWrongOption || 0)));
  const safeTopic = (entry.topic || 'Tổng hợp').trim().slice(0, 128) || 'Tổng hợp';
  const path = `users/${entry.uid}/mistakes/${entry.questionId}`;
  const ref = doc(db, 'users', entry.uid, 'mistakes', entry.questionId);
  try {
    if (isNewDoc) {
      await setDoc(ref, {
        uid: entry.uid,
        questionId: entry.questionId,
        worldId: entry.worldId,
        levelId: entry.levelId,
        topic: safeTopic,
        difficulty: entry.difficulty,
        wrongCount: safeWrongCount,
        mastered: Boolean(entry.mastered),
        lastWrongOption: safeWrongOption,
        updatedAt: serverTimestamp()
      });
    } else {
      await updateDoc(ref, {
        wrongCount: safeWrongCount,
        mastered: Boolean(entry.mastered),
        lastWrongOption: safeWrongOption,
        updatedAt: serverTimestamp()
      });
    }
  } catch (err) {
    handleFirestoreError(err, isNewDoc ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function createMatchHistoryInFirestore(entry: MatchHistoryEntry): Promise<void> {
  if (entry.uid === 'guest') return;
  if (entry.totalQuestions !== 10) return;
  const path = `users/${entry.uid}/history/${entry.id}`;
  const ref = doc(db, 'users', entry.uid, 'history', entry.id);
  try {
    await setDoc(ref, {
      uid: entry.uid,
      levelId: entry.levelId,
      worldId: entry.worldId,
      score: entry.score,
      totalQuestions: 10,
      starsEarned: entry.starsEarned,
      xpEarned: Math.min(500, Math.max(0, entry.xpEarned)),
      passed: entry.passed,
      createdAt: serverTimestamp()
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export function loadArcadeRuns(uid: string): ArcadeRunRecord[] {
  try {
    const raw = localStorage.getItem(`eduquest_arcade_runs_${uid}`);
    if (raw) {
      const parsed = JSON.parse(raw) as ArcadeRunRecord[];
      if (Array.isArray(parsed)) {
        return parsed.map((r) => ({ ...r, gameId: normalizeMiniGameId(r.gameId) }));
      }
    }
  } catch {
    // ignore
  }
  return [];
}

export function saveArcadeRuns(uid: string, runs: ArcadeRunRecord[]): void {
  try {
    localStorage.setItem(`eduquest_arcade_runs_${uid}`, JSON.stringify(runs.slice(0, 30)));
  } catch {
    // ignore
  }
}

export function loadLocalLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem('eduquest_local_leaderboard_v1');
    if (raw) {
      const parsed = JSON.parse(raw) as LeaderboardEntry[];
      if (Array.isArray(parsed)) {
        return parsed.map((e) => ({ ...e, favoriteGameId: normalizeMiniGameId(e.favoriteGameId) }));
      }
    }
  } catch {
    // ignore
  }
  return [];
}

export function saveLocalLeaderboard(entries: LeaderboardEntry[]): void {
  try {
    localStorage.setItem('eduquest_local_leaderboard_v1', JSON.stringify(entries.slice(0, 30)));
  } catch {
    // ignore
  }
}

export async function fetchGlobalLeaderboard(): Promise<LeaderboardEntry[]> {
  try {
    const q = query(
      collection(db, 'leaderboard'),
      where('bestScore', '>=', 0),
      orderBy('bestScore', 'desc'),
      limit(25)
    );
    const snap = await getDocs(q);
    const list: LeaderboardEntry[] = [];
    snap.forEach((d) => {
      const data = d.data();
      list.push({
        uid: data.uid,
        displayName: data.displayName || 'Nhà Thám Hiểm',
        characterGender: (data.characterGender as CharacterGender) || 'pi',
        wardrobeHat: data.wardrobeHat || 'none',
        wardrobeOutfit: data.wardrobeOutfit || 'explorer_teal',
        bestScore: Number(data.bestScore) || 0,
        totalScore: Number(data.totalScore) || 0,
        bestStreak: Number(data.bestStreak) || 0,
        gamesPlayed: Number(data.gamesPlayed) || 1,
        favoriteGameId: normalizeMiniGameId(data.favoriteGameId),
        updatedAt: timestampToIso(data.updatedAt)
      });
    });
    return list;
  } catch (err) {
    console.warn('Could not load global leaderboard:', err);
    return [];
  }
}

export async function syncLeaderboardToFirestore(
  profile: UserProfile,
  runScore: number,
  runStreak: number,
  gameId: MiniGameId
): Promise<void> {
  if (profile.uid === 'guest') return;
  const ref = doc(db, 'leaderboard', profile.uid);
  const path = `leaderboard/${profile.uid}`;
  const safeScore = Math.min(1000000, Math.max(0, Math.floor(runScore)));
  const safeStreak = Math.min(1000, Math.max(0, Math.floor(runStreak)));

  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        uid: profile.uid,
        displayName: profile.displayName.trim().slice(0, 64) || 'Nhà Thám Hiểm Nhí',
        characterGender: profile.characterGender,
        wardrobeHat: profile.wardrobeHat.slice(0, 32) || 'explorer_cap',
        wardrobeOutfit: profile.wardrobeOutfit.slice(0, 32) || 'explorer_teal',
        bestScore: safeScore,
        totalScore: safeScore,
        bestStreak: safeStreak,
        gamesPlayed: 1,
        favoriteGameId: gameId,
        updatedAt: serverTimestamp()
      });
    } else {
      const prev = existingSnap.data();
      await updateDoc(ref, {
        displayName: profile.displayName.trim().slice(0, 64) || 'Nhà Thám Hiểm Nhí',
        characterGender: profile.characterGender,
        wardrobeHat: profile.wardrobeHat.slice(0, 32) || 'explorer_cap',
        wardrobeOutfit: profile.wardrobeOutfit.slice(0, 32) || 'explorer_teal',
        bestScore: Math.max(Number(prev.bestScore) || 0, safeScore),
        totalScore: Math.min(100000000, (Number(prev.totalScore) || 0) + safeScore),
        bestStreak: Math.max(Number(prev.bestStreak) || 0, safeStreak),
        gamesPlayed: Math.min(100000, (Number(prev.gamesPlayed) || 0) + 1),
        favoriteGameId: gameId,
        updatedAt: serverTimestamp()
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}
