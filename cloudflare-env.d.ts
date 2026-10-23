declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    BLOG_ADMIN_EMAIL?: string;
    BLOG_ADMIN_USERNAME?: string;
    BLOG_ADMIN_PASSWORD_HASH?: string;
    BLOG_SESSION_SECRET?: string;
    BUCKET?: R2Bucket;
  }
}
