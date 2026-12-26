---
title: Spending offline without spending twice
description: A phone with no signal still has to pay the right amount, once. Mezgeb does it by reserving funds into escrow while online and settling signed receipts exactly once on reconnect.
date: 2026-12-26
tags: [Design, Offline]
---

In much of the world the network is not a given. A customer standing at a stall
may have no signal, and a payment system that simply fails there is a payment
system that does not work. But letting a disconnected phone move money freely is
how you get double-spends and overdrafts. Mezgeb threads that needle with two
ideas: reserve first, settle once.

## Reserve while you can

An offline-capable wallet does not spend its balance directly when it is offline.
While it still has a connection, it reserves funds into an **escrow account**
(2050) — money set aside, already debited from the spendable balance and held
against future offline payments. Offline spending is only ever backed by what was
reserved, so a device can never spend money it does not have.

## Sign every receipt

Each offline payment the device makes is written as a receipt and signed with the
device's Ed25519 key, chained to the one before it. The signature proves the
receipt came from that device and was not altered; the chain proves none were
dropped or reordered. A receipt that fails either check is rejected, not guessed
at.

## Settle exactly once

When the device reconnects, its receipts are replayed to the ledger. Each one
carries an identity, so a receipt that has already been settled is recognised and
ignored rather than applied again — the same guarantee that protects an online
retry. The reserved escrow is drawn down by exactly the receipts that settle, and
any unused reservation is returned to the spendable balance.

The result: the amount reserved online always covers what is spent offline, and
every payment lands once. The two rules behind it,
[INV-19 and INV-20](/docs/invariants/), are tested against lost messages,
conflicts and replays.

The full protocol, including what happens when two devices disagree, is in the
[offline payments documentation](/docs/offline/protocol/).
