/** Shared by every marketing page: nav, footer and the repository link. */

export const repo = 'https://github.com/atronsa/mezgeb';

export const nav = [
  { label: 'Features', href: '/#features' },
  { label: 'How it works', href: '/#how' },
  { label: 'Docs', href: '/docs/' },
  { label: 'API', href: '/api/' },
  { label: 'Blog', href: '/blog/' },
];

/** The dark pill button on the right of the nav. */
export const navCta = { label: 'Get started', href: '/#start' };

/** The closing card above the footer. Pass `cta={false}` to Base to leave it out. */
export interface Cta {
  title: string;
  lede?: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
}

/** The closing card on pages that do not set their own. */
export const defaultCta: Cta = {
  title: 'Read the rules before you trust the ledger',
  lede: 'Start with the specification and the invariants. Every claim on this site links to the evidence behind it.',
  primary: { label: 'Read the specification', href: '/docs/spec/' },
  secondary: { label: 'Star on GitHub', href: repo },
};

/** Public contact address, shown in the footer. */
export const contactEmail = 'hello@mezgeb.io';

/**
 * The footer's release-notes signup. The form POSTs JSON `{ email }` to
 * `endpoint` and expects a 2xx on success; without JavaScript it is a plain
 * form POST to the same URL.
 */
export const newsletter = {
  title: 'Release notes',
  lede: 'One short email when a version ships. Unsubscribe any time.',
  endpoint: '/api/subscribe',
};

export const footer = {
  about: 'An open-source double-entry ledger with offline payments and signed transactions.',
  columns: [
    {
      title: 'Product',
      links: [
        { label: 'Double-entry ledger', href: '/product/double-entry-ledger/' },
        { label: 'Offline payments', href: '/product/offline-payments/' },
        { label: 'Tamper-evidence', href: '/product/tamper-evidence/' },
        { label: 'Reconciliation', href: '/product/reconciliation/' },
      ],
    },
    {
      title: 'Use cases',
      links: [
        { label: 'Mobile wallets', href: '/use-cases/mobile-wallets/' },
        { label: 'Merchant payments', href: '/use-cases/merchant-payments/' },
        { label: 'Why Mezgeb', href: '/why/' },
        { label: 'Open source', href: '/open-source/' },
      ],
    },
    {
      title: 'Docs',
      links: [
        { label: 'Overview', href: '/docs/' },
        { label: 'Specification', href: '/docs/spec/' },
        { label: 'API reference', href: '/api/' },
        { label: 'Offline payments', href: '/docs/offline/protocol/' },
      ],
    },
    {
      title: 'Project',
      links: [
        { label: 'GitHub', href: repo },
        { label: 'Roadmap', href: '/docs/roadmap/' },
        { label: 'Decisions', href: '/docs/adr/' },
        { label: 'Evidence', href: '/docs/evidence/' },
        { label: 'Brand', href: '/brand/' },
        { label: 'Report a vulnerability', href: '/security/' },
        { label: 'Threat model', href: '/docs/threat-model/' },
        { label: 'License', href: `${repo}/blob/main/LICENSE` },
      ],
    },
  ],
};
