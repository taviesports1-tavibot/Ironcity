import assert from "node:assert/strict";
import test from "node:test";
import { classWeapons, createInitialState } from "../lib/game/data";
import { applyAction } from "../lib/game/engine";
import type { GameAction } from "../lib/game/types";

function action(type: GameAction["type"], payload: Record<string, unknown> = {}) {
  return { type, payload, actionId: crypto.randomUUID() } as const;
}

test("profession milestones are validated and affect server stats", () => {
  const initial = createInitialState("test-profession");
  initial.level = 10;
  const baseDodge = initial.derived.dodge;
  const chosen = applyAction(initial, initial.id, action("profession_select", { milestone: 10, key: "dodger" }));
  assert.equal(chosen.profession.path, "dodger");
  assert.equal(chosen.profession.tier, 1);
  assert.ok(chosen.derived.dodge >= baseDodge + 10);

  const tooEarly = applyAction(chosen, chosen.id, action("profession_select", { milestone: 25, key: "shadow-acrobat" }));
  assert.equal(tooEarly.profession.tier, 1);

  tooEarly.level = 25;
  const specialized = applyAction(tooEarly, tooEarly.id, action("profession_select", { milestone: 25, key: "shadow-acrobat" }));
  assert.equal(specialized.profession.tier, 2);
  assert.equal(specialized.profession.title, "ТІНЬОВИЙ АКРОБАТ");
});

test("attribute points and consumables are applied only by server actions", () => {
  const initial = createInitialState("test-growth");
  const damage = initial.derived.damage;
  const grown = applyAction(initial, initial.id, action("attribute_allocate", { attribute: "strength" }));
  assert.equal(grown.attributes.strength, initial.attributes.strength + 1);
  assert.equal(grown.attributePoints, initial.attributePoints - 1);
  assert.ok(grown.derived.damage > damage);

  grown.hp = grown.maxHp - 300;
  const potion = grown.inventory.find((item) => item.type === "consumable")!;
  const quantity = potion.quantity!;
  const healed = applyAction(grown, grown.id, action("use_item", { itemId: potion.id }));
  assert.equal(healed.hp, healed.maxHp - 60);
  assert.equal(healed.inventory.find((item) => item.id === potion.id)?.quantity, quantity - 1);
});

test("market listings are persisted and prices are server bounded", () => {
  const initial = createInitialState("test-market");
  const item = initial.inventory.find((entry) => entry.id === "item-6")!;
  const listed = applyAction(initial, initial.id, action("market_list", { itemId: item.id, price: 999999 }));
  assert.equal(listed.marketListings.length, 1);
  assert.equal(listed.marketListings[0].price, item.value * 5);
  assert.ok(!listed.inventory.some((entry) => entry.id === item.id));

  const restored = applyAction(listed, listed.id, action("market_cancel", { listingId: listed.marketListings[0].id }));
  assert.equal(restored.marketListings.length, 0);
  assert.ok(restored.inventory.some((entry) => entry.id === item.id));
});

test("forge repair, salvage and class crafting consume verified resources", () => {
  const initial = createInitialState("test-forge");
  const shield = initial.inventory.find((entry) => entry.id === "item-6")!;
  shield.durability = 50;
  const repaired = applyAction(initial, initial.id, action("forge_repair", { itemId: shield.id }));
  assert.equal(repaired.inventory.find((entry) => entry.id === shield.id)?.durability, 100);
  assert.ok(repaired.gold < initial.gold);

  const beforeShards = repaired.inventory.find((entry) => entry.name === "Уламок метеоритного заліза")!.quantity!;
  const salvaged = applyAction(repaired, repaired.id, action("forge_salvage", { itemId: shield.id }));
  assert.ok(!salvaged.inventory.some((entry) => entry.id === shield.id));
  assert.ok(salvaged.inventory.find((entry) => entry.name === "Уламок метеоритного заліза")!.quantity! > beforeShards);

  salvaged.level = 10;
  const classed = applyAction(salvaged, salvaged.id, action("profession_select", { milestone: 10, key: "tank" }));
  const material = classed.inventory.find((entry) => entry.name === "Уламок метеоритного заліза")!;
  material.quantity = 12;
  const crafted = applyAction(classed, classed.id, action("forge_craft"));
  assert.ok(crafted.inventory.some((entry) => entry.name.startsWith("Викуваний") && entry.classKey === "tank"));
  assert.equal(crafted.inventory.find((entry) => entry.name === "Уламок метеоритного заліза")!.quantity, 4);
});

test("class and level restrictions cannot be bypassed by equip payload", () => {
  const initial = createInitialState("test-equipment");
  initial.level = 45;
  const dodger = applyAction(initial, initial.id, action("profession_select", { milestone: 10, key: "dodger" }));
  const assassinWeapon = { ...classWeapons.find((item) => item.classKey === "assassin")!, id: "owned-assassin" };
  const dodgerWeapon = { ...classWeapons.find((item) => item.classKey === "dodger")!, id: "owned-dodger" };
  dodger.inventory.push(assassinWeapon, dodgerWeapon);

  const rejected = applyAction(dodger, dodger.id, action("equip", { itemId: assassinWeapon.id }));
  assert.notEqual(rejected.equipment.weapon, assassinWeapon.id);

  const equipped = applyAction(rejected, rejected.id, action("equip", { itemId: dodgerWeapon.id }));
  assert.equal(equipped.equipment.weapon, dodgerWeapon.id);
});
