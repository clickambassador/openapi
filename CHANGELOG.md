# Changelog

One entry per snapshot of the live API description, newest first, written by `scripts/snapshot.mjs` from the difference
with the snapshot before it. A snapshot's tag is the UTC date it was taken (`2026-12-12`, then `2026-12-12.2`).
"Breaking" means an existing caller can stop working: an operation removed or moved, an input removed, newly required or
tightened, an output field removed, renamed, retyped or made nullable.

<!-- snapshots -->

## 2026-12-13

2 operation(s) added, 0 removed, 4 changed.

### Worth a look

- `me.get`: output `200.data.token.kind` gained value(s): account
- `tokens.list`: output `200.data[].kind` gained value(s): account
- `tokens.create`: output `201.data.token.kind` gained value(s): account
- `tokens.revoke`: output `200.data.kind` gained value(s): account

### Added

- `organizations.list`: new operation (GET /api/v1/organizations, any)
- `organizations.create`: new operation (POST /api/v1/organizations, any)
- scope `organizations:write` added

## 2026-12-12.2 (breaking)

0 operation(s) added, 0 removed, 7 changed.

### Breaking

- `participations.terms.set`: scope: participations:write → participations:write, money:write
- `participations.terms.set`: flag moneyMovement: false → true
- `publications.review`: scope: publications:write → publications:write, money:write
- `publications.review`: flag moneyMovement: false → true
- `publications.metrics.record`: scope: publications:write → publications:write, money:write
- `publications.metrics.record`: flag moneyMovement: false → true
- `conversions.report`: scope: conversions:write → conversions:write, money:write
- `conversions.report`: flag moneyMovement: false → true
- `payout_profile.update`: scope: payouts:write → payouts:write, money:write
- `payout_profile.update`: flag moneyMovement: false → true

### Added

- `creator.notifications.list`: output `200.data[].orgId` added

### Changed

- `rules.create`: summary or description reworded

## 2026-12-12

First snapshot. API version 1.0.0: 206 operations (112 business, 79 creator, 15 for both), 113 named schemas.
