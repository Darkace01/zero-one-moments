#!/usr/bin/env node
/**
 * Database migration runner.
 * Applies all pending Drizzle migrations to the SQLite database.
 *
 * Usage:
 *   node scripts/migrate.mjs
 *   DATABASE_URL=/path/to/db.sqlite node scripts/migrate.mjs
 */
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __dirname = dirname(fileURLToPath(import.meta.url));

// Resolve database path – default to <project-root>/data/local.db
// (same default as app/lib/db-path.ts and app/lib/auth.ts)
const dbPath = resolve(
  process.env.DATABASE_URL ?? join(__dirname, '..', 'data', 'local.db'),
);

// Ensure the parent directory exists (important on first run in Docker)
const dbDir = dirname(dbPath);
if (!existsSync(dbDir)) {
  mkdirSync(dbDir, { recursive: true });
  console.log(`[migrate] created directory: ${dbDir}`);
}

console.log(`[migrate] target: ${dbPath}`);

// better-sqlite3 is a CommonJS module – use createRequire
const Database = require('better-sqlite3');
const sqlite = new Database(dbPath);
sqlite.pragma('journal_mode = WAL');

// Dynamic import so this file can be run without bundling drizzle-orm
const { drizzle } = await import('drizzle-orm/better-sqlite3');
const { migrate } = await import('drizzle-orm/better-sqlite3/migrator');

const db = drizzle(sqlite);

const migrationsFolder = resolve(__dirname, '..', 'drizzle');
migrate(db, { migrationsFolder });

console.log('[migrate] all migrations applied successfully');
sqlite.close();
