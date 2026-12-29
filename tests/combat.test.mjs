import test from 'node:test';
import assert from 'node:assert/strict';
import { createCombat, testContact, advanceProjectile, COMBAT_STEP } from '../js/combat.mjs';

const attacker = { x: 0, y: 0, z: 0, yaw: 0 };
const target = { x: 0.2, y: 0, z: 1.5, height: 1.4 };
const geometry = { range: 2, halfWidth: 0.6, minForward: 0, maxForward: 2, minHeight: 0.3, maxHeight: 1.5 };

function simulate(hz) {
  const events = [];
  let damage = 0, hits = 0;
  const combat = createCombat({
    onEvent: event => events.push(event.type),
    onContact: () => {
      const point = testContact(attacker, target, geometry);
      if (!point) return combat.emit('errou');
      hits++;
      damage += 17;
      combat.emit('acertou', { damage: 17, point });
      combat.freeze(0.03);
    }
  });
  for (let frame = 0; frame < hz * 3; frame++) {
    if (frame % (hz / 2) === 0) {
      combat.startAttack({ duration: 0.36, contacts: [{ progress: 0.44 }] });
    }
    combat.advance(1 / hz);
  }
  return { damage, hits, events };
}

test('mesma entrada em 30, 60 e 120 Hz produz dano e acertos idênticos', () => {
  const baseline = simulate(120);
  assert.equal(baseline.hits, 6);
  assert.equal(baseline.damage, 102);
  assert.deepEqual(simulate(30), baseline);
  assert.deepEqual(simulate(60), baseline);
});

test('golpe no ar emite errou sem dano', () => {
  const events = [];
  const combat = createCombat({
    onEvent: event => events.push(event),
    onContact: () => {
      const point = testContact(attacker, { ...target, x: 9 }, geometry);
      combat.emit(point ? 'acertou' : 'errou', point ? { damage: 17, point } : {});
    }
  });
  combat.startAttack({ duration: 0.4, contacts: [{ progress: 0.44 }] });
  combat.advance(1);
  assert.deepEqual(events.map(e => e.type), ['desferiu', 'errou']);
  assert.ok(events.every(e => !('damage' in e)));
});

test('contatos cruzados em frame lento disparam uma vez cada', () => {
  const contacts = [];
  const combat = createCombat({ onContact: (_, c) => contacts.push(c.progress) });
  combat.startAttack({ duration: 0.25, contacts: [{ progress: 0 }, { progress: 0.44 }, { progress: 1 }] });
  combat.advance(1);
  combat.advance(1);
  assert.deepEqual(contacts, [0, 0.44, 1]);
});

test('geometria considera direção, lateral, altura e distância', () => {
  assert.ok(testContact(attacker, target, geometry));
  for (const t of [{ ...target, z: -1 }, { ...target, x: 0.8 }, { ...target, y: 3 }, { ...target, z: 3 }]) {
    assert.equal(testContact(attacker, t, geometry), null);
  }
  assert.ok(testContact({ ...attacker, yaw: Math.PI / 2 }, { ...target, x: 1.5, z: 0 }, geometry));
});

test('hit-stop consome parte do tempo real e conserva o restante', () => {
  let steps = 0;
  const combat = createCombat({ onStep: () => steps++ });
  combat.startAttack({ duration: 1, contacts: [] });
  combat.freeze(0.1);
  combat.advance(0.2);
  assert.equal(combat.hitStopRemaining, 0);
  assert.equal(steps, Math.floor((0.1 * 0.12 + 0.1) / COMBAT_STEP));
  assert.ok(combat.attackElapsed > 0.1);
});

test('projétil chega ao alvo sem ultrapassar o contato', () => {
  const moved = advanceProjectile({ x: 0, y: 1, z: 0 }, { x: 0, y: 1, z: 1 }, { x: 0, z: 1 }, 10, 0.1);
  assert.equal(moved.arrived, true);
});

test('golpes simultâneos têm contatos independentes e podem ser cancelados', () => {
  const contacts = [];
  const combat = createCombat({ onContact: attack => contacts.push(attack.id) });
  combat.startAttack({ id: 'jogador', duration: 0.3, contacts: [{ progress: 0.5 }] });
  combat.scheduleAttack({ id: 'inimigo', duration: 0.4, contacts: [{ progress: 1 }] });
  combat.advance(0.2);
  assert.deepEqual(contacts, ['jogador']);
  combat.cancelAttack();
  combat.advance(1);
  assert.deepEqual(contacts, ['jogador']);
});
