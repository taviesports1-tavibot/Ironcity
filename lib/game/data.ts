import type { Item, PlayerState, ProfessionMilestone, ProfessionPath, Quest, Rarity } from "./types";

export const rarityLabel: Record<Rarity, string> = { common: "Звичайний", uncommon: "Незвичайний", rare: "Рідкісний", epic: "Епічний", legendary: "Легендарний", mythic: "Міфічний" };

type CombatPath = Exclude<ProfessionPath, "none">;
export interface ProfessionChoice { key: string; title: string; description: string; bonus: string; }
export interface ProfessionDefinition {
  key: CombatPath; name: string; role: string; symbol: string; accent: string; image: string; description: string; weapons: string[];
  baseBonus: string; advancements: Record<25 | 45, ProfessionChoice[]>;
}

export const professionDefinitions: ProfessionDefinition[] = [
  { key: "dodger", name: "ЛОВКАЧ", role: "Контроль · ухилення", symbol: "◌", accent: "#54c3c0", image: "/assets/ironcity-weapons-dodger.png", description: "Читає рух супротивника, розриває дистанцію та відповідає точним випадом.", weapons: ["Рапіри", "парні шаблі", "легкі списи"], baseBonus: "+10% ухилення · +5% блок · +6 урону", advancements: { 25: [{ key: "shadow-acrobat", title: "ТІНЬОВИЙ АКРОБАТ", description: "Безперервний рух і кара за промах.", bonus: "+6% ухилення · +8 урону" }, { key: "parry-master", title: "МАЙСТЕР ПАРИРУВАННЯ", description: "Перетворює захист на контратаку.", bonus: "+8% блок · +5% крит" }], 45: [{ key: "ghost-dancer", title: "ПРИМАРНИЙ ТАНЦІВНИК", description: "Майже невловимий майстер серії ударів.", bonus: "+9% ухилення · +14 урону" }, { key: "perfect-duelist", title: "БЕЗДОГАННИЙ ДУЕЛЯНТ", description: "Панування в довгому поєдинку.", bonus: "+10% блок · +8% пробиття" }] } },
  { key: "assassin", name: "УБИВЦЯ", role: "Вибуховий урон · крит", symbol: "✦", accent: "#c25a86", image: "/assets/ironcity-weapons-assassin.png", description: "Завершує бій раніше, ніж ворог зрозуміє, звідки прийшла атака.", weapons: ["Парні кинджали", "стилети", "отруєні клинки"], baseBonus: "+11% крит · +9% пробиття · +12 урону", advancements: { 25: [{ key: "night-blade", title: "НІЧНИЙ КЛИНОК", description: "Полює з тіні та накопичує критичну перевагу.", bonus: "+8% крит · +10 урону" }, { key: "executioner", title: "КАТ", description: "Добиває поранені цілі важкими ударами.", bonus: "+16 урону · +6% пробиття" }], 45: [{ key: "crimson-reaper", title: "БАГРЯНИЙ ЖНЕЦЬ", description: "Кожен критичний удар пришвидшує наступний.", bonus: "+12% крит · +18 урону" }, { key: "venom-master", title: "ВОЛОДАР ОТРУТ", description: "Послаблює броню та невідворотно виснажує ціль.", bonus: "+14% пробиття · +12 урону" }] } },
  { key: "tank", name: "ТАНК", role: "Захист · блок", symbol: "⬡", accent: "#d6a04d", image: "/assets/ironcity-weapons-tank.png", description: "Стоїть там, де інші відступають, і ламає темп ворога важкою зброєю.", weapons: ["Бойові молоти", "булави", "секири й щити"], baseBonus: "+46 броні · +13% блок · +320 HP", advancements: { 25: [{ key: "bastion-guard", title: "СТРАЖ БАСТІОНУ", description: "Надійно закриває найнебезпечніші зони.", bonus: "+38 броні · +8% блок" }, { key: "iron-colossus", title: "ЗАЛІЗНИЙ КОЛОС", description: "Перетворює витривалість на нищівну силу.", bonus: "+260 HP · +12 урону" }], 45: [{ key: "unbreakable", title: "НЕСКОРЕНИЙ", description: "Вистоює під атаками, що знищили б загін.", bonus: "+70 броні · +420 HP" }, { key: "royal-defender", title: "КОРОЛІВСЬКИЙ ЗАХИСНИК", description: "Ідеальний блок відкриває сильну контратаку.", bonus: "+14% блок · +18 урону" }] } },
  { key: "mage", name: "МАГ", role: "Аркана · пробиття", symbol: "◇", accent: "#806ee8", image: "/assets/ironcity-weapons-mage.png", description: "Керує рунами, вогнем і холодом, ігноруючи значну частину обладунків.", weapons: ["Посохи", "рунні клинки", "сфери й гримуари"], baseBonus: "+26 урону · +12% пробиття · +6% крит", advancements: { 25: [{ key: "pyromancer", title: "ПІРОМАНТ", description: "Розпалює арену та тисне чистою силою.", bonus: "+20 урону · +5% крит" }, { key: "runelord", title: "ВОЛОДАР РУН", description: "Розбиває захист точними арканними знаками.", bonus: "+14% пробиття · +16 броні" }], 45: [{ key: "ash-archmage", title: "АРХІМАГ ПОПЕЛУ", description: "Керує полум’ям старого міста.", bonus: "+34 урону · +9% крит" }, { key: "chronomancer", title: "ХРОНОМАНТ", description: "Викривляє мить удару й ухиляється від неможливого.", bonus: "+12% ухилення · +22 урону" }] } },
];

export const professionLevel: ProfessionMilestone[] = [10, 25, 45];
export function professionName(path: ProfessionPath) { return professionDefinitions.find((item) => item.key === path)?.name ?? "БЕЗ ПРОФЕСІЇ"; }

const baseItems: Omit<Item, "id" | "durability">[] = [
  { name: "Меч нічної варти", type: "weapon", slot: "weapon", rarity: "rare", level: 7, power: 46, armor: 0, crit: 4, value: 860, icon: "⚔", description: "Загартований у попелі Північної брами." },
  { name: "Кіраса чорного заліза", type: "armor", slot: "chest", rarity: "epic", level: 7, power: 0, armor: 58, crit: 0, value: 1380, icon: "◈", description: "Важка броня з тонкими бронзовими рунами." },
  { name: "Шолом аренного вовка", type: "armor", slot: "head", rarity: "uncommon", level: 5, power: 0, armor: 22, crit: 1, value: 420, icon: "♜", description: "Пам’ятає рев трибун Старої арени." },
  { name: "Перстень попелястої клятви", type: "jewelry", slot: "ring1", rarity: "legendary", level: 8, power: 13, armor: 8, crit: 7, value: 4800, icon: "◉", description: "Відчутно теплішає перед небезпекою." },
  { name: "Чоботи слідопита", type: "armor", slot: "boots", rarity: "rare", level: 6, power: 0, armor: 18, crit: 2, value: 720, icon: "⌁", description: "М’яка шкіра та підсилені сталлю носки." },
  { name: "Щит бронзового бастіону", type: "armor", slot: "offhand", rarity: "epic", level: 8, power: 4, armor: 44, crit: 0, value: 1700, icon: "⬡", description: "Тримає удар, від якого тріскається камінь." },
  { name: "Рукавиці дуелянта", type: "armor", slot: "gloves", rarity: "uncommon", level: 4, power: 3, armor: 12, crit: 2, value: 380, icon: "✦", description: "Надійний хват навіть у дощ." },
  { name: "Пояс залізного кварталу", type: "armor", slot: "belt", rarity: "common", level: 3, power: 0, armor: 9, crit: 0, value: 180, icon: "━", description: "Проста, але надійна міська робота." },
  { name: "Зілля відновлення", type: "consumable", rarity: "uncommon", level: 1, power: 0, armor: 0, crit: 0, value: 90, icon: "◆", description: "Відновлює 240 здоров’я поза боєм.", quantity: 4 },
  { name: "Уламок метеоритного заліза", type: "material", rarity: "rare", level: 1, power: 0, armor: 0, crit: 0, value: 155, icon: "✧", description: "Матеріал для високорівневого кування.", quantity: 7 },
  { name: "Клинок першого світанку", type: "weapon", slot: "weapon", rarity: "mythic", level: 12, power: 104, armor: 0, crit: 11, value: 14500, icon: "†", description: "Лезо, що не відбиває жодного полум’я." },
  { name: "Срібний амулет ворона", type: "jewelry", slot: "amulet", rarity: "epic", level: 7, power: 8, armor: 6, crit: 5, value: 1520, icon: "◇", description: "Допомагає побачити намір суперника." },
];

export const classWeapons: Item[] = [
  { id: "wp-dodger-1", name: "Рапіра срібного вітру", type: "weapon", slot: "weapon", rarity: "rare", level: 10, power: 54, armor: 0, crit: 5, dodge: 3, value: 1180, icon: "ϟ", image: "/assets/ironcity-weapons-dodger.png", classKey: "dodger", weaponStyle: "Рапіра", description: "Легка гарда зміщує вагу до долоні для миттєвого випаду.", durability: 100 },
  { id: "wp-dodger-2", name: "Парні шаблі буревію", type: "weapon", slot: "weapon", rarity: "epic", level: 16, power: 72, armor: 0, crit: 7, dodge: 5, value: 2840, icon: "〽", image: "/assets/ironcity-weapons-dodger.png", classKey: "dodger", weaponStyle: "Парні шаблі", description: "Два клинки ведуть один безперервний танець.", durability: 100 },
  { id: "wp-dodger-3", name: "Спис небесного кроку", type: "weapon", slot: "weapon", rarity: "epic", level: 25, power: 91, armor: 8, crit: 6, dodge: 7, value: 4720, icon: "⌁", image: "/assets/ironcity-weapons-dodger.png", classKey: "dodger", weaponStyle: "Легкий спис", description: "Довга дистанція без втрати рухливості.", durability: 100 },
  { id: "wp-dodger-4", name: "Клинок бездоганного кола", type: "weapon", slot: "weapon", rarity: "legendary", level: 35, power: 118, armor: 10, crit: 10, dodge: 9, value: 9200, icon: "◜", image: "/assets/ironcity-weapons-dodger.png", classKey: "dodger", weaponStyle: "Клинок-перехватник", description: "Відхиляє зброю ворога ще до повного замаху.", durability: 100 },
  { id: "wp-dodger-5", name: "Рапіра примарної межі", type: "weapon", slot: "weapon", rarity: "mythic", level: 45, power: 151, armor: 14, crit: 13, dodge: 12, value: 17800, icon: "⟋", image: "/assets/ironcity-weapons-dodger.png", classKey: "dodger", weaponStyle: "Міфічна рапіра", description: "Її вістря лишає холодний слід у повітрі.", durability: 100 },
  { id: "wp-assassin-1", name: "Близнюки чорного скла", type: "weapon", slot: "weapon", rarity: "rare", level: 10, power: 59, armor: 0, crit: 9, penetration: 4, value: 1260, icon: "✕", image: "/assets/ironcity-weapons-assassin.png", classKey: "assassin", weaponStyle: "Парні кинджали", description: "Матове лезо не відбиває світло смолоскипів.", durability: 100 },
  { id: "wp-assassin-2", name: "Стилет тихої клятви", type: "weapon", slot: "weapon", rarity: "epic", level: 17, power: 77, armor: 0, crit: 12, penetration: 6, value: 3120, icon: "†", image: "/assets/ironcity-weapons-assassin.png", classKey: "assassin", weaponStyle: "Стилет", description: "Тонке вістря шукає проміжок між пластинами.", durability: 100 },
  { id: "wp-assassin-3", name: "Кукрі багряного сліду", type: "weapon", slot: "weapon", rarity: "epic", level: 25, power: 98, armor: 0, crit: 14, penetration: 8, value: 5180, icon: "⌝", image: "/assets/ironcity-weapons-assassin.png", classKey: "assassin", weaponStyle: "Кукрі", description: "Вигнуті клинки ріжуть під неочікуваним кутом.", durability: 100 },
  { id: "wp-assassin-4", name: "Ікла нічного судді", type: "weapon", slot: "weapon", rarity: "legendary", level: 36, power: 129, armor: 0, crit: 18, penetration: 11, value: 10100, icon: "⋔", image: "/assets/ironcity-weapons-assassin.png", classKey: "assassin", weaponStyle: "Отруєні клинки", description: "Канали на лезі зберігають алхімічну отруту.", durability: 100 },
  { id: "wp-assassin-5", name: "Шепіт останньої миті", type: "weapon", slot: "weapon", rarity: "mythic", level: 45, power: 168, armor: 0, crit: 22, penetration: 15, value: 19200, icon: "⟡", image: "/assets/ironcity-weapons-assassin.png", classKey: "assassin", weaponStyle: "Міфічні кинджали", description: "Два клинки зливаються в одну фінальну атаку.", durability: 100 },
  { id: "wp-tank-1", name: "Молот міської брами", type: "weapon", slot: "weapon", rarity: "rare", level: 10, power: 52, armor: 18, crit: 2, block: 4, value: 1240, icon: "⚒", image: "/assets/ironcity-weapons-tank.png", classKey: "tank", weaponStyle: "Бойовий молот", description: "Його обух випробовували на брамній сталі.", durability: 100 },
  { id: "wp-tank-2", name: "Булава бронзового статуту", type: "weapon", slot: "weapon", rarity: "epic", level: 18, power: 70, armor: 25, crit: 3, block: 6, value: 2980, icon: "♜", image: "/assets/ironcity-weapons-tank.png", classKey: "tank", weaponStyle: "Булава", description: "Зубці дроблять обладунок, не застрягаючи у ньому.", durability: 100 },
  { id: "wp-tank-3", name: "Секира залізного колоса", type: "weapon", slot: "weapon", rarity: "epic", level: 25, power: 94, armor: 30, crit: 4, block: 7, value: 4960, icon: "⚔", image: "/assets/ironcity-weapons-tank.png", classKey: "tank", weaponStyle: "Важка секира", description: "Масивне лезо тримає ворога на відстані.", durability: 100 },
  { id: "wp-tank-4", name: "Кувалда незламної варти", type: "weapon", slot: "weapon", rarity: "legendary", level: 37, power: 124, armor: 42, crit: 5, block: 10, value: 9700, icon: "⬡", image: "/assets/ironcity-weapons-tank.png", classKey: "tank", weaponStyle: "Кувалда", description: "Удар відлунює в камені підземної арени.", durability: 100 },
  { id: "wp-tank-5", name: "Таран останнього бастіону", type: "weapon", slot: "weapon", rarity: "mythic", level: 45, power: 154, armor: 58, crit: 6, block: 13, value: 18400, icon: "◆", image: "/assets/ironcity-weapons-tank.png", classKey: "tank", weaponStyle: "Міфічний молот", description: "Зброя, створена пережити падіння самого міста.", durability: 100 },
  { id: "wp-mage-1", name: "Посох синьої іскри", type: "weapon", slot: "weapon", rarity: "rare", level: 10, power: 64, armor: 3, crit: 5, penetration: 6, value: 1320, icon: "✧", image: "/assets/ironcity-weapons-mage.png", classKey: "mage", weaponStyle: "Арканний посох", description: "Кристал накопичує заряд між ударами серця.", durability: 100 },
  { id: "wp-mage-2", name: "Рунний клинок Фенна", type: "weapon", slot: "weapon", rarity: "epic", level: 19, power: 84, armor: 6, crit: 7, penetration: 8, value: 3260, icon: "◇", image: "/assets/ironcity-weapons-mage.png", classKey: "mage", weaponStyle: "Рунний клинок", description: "Символи на сталі спалахують перед закляттям.", durability: 100 },
  { id: "wp-mage-3", name: "Сфера попелястого сонця", type: "weapon", slot: "weapon", rarity: "epic", level: 25, power: 106, armor: 8, crit: 9, penetration: 11, value: 5480, icon: "◉", image: "/assets/ironcity-weapons-mage.png", classKey: "mage", weaponStyle: "Бойова сфера", description: "Розпечене ядро обертається у бронзовому кільці.", durability: 100 },
  { id: "wp-mage-4", name: "Гримуар безмовних рун", type: "weapon", slot: "weapon", rarity: "legendary", level: 38, power: 139, armor: 12, crit: 12, penetration: 15, value: 10800, icon: "▱", image: "/assets/ironcity-weapons-mage.png", classKey: "mage", weaponStyle: "Гримуар", description: "Сторінки самі відкриваються на потрібному заклятті.", durability: 100 },
  { id: "wp-mage-5", name: "Скіпетр зламаної години", type: "weapon", slot: "weapon", rarity: "mythic", level: 45, power: 178, armor: 16, crit: 16, penetration: 19, value: 20500, icon: "⌘", image: "/assets/ironcity-weapons-mage.png", classKey: "mage", weaponStyle: "Міфічний скіпетр", description: "Навколо навершя час рухається нерівно.", durability: 100 },
];

export const shopItems: Item[] = [
  { ...baseItems[4], id: "shop-boots", durability: 100 }, { ...baseItems[5], id: "shop-shield", durability: 100 }, { ...baseItems[11], id: "shop-amulet", durability: 100 }, { ...baseItems[8], id: "shop-potion", durability: 1 },
  ...classWeapons,
];

export const quests: Quest[] = [
  { id: "first-blood", title: "ПЕРША КРОВ", category: "story", description: "Здобудь першу перемогу на Арені та доведи, що твоє ім’я варте пам’яті.", progress: 0, target: 1, rewardXp: 500, rewardGold: 250, rewardItem: "Рідкісна скриня", claimed: false },
  { id: "iron-discipline", title: "ЗАЛІЗНА ДИСЦИПЛІНА", category: "daily", description: "Проведи три бої будь-якого типу.", progress: 1, target: 3, rewardXp: 220, rewardGold: 180, claimed: false },
  { id: "echoes-below", title: "ВІДЛУННЯ ПІД МІСТОМ", category: "side", description: "Знайди два метеоритні уламки для майстра Гарріка.", progress: 1, target: 2, rewardXp: 350, rewardGold: 410, claimed: false },
  { id: "market-eye", title: "ТОРГОВЕ ЧУТТЯ", category: "daily", description: "Придбай один предмет на Ринку.", progress: 0, target: 1, rewardXp: 120, rewardGold: 90, claimed: false },
];

export function createInitialState(id: string, nickname = "Akusher"): PlayerState {
  const inventory = baseItems.slice(0, 10).map((item, index) => ({ ...item, id: `item-${index + 1}`, durability: item.type === "consumable" || item.type === "material" ? 1 : 100 }));
  return {
    id, nickname, level: 7, xp: 1840, nextXp: 2600, gold: 4286, crystals: 38, energy: 87, hp: 1420, maxHp: 1800, rating: 1264, league: "Срібло II", wins: 43, losses: 19, streak: 4, attributePoints: 2,
    attributes: { strength: 23, agility: 17, intuition: 19, endurance: 24 }, derived: { damage: 87, armor: 122, crit: 12, dodge: 8, block: 14, penetration: 6, gearScore: 731 }, profession: { path: "none", tier: 0, title: "Без професії", selections: {} },
    inventory, equipment: { weapon: "item-1", chest: "item-2", head: "item-3", ring1: "item-4", boots: "item-5", gloves: "item-7", belt: "item-8" }, marketListings: [], quests: structuredClone(quests), battle: null,
    clan: { name: "Вартові Попелу", tag: "ASH", level: 12, members: 37, role: "Офіцер" },
    notifications: [{ id: "n1", type: "КВЕСТ", text: "Гаррік чекає тебе в Арена-кварталі" }, { id: "n2", type: "РИНОК", text: "Ціну на метеоритне залізо знижено" }],
  };
}

export const enemyPool = [
  { name: "Raven", level: 7, hp: 1520, rating: 1288, avatar: "Ворон Північної брами" }, { name: "Morr", level: 8, hp: 1710, rating: 1324, avatar: "Безмовний гладіатор" }, { name: "Sable", level: 7, hp: 1470, rating: 1249, avatar: "Мисливиця Тіньового ринку" },
];

export const leaderboard = [
  ["Vesper", "OBSIDIAN", 1849, 142], ["Kael", "NORTH", 1792, 131], ["Mira", "EMBER", 1744, 119], ["Akusher", "ASH", 1264, 43], ["Raven", "NORTH", 1288, 51], ["Sable", "—", 1249, 47],
] as const;

export const worldSeed = {
  items: [
    "Меч нічної варти", "Клинок першого світанку", "Сокира кам’яного велета", "Рапіра тіньового двору", "Молот підземного дзвону", "Шабля багряної варти", "Кістяний спис мандрівника", "Кинджал безіменного", "Посох місячного попелу", "Дворучник останньої брами",
    "Кіраса чорного заліза", "Шолом аренного вовка", "Щит бронзового бастіону", "Рукавиці дуелянта", "Пояс залізного кварталу", "Чоботи слідопита", "Поножі бастіону", "Плащ міського дозорця", "Наплічники ливарника", "Маска нічного судді",
    "Перстень попелястої клятви", "Срібний амулет ворона", "Печатка старого короля", "Оберіг коваля", "Зілля відновлення", "Настоянка витривалості", "Уламок метеоритного заліза", "Вугілля чорної кузні", "Ключ затопленого сховища", "Печатка аренного контракту", ...classWeapons.map((item) => item.name),
  ],
  npcs: ["Гаррік", "Еліра", "Бран", "Маева", "Торн", "Сестра Іона", "Картограф Фенн", "Банкір Орт", "Капітан Роан", "Торговка Сейла", "Літописець Адер", "Алхімік Нокс", "Вартовий Кел", "Зброярка Віра", "Посланець Попелу"],
  enemies: ["Ворон Північної брами", "Безмовний гладіатор", "Мисливиця Тіньового ринку", "Кам’яний громила", "Кульгавий дуелянт", "Попелястий пес", "Контрабандист Крей", "Вартовий-відступник", "Печерний різник", "Сліпий списник", "Розбійниця Мора", "Старший кат", "Залізний монах", "Лицар без герба", "Чемпіон Бездонної ями"],
  quests: ["Перша кров", "Залізна дисципліна", "Відлуння під містом", "Торгове чуття", "Борг старої варти", "Ключ від Бездонної ями", "Голос у тумані", "Червоний місяць", "Зниклий караван", "Клеймо зрадника", "Сталь для Гарріка", "Три імені", "Шепіт каналів", "Нічна облава", "Скарбниця бастіону", "Останній контракт", "Ритуал попелу", "Суд над чемпіоном", "Прапор без клану", "Серце IronCity"],
  shops: ["Зброярня Гарріка", "Крамниця Еліри", "Алхімічний льох Нокса", "Тіньовий обмін", "Кланова скарбниця"],
  achievements: ["Перша кров", "Гладіатор", "Нестримний", "Багатій", "Коваль власної долі", "Голос клану", "Мисливець підземель", "Легенда IronCity"],
} as const;
