CREATE TABLE `albums` (
	`id` text PRIMARY KEY NOT NULL,
	`google_album_id` text NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`is_visible` integer DEFAULT true,
	`display_order` integer DEFAULT 0,
	`created_at` text DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `featured_photos` (
	`id` text PRIMARY KEY NOT NULL,
	`google_photo_id` text NOT NULL,
	`base_url` text NOT NULL,
	`title` text,
	`display_order` integer DEFAULT 0,
	`is_visible` integer DEFAULT true,
	`created_at` text DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
