import { createServerFileRoute } from '@tanstack/start/server';
import { db } from '../../../lib/db';
import { createOAuth2Client } from '../../../lib/google-photos';
import { settings } from '../../../lib/schema';

export const ServerRoute = createServerFileRoute('/api/google/callback').methods({
  GET: async ({ request }) => {
    const url = new URL(request.url);
    const code = url.searchParams.get('code');

    if (!code) {
      return new Response('No code provided', { status: 400 });
    }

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
