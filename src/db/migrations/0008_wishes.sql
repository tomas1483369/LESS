CREATE TABLE `wishes` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`price_minor` integer,
	`currency_code` text DEFAULT 'COP' NOT NULL,
	`url` text,
	`image` text,
	`note` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'wanted' NOT NULL,
	`decided_at` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`deleted_at` text,
	CONSTRAINT "wishes_name_length_check" CHECK(length("wishes"."name") BETWEEN 1 AND 80),
	CONSTRAINT "wishes_price_check" CHECK("wishes"."price_minor" IS NULL OR "wishes"."price_minor" >= 0),
	CONSTRAINT "wishes_status_check" CHECK("wishes"."status" in ('wanted', 'bought', 'dropped')),
	CONSTRAINT "wishes_note_length_check" CHECK(length("wishes"."note") <= 300)
);
