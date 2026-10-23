CREATE TABLE IF NOT EXISTS `article_authors` (
	`post_id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `article_author_user` ON `article_authors` (`user_id`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `author_profiles` (
	`user_id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`bio` text NOT NULL,
	`experience` text NOT NULL,
	`expertise` text NOT NULL,
	`photo` text NOT NULL,
	`links_json` text NOT NULL,
	`published` integer DEFAULT false NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `author_profiles_slug_unique` ON `author_profiles` (`slug`);