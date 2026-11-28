# Moto-Care Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Identity Isolation**: Every user profile (`/users/{userId}`) is strictly readable and writable only by the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`). Listing `/users` is forbidden.
2. **Garage Ownership**: Every motorcycle (`/motorcycles/{bikeId}`) must declare `ownerId == request.auth.uid` on creation, and `ownerId` and `createdAt` are immutable on update. List queries are strictly enforced via `resource.data.ownerId == request.auth.uid`.
3. **Referential Integrity on Schedules & Service Records**: Every `/maintenanceSchedules/{scheduleId}` and `/serviceRecords/{recordId}` document must reference an existing `/motorcycles/{bikeId}` owned by `request.auth.uid` on creation (`get(...).data.ownerId == request.auth.uid`), and `bikeId`, `ownerId`, and `createdAt` are immutable after creation.
4. **Temporal Integrity**: All `createdAt` fields must equal `request.time` on creation; all `updatedAt` fields must equal `request.time` on creation and update.
5. **Bounded Payloads & Strict Schemas**: Every string has explicit `.size()` bounds matching `firebase-blueprint.json`, every enum uses `in [...]`, and every create/update strictly enforces `keys().hasOnly(...)` and `affectedKeys().hasOnly(...)` to block shadow fields.

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unverified Email Write**: Authenticated user with `email_verified: false` attempts to create `/motorcycles/bike1`.
2. **Identity Spoofing on Bike Create**: User A creates `/motorcycles/bike1` with `ownerId: "userB"`.
3. **Shadow Field Injection on Create**: User A creates `/motorcycles/bike1` with an extra field `isAdmin: true`.
4. **Path ID Poisoning**: User A creates `/motorcycles/invalid$id!` with non-alphanumeric characters or >128 chars.
5. **Client Timestamp Forgery**: User A creates `/serviceRecords/rec1` with a backdated `createdAt` timestamp instead of `serverTimestamp()`.
6. **Orphaned Service Record**: User A creates `/serviceRecords/rec1` referencing `bikeId: "nonexistent_bike"`.
7. **Cross-Tenant Bike Hijack**: User A creates `/maintenanceSchedules/sched1` referencing User B's `bikeId`.
8. **Immutable Field Tampering**: User A updates `/motorcycles/bike1` attempting to change `ownerId` or `createdAt`.
9. **Blanket User List Scraping**: Signed-in User A attempts `list` on `/users`.
10. **Cross-Tenant Query Scraping**: Signed-in User A attempts `list` on `/serviceRecords` without filtering by `ownerId == request.auth.uid`.
11. **Odometer / Cost Value Poisoning**: User A updates `/motorcycles/bike1` with `odometer: -500` or `nickname` > 60 chars.
12. **Profile Email Tampering**: User A updates `/users/userA` trying to inject `role: "admin"` via shadow update.
