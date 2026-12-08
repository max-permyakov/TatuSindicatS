declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    BUCKET?: R2Bucket;
    SCHEDULE_ADMIN_TOKEN?: string;
  }
}
