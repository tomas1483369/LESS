CREATE TABLE `goal_contributions` (
	`id` text PRIMARY KEY NOT NULL,
	`goal_id` text NOT NULL,
	`amount_minor` integer NOT NULL,
	`currency_code` text DEFAULT 'COP' NOT NULL,
	`contribution_date` text NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`deleted_at` text,
	FOREIGN KEY (`goal_id`) REFERENCES `goals`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "goal_contributions_amount_check" CHECK("goal_contributions"."amount_minor" <> 0),
	CONSTRAINT "goal_contributions_note_length_check" CHECK(length("goal_contributions"."note") <= 300)
);
--> statement-breakpoint
CREATE INDEX `goal_contributions_goal_idx` ON `goal_contributions` (`goal_id`,`contribution_date`);--> statement-breakpoint
CREATE TABLE `goals` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`icon` text NOT NULL,
	`tone` text NOT NULL,
	`target_minor` integer NOT NULL,
	`currency_code` text DEFAULT 'COP' NOT NULL,
	`deadline` text,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`deleted_at` text,
	CONSTRAINT "goals_target_check" CHECK("goals"."target_minor" > 0),
	CONSTRAINT "goals_name_length_check" CHECK(length("goals"."name") BETWEEN 1 AND 60)
);
