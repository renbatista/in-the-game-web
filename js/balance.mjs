// Nível atual, abates comuns de mesmo nível e XP até o próximo nível.
// A última linha encerra a progressão. A coluna de abates é auditada nos testes.
export const progression = [
  [ 1,  24,   288],
  [ 2,  40,   640],
  [ 3,  56,  1120],
  [ 4,  72,  1728],
  [ 5,  88,  2464],
  [ 6, 120,  3840],
  [ 7, 150,  5400],
  [ 8, 185,  7400],
  [ 9, 225,  9900],
  [10, 276, 13248],
  [11, 315, 16380],
  [12, 365, 20440],
  [13, 415, 24900],
  [14, 465, 29760],
  [15, 520, 35360],
  [16, 575, 41400],
  [17, 635, 48260],
  [18, 674, 53920],
  [19, 800, 67200],
  [20,   0,     0]
];
export const MAX_LEVEL = progression.length;
export const getXpToNext = level => progression[level - 1][2];
export const questXp = level => Math.round(getXpToNext(level) * 0.20);

// Índice relativo ao jogador: monstro mais fraco tem sinal negativo.
const percentages = [10, 25, 45, 70, 100, 100, 100, 115, 130, 150];
export function killXp(player, monster, rank = 'common') {
  const gap = Math.max(-6, Math.min(3, monster - player));
  const base = rank === 'boss' ? getXpToNext(player) / 10 :
    (8 + 4 * monster) * (rank === 'elite' ? 3 : 1);
  return Math.round(base * percentages[gap + 6] / 10) / 10;
}

// A posição de origem fixa a zona mesmo durante perseguições.
export const zones = [
  { name: 'village', map: 'overworld', minZ: -85, cap: 5 },
  { name: 'forest', map: 'overworld', minZ: -Infinity, cap: 10 },
  { name: 'arena', map: 'boss', minZ: 11, cap: 20 },
  { name: 'maze', map: 'boss', minZ: -Infinity, cap: 15 }
];

export function finalDamage(raw, defense, critical = false) {
  const hit = critical ? raw * 1.5 : raw;
  return Math.max(1, Math.round(hit * 100 / (100 + Math.min(defense, 300))));
}

export const BASE_ATTRIBUTE = 5;
export const POINTS_PER_LEVEL = 3;
const thresholds = [BASE_ATTRIBUTE + 10, BASE_ATTRIBUTE + 20];
export const nextCost = value => 1 + thresholds.filter(limit => value >= limit).length;
export function remainingPoints(level, points) {
  // Os cinco pontos iniciais de cada atributo são gratuitos.
  return level * POINTS_PER_LEVEL - Object.values(points).reduce((sum, value) =>
    sum + value - BASE_ATTRIBUTE + thresholds.reduce((extra, limit) =>
      extra + Math.max(0, value - limit), 0), 0);
}
export const respecCost = level => 50 * level ** 2;

// MP segue HP, ataque mágico segue ataque. Para bônus sem preço explícito,
// 1 ponto de velocidade, 1 p.p. crítico ou 5% de cadência equivalem a 1 ataque.
const rates = { power: 40, def: 35, maxHP: 25 / 10 };
const resaleCaps = [0, 100];
export function quote({ power = 0, bonus = {}, effect = 1, tier = 1 }) {
  const attack = power + (bonus.matk ?? 0) + (bonus.spd ?? 0) +
    (bonus.crit ?? 0) + (bonus.attackSpeed ?? 0) / 0.05;
  const value = attack * rates.power + (bonus.def ?? 0) * rates.def +
    ((bonus.maxHP ?? 0) + (bonus.maxMP ?? 0)) * rates.maxHP;
  const price = Math.round(value * effect);
  return { tier, value, price, resale: Math.min(resaleCaps[tier], Math.floor(price * 0.30)) };
}

// Catálogo único. Bônus são aplicados aos atributos derivados ao equipar.
export const ITEM_CATALOG = [
  { id: 'wood', name: 'Espada de Madeira', slot: 'arma1', weapon: 'sword', power: 0 },
  { id: 'sword', name: 'Espada Tech', slot: 'arma1', weapon: 'sword', power: 8 },
  { id: 'staff', name: 'Cajado Tech', slot: 'arma1', weapon: 'staff', power: 8 },
  { id: 'bow', name: 'Arco Tech', slot: 'arma1', duasMaos: true, weapon: 'bow', power: 7 },
  { id: 'shield', name: 'Escudo Tech', slot: 'arma2', effect: 1.5, bonus: { def: 4 }, guard: true },
  { id: 'book', name: 'Grimório Tech', slot: 'bonus', effect: 2, bonus: { maxMP: 20, specialPower: 0.25 } },
  { id: 'quiver', name: 'Mochila-aljava', slot: 'bonus', bonus: { attackSpeed: 0.18, crit: 6 } },
  { id: 'armor', name: 'Armadura Tech', slot: 'peitoral', bonus: { maxHP: 25, def: 3 } },
  { id: 'cape', name: 'Capa Tech', slot: null, bonus: { matk: 5, maxMP: 15 } },
  { id: 'jacket', name: 'Jaqueta Tech', slot: 'peitoral', bonus: { spd: 3, crit: 2 } }
].map(item => ({ ...item, ...quote(item) }));

export const findEquipped = (slot, items) => {
  const target = slot === 'weapon' ? 'arma1' : slot === 'support' ? 'arma2' : slot;
  return items.find(i => i.equipped && i.quantity > 0 &&
    (i.equippedSlot || i.slot) === target);
};
export const playerStats = (points, items) => {
  const weapon = findEquipped('weapon', items);
  const { strength: f, magic: m, dexterity: d, vitality: v, agility: a } = points;
  const stats = {
    maxHP: 80 + v * 8 + f * 2, maxMP: 30 + m * 7,
    atk: 5 + (weapon && weapon.weapon === 'bow' ? d : f) * 3 + (weapon && weapon.weapon !== 'staff' ? weapon.power : 0),
    matk: 5 + m * 3 + (weapon && weapon.weapon === 'staff' ? weapon.power : 0),
    def: Math.round(2 + v * 1.2), spd: a, crit: Math.round(3 + d * 1.3 + (weapon && weapon.weapon === 'bow' ? 4 : 0)),
    attackSpeed: 1 + d * 0.025, specialPower: 0
  };
  const secondary = findEquipped('arma2', items);
  if (secondary?.weapon === 'sword') stats.atk += secondary.power;
  if (secondary?.weapon === 'staff') stats.matk += secondary.power;
  for (const item of items) if (item.equipped && item.quantity > 0 && item.bonus) {
    for (const [key, value] of Object.entries(item.bonus)) stats[key] += value;
  }
  return stats;
};

const bases = {
  slime: { name: 'Slime', offset: -1, atk: 9, def: 2, gold: 10, speed: 2.3, range: 1.9, aggro: 10 },
  goblin: { name: 'Goblin', offset: 0, atk: 14, def: 4, gold: 18, speed: 3.1, range: 2.1, aggro: 11 },
  demon: { name: 'Demônio', rank: 'elite', offset: 1, atk: 16, def: 3, gold: 22, speed: 3.6, range: 2.3, aggro: 12 },
  troll: { name: 'Troll (Chefe)', rank: 'boss', offset: 2, hp: 520, atk: 42, def: 14, gold: 180, speed: 3.3, range: 3.2, aggro: 13 }
};

export function computeEnemyStats(kind, playerLevel, map, homeZ) {
  const b = bases[kind];
  const zone = zones.find(z => z.map === map && homeZ >= z.minZ);
  const floor = b.rank === 'boss' ? 10 : 1;
  const lv = Math.min(zone.cap, Math.max(floor, playerLevel + b.offset));
  const n = lv - floor;
  const scale = (value, growth) => Math.round(value * (1 + n * growth));
  // Referência: arma Tech e +1 no atributo ofensivo por nível.
  const commonHP = 125 + 12 * n;
  const maxHP = b.rank === 'boss' ? scale(b.hp, 0.12) :
    commonHP * (b.rank === 'elite' ? 4 : 1);
  return { name: b.name, lv, maxHP, atk: scale(b.atk, 0.075),
    def: scale(b.def, 0.08), xp: killXp(playerLevel, lv, b.rank), gold: scale(b.gold, 0.08),
    speed: b.speed, range: b.range, aggro: b.aggro };
}
