import { createServerFileRoute } from '@tanstack/react-start/server';
import { eq } from 'drizzle-orm';
import { getAdminSession, unauthorizedResponse } from '../../lib/auth-server';
import { db } from '../../lib/db';
import { albums } from '../../lib/schema';

export const ServerRoute = createServerFileRoute('/api/albums/$id').methods({
  DELETE: async ({ params, request }) => {
    const session = await getAdminSession(request);
    if (!session) return unauthorizedResponse();

    await db.delete(albums).where(eq(albums.id, params.id));
    return Response.json({ success: true });
  },
});
