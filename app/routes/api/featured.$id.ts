import { createServerFileRoute } from '@tanstack/react-start/server';
import { eq } from 'drizzle-orm';
import { getAdminSession, unauthorizedResponse } from '../../lib/auth-server';
import { db } from '../../lib/db';
import { featuredPhotos } from '../../lib/schema';

export const ServerRoute = createServerFileRoute('/api/featured/$id').methods({
  DELETE: async ({ params, request }) => {
    const session = await getAdminSession(request);
    if (!session) return unauthorizedResponse();

    await db.delete(featuredPhotos).where(eq(featuredPhotos.id, params.id));
    return Response.json({ success: true });
  },
});
