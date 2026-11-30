/**
 * All words on the home page (/). Edit here; the page and its components
 * only lay them out.
 *
 * Not here: the proof numbers (counted from the synced docs in Proof.astro)
 * and the live ledger's accounts and entries (src/data/ledger-demo.ts).
 */
import type { Feature } from '../components/ui/types';
import { repo } from './site';

export const meta = {
  title: 'Mezgeb: the open-source double-entry ledger',
  description:
    'An open-source double-entry ledger in Rust on PostgreSQL, with offline payments and cryptographically signed transactions.',
};

export const hero = {
  badge: 'Open source · Apache-2.0 · Early development',
  badgeHref: '/docs/roadmap/',
  /** The headline is split so the second half can be set in a quieter color. */
  titleLead: 'The ledger that keeps its books',
  titleTail: 'when the network does not',
  lede: 'Mezgeb is an open-source double-entry ledger in Rust on PostgreSQL, with offline payments and cryptographically signed transactions.',
  primary: { label: 'Read the docs', href: '/docs/' },
  secondary: { label: 'API reference', href: '/api/' },
  caption: 'A live simulation in your browser. Entries, balances and SHA-256 hashes are computed as you watch.',
};

export const builtOn = {
  label: 'Built on plain, proven parts',
  items: ['Rust', 'PostgreSQL', 'Axum', 'OpenAPI', 'Ed25519', 'SHA-256', 'UUIDv7'],
};

export const features: { title: string; lede: string; items: Feature[] } = {
  title: 'Built so the books always balance',
  lede: 'Every rule a ledger must keep is written down, enforced in more than one place, and tested.',
  items: [
    {
      icon: 'balance',
      title: 'Every entry balances',
      body: 'Double entry is enforced three times: by Rust types, by the posting engine, and by the database itself.',
      meta: 'INV-1 · INV-2',
    },
    {
      icon: 'offline',
      title: 'Offline payments',
      body: 'Funds for offline use sit in escrow. Each offline payment is a signed, hash-chained receipt, settled exactly once in any sync order.',
      meta: 'INV-19 · INV-20',
    },
    {
      icon: 'lock',
      title: 'Tamper-evident history',
      body: 'The journal is hash-chained with signed checkpoints. Posted entries never change; corrections are reversals.',
      meta: 'INV-9 · INV-11',
    },
    {
      icon: 'retry',
      title: 'Safe to retry',
      body: 'Idempotent posting means a retry never charges twice. Row locks mean the same balance cannot be spent twice.',
      meta: 'INV-13 · INV-8',
    },
    {
      icon: 'match',
      title: 'Reconciliation',
      body: 'Bank statements are matched against the ledger. Anything unexplained lands in its own suspense item, never in a catch-all.',
      meta: 'ADR-0020',
    },
    {
      icon: 'calendar',
      title: 'Accounting periods',
      body: 'Close a period and its balances are fixed. Nothing posts into a closed period, and late events post into the current open one.',
      meta: 'INV-10 · ADR-0016',
    },
  ],
};

/** Problem → solution. The two panels replay the same retry, with and without a ledger. */
export const problem = {
  badge: 'Why Mezgeb exists',
  title: 'Most money bugs are bookkeeping bugs',
  lede: 'A balance column looks simple until a request times out, a worker crashes or a phone goes offline. Then it quietly drifts away from the truth.',
  scenario: 'A payment of 100.00 ETB times out, and the client retries it.',
  without: {
    label: 'A balance column',
    balances: ['500.00', '400.00', '300.00'],
    steps: [
      { req: 'POST /pay', res: 'timeout', note: 'balance 500.00 → 400.00' },
      { req: 'POST /pay (retry)', res: '200 OK', note: 'balance 400.00 → 300.00' },
    ],
    result: 'Charged twice. No record says why.',
  },
  with: {
    label: 'Mezgeb',
    balances: ['500.00', '400.00', '400.00'],
    steps: [
      { req: 'POST /v1/operations/p2p_transfer.v1', res: 'timeout', note: 'entry #8 posted, 100.00' },
      { req: 'same Idempotency-Key (retry)', res: '200 · Idempotent-Replayed', note: 'entry #8 returned again' },
    ],
    result: 'Charged once. Entry #8 explains every cent.',
  },
  pairs: [
    {
      problem: 'Balances drift',
      fix: 'Balances are derived from balanced entries, checked by the database on every commit.',
    },
    {
      problem: 'History gets edited',
      fix: 'Posted entries are append-only and hash-chained. Mistakes are fixed with reversals.',
    },
    {
      problem: 'Offline payments get lost or doubled',
      fix: 'Each offline payment is a signed receipt, settled exactly once in any sync order.',
    },
  ],
};

/** How it works: the life of one transfer. */
export const how = {
  badge: 'How it works',
  title: 'From request to posted entry',
  lede: 'Every movement of money takes the same four steps. Nothing is written until all the checks pass, and then it is written in one transaction.',
  steps: [
    {
      title: 'Open accounts',
      body: 'Each account has a chart code and a currency. A customer wallet is <code>2010:cust-abebe</code>.',
      code: 'POST /v1/accounts',
    },
    {
      title: 'Submit an operation',
      body: 'Name a posting template, bind its roles to accounts, give the amounts and an idempotency key.',
      code: 'POST /v1/operations/p2p_transfer.v1',
    },
    {
      title: 'Validate',
      body: 'The template becomes one entry. It must balance, every account must be open and no balance may go below zero.',
      code: 'balanced · open · funded · key unseen',
    },
    {
      title: 'Post',
      body: 'The entry and its lines are written in one database transaction, appended to the hash chain and never changed again.',
      code: 'entry #8 · sha256 9f2c…a71e',
    },
  ],
  link: { label: 'Read the architecture', href: '/docs/architecture/' },
};

/** Code examples. Each tab is a real request against the v1 API and its documented answer. */
export const code = {
  badge: 'For developers',
  title: 'A small, strict HTTP API',
  lede: 'JSON over HTTPS, described by an OpenAPI 3.1 contract. Amounts are decimal strings, errors are RFC 9457 Problem Details with a stable code.',
  link: { label: 'Open the API reference', href: '/api/' },
  tabs: [
    {
      id: 'open',
      label: 'Open an account',
      request: `curl -X POST https://ledger.example.com/v1/accounts \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Idempotency-Key: acct-cust-abebe" \\
  -H "Content-Type: application/json" \\
  -d '{ "reference": "2010:cust-abebe" }'`,
      status: '201 Created',
      response: `{
  "id": "0192f3c4-0000-7000-8000-000000000002",
  "reference": "2010:cust-abebe",
  "name": "Customer wallets",
  "type": "liability",
  "normal_side": "credit",
  "currency": "ETB",
  "status": "open",
  "balance": { "amount": "0.00", "currency": "ETB" }
}`,
      note: 'Accounts are opened against the chart of accounts. Code 2010 is customer wallets, a liability the ledger owes.',
    },
    {
      id: 'send',
      label: 'Send money',
      request: `curl -X POST https://ledger.example.com/v1/operations/p2p_transfer.v1 \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Idempotency-Key: pay-2026-11-14-0001" \\
  -H "Content-Type: application/json" \\
  -d '{
    "accounts": {
      "payer_wallet": "2010:cust-abebe",
      "payee_wallet": "2010:cust-hana"
    },
    "amounts": {
      "amount": { "amount": "100.00", "currency": "ETB" }
    }
  }'`,
      status: '201 Created',
      response: `{
  "id": "0192f3c4-0000-7000-8000-000000000007",
  "sequence": 8,
  "template": "p2p_transfer.v1",
  "recorded_at": "2026-11-14T09:30:12.418205Z",
  "lines": [
    { "account": "…0002", "side": "debit",
      "amount": { "amount": "100.00", "currency": "ETB" } },
    { "account": "…0003", "side": "credit",
      "amount": { "amount": "100.00", "currency": "ETB" } }
  ]
}`,
      note: 'The template turns roles and amounts into one balanced entry. Clients never send raw debit and credit lines.',
    },
    {
      id: 'retry',
      label: 'Retry safely',
      request: `# The first call timed out. Send the exact same request again.
curl -i -X POST https://ledger.example.com/v1/operations/p2p_transfer.v1 \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Idempotency-Key: pay-2026-11-14-0001" \\
  -H "Content-Type: application/json" \\
  -d @transfer.json`,
      status: '200 OK',
      response: `HTTP/1.1 200 OK
Idempotent-Replayed: true
Content-Type: application/json

{
  "id": "0192f3c4-0000-7000-8000-000000000007",
  "sequence": 8,
  "template": "p2p_transfer.v1"
}`,
      responseLang: 'http' as const,
      note: 'Same key, same request: the original entry comes back and nothing new is posted. Keys are kept for at least 30 days.',
    },
    {
      id: 'error',
      label: 'Handle errors',
      request: `curl -X POST https://ledger.example.com/v1/operations/p2p_transfer.v1 \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Idempotency-Key: pay-2026-11-14-0002" \\
  -H "Content-Type: application/json" \\
  -d '{ "accounts": { … }, "amounts": {
        "amount": { "amount": "9000.00", "currency": "ETB" } } }'`,
      status: '422 Unprocessable Content',
      response: `{
  "type": "urn:mezgeb:problem:insufficient_funds",
  "title": "An account would go below zero",
  "status": 422,
  "code": "insufficient_funds",
  "rule": 1012,
  "detail": "Line 0 would take account …0002 below zero.",
  "line": 0
}`,
      note: 'Every refusal is RFC 9457 Problem Details with a stable code and rule number, listed in the error catalogue.',
    },
  ],
};

/** The open-source strip. */
export const openSource = {
  title: 'Open source, all the way down',
  lede: 'The ledger, its specification, its decisions and its test evidence live in one public repository under Apache-2.0.',
  clone: 'git clone https://github.com/atronsa/mezgeb',
  facts: ['Apache-2.0', 'Rust + PostgreSQL', 'Docs built from the repo'],
  links: [
    { label: 'Read the code', href: repo, icon: 'github' as const },
    { label: 'Contribute', href: `${repo}/blob/main/CONTRIBUTING.md` },
    { label: 'Report a vulnerability', href: '/security/' },
  ],
};

export const proof = {
  title: 'Every claim has a page behind it',
  lede: 'The rules, the decisions and the test evidence are public. Read them before you trust the ledger with anything.',
};

export const start = {
  badge: 'Free and open source',
  title: 'Start with Mezgeb',
  lede: 'Run it yourself today. A hosted console is planned.',
  plans: [
    {
      name: 'Self-host',
      when: 'Today',
      sub: 'Run the ledger on your own PostgreSQL.',
      points: ['Rust service and database', 'Docker Compose for local runs', 'Runbooks for operators'],
      cta: { label: 'View on GitHub', href: repo },
    },
    {
      name: 'Docs and API',
      when: 'Today',
      sub: 'Everything you need to build against it.',
      points: ['Full OpenAPI reference', 'Worked accounting entries', 'Offline protocol guide', 'Error catalogue'],
      cta: { label: 'Read the docs', href: '/docs/' },
      featured: true,
    },
    {
      name: 'Hosted console',
      when: 'Planned',
      sub: 'app.mezgeb.io, a web console for your books.',
      points: ['Browse accounts and entries', 'Manage API keys', 'Follow the roadmap'],
      cta: { label: 'See the roadmap', href: '/docs/roadmap/' },
    },
  ],
};

/** Answers are HTML so they can link to the docs. */
export const faq = {
  title: 'Frequently asked questions',
  lede: 'Short answers, with a link to the full reasoning.',
  items: [
    {
      q: 'Is Mezgeb ready for production?',
      a: 'Not yet. Mezgeb is in early development, so do not use it to hold real money. The <a href="/docs/roadmap/">roadmap</a> shows what is built and what comes next.',
    },
    {
      q: 'Why integer minor units and not decimals?',
      a: "Floats round, and rounding loses money. Every amount is a 64-bit integer in the currency's smallest unit, so 100.00 ETB is stored as 10000. See <a href=\"/docs/adr/0005-money-as-i64-minor-units/\">ADR-0005</a>.",
    },
    {
      q: 'How do offline payments work?',
      a: "Money for offline use moves into an escrow account as a voucher. A device spends it by signing hash-chained receipts. When any device syncs, the ledger settles each receipt exactly once and never beyond the voucher's amount. See the <a href=\"/docs/offline/protocol/\">offline guide</a>.",
    },
    {
      q: 'What happens if a client retries a request?',
      a: 'Each request carries an idempotency key. A repeat with the same key returns the original result and posts nothing new, so a retry never charges twice.',
    },
    {
      q: 'Can a posted entry be edited?',
      a: 'No. Posted entries and lines are never updated or deleted. A mistake is corrected by a reversal, which is the exact mirror of the original, plus a new entry. See <a href="/docs/adr/0011-append-only-history/">ADR-0011</a>.',
    },
    {
      q: 'What does the name mean?',
      a: 'Mezgeb (<span lang="am">መዝገብ</span>) is Amharic for a register or ledger.',
    },
  ],
};

export const closing = {
  title: 'Read the rules before you trust the ledger',
  lede: 'Start with the specification and the invariants. Every claim on this page links to the evidence behind it.',
  primary: { label: 'Read the specification', href: '/docs/spec/' },
  secondary: { label: 'Star on GitHub', href: repo },
};
