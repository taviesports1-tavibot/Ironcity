export type Screen = "city" | "character" | "profession" | "inventory" | "arena" | "quests" | "market" | "clan" | "rating" | "forge";
export type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary" | "mythic";
export type ItemType = "weapon" | "armor" | "jewelry" | "consumable" | "material" | "quest";
export type EquipSlot = "head" | "amulet" | "chest" | "weapon" | "offhand" | "gloves" | "belt" | "legs" | "boots" | "ring1" | "ring2";
export type BodyZone = "head" | "chest" | "stomach" | "legs";
export type AttributeKey = "strength" | "agility" | "intuition" | "endurance";
export type ProfessionPath = "none" | "dodger" | "assassin" | "tank" | "mage";
export type ProfessionMilestone = 10 | 25 | 45;

export interface ProfessionState {
  path: ProfessionPath;
  tier: 0 | 1 | 2 | 3;
  title: string;
  selections: Partial<Record<ProfessionMilestone, string>>;
}

export interface Item {
  id: string; name: string; type: ItemType; slot?: EquipSlot; rarity: Rarity; level: number; power: number; armor: number; crit: number; value: number; icon: string; description: string; durability: number; quantity?: number;
  classKey?: Exclude<ProfessionPath, "none"> | "all"; image?: string; weaponStyle?: string; penetration?: number; block?: number; dodge?: number; enhancement?: number;
}
export interface Quest { id: string; title: string; category: "story" | "side" | "daily"; description: string; progress: number; target: number; rewardXp: number; rewardGold: number; rewardItem?: string; claimed: boolean; }
export interface BattleState { id: string; enemy: { name: string; level: number; hp: number; maxHp: number; rating: number; avatar: string }; playerHp: number; playerMaxHp: number; round: number; status: "active" | "victory" | "defeat"; log: string[]; rewards?: { xp: number; gold: number; rating: number; item?: Item }; }
export interface MarketListing { id: string; item: Item; price: number; createdAt: number; status: "active" | "sold"; }
export interface PlayerState {
  id: string; nickname: string; level: number; xp: number; nextXp: number; gold: number; crystals: number; energy: number; hp: number; maxHp: number; rating: number; league: string; wins: number; losses: number; streak: number; attributePoints: number;
  attributes: { strength: number; agility: number; intuition: number; endurance: number };
  derived: { damage: number; armor: number; crit: number; dodge: number; block: number; penetration: number; gearScore: number };
  profession: ProfessionState; inventory: Item[]; equipment: Partial<Record<EquipSlot, string>>; marketListings: MarketListing[]; quests: Quest[]; battle: BattleState | null; clan: { name: string; tag: string; level: number; members: number; role: string } | null; notifications: { id: string; type: string; text: string }[];
}

export interface GameAction { type: "rename" | "attribute_allocate" | "profession_select" | "equip" | "unequip" | "use_item" | "battle_start" | "battle_turn" | "claim_quest" | "buy" | "market_list" | "market_cancel" | "forge" | "forge_repair" | "forge_salvage" | "forge_craft" | "notification_dismiss" | "daily"; actionId: string; payload?: Record<string, unknown>; }
