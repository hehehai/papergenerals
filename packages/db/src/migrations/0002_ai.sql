CREATE TABLE `ai_generations` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`kind` text DEFAULT 'polish' NOT NULL,
	`model` text NOT NULL,
	`piece_type` text,
	`style` text,
	`hint` text,
	`source_key` text,
	`result_key` text,
	`status` text NOT NULL,
	`error` text,
	`cost` integer DEFAULT 1 NOT NULL,
	`created_at` integer DEFAULT (cast((julianday('now') - 2440587.5) * 86400000 as integer)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `ai_generations_user_created_idx` ON `ai_generations` (`user_id`,`created_at`);