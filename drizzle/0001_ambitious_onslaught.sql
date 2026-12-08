CREATE TABLE `studio_submissions` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`status` text NOT NULL,
	`name` text NOT NULL,
	`contact` text NOT NULL,
	`message` text NOT NULL,
	`details` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `studio_submissions_kind_date` ON `studio_submissions` (`kind`,`created_at`);--> statement-breakpoint
CREATE INDEX `studio_submissions_published` ON `studio_submissions` (`kind`,`status`,`created_at`);