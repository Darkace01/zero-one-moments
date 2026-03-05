import { createServerFileRoute } from '@tanstack/start/server';
import { createOAuth2Client, getAuthUrl } from '../../../lib/google-photos';

export const ServerRoute = createServerFileRoute('/api/google/auth').methods({
  GET: async () => {
    const oauth2Client = createOAuth2Client();
    const url = getAuthUrl(oauth2Client);
    return Response.redirect(url);
  },
});
