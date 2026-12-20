CREATE TABLE `accounts` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`kind` text NOT NULL,
	`ink` text NOT NULL,
	`opening_balance_minor` integer DEFAULT 0 NOT NULL,
	`currency_code` text DEFAULT 'COP' NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`deleted_at` text
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`icon` text NOT NULL,
	`tone` text NOT NULL,
	`type` text NOT NULL,
	`is_favorite` integer DEFAULT false NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`deleted_at` text,
	CONSTRAINT "categories_type_check" CHECK("categories"."type" in ('expense', 'income'))
);
--> statement-breakpoint
CREATE TABLE `movements` (
	`id` text PRIMARY KEY NOT NULL,
	`type` text NOT NULL,
	`amount_minor` integer NOT NULL,
	`currency_code` text DEFAULT 'COP' NOT NULL,
	`account_id` text NOT NULL,
	`category_id` text NOT NULL,
	`name` text DEFAULT '' NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`is_paid` integer DEFAULT true NOT NULL,
	`transaction_date` text NOT NULL,
	`transaction_time` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`deleted_at` text,
	FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "movements_type_check" CHECK("movements"."type" in ('expense', 'income')),
	CONSTRAINT "movements_amount_check" CHECK("movements"."amount_minor" > 0),
	CONSTRAINT "movements_note_length_check" CHECK(length("movements"."note") <= 300)
);
--> statement-breakpoint
CREATE INDEX `movements_date_idx` ON `movements` (`transaction_date`,`transaction_time`);--> statement-breakpoint
CREATE INDEX `movements_account_idx` ON `movements` (`account_id`);--> statement-breakpoint
CREATE INDEX `movements_category_date_idx` ON `movements` (`category_id`,`transaction_date`,`transaction_time`);