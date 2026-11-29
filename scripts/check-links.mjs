// Checks every internal link in the built site resolves to a real page or file.
//
// starlight-links-validator covers the docs pages; this covers everything,
// including the marketing pages, which Starlight does not see. Runs after
// `astro build` (see the root package.json) and fails the build on a broken
// link. Anchors (#...) and query strings are ignored.

import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const DIST = path.resolve(import.meta.dirname, '../apps/site/dist');

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(full);
    else if (entry.name.endsWith('.html')) yield full;
  }
}

const isFile = (p) => stat(p).then((s) => s.isFile(), () => false);

/** A site path resolves if it is a file, or a directory with an index.html. */
async function resolves(href) {
  const clean = decodeURI(href.split(/[?#]/)[0]);
  const target = path.join(DIST, clean);
  if (!target.startsWith(DIST)) return false;
  return (await isFile(target)) || (await isFile(path.join(target, 'index.html')));
}

// Paths on the ledger's API server, not on this site. The API reference
// renders them as links (e.g. the OAuth tokenUrl in the OpenAPI contract).
const API_PATHS = ['/oauth/', '/v1/'];

const known = new Map(); // href -> resolves?
const broken = []; // [page, href]
let pages = 0;

for await (const file of htmlFiles(DIST)) {
  pages++;
  const html = await readFile(file, 'utf8');
  for (const [, href] of html.matchAll(/\bhref="(\/[^"]*)"/g)) {
    if (href.startsWith('//')) continue; // protocol-relative: external
    if (API_PATHS.some((p) => href.startsWith(p))) continue;
    if (!known.has(href)) known.set(href, await resolves(href));
    if (!known.get(href)) broken.push([path.relative(DIST, file), href]);
  }
}

if (broken.length) {
  console.error(`check-links: ${broken.length} broken internal link(s):`);
  for (const [page, href] of broken) console.error(`  ${page}  →  ${href}`);
  process.exit(1);
}
console.log(`check-links: ${pages} pages, ${known.size} distinct internal links, all resolve.`);
