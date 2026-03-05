import { createServerFileRoute } from '@tanstack/start/server';
import { db } from '../../lib/db';
import { featuredPhotos } from '../../lib/schema';
import { eq } from 'drizzle-orm';

export const ServerRoute = createServerFileRoute('/api/featured/$id').methods({
  DELETE: async ({ params }) => {
    await db.delete(featuredPhotos).where(eq(featuredPhotos.id, params.id));
    return Response.json({ success: true });
  },
});
