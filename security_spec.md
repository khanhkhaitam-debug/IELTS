# Security Specification: Arcana IELTS

## 1. Data Invariants
1. **Owner-Only Isolation**: Every user profile (`/users/{userId}`), writing session (`/users/{userId}/writingSessions/{sessionId}`), and mistake archive entry (`/users/{userId}/mistakes/{mistakeId}`) is strictly owned by `request.auth.uid == userId`. No cross-user reads, lists, or writes are permitted.
2. **Verified Identity**: All read/write access requires `request.auth != null` and `request.auth.token.email_verified == true`.
3. **Referential & Master Gate Integrity**: Subcollections (`writingSessions`, `mistakes`) verify parent `/users/{userId}` existence and ownership via `get()`. Creating a `MistakeItem` verifies the referenced `sessionId` exists under `/users/{userId}/writingSessions/{sessionId}`.
4. **Immutable Ownership & Creation Timestamps**: `uid`, `userId`, `sessionId`, `taskType`, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must equal `request.time`.
5. **Terminal State Locking**: Once a `WritingSession` reaches `status == 'completed'`, subsequent updates to that session are rejected.
6. **Strict Schema & Bounds**: Every document enforces exact `keys().hasAll(...)` and `keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` per action on update, string `.size()` limits matching `firebase-blueprint.json`, and bounded list sizes.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: Reading or creating `/users/userA` with `request.auth == null`.
2. **Unverified Email Write**: Creating `/users/userA` with `email_verified: false`.
3. **Cross-User Profile Access**: UserB attempting `get` or `update` on `/users/userA`.
4. **User Directory Scraping**: Any authenticated user attempting `list` on `/users`.
5. **Identity Spoofing in Profile**: UserA creating `/users/userA` with `uid: "userB"`.
6. **Shadow Ghost Field Injection**: UserA creating `/users/userA` with extra field `isAdmin: true`.
7. **ID Poisoning**: Creating `/users/userA/writingSessions/<150-char-invalid-id$%>` violating `isValidId()`.
8. **Client Timestamp Forgery**: Creating a `WritingSession` with `createdAt` set to a past timestamp instead of `request.time`.
9. **Orphaned Mistake Record**: Creating `/users/userA/mistakes/m1` referencing a nonexistent `sessionId: "fakeSession999"`.
10. **Terminal State Bypass**: Attempting to update `vietnameseDraft` or `status` on a `WritingSession` whose existing `status == 'completed'`.
11. **Value Poisoning on Allowed Update Key**: Updating `xp` to `-500` or `displayName` to a 500-char string on `/users/userA`.
12. **Cross-User Subcollection List**: UserB attempting `list` on `/users/userA/mistakes`.
