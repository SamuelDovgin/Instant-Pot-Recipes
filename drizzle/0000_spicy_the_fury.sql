CREATE TABLE `recipe_versions` (
	`owner_id` text NOT NULL,
	`recipe_id` text NOT NULL,
	`version` integer NOT NULL,
	`entry` text NOT NULL,
	`saved_at` text NOT NULL,
	PRIMARY KEY(`owner_id`, `recipe_id`, `version`)
);
