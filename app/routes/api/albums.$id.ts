import { createServerFileRoute } from '@tanstack/start/server';
import { eq } from 'drizzle-orm';
import { db } from '../../lib/db';
import { albums } from '../../lib/schema';

export const ServerRoute = createServerFileRoute('/api/albums/$id').methods({
  DELETE: async ({ params }) => {
    await db.delete(albums).where(eq(albums.id, params.id));
    return Response.json({ success: true });
  },
});
