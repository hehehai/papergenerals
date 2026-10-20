CREATE TABLE `live_games` (
	`code` text PRIMARY KEY NOT NULL,
	`variant` text NOT NULL,
	`status` text NOT NULL,
	`red_name` text,
	`red_avatar` text,
	`black_name` text,
	`black_avatar` text,
	`board` text NOT NULL,
	`last_move` text DEFAULT '' NOT NULL,
	`ply` integer DEFAULT 0 NOT NULL,
	`turn` text DEFAULT 'r' NOT NULL,
	`time_control` text,
	`spectators` integer DEFAULT 0 NOT NULL,
	`vacant` integer DEFAULT false NOT NULL,
	`started_at` integer NOT NULL,
	`updated_at` integer DEFAULT (cast((julianday('now') - 2440587.5) * 86400000 as integer)) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `live_games_updated_idx` ON `live_games` (`updated_at`);