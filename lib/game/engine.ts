import { createInitialState, enemyPool, professionDefinitions, shopItems } from "./data";
import type { AttributeKey, BodyZone, EquipSlot, GameAction, Item, PlayerState, ProfessionMilestone } from "./types";

const equipSlots: EquipSlot[] = ["head", "amulet", "chest", "weapon", "offhand", "gloves", "belt", "legs", "boots", "ring1", "ring2"];
const zones: BodyZone[] = ["head", "chest", "stomach", "legs"];
const attributes: AttributeKey[] = ["strength", "agility", "intuition", "endurance"];
const shardName = "Уламок метеоритного заліза";

function materialCount(state: PlayerState) { return state.inventory.find((item) => item.name === shardName)?.quantity ?? 0; }
function consumeShards(state: PlayerState, amount: number) {
  const material = state.inventory.find((item) => item.name === shardName);
  if (!material || (material.quantity ?? 0) < amount) return false;
  material.quantity = (material.quantity ?? 0) - amount;
  if (material.quantity <= 0) state.inventory = state.inventory.filter((item) => item.id !== material.id);
  return true;
}
function addShards(state: PlayerState, amount: number) {
  const material = state.inventory.find((item) => item.name === shardName);
  if (material) material.quantity = (material.quantity ?? 0) + amount;
  else state.inventory.push({ id: crypto.randomUUID(), name: shardName, type: "material", rarity: "rare", level: 1, power: 0, armor: 0, crit: 0, value: 155, icon: "✧", description: "Матеріал для високорівневого кування.", durability: 1, quantity: amount });
}

function professionBonus(state: PlayerState) {
  const result = { damage: 0, armor: 0, crit: 0, dodge: 0, block: 0, penetration: 0, hp: 0 };
  if (state.profession.path === "dodger") { result.damage += 6; result.dodge += 10; result.block += 5; }
  if (state.profession.path === "assassin") { result.damage += 12; result.crit += 11; result.penetration += 9; }
  if (state.profession.path === "tank") { result.armor += 46; result.block += 13; result.hp += 320; }
  if (state.profession.path === "mage") { result.damage += 26; result.penetration += 12; result.crit += 6; }
  const keys = Object.values(state.profession.selections);
  for (const key of keys) {
    if (key === "shadow-acrobat") { result.dodge += 6; result.damage += 8; }
    if (key === "parry-master") { result.block += 8; result.crit += 5; }
    if (key === "night-blade") { result.crit += 8; result.damage += 10; }
    if (key === "executioner") { result.damage += 16; result.penetration += 6; }
    if (key === "bastion-guard") { result.armor += 38; result.block += 8; }
    if (key === "iron-colossus") { result.hp += 260; result.damage += 12; }
    if (key === "pyromancer") { result.damage += 20; result.crit += 5; }
    if (key === "runelord") { result.penetration += 14; result.armor += 16; }
    if (key === "ghost-dancer") { result.dodge += 9; result.damage += 14; }
    if (key === "perfect-duelist") { result.block += 10; result.penetration += 8; }
    if (key === "crimson-reaper") { result.crit += 12; result.damage += 18; }
    if (key === "venom-master") { result.penetration += 14; result.damage += 12; }
    if (key === "unbreakable") { result.armor += 70; result.hp += 420; }
    if (key === "royal-defender") { result.block += 14; result.damage += 18; }
    if (key === "ash-archmage") { result.damage += 34; result.crit += 9; }
    if (key === "chronomancer") { result.dodge += 12; result.damage += 22; }
  }
  return result;
}

function calculate(state: PlayerState) {
  const equipped = Object.values(state.equipment).map((id) => state.inventory.find((item) => item.id === id)).filter((item): item is Item => Boolean(item));
  const bonus = professionBonus(state);
  state.derived.damage = 34 + state.attributes.strength * 2 + equipped.reduce((sum, item) => sum + item.power, 0) + bonus.damage;
  state.derived.armor = 18 + state.attributes.endurance * 2 + equipped.reduce((sum, item) => sum + item.armor, 0) + bonus.armor;
  state.derived.crit = Math.min(65, 4 + Math.floor(state.attributes.intuition / 3) + equipped.reduce((sum, item) => sum + item.crit, 0) + bonus.crit);
  state.derived.dodge = Math.min(55, 3 + Math.floor(state.attributes.agility / 3) + equipped.reduce((sum, item) => sum + (item.dodge ?? 0), 0) + bonus.dodge);
  state.derived.block = Math.min(60, (state.equipment.offhand ? 19 : 7) + equipped.reduce((sum, item) => sum + (item.block ?? 0), 0) + bonus.block);
  state.derived.penetration = Math.min(60, 4 + Math.floor(state.attributes.strength / 5) + equipped.reduce((sum, item) => sum + (item.penetration ?? 0), 0) + bonus.penetration);
  state.derived.gearScore = Math.round(state.derived.damage * 2.3 + state.derived.armor * 1.4 + state.derived.crit * 5);
  state.maxHp = 900 + state.attributes.endurance * 38 + bonus.hp;
  state.hp = Math.min(state.hp, state.maxHp);
}

export function normalizePlayerState(source: PlayerState): PlayerState {
  const state = structuredClone(source);
  state.profession ??= { path: "none", tier: 0, title: "Без професії", selections: {} };
  state.profession.selections ??= {};
  state.profession.path ??= "none";
  state.profession.tier ??= 0;
  state.profession.title ||= "Без професії";
  state.inventory ??= [];
  state.equipment ??= {};
  state.marketListings ??= [];
  state.notifications ??= [];
  calculate(state);
  return state;
}

export function applyAction(current: PlayerState | null, identity: string, action: GameAction): PlayerState {
  const state = normalizePlayerState(current ?? createInitialState(identity));
  const payload = action.payload ?? {};

  if (action.type === "rename") {
    const nickname = String(payload.nickname ?? "").trim().replace(/[^\p{L}\p{N}_-]/gu, "").slice(0, 18);
    if (nickname.length >= 3) state.nickname = nickname;
  }
  if (action.type === "attribute_allocate") {
    const attribute = String(payload.attribute ?? "") as AttributeKey;
    if (attributes.includes(attribute) && state.attributePoints > 0) {
      state.attributes[attribute] += 1;
      state.attributePoints -= 1;
      calculate(state);
    }
  }
  if (action.type === "profession_select") {
    const milestone = Number(payload.milestone) as ProfessionMilestone;
    const key = String(payload.key ?? "");
    if (milestone === 10 && state.level >= 10 && state.profession.path === "none") {
      const path = professionDefinitions.find((entry) => entry.key === key);
      if (path) {
        state.profession = { path: path.key, tier: 1, title: path.name, selections: { 10: path.key } };
        state.notifications.unshift({ id: crypto.randomUUID(), type: "НОВА ПРОФЕСІЯ", text: `Обрано шлях «${path.name}». Відкрито класову зброю.` });
        calculate(state);
      }
    }
    if ((milestone === 25 || milestone === 45) && state.level >= milestone && state.profession.path !== "none" && !state.profession.selections[milestone]) {
      const definition = professionDefinitions.find((entry) => entry.key === state.profession.path);
      const choice = definition?.advancements[milestone].find((entry) => entry.key === key);
      const previousReady = milestone === 25 ? state.profession.tier >= 1 : state.profession.tier >= 2;
      if (choice && previousReady) {
        state.profession.selections[milestone] = choice.key;
        state.profession.tier = milestone === 25 ? 2 : 3;
        state.profession.title = choice.title;
        state.notifications.unshift({ id: crypto.randomUUID(), type: "НОВА СПЕЦІАЛІЗАЦІЯ", text: `Відкрито майстерність «${choice.title}».` });
        calculate(state);
      }
    }
  }
  if (action.type === "equip") {
    const item = state.inventory.find((entry) => entry.id === payload.itemId);
    const classAllowed = !item?.classKey || item.classKey === "all" || item.classKey === state.profession.path;
    if (item?.slot && equipSlots.includes(item.slot) && item.level <= state.level && classAllowed) {
      const slot = item.slot === "ring1" && state.equipment.ring1 ? "ring2" : item.slot;
      state.equipment[slot] = item.id;
      calculate(state);
    }
  }
  if (action.type === "unequip") {
    const slot = String(payload.slot ?? "") as EquipSlot;
    if (equipSlots.includes(slot)) { delete state.equipment[slot]; calculate(state); }
  }
  if (action.type === "use_item") {
    const item = state.inventory.find((entry) => entry.id === payload.itemId);
    if (item?.type === "consumable" && state.battle?.status !== "active") {
      state.hp = Math.min(state.maxHp, state.hp + 240);
      item.quantity = Math.max(0, (item.quantity ?? 1) - 1);
      if (item.quantity === 0) state.inventory = state.inventory.filter((entry) => entry.id !== item.id);
      state.notifications.unshift({ id: crypto.randomUUID(), type: "ВИКОРИСТАНО", text: `${item.name}: відновлено до 240 здоров’я.` });
    }
  }
  if (action.type === "battle_start" && state.energy >= 6) {
    const enemy = enemyPool[Math.floor(Math.random() * enemyPool.length)];
    state.battle = { id: crypto.randomUUID(), enemy: { ...enemy, maxHp: enemy.hp }, playerHp: state.maxHp, playerMaxHp: state.maxHp, round: 1, status: "active", log: [`Бій розпочато. ${enemy.name} виходить на арену.`] };
    state.energy = Math.max(0, state.energy - 6);
    const discipline = state.quests.find((quest) => quest.id === "iron-discipline");
    if (discipline) discipline.progress = Math.min(discipline.target, discipline.progress + 1);
  }
  if (action.type === "battle_turn" && state.battle?.status === "active") {
    const attackZone = zones.includes(payload.attack as BodyZone) ? payload.attack as BodyZone : "chest";
    const blocks = Array.isArray(payload.blocks) ? payload.blocks.filter((zone): zone is BodyZone => zones.includes(zone as BodyZone)).slice(0, 2) : [];
    const enemyBlock = zones[Math.floor(Math.random() * zones.length)];
    const crit = Math.random() * 100 < state.derived.crit;
    const blocked = attackZone === enemyBlock;
    const playerDamage = Math.max(18, Math.round(state.derived.damage * (0.82 + Math.random() * 0.35) * (crit ? 1.75 : 1) * (blocked ? 0.24 : 1)));
    state.battle.enemy.hp = Math.max(0, state.battle.enemy.hp - playerDamage);
    const enemyZone = zones[Math.floor(Math.random() * zones.length)];
    const playerBlocked = blocks.includes(enemyZone);
    const dodged = Math.random() * 100 < state.derived.dodge;
    const enemyDamage = dodged ? 0 : Math.max(14, Math.round((82 + state.battle.enemy.level * 7 - state.derived.armor * 0.14) * (0.82 + Math.random() * 0.3) * (playerBlocked ? 0.28 : 1)));
    state.battle.playerHp = Math.max(0, state.battle.playerHp - enemyDamage);
    state.battle.log.unshift(`${state.nickname}: ${crit ? "КРИТИЧНИЙ УДАР" : blocked ? "удар заблоковано частково" : `удар у ${zoneName(attackZone)}`} — ${playerDamage}.`);
    state.battle.log.unshift(`${state.battle.enemy.name}: ${dodged ? "ти ухиляєшся" : playerBlocked ? "блок" : `удар у ${zoneName(enemyZone)}`} — ${enemyDamage}.`);
    state.battle.log = state.battle.log.slice(0, 8); state.battle.round += 1;
    if (state.battle.enemy.hp <= 0) {
      const xp = 380 + state.battle.enemy.level * 12, gold = 74 + Math.floor(Math.random() * 26), rating = 12 + Math.floor(Math.random() * 5);
      state.battle.status = "victory"; state.battle.rewards = { xp, gold, rating }; state.xp += xp; state.gold += gold; state.rating += rating; state.wins += 1; state.streak += 1;
      const quest = state.quests.find((q) => q.id === "first-blood"); if (quest) quest.progress = Math.min(quest.target, quest.progress + 1);
    } else if (state.battle.playerHp <= 0) {
      const xp = 90; state.battle.status = "defeat"; state.battle.rewards = { xp, gold: 0, rating: -8 }; state.xp += xp; state.rating = Math.max(0, state.rating - 8); state.losses += 1; state.streak = 0;
    }
  }
  if (action.type === "claim_quest") {
    const quest = state.quests.find((entry) => entry.id === payload.questId);
    if (quest && quest.progress >= quest.target && !quest.claimed) { quest.claimed = true; state.xp += quest.rewardXp; state.gold += quest.rewardGold; }
  }
  if (action.type === "buy") {
    const source = shopItems.find((item) => item.id === payload.itemId);
    if (source && state.gold >= source.value) { state.gold -= source.value; state.inventory.push({ ...source, id: crypto.randomUUID() }); const quest = state.quests.find((q) => q.id === "market-eye"); if (quest) quest.progress = 1; }
  }
  if (action.type === "market_list") {
    const item = state.inventory.find((entry) => entry.id === payload.itemId);
    const requested = Number(payload.price);
    const equipped = item ? Object.values(state.equipment).includes(item.id) : false;
    const price = item && Number.isFinite(requested) ? Math.round(Math.min(item.value * 5, Math.max(Math.ceil(item.value * 0.35), requested))) : 0;
    if (item && item.type !== "quest" && !equipped && price > 0 && state.gold >= 20) {
      state.gold -= 20;
      state.inventory = state.inventory.filter((entry) => entry.id !== item.id);
      state.marketListings.unshift({ id: crypto.randomUUID(), item, price, createdAt: Date.now(), status: "active" });
      state.notifications.unshift({ id: crypto.randomUUID(), type: "РИНОК", text: `Лот «${item.name}» виставлено за ${price.toLocaleString("uk-UA")} золота.` });
    }
  }
  if (action.type === "market_cancel") {
    const listing = state.marketListings.find((entry) => entry.id === payload.listingId && entry.status === "active");
    if (listing) {
      state.inventory.push(listing.item);
      state.marketListings = state.marketListings.filter((entry) => entry.id !== listing.id);
      state.notifications.unshift({ id: crypto.randomUUID(), type: "РИНОК", text: `Лот «${listing.item.name}» знято з продажу.` });
    }
  }
  if (action.type === "forge") {
    const item = state.inventory.find((entry) => entry.id === payload.itemId);
    if (item && item.type !== "material" && item.type !== "quest" && state.gold >= 340 && materialCount(state) >= 4) {
      state.gold -= 340;
      consumeShards(state, 4);
      if (Math.random() < 0.72) {
        item.power += item.power ? 6 : 0; item.armor += item.armor ? 7 : 0; item.enhancement = (item.enhancement ?? 0) + 1; item.name = `${item.name.replace(/\s\+\d+$/, "")} +${item.enhancement}`; calculate(state);
        state.notifications.unshift({ id: crypto.randomUUID(), type: "КУЗНЯ", text: `Покращення успішне: ${item.name}.` });
      } else state.notifications.unshift({ id: crypto.randomUUID(), type: "КУЗНЯ", text: "Покращення не вдалося. Предмет не пошкоджено." });
    }
  }
  if (action.type === "forge_repair") {
    const item = state.inventory.find((entry) => entry.id === payload.itemId);
    const cost = item ? Math.max(25, (100 - item.durability) * 4) : 0;
    if (item && item.type !== "material" && item.durability < 100 && state.gold >= cost) {
      state.gold -= cost; item.durability = 100;
      state.notifications.unshift({ id: crypto.randomUUID(), type: "КУЗНЯ", text: `${item.name} повністю відремонтовано.` });
    }
  }
  if (action.type === "forge_salvage") {
    const item = state.inventory.find((entry) => entry.id === payload.itemId);
    const equipped = item ? Object.values(state.equipment).includes(item.id) : false;
    if (item && item.type !== "material" && item.type !== "quest" && !equipped) {
      const shards = Math.max(1, Math.min(12, Math.ceil(item.value / 900)));
      state.inventory = state.inventory.filter((entry) => entry.id !== item.id);
      addShards(state, shards);
      state.gold += Math.max(10, Math.floor(item.value * 0.08));
      state.notifications.unshift({ id: crypto.randomUUID(), type: "КУЗНЯ", text: `${item.name} розібрано: отримано ${shards} уламків.` });
    }
  }
  if (action.type === "forge_craft" && state.profession.path !== "none" && state.level >= 10 && state.gold >= 680 && materialCount(state) >= 8) {
    const template = shopItems.filter((item) => item.type === "weapon" && item.classKey === state.profession.path && item.level <= state.level).sort((a, b) => b.level - a.level)[0];
    if (template) {
      state.gold -= 680; consumeShards(state, 8);
      state.inventory.push({ ...template, id: crypto.randomUUID(), name: `Викуваний ${template.name}`, power: template.power + 4, value: Math.round(template.value * 1.15), durability: 100 });
      state.notifications.unshift({ id: crypto.randomUUID(), type: "НОВИЙ ПРЕДМЕТ", text: `Гаррік викував: Викуваний ${template.name}.` });
    }
  }
  if (action.type === "notification_dismiss") {
    state.notifications = state.notifications.filter((notification) => notification.id !== payload.notificationId);
  }
  if (action.type === "daily" && !state.notifications.some((n) => n.id === `daily-${new Date().toISOString().slice(0, 10)}`)) {
    state.gold += 180; state.energy = Math.min(100, state.energy + 15); state.notifications.unshift({ id: `daily-${new Date().toISOString().slice(0, 10)}`, type: "НАГОРОДА", text: "Щоденну нагороду отримано: 180 золота та 15 енергії" });
  }
  while (state.xp >= state.nextXp) { state.level += 1; state.xp -= state.nextXp; state.nextXp = Math.round(state.nextXp * 1.3); state.attributePoints += 5; state.notifications.unshift({ id: crypto.randomUUID(), type: "НОВИЙ РІВЕНЬ", text: `Досягнуто ${state.level} рівня. +5 очок характеристик.${[10, 25, 45].includes(state.level) ? " Відкрито новий етап професії." : ""}` }); }
  return state;
}

function zoneName(zone: BodyZone) { return ({ head: "голову", chest: "груди", stomach: "живіт", legs: "ноги" })[zone]; }
