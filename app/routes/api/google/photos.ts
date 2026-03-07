import { createServerFileRoute } from '@tanstack/react-start/server';
import { eq } from 'drizzle-orm';
import { db } from '../../../lib/db';
import {
  createOAuth2Client,
  listAlbums,
  listAllPhotos,
  listPhotosInAlbum,
} from '../../../lib/google-photos';
import { settings } from '../../../lib/schema';

const TOKEN_REFRESH_THRESHOLD_MS = 60_000;

async function getAccessToken(): Promise<string | null> {
  const tokenRows = await db.select().from(settings).where(eq(settings.key, 'google_access_token'));
  if (!tokenRows.length || !tokenRows[0].value) return null;

  const accessToken = tokenRows[0].value;
  const refreshRows = await db
    .select()
    .from(settings)
    .where(eq(settings.key, 'google_refresh_token'));
  const refreshToken = refreshRows[0]?.value;

  const expiryRows = await db
    .select()
    .from(settings)
    .where(eq(settings.key, 'google_token_expiry'));
  const expiry = expiryRows[0]?.value;

  if (expiry && Date.now() >= parseInt(expiry, 10) - TOKEN_REFRESH_THRESHOLD_MS && refreshToken) {
    try {
      const oauth2Client = createOAuth2Client();
      oauth2Client.setCredentials({ refresh_token: refreshToken });
      const { credentials } = await oauth2Client.refreshAccessToken();

      await db
        .insert(settings)
        .values({ key: 'google_access_token', value: credentials.access_token || '' })
        .onConflictDoUpdate({
          target: settings.key,
          set: { value: credentials.access_token || '' },
        });
      await db
        .insert(settings)
        .values({ key: 'google_token_expiry', value: String(credentials.expiry_date || '') })
        .onConflictDoUpdate({
          target: settings.key,
          set: { value: String(credentials.expiry_date || '') },
        });

      return credentials.access_token || null;
    } catch (err) {
      console.warn(
        '[google-photos] Token refresh failed, using existing token:',
        err instanceof Error ? err.message : err,
      );
      return accessToken;
    }
  }

  return accessToken;
}

export const ServerRoute = createServerFileRoute('/api/google/photos').methods({
  GET: async ({ request }) => {
    const url = new URL(request.url);
    const action = url.searchParams.get('action');

    const accessToken = await getAccessToken();
    if (!accessToken) {
      return Response.json({ error: 'Not authenticated with Google' }, { status: 401 });
    }

    try {
      if (action === 'albums') {
        const googleAlbums = await listAlbums(accessToken);
        return Response.json({ albums: googleAlbums });
      }

      if (action === 'albumPhotos') {
        const albumId = url.searchParams.get('albumId');
        if (!albumId) return Response.json({ error: 'albumId required' }, { status: 400 });
        const pageToken = url.searchParams.get('pageToken') || undefined;
        const result = await listPhotosInAlbum(accessToken, albumId, pageToken);
        return Response.json(result);
      }

      if (action === 'allPhotos') {
        const pageToken = url.searchParams.get('pageToken') || undefined;
        const result = await listAllPhotos(accessToken, pageToken);
        return Response.json(result);
      }

      return Response.json({ error: 'Unknown action' }, { status: 400 });
    } catch (error) {
      console.error('Photos API error:', error);
      return Response.json({ error: 'Failed to fetch photos' }, { status: 500 });
    }
  },
});
