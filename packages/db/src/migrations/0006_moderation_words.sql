CREATE TABLE `moderation_words` (
	`word` text NOT NULL,
	`kind` text NOT NULL,
	`category` text DEFAULT 'custom' NOT NULL,
	`note` text,
	`created_by` text,
	`created_at` integer NOT NULL,
	PRIMARY KEY(`kind`, `word`)
);
