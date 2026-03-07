import { createServerFileRoute } from '@tanstack/react-start/server';
import { getAdminSession, unauthorizedResponse } from '../../lib/auth-server';
import { db } from '../../lib/db';
import { settings as settingsTable } from '../../lib/schema';

/** Only these keys may be written via the public settings API. */
const ALLOWED_SETTINGS_KEYS = new Set(['carouselTransition', 'autoplayInterval']);

export const ServerRoute = createServerFileRoute('/api/settings').methods({
  GET: async () => {
    const rows = await db.select().from(settingsTable);
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    return Response.json({
      carouselTransition: map.carouselTransition || 'slide',
      autoplayInterval: map.autoplayInterval || '5000',
      googleConnected: !!map.google_access_token,
    });
  },
  PUT: async ({ request }) => {
    const session = await getAdminSession(request);
    if (!session) return unauthorizedResponse();

    const body = (await request.json()) as Record<string, string>;

    for (const [key, value] of Object.entries(body)) {
      if (!ALLOWED_SETTINGS_KEYS.has(key)) continue; // silently ignore unknown keys
      await db
        .insert(settingsTable)
        .values({ key, value: String(value) })
        .onConflictDoUpdate({ target: settingsTable.key, set: { value: String(value) } });
    }
    return Response.json({ success: true });
  },
});
