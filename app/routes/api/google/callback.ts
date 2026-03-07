import { createServerFileRoute } from '@tanstack/react-start/server';
import { eq } from 'drizzle-orm';
import { db } from '../../../lib/db';
import { createOAuth2Client } from '../../../lib/google-photos';
import { settings } from '../../../lib/schema';

export const ServerRoute = createServerFileRoute('/api/google/callback').methods({
  GET: async ({ request }) => {
    const url = new URL(request.url);
    const code = url.searchParams.get('code');
    const returnedState = url.searchParams.get('state');

    if (!code) {
      return new Response('No code provided', { status: 400 });
    }

    // Verify the OAuth state to prevent CSRF / login injection
    const storedStateRows = await db
      .select()
      .from(settings)
      .where(eq(settings.key, 'google_oauth_state'));
    const storedState = storedStateRows[0]?.value;

    if (!storedState || storedState !== returnedState) {
      return new Response('Invalid or missing OAuth state', { status: 400 });
    }

    // Consume the state so it cannot be replayed
    await db.delete(settings).where(eq(settings.key, 'google_oauth_state'));

    try {
      const oauth2Client = createOAuth2Client();
      const { tokens } = await oauth2Client.getToken(code);

      const entries = [
        { key: 'google_access_token', value: tokens.access_token || '' },
        { key: 'google_refresh_token', value: tokens.refresh_token || '' },
        { key: 'google_token_expiry', value: String(tokens.expiry_date || '') },
      ];

      for (const entry of entries) {
        await db
          .insert(settings)
          .values(entry)
          .onConflictDoUpdate({
            target: settings.key,
            set: { value: entry.value },
          });
      }

      return Response.redirect(new URL('/admin/albums', request.url).toString());
    } catch (error) {
      console.error('OAuth callback error:', error);
      return new Response('Authentication failed', { status: 500 });
    }
  },
});
