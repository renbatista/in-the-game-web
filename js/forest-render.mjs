import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { forestVisible } from './forest.mjs';

const palettes = [
  [0x397e40,0x52a64b,0x75c85b], [0x30844c,0x43a65a,0x66bf62],
  [0x498a3b,0x65ad43,0x89ca56], [0x297f52,0x3d9e61,0x64bc64]
];
// Cada peça recebe cor por vértice antes de ser reunida em uma geometria.
function part(geometry, color, x, y, z, sx=1, sy=1, sz=1, rx=0, ry=0, rz=0) {
  const g=geometry.index ? geometry.toNonIndexed() : geometry.clone();
  for (const name of Object.keys(g.attributes)) if (!['position','normal'].includes(name)) g.deleteAttribute(name);
  g.scale(sx,sy,sz); g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(x,y,z);
  g.computeVertexNormals();
  const c=new THREE.Color(color), colors=new Float32Array(g.attributes.position.count*3);
  for (let i=0;i<g.attributes.position.count;i++) {
    const shade=0.91 + ((Math.floor(i/3)*7)%9)*0.011;
    colors[i*3]=c.r*shade; colors[i*3+1]=c.g*shade; colors[i*3+2]=c.b*shade;
  }
  g.setAttribute('color',new THREE.BufferAttribute(colors,3));
  return g;
}
function geometries() {
  const blob=new THREE.DodecahedronGeometry(1,0), trunk=new THREE.CylinderGeometry(0.18,0.32,1,6);
  const cone=new THREE.ConeGeometry(1,1,6);
  const cap=new THREE.SphereGeometry(1,8,3,0,Math.PI*2,0,Math.PI/2);
  const trees=palettes.map(([dark,mid,light],v)=>{
    const lean=(v-1.5)*0.16;
    return mergeGeometries([
      part(trunk,0x704a31,0,1.35,0,1,2.7,1),
      part(blob,dark,0,3.2,0,1.55,1.3,1.55,0,v*0.7),
      part(blob,mid,lean,4.0,0,1.45,1.4,1.45,0,v*0.4),
      part(blob,light,0.95+lean,3.75,0.2,0.86,0.9,0.9),
      part(blob,mid,-0.9,3.5,-0.3,0.9,0.95,0.9)
    ]);
  });
  return {
    tree:trees,
    bush:[mergeGeometries([part(blob,0x3e9146,0,0.45,0,0.85,0.55,0.8),
      part(blob,0x65b84d,0.42,0.57,0.1,0.5,0.45,0.5)])],
    rock:[part(blob,0x858c82,0,0.32,0,0.75,0.5,0.65)],
    log:[mergeGeometries([part(trunk,0x755034,0,0.32,0,1.1,2.0,1.1,0,0,Math.PI/2),
      part(blob,0xb68a53,0.99,0.32,0,0.05,0.3,0.3)])],
    mushroom:[mergeGeometries([part(trunk,0xe5cc94,0,0.24,0,0.6,0.48,0.6),
      part(cap,0xe9824c,0,0.46,0,0.38,0.24,0.38)])],
    flower:[mergeGeometries([part(cone,0x4e9e42,0,0.2,0,0.045,0.4,0.045),
      ...Array.from({length:5},(_,i)=>{
        const a=i*Math.PI*2/5;
        return part(blob,0xf5abcf,Math.sin(a)*0.14,0.43,Math.cos(a)*0.14,0.09,0.075,0.09);
      }),
      part(blob,0xffdc69,0,0.48,0,0.075,0.07,0.075)])]
  };
}

export async function createForestScene(points, parent, heightAt, gradientMap) {
  const shapes=geometries();
  const material=new THREE.MeshToonMaterial({vertexColors:true, gradientMap});
  const chunks=new Map(), meshes=[], dummy=new THREE.Object3D(), tint=new THREE.Color();
  for (const p of points) {
    const variant=p.type==='tree' ? p.variant : 0;
    const key=[Math.floor(p.x/56),Math.floor(p.z/56),p.type,variant].join(',');
    if (!chunks.has(key)) chunks.set(key,[]);
    chunks.get(key).push(p);
  }
  let sliceStart=performance.now();
  for (const [key, items] of chunks) {
    items.sort((a,b)=>a.rank-b.rank);
    const first=items[0], variant=first.type==='tree' ? first.variant : 0;
    const mesh=new THREE.InstancedMesh(shapes[first.type][variant],material,items.length);
    mesh.name='Floresta '+key;
    mesh.castShadow=first.type==='tree'; mesh.receiveShadow=true;
    items.forEach((p,i)=>{
      dummy.position.set(p.x,heightAt(p.x,p.z),p.z);
      dummy.rotation.set(0,p.rotation,0);
      dummy.scale.setScalar(p.scale); dummy.updateMatrix();
      mesh.setMatrixAt(i,dummy.matrix);
      tint.setRGB(p.tint,p.tint,p.tint); mesh.setColorAt(i,tint);
    });
    mesh.instanceMatrix.needsUpdate=true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate=true;
    mesh.computeBoundingSphere();
    parent.add(mesh); meshes.push({mesh,items});
    if (performance.now()-sliceStart>120) {
      await new Promise(resolve=>setTimeout(resolve,0));
      sliceStart=performance.now();
    }
  }
  return {
    setQuality(mode) {
      for (const {mesh,items} of meshes) {
        let count=0;
        for (const p of items) if (forestVisible(p,mode)) count++;
        mesh.count=count;
      }
    },
    meshes
  };
}
