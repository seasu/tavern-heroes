import assert from 'node:assert/strict';
import {N,S,PLACES,venuePos,makeWorld,terrainMesh,waterData,T,curX} from '../src/world.js';
import {VENUES} from '../src/venues.js';
const w=makeWorld(7);
const all=[...Object.keys(VENUES).map(venuePos),...['spawn','gate','city','sea','peak','elephant','tiger','leopard','lion'].map(k=>PLACES[k])];
const pass=(x,z)=>x>=1&&z>=1&&x<N-1&&z<N-1&&w.height(x+.5,z+.5)===4;
let bad=all.filter(([x,z])=>!pass(x,z));assert.deepEqual(bad,[]);
const reach=new Uint8Array(N*N), todo=[PLACES.spawn], at=(x,z)=>z*N+x;
reach[at(...PLACES.spawn)]=1;
for(let i=0;i<todo.length;i++){const [x,z]=todo[i];for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(pass(x+a,z+b)&&!reach[at(x+a,z+b)]){reach[at(x+a,z+b)]=1;todo.push([x+a,z+b]);}}
assert.ok(all.every(([x,z])=>reach[at(x,z)]),'all venues and nodes connected to spawn via flat street');
assert.ok(w.land.reduce((a,b)=>a+b,0)/(N*N)>.9);
assert.ok(w.K.filter(k=>k===T.ROAD).length>100);
let swim=[30,42,72].map(z=>w.kind(curX(z*S),z*S)===T.SEA);
assert.ok(swim.some(Boolean));assert.equal(w.kind(curX(60*S),60*S),T.ROAD);
const mesh=terrainMesh(w);assert.ok(mesh.v.length>10000&&mesh.v.every(Number.isFinite));
const wat=waterData(w);assert.ok(wat.length>0&&wat.every(Number.isFinite));
console.log({N,S,locations:all.length,connected:todo.length,land:w.land.reduce((a,b)=>a+b,0),terrainVertices:mesh.v.length/10,waterVertices:wat.length/3});
