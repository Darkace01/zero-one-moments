import { betterAuth } from 'better-auth';
import Database from 'better-sqlite3';
import { join } from 'path';

const dbPath = process.env.DATABASE_URL || join(process.cwd(), 'local.db');

const authSecret = process.env.BETTER_AUTH_SECRET;
if (!authSecret) {
  console.warn('[auth] BETTER_AUTH_SECRET is not set. Using insecure fallback — set this in production.');
}

export const auth = betterAuth({
  database: {
    type: 'sqlite',
    db: new Database(dbPath),
  },
  emailAndPassword: {
    enabled: true,
  },
  secret: authSecret || 'zero-one-moments-secret-key-change-in-production',
  baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:3000',
});

export type Session = typeof auth.$Infer.Session;
