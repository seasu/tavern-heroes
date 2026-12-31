// 台北街區遊戲地圖：真實酒館相對方位＋風格化街廓，非實地道路導航。
import { Builder } from './gl.js';
import { rng, hex, smooth, clamp } from './math.js';
import { VENUES } from './venues.js';

// 島的尺寸倍率：邏輯座標（原本 128 格的島）乘上 S；?scale=1~4 可調，預設 3 倍
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const S = Math.max(1, Math.min(4, +(Q && Q.get('scale')) || 3));
const HS = 1 + (S - 1) * 0.5;
const sc = v => Math.round(v * S);
export const N = sc(128), WATER = 2.5;
const BLOCK = 14;
// 北上東右，實際酒館相對位置投影到可步行的遊戲座標；街道與建物是風格化重現，不是導航。
const project = (lat,lng) => [sc(10 + (lng-121.518)/.048*97), sc(10 + (25.086-lat)/.069*106)];
const shift = { huashan:[-3,-1], shandao:[4,-4], guanghua:[5,4], baoan:[4,2], shipai:[-4,-3], wufenpu:[-2,0], sunmoon:[2,0], taroko:[-3,4] };
const backup = { turtle:[81,45], kuroshio:[79,101], yushan:[46,66], alishan:[29,55] };
export function venuePos(id) {
  const v=VENUES[id], o=shift[id]||[0,0];
  if (Number.isFinite(v?.lat)&&Number.isFinite(v?.lng)){
    const [x,z]=project(v.lat,v.lng); return [clamp(x+sc(o[0]),sc(6),sc(108)),clamp(z+sc(o[1]),sc(6),sc(122))];
  }
  return (backup[id]||[60,64]).map(sc);
}
const V = venuePos;
// 保留水流／游泳與船槳機制：東側狹長河道與三座平坦車行橋。
export const CURRENT={x:sc(116),half:sc(3.1),speed:7*Math.sqrt(S)};
export const curX = z => CURRENT.x + 3*Math.sin(z*0.05);
const bridges=[24,60,95].map(sc);
export const PLACES = {
  spawn:[V('venue')[0]+sc(3),V('venue')[1]+sc(5)], gate:V('venue'),
  city:V('station'), sea:V('guanghua'), peak:V('controlyuan'),
  tiger:V('qidong'), leopard:V('jinan'), lion:V('shandao'), elephant:V('huashan'),
  lake:V('sunmoon'), shenmu:V('alishan'), gorge:V('taroko')[1],
  tower:project(25.03396,121.56447), arena:project(25.05118,121.54925),
  wheel:project(25.08318,121.55731),
};
// 地塊種類
export const T = { SEA: 0, SAND: 1, GRASS: 2, FOREST: 3, ROCK: 4, ROAD: 5, STONE: 6, BUILDING: 7, TOWER: 8, PARK: 9, MARBLE: 10 };
const TOP = {
  [T.SEA]: hex('#c9b98c'), [T.SAND]: hex('#ecdcaa'), [T.GRASS]: hex('#6cc04f'), [T.FOREST]: hex('#4f9e45'),
  [T.ROCK]: hex('#9aa2a8'), [T.ROAD]: hex('#5c6470'), [T.STONE]: hex('#c8c3b6'), [T.BUILDING]: hex('#d9dee4'),
  [T.TOWER]: hex('#6fa8a0'), [T.PARK]: hex('#79c95a'), [T.MARBLE]: hex('#e9e6dc'),
};
// 風格化台北街景：每個街廓以固定雜湊選建築種別，完全不改地形／碰撞 RNG。
const ARC = [
  null,
  {name:'brick', wall:'#a76f63', roof:'#67453d', trim:'#e5c4a0', glass:'#d4a668', glow:'#ffdc9c', sign:'#ba5743'},
  {name:'lane', wall:'#cfbba1', roof:'#725951', trim:'#f5dfb7', glass:'#315969', glow:'#eed39a', sign:'#2d7c72'},
  {name:'apartment', wall:'#a5b1b5', roof:'#687986', trim:'#d6e0de', glass:'#4b6e81', glow:'#e8cba2', sign:'#ab6b55'},
  {name:'bistro', wall:'#647f8e', roof:'#2b4d5e', trim:'#d2b78d', glass:'#315065', glow:'#eec785', sign:'#b06d38'},
  {name:'market', wall:'#c8a580', roof:'#69505a', trim:'#eed3af', glass:'#425b69', glow:'#f7c15e', sign:'#ab4e4a'},
  {name:'glass', wall:'#577f93', roof:'#354e69', trim:'#92b6c6', glass:'#91c6d8', glow:'#f3d49e', sign:'#527e95'},
].map(o=>o&&Object.fromEntries(Object.entries(o).map(([k,v])=>[k,k==='name'?v:hex(v)])));
const archHash=(x,z)=>((x*73856093)^(z*19349663))>>>0;
const DIRT = hex('#8d6a47'), DIRT2 = hex('#7b5b3c');

export function makeWorld(seed=7) {
  const H=new Int16Array(N*N), K=new Uint8Array(N*N), land=new Uint8Array(N*N);
  const id=(x,z)=>z*N+x, R=rng(seed+11), lots=[], shops=[], buildings=[], arch=new Uint8Array(N*N);
  const base=4, C0=[0,0];
  const spots=Object.keys(VENUES).map(venuePos);
  const plazas=[...spots,PLACES.spawn,PLACES.gate];
  const landmarks=[PLACES.tower,PLACES.arena,PLACES.wheel];
  const close=(x,z,points,r)=>points.some(([px,pz])=>Math.hypot(x-px,z-pz)<r);
  const road=(x,z)=> x%BLOCK<2||z%BLOCK<2;
  // 全部可走的都市地塊，只有東側水路低於地面。橋面與街道同高。
  for(let z=0;z<N;z++)for(let x=0;x<N;x++){
    const i=id(x,z), river=Math.abs(x-curX(z))<CURRENT.half, bridge=bridges.some(b=>Math.abs(z-b)<=Math.max(2,sc(.8)));
    if(river&&!bridge){H[i]=0;K[i]=T.SEA;continue;}
    H[i]=base;land[i]=1;K[i]=road(x,z)||bridge&&river?T.ROAD:T.STONE;
    if(Math.abs(x-curX(z))<CURRENT.half+sc(3)&&!bridge&&!river&&!road(x,z))K[i]=T.PARK;
  }
  // 公園與廣場保留所有關卡入口、收集點和路線的開放空間。
  const r=Math.max(4,sc(1.5));
  for(const [px,pz] of plazas)for(let z=Math.max(2,pz-r);z<=Math.min(N-3,pz+r);z++)for(let x=Math.max(2,px-r);x<=Math.min(N-3,px+r);x++){
    if(Math.hypot(x-px,z-pz)>r)continue;const i=id(x,z);H[i]=base;land[i]=1;K[i]=T.STONE;
  }
  // 大街與小巷；中山區店屋較低、信義商圈高樓較密，空間與街道全為風格化。
  for(let lz=2;lz+BLOCK-2<N;lz+=BLOCK)for(let lx=2;lx+BLOCK-2<N;lx+=BLOCK){
    const x=lx+6,z=lz+6;
    if(close(x,z,plazas,r+7)||close(x,z,landmarks,sc(4)+7)||Math.abs(x-curX(z))<CURRENT.half+9)continue;
    lots.push([lx,lz]);
    const park=R()<.18, downtown=x>sc(72)&&z>sc(65), old=x<sc(55);
    if(park){for(let zz=lz;zz<lz+BLOCK-2;zz++)for(let xx=lx;xx<lx+BLOCK-2;xx++)if(K[id(xx,zz)]===T.STONE)K[id(xx,zz)]=T.PARK;continue;}
    // 小而密的巷弄店屋，信義區用較窄高樓形成天際線；寬度與高度限制網格開銷。
    const w=old?6:5+Math.floor(R()*3),d=old?4:5+Math.floor(R()*3), bx=lx+2,bz=lz+2;
    const h=base+(downtown?9+Math.floor(R()*10):old?3+Math.floor(R()*3):4+Math.floor(R()*6));
    const hv=archHash(lx,lz), shop=old||R()<.35, tavern=close(x,z,plazas,r+18);
    const style=old?[1,2,5][hv%3]:downtown?[3,4,6][hv%3]:[1,2,3,4,5][hv%5];
    for(let zz=bz;zz<bz+d;zz++)for(let xx=bx;xx<bx+w;xx++){const i=id(xx,zz);H[i]=h;K[i]=T.BUILDING;arch[i]=style;}
    if(shop)shops.push({x:bx,z:bz+d,w,h,hood:old});
    buildings.push({x:bx,z:bz,w,d,h,style,shop:shop||tavern,tavern,hash:hv});
  }
  const reserve=(pos,kind,w,d,h)=>{
    const [cx,cz]=pos;
    for(let z=cz-Math.floor(d/2);z<cz-Math.floor(d/2)+d;z++)for(let x=cx-Math.floor(w/2);x<cx-Math.floor(w/2)+w;x++){
      const i=id(x,z); if(x<1||z<1||x>=N-1||z>=N-1||close(x,z,plazas,r+1))continue;
      land[i]=1;H[i]=h;K[i]=kind;
    }
  };
  // 已知代表地標：台北101、台北小巨蛋、美麗華百樂園（造型與尺寸為遊戲化）。
  reserve(PLACES.tower,T.TOWER,5,5,base+5);
  reserve(PLACES.tower,T.TOWER,3,3,base+Math.round(23*HS));
  reserve(PLACES.arena,T.BUILDING,9,7,base+5);
  reserve(PLACES.wheel,T.BUILDING,8,5,base+4);
  const trees=[], TR=rng(seed+5);
  for(let z=2;z<N-2;z++)for(let x=2;x<N-2;x++)if(K[id(x,z)]===T.PARK&&TR()<.025/S&&!close(x,z,plazas,r+1))trees.push([x,z,H[id(x,z)],0]);
  const world={H,K,land,arch,buildings,trees,towerTop:base+Math.round(23*HS),tower:[PLACES.tower[0]-2,PLACES.tower[1]-2],lots,tip:venuePos('kenting'),gorge:venuePos('taroko'),road0:C0,shops};
  world.height=(x,z)=>{const a=Math.floor(x),b=Math.floor(z);return a<0||b<0||a>=N||b>=N?0:H[id(a,b)];};
  world.kind=(x,z)=>{const a=Math.floor(x),b=Math.floor(z);return a<0||b<0||a>=N||b>=N?T.SEA:K[id(a,b)];};
  world.current=(x,z)=>{
    const d=Math.abs(x-curX(z)),s=world.kind(x,z)===T.SEA?1-smooth(CURRENT.half-1.2,CURRENT.half+.6,d):0;
    return[(curX(z)-x)*.25*s,-CURRENT.speed*s,s];
  };
  return world;
}

// 地形網格：只畫看得到的面
export function terrainMesh(w) {
  const b = new Builder(), { H, K, arch } = w, [rx0, rz0] = w.road0;
  const win = hex('#9fd3f0'), wall = hex('#e6eaef'), wall2 = hex('#c9d1da'), towerWin = hex('#5d8f8a'), towerWall = hex('#7fb5ad'), rock = hex('#8a9096'), mark = hex('#d8d8c8');
  // 頂面：同一排相同高度、顏色的格子合併成一個長條（棋盤深淺改在 shader 依世界座標畫）
  const topOf = (x, z) => { const i=z*N+x,k=K[i]; if(arch[i])return ARC[arch[i]].roof; return k === T.ROAD && ((x - rx0) % BLOCK === 0) !== ((z - rz0) % BLOCK === 0) && ((x + z) % 3 === 0) ? mark : TOP[k]; };
  for (let z = 0; z < N; z++) {
    let x = 0;
    while (x < N) {
      const h = H[z * N + x], c = topOf(x, z); let x1 = x + 1;
      while (x1 < N && H[z * N + x1] === h && topOf(x1, z) === c) x1++;
      b.quad([x, h, z], [x, h, z + 1], [x1, h, z + 1], [x1, h, z], [0, 1, 0], c, 0);
      x = x1;
    }
  }
  // 側面：泥土、岩石一面一個長條，分層深淺在 shader 畫（e = -1 代表要畫分層）；大樓窗戶與大理石維持逐格
  const ROCKY = Math.round(3 + 9 * (1 + (S - 1) * 0.5));
  const nb = [[1, 0, 4], [-1, 0, 8], [0, 1, 16], [0, -1, 32]];
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
    const i = z * N + x, h = H[i], k = K[i], top = TOP[k];
    for (const [ox, oz, f] of nb) {
      const xx = x + ox, zz = z + oz;
      const nh = xx < 0 || zz < 0 || xx >= N || zz >= N ? -4 : H[zz * N + xx];
      if (nh >= h) continue;
      if (k === T.BUILDING || k === T.TOWER || k === T.MARBLE) {
        // 同一面牆的相鄰格合併成長窗帶；保持原來窗格層次，避免城市放大耗盡手機網格。
        const same=(cx,cz)=>{
          if(cx<0||cz<0||cx>=N||cz>=N)return false;
          if(H[cz*N+cx]!==h||K[cz*N+cx]!==k||arch[cz*N+cx]!==arch[i])return false;
          const nx=cx+ox,nz=cz+oz;
          const other=nx<0||nz<0||nx>=N||nz>=N?-4:H[nz*N+nx];
          return other===nh;
        };
        const sx=oz?1:0,sz=ox?1:0;
        if(same(x-sx,z-sz))continue;
        let span=1;while(same(x+sx*span,z+sz*span))span++;
        // 個別建築立面的窗／門／屋簷改用外層乾淨細節，基底只畫一面，減少頂點成本。
        if(arch[i]){
          b.box(x,nh,z,sx?span:1,h-nh,sz?span:1,ARC[arch[i]].wall,0,f);
          continue;
        }
        for (let y = nh; y < h; y++) {
          let c, e = 0;
          if (k === T.MARBLE) c = (y % 3 === 1) ? hex('#b9b6ad') : hex('#ebe8df');
          else {
            const winRow = y > 4 && (y % 2 === 1), tw = k === T.TOWER;
            c = winRow ? (tw ? towerWin : win) : (tw ? towerWall : (((x * 7 + z * 3) & 1) ? wall : wall2));
            e = winRow ? 0.25 : 0;
          }
          b.box(x,y,z,sx?span:1,1,sz?span:1,c,e,f);
        }
        continue;
      }
      let y1 = h;
      if (k !== T.SEA && k !== T.ROCK && k !== T.ROAD && k !== T.STONE) { b.box(x, h - 1, z, 1, 1, 1, top.map(v => v * 0.85), 0, f); y1 = h - 1; }
      if (y1 <= nh) continue;
      const ry = k === T.ROCK ? nh : Math.max(nh, Math.min(y1, ROCKY));
      if (ry > nh) b.box(x, nh, z, 1, ry - nh, 1, DIRT, -1, f);
      if (y1 > ry) b.box(x, ry, z, 1, y1 - ry, 1, rock, -1, f);
    }
  }
  // 樹：樹幹＋兩層方塊樹冠
  for (const [x, z, h, big] of w.trees) {
    const th = big ? 2 : 1.5;
    b.box(x + 0.35, h, z + 0.35, 0.3, th, 0.3, hex('#7a5131'));
    const g1 = big ? hex('#2f8445') : hex('#4aa84a'), g2 = big ? hex('#3f9a52') : hex('#62bd55');
    b.box(x - 0.1, h + th, z - 0.1, 1.2, 0.9, 1.2, g1);
    b.box(x + 0.15, h + th + 0.9, z + 0.15, 0.7, 0.6, 0.7, g2);
  }
  // 台北風格化立面：老屋洗石子／紅磚、街屋遮雨棚、玻璃商辦、屋頂水塔、路口酒館暖光。
  // 只在建築外側畫可見面或小裝飾，建物與街道碰撞完全沿用原 H/K。
  for(const house of w.buildings){
    const {x,z,w:ww,d,h,style,shop,tavern,hash}=house, c=ARC[style],front=z+d;
    const glass=style===6, low=style===1||style===2||style===5, ornate=shop&&tavern;
    // 立面面板工具：各面可被走動視角看見，薄片不擋路。
    const face=(side,u,y,width,height,col,e=0,depth=.045)=>{
      if(side===0)b.box(x+u,y,front+.025,width,height,depth,col,e,16);
      if(side===1)b.box(x+u,y,z-.025-depth,width,height,depth,col,e,32);
      if(side===2)b.box(x+ww+.025,y,z+u,depth,height,width,col,e,4);
      if(side===3)b.box(x-.025-depth,y,z+u,depth,height,width,col,e,8);
    };
    for(let side=0;side<4;side++){
      const span=side<2?ww:d;
      face(side,.10,4.24,span-.2,.18,c.trim);
      face(side,.06,h-.30,span-.12,.22,c.trim);
      // 直向轉角牆框、樓層窗格與間隔：每棟風格維持自身色調，不再四面全是同色窗帶。
      face(side,.12,4.6,.18,Math.max(.2,h-4.9),c.trim);
      face(side,span-.30,4.6,.18,Math.max(.2,h-4.9),c.trim);
      const n=side===0?(glass?3:2):glass?2:1, gap=.30, segment=(span-.9)/n;
      for(let y=low?5.7:6.0, floor=0;y+.65<h-.38;y+=glass?2.5:2.1,floor++){
        const by=h-y<1.15?.53:.88, lit=(hash+floor*7+side*3)%5===0;
        for(let j=0;j<n;j++){
          const ux=.45+j*segment, wi=segment-gap;
          if(side===0||glass||side===2&&ornate)face(side,ux-.06,y-.07,wi+.12,by+.14,c.trim);
          face(side,ux,y,wi,by,lit?c.glow:c.glass,lit?.62:glass?.17:.08);
          if(side===0&&low)face(side,ux+wi*.46,y,.08,by,c.trim);
        }
        if(side===0||glass)face(side,.32,y-.30,span-.64,.12,c.trim);
      }
    }
    if(shop){
      // 可見的櫃檯、暖黃窗格、細長霓虹招牌與有厚度的騎樓棚。
      b.box(x+.12,4.12,front+.02,ww-.24,1.64,.065,c.glass,.05,16);
      b.box(x+.40,4.15,front+.08,1.25,1.48,.07,hex('#263d50'),.05,16);
      b.box(x+.55,5.19,front+.16,.62,.30,.06,c.glow,.65,16);
      b.box(x+2.05,4.75,front+.10,Math.max(1,ww-2.40),.79,.075,c.glow,.65,16);
      b.box(x+2.12,4.75,front+.19,.09,.79,.03,c.roof,0,16);
      b.box(x,5.82,front-.08,ww,.20,.46,c.sign,.1,1|16|4|8);
      // 簡化多色垂直霓虹板：圖形標誌而非假裝是真實品牌。
      b.box(x+.22,6.10,front+.18,Math.min(ww-.45,1.42),.43,.10,c.sign,.20,1|16|4|8);
      b.box(x+.36,6.23,front+.30,.42,.12,.04,c.glow,.95,16);
      b.box(x+.86,6.23,front+.30,.42,.12,.04,c.glow,.95,16);
      if(ornate&&h>7){
        b.box(x+ww-.78,6.05,front+.20,.48,1.22,.17,c.sign,.10,1|16|4|8);
        for(let t=0;t<3;t++)b.box(x+ww-.67,6.22+t*.30,front+.39,.25,.11,.045,c.glow,.9,16);
        b.box(x+.55,5.55,front+.34,.22,.24,.22,c.glow,.9);
        b.box(x+ww-.72,5.55,front+.34,.22,.24,.22,c.glow,.9);
      }
    }
    // 每種建築有不同輪廓：老街層疊瓦屋、玻璃商辦冠帽、一般公寓女兒牆／水箱。
    if(low){
      for(let t=0;t<3;t++)b.box(x+.12+t*.50,h+t*.18,z+.10+t*.42,ww-.24-t, .19,d-.2-t*.84,c.roof,0,1|4|8|16|32);
      b.box(x+.35,h-.13,z+.3,ww-.7,.12,d-.6,c.trim,0,1|4|8|16|32);
    }else if(glass){
      b.box(x+.18,h,z+.18,ww-.36,.36,d-.36,c.trim,0,1|4|8|16|32);
      b.box(x+ww*.28,h+.36,z+d*.27,ww*.44,.64,d*.46,c.roof,0,1|4|8|16|32);
      if(hash%3===0)b.box(x+ww*.48,h+1,z+d*.48,.19,.85,.19,c.trim,.1);
    }else{
      b.box(x+.08,h,z+.08,ww-.16,.25,.17,c.trim,0,1|4|8|16|32);
      b.box(x+.08,h,front-.25,ww-.16,.25,.17,c.trim,0,1|4|8|16|32);
      b.box(x+.08,h,z+.22,.17,.25,d-.44,c.trim,0,1|4|8|16|32);
      b.box(x+ww-.25,h,z+.22,.17,.25,d-.44,c.trim,0,1|4|8|16|32);
      if(hash%2===0)b.box(x+ww-.95,h,z+.6,.62,.68,.62,c.roof,0,1|4|8|16|32);
    }
  }
  // 台北101的八節竹節剪影：青綠玻璃、層疊挑檐、細長尖塔。
  const [tx,tz]=PLACES.tower, y=w.towerTop;
  for(let i=0;i<8;i++){
    const q=5.35-i*.22, yy=9+i*(y-9)/8, h=(y-9)/8;
    b.box(tx-q/2+.30,yy,tz-q/2+.30,q-.60,h-.22,q-.60,hex('#4b8986'),.06);
    b.box(tx-q/2,yy+h-.30,tz-q/2,q,.30,q,hex('#77ae9d'),.19);
    b.box(tx-q/2+.16,yy+.20,tz-q/2+.16,q-.32,.22,q-.32,hex('#acd8c5'),.35);
  }
  b.box(tx-1.45,y,tz-1.45,2.9,1.8,2.9,hex('#7fb5ad'));
  b.box(tx-.85,y+1.8,tz-.85,1.7,1.5,1.7,hex('#6fa8a0'));
  b.box(tx-.16,y+3.3,tz-.16,.32,4,.32,hex('#e8eef3'),.6);
  // 台北小巨蛋：橢圓階梯拱頂，銀灰屋面與青色玻璃長窗。
  const [ax,az]=PLACES.arena;
  for(let i=0;i<3;i++)b.box(ax-4.8+i*.65,9+i*.85,az-3.6+i*.5,9.6-i*1.3,.85,7.2-i,hex(i%2?'#c2ccd4':'#ecefed'));
  b.box(ax-3.8,6,az+3.55,7.6,1.1,.07,hex('#79c3df'),.3);
  // 大直美麗華百米摩天輪的方塊化環形輪廓，保留夜間暖色車廂。
  const [fx,fz]=PLACES.wheel, fy=14, rr=6;
  b.box(fx-.55,8,fz-.3,.35,7,.6,hex('#b5d2d8'));
  b.box(fx+.2,8,fz-.3,.35,7,.6,hex('#b5d2d8'));
  for(let i=0;i<48;i++){
    const an=i/48*Math.PI*2, x=fx+Math.cos(an)*rr,y=fy+Math.sin(an)*rr;
    b.box(x-.25,y-.25,fz-.25,.5,.5,.5,hex('#76cbd4'),.38);
    if(i%4===0)b.box(x-.42,y-.6,fz-.5,.84,.75,1,hex(i%8?'#e5be76':'#c77f86'),.25);
    for(let j=1;j<6&&i%6===0;j++)b.box(fx+Math.cos(an)*j-.12,fy+Math.sin(an)*j-.12,fz-.12,.24,.24,.24,hex('#9dbcc8'));
  }
  return b;
}

// 水面網格：每個頂點存水深，用來畫淺水與浪花
export function waterData(w) {
  const out=[], step=2;
  // 只繪河道；原本全島外的海面移除，避免城市像一座浮在水中的島。
  const depth=(x,z)=> x<0||z<0||x>=N||z>=N?2:WATER-w.height(x,z);
  for(let z=0;z<N;z+=step)for(let x=Math.max(0,Math.floor(CURRENT.x-CURRENT.half-8));x<Math.min(N,CURRENT.x+CURRENT.half+8);x+=step) {
    const X=x+step,Z=Math.min(N,z+step);
    for(const [px,pz] of [[x,z],[x,Z],[X,Z],[x,z],[X,Z],[X,z]])out.push(px,pz,depth(px,pz));
  }
  return new Float32Array(out);
}

// 靈界浮島（啟流後從雲下升起）
export function floatMesh() {
  const b = new Builder(), R = rng(99);
  const isles = [[30, 44, 30], [100, 26, 34], [96, 104, 28], [24, 100, 36], [64, 8, 40]].map(([x, z, y]) => [x * S, z * S, y * (1 + (S - 1) * 0.5)]);
  for (const [ix, iz, iy] of isles) {
    const r = 3 + R() * 2;
    for (let z = -6; z <= 6; z++) for (let x = -6; x <= 6; x++) {
      const d = Math.hypot(x, z); if (d > r) continue;
      const depth = Math.floor((r - d) * 1.3) + 1;
      b.box(ix + x, iy - depth, iz + z, 1, depth, 1, hex('#6a5a4a'), 0, 62);
      b.box(ix + x, iy - 0.001, iz + z, 1, 0.001, 1, hex('#7dd3a8'), 0.15, 1);
      b.box(ix + x + 0.3, iy - depth - 0.4, iz + z + 0.3, 0.4, 0.4, 0.4, hex('#ffd98a'), 1, 63);
    }
    // 小亭
    b.box(ix - 1, iy, iz - 1, 0.4, 2.4, 0.4, hex('#b9483c')); b.box(ix + 1.6, iy, iz - 1, 0.4, 2.4, 0.4, hex('#b9483c'));
    b.box(ix - 1, iy, iz + 1.6, 0.4, 2.4, 0.4, hex('#b9483c')); b.box(ix + 1.6, iy, iz + 1.6, 0.4, 2.4, 0.4, hex('#b9483c'));
    b.box(ix - 1.6, iy + 2.4, iz - 1.6, 3.8, 0.4, 3.8, hex('#2f4f6f')); b.box(ix - 0.9, iy + 2.8, iz - 0.9, 2.4, 0.5, 2.4, hex('#2f4f6f'));
    b.box(ix + 0.1, iy + 3.3, iz + 0.1, 0.4, 0.5, 0.4, hex('#ffd98a'), 1);
  }
  return b;
}

// 四獸山的方塊神獸雕像（朝 -z 也就是北方）
export function beastMesh(kind) {
  const b = new Builder(), C = c => hex(c);
  const body = { tiger: '#e8923a', leopard: '#e9c25a', lion: '#d9a35f', elephant: '#9aa3ad' }[kind];
  const dark = { tiger: '#2a1f18', leopard: '#5a3d1e', lion: '#8a4f22', elephant: '#7d8590' }[kind];
  const big = kind === 'elephant' ? 1.25 : 1;
  const k = big;
  b.box(-0.5 * k, 0.6 * k, -0.9 * k, 1.0 * k, 0.8 * k, 1.8 * k, C(body));                      // 身體
  for (const [x, z] of [[-0.45, -0.75], [0.15, -0.75], [-0.45, 0.45], [0.15, 0.45]]) b.box(x * k, 0, z * k, 0.3 * k, 0.65 * k, 0.3 * k, C(body));
  b.box(-0.4 * k, 1.0 * k, -1.5 * k, 0.8 * k, 0.75 * k, 0.75 * k, C(body));                    // 頭
  b.box(-0.25 * k, 1.12 * k, -1.52 * k, 0.12 * k, 0.12 * k, 0.02, C('#1a1a1a'));
  b.box(0.13 * k, 1.12 * k, -1.52 * k, 0.12 * k, 0.12 * k, 0.02, C('#1a1a1a'));
  if (kind === 'tiger') for (let i = 0; i < 4; i++) b.box(-0.52, 0.75 + (i % 2) * 0.2, -0.7 + i * 0.4, 1.04, 0.12, 0.14, C(dark));
  if (kind === 'leopard') for (const [x, y, z] of [[-0.52, 1.1, -0.5], [-0.52, 0.85, 0.1], [0.42, 1.0, -0.2], [0.42, 0.8, 0.5], [-0.2, 1.41, 0.3], [0.1, 1.41, -0.4]]) b.box(x, y, z, 0.12, 0.14, 0.14, C(dark));
  if (kind === 'lion') { b.box(-0.6, 0.85, -1.35, 1.2, 1.1, 0.4, C(dark)); b.box(-0.08, 0.9, 0.85, 0.16, 0.16, 0.5, C(dark)); }
  if (kind === 'elephant') {
    b.box(-0.12 * k, 0.35 * k, -1.85 * k, 0.24 * k, 0.75 * k, 0.24 * k, C(body));                // 象鼻
    b.box(-0.75 * k, 0.95 * k, -1.35 * k, 0.3 * k, 0.65 * k, 0.1 * k, C(dark)); b.box(0.45 * k, 0.95 * k, -1.35 * k, 0.3 * k, 0.65 * k, 0.1 * k, C(dark));
    b.box(-0.3 * k, 0.5 * k, -1.75 * k, 0.08, 0.08, 0.3, C('#f4f1e8')); b.box(0.22 * k, 0.5 * k, -1.75 * k, 0.08, 0.08, 0.3, C('#f4f1e8'));
  }
  if (kind !== 'lion' && kind !== 'elephant') b.box(-0.07, 1.05, 0.85, 0.14, 0.14, 0.6, C(body));
  if (kind === 'tiger' || kind === 'leopard') { b.box(-0.38, 1.75, -1.3, 0.16, 0.16, 0.12, C(body)); b.box(0.22, 1.75, -1.3, 0.16, 0.16, 0.12, C(body)); }
  return b;
}

// 第一章終極 BOSS 濁淵（設計圖：ocean-flow-origin/character-ref/beasts/board-boss.png）
// 四獸影子揉成的巨獸：象鼻與裂開的玉牙、獅的捲鬃、虎紋前腳、豹斑後腳、胸口黯淡的洋流羅盤，身上有洋紅色裂光
// 頭朝 -z；大約 2 寬、2.8 高、3.2 長
export function bossMesh() {
  const b = new Builder(), C = c => hex(c);
  const ink = C('#5b4683'), deep = C('#3b2c58'), mane = C('#46345f'), curl = C('#614c8c'), stripe = C('#1c1430');
  const mag = C('#e04cff'), jade = C('#7fcf9f'), jadeD = C('#5aa57c'), gold = C('#c9a14a'), smoke = C('#4a4152');
  // 四隻腳：前腳虎紋、後腳豹斑
  for (const x of [-0.75, 0.3]) {
    b.box(x, 0, -1.0, 0.45, 1.0, 0.45, ink); b.box(x - 0.03, 0, -1.03, 0.51, 0.16, 0.51, deep);
    for (const y of [0.3, 0.55, 0.8]) b.box(x - 0.01, y, -1.01, 0.47, 0.07, 0.47, stripe);
    b.box(x, 0, 0.55, 0.45, 1.0, 0.45, ink); b.box(x - 0.03, 0, 0.52, 0.51, 0.16, 0.51, deep);
    for (const [dx, y, dz] of [[-0.01, 0.35, 0.65], [-0.01, 0.65, 0.78], [0.45, 0.45, 0.72], [0.45, 0.78, 0.6], [0.15, 0.55, 1.0]]) b.box(x + dx, y, dz, 0.02 + (dx === 0.15 ? 0.12 : 0), 0.13, dx === 0.15 ? 0.02 : 0.13, stripe);
  }
  // 身體＋背上的方塊
  b.box(-0.85, 0.95, -1.15, 1.7, 1.15, 2.25, ink);
  b.box(-0.7, 2.1, -0.6, 1.4, 0.3, 1.5, deep);
  b.box(-0.45, 2.4, -0.2, 0.6, 0.25, 0.7, deep);
  // 洋紅裂光（兩側）
  for (const sx of [-0.87, 0.85]) {
    b.box(sx, 1.15, -0.6, 0.02, 0.08, 1.2, mag, 1); b.box(sx, 1.15, 0.2, 0.02, 0.7, 0.08, mag, 1);
    b.box(sx, 1.55, -0.9, 0.02, 0.45, 0.08, mag, 1); b.box(sx, 1.85, -0.3, 0.02, 0.08, 0.8, mag, 1);
  }
  // 黯淡的洋流羅盤（兩側胸口）
  for (const sx of [-0.9, 0.86]) { b.box(sx, 1.25, -0.95, 0.04, 0.5, 0.5, gold, 0.15); b.box(sx + (sx < 0 ? -0.01 : 0.01), 1.4, -0.8, 0.04, 0.2, 0.2, deep); }
  // 獅的捲鬃：包住頭後方一大圈
  b.box(-1.05, 1.25, -1.55, 2.1, 1.6, 0.75, mane);
  b.box(-0.8, 2.85, -1.45, 1.6, 0.3, 0.6, mane);
  for (const [x, y] of [[-1.1, 1.5], [-1.1, 2.2], [0.9, 1.5], [0.9, 2.2], [-0.6, 2.95], [0.2, 2.95], [-0.2, 2.75]]) b.box(x, y, -1.5, 0.2 + (y > 2.7 ? 0.2 : 0), 0.35, 0.55, curl);
  b.box(-0.9, 2.45, -1.58, 0.5, 0.06, 0.04, mag, 1); b.box(0.4, 2.3, -1.58, 0.45, 0.06, 0.04, mag, 1);
  // 頭、發光的眼睛
  b.box(-0.5, 1.45, -2.0, 1.0, 0.95, 0.5, ink);
  b.box(-0.36, 2.0, -2.02, 0.22, 0.12, 0.03, mag, 1); b.box(0.14, 2.0, -2.02, 0.22, 0.12, 0.03, mag, 1);
  b.box(-0.4, 2.14, -2.02, 0.3, 0.05, 0.03, stripe); b.box(0.1, 2.14, -2.02, 0.3, 0.05, 0.03, stripe);
  // 象鼻：往下再往前捲起
  b.box(-0.18, 0.9, -2.3, 0.36, 0.75, 0.32, ink);
  b.box(-0.16, 0.45, -2.3, 0.32, 0.5, 0.3, ink);
  b.box(-0.15, 0.35, -2.62, 0.3, 0.28, 0.36, deep);
  for (const y of [1.2, 0.95, 0.7]) b.box(-0.19, y, -2.31, 0.38, 0.05, 0.02, stripe);
  // 玉牙：從嘴角伸出、往前往上彎，帶裂紋
  for (const sx of [-0.42, 0.28]) {
    b.box(sx, 1.25, -2.35, 0.14, 0.14, 0.4, jade);
    b.box(sx + (sx < 0 ? -0.08 : 0.08), 1.25, -2.75, 0.14, 0.14, 0.42, jade);
    b.box(sx + (sx < 0 ? -0.1 : 0.1), 1.39, -3.05, 0.14, 0.28, 0.14, jadeD);
    b.box(sx + 0.03, 1.32, -2.5, 0.08, 0.02, 0.1, deep);
  }
  // 尾巴
  b.box(-0.08, 1.6, 1.1, 0.16, 0.16, 0.45, ink); b.box(-0.1, 1.25, 1.5, 0.2, 0.45, 0.2, deep);
  // 背上冒出的濁煙方塊
  for (const [x, y, z, sz] of [[-0.2, 2.75, 0.2, 0.3], [0.1, 3.1, 0.45, 0.22], [-0.35, 3.3, 0.6, 0.16], [0.35, 2.7, 0.8, 0.26], [0.45, 3.0, 1.0, 0.18]]) b.box(x, y, z, sz, sz, sz, smoke);
  return b;
}

// 山門（牌樓）
export function gateMesh() {
  const b = new Builder(), red = hex('#b9483c'), stone = hex('#9aa3ad'), roof = hex('#2f4f6f'), gold = hex('#ffcf5a');
  b.box(-3.2, 0, -0.4, 0.8, 6, 0.8, red); b.box(2.4, 0, -0.4, 0.8, 6, 0.8, red);
  b.box(-3.5, 0, -0.7, 1.4, 0.8, 1.4, stone); b.box(2.1, 0, -0.7, 1.4, 0.8, 1.4, stone);
  b.box(-3.6, 4.6, -0.3, 7.2, 0.6, 0.6, red);
  b.box(-1.1, 5.2, -0.25, 2.2, 0.9, 0.5, gold, 0.6);                 // 匾額
  b.box(-4.6, 6.0, -1.0, 9.2, 0.5, 2.0, roof);
  b.box(-3.8, 6.5, -0.8, 7.6, 0.5, 1.6, roof);
  b.box(-5.0, 5.9, -1.1, 0.6, 0.4, 2.2, gold, 0.4); b.box(4.4, 5.9, -1.1, 0.6, 0.4, 2.2, gold, 0.4);
  b.box(-0.4, 7.0, -0.4, 0.8, 0.6, 0.8, gold, 0.6);
  return b;
}

// 後續章節的入口：海上一座方塊門框，鎖著（col 是章節的顏色）
export function portalMesh(col) {
  const b = new Builder(), stone = hex('#5d6672'), dark = hex('#3c434d');
  b.box(-3.5, -1.5, -1.5, 7, 1.5, 3, dark);
  b.box(-3, 0, -1, 6, 0.4, 2, stone);
  b.box(-2.6, 0.4, -0.4, 0.8, 6.4, 0.8, stone); b.box(1.8, 0.4, -0.4, 0.8, 6.4, 0.8, stone);
  b.box(-3.2, 6.8, -0.6, 6.4, 0.8, 1.2, stone);
  b.box(-0.6, 7.6, -0.4, 1.2, 0.8, 0.8, col, 0.8);
  for (let y = 1; y < 6.6; y += 1.1) { b.box(-2.7, y, -0.5, 0.2, 0.5, 1, col, 0.7); b.box(2.5, y, -0.5, 0.2, 0.5, 1, col, 0.7); }
  return b;
}

// 靈脈節點底座；山頂多一座鐘架
export function nodeMesh(kind) {
  const b = new Builder(), stone = hex('#b7b0a2'), dark = hex('#6d6a63');
  b.box(-1.2, 0, -1.2, 2.4, 0.4, 2.4, dark);
  b.box(-0.8, 0.4, -0.8, 1.6, 0.6, 1.6, stone);
  b.box(-0.5, 1.0, -0.5, 1.0, 0.3, 1.0, hex('#ddd6c6'));
  if (kind === 'peak') {
    const wood = hex('#7a4a2c');
    b.box(-2.2, 0, -0.3, 0.5, 5, 0.5, wood); b.box(1.7, 0, -0.3, 0.5, 5, 0.5, wood);
    b.box(-2.6, 5, -0.5, 5.2, 0.5, 0.9, wood);
    b.box(-2.9, 5.5, -0.8, 5.8, 0.3, 1.5, hex('#2f4f6f'));
  }
  if (kind === 'city') {
    for (const [x, z] of [[-1.6, -1.6], [1.2, -1.6], [-1.6, 1.2], [1.2, 1.2]]) b.box(x, 0, z, 0.4, 1.8, 0.4, hex('#d0c9b8'));
  }
  return b;
}

export function bellMesh() {
  const b = new Builder(), c = hex('#c9a35a');
  b.cbox(0, -0.2, 0, 0.5, 0.3, 0.5, c);
  b.cbox(0, -0.6, 0, 0.9, 0.6, 0.9, c);
  b.cbox(0, -1.1, 0, 1.2, 0.5, 1.2, c);
  b.cbox(0, -1.42, 0, 1.35, 0.15, 1.35, hex('#e2c27a'));
  return b;
}
