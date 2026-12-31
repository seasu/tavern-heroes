// 酒桌挑戰：沿用洋流戰鬥框架與粒子，純 Canvas 向量圖形，沒有新增執行期依賴。
export const fistResult=(a,g,b,h)=>(g===a+b)-(h===a+b);
export const clapCount=n=>[...String(n)].filter(c=>'369'.includes(c)).length;
export const rpsResult=(a,b)=>(a-b+3)%3===0?0:(a-b+3)%3===1?1:-1;
export const diceCount=(a,b,p)=>[...a,...b].filter(x=>x===p).length;
const rand=n=>Math.floor(Math.random()*n), dice=()=>Array.from({length:5},()=>1+rand(6));
const limit=(n,a,b)=>Math.max(a,Math.min(b,n));
const modes={fist:'tavernFist',rhythm:'tavern369',liar:'tavernDice',rps:'tavernRPS'};
const moveKeys=['tavernRock','tavernPaper','tavernScissors'];
const fingers=[0,5,2];
const gold='#efcf8b', ice='#8bd6f5', ink='#edf5fd', muted='#a4b8ce';

function rect(A,x,y,w,h,r,fill,stroke){
 const g=A.g;A.rr(x,y,w,h,r);g.fillStyle=fill;g.fill();
 if(stroke){g.strokeStyle=stroke;g.lineWidth=1.2;g.stroke();}
}
function text(g,s,x,y,size=16,col=ink,weight=600,width=Infinity){
 g.font=`${weight} ${size}px "Noto Sans TC", "Noto Sans JP", "PingFang TC", "Microsoft JhengHei", system-ui, sans-serif`;g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';
 if(Number.isFinite(width))g.fillText(String(s),x,y,width);else g.fillText(String(s),x,y);
}
function grad(g,x0,y0,x1,y1,c1,c2){const z=g.createLinearGradient(x0,y0,x1,y1);if(!z)return c1;z.addColorStop(0,c1);z.addColorStop(1,c2);return z;}
function circle(g,x,y,r,fill,stroke){g.beginPath();g.arc(x,y,r,0,Math.PI*2);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=1.6;g.stroke();}}
function path(g,coords,col,width=2){g.beginPath();g.moveTo(...coords[0]);coords.slice(1).forEach(v=>g.lineTo(...v));g.strokeStyle=col;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.stroke();}
// 對手掌型沿用獸靈立繪的配色與材質，而不是複製玩家的人手。
const PALMS={
 elephant:['#a5d4cb','#367b7c','#d4e8d3','#256263','jade'], tiger:['#ffd28e','#c77a32','#fff0cf','#38404b','stripe'],
 leopard:['#f1c76f','#c08a3b','#fff0b4','#62402a','spot'], lion:['#cd6549','#8d3935','#ffcd75','#ae5744','mane'],
 city:['#8adbc0','#267e74','#ddedac','#bd9d52','scale'], sea:['#66b5c2','#236179','#a9e6ef','#184759','shell'],
 peak:['#566572','#202c3a','#edf0dd','#cdb16f','bear'], boss:['#77738a','#2c3142','#dab2ee','#9872b9','obsidian'],
 wufenpu:['#f7e6cc','#c67b44','#fff6df','#303647','calico'], cihcheng:['#f1b771','#c5753f','#fff0d6','#d8ad59','stripe'],
 xinzhuang:['#bf9464','#785335','#ead8ae','#53402d','stripe'], wanhua:['#596573','#233044','#b2c6d4','#927647','paw'],
 baoan:['#f7f3eb','#c3c5c6','#fffbee','#bd9e61','paw'], zaichun:['#edf0e8','#a6b2bd','#f4fafa','#c44747','tux'],
 shipai:['#cbb395','#776153','#f7e9d5','#617a98','siamese']
};
export const opponentHandStyle=id=>PALMS[id]||PALMS.boss;
function hand(A,x,y,s,n,col=gold,mirror=false,skin=null,down=false){
 const g=A.g;g.save();g.translate(x,y);
 // 從對桌看：酒仙手腕朝畫面上方，指尖朝玩家。玩家維持原朝向。
 if(down)g.rotate(Math.PI);
 g.scale((mirror?-1:1)*s/100,s/100);
 const [light,dark,edge,cuff,kind]=skin||['#f1d4a6','#9d6c47',col,'#233f56','human'];
 const fill=grad(g,-35,-42,28,38,light,dark);
 const furry=['stripe','spot','paw','calico','tux','siamese','bear','mane'].includes(kind);
 const rigid=['jade','shell','scale','obsidian'].includes(kind);
 for(let i=0;i<4;i++){
   const xx=-25+i*15,extended=i<n,hh=extended?[49,58,52,42][i]:18, yy=extended?9-hh:-5;
   // 何種掌型都保持五指手勢判讀：伸出指與握拳指節清楚分離。
   rect(A,xx,yy,13,hh,rigid?3:6,fill,edge);
   if(skin){
     if(extended&&furry){rect(A,xx+2,yy+3,9,9,4,kind==='tux'?'#454f61':light,edge);}
     if(extended&&rigid)path(g,[[xx+2,yy+12],[xx+11,yy+12]],edge,1.5);
     if(extended&&kind==='stripe')path(g,[[xx+1,yy+21],[xx+6,yy+17],[xx+11,yy+22]],'#7b4c30',2.1);
     if(!extended)path(g,[[xx+2,yy+4],[xx+11,yy+4]],edge,1.25);
   }
 }
 rect(A,-29,-4,58,44,rigid?8:14,fill,edge);
 if(skin){
   if(kind==='jade'){
      rect(A,-24,2,48,30,6,'#6ab2a9',edge);path(g,[[-17,14],[-9,7],[3,7],[11,15],[5,21],[-6,21],[-9,15]],'#b9e2d4',2.5);
   }else if(kind==='stripe'){
      for(const y0 of [5,24]){path(g,[[-25,y0],[-15,y0+7],[-7,y0+5]],'#5a382b',3.2);path(g,[[25,y0],[15,y0+7],[7,y0+5]],'#5a382b',3.2);}
   }else if(kind==='spot'){
      for(const [px,py] of [[-19,7],[16,8],[-14,25],[18,27],[0,17]])circle(g,px,py,4.4,'#7f5c34','#4c3423');
   }else if(kind==='scale'||kind==='shell'){
      for(const [px,py] of [[0,4],[-12,15],[12,15],[0,26]])path(g,[[px-8,py],[px,py+5],[px+8,py],[px,py-5],[px-8,py]],edge,1.6);
   }else if(kind==='calico'||kind==='tux'||kind==='siamese'){
      rect(A,-23,0,18,18,7,kind==='calico'?'#bf7744':kind==='tux'?'#344152':'#6e6156',null);
      if(kind==='calico')rect(A,8,17,16,14,5,'#42404a',null);
      circle(g,0,18,12,kind==='siamese'?'#ad9080':'#d7a8a2',edge);
   }else if(kind==='obsidian'){
      path(g,[[-22,0],[-13,13],[-18,22],[1,32],[6,22],[19,20],[24,5]],'#af9cc8',2);
   }else{
      // 毛掌肉墊/鬃毛掌背，輪廓仍與該角色的立繪相符。
      circle(g,0,19,14,kind==='mane'?'#e2a066':kind==='bear'?'#8a9298':'#cda4a4',edge);
      if(kind==='mane')path(g,[[-25,12],[-20,23],[-15,28],[0,33],[15,28],[20,23],[25,12]],'#af443c',2.6);
   }
 }
 // 第五指拇指在五指時張開，不額外增加假指；零指時收在掌側。
 g.save();g.translate(-25,15);g.rotate(n===5?-.65:.55);rect(A,-9,-26,16,n===5?39:26,rigid?4:7,fill,edge);g.restore();
 rect(A,-17,31,37,15,rigid?3:5,cuff,edge);
 if(skin)path(g,[[-12,35],[12,35]],edge,2);
 else path(g,[[-13,4],[0,10],[13,5]],'#7d583d',1.2);
 g.restore();
}
function die(A,x,y,s,n,hidden=false,t=0){
 const g=A.g;g.save();g.translate(x,y);
 if(hidden)g.rotate(Math.sin(t)*.04);
 const bg=hidden?grad(g,-s/2,-s/2,s/2,s/2,'#29415b','#111e35'):grad(g,-s/2,-s/2,s/2,s/2,'#fff5db','#b99b70');
 rect(A,-s/2+2,-s/2+4,s,s,s*.18,'#060b17',null);
 rect(A,-s/2,-s/2,s,s,s*.17,bg,hidden?'#76a4c7':gold);
 if(hidden){path(g,[[-s*.23,0],[0,-s*.23],[s*.23,0],[0,s*.23],[-s*.23,0]],ice,Math.max(1,s*.035));}
 else {const a=s*.23, spots={1:[[0,0]],2:[[-a,-a],[a,a]],3:[[-a,-a],[0,0],[a,a]],4:[[-a,-a],[a,-a],[-a,a],[a,a]],5:[[-a,-a],[a,-a],[0,0],[-a,a],[a,a]],6:[[-a,-a],[a,-a],[-a,0],[a,0],[-a,a],[a,a]]};
 for(const [px,py] of spots[n]||[])circle(g,px,py,s*.071,n===1||n===4?'#a34036':'#26384a');}
 g.restore();
}
function clap(A,x,y,s,n,skin=null,down=false){const g=A.g;hand(A,x-s*.18,y,s*.76,5,gold,false,skin,down);hand(A,x+s*.18,y,s*.76,5,ice,true,skin,down);path(g,[[x-7,y-s*.51],[x,y-s*.64],[x+7,y-s*.51]],gold,2);if(n===2)path(g,[[x-s*.37,y-s*.39],[x-s*.46,y-s*.51]],gold,2);}
function badge(A,x,y,s,kind,value,col=gold,skin=null,down=false){
 const g=A.g;
 if(kind==='hand')hand(A,x,y,s,value,col,false,skin,down);
 else if(kind==='clap')clap(A,x,y,s,value,skin,down);
 else if(kind==='die')die(A,x,y,s*.83,value,false,A.time);
 else if(kind==='open'){circle(g,x,y,s*.31,'#162d44',col);path(g,[[x-s*.18,y],[x+s*.18,y],[x+s*.1,y-s*.08]],col,2);path(g,[[x+s*.18,y],[x+s*.1,y+s*.08]],col,2);text(g,'?',x,y-s*.15,17,col,900);}
 else {circle(g,x,y,s*.33,'#1a3851',col);text(g,value,x,y,Math.max(18,s*.46),col,850);}
}

function table(A,{star,ease},mode){
 const T=(k,v={})=>A.t(k==='tavernNPC'&&A.node ? (A.node().wild?'tavernWanderer':A.node().boss?'tavernFinal':'tavernMaster') : k,v), target=Math.max(3,3+star), maxMiss=5+ease;
 const S={wins:0,miss:0,wait:0,clock:100+ease*20,phase:'',buttons:[],n:1,hand:null,npcHand:null,guess:null,npcGuess:null,playerMove:null,npcMove:null,npcNum:0,reveal:false,roundResult:null,actual:null};
 let own=[],opp=[],bid=null;
 const npcSkin=opponentHandStyle(A.node?.()?.id);
 const btn=(label,kind,value,fn)=>({label,kind,value,fn});
 const score=()=>A.info(T('tavernScore',{w:S.wins,target,m:S.miss,max:maxMiss,s:Math.ceil(S.clock)}));
 function result(r){
   S.roundResult=r;S.reveal=true;
   if(r>0){S.wins++;A.add(100/target,true);A.sfx.hit(S.wins);A.buzz();}
   else if(r<0)A.hurt(),S.miss++;
   score();
   const title=T(r>0?'tavernWin':r<0?'tavernLoss':'tavernTie');
   let lines=[];
   if(mode==='fist') lines=[T('tavernNPC')+'：'+T('tavernFingerN',{n:S.npcHand})+' · '+T('tavernGuessN',{n:S.npcGuess}),T('tavernYou')+'：'+T('tavernFingerN',{n:S.hand})+' · '+T('tavernGuessN',{n:S.guess}),T('tavernTotal',{n:S.actual})];
   else if(mode==='rps') lines=[T('tavernNPC')+'：'+T(moveKeys[S.npcMove]),T('tavernYou')+'：'+T(moveKeys[S.playerMove])];
   else if(mode==='liar') lines=[T('tavernBid',{n:bid.count,p:bid.face}),T('tavernTotal',{n:S.actual})];
   else lines=[S.actual?T('tavernClaps',{n:S.actual}):T('tavernSay',{n:S.n})];
   A.roundResult(title,lines.join('\n'),T('tavernContinue'),()=>{
     if(S.miss>=maxMiss){A.lose();return;}
     if(S.wins<target)next();
   },{won:r>0});
 }
 const guesses=n=>Array.from({length:6},(_,i)=>n+i).filter(n=>n!==5);
 function next(){
   Object.assign(S,{hand:null,npcHand:null,guess:null,npcGuess:null,playerMove:null,npcMove:null,reveal:false,roundResult:null,actual:null});
   if(mode==='fist'){S.phase='tavernPickHand';S.buttons=Array.from({length:6},(_,i)=>btn(T('tavernFingerN',{n:i}),'hand',i,()=>selectHand(i)));}
   if(mode==='rhythm'){S.npcNum=S.n++;S.phase='tavernRhythmTurn';S.buttons=[btn(T('tavernSay',{n:S.n}),'number',S.n,()=>rhythm(0)),btn(T('tavernClaps',{n:1}),'clap',1,()=>rhythm(1)),btn(T('tavernClaps',{n:2}),'clap',2,()=>rhythm(2))];}
   if(mode==='rps'){S.phase='tavernPickRPS';S.buttons=moveKeys.map((k,i)=>btn(T(k),'hand',fingers[i],()=>{S.playerMove=i;S.npcMove=rand(3);result(rpsResult(i,S.npcMove));}));}
   if(mode==='liar'){own=dice();opp=dice();const face=1+rand(6);bid={count:Math.max(1,Math.min(9,opp.filter(x=>x===face).length+rand(3))),face};showBid();}
 }
 function selectHand(n){S.hand=n;S.phase='tavernGuessTotal';S.buttons=guesses(n).map(g=>btn(T('tavernGuessN',{n:g}),'number',g,()=>{
   S.guess=g;S.npcHand=rand(6);const a=guesses(S.npcHand);S.npcGuess=a[rand(a.length)];S.actual=n+S.npcHand;
   result(fistResult(n,g,S.npcHand,S.npcGuess));
 }));}
 function rhythm(n){S.playerMove=n;S.actual=clapCount(S.n);result(n===S.actual?1:-1);S.n++;}
 function showBid(){S.phase='tavernDiceTurn';S.buttons=[btn(T('tavernOpen'),'open','?',()=>settle(true))];
   if(bid.face<6)S.buttons.push(btn(T('tavernRaise',{n:bid.count,p:bid.face+1}),'die',bid.face+1,()=>raise(bid.count,bid.face+1)));
   if(bid.count<10)S.buttons.push(btn(T('tavernRaise',{n:bid.count+1,p:1}),'die',1,()=>raise(bid.count+1,1)));
 }
 function settle(challenge){S.actual=diceCount(own,opp,bid.face);const truth=S.actual>=bid.count;result((challenge?!truth:truth)?1:-1);}
 function raise(count,face){bid={count,face};const seen=opp.filter(x=>x===face).length;if(count>=10||count>seen+2||rand(3)===0)return settle(false);if(face<6)bid.face++;else{bid.count++;bid.face=1;}showBid();}
 function layout(){
   const a=A.lay.area,n=S.buttons.length,cols=Math.min(3,n||1),rows=Math.ceil(n/cols)||1,p=10,gap=8;
   const h=limit((a.h-175-rows*gap)/rows,46,82),w=(a.w-p*2-gap*(cols-1))/cols,top=a.y+a.h-p-rows*h-(rows-1)*gap;
   return {a,top,stage:{x:a.x+p,y:a.y+48,w:a.w-2*p,h:Math.max(48,top-a.y-58)},rects:S.buttons.map((b,i)=>({x:a.x+p+(i%cols)*(w+gap),y:top+Math.floor(i/cols)*(h+gap),w,h,b}))};
 }
 function drawStage(L){
   const g=A.g,{x,y,w,h}=L.stage,C=x+w/2,Y=y+h/2,r=Math.min(w,h),fs=limit(r*.37,37,90);
   rect(A,x,y,w,h,14,grad(g,x,y,x+w,y+h,'#253c51','#112337'),'#688cad9e');
   g.save();g.globalAlpha=.15;path(g,[[x+12,y+30],[x+w-12,y+30]],gold,1);path(g,[[x+12,y+h-28],[x+w-12,y+h-28]],gold,1);g.restore();
   const pulse=.85+.15*Math.sin(A.time*3);
   if(mode==='fist'||mode==='rps'){
     // 對桌：對手在上，玩家在下；中央桌緣固定，手勢不因顯示結果而換位。
     const hh=h/2,handSize=limit(Math.min(w*.24,hh*.86),28,99);
     for(const which of [true,false]){
       const cy=y+(which ? .25 : .75)*h, col=which?ice:gold;
       const value=which?(S.reveal?(mode==='fist'?S.npcHand:fingers[S.npcMove]):null):(mode==='fist'?S.hand:(S.playerMove==null?null:fingers[S.playerMove]));
       const left=x+12, right=x+w-12;
       rect(A,left,cy-hh*.39,w-24,hh*.78,12,grad(g,left,cy-hh/2,right,cy+hh/2,which?'#243d54':'#44382f',which?'#14283e':'#281e21'),which?'#76a4c77e':'#c6a16b7e');
       const ring=Math.min(handSize*.62,hh*.36);
       circle(g,C,cy,ring,'#192737',col);
       if(value==null){g.save();g.globalAlpha=.30;hand(A,C,cy,handSize,0,col,false,which?npcSkin:null,which);g.restore();circle(g,C+ring*.73,cy-ring*.55,12,'#102439',col);text(g,'?',C+ring*.73,cy-ring*.55,16,col,900);}
       else hand(A,C,cy,handSize,value,col,false,which?npcSkin:null,which);
       text(g,T(which?'tavernNPC':'tavernYou'),x+w*.19,cy,16,col,800,w*.30);
       let detail='';
       if(mode==='fist'){
         const guess=which?S.npcGuess:S.guess;
         if(S.reveal&&guess!=null)detail=T('tavernGuessN',{n:guess});
         else if(value!=null)detail=T('tavernFingerN',{n:value});
       }else if(S.reveal)detail=T(moveKeys[which?S.npcMove:S.playerMove]);
       if(detail)text(g,detail,x+w*.81,cy,16,col,700,w*.29);
     }
     path(g,[[x+18,Y],[C-22,Y]],'#8d7659',1.4);path(g,[[C+22,Y],[x+w-18,Y]],'#8d7659',1.4);
     circle(g,C,Y,15,'#172538','#8d7659');text(g,'VS',C,Y,13,muted,900);
   } else if(mode==='liar'){
     const ds=Math.min(w/6.5,(h-42)/2.8,42),dx=(w-ds*5-5*3)/2;
     text(g,T('tavernNPC'),C,y+11,16,ice,700);
     for(let j=0;j<5;j++)die(A,x+dx+ds/2+j*(ds+4),y+23+ds/2,ds,S.reveal?opp[j]:0,!S.reveal,A.time);
     const row2=y+h-ds/2-10;
     text(g,T('tavernYou'),C,row2-ds/2-13,16,gold,700);
     for(let j=0;j<5;j++)die(A,x+dx+ds/2+j*(ds+4),row2,ds,own[j]);
     text(g,T('tavernBid',{n:bid.count,p:bid.face}),C,(y+23+ds+row2-ds/2)/2,16,gold,800,w-8);
   } else {
     const current=S.reveal?S.n-1:S.n,npc=S.npcNum;
     text(g,T('tavernNPC'),x+w*.22,y+18,16,ice,700);
     const nc=clapCount(npc);badge(A,x+w*.22,Y,fs*.9,nc?'clap':'number',nc||npc,ice,npcSkin,true);
     const cx=x+w*.68;circle(g,cx,Y,r*.26,'#203b53',gold);
     circle(g,cx,Y,r*.28,null,'rgba(239,207,139,'+pulse*.58+')');
     text(g,T('tavernYou'),cx,y+18,16,gold,700);text(g,current,cx,Y,Math.min(46,fs*.65),gold,900);
     if(S.reveal)text(g,S.actual?T('tavernClaps',{n:S.actual}):T('tavernSay',{n:current}),cx,y+h-14,16,ice,800);
   }
 }
 next();score();
 return {
   tick(dt){if(S.roundResult!==null)return;S.clock-=dt;score();if(S.clock<=0||S.miss>=maxMiss)A.lose();},
   revive(){S.miss=Math.max(0,maxMiss-2);S.clock=Math.max(15,S.clock);S.wait=0;next();score();},
   busy(){return S.roundResult!==null&&S.wins<target;},
   down(x,y){if(S.roundResult!==null||S.wins>=target||S.miss>=maxMiss)return;layout().rects.find(k=>x>=k.x&&x<=k.x+k.w&&y>=k.y&&y<=k.y+k.h)?.b.fn();},
   draw(){const g=A.g,L=layout(),a=L.a;g.save();
     rect(A,a.x,a.y,a.w,a.h,18,grad(g,a.x,a.y,a.x+a.w,a.y+a.h,'rgba(29,51,75,.94)','rgba(10,23,39,.97)'),'#779bb36e');
     // 一次只顯示當前任務，主控制按鈕集中在下方。
     text(g,T(modes[mode]),a.x+a.w/2,a.y+17,19,gold,900,a.w-24);
     text(g,T(S.phase),a.x+a.w/2,a.y+36,16,muted,600,a.w-24);
     drawStage(L);
     for(const q of L.rects){const c=q.b,icon=Math.min(q.w*.52,q.h*.58,53);
       rect(A,q.x,q.y,q.w,q.h,12,grad(g,q.x,q.y,q.x,q.y+q.h,'#304d68','#172e47'),'#83adcd9e');
       badge(A,q.x+q.w/2,q.y+q.h*.39,icon,c.kind,c.value);
       text(g,c.label,q.x+q.w/2,q.y+q.h-13,16,ink,800,q.w-6);
     }
     g.restore();
   }
 };
}
export const taiwanFist=(A,o)=>table(A,o,'fist');
export const rhythm369=(A,o)=>table(A,o,'rhythm');
export const liarDice=(A,o)=>table(A,o,'liar');
export const rockPaper=(A,o)=>table(A,o,'rps');
taiwanFist.key='taiwanFist';rhythm369.key='rhythm369';liarDice.key='liarDice';rockPaper.key='rockPaper';
