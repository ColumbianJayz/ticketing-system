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

## Stack
- Language: TypeScript
- Runtime (local): plain handler functions + a small local HTTP server; no framework (e.g. no Express) without my approval
- Database: PostgreSQL 18, accessed with `pg` and plain SQL (no ORM). Chosen for partial unique indexes
- Seat holds: Valkey 8 (Redis-compatible) with TTL; hold verify + extend via Lua script
- Migrations: golang-migrate, plain SQL, separate .up/.down files
- Tests: Vitest
- Local dev: Docker Compose (Postgres + Valkey)
- Cloud (later): AWS Lambda, RDS + RDS Proxy, ElastiCache (Valkey)

## Data model decisions
- Schema source of truth: docs/erd.md
- show_seats.status: 'available' | 'sold' only. Holds live ONLY in Valkey, never in Postgres
- orders.status / order_items.status: 'payment_in_flight' | 'success' | 'failed' | 'refund_required'
- The order row is created at the Pay click, BEFORE the payment call (idempotency)
- Double-sale guard: unique index on order_items (show_seat_id) WHERE status IN ('payment_in_flight', 'success')
- Emails are lowercased in the app before saving; updated_at is set by the app on every update
- No ON DELETE CASCADE anywhere
- No refunds/cancellations in v1: 'sold' is final

## API decisions
- GET /shows/:id/seats — static layout (section, row, number, price), keyed by show_seats.id
- GET /shows/:id/availability — { showId, asOf, unavailable: [show_seat ids] }
- Live availability = Postgres 'sold' (M2) + active Valkey holds (added in M3)

## Conventions
- Migrations live in: db/migrations/
- Seed data lives in: db/seeds/ (not a migration)
- Every migration has a working down migration
- Config comes from .env (never committed); .env.example documents required variables

## Decided
- Migrations: I handwrote cities, venues and order_items (incl. the guard index); Claude drafted the rest, I reviewed each

## Still to decide
- TODO: tests — proposed: I write tests for the handwritten zone (concurrency, double-sale, idempotency); Claude drafts tests for scaffolding, which I review. Confirm or change.