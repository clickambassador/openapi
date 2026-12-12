# Changelog

One entry per snapshot of the live API description, newest first, written by `scripts/snapshot.mjs` from the difference
with the snapshot before it. A snapshot's tag is the UTC date it was taken (`2026-12-12`, then `2026-12-12.2`).
"Breaking" means an existing caller can stop working: an operation removed or moved, an input removed, newly required or
tightened, an output field removed, renamed, retyped or made nullable.

<!-- snapshots -->

## 2026-12-12

First snapshot. API version 1.0.0: 206 operations (112 business, 79 creator, 15 for both), 113 named schemas.
