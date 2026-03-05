import { createServerFileRoute } from '@tanstack/start/server';
import { nanoid } from 'nanoid';
import { db } from '../../lib/db';
import { albums } from '../../lib/schema';

export const ServerRoute = createServerFileRoute('/api/albums').methods({
  GET: async () => {
    const rows = await db.select().from(albums).orderBy(albums.displayOrder);
    return Response.json({ albums: rows });
  },
  POST: async ({ request }) => {
    const body = (await request.json()) as {
      googleAlbumId: string;
      title: string;
      description?: string;
    };
    const id = nanoid();
    await db.insert(albums).values({
      id,
      googleAlbumId: body.googleAlbumId,
      title: body.title,
      description: body.description || null,
      isVisible: true,
      displayOrder: 0,
    });
    return Response.json({ success: true, id });
  },
});
