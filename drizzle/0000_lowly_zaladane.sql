CREATE TABLE `availability_slots` (
	`id` text PRIMARY KEY NOT NULL,
	`service` text NOT NULL,
	`date` text NOT NULL,
	`time` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unique_availability_slot` ON `availability_slots` (`service`,`date`,`time`);