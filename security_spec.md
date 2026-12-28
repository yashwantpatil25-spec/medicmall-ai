# Security Specification — MediPrice Marketplace Firestore Rules

## 1. Data Invariants
1. Public catalog documents under `/medicines/{medicineId}` contain NO PII and are publicly readable.
2. Only verified admin accounts (bootstrapped admin email with `email_verified == true` or document existence in `/admins/{uid}`) may create, update, or delete `/medicines/{medicineId}` or `/medicines/{medicineId}/priceHistory/{entryId}`.
3. Document IDs (`medicineId`, `entryId`, `uid`) must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
4. `medicineId` in `/medicines/{medicineId}` must match the path variable and remain immutable on update.
5. `createdAt` must equal `request.time` on create and remain immutable on update; `updatedAt` must equal `request.time` on create and update.
6. `imageUrls` and `imageCaptions` are strictly bounded to at most 8 items; if non-empty, element 0 must be a string within length bounds and URL strings must be empty or begin with `https://`.
7. `updatedBy` / `recordedBy` must strictly match `request.auth.uid`.
8. `/medicines/{medicineId}/priceHistory/{entryId}` requires an existing parent `/medicines/{medicineId}` document.
9. `/admins/{uid}` is never writable from clients.
10. `/test/connection` is read-only for the startup connectivity check.

## 2. Dirty Dozen Payloads (Must All Return `PERMISSION_DENIED`)
1. Unauthenticated write to `/medicines/paracetamol`.
2. Signed-in non-admin user attempts to create `/medicines/fake-med`.
3. Spoofed admin email with `email_verified: false` attempts to update `/medicines/paracetamol`.
4. Admin attempts shadow field injection (`isSuperAdmin: true`) on `/medicines/paracetamol`.
5. Admin attempts invalid ID path (`../evil` or 200-char string) on `/medicines/{id}`.
6. Admin attempts `javascript:alert(1)` in `primaryImageUrl`.
7. Admin attempts `imageUrls` array with 12 entries (exceeds bound of 8).
8. Admin attempts to change immutable `medicineId` or `createdAt` on update.
9. Admin attempts client-forged timestamp (`updatedAt: "2020-01-01"`) instead of `serverTimestamp()`.
10. Admin attempts negative `mrp` (`-10`) or negative `lowestPrice` (`-5`).
11. Admin attempts orphaned price history entry under non-existent `/medicines/does-not-exist/priceHistory/e1`.
12. Any client attempts to write `/admins/{uid}` to self-assign admin privileges.
