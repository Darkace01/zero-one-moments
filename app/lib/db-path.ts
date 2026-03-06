import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

/**
 * Resolved database file path used by every module that opens the SQLite DB:
 *   - app/lib/db.ts (Drizzle / application queries)
 *   - app/lib/auth.ts (Better Auth)
 *   - scripts/migrate.mjs (migration runner)
 *
 * When DATABASE_URL is set, that value is used as-is.
 * Otherwise the database lives at <project-root>/data/local.db so that it is
 * cleanly separated from source files and easy to mount as a Docker volume.
 */
export const dbPath = process.env.DATABASE_URL ?? join(process.cwd(), 'data', 'local.db');

// Ensure the parent directory exists so the DB file can be created.
const dir = dirname(dbPath);
if (!existsSync(dir)) {
  mkdirSync(dir, { recursive: true });
}
