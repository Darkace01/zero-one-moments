import { randomBytes } from 'node:crypto';
import { createServerFileRoute } from '@tanstack/react-start/server';
import { getAdminSession, unauthorizedResponse } from '../../../lib/auth-server';
import { db } from '../../../lib/db';
import { createOAuth2Client, getAuthUrl } from '../../../lib/google-photos';
import { settings } from '../../../lib/schema';

export const ServerRoute = createServerFileRoute('/api/google/auth').methods({
  GET: async ({ request }) => {
    const session = await getAdminSession(request);
    if (!session) return unauthorizedResponse();

    // Generate and persist a CSRF state token; the callback will verify it.
    const state = randomBytes(16).toString('hex');
    await db
      .insert(settings)
      .values({ key: 'google_oauth_state', value: state })
      .onConflictDoUpdate({ target: settings.key, set: { value: state } });

    const oauth2Client = createOAuth2Client();
    const url = getAuthUrl(oauth2Client, state);
    return Response.redirect(url);
  },
});
