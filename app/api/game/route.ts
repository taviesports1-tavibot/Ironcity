import { applyAction, normalizePlayerState } from "@/lib/game/engine";
import { createInitialState, worldSeed } from "@/lib/game/data";
import type { GameAction, PlayerState } from "@/lib/game/types";

export const dynamic = "force-dynamic";
const allowedActions = new Set<GameAction["type"]>(["rename", "attribute_allocate", "profession_select", "equip", "unequip", "use_item", "battle_start", "battle_turn", "claim_quest", "buy", "market_list", "market_cancel", "forge", "forge_repair", "forge_salvage", "forge_craft", "notification_dismiss", "daily"]);

function identity(request: Request) {
  return request.headers.get("oai-authenticated-user-email") ?? "demo@ironcity.game";
}
function key(value: string) { return `char-${Array.from(new TextEncoder().encode(value)).reduce((hash, byte) => (hash * 31 + byte) >>> 0, 7).toString(16)}`; }
async function database() { const { env } = await import("cloudflare:workers"); return env.DB; }
async function ensureSchema(db: D1Database) {
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, created_at INTEGER NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS characters (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, nickname TEXT NOT NULL, level INTEGER NOT NULL, xp INTEGER NOT NULL, gold INTEGER NOT NULL, crystals INTEGER NOT NULL, rating INTEGER NOT NULL, state_json TEXT NOT NULL, updated_at INTEGER NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS combat_actions (id TEXT PRIMARY KEY, battle_id TEXT NOT NULL, character_id TEXT NOT NULL, action_id TEXT NOT NULL, data_json TEXT NOT NULL, created_at INTEGER NOT NULL, UNIQUE(character_id, action_id))"),
    db.prepare("CREATE TABLE IF NOT EXISTS transactions (id TEXT PRIMARY KEY, character_id TEXT NOT NULL, type TEXT NOT NULL, amount INTEGER NOT NULL, created_at INTEGER NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS item_templates (id TEXT PRIMARY KEY, name TEXT NOT NULL, type TEXT NOT NULL, rarity TEXT NOT NULL, data_json TEXT NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS npcs (id TEXT PRIMARY KEY, name TEXT NOT NULL, data_json TEXT NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS quests (id TEXT PRIMARY KEY, title TEXT NOT NULL, data_json TEXT NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS shops (id TEXT PRIMARY KEY, name TEXT NOT NULL, data_json TEXT NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS achievements (id TEXT PRIMARY KEY, title TEXT NOT NULL, data_json TEXT NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS content_meta (id TEXT PRIMARY KEY, version INTEGER NOT NULL)"),
  ]);
  const seeded = await db.prepare("SELECT version FROM content_meta WHERE id = 'world'").first<{ version: number }>();
  if (!seeded || seeded.version < 2) {
    const statements = [
      ...worldSeed.items.map((name, index) => db.prepare("INSERT OR IGNORE INTO item_templates (id,name,type,rarity,data_json) VALUES (?,?,?,?,?)").bind(`template-${index + 1}`, name, index < 10 ? "weapon" : index < 20 ? "armor" : "special", index % 6 === 5 ? "epic" : index % 4 === 3 ? "rare" : "common", JSON.stringify({ level: Math.max(1, Math.ceil((index + 1) / 3)) }))),
      ...worldSeed.npcs.map((name, index) => db.prepare("INSERT OR IGNORE INTO npcs (id,name,data_json) VALUES (?,?,?)").bind(`npc-${index + 1}`, name, JSON.stringify({ district: index % 5, dialogue: true }))),
      ...worldSeed.quests.map((title, index) => db.prepare("INSERT OR IGNORE INTO quests (id,title,data_json) VALUES (?,?,?)").bind(`quest-${index + 1}`, title, JSON.stringify({ category: index < 6 ? "story" : index < 14 ? "side" : "daily" }))),
      ...worldSeed.shops.map((name, index) => db.prepare("INSERT OR IGNORE INTO shops (id,name,data_json) VALUES (?,?,?)").bind(`shop-${index + 1}`, name, JSON.stringify({ district: index }))),
      ...worldSeed.achievements.map((title, index) => db.prepare("INSERT OR IGNORE INTO achievements (id,title,data_json) VALUES (?,?,?)").bind(`achievement-${index + 1}`, title, JSON.stringify({ reward: 100 + index * 50 }))),
      db.prepare("INSERT INTO content_meta (id,version) VALUES ('world',2) ON CONFLICT(id) DO UPDATE SET version=excluded.version"),
    ];
    await db.batch(statements);
  }
}
async function load(db: D1Database, characterId: string) {
  const row = await db.prepare("SELECT state_json FROM characters WHERE id = ?").bind(characterId).first<{ state_json: string }>();
  return row ? JSON.parse(row.state_json) as PlayerState : null;
}

export async function GET(request: Request) {
  const db = await database(); await ensureSchema(db);
  const email = identity(request), characterId = key(email); let state = await load(db, characterId);
  if (!state) {
    state = createInitialState(characterId, email === "demo@ironcity.game" ? "Akusher" : email.split("@")[0]);
    await db.batch([
      db.prepare("INSERT OR IGNORE INTO users (id,email,created_at) VALUES (?,?,?)").bind(key(`user-${email}`), email, Date.now()),
      db.prepare("INSERT INTO characters (id,user_id,nickname,level,xp,gold,crystals,rating,state_json,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)").bind(characterId, key(`user-${email}`), state.nickname, state.level, state.xp, state.gold, state.crystals, state.rating, JSON.stringify(state), Date.now()),
    ]);
  } else {
    state = normalizePlayerState(state);
    await db.prepare("UPDATE characters SET state_json = ?, updated_at = ? WHERE id = ?").bind(JSON.stringify(state), Date.now(), characterId).run();
  }
  return Response.json({ state });
}

export async function POST(request: Request) {
 try {
  const db = await database(); await ensureSchema(db);
  const email = identity(request), characterId = key(email), action = await request.json() as GameAction;
  if (!action.actionId || !action.type || !allowedActions.has(action.type)) return Response.json({ error: "Некоректна дія" }, { status: 400 });
  const existing = await db.prepare("SELECT id FROM combat_actions WHERE character_id = ? AND action_id = ?").bind(characterId, action.actionId).first();
  if (existing) { const saved = await load(db, characterId); return Response.json({ state: saved ? normalizePlayerState(saved) : createInitialState(characterId), duplicate: true }); }
  const current = await load(db, characterId), state = applyAction(current, characterId, action);
  const battleId = state.battle?.id ?? "world";
  try {
    const statements = [
      db.prepare("INSERT INTO combat_actions (id,battle_id,character_id,action_id,data_json,created_at) VALUES (?,?,?,?,?,?)").bind(crypto.randomUUID(), battleId, characterId, action.actionId, JSON.stringify(action), Date.now()),
      db.prepare("INSERT INTO characters (id,user_id,nickname,level,xp,gold,crystals,rating,state_json,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET nickname=excluded.nickname,level=excluded.level,xp=excluded.xp,gold=excluded.gold,crystals=excluded.crystals,rating=excluded.rating,state_json=excluded.state_json,updated_at=excluded.updated_at").bind(characterId, key(`user-${email}`), state.nickname, state.level, state.xp, state.gold, state.crystals, state.rating, JSON.stringify(state), Date.now()),
    ];
    const goldDelta = state.gold - (current?.gold ?? state.gold);
    if (goldDelta !== 0) statements.push(db.prepare("INSERT INTO transactions (id,character_id,type,amount,created_at) VALUES (?,?,?,?,?)").bind(crypto.randomUUID(), characterId, action.type, goldDelta, Date.now()));
    await db.batch(statements);
  } catch (error) {
    if (String(error).includes("UNIQUE")) { const saved = await load(db, characterId); return Response.json({ state: saved ? normalizePlayerState(saved) : state, duplicate: true }); }
    throw error;
  }
  return Response.json({ state });
 } catch (error) {
   console.error("IronCity action failed", error);
   return Response.json({ error: error instanceof Error ? error.message : "Server action failed" }, { status: 500 });
 }
}
