CREATE TABLE `open_rooms` (
	`code` text PRIMARY KEY NOT NULL,
	`host_name` text NOT NULL,
	`host_image` text,
	`open_side` text NOT NULL,
	`time_control` text,
	`allow_custom_pieces` integer DEFAULT true NOT NULL,
	`created_at` integer DEFAULT (cast((julianday('now') - 2440587.5) * 86400000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast((julianday('now') - 2440587.5) * 86400000 as integer)) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `open_rooms_updated_idx` ON `open_rooms` (`updated_at`);