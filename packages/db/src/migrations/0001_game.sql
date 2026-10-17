CREATE TABLE `games` (
	`id` text PRIMARY KEY NOT NULL,
	`room_code` text NOT NULL,
	`round` integer DEFAULT 1 NOT NULL,
	`mode` text NOT NULL,
	`red_user_id` text,
	`black_user_id` text,
	`red_name` text NOT NULL,
	`black_name` text NOT NULL,
	`result` text NOT NULL,
	`reason` text NOT NULL,
	`moves` text DEFAULT '[]' NOT NULL,
	`ply_count` integer DEFAULT 0 NOT NULL,
	`red_rating_before` real,
	`red_rating_after` real,
	`black_rating_before` real,
	`black_rating_after` real,
	`started_at` integer NOT NULL,
	`ended_at` integer DEFAULT (cast((julianday('now') - 2440587.5) * 86400000 as integer)) NOT NULL,
	FOREIGN KEY (`red_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`black_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `games_red_user_idx` ON `games` (`red_user_id`);--> statement-breakpoint
CREATE INDEX `games_black_user_idx` ON `games` (`black_user_id`);--> statement-breakpoint
CREATE INDEX `games_ended_at_idx` ON `games` (`ended_at`);--> statement-breakpoint
CREATE TABLE `piece_sets` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`name` text(40) NOT NULL,
	`designs` text DEFAULT '{}' NOT NULL,
	`is_active` integer DEFAULT false NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`created_at` integer DEFAULT (cast((julianday('now') - 2440587.5) * 86400000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast((julianday('now') - 2440587.5) * 86400000 as integer)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `piece_sets_user_idx` ON `piece_sets` (`user_id`);--> statement-breakpoint
CREATE TABLE `user_ratings` (
	`user_id` text PRIMARY KEY NOT NULL,
	`rating` real DEFAULT 1500 NOT NULL,
	`rd` real DEFAULT 350 NOT NULL,
	`volatility` real DEFAULT 0.06 NOT NULL,
	`games` integer DEFAULT 0 NOT NULL,
	`wins` integer DEFAULT 0 NOT NULL,
	`losses` integer DEFAULT 0 NOT NULL,
	`draws` integer DEFAULT 0 NOT NULL,
	`updated_at` integer DEFAULT (cast((julianday('now') - 2440587.5) * 86400000 as integer)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `user_ratings_rating_idx` ON `user_ratings` (`rating`);