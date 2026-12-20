declare namespace Cloudflare {
  interface Env {
    INBOX_OWNER?: string;
    DB?: D1Database;
    BUCKET?: R2Bucket;
  }
}
