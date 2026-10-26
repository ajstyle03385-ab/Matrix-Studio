# SEO and domain setup

The approved canonical domain is **https://www.yoursmatrixdestiny.com**. The environment variable `NEXT_PUBLIC_SITE_URL` can override it at build time. Only HTTP(S) URLs without embedded credentials are accepted.

Public Vercel Production deployments are indexable. `vercel.json` supplies `SEO_INDEXABLE=true` and `SEO_NOINDEX=false`; Preview and Development deployments remain noindex even with these values. Other hosts require explicit `SEO_INDEXABLE=true`. Explicit `SEO_NOINDEX=true` or `SEO_INDEXABLE=false` disables indexing. If project-level variables override these defaults, correct them in Vercel and redeploy. The same shared policy controls HTML robots metadata, response headers, robots.txt and sitemap visibility.

English remains canonical at `/`; Spanish uses `/es` and translated information pages below it. Only the five actually translated page pairs advertise reciprocal en/es/x-default alternatives. Untranslated blog posts and author biographies retain their original language. Do not add hreflang URLs for missing translations.

After connecting DNS, TLS and the hosting custom domain, redirect the previous host to the approved host at the edge, preserving paths. Site source does not configure DNS or attach a hostname. Configure an HTTPS redirect at the hosting layer. The app normalizes known public path casing and trailing slashes; query variants canonicalize to their clean page URL. Do not redirect case-sensitive uploaded asset IDs.

Public pages use unique metadata; private admin routes and the author-directory placeholder stay noindex. Published author profiles and published editorial posts enter the public sitemap. Drafts, archived posts, private APIs and the reserved homepage article slug are excluded. All sitemap entries are generated from source routes or published database records.

Set `GOOGLE_SITE_VERIFICATION` to the content value supplied by Search Console. Verify the actual live property, submit `/sitemap.xml`, and inspect rendered pages only after the public launch. Submission does not guarantee indexing or rankings.

## Author profiles

Open `/admin/blog`, expand **My author profile**, enter a real public name and biography, optionally upload a genuine photo and provide real public links, then publish. The public URL is `/author/<slug>`. The slug is immutable after saving to preserve links. Publishing a profile requires a name and at least 40 biography characters; the owner is responsible for accuracy.

In each article, explicitly check **I wrote or reviewed this article. Link my published author profile.** The server derives the profile from the authenticated user, rather than accepting another user ID. New and updated article attribution is batched atomically with the article change and guarded by revisions. Old bylines are preserved unless explicitly linked. Email is not automatically published as the author's name. Unlinked personal-looking bylines do not emit an unsupported Person entity.

Apply `drizzle/0002_author_profiles.sql` to the intended database before deploying the updated source. It adds two tables and indexes without changing existing reports or articles. It has been applied to the local `.wrangler/state` database; production migration is still required. Use the hosting migration workflow for production; do not run a local command expecting it to update the live database.

## Search result description and favicon

The homepage uses the published homepage guide excerpt for its description, falling back to the saved starter excerpt. It is already rendered server-side in description, Open Graph and Twitter metadata. Favicons use stable `/favicon.ico` and `/favicon-96x96.png` URLs, generated from the existing purple/gold brand SVG; `/apple-touch-icon.png` and `/logo-512.png` serve device and Organization logo metadata. After deployment, verify the live homepage has no noindex header, robots.txt allows crawling, and favicon URLs return images. Request homepage indexing in Search Console. Google chooses snippets and whether to display a favicon; changes are not immediate.
