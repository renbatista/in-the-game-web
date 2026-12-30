import test from 'node:test';
import assert from 'node:assert/strict';
import { progression, getXpToNext, killXp, questXp, computeEnemyStats, finalDamage,
  remainingPoints, nextCost, respecCost, ITEM_CATALOG, playerStats } from '../js/balance.mjs';

// Um abate a cada 15 s. As três entregas são únicas e podem ocorrer em níveis distintos.
function simulate(deliveries, old = false) {
  let xp = 0, kills = 0;
  const minutes = {}, counts = [];
  for (let level = 1; level < (old ? 10 : 20); level++) {
    const start = kills;
    const cost = old ? 40 + 35 * (level - 1) : getXpToNext(level);
    const reward = old ? Math.round(35 * (1 + 0.08 * (level - 1))) : killXp(level, level);
    for (const delivery of deliveries) if (delivery === level) xp += questXp(level);
    while (xp < cost) {
      xp += reward;
      kills++;
    }
    xp -= cost;
    counts.push(kills - start);
    minutes[level + 1] = kills / 4;
  }
  return { minutes, counts };
}

test('ritmo mediano com entregas, sem missões e referência anterior', () => {
  const runs = [[1,1,1], [1,1,2], [1,2,3], [2,3,4], [3,4,5]].map(d => simulate(d));
  const median = level => runs.map(r => r.minutes[level]).sort((a,b) => a-b)[2];
  const solo = simulate([]);
  const before = simulate([], true);
  console.log('Minutos até 6, 10 e 20:', [6,10,20].map(median), 'sem missões:',
    [6,10,20].map(l => solo.minutes[l]), 'antes:', before);
  assert.ok(median(6) >= 60 && median(6) <= 80);
  assert.ok(median(10) >= 210 && median(10) <= 270);
  assert.ok(Math.abs(median(20) - 1500) <= 30);
  assert.deepEqual(solo.counts, progression.slice(0,-1).map(row => row[1]));
  assert.deepEqual([solo.minutes[6],solo.minutes[10],solo.minutes[20]], [70,240,1500]);
  assert.equal(progression.reduce((sum,row) => sum + row[2], 0), 383648);
  assert.equal(getXpToNext(20), 0);
});

test('XP ancorado no monstro, limites, elite e chefe', () => {
  assert.deepEqual([17,16,15,14,13,12,11,10,9,8,7,6].map(p => killXp(p,10)),
    [4.8,4.8,12,21.6,33.6,48,48,48,55.2,62.4,72,72]);
  assert.equal(killXp(10,10,'elite'), 144);
  assert.equal(killXp(10,10,'boss'), getXpToNext(10)/10);
});

test('tetos pela origem no mapa', () => {
  const village = computeEnemyStats('goblin',12,'overworld',-60);
  assert.equal(village.lv,5);
  assert.equal(village.xp,2.8);
  assert.equal(computeEnemyStats('demon',12,'overworld',-146).lv,10);
  assert.equal(computeEnemyStats('demon',19,'boss',-12).lv,15);
  assert.equal(computeEnemyStats('troll',19,'boss',29).lv,20);
});

test('defesa, crítico antes do arredondamento e dano mínimo', () => {
  assert.deepEqual([25,100,300,900].map(d => finalDamage(100,d)), [80,50,25,25]);
  assert.equal(finalDamage(0.1,300),1);
  assert.equal(finalDamage(10.6,100,true),8);
});

test('custos escalonados, orçamento e redistribuição', () => {
  assert.deepEqual([5,14,15,24,25].map(nextCost),[1,1,2,2,3]);
  assert.equal(remainingPoints(20,{strength:35, magic:5}),0);
  assert.equal(remainingPoints(4,{strength:16}),0);
  assert.ok(respecCost(10)>respecCost(9));
});

test('preço e revenda de cada equipamento', () => {
  assert.deepEqual(ITEM_CATALOG.map(i => [i.id,i.price,i.resale]), [
    ['wood',0,0],['sword',320,96],['staff',320,96],['bow',280,84],['shield',210,63],
    ['book',100,30],['quiver',384,100],['armor',168,50],['cape',238,71],['jacket',200,60]
  ]);
});

test('acertos básicos na chegada e no teto com cada arma Tech', () => {
  for (const [map,z,levels,kinds] of [
    ['overworld',-60,[1,5],['slime']], ['overworld',-146,[6,10],['goblin','demon']],
    ['boss',-12,[11,15],['goblin','demon']]
  ]) for (const level of levels) for (const kind of kinds) {
    const enemy = computeEnemyStats(kind,level,map,z);
    const hits = ['sword','staff','bow'].map(id => {
      const weapon = ITEM_CATALOG.find(i => i.id === id);
      const points = { strength:5, magic:5, dexterity:5, vitality:5, agility:5 };
      points[{sword:'strength',staff:'magic',bow:'dexterity'}[id]] += level;
      assert.ok(remainingPoints(level,points) >= 0);
      const s = playerStats(points,[{...weapon,equipped:true,quantity:1}]);
      const damage = finalDamage(id === 'staff' ? s.matk : s.atk,enemy.def);
      return Math.ceil(enemy.maxHP / damage);
    });
    console.log(kind, level, hits);
    const [min,max] = kind === 'demon' ? [15,25] : [4,7];
    assert.ok(hits.every(n => n >= min && n <= max));
  }
});
