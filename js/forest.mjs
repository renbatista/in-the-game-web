export const MAP_SEED = 20261228;
export const VILLAGE = { minX: -25, maxX: 25, minZ: -22, maxZ: 26, portalHalf: 3 };
export const RIVER = { centerZ: -31, halfWidth: 5 };
export const BRIDGE = { halfWidth: 3, minZ: -38.5, maxZ: -23.5 };
export const FOREST = { maxX: 58, minZ: -222, caveMouthZ: -214 };
export const MAIN_TRAIL = [[0,-38],[-4,-70],[5,-102],[-6,-134],[4,-166],[-3,-196],[0,-218]];
export const BRANCH_TRAILS = [
  [[-2,-58],[26,-76],[3,-96]], [[-4,-86],[-32,-96]],
  [[2,-126],[30,-146],[-2,-164]], [[-4,-150],[-32,-160]], [[-1,-190],[-28,-202]]
];
const roads = [{ points: MAIN_TRAIL, width: 4 }, ...BRANCH_TRAILS.map(points => ({ points, width: 3.2 }))];
const landmarks = [[1.8,-57],[-6.5,-85],[4.5,-125],[-6.5,-149],[1.5,-189],[2.2,-41],[-32,-96],[-32,-160],[-28,-202]];

// Mistura inteira de coordenadas para o ruído e o gerador local.
function hash(x, z, seed) {
  let h = Math.imul(x, 0x1f123bb5) ^ Math.imul(z, 0x5f356495) ^ seed;
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  return (h ^ (h >>> 16)) >>> 0;
}
function randomStream(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x9e3779b9) >>> 0;
    return hash(state, state >>> 16, seed) / 4294967296;
  };
}
const gradients = [[1,0],[-1,0],[0,1],[0,-1],[0.70710678,0.70710678],[-0.70710678,0.70710678],[0.70710678,-0.70710678],[-0.70710678,-0.70710678]];
// Ruído simplex 2D por gradientes nos três vértices do triângulo.
export function simplex2(x, z, seed) {
  const skew = (x + z) * 0.3660254037844386;
  const i = Math.floor(x + skew), j = Math.floor(z + skew);
  const unskew = (i + j) * 0.21132486540518713;
  const x0 = x - (i - unskew), z0 = z - (j - unskew);
  const ix = x0 > z0 ? 1 : 0, iz = 1 - ix;
  const corner = (a, b, dx, dz) => {
    const t = 0.5 - dx * dx - dz * dz;
    if (t <= 0) return 0;
    const g = gradients[hash(a, b, seed) & 7];
    return t * t * t * t * (g[0] * dx + g[1] * dz);
  };
  return 70 * (corner(i,j,x0,z0) +
    corner(i+ix,j+iz,x0-ix+0.21132486540518713,z0-iz+0.21132486540518713) +
    corner(i+1,j+1,x0-1+0.42264973081037427,z0-1+0.42264973081037427));
}
export function forestDensity(x, z, seed) {
  let sum = 0, amplitude = 0.57, frequency = 0.022;
  for (let octave = 0; octave < 4; octave++) {
    sum += simplex2(x * frequency, z * frequency, (seed + octave * 1013) >>> 0) * amplitude;
    frequency *= 2; amplitude *= 0.5;
  }
  return Math.max(0, Math.min(1, 0.5 + sum * 0.55));
}
function segmentDistance(x,z,a,b) {
  const dx=b[0]-a[0], dz=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
  return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);
}
// As máscaras são verificadas antes do ruído, inclusive a folga da copa.
export function forestExcluded(x, z, margin = 0) {
  if (x < -56 + margin || x > 56 - margin || z < -214 + margin || z > -40 - margin) return true;
  if (x >= VILLAGE.minX-margin && x <= VILLAGE.maxX+margin && z >= VILLAGE.minZ-margin && z <= VILLAGE.maxZ+margin) return true;
  if (Math.abs(z-RIVER.centerZ) <= RIVER.halfWidth+margin) return true;
  if (Math.abs(x) <= BRIDGE.halfWidth+margin && z >= BRIDGE.minZ-margin && z <= BRIDGE.maxZ+margin) return true;
  if (Math.hypot(x,z+218) < 15+margin || Math.hypot(x,z-26) < 15+margin) return true;
  if (landmarks.some(([a,b]) => Math.hypot(x-a,z-b) < 1.7+margin)) return true;
  for (const {points,width} of roads) {
    for (let i=1;i<points.length;i++) if (segmentDistance(x,z,points[i-1],points[i]) < width+margin) return true;
  }
  return false;
}
const species = [
  { type:'tree', spacing:5.1, margin:2.1, limit:480, threshold:0.34 },
  { type:'bush', spacing:2.0, margin:0.65, limit:190, threshold:0.34 },
  { type:'rock', spacing:2.2, margin:0.8, limit:100, threshold:0.30 },
  { type:'log', spacing:3.1, margin:1.3, limit:45, threshold:0.42 },
  { type:'mushroom', spacing:0.9, margin:0.25, limit:320, threshold:0.35 },
  { type:'flower', spacing:0.8, margin:0.25, limit:780, threshold:0.30 }
];
export const FOREST_QUALITY = { leve:0.48, equilibrado:0.74, nitido:1 };

// Poisson disk hierárquico com grade compartilhada e candidatos em anéis.
export function generateForest(seed = MAP_SEED) {
  const rng=randomStream(seed), points=[], grid=new Map(), cell=1.5, reach=4;
  const key=(x,z) => x + ',' + z;
  const fits=(x,z,spacing) => {
    const gx=Math.floor(x/cell), gz=Math.floor(z/cell);
    for (let a=gx-reach;a<=gx+reach;a++) for (let b=gz-reach;b<=gz+reach;b++) {
      const entries=grid.get(key(a,b));
      if (!entries) continue;
      for (const p of entries) if ((p.x-x)**2+(p.z-z)**2 < ((p.spacing+spacing)*0.5)**2) return false;
    }
    return true;
  };
  for (const spec of species) {
    const active=[];
    let count=0;
    const add=(x,z) => {
      // A grade binária fixa as posições apesar de pequenas diferenças de trigonometria.
      x=Math.round(x*1024)/1024; z=Math.round(z*1024)/1024;
      if (forestExcluded(x,z,spec.margin) || !fits(x,z,spec.spacing)) return false;
      const density=forestDensity(x,z,seed);
      if (density < spec.threshold || rng() > Math.min(1,(density-spec.threshold)*3.6)) return false;
      const p={ type:spec.type, x,z, spacing:spec.spacing, scale:0.82+rng()*0.40,
        rotation:rng()*Math.PI*2, variant:Math.floor(rng()*4), tint:0.88+rng()*0.12, rank:rng(),
        blocking:spec.type==='tree', radius:spec.type==='tree' ? 0.55*(0.82)*1.15 : 0 };
      p.radius=p.blocking ? 0.55*p.scale*1.15 : 0;
      points.push(p); active.push(p); count++;
      const k=key(Math.floor(x/cell),Math.floor(z/cell));
      if (!grid.has(k)) grid.set(k,[]);
      grid.get(k).push(p);
      return true;
    };
    // Sementes globais alcançam clareiras desconectadas dos anéis ativos.
    for (let attempt=0; attempt<500 && count<spec.limit; attempt++) add(-56+rng()*112,-214+rng()*174);
    while (active.length && count<spec.limit) {
      const index=Math.floor(rng()*active.length), origin=active[index];
      let found=false;
      for (let k=0;k<12;k++) {
        const angle=rng()*Math.PI*2, distance=spec.spacing*(1+rng());
        if (add(origin.x+Math.cos(angle)*distance,origin.z+Math.sin(angle)*distance)) { found=true; break; }
      }
      if (!found) { active[index]=active[active.length-1]; active.pop(); }
    }
  }
  return points;
}
export function forestVisible(point, mode) {
  // Árvores mantêm a mesma colisão em todos os modos.
  return point.blocking || point.rank < (FOREST_QUALITY[mode] ?? 1);
}
