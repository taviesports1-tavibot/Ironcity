CREATE TABLE `achievements` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`data_json` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `battle_participants` (
	`id` text PRIMARY KEY NOT NULL,
	`battle_id` text NOT NULL,
	`character_id` text NOT NULL,
	`hp` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `battle_rounds` (
	`id` text PRIMARY KEY NOT NULL,
	`battle_id` text NOT NULL,
	`round` integer NOT NULL,
	`data_json` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `battles` (
	`id` text PRIMARY KEY NOT NULL,
	`mode` text NOT NULL,
	`status` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `character_stats` (
	`character_id` text PRIMARY KEY NOT NULL,
	`strength` integer NOT NULL,
	`agility` integer NOT NULL,
	`intuition` integer NOT NULL,
	`endurance` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `characters` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`nickname` text NOT NULL,
	`level` integer NOT NULL,
	`xp` integer NOT NULL,
	`gold` integer NOT NULL,
	`crystals` integer NOT NULL,
	`rating` integer NOT NULL,
	`state_json` text NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `clan_members` (
	`id` text PRIMARY KEY NOT NULL,
	`clan_id` text NOT NULL,
	`character_id` text NOT NULL,
	`role` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `clans` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`tag` text NOT NULL,
	`level` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `combat_actions` (
	`id` text PRIMARY KEY NOT NULL,
	`battle_id` text NOT NULL,
	`character_id` text NOT NULL,
	`action_id` text NOT NULL,
	`data_json` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `combat_action_once_idx` ON `combat_actions` (`character_id`,`action_id`);--> statement-breakpoint
CREATE TABLE `daily_rewards` (
	`id` text PRIMARY KEY NOT NULL,
	`character_id` text NOT NULL,
	`day` text NOT NULL,
	`claimed_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `daily_reward_once_idx` ON `daily_rewards` (`character_id`,`day`);--> statement-breakpoint
CREATE TABLE `equipment` (
	`id` text PRIMARY KEY NOT NULL,
	`character_id` text NOT NULL,
	`slot` text NOT NULL,
	`item_id` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `friendships` (
	`id` text PRIMARY KEY NOT NULL,
	`requester_id` text NOT NULL,
	`addressee_id` text NOT NULL,
	`status` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `inventory` (
	`id` text PRIMARY KEY NOT NULL,
	`character_id` text NOT NULL,
	`item_id` text NOT NULL,
	`position` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `item_templates` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`type` text NOT NULL,
	`rarity` text NOT NULL,
	`data_json` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `items` (
	`id` text PRIMARY KEY NOT NULL,
	`template_id` text NOT NULL,
	`owner_id` text,
	`durability` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `market_listings` (
	`id` text PRIMARY KEY NOT NULL,
	`seller_id` text NOT NULL,
	`item_id` text NOT NULL,
	`price` integer NOT NULL,
	`status` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` text PRIMARY KEY NOT NULL,
	`channel` text NOT NULL,
	`sender_id` text NOT NULL,
	`body` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` text PRIMARY KEY NOT NULL,
	`character_id` text NOT NULL,
	`type` text NOT NULL,
	`body` text NOT NULL,
	`read` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `npcs` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`data_json` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `player_achievements` (
	`id` text PRIMARY KEY NOT NULL,
	`character_id` text NOT NULL,
	`achievement_id` text NOT NULL,
	`earned_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `quest_progress` (
	`id` text PRIMARY KEY NOT NULL,
	`character_id` text NOT NULL,
	`quest_id` text NOT NULL,
	`progress` integer NOT NULL,
	`completed` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `quests` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`data_json` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `shops` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`data_json` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` text PRIMARY KEY NOT NULL,
	`character_id` text NOT NULL,
	`type` text NOT NULL,
	`amount` integer NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_idx` ON `users` (`email`);