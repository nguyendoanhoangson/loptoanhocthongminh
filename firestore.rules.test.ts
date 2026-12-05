/**
 * EduQuest Firestore Security Rules Verification Specification
 * Tests the Dirty Dozen payloads against the 8 Pillars of Hardened Rules.
 */
export interface SecurityTestCase {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  authUid: string | null;
  targetPath: string;
  payload?: Record<string, unknown>;
  expectedOutcome: 'PERMISSION_DENIED' | 'ALLOWED';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on Profile',
    collection: 'users',
    operation: 'create',
    authUid: 'userA',
    targetPath: '/users/userA',
    payload: { uid: 'userB', displayName: 'Spoofer' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-User Profile Read',
    collection: 'users',
    operation: 'get',
    authUid: 'userB',
    targetPath: '/users/userA',
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Shadow Field Injection on Profile',
    collection: 'users',
    operation: 'update',
    authUid: 'userA',
    targetPath: '/users/userA',
    payload: { isAdmin: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Oversized DisplayName Resource Poisoning',
    collection: 'users',
    operation: 'update',
    authUid: 'userA',
    targetPath: '/users/userA',
    payload: { displayName: 'A'.repeat(200) },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Negative XP Manipulation',
    collection: 'users',
    operation: 'update',
    authUid: 'userA',
    targetPath: '/users/userA',
    payload: { xp: -100 },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Immutable Field Mutation',
    collection: 'users',
    operation: 'update',
    authUid: 'userA',
    targetPath: '/users/userA',
    payload: { uid: 'userC' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Orphaned Level Progress without Parent User',
    collection: 'levels',
    operation: 'create',
    authUid: 'ghostUser',
    targetPath: '/users/ghostUser/levels/lvl_1',
    payload: { uid: 'ghostUser', levelId: 1, worldId: 1, stars: 3 },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Invalid Star Count in Level Progress',
    collection: 'levels',
    operation: 'create',
    authUid: 'userA',
    targetPath: '/users/userA/levels/lvl_1',
    payload: { uid: 'userA', levelId: 1, worldId: 1, stars: 5 },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'First-Completion Bonus Exploit Downgrade',
    collection: 'levels',
    operation: 'update',
    authUid: 'userA',
    targetPath: '/users/userA/levels/lvl_1',
    payload: { firstCompletedBonusClaimed: false },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Mistake Entry Invalid Question ID',
    collection: 'mistakes',
    operation: 'create',
    authUid: 'userA',
    targetPath: '/users/userA/mistakes/q!@#$',
    payload: { uid: 'userA', questionId: 'q!@#$' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'History Record Mutation Attempt',
    collection: 'history',
    operation: 'update',
    authUid: 'userA',
    targetPath: '/users/userA/history/hist_1',
    payload: { score: 10, starsEarned: 3 },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'PII Leak Attempt on Private Subcollection',
    collection: 'private',
    operation: 'get',
    authUid: 'userB',
    targetPath: '/users/userA/private/info',
    expectedOutcome: 'PERMISSION_DENIED',
  },
];
