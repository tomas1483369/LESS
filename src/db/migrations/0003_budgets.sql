CREATE TABLE `budgets` (
	`id` text PRIMARY KEY NOT NULL,
	`category_id` text NOT NULL,
	`from_month` text NOT NULL,
	`amount_minor` integer,
	`currency_code` text DEFAULT 'COP' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`deleted_at` text,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "budgets_amount_check" CHECK("budgets"."amount_minor" IS NULL OR "budgets"."amount_minor" >= 0),
	CONSTRAINT "budgets_month_check" CHECK(length("budgets"."from_month") = 7)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `budgets_category_month_idx` ON `budgets` (`category_id`,`from_month`);