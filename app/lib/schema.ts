import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const albums = sqliteTable('albums', {
  id: text('id').primaryKey(),
  googleAlbumId: text('google_album_id').notNull(),
  title: text('title').notNull(),
  description: text('description'),
  isVisible: integer('is_visible', { mode: 'boolean' }).default(true),
  displayOrder: integer('display_order').default(0),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

export const featuredPhotos = sqliteTable('featured_photos', {
  id: text('id').primaryKey(),
  googlePhotoId: text('google_photo_id').notNull(),
  baseUrl: text('base_url').notNull(),
  title: text('title'),
  displayOrder: integer('display_order').default(0),
  isVisible: integer('is_visible', { mode: 'boolean' }).default(true),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});
