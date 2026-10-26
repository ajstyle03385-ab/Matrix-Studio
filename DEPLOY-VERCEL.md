# Deploy Matrix Studio to Vercel

This checkout runs standard Next.js. Cloudflare D1, R2, and Sites sign-in are no longer runtime requirements.

## 1. Import the GitHub repository

Import `ajstyle03385-ab/Matrix-Studio`, select Next.js, leave Root Directory as the repository root, and use Node.js 22.x. The tracked `vercel.json` supplies the install and build commands. Do not set an Output Directory override. A preview can build without a database, but publishing, authors, saved readings and login require the settings below.

## 2. Connect storage

Create a Turso database (https://app.turso.tech) and configure these Vercel environment variables:

- `TURSO_DATABASE_URL`: the database's `libsql://...` URL
- `TURSO_AUTH_TOKEN`: its database authentication token

Create a **Private Vercel Blob store** under the project's Storage tab and connect it to the project. Vercel adds `BLOB_READ_WRITE_TOKEN`. Uploaded images are served publicly through `/api/blog/media/<id>`; only authenticated admins can upload. Images are limited to 4 MB to fit Vercel Functions requests.

Use a separate database for Preview deployments if they should not change production content. Database migrations run during `build:vercel`, only when `TURSO_DATABASE_URL` is configured; each SQL migration runs once in a write transaction. A database is never created in Vercel's temporary filesystem. A fresh database starts empty: existing local/Cloudflare data and images require a separate export/import.

## 3. Configure admin access

Set `BLOG_ADMIN_USERNAME`, `BLOG_ADMIN_PASSWORD_HASH`, and `BLOG_SESSION_SECRET`. Existing local credentials have been copied into ignored `.env.local`; import that file using Vercel's environment-variable import. Never commit it, send it in chat, or prefix secrets with NEXT_PUBLIC_. To create new credentials locally, run `pnpm admin:configure` (password input is hidden).

The stored password format is PBKDF2-SHA256 (wrapped in `base64:` to prevent dotenv variable expansion) with 100,000 iterations and a random salt. Sessions expire after eight hours. Changing the hash or signing secret invalidates active admin sessions.

On Vercel, personal readings are attached to a signed HttpOnly browser cookie, not an external ChatGPT account. They remain available in the same browser; clearing cookies loses access to that browser's collection. Admin author profiles are independent of this cookie.

## 4. Deploy and verify

Redeploy after connecting storage and environment variables. Check `/admin/login`, save/publish an author profile, create an article selecting that author, upload a cover, and reload the public article. Then create and save a calculator reading and verify it reappears in the same browser. Never treat a successful build alone as verification of live storage.

Vercel Preview deployments remain noindex automatically. Use `SEO_NOINDEX=true` for a private Production test; remove that opt-out for the public launch. Keep `NEXT_PUBLIC_SITE_URL` set to the canonical production origin (currently `https://www.yoursmatrixdestiny.com`). You can test using Vercel's generated URL before connecting that domain.

## 5. Attach the domain later

Add `yoursmatrixdestiny.com` in Vercel Project Settings > Domains. Copy the exact DNS records Vercel shows into Namecheap's DNS settings. Do not replace nameservers or mail records unnecessarily. After DNS and HTTPS are verified, set `SEO_INDEXABLE=true` for Production and redeploy.
