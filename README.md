For Vercel deployment, follow [DEPLOY-VERCEL.md](DEPLOY-VERCEL.md). The default scripts now run standard Next.js; older Cloudflare setup below is retained for reference.

# Matrix Studio

Private first release of a numerology platform inspired by the functional scope of matrix-destiny.com. Working brand, original UI and original interpretation content.

## Stack
TypeScript, React, Vinext (Next.js-compatible), CSS, Cloudflare Workers, D1 and Drizzle. Authentication is Sites-managed ChatGPT sign-in. This is not an email/password account implementation.

## Implemented
- Guided report workspace: chart and mode-specific table above category/subtopic navigation, Previous/Next, repeated-number references, reading progress and a downloadable session action plan. All 17 existing chart points are keyboard-selectable by position.
- Expanded original reading libraries: 27 personal, nine compatibility and thirteen child topics, with search, chart-number filters, keyboard-selectable chart points, expand/collapse and complete text export.
- Per-date calculation explanations and age-band parenting conversation suggestions. Extra topics are editorial associations with the existing draft method, not newly validated positions. See `COMPETITOR-REVIEW.md` for research and remaining gaps.
- Personal, compatibility and child calculator flows, validated on the server.
- Draft deterministic 1–22 calculation engine (`lib/matrix.ts`).
- Personalized SVG matrix, original reflection prompts and explicitly provisional energy mapping.
- Account-scoped D1 saved readings: create, list, reopen and delete.
- SVG export and printable reading (browser Print / Save as PDF).
- Responsive interface, educational guides, planned package screens and build status.

## Important scope limits
This is **not production parity** with the reference. Methodology is explicitly `studio-draft-v1`, not independently certified or validated as the reference algorithm. Health/energy mappings and compatibility merging are provisional. No predictive, diagnostic or financial guidance is supplied. Existing saved reports preserve the calculation version that created them.

Payments are off. There is no checkout, webhook, paid-access enforcement, credit accounting or payment collection. Package prices have not been agreed. Annual/day calendars, financial forecast PDFs, full paid reports, course delivery, email/password authentication and advanced administration remain future work. No scraped reference content is included.

## Next milestones
1. Obtain approved formulas, example dates and expected outputs for all matrix positions, age intervals, forecasts and chakra mapping; replace draft logic and test against them.
2. Approve branding, languages and original/licensed report content.
3. Confirm merchant country, business account, customer regions and payment provider. Implement server-verified webhooks, idempotency, order status, entitlements, credit transactions, refund handling and test-mode flows before live payment.
4. Expand authorized learning assets and forecast modules.
5. End-to-end browser, authentication, storage and payment QA before commercial launch.

## Development
Use the Sites project scripts. `npm run db:generate` emits schema-only migrations. `node --test tests/matrix.test.mjs` verifies calculation invariants and input rejection. `node node_modules/typescript/bin/tsc --noEmit` type-checks. The Sites build helper builds the Worker and client assets.

Owner-private hosting. Saved data queries are user-scoped. Names and birth dates are sent to the calculation endpoint; they enter D1 only when the user chooses Save. No payment secrets are configured.

## Blog publishing (second release)
- `/admin/blog`: authenticated owner-only editor. The trusted Sites identity email must exactly match the runtime secret `BLOG_ADMIN_EMAIL`; missing configuration or another identity is denied. Do not trust arbitrary identity headers on a standalone host—Sites authenticates and injects them.
- `/blog` and `/blog/[slug]`: only published articles are returned; the Site itself remains private.
- Save drafts, preview, publish/update, unpublish, archive and restore. Optimistic revisions prevent concurrent-tab overwrites.
- PNG/JPEG/WebP cover uploads up to 5 MB are signature-checked and stored in R2. SVG/HTML uploads and raw article HTML are not rendered.
- Apply the appended `0001_organic_boom_boom.sql` migration locally once after building. Never replay an already-applied migration.
- For localhost only, set BLOG_ADMIN_EMAIL to the development test account in your ignored Worker environment file; production uses the verified owner account in Sites runtime configuration.

## Editable reading details
`Edit details` allows name, DOB and age changes together, including both partners. Age edits preserve month/day and adjust the birth year; leap days clamp to February 28 where necessary. Recalculation is explicit. `Save changes` updates the existing saved reading through an authenticated, user-scoped PUT endpoint.

## Homepage guide and editorial SEO

The homepage includes its working calculators plus a server-rendered original guide, generated contents links, worked example, number themes, FAQs and latest published journal articles. In `/admin/blog`, choose **Edit homepage guide**. The title/excerpt control the hero and homepage metadata; the article body appears below the calculator. Publishing updates the homepage. Drafts are hidden; unpublishing/trashing restores the built-in starter guide. The reserved `homepage-calculator-guide` slug is immutable once saved, excluded from journal listings and sitemap duplicates, and its article route redirects home. Existing articles are retained. No database migration is required.

Canonical URLs, Open Graph metadata and `/sitemap.xml` are provided. The current review audience and global `noindex` are intentionally preserved. For a public launch, explicitly authorize public access, finalize the method/content, configure the final domain in `SITE_URL`, remove the preview noindex, then verify indexing in Search Console. Ranking and indexing are not guaranteed. Browser end-to-end QA remains pending because the supported browser control skill is unavailable in this environment.

## API session recovery

Browser API calls request JSON and verify the response type before parsing. HTML authentication/access responses show a persistent recovery link that opens the canonical site in a separate top-level tab. JSON validation and permission failures retain their server message; 5xx HTML failures receive a distinct retry message. This does not bypass site sharing or blog/report authorization. Production `/api/calculate` was verified to return HTTP 200 JSON with the supported service-access credential. The user's embedded-browser cookie/session behavior cannot be reproduced with the available browser tooling.

## Density Matrix content update

The built-in homepage now follows the numerology-specific brief in `CONTENT-BRIEF.md`: a 1,500+ word guide, two rendered comparison/example tables, nine FAQs, six in-body brand mentions, and concise metadata. Public-facing branding uses Density Matrix while the existing hosted URL and CMS slug remain stable. The rich-text renderer supports simple pipe tables with escaped content and safe links. Run `node --test tests/editorial-content.test.mjs` to verify rendering, metadata limits, the worked example, and unsafe-link handling. A published CMS homepage still takes precedence over this built-in guide.
