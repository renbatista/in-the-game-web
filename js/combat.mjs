export const COMBAT_STEP = 1 / 120;
const EPSILON = 1e-10;

// O relógio recebe apenas durações fornecidas pelo chamador.
export function createCombat({ onEvent = () => {}, onContact = () => {}, onStep = () => {} } = {}) {
  let accumulator = 0, stopRemaining = 0, strike = null, elapsed = 0;
  const scheduled = [];
  const emit = (type, detail = {}) => onEvent({ type, ...detail });
  const makeStrike = (attack) => {
    if (!(attack.duration > 0)) throw new RangeError('Duração inválida');
    const contacts = [...attack.contacts].sort((a, b) => a.progress - b.progress);
    if (contacts.some(p => !(p.progress >= 0 && p.progress <= 1))) throw new RangeError('Contato inválido');
    return { attack, contacts, next: 0, time: 0 };
  };
  const startAttack = (attack) => {
    strike = makeStrike(attack);
    elapsed = 0;
    emit('desferiu', { attack });
  };
  const scheduleAttack = (attack) => {
    scheduled.push(makeStrike(attack));
    emit('desferiu', { attack });
  };
  const tickStrike = (current) => {
    const previous = current.time / current.attack.duration;
    current.time = Math.min(current.attack.duration, current.time + COMBAT_STEP);
    const progress = current.time / current.attack.duration;
    while (current.next < current.contacts.length && current.contacts[current.next].progress <= progress + EPSILON) {
      const contact = current.contacts[current.next++];
      if (contact.progress + EPSILON >= previous) onContact(current.attack, contact);
    }
    return current.time + EPSILON >= current.attack.duration;
  };
  const advance = (realSeconds) => {
    if (!Number.isFinite(realSeconds) || realSeconds < 0) throw new RangeError('Tempo inválido');
    let remaining = realSeconds;
    while (remaining > EPSILON) {
      const scale = stopRemaining > EPSILON ? 0.12 : 1;
      const untilStep = Math.max(0, COMBAT_STEP - accumulator) / scale;
      const slice = Math.min(remaining, untilStep, stopRemaining > EPSILON ? stopRemaining : Infinity);
      accumulator += slice * scale;
      if (stopRemaining > 0) stopRemaining = Math.max(0, stopRemaining - slice);
      remaining -= slice;
      if (accumulator + EPSILON < COMBAT_STEP) continue;
      accumulator = Math.max(0, accumulator - COMBAT_STEP);
      if (strike) {
        const current = strike;
        const finished = tickStrike(current);
        if (strike === current) {
          elapsed = current.time;
          if (finished) strike = null;
        }
      }
      for (let i = scheduled.length - 1; i >= 0; i--) {
        const current = scheduled[i];
        if (current && tickStrike(current)) {
          const index = scheduled.indexOf(current);
          if (index !== -1) scheduled.splice(index, 1);
        }
      }
      onStep(COMBAT_STEP);
    }
  };
  return {
    advance, startAttack, scheduleAttack, emit,
    freeze: (seconds) => { stopRemaining = Math.max(stopRemaining, Math.max(0, seconds)); },
    cancelAttack: () => { if (strike) elapsed = strike.attack.duration; strike = null; scheduled.length = 0; },
    reset: () => { accumulator = 0; stopRemaining = 0; strike = null; elapsed = 0; scheduled.length = 0; },
    get attackElapsed() { return elapsed; },
    get hitStopRemaining() { return stopRemaining; },
    get alpha() { return accumulator / COMBAT_STEP; }
  };
}

// Coordenadas em metros. A direção usa yaw zero em +Z, como no jogo.
export function testContact(attacker, target, {
  range, halfWidth = range, minForward = -range, maxForward = range,
  minHeight = 0, maxHeight = 1.78
}) {
  const dx = target.x - attacker.x, dz = target.z - attacker.z;
  const sin = Math.sin(attacker.yaw || 0), cos = Math.cos(attacker.yaw || 0);
  const forward = dx * sin + dz * cos;
  const lateral = dx * cos - dz * sin;
  const targetHeight = target.height ?? 1.78;
  if (Math.hypot(dx, dz) > range || forward < minForward || forward > maxForward ||
      Math.abs(lateral) > halfWidth ||
      target.y + targetHeight < attacker.y + minHeight || target.y > attacker.y + maxHeight) return null;
  return { x: target.x, y: target.y + targetHeight * 0.55, z: target.z };
}

// O limiar de chegada mantém a tolerância dos projéteis existentes.
export function advanceProjectile(position, target, velocity, speed, dt) {
  const step = speed * dt;
  if (!target) return {
    position: { x: position.x + velocity.x * step, y: position.y, z: position.z + velocity.z * step },
    arrived: false
  };
  const dx = target.x - position.x, dy = target.y - position.y, dz = target.z - position.z;
  const distance = Math.hypot(dx, dy, dz);
  if (distance <= step + 0.45) return { position: { ...position }, arrived: true };
  const factor = step / distance;
  return { position: { x: position.x + dx * factor, y: position.y + dy * factor,
    z: position.z + dz * factor }, arrived: false };
}
