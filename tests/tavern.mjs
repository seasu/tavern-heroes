import assert from 'node:assert/strict';
import {fistResult,clapCount,rpsResult,diceCount,opponentHandStyle,taiwanFist,rhythm369,liarDice,rockPaper} from '../src/games/tavern.js';
import {VENUES, GEO_READY, applyVenue} from '../src/venues.js';
for(let a=0;a<=5;a++)for(let b=0;b<=5;b++)for(let x=0;x<=10;x++)for(let y=0;y<=10;y++){
 assert.equal(fistResult(a,x,b,y),(x===a+b?1:0)-(y===a+b?1:0));
}
assert.deepEqual([1,3,6,9,23,33,69,100].map(clapCount),[0,1,1,1,1,2,2,0]);
for(let a=0;a<3;a++)for(let b=0;b<3;b++)assert.equal(rpsResult(a,b),a===b?0:(a+2)%3===b?1:-1);
assert.equal(diceCount([1,2,2,4,2],[2,2,1,3,5],2),5);
assert.equal(Object.keys(VENUES).length,23); assert.equal(new Set(Object.values(VENUES).map(v=>v.id)).size,23);
assert.equal(GEO_READY,true);assert.equal(applyVenue({id:'huashan'}).name,'Twilight');
assert.equal(applyVenue({id:'huashan'}).lat,25.03294);
for (const v of Object.values(VENUES).slice(0,15)) { assert.ok(v.lat>25 && v.lat<25.2 && v.lng>121.45 && v.lng<121.62); assert.ok(v.geoSource); }
// Canvas contract and opening controls for each 4 variants at portrait and landscape sizes
const no=()=>{},g=new Proxy({}, {get:()=>no,set:()=>true});
for(const area of [{x:16,y:170,w:328,h:394},{x:320,y:56,w:470,h:280}]){
 for(const fn of [taiwanFist,rhythm369,liarDice,rockPaper]){
  let info='',pur=0, lost=false, modal=null;
  const api={g,t:(k,v)=>k==='tavernScore'?('勝 '+v.w):k,lay:{area,gx:5,gy:10},info:s=>{info=s},get pur(){return pur},add:n=>{pur+=n},sfx:{hit:no},rr:no,shoot:no,buzz:no,hurt:no,roundResult:(title,body,button,done)=>{modal={title,body,button,done}},lose:()=>{lost=true}};
  const game=fn(api,{star:1,ease:0});assert.match(info,/勝 0/);game.draw();game.tick(.1);game.down(area.x+area.w/2,area.y+area.h-20);game.draw(); assert.equal(lost,false);
  if(modal){game.tick(110);assert.equal(lost,false,'modal pauses clock');modal.done();}
  game.tick(110);game.tick(110);assert.equal(lost,true,fn.key+' timeout');
 }
}
console.log('PASS: 4356 fist combinations, rhythm, RPS, dice, 23 venue records, eight canvas module smoke runs');

// Jug follows the existing arm pose; only player and character preview have a realm look.
import { drawAvatar2, LIU2, pickupJugMesh } from '../src/avatar2.js';
let draws=0; const rr={cube:{},draw(){draws++;}};
const a={phase:0,move:0,air:false,swim:false,t:0};
drawAvatar2(rr,LIU2,0,0,0,0,a,0,{});const npcDraws=draws;
draws=0;drawAvatar2(rr,LIU2,0,0,0,0,a,0,{realm:0});assert.equal(draws-npcDraws,16);
console.log('PASS hand-held ceramic jug, player only');

const jugMesh=pickupJugMesh();assert.ok(jugMesh.v.length>0);assert.ok(jugMesh.v.every(Number.isFinite));
console.log('PASS shared collectible jug mesh');

// Deterministic fist: pick 0 fingers, then guess 0; NPC also chooses 0 and calls 0 => draw.
const prevRandom=Math.random; Math.random=()=>0;
try {
 const area={x:16,y:170,w:328,h:500};let modal=null,miss=0,progress=0;
 const A={g,t:(k,v)=>k+(v?.n!=null?' '+v.n:''),lay:{area,gx:5,gy:10},info:no,add:n=>{progress+=n},sfx:{hit:no},rr:no,shoot:no,buzz:no,hurt:()=>miss++,lose:()=>{throw Error('unexpected lose')},roundResult:(title,body,button,done)=>{modal={title,body,button,done}}};
 const game=taiwanFist(A,{star:1,ease:0});
 // First control in the first row at both selection steps.
 const first=()=>{const r=game.controlRects()[0];game.down(r.x+r.w/2,r.y+r.h/2);};first();first();
 assert.equal(modal?.title,'tavernTie');assert.match(modal.body,/tavernTotal 0/);assert.equal(modal.button,'tavernContinue');
 const before=modal;game.tick(500);first();assert.equal(modal,before);assert.equal(progress,0);assert.equal(miss,0);
 modal.done();modal=null;first();first();assert.equal(modal?.title,'tavernTie');
 console.log('PASS result remains until Continue; controls cannot accept input while result is shown');
}finally{Math.random=prevRandom;}

const pawnIds=['elephant','tiger','leopard','lion','city','sea','peak','boss','wufenpu','cihcheng','xinzhuang','wanhua','baoan','zaichun','shipai'];
assert.equal(new Set(pawnIds.map(id=>JSON.stringify(opponentHandStyle(id)))).size,15);
const angles=[];const gg=new Proxy({}, {get:(_,k)=>k==='rotate'?(a=>angles.push(a)):no,set:()=>true});
const aa={g:gg,t:k=>k,node:()=>({id:'elephant'}),lay:{area:{x:16,y:350,w:358,h:482}},info:no,rr:no,roundResult:no};
taiwanFist(aa,{star:1,ease:0}).draw();assert.ok(angles.includes(Math.PI),'opponent palm rotates toward the player');
console.log('PASS 15 character-specific palms and opponent-facing rotation');
