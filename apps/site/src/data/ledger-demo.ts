/**
 * Data and rules for the live ledger in the home hero (LiveLedger.astro).
 * Used both at build time (first frame) and in the browser (the animation).
 *
 * The entries follow the worked examples in the accounting docs
 * (docs/accounting/entries/): deposits, payments with a 2% fee, wallet
 * transfers, offline vouchers and receipt settlement. Amounts are integer
 * minor units (ADR-0005): 10000 = 100.00 ETB.
 */

export const CURRENCY = 'ETB';

export interface Account {
  code: string;
  name: string;
  /** Normal side: debit for assets, credit for liabilities and revenue. */
  side: 'dr' | 'cr';
  /** Balance on the normal side, in minor units, after the seed entries. */
  balance: number;
}

export const ACCOUNTS: Account[] = [
  { code: '1010', name: 'Bank: customer funds', side: 'dr', balance: 2_500_000 },
  { code: '2010', name: 'Customer wallets', side: 'cr', balance: 1_945_000 },
  { code: '2030', name: 'Merchant balances', side: 'cr', balance: 485_000 },
  { code: '2050', name: 'Offline escrow', side: 'cr', balance: 60_000 },
  { code: '4010', name: 'Payment fee revenue', side: 'cr', balance: 10_000 },
];

/** Name shown on a journal line, by control account code. */
export const LINE_NAMES: Record<string, string> = {
  '1010': 'Bank: customer funds',
  '2010': 'Customer wallet',
  '2030': 'Merchant balance',
  '2050': 'Offline escrow',
  '4010': 'Payment fee revenue',
};

export interface Line {
  account: string;
  dr?: number;
  cr?: number;
}

export interface Entry {
  kind: string;
  note: string;
  lines: Line[];
}

export interface Merchant {
  id: string;
  name: string;
}

export const MERCHANTS = {
  coffee: { id: 'merch-coffee', name: 'Merkato Coffee' },
  stall: { id: 'merch-stall', name: 'Market stall' },
  pharmacy: { id: 'merch-pharmacy', name: 'Bole Pharmacy' },
} satisfies Record<string, Merchant>;

/** The merchant fee: 2% of the payment, rounded to the minor unit. */
export const fee = (amount: number) => Math.round((amount * 2) / 100);

export const codeOf = (account: string) => account.split(':')[0]!;

export const total = (lines: Line[]) => lines.reduce((sum, l) => sum + (l.dr ?? 0), 0);

export const fmt = (minor: number) =>
  (minor / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Entry builders, one per worked example in the docs.

export const deposit = (cust: string, name: string, amount: number): Entry => ({
  kind: 'Deposit',
  note: `Bank transfer into ${name}'s wallet`,
  lines: [
    { account: '1010', dr: amount },
    { account: `2010:cust-${cust}`, cr: amount },
  ],
});

export const payment = (cust: string, name: string, m: Merchant, amount: number): Entry => ({
  kind: 'Payment',
  note: `${name} → ${m.name}, 2% fee`,
  lines: [
    { account: `2010:cust-${cust}`, dr: amount },
    { account: `2030:${m.id}`, cr: amount - fee(amount) },
    { account: '4010', cr: fee(amount) },
  ],
});

export const transfer = (from: string, fromName: string, to: string, toName: string, amount: number): Entry => ({
  kind: 'Transfer',
  note: `${fromName} → ${toName}, wallet to wallet`,
  lines: [
    { account: `2010:cust-${from}`, dr: amount },
    { account: `2010:cust-${to}`, cr: amount },
  ],
});

export const voucherIssued = (cust: string, name: string, voucher: string, amount: number): Entry => ({
  kind: 'Voucher issued',
  note: `${name}'s wallet → offline escrow`,
  lines: [
    { account: `2010:cust-${cust}`, dr: amount },
    { account: `2050:${voucher}`, cr: amount },
  ],
});

export const settlement = (voucher: string, n: number, m: Merchant, amount: number): Entry => ({
  kind: `Offline receipt #${n}`,
  note: `Hana → ${m.name}, paid offline, settled once`,
  lines: [
    { account: `2050:${voucher}`, dr: amount },
    { account: `2030:${m.id}`, cr: amount - fee(amount) },
    { account: '4010', cr: fee(amount) },
  ],
});

/** The entries already in the journal on first paint, oldest first. */
export const SEED: Entry[] = [
  deposit('abebe', 'Abebe', 100_000),
  transfer('abebe', 'Abebe', 'hana', 'Hana', 15_000),
  voucherIssued('hana', 'Hana', 'vch-0001', 20_000),
  payment('abebe', 'Abebe', MERCHANTS.coffee, 10_000),
];

/** Id of the first seed entry. */
export const FIRST_ID = 1039;

/** Online entries posted between offline rounds, in a loop. */
export const ONLINE: Entry[] = [
  deposit('sara', 'Sara', 250_000),
  payment('sara', 'Sara', MERCHANTS.pharmacy, 42_500),
  transfer('sara', 'Sara', 'abebe', 'Abebe', 30_000),
  payment('abebe', 'Abebe', MERCHANTS.stall, 8_000),
  deposit('hana', 'Hana', 50_000),
  payment('hana', 'Hana', MERCHANTS.coffee, 12_000),
];

/** What Hana's phone spends while offline, in order. */
export const OFFLINE_SPEND: { merchant: Merchant; amount: number }[] = [
  { merchant: MERCHANTS.coffee, amount: 6_000 },
  { merchant: MERCHANTS.stall, amount: 3_500 },
  { merchant: MERCHANTS.coffee, amount: 2_500 },
  { merchant: MERCHANTS.stall, amount: 4_000 },
];

export const VOUCHER_AMOUNT = 20_000;

export const GENESIS = '0'.repeat(64);

/** The text an entry's hash covers: its id, its lines and the previous hash. */
export const canonical = (id: number, e: Entry, prev: string) =>
  [`E-${id}`, e.kind, ...e.lines.map((l) => `${l.account}:${l.dr ?? 0}:${l.cr ?? 0}`), prev].join('|');

export const shortHash = (h: string) => `${h.slice(0, 8)}…${h.slice(-6)}`;
