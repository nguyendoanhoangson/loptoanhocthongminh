# EduQuest Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Strict Ownership**: Every document under `/users/{userId}` and its subcollections (`private`, `levels`, `mistakes`, `history`) can only be read or written by the authenticated user whose `request.auth.uid == userId`, with `incoming().uid == userId`.
2. **Master Gate Relational Sync**: Every subcollection document (`levels`, `mistakes`, `history`, `private`) requires the parent `/users/{userId}` profile document to exist (or be created in the same batch via `existsAfter`).
3. **PII Isolation**: User email is isolated in `/users/{userId}/private/info` and strictly unreadable by any other user.
4. **Anti-Update-Gap & Shadow Fields**: Every `create` and `update` invokes `isValid[Entity](incoming())` checking `keys().hasAll(...)` and `keys().hasOnly(...)` along with strict field types and bounds.
5. **Temporal Integrity**: `createdAt` and `updatedAt` must match `request.time` on creation/update, and `createdAt` / `uid` are immutable on updates.

## 2. The "Dirty Dozen" Payloads
1. **Identity Spoofing on Profile**: Authenticated as `userA`, writing `/users/userA` with `{ uid: "userB", ... }` -> `PERMISSION_DENIED`.
2. **Cross-User Profile Read**: Authenticated as `userB`, reading `/users/userA` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection on Profile**: Writing `{ ..., isAdmin: true }` to `/users/userA` -> `PERMISSION_DENIED`.
4. **Oversized DisplayName Resource Poisoning**: Writing `displayName` of 500 chars (> 64 max) -> `PERMISSION_DENIED`.
5. **Negative XP Manipulation**: Writing `{ xp: -100 }` to `/users/userA` -> `PERMISSION_DENIED`.
6. **Immutable Field Mutation**: Updating `createdAt` or `uid` on `/users/userA` -> `PERMISSION_DENIED`.
7. **Orphaned Level Progress**: Creating `/users/userA/levels/lvl_1` when `/users/userA` does not exist -> `PERMISSION_DENIED`.
8. **Invalid Star Count in Level Progress**: Creating `/users/userA/levels/lvl_1` with `stars: 5` (> 3) -> `PERMISSION_DENIED`.
9. **Bonus Exploit Downgrade**: Updating `firstCompletedBonusClaimed` from `true` back to `false` -> `PERMISSION_DENIED`.
10. **Mistake Entry Invalid Question ID**: Creating `/users/userA/mistakes/q!@#$` with invalid characters -> `PERMISSION_DENIED`.
11. **History Mutation**: Attempting to `update` an immutable `/users/userA/history/h1` record -> `PERMISSION_DENIED`.
12. **PII Leak**: Authenticated as `userB`, attempting to `get` `/users/userA/private/info` -> `PERMISSION_DENIED`.
