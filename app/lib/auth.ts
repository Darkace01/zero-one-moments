import { join } from 'node:path';
import { betterAuth } from 'better-auth';
import Database from 'better-sqlite3';

const dbPath = process.env.DATABASE_URL || join(process.cwd(), 'local.db');

const authSecret = process.env.BETTER_AUTH_SECRET;
if (!authSecret) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      '[auth] BETTER_AUTH_SECRET must be set in production. Set the BETTER_AUTH_SECRET environment variable.',
    );
  }
  console.warn(
    '[auth] BETTER_AUTH_SECRET is not set. Using insecure fallback — set this in production.',
  );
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
