/**
 * The mezgeb.io Worker.
 *
 * Static files (apps/site/dist) are served by Cloudflare without running
 * this code. Only /api/* reaches it (`run_worker_first` in wrangler.jsonc).
 *
 *   POST /api/subscribe   add an address to the release-notes list (D1)
 *
 * The footer form sends JSON `{ email, company }` and reads `{ ok }`.
 * Without JavaScript the browser posts a plain form instead; that gets a
 * redirect to /subscribed/ on success.
 *
 * The reply never says whether an address was already on the list, so the
 * form cannot be used to check who has subscribed.
 */

// Minimal shapes of the Cloudflare bindings used here, to avoid a types dependency.
interface D1Database {
  prepare(sql: string): { bind(...values: unknown[]): { run(): Promise<unknown> } };
}
interface RateLimit {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}
interface Fetcher {
  fetch(request: Request): Promise<Response>;
}
interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  SUBSCRIBE_LIMIT?: RateLimit;
}

/** Hosts a signup may come from: production, Workers previews, local dev. */
const ALLOWED_ORIGIN = /^https:\/\/((www\.)?mezgeb\.io|[a-z0-9-]+\.workers\.dev)$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const MAX_BODY = 2_048;
// Deliberately loose: one @, no spaces, a dot in the domain. The real check
// is the confirmation email a sending service will add later.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/subscribe') {
      if (request.method !== 'POST') {
        return json({ ok: false, error: 'method_not_allowed' }, 405, { allow: 'POST' });
      }
      return subscribe(request, env);
    }

    if (url.pathname.startsWith('/api/')) {
      return json({ ok: false, error: 'not_found' }, 404);
    }

    return env.ASSETS.fetch(request);
  },
};

async function subscribe(request: Request, env: Env): Promise<Response> {
  const type = request.headers.get('content-type') ?? '';
  const isForm = type.includes('application/x-www-form-urlencoded') || type.includes('multipart/form-data');
  const fail = (status: number, error: string) =>
    isForm ? page(status, error) : json({ ok: false, error }, status);
  const done = () =>
    isForm ? Response.redirect(new URL('/subscribed/', request.url).toString(), 303) : json({ ok: true }, 200);

  // Browsers send Origin on every POST; refuse other sites posting here.
  const origin = request.headers.get('origin');
  if (origin && !ALLOWED_ORIGIN.test(origin)) return fail(403, 'forbidden_origin');

  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY) return fail(413, 'too_large');

  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
  if (env.SUBSCRIBE_LIMIT && !(await env.SUBSCRIBE_LIMIT.limit({ key: ip })).success) {
    return fail(429, 'rate_limited');
  }

  let email = '';
  let trap = '';
  try {
    if (isForm) {
      const form = await request.formData();
      email = String(form.get('email') ?? '');
      trap = String(form.get('company') ?? '');
    } else {
      const raw = await request.text();
      if (raw.length > MAX_BODY) return fail(413, 'too_large');
      const body = JSON.parse(raw) as { email?: unknown; company?: unknown };
      email = typeof body.email === 'string' ? body.email : '';
      trap = typeof body.company === 'string' ? body.company : '';
    }
  } catch {
    return fail(400, 'bad_request');
  }

  // The hidden field is only ever filled by bots: say yes, store nothing.
  if (trap.trim() !== '') return done();

  email = email.trim().toLowerCase();
  if (email.length > 254 || !EMAIL.test(email)) return fail(400, 'invalid_email');

  try {
    await env.DB.prepare(
      `INSERT INTO subscribers (email, created_at, source) VALUES (?1, ?2, 'footer')
       ON CONFLICT (email) DO UPDATE SET unsubscribed_at = NULL`,
    )
      .bind(email, new Date().toISOString())
      .run();
  } catch (err) {
    console.error('subscribe: insert failed', err);
    return fail(500, 'unavailable');
  }

  return done();
}

function json(body: unknown, status: number, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
}

/** A bare error page for the no-JavaScript form path. */
function page(status: number, error: string): Response {
  const text =
    error === 'invalid_email'
      ? 'That email address doesn’t look right.'
      : error === 'rate_limited'
        ? 'Too many attempts. Please wait a minute and try again.'
        : 'We couldn’t add you to the list right now.';
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Release notes · Mezgeb</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0a0a0a;color:#fbfbfb;font:16px/1.6 system-ui,sans-serif;padding:16px}main{max-width:32rem}a{color:#fbfbfb}p{color:#a19d97}</style></head><body><main><h1>Not subscribed</h1><p>${text} You can also write to <a href="mailto:hello@mezgeb.io">hello@mezgeb.io</a>.</p><p><a href="/">Back to mezgeb.io</a></p></main></body></html>`;
  return new Response(html, {
    status,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  });
}
