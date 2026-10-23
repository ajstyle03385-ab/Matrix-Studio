Current deployment target: Vercel. Follow [DEPLOY-VERCEL.md](DEPLOY-VERCEL.md). The Cloudflare preview commands below are historical and do not apply to the current default scripts.

# Matrix Studio — VS Code setup

Latest source export: 13 October 2026.
Source commit: 3f6922c92a39eb9d08f172fce18ed12bc3b66897.

## 1. Open in VS Code
Extract this ZIP. In VS Code choose File > Open Folder > Matrix-Studio.
Open Terminal > New Terminal. Run commands from the folder containing package.json.
Install Node.js 22.13 or newer first. The project declares pnpm 11.25.0.

```sh
npm install -g pnpm@11.25.0
pnpm install --frozen-lockfile
```

On Windows, if PowerShell blocks npm scripts, select Command Prompt as your VS Code terminal, or use npm.cmd / pnpm.cmd.

## 2. Enable the local blog admin

The current checkout has admin credentials configured in the ignored `.dev.vars` file. Open `/admin/login` and use the credentials supplied for this project. Do not commit or share this file.

For a fresh checkout, configure `BLOG_ADMIN_USERNAME`, `BLOG_ADMIN_PASSWORD_HASH`, and `BLOG_SESSION_SECRET`. The password hash format is `pbkdf2$100000$<32-character hex salt>$<64-character SHA-256 derived key>`; PBKDF2 uses the UTF-8 salt string and 100,000 iterations. Use a cryptographically random session secret of at least 32 characters. Missing settings disable admin access. Configure these same values as runtime secrets before deploying.

Sessions expire after eight hours. Five failed logins per IP block further attempts for fifteen minutes. Every admin API validates the session; author profiles and articles persist in D1. Changing the password hash or session secret invalidates existing sessions. Sign out clears the browser's session cookie.

## 3. Initialize the local database (first setup only)
Build once to create the local Worker configuration:

```sh
pnpm build
pnpm exec wrangler d1 execute DB --local --config dist/server/wrangler.json --file drizzle/0000_dark_nighthawk.sql
pnpm exec wrangler d1 execute DB --local --config dist/server/wrangler.json --file drizzle/0001_organic_boom_boom.sql
pnpm exec wrangler d1 execute DB --local --config dist/server/wrangler.json --file drizzle/0002_author_profiles.sql
pnpm exec wrangler d1 execute DB --local --config dist/server/wrangler.json --file drizzle/0003_admin_login_attempts.sql
```

Run each SQL file only once per fresh local database. Keep `.wrangler` after setup: it holds local test data. These commands use --local and do not modify the live database.

## 4. Run the site

```sh
pnpm dev
```

Open http://localhost:5173 (or the address printed by the terminal).
For admin sign-in, open `/admin/login` at the address printed by the terminal.

The blog editor is at `/admin/blog`. Use Manage authors to save and publish author profiles, then choose a Saved author in the article editor. Choose Edit homepage guide to edit the main page. Published local posts and saved readings stay in the local database and do not synchronize to the live site. Cover uploads use local R2 emulation.

## Included
- React + TypeScript frontend and Vinext server routes
- Personal, compatibility and child draft calculators
- Editable name, age and date of birth
- Homepage guide, FAQs, metadata and sitemap
- Blog editor, drafts, publishing and cover uploads
- Saved-reading APIs, D1 schema/migrations, R2 setup
- Latest API error handling and automated tests

## Useful commands

```sh
node --test tests/*.test.mjs
pnpm exec tsc --noEmit
pnpm build
```

## Important limits
This is the actual current development source, not a completed commercial clone. Payments are not integrated. Calculation methodology is still provisional. Live database records, blog uploads, dependencies and secrets are not included. Canonical SEO URLs and the session-recovery link still refer to the live review site in lib/home-guide.ts; update SITE_URL when moving to your own production domain.

The hosted app uses Sites-managed authentication plus Cloudflare D1/R2. Hosting elsewhere requires configuring equivalent authentication and storage; copying files to standard PHP/shared hosting alone will not run this application. Never trust user-supplied identity headers on an unprotected host.

The source has passed the production build and relevant automated tests. Your Windows installation and complete local browser flow have not been tested here. See README.md for scope and implementation notes.
