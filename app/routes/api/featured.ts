import { createServerFileRoute } from '@tanstack/react-start/server';
import { eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import { getAdminSession, unauthorizedResponse } from '../../lib/auth-server';
import { db } from '../../lib/db';
import { featuredPhotos, settings } from '../../lib/schema';

export const ServerRoute = createServerFileRoute('/api/featured').methods({
  GET: async () => {
    const photos = await db
      .select()
      .from(featuredPhotos)
      .where(eq(featuredPhotos.isVisible, true))
      .orderBy(featuredPhotos.displayOrder);
    const settingsRows = await db.select().from(settings);
    const settingsMap = Object.fromEntries(settingsRows.map((r) => [r.key, r.value]));
    return Response.json({
      photos,
      settings: {
        carouselTransition: settingsMap.carouselTransition || 'slide',
        autoplayInterval: parseInt(settingsMap.autoplayInterval || '5000', 10),
      },
    });
  },
  POST: async ({ request }) => {
    const session = await getAdminSession(request);
    if (!session) return unauthorizedResponse();

    const body = (await request.json()) as {
      googlePhotoId: string;
      baseUrl: string;
      title?: string;
    };
    const id = nanoid();
    await db.insert(featuredPhotos).values({
      id,
      googlePhotoId: body.googlePhotoId,
      baseUrl: body.baseUrl,
      title: body.title || null,
      displayOrder: 0,
      isVisible: true,
    });
    return Response.json({ success: true, id });
  },
});
