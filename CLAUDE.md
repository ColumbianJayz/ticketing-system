# Ticketing System

## What this project is
A reserved-seating ticketing backend (Ticketmaster-style) built to prove
correctness under concurrency: a 20,000-seat show going on sale to
100k+ concurrent buyers.

Core guarantees:
- No seat is ever sold twice
- Seat holds expire automatically (7-minute checkout window)
- Retrying a checkout never creates a second order

## How we work
For scaffolding, Claude drafts and I review. Claude asks permission
before every change. "Approved" means I've read the code, understood it,
can explain it, and signed off on it.

## Handwritten zone — Claude does NOT write these

I write these myself. Claude may review, quiz me, and point out that a bug
exists and roughly where, but must not write or fix the code.

- **Lua hold + extend script** (M3) — claim a seat with a TTL, verify the
  owner, extend the hold during payment
- **Claim path** (M3) — the request flow from "user clicks a seat" to
  "hold granted" or "seat taken"
- **Double-sale guard** (M1/M3) — the seat status transition and the
  partial unique index that backs it
- **Idempotent checkout** (M4) — idempotency key handling; retries must
  never create a second order
- **Queueing + rate limiting** (M5)

## Scaffolding — Claude may draft, I review every diff

Project setup, seed data, endpoint wiring, inventory reads, config,
logging, infrastructure code, React frontend.

Rule: I must be able to explain every line before it's approved.
If I can't explain it, it doesn't merge.

## Before any change
- Explain the plan before writing code
- Ask before running commands
- Ask before adding any dependency
- One change at a time; no unrelated edits

## Stack (decided Dec 13)
- Database: PostgreSQL (chosen for partial unique indexes)
- Seat holds: Redis with TTL; hold verify + extend via Lua script
- Migrations: golang-migrate, plain SQL, separate .up/.down files
- Local dev: Docker Compose (Postgres + Redis)
- Cloud (later): AWS Lambda, RDS + RDS Proxy
- Language: TODO (decide before M2)

## Conventions
- Migrations live in: TODO (e.g. db/migrations/)
- Every migration has a working down migration

## Still to decide
- TODO: I handwrite the first two migrations, Claude Code drafts the rest following your pattern, and the guard index is handwritten.
- TODO: tests — does Claude draft tests for review, or do I write them?