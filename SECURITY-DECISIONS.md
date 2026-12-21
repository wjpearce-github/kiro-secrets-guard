# Security decisions

Decisions about how the security rules apply in this repository. The Warden bot reads this file and remembers it, so it doesn't flag the same accepted thing twice.

Newest first. Each entry says what was decided and why.

## 2026-12-21: Fake values in tests are allowed if they start with `FAKE_`

Tests sometimes need something shaped like a key. Values that start with `FAKE_` are clearly not real, so the secret scanner skips them and the Warden doesn't flag them. Anything else that looks like a key is flagged, even in tests.

## 2026-12-21: Secrets load from environment variables

The app reads every secret from `process.env`. Local values go in `.env`, which is git-ignored. `.env.example` lists the variable names with empty values.

## 2026-12-21: Only the owner approves and merges

Bots can comment and request changes on pull requests. Only Will approves and merges.
