---
title: Why Mezgeb stores money as whole numbers
description: Floats cannot hold 0.10 exactly. A ledger that must never round silently counts minor units in a 64-bit integer instead.
date: 2026-11-29
tags: [Design, Accounting]
draft: true
---

A ledger has one job above all others: the numbers must be exact. Not close, not
correct after rounding, exact. That rules out the number type most programming
languages reach for first.

## Floats cannot hold 0.10

Binary floating point stores numbers as sums of powers of two. Most decimal
fractions, like 0.10 or 39.20, have no exact representation, so every amount is
stored slightly wrong. One wrong amount is invisible. Millions of them, summed
into balances, drift.

## Count the smallest unit instead

Every currency has a smallest unit defined by ISO 4217: the santim for ETB, the
cent for USD, the yen itself for JPY. Mezgeb stores an amount as a **signed
64-bit integer count of that unit**, paired with its currency. In PostgreSQL it
is a `BIGINT`.

| You see | Mezgeb stores |
|---|---|
| 100.00 ETB | `10000` santim |
| 39.20 ETB | `3920` santim |
| 0.80 ETB | `80` santim |

So 39.20 plus 0.80 is 3,920 plus 80, which is 4,000 santim: 40.00 ETB, with no
rounding anywhere.

## The rules that come with it

- **Line amounts are always greater than zero.** The side, debit or credit,
  gives the direction. A sign never does.
- **All arithmetic is checked.** An overflow is an error, never a silent wrap.
- **The core has no floats and no decimals.** Text like `"39.20"` is converted
  only at the API boundary, using the currency's exponent, and extra decimals
  are rejected rather than rounded.
- **Currencies never mix.** The type system will not add ETB to USD.

## What it costs

A 64-bit integer reaches about 9.2 × 10¹⁸ santim, around 92 quadrillion ETB,
far beyond any account. The real cost is elsewhere: a fee or exchange rate that
produces a fraction must be rounded by the client, under a written rule, before
it reaches the ledger. The ledger will not decide that for you.

The full reasoning, with the alternatives we rejected, is in
[ADR-0005](/docs/adr/0005-money-as-i64-minor-units/).
