CREATE TABLE `uploads` (
	`key` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`user_id` text,
	`guest_id` text,
	`ip_hash` text,
	`bytes` integer NOT NULL,
	`created_at` integer NOT NULL,
	`last_seen_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `uploads_created_idx` ON `uploads` (`created_at`);--> statement-breakpoint
CREATE INDEX `uploads_user_idx` ON `uploads` (`user_id`);--> statement-breakpoint
CREATE TABLE `usage_counters` (
	`key` text NOT NULL,
	`period` text NOT NULL,
	`count` integer DEFAULT 0 NOT NULL,
	`bytes` integer DEFAULT 0 NOT NULL,
	`cap_count` integer NOT NULL,
	`cap_bytes` integer NOT NULL,
	`expires_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	PRIMARY KEY(`key`, `period`),
	CONSTRAINT "usage_counters_cap" CHECK("usage_counters"."count" <= "usage_counters"."cap_count" and "usage_counters"."bytes" <= "usage_counters"."cap_bytes")
);
--> statement-breakpoint
CREATE INDEX `usage_counters_expires_idx` ON `usage_counters` (`expires_at`);