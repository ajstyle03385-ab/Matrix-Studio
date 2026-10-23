# Density Matrix technical improvement report

Date: 22 October 2026 (Asia/Karachi). Scope: the existing local project; no public hosting, DNS or production database changes were made.

## Audit findings and priorities

The app uses React 19, TypeScript, Vinext with Vite, React Server Components and App Router-style routes, Cloudflare Workers, D1 through Drizzle, and R2 image storage. The English calculator is a client workspace with server-side validation/calculation. Public editorial content is server rendered and read dynamically from D1; React `cache()` deduplicates requests rather than providing a persistent content cache. Authenticated controls are present in some page responses. Production identity depends on Sites supplying verified identity headers; the local mock identity is restricted to loopback.

Existing positives: user-scoped saved-reading queries, owner-only blog administration, parameterized Drizzle queries, revision checks, escaped rich-text output, constrained image URLs, file-signature checks, and original calculation tests. Formula logic was not changed.

Priorities implemented: (1) noindex/sitemap consistency and request security; (2) real author-profile management and honest attribution; (3) complete Spanish calculator and information pages with a scalable language registry; (4) caching, font and image improvements; (5) regression, build and live response validation.

## Implemented

- Approved canonical origin: https://yoursmatrixdestiny.com. Public indexing now requires explicit `SEO_INDEXABLE=true`; the default remains private-preview noindex. `SEO_NOINDEX=true` overrides the opt-in. No DNS/hosting connection is implied by the canonical setting.
- Unique information-page metadata, canonical/Open Graph/Twitter metadata, reciprocal en/es/x-default alternatives for the five translated page pairs, appropriate Spanish HTML language, and published-only sitemap entries. No empty translated blog or author pages were created. English URLs were retained to avoid an unnecessary migration.
- English and Spanish navigation; `/es` calculator with personal, compatibility and child modes; 22 translated themes and every existing report topic; linked age/date fields; chart interaction, search, save/reopen/update/delete, SVG/text export and print/PDF. Translated About, Contact, DMCA and Terms pages. Blog articles, the administrative editor, authentication provider screens and user-authored biographies remain in their original language. Each locale renders its own interface; switching languages is a page navigation and does not carry an unsaved form across pages.
- Admin-managed author profiles keyed to the authenticated owner: public name, biography, experience, interests/expertise, genuine optional photo, public HTTPS links and draft/published state. Published profiles have Person metadata and link only explicitly attributed published articles. No invented credentials or photo. About Us explains the provisional method, original content and corrections.
- Organization/WebSite, visible breadcrumbs and article schema; script-safe JSON-LD with per-request CSP nonces. Unknown bylines are not treated as verified people.
- Request middleware: production nonce CSP without eval/inline-script permission, nosniff, referrer policy, permissions policy, same-origin/Fetch-Metadata protection for writes and bounded per-isolate rate limiting. The CSP retains inline styles for the existing design and Google font origins. Header values used for nonces/locale/path are overwritten, not trusted from clients.
- Streaming body-size limits for calculation, reports, articles and multipart uploads; parameterized queries preserved. Profile input restricts photo paths and HTTPS public links. Article/profile assignment uses atomic D1 batches plus optimistic revisions. Generic calculation failures do not expose internal exceptions.
- Personalized HTML/API responses are private/no-store. HTML includes request-specific CSP nonces and account controls, so it is intentionally not publicly cached. Hashed build assets retain asset caching. UUID image assets are immutable and support ETag conditional responses. CMS reads stay dynamic, so publishing does not wait for a persistent page-cache TTL.
- Removed the CSS font import waterfall; added font preconnects with font-display swap. Added reserved dimensions and lazy loading to below-fold images; editorial lead images have high fetch priority. Reading workspace code loads dynamically. Removed the calculator's artificial 900 ms delay and effect-driven age synchronization.
- `scripts/clear-framework-cache.mjs` defaults to a dry run, validates resolved paths, and only targets `node_modules/.vite` and `.next/cache`. It never targets D1/R2 state, uploads or secrets. No existing caches or user data were cleared.

## Important files

| Files | Purpose |
| --- | --- |
| `lib/seo.ts`, `lib/home-guide.ts`, `app/sitemap.ts`, `app/robots.ts` | Domain, index opt-in, metadata, locale alternatives and sitemap policy |
| `middleware.ts`, `lib/security.ts`, API route files | Headers, nonce propagation, origin/rate/body limits and safe errors |
| `lib/i18n/*`, `app/es/*`, `app/site-header.tsx`, `app/matrix-chart.tsx` | Language registry, Spanish content/calculator and reusable chart |
| `db/schema.ts`, `drizzle/0002_author_profiles.sql`, migration metadata | Additive author-profile and article-attribution tables |
| `lib/author-policy.ts`, `lib/authors.ts`, `app/api/admin/profile`, `app/author/*` | Profile validation, published queries and public author pages |
| `app/admin/blog/author-editor.tsx`, blog editor and API | Profile management and explicit authenticated article attribution |
| `app/layout.tsx`, styles, blog/home guide rendering | Fonts, responsive sizing, image dimensions/loading and localized layout |
| `tests/*`, `scripts/check-local.mjs` | Regression tests and reproducible live HTTP checks |
| `SEO-SETUP.md`, `scripts/clear-framework-cache.mjs` | Launch instructions and bounded cache maintenance |

## Validation

- 49 automated tests passed, zero failures: date/age boundaries, leap dates, all three calculator modes, unchanged formulas and chart provenance, unsafe links/JSON-LD, author validation, bounded request streams, rate limiter, origin checks, metadata and translation coverage.
- Author publishing integration used an isolated in-memory SQLite database through the D1/Drizzle API shape. It verified explicit attribution, missing-profile rejection, atomic writes, revision conflict protection and duplicate-slug rollback. No fake author was added to the user's database.
- TypeScript `tsc --noEmit`: passed.
- Production `node scripts/run-framework.mjs build`: passed, exit 0. Existing tool warnings remain for the middleware naming convention, Node module registration and build plugin timings.
- ESLint: zero errors; remaining warnings concern native image elements and the App Router font link. Native image sizing/loading is explicit; no image-optimization service was introduced.
- 25 live HTTP checks passed on the development server and again on the built Worker: 12 real pages, one H1/canonical each, locale tags, JSON-LD parsing, security/no-store headers, reciprocal alternatives, noindex robots/empty sitemap, private endpoint denial, canonical path redirects, all calculator modes, invalid dates, oversized requests and unknown-language-page 404.
- Built Worker CSP was checked separately: no `unsafe-eval`, private/no-store responses and noindex header as configured.
- Cache-maintenance dry run passed. The local additive author migration was applied successfully. No production data was modified.

## Dependency audit and remaining risk

The npm registry audit of the installed dependency tree returned **22 findings: 1 critical, 17 high and 4 moderate**. Counts include parent packages inheriting transitive findings; they do not prove that every vulnerable feature is reachable in this app. Findings include Next.js, react-server-dom-webpack, Vite, Vinext/image-size, Wrangler/Miniflare/Undici/ws/sharp, and older Drizzle tooling dependencies. This application runs Vinext rather than the Next.js server and does not use next/og, but the audit must still be resolved before a public launch.

Compatible patched candidates were researched and a pnpm lockfile update attempted. The project policy (`pnpm-workspace.yaml`: `minimumReleaseAge: 10080`, `trustLockfile: false`) rejected newly released required packages. Candidates included Next/eslint-config-next 16.4.2, React/react-dom/react-server-dom-webpack 19.3.1, Vinext 1.3.0, Vite 8.3.5, Cloudflare Vite plugin 1.64.0, Wrangler 4.151.3 and plugin-rsc 0.5.38. The policy was not disabled. **No dependency upgrade was applied**; package pins were restored and the existing lockfile retained. A recorded candidate is not a tested upgrade. Retry resolution after the waiting window and run the full checks on the resulting compatible dependency set. Do not use an unreviewed force-audit fix or the suggested major downgrades of build tooling.

Additional limits:

- No supported browser was available. Mobile visual QA, interactive browser flows, accessibility tooling and field/lab LCP/INP/CLS were not measured; no performance score improvement is claimed.
- The rate limiter is bounded but per isolate, resets on restart and is not a distributed quota. Configure Cloudflare edge rate limits for calculation, mutations, uploads and authentication routes. Trust `CF-Connecting-IP` only behind the Cloudflare edge.
- Hosting must strip client-supplied identity headers and inject verified identity. Do not expose the Worker directly as a standalone auth service. Production login cookie flags/access gating are controlled by the hosting provider and were not audited remotely.
- Frame-ancestor restrictions and HSTS must be configured for the final hosting/embedding requirements; this change does not disable the existing embedded preview. A nonce CSP reduces script risk but is not proof that the app is secure.
- Uploaded images are retrievable by their UUID URL and cached as immutable assets. Use genuine public author photos, not confidential images. A deleted profile/photo reference does not automatically delete the R2 object.
- Blog URL changes still need an editorial redirect policy; existing behavior was preserved. Native image resizing/CDN variants and measured font/subsetting improvements remain possible follow-up work.
- The numerical method is still `studio-draft-v1`, with provisional energy associations. No predictive, diagnostic or ranking guarantees are made.

## Manual production steps

1. Connect `yoursmatrixdestiny.com` to the intended host, verify DNS/TLS, and preserve the intended audience. Configure the old-host redirect and HTTPS redirect at the edge.
2. Apply the additive author migration to the production D1 binding before deploying this source. Retain production DB/R2 bindings and the verified `BLOG_ADMIN_EMAIL`; never deploy the local mock sign-in mechanism as production auth.
3. Resolve dependency audit findings once allowed by the release policy; verify the resulting lockfile, build and runtime again.
4. Configure edge rate limits, origin protection, secure authentication cookies, frame policy and appropriate CDN rules. Do not cache account HTML or sensitive API responses publicly.
5. Add the real author details through **My author profile**. Publish the profile, then explicitly link only articles actually written or reviewed by that person. Author information has not been invented.
6. Once ready for a public launch, build with `NEXT_PUBLIC_SITE_URL=https://yoursmatrixdestiny.com`, `SEO_INDEXABLE=true` and `SEO_NOINDEX=false`. Verify headers/robots/sitemap on the actual public hostname. The current local result intentionally stays noindex.
7. Verify Search Console, validate structured data and hreflang, and measure mobile Core Web Vitals and end-to-end account/report flows on the live environment.

References used: Google Search Central guidance on localized versions (https://developers.google.com/search/docs/specialty/international/localized-versions) and canonical URLs (https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls); Cloudflare Workers rate-limit binding limits (https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/). Dependency findings came from the npm advisory endpoint against installed versions, not guessed versions.
