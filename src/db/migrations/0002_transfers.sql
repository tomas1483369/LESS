CREATE TABLE `transfers` (
	`id` text PRIMARY KEY NOT NULL,
	`from_account_id` text NOT NULL,
	`to_account_id` text NOT NULL,
	`amount_minor` integer NOT NULL,
	`currency_code` text DEFAULT 'COP' NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`transaction_date` text NOT NULL,
	`transaction_time` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`deleted_at` text,
	FOREIGN KEY (`from_account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`to_account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "transfers_amount_check" CHECK("transfers"."amount_minor" > 0),
	CONSTRAINT "transfers_accounts_check" CHECK("transfers"."from_account_id" <> "transfers"."to_account_id"),
	CONSTRAINT "transfers_note_length_check" CHECK(length("transfers"."note") <= 300)
);
--> statement-breakpoint
CREATE INDEX `transfers_date_idx` ON `transfers` (`transaction_date`,`transaction_time`);