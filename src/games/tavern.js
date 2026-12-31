// 酒國英豪：保留洋流的戰鬥介面，替換為純虛擬酒桌遊戲。
// 規則參考 https://www.qqtaro.com/games/{5,3,7,174}/；這是單人對 NPC 的改編版本。
export const fistResult = (a,g,b,h) => (g===a+b) - (h===a+b);
export const clapCount = n => [...String(n)].filter(c=>'369'.includes(c)).length;
export const rpsResult = (a,b) => (a-b+3)%3===0?0:(a-b+3)%3===1?1:-1; // 石、布、剪
export const diceCount = (a,b,p) => [...a,...b].filter(x=>x===p).length;
const random = n => Math.floor(Math.random()*n);
const dice = () => Array.from({length:5},()=>1+random(6));
const labels = {fist:'台灣拳',rhythm:'三六九',liar:'大話骰',rps:'石頭剪刀布'};
const moves = ['石頭','布','剪刀'];

function table(A,{star,ease},mode) {
  const target = Math.max(3, 3 + star), maxMiss = 5 + ease, state = {wins:0,miss:0,wait:0,clock:100+ease*20,msg:'',round:1,hand:null,buttons:[],n:1};
  let own=[],opp=[],bid=null;
  const score = () => A.info(`勝 ${state.wins}/${target}　失手 ${state.miss}/${maxMiss}　${Math.ceil(state.clock)} 秒`);
  function result(r,msg) {
    state.msg=msg; state.wait=1.05; state.buttons=[];
    if(r>0){state.wins++; A.add(100/target,true); A.sfx.hit(state.wins); const l=A.lay; A.shoot(l.gx,l.gy,'#f3cf8b'); A.buzz();}
    else if(r<0){state.miss++; A.hurt();}
    score();
  }
  const legalGuesses = n => Array.from({length:6},(_,i)=>n+i).filter(n=>n!==5);
  function next() {
    state.hand=null;
    if(mode==='fist'){state.msg='先選你要伸出的手指（0–5）';state.buttons=Array.from({length:6},(_,i)=>[String(i),()=>selectHand(i)]);}
    if(mode==='rhythm'){
      // NPC 在玩家前喊一個數字，玩家接下個數字；含 3、6、9 的位數要以拍手代替。
      const npc=state.n; state.n++; let cl=clapCount(state.n);
      state.msg=`NPC：${clapCount(npc)?'👏'.repeat(clapCount(npc)):npc}\n輪到你：${state.n}`;
      state.buttons=[[String(state.n),()=>rhythm(0)],['👏',()=>rhythm(1)],['👏👏',()=>rhythm(2)]];
    }
    if(mode==='rps'){state.msg='請出拳！'; state.buttons=moves.map((m,i)=>[m,()=>{const j=random(3),r=rpsResult(i,j);result(r,`你：${m}　NPC：${moves[j]}\n${r===0?'平手':r>0?'你贏了':'NPC 贏了'}`);}]);}
    if(mode==='liar'){
      own=dice();opp=dice();const face=1+random(6),count=Math.max(1,Math.min(9,opp.filter(x=>x===face).length+random(3)));
      bid={count,face}; showBid();
    }
  }
  function selectHand(n){state.hand=n;state.msg=`你伸出 ${n} 根，猜雙方總數（本版不喊 5）`;state.buttons=legalGuesses(n).map(g=>[String(g),()=>{
    const b=random(6),gs=legalGuesses(b),h=gs[random(gs.length)],r=fistResult(n,g,b,h);
    result(r,`你：${n} 根／喊 ${g}　NPC：${b} 根／喊 ${h}\n總和 ${n+b}・${r===0?'平手':r>0?'你贏了':'NPC 贏了'}`);
  }]);}
  function rhythm(n){let c=clapCount(state.n);result(n===c?1:-1,n===c?'節奏正確！':`應該喊：${c?'👏'.repeat(c):state.n}`);state.n++;}
  function showBid(){
    state.msg=`你的骰：${own.join('  ')}\nNPC：至少 ${bid.count} 顆 ${bid.face} 點（全場 10 顆）`;
    const moves=[['開骰',()=>settle(true)]];
    if(bid.face<6)moves.push([`${bid.count} 顆 ${bid.face+1} 點`,()=>raise(bid.count,bid.face+1)]);
    if(bid.count<10)moves.push([`${bid.count+1} 顆 1 點`,()=>raise(bid.count+1,1)]);
    state.buttons=moves;
  }
  function settle(playerChallenges){
    const actual=diceCount(own,opp,bid.face),truth=actual>=bid.count;
    const win=playerChallenges?!truth:truth;
    result(win?1:-1,`你的骰：${own.join(' ')}　NPC：${opp.join(' ')}\n${bid.face} 點有 ${actual} 顆，${win?'你贏了':'NPC 贏了'}`);
  }
  function raise(count,face){
    bid={count,face};
    // NPC 只依自己的骰及機率決定開骰，不偷讀玩家的骰。
    const seen=opp.filter(x=>x===face).length;
    if(count>=10||count>seen+2||random(3)===0){settle(false);return;}
    if(face<6)bid.face++;else{bid.count++;bid.face=1;}
    showBid();
  }
  const rects=()=>{const a=A.lay.area,b=state.buttons,n=b.length,cols=Math.min(3,n||1),rows=Math.ceil(n/cols);
    const w=(a.w-8*(cols+1))/cols, h=Math.max(32,Math.min(55,(a.h-90)/Math.max(1,rows)-8));
    return b.map((v,i)=>({x:a.x+8+(i%cols)*(w+8),y:a.y+Math.max(76,a.h-rows*(h+8)-6)+Math.floor(i/cols)*(h+8),w,h,v}));};
  next();score();
  return {
    tick(dt){if(state.wait>0){state.wait-=dt;if(state.wait<=0&&state.wins<target&&state.miss<maxMiss)next();return;}
      state.clock-=dt;score();if(state.clock<=0||state.miss>=maxMiss)A.lose();},
    revive(){state.miss=Math.max(0,maxMiss-2);state.clock=Math.max(15,state.clock);state.wait=0;next();score();},
    down(x,y){if(state.wait>0||state.wins>=target||state.miss>=maxMiss)return;const r=rects().find(k=>x>=k.x&&x<=k.x+k.w&&y>=k.y&&y<=k.y+k.h);r?.v[1]();},
    draw(){const g=A.g,a=A.lay.area;g.save();g.fillStyle='#101d2cdd'; A.rr(a.x,a.y,a.w,a.h,14);g.fill();
      g.textAlign='center';g.fillStyle='#f3d597';g.font='bold 18px system-ui';g.fillText(labels[mode],a.x+a.w/2,a.y+25,a.w-12);
      g.font='14px system-ui';g.fillStyle='#e9edf4';state.msg.split('\n').forEach((line,i)=>g.fillText(line,a.x+a.w/2,a.y+49+i*20,a.w-12));
      for(const r of rects()){g.fillStyle='#334b62';A.rr(r.x,r.y,r.w,r.h,10);g.fill();g.strokeStyle='#91bad5';g.lineWidth=1;g.stroke();g.fillStyle='#fff';g.font='bold 16px system-ui';g.fillText(r.v[0],r.x+r.w/2,r.y+r.h/2+5,r.w-6);}g.restore();}
  };
}
export const taiwanFist=(A,o)=>table(A,o,'fist');
export const rhythm369=(A,o)=>table(A,o,'rhythm');
export const liarDice=(A,o)=>table(A,o,'liar');
export const rockPaper=(A,o)=>table(A,o,'rps');
taiwanFist.key='taiwanFist';rhythm369.key='rhythm369';liarDice.key='liarDice';rockPaper.key='rockPaper';
