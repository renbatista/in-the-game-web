import test from 'node:test';
import assert from 'node:assert/strict';
import { MAP_SEED, generateForest, forestExcluded, forestVisible, MAIN_TRAIL, BRANCH_TRAILS } from '../js/forest.mjs';

test('semente reproduz exatamente a floresta e sementes diferentes mudam posições', () => {
  const a=generateForest(MAP_SEED), b=generateForest(MAP_SEED), c=generateForest(MAP_SEED+1);
  assert.deepEqual(a,b);
  assert.notDeepEqual(a.filter(p=>p.blocking).map(p=>[p.x,p.z]),c.filter(p=>p.blocking).map(p=>[p.x,p.z]));
  assert.ok(a.some(p=>p.blocking));
});

function distanceToSegment(p,a,b) {
  const dx=b[0]-a[0], dz=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((p.x-a[0])*dx+(p.z-a[1])*dz)/(dx*dx+dz*dz)));
  return Math.hypot(p.x-a[0]-t*dx,p.z-a[1]-t*dz);
}
test('nenhuma árvore bloqueia vila, trilhas, arena, rio, ponte ou entrada da caverna', () => {
  for (const seed of [MAP_SEED,MAP_SEED+1,0,42,4294967295]) {
    for (const p of generateForest(seed).filter(p=>p.blocking)) {
      assert.equal(forestExcluded(p.x,p.z,2.1),false);
      assert.ok(p.z < -40 && !(p.x>=-25 && p.x<=25 && p.z>=-22 && p.z<=26));
      assert.ok(Math.abs(p.z+31)>5+2.1);
      assert.ok(!(Math.abs(p.x)<=3+2.1 && p.z>=-38.5-2.1 && p.z<=-23.5+2.1));
      assert.ok(Math.hypot(p.x,p.z+218)>=17.1);
      assert.ok(Math.hypot(p.x,p.z-26)>=17.1);
      for (const [index,path] of [MAIN_TRAIL,...BRANCH_TRAILS].entries()) {
        for (let i=1;i<path.length;i++) {
          assert.ok(distanceToSegment(p,path[i-1],path[i]) >= (index===0 ? 4 : 3.2)+2.1);
        }
      }
    }
  }
});

test('qualidade usa subconjuntos das mesmas posições e preserva colisões', () => {
  const points=generateForest();
  const light=points.filter(p=>forestVisible(p,'leve'));
  const medium=points.filter(p=>forestVisible(p,'equilibrado'));
  assert.ok(light.length<medium.length && medium.length<points.length);
  assert.ok(light.every(p=>medium.includes(p)));
  assert.ok(points.filter(p=>p.blocking).every(p=>light.includes(p)));
});
