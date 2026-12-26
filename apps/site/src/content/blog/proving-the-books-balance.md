---
title: Proving the books balance, three times over
description: An unbalanced entry should be impossible, not merely unlikely. Mezgeb enforces that in the Rust types, the posting engine and the database — three independent chances to catch the same mistake.
date: 2026-12-26
tags: [Design, Accounting]
---

The first rule of a double-entry ledger is that every entry balances: its debits
equal its credits, to the santim. The interesting question is not whether a
ledger checks this — they all claim to — but how many ways it has to get the
check wrong. Mezgeb's answer is to enforce the same rule in three independent
places, so a gap in any one is caught by the next.

## One: the type system

In the Rust core, an unbalanced entry is not a value you can construct. Lines are
assembled into a draft, and the only way to turn a draft into a `BalancedEntry`
is to pass through a constructor that refuses anything unbalanced, single-line or
zero-amount. The rest of the code only ever handles the balanced type, so whole
classes of mistake cannot be written down, let alone posted.

## Two: the posting engine

Types guard the shape of an entry; the engine guards the facts around it. Before
anything commits it re-checks the balance, confirms every account exists and is
open, applies the idempotency key, and takes the row locks that stop the same
balance being spent twice. If any check fails, nothing is written.

## Three: the database

The last line of defence assumes the first two were bypassed entirely — a raw
`INSERT`, a bad migration, a bug. A **deferred constraint trigger** re-sums the
lines of every entry at commit time and rejects the transaction if debits do not
equal credits. There is no way to leave an unbalanced entry in the database,
whatever wrote it.

## Why three and not one

Each layer is cheap and each fails differently. The types catch programmer
error at compile time, the engine catches it in context, and the database catches
it even when the application is wrong or absent. The rules themselves —
[INV-1](/docs/invariants/) for the single entry and INV-2 for the ledger as a
whole — are numbered, and each has a test that tries to break it.

The whole engine, with every rule numbered, is in the
[specification](/docs/spec/).
