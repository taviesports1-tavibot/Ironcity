import { integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(), email: text("email").notNull(), createdAt: integer("created_at").notNull(),
}, (table) => [uniqueIndex("users_email_idx").on(table.email)]);
export const characters = sqliteTable("characters", {
  id: text("id").primaryKey(), userId: text("user_id").notNull(), nickname: text("nickname").notNull(), level: integer("level").notNull(), xp: integer("xp").notNull(), gold: integer("gold").notNull(), crystals: integer("crystals").notNull(), rating: integer("rating").notNull(), stateJson: text("state_json").notNull(), updatedAt: integer("updated_at").notNull(),
});
export const characterStats = sqliteTable("character_stats", { characterId: text("character_id").primaryKey(), strength: integer("strength").notNull(), agility: integer("agility").notNull(), intuition: integer("intuition").notNull(), endurance: integer("endurance").notNull() });
export const itemTemplates = sqliteTable("item_templates", { id: text("id").primaryKey(), name: text("name").notNull(), type: text("type").notNull(), rarity: text("rarity").notNull(), dataJson: text("data_json").notNull() });
export const items = sqliteTable("items", { id: text("id").primaryKey(), templateId: text("template_id").notNull(), ownerId: text("owner_id"), durability: integer("durability").notNull() });
export const inventory = sqliteTable("inventory", { id: text("id").primaryKey(), characterId: text("character_id").notNull(), itemId: text("item_id").notNull(), position: integer("position").notNull() });
export const equipment = sqliteTable("equipment", { id: text("id").primaryKey(), characterId: text("character_id").notNull(), slot: text("slot").notNull(), itemId: text("item_id").notNull() });
export const battles = sqliteTable("battles", { id: text("id").primaryKey(), mode: text("mode").notNull(), status: text("status").notNull(), createdAt: integer("created_at").notNull() });
export const battleParticipants = sqliteTable("battle_participants", { id: text("id").primaryKey(), battleId: text("battle_id").notNull(), characterId: text("character_id").notNull(), hp: integer("hp").notNull() });
export const battleRounds = sqliteTable("battle_rounds", { id: text("id").primaryKey(), battleId: text("battle_id").notNull(), round: integer("round").notNull(), dataJson: text("data_json").notNull() });
export const combatActions = sqliteTable("combat_actions", { id: text("id").primaryKey(), battleId: text("battle_id").notNull(), characterId: text("character_id").notNull(), actionId: text("action_id").notNull(), dataJson: text("data_json").notNull(), createdAt: integer("created_at").notNull() }, (table) => [uniqueIndex("combat_action_once_idx").on(table.characterId, table.actionId)]);
export const quests = sqliteTable("quests", { id: text("id").primaryKey(), title: text("title").notNull(), dataJson: text("data_json").notNull() });
export const questProgress = sqliteTable("quest_progress", { id: text("id").primaryKey(), characterId: text("character_id").notNull(), questId: text("quest_id").notNull(), progress: integer("progress").notNull(), completed: integer("completed", { mode: "boolean" }).notNull() });
export const npcs = sqliteTable("npcs", { id: text("id").primaryKey(), name: text("name").notNull(), dataJson: text("data_json").notNull() });
export const shops = sqliteTable("shops", { id: text("id").primaryKey(), name: text("name").notNull(), dataJson: text("data_json").notNull() });
export const marketListings = sqliteTable("market_listings", { id: text("id").primaryKey(), sellerId: text("seller_id").notNull(), itemId: text("item_id").notNull(), price: integer("price").notNull(), status: text("status").notNull() });
export const transactions = sqliteTable("transactions", { id: text("id").primaryKey(), characterId: text("character_id").notNull(), type: text("type").notNull(), amount: integer("amount").notNull(), createdAt: integer("created_at").notNull() });
export const clans = sqliteTable("clans", { id: text("id").primaryKey(), name: text("name").notNull(), tag: text("tag").notNull(), level: integer("level").notNull() });
export const clanMembers = sqliteTable("clan_members", { id: text("id").primaryKey(), clanId: text("clan_id").notNull(), characterId: text("character_id").notNull(), role: text("role").notNull() });
export const friendships = sqliteTable("friendships", { id: text("id").primaryKey(), requesterId: text("requester_id").notNull(), addresseeId: text("addressee_id").notNull(), status: text("status").notNull() });
export const messages = sqliteTable("messages", { id: text("id").primaryKey(), channel: text("channel").notNull(), senderId: text("sender_id").notNull(), body: text("body").notNull(), createdAt: integer("created_at").notNull() });
export const achievements = sqliteTable("achievements", { id: text("id").primaryKey(), title: text("title").notNull(), dataJson: text("data_json").notNull() });
export const playerAchievements = sqliteTable("player_achievements", { id: text("id").primaryKey(), characterId: text("character_id").notNull(), achievementId: text("achievement_id").notNull(), earnedAt: integer("earned_at").notNull() });
export const notifications = sqliteTable("notifications", { id: text("id").primaryKey(), characterId: text("character_id").notNull(), type: text("type").notNull(), body: text("body").notNull(), read: integer("read", { mode: "boolean" }).notNull() });
export const dailyRewards = sqliteTable("daily_rewards", { id: text("id").primaryKey(), characterId: text("character_id").notNull(), day: text("day").notNull(), claimedAt: integer("claimed_at").notNull() }, (table) => [uniqueIndex("daily_reward_once_idx").on(table.characterId, table.day)]);
