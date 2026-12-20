CREATE TABLE `spike_movements` (
	`id` text PRIMARY KEY NOT NULL,
	`amount_minor` integer NOT NULL,
	`currency_code` text NOT NULL,
	`note` text NOT NULL,
	`transaction_date` text NOT NULL,
	`created_at` text NOT NULL
);
