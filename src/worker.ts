/**
 * Cloudflare Worker: 301 www/http → https://cheatslol.com,
 * 302 /go/* checkout hops, then static assets.
 * Requires assets.run_worker_first = true so this runs before index.html is served.
 */
import { resolveCheckoutPathRedirect } from './config/checkout-redirects.mjs';

export interface Env {
  ASSETS: Fetcher;
}

const CANONICAL_HOST = 'cheatslol.com';
function needsHostRedirect(request: Request, url: URL): boolean {
  const host = url.hostname.toLowerCase();
  const onCanonical = host === CANONICAL_HOST || host === `www.${CANONICAL_HOST}`;
  if (!onCanonical) return false;

  const forwarded = (request.headers.get('x-forwarded-proto') ?? '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const proto = forwarded || url.protocol.replace(':', '');
  return host.startsWith('www.') || proto === 'http';
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (needsHostRedirect(request, url)) {
      url.protocol = 'https:';
      url.hostname = CANONICAL_HOST;
      return Response.redirect(url.toString(), 301);
    }

    const checkoutTarget = resolveCheckoutPathRedirect(url.pathname);
    if (checkoutTarget) {
      return Response.redirect(checkoutTarget, 302);
    }

    let response: Response;
    try {
      response = await env.ASSETS.fetch(request);
    } catch {
      return new Response('Static asset unavailable', { status: 503 });
    }

    if (response.status < 200 || response.status >= 400 || response.headers.get('content-encoding')) {
      return response;
    }

    const headers = new Headers(response.headers);
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    headers.set('X-Frame-Options', 'SAMEORIGIN');
    headers.set(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    );
    if (url.protocol === 'https:' && url.hostname === CANONICAL_HOST) {
      headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    }
    const pathname = url.pathname;
    if (pathname.includes('/_astro/')) {
      headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    } else if (/\.(webp|png|jpg|jpeg|svg|ico|woff2)$/i.test(pathname)) {
      headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    } else if (pathname.endsWith('.html') || pathname.endsWith('/')) {
      headers.set('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400, must-revalidate');
    }

    return new Response(response.body, { status: response.status, headers });
  },
};
