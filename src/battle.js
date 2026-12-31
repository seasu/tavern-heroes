// 淨化之戰：開啟獸靈門前，擋在門前的「濁流」異象（流的失衡）要先被淨化
// 四座門各一種玩法，呼應各自的特質：象門數獨（記憶）、虎門連點（爆發）、豹門畫符（敏捷）、獅門三消（威勢）
// 這支檔案是共用的外框：濁流、淨化度、光彈、粒子、開場說明與重來；玩法本身在 src/games/
import { sfx } from './audio.js';
import { t } from './i18n.js';
import { sudoku } from './games/sudoku.js';
import { taphero } from './games/taphero.js';
import { sigil } from './games/sigil.js';
import { match3 } from './games/match3.js';
import { memory } from './games/memory.js';
import { mines } from './games/mines.js';

// 第二階・台北城市故事的七隻街貓，各一種玩法，呼應故事：五分埔分布料（記憶配對）、慈諴宮夜市攤位（三消）、新莊河港搬貨（連點）、
// 萬華巷弄（踩地雷）、保安宮修復紋樣（畫符）、再春泳池磁磚（翻牌配對）、石牌界碑（數獨）
// 第三階：城之回聲連點（城市的節奏）、海之流痕畫符（描出洋流）、山之鐘聲數獨（山的記憶）
import { taiwanFist, rhythm369, liarDice, rockPaper } from './games/tavern.js';
const GAMES = { elephant: taiwanFist, tiger: rhythm369, leopard: liarDice, lion: rockPaper,
  city: rhythm369, sea: liarDice, peak: taiwanFist, wufenpu: rockPaper, cihcheng: taiwanFist,
  xinzhuang: rhythm369, wanhua: liarDice, baoan: rockPaper, zaichun: taiwanFist, shipai: liarDice };
const FORCE = { taiwanFist, rhythm369, liarDice, rockPaper }[new URLSearchParams(location.search).get('game')];
// 終極 BOSS 濁淵：四關連戰，依序是象（數獨）、虎（連點）、豹（畫符）、獅（三消）
export const BOSS_PHASES = ['elephant', 'tiger', 'leopard', 'lion'];
const RAW = new Set(['taiwanFist','rhythm369','liarDice','rockPaper']);
const gameOf = (node, ph = 0) => FORCE || GAMES[node.boss ? BOSS_PHASES[ph] : node.id] || rockPaper;

// 方塊元素：海、山、花、陽、石（顏色之外再用形狀區分），數獨與三消共用
// 配色跟整體的夜海色調一致：飽和度降一點，像透光的寶石，不用糖果色
export const TILE = [['#4aa3d6', 'wave'], ['#45a884', 'tri'], ['#df86a6', 'flower'], ['#e3b452', 'sun'], ['#8fa3ba', 'square'], ['#8a7fd6', 'moon']];

const el = document.createElement('div');
el.id = 'battle';
el.innerHTML = `<canvas></canvas>
  <div class="game-kind" role="heading" aria-level="2"></div>
  <header class="venue-tag"><b></b><span class="difficulty"></span><span class="hp sr-hud" aria-live="off"></span><div class="bar sr-hud"><i></i></div></header>
  <div class="timer-hud" role="timer" aria-label=""><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="track" cx="22" cy="22" r="19"/><circle class="time-arc" cx="22" cy="22" r="19" pathLength="100"/></svg><span class="time-number">1:40</span></div>
  <div class="round-hud" aria-label=""><div class="round-wins"><span class="round-caption"></span><div class="round-pips"></div></div><div class="round-losses"><span class="round-caption"></span><div class="round-pips"></div></div></div>
  <div class="msg"><h3></h3><p></p><button></button></div>
  <div class="vic"><div class="vimg"><img class="vb" alt=""></div><h2></h2><p class="vs"></p>
    <div class="vrw"><small></small><ul></ul></div><button></button></div>
  <button class="xbtn quit" aria-label="leave"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
document.body.appendChild(el);
// 回合結算只覆蓋中央，不把底部輸入區換掉；原本開戰／失敗遮罩仍維持毛玻璃。
const roundStyle=document.createElement('style');
roundStyle.textContent=`#battle .game-kind{position:absolute;top:calc(14px + var(--st));left:50%;transform:translateX(-50%);width:calc(100% - 112px);text-align:center;font-size:22px;font-weight:850;line-height:1.25;color:#f2d299;letter-spacing:.06em;pointer-events:none}
#battle .venue-tag{left:50%;transform:translateX(-50%);width:min(250px,calc(100% - 144px));right:auto;top:calc(48px + var(--st));display:flex;flex-direction:column;gap:3px;text-align:center;font-weight:600;line-height:1.28}
#battle .venue-tag b{max-width:100%;white-space:normal;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:16px;color:#d6dfea;font-weight:650}
#battle .venue-tag .difficulty{font-size:13px;letter-spacing:.12em;color:#edc985}
#battle .sr-hud{position:absolute!important;width:1px!important;height:1px!important;min-width:0!important;overflow:hidden!important;clip-path:inset(50%)!important;white-space:nowrap!important}
#battle .timer-hud{position:absolute;right:calc(16px + var(--sr, 0px));top:calc(53px + var(--st));width:52px;height:52px;display:grid;place-items:center;pointer-events:none}
#battle .timer-hud svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg);stroke-width:2.4;fill:none}
#battle .timer-hud .track{stroke:rgba(210,224,236,.12)}
#battle .timer-hud .time-arc{stroke:#a6c8d3;stroke-linecap:round;stroke-dasharray:100 100;transition:stroke-dasharray .3s,stroke .3s}
#battle .timer-hud .time-number{font-size:16px;font-variant-numeric:tabular-nums;color:#f0f3f7;font-weight:700}
#battle .round-hud{position:absolute;left:var(--hud-left,18px);top:var(--hud-top,366px);width:var(--hud-width,354px);display:flex;align-items:flex-start;justify-content:space-between;gap:16px;pointer-events:none}
#battle .round-hud>div{display:flex;flex-direction:column;gap:5px}
#battle .round-hud .round-losses{align-items:flex-end}
#battle .round-caption{color:#cad7e4;font-size:16px;font-weight:650;white-space:nowrap}
#battle .round-pips{display:flex;gap:5px;align-items:center}
#battle .round-pips i{display:block;width:10px;height:10px;border-radius:50%;background:rgba(208,221,235,.15)}
#battle .round-wins .round-pips i.on{background:#f3cf8a;box-shadow:0 0 8px #f3cf8a66}
#battle .round-losses .round-pips i.on{background:#ef9789}
#battle .quit{border:0;background:transparent}
#battle:has(.vic.show) :is(.game-kind,.timer-hud,.round-hud){display:none}
#battle:has(.msg.round.show)::before{background:rgba(6,12,22,.38);-webkit-backdrop-filter:none;backdrop-filter:none}
#battle .msg.round{background:rgba(16,30,45,.97);border-color:rgba(239,207,139,.65);box-shadow:0 18px 70px #02070cbb;top:43%}
#battle .msg.round h3{color:#efcf8b}
#battle .msg.round button{border-color:#efcf8b;color:#fff2cf;background:#3b3c38}
@media (orientation:landscape) and (max-height:600px){#battle .msg.round{top:50%;max-width:340px}}`;
document.head.appendChild(roundStyle);
const cv = el.querySelector('canvas'), g = cv.getContext('2d');
const bar = el.querySelector('.bar i'), hpEl = el.querySelector('.hp');
const timerHud=el.querySelector('.timer-hud'),timerArc=timerHud.querySelector('.time-arc'),timerNumber=timerHud.querySelector('.time-number'),roundHud=el.querySelector('.round-hud');
let hudCache='';
const vic = el.querySelector('.vic');
const msg = el.querySelector('.msg'), msgH = msg.querySelector('h3'), msgP = msg.querySelector('p'), msgB = msg.querySelector('button');

let S = null, raf = 0, last = 0;
// 守門獸（設計圖：ocean-flow-origin/character-ref/beasts/）：被濁流纏住，淨化越多越露出原本的顏色
// 第三階三流：城＝廟口的龍、海＝黑潮的海龜、山＝台灣黑熊
const BEASTS = { elephant: 'elephant', tiger: 'tiger', leopard: 'leopard', lion: 'lion', city: 'dragon', sea: 'turtle', peak: 'bear', boss: 'boss',
  ...Object.fromEntries(['wufenpu', 'cihcheng', 'xinzhuang', 'wanhua', 'baoan', 'zaichun', 'shipai'].map(k => [k, 'cat-' + k])) };
const SPR = {};
for (const [id, k] of Object.entries(BEASTS)) { const im = new Image(); im.src = `img/beasts/${k}.png`; SPR[id] = im; }
const tint = document.createElement('canvas'), tg = tint.getContext('2d');
// 隨時可以離開：門不會開，之後再回來挑戰
const quitB = el.querySelector('.quit');
quitB.addEventListener('click', e => {
  e.stopPropagation(); if (!S || S.win) return;
  const done = S.done; S = null; msg.classList.remove('show','round'); el.classList.remove('show'); cancelAnimationFrame(raf); sfx.deny(); done && done(false);
});
const tries = {};
// 物品加成與飽足：由 main 每場開打前設定（perk(id)：有沒有這樣裝備；hungry：肚子餓淨化力變弱）
export const MODS = { perk: () => false, hungry: false };
// 這一場的獎勵由呼叫的地方給（開門、靈光…）
let REWARD = [];

// 星等（node.star）決定這一戰多難，每種玩法各自調整；lv：走路修行的境界，每一境淨化力 +20%；realm：境界名稱
export function battle(node, lv = 0, realm = '', reward = []) {
  return new Promise(resolve => {
    tries[node.id] = tries[node.id] || 0;
    REWARD = reward; vic.classList.remove('show');
    el.classList.add('show');
    start(node, lv, resolve); quitB.setAttribute('aria-label', t('battleQuit'));
    const make = gameOf(node);
    const pure = RAW.has(make.key);   // 做完才算完的玩法不吃境界加成與飢餓
    const note = (lv && !pure ? '\n' + t('realmPower', { realm, p: lv * 20 }) : '')
      + (MODS.hungry && !pure ? '\n' + t('hungryNote') : '');
    if (node.boss) showMsg(t('bossTitle', { name: node.name }), t('bossTip') + note + '\n\n' + t('bossPhase', { n: 1, m: BOSS_PHASES.length }) + '\n' + t('how_' + make.key), t('battleGo'), () => { S.run = true; });
    else if (node.wild) showMsg(t('wildTitle', { name: node.name }), t('wildTip') + note + '\n' + t('how_' + make.key), t('battleGo'), () => { S.run = true; });
    else showMsg(t('battleTitle', { name: node.name }), t('tavernChallenge') + note + '\n' + t('how_' + make.key), t('battleGo'), () => { S.run = true; });
    cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(tick);
  });
}

function start(node, lv, done, ph = 0) {
  S = { node, lv, done, ph, run: false, t: 0, drink: null, pur: 0, fx: [], shots: [], hitT: 0, hurt: 0, rings: [], blink: 2, shake: 0, win: 0, lay: null, game: null };
  size();
  el.querySelector('header b').textContent=node.name;
  el.querySelector('.difficulty').textContent='★'.repeat(node.star||1)+(node.boss?` · ${ph+1}/${BOSS_PHASES.length}`:'');
  hudCache='';
  const make=gameOf(node,ph);el.querySelector('.game-kind').textContent=t(make.label);
  S.game = make(api, { star: node.star || 1, ease: node.boss ? 0 : Math.min(2, tries[node.id] || 0) });
  bar.style.width = '0%';
}

function showMsg(h, p, btn, fn) {
  msg.classList.remove('round');
  msgH.textContent = h; msgP.textContent = p; msgB.textContent = btn; msg.classList.add('show');
  msg.setAttribute('role','dialog');msg.setAttribute('aria-modal','true');msg.setAttribute('aria-label',h);
  msgB.onclick = e => { e.stopPropagation(); msg.classList.remove('show','round'); fn(); };
}

// 給玩法用的工具
const api = {
  g, sfx, t, TILE,
  get lay() { return S.lay; },
  get run() { return S.run; },
  get time() { return S.t; },
  get pur() { return S.pur; },
  node: () => S.node,
  // raw：數獨、畫符這種「做完才算完」的玩法不吃境界加成，不然會還沒解完就結束
  add(n, raw) { S.pur += raw ? n : n * (1 + 0.2 * S.lv) * (MODS.hungry ? 0.8 : 1); },
  perk: id => MODS.perk(id),
  info(s) { if(hpEl.textContent!==s) hpEl.textContent=s; },
  status({wins,target,miss,maxMiss,seconds,total}) {
    const key=[wins,target,miss,maxMiss,seconds,total].join('/');
    if(key===hudCache)return;hudCache=key;
    const paint=(selector,label,count,max)=>{
      const block=roundHud.querySelector(selector),pips=block.querySelector('.round-pips');
      block.querySelector('.round-caption').textContent=t(label)+' '+count+'/'+max;
      if(pips.children.length!==max)pips.replaceChildren(...Array.from({length:max},()=>document.createElement('i')));
      Array.from(pips.children).forEach((d,i)=>d.classList.toggle('on',i<count));
      block.setAttribute('aria-label',t(label)+' '+count+'/'+max);
    };
    paint('.round-wins','tavernWins',wins,target);paint('.round-losses','tavernLosses',miss,maxMiss);
    timerNumber.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
    timerHud.setAttribute('aria-label',t('tavernTime')+' '+timerNumber.textContent);
    timerArc.style.strokeDasharray=Math.min(100,seconds/total*100)+' 100';
    timerArc.style.stroke=seconds<=15?'#ef9789':'#a6c8d3';
  },
  shoot(x, y, col) { S.shots.push({ x, y, x0: x, y0: y, t: 0, d: 0.35 + Math.random() * 0.2, col }); },
  burst(x, y, col, n = 14, sp = 160) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = sp * (0.3 + Math.random()); S.fx.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.5 + Math.random() * 0.4, col }); }
  },
  hurt() { S.shake = 0.3; sfx.hurt(); try { navigator.vibrate && navigator.vibrate([30, 40, 30]); } catch { } },
  shake(s = 0.3) { S.shake = s; },
  buzz(ms = 12) { try { navigator.vibrate && navigator.vibrate(ms); } catch { } },
  roundResult(h,p,btn,fn,{won=false}={}) {
    S.run=false;
    const present=()=>{
      if(!S)return;
      showMsg(h,p,btn,()=>{if(!S)return;S.run=true;fn();});
      msg.classList.add('round');msgB.focus({preventScroll:true});
    };
    // 勝局先看到對手舉杯，結算視窗在動作完成後出現；點擊無法穿透。
    if(won)S.drink={elapsed:0,present};
    else present();
  },
  lose() { lose(); },
  tile, rr,
};

// ---------- 版面：上方濁流、中間玩法區、下方守護獸 ----------
// 瀏海／圓角的安全區（px），橫拿時左右都可能有
const saProbe = document.createElement('div');
saProbe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
document.body.appendChild(saProbe);
const sa = k => parseFloat(getComputedStyle(saProbe)[{ t: 'paddingTop', r: 'paddingRight', b: 'paddingBottom', l: 'paddingLeft' }[k]]) || 0;
function size() {
  const dpr = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const sl = sa('l'), sr = sa('r'), sb = sa('b');
  // 橫向：濁流與守護獸放左邊，玩法區占右邊整個高度
  if (w > h * 1.15) {
    const lw = Math.max(170, Math.min(w * 0.36, 320)), x0 = sl + lw, aw = Math.min(w - x0 - sr - 16, 560), top = 92 + sa('t');
    const er = Math.min(lw * 0.32, (h - top) * 0.23);
    S.lay = { w, h, ex: sl + lw / 2, ey: top + (h - top) * 0.37, er, gx: sl + lw / 2, gy: h - 40 - sb,
      area: { x: x0 + (w - x0 - sr - aw) / 2, y: top, w: aw, h: h - top - 12 - sb } };
    el.style.setProperty('--hud-left',(sl+18)+'px');el.style.setProperty('--hud-width',(lw-36)+'px');el.style.setProperty('--hud-top',(h-64-sb)+'px');
    return S.lay;
  }
  const top = 100 + sa('t'), enemyH = Math.max(120, Math.min(305, h * (h<680 ? .25 : .295))), bottom = 12 + sb,hudH=43;
  const aw = Math.min(w, 460) - 32;
  S.lay = { w, h, ex: w / 2, ey: top + enemyH * 0.50, er: enemyH * 0.35, gx: w / 2, gy: h - 44,
    area: { x: (w - aw) / 2, y: top + enemyH + hudH, w: aw, h: h - top - enemyH - hudH - bottom } };
  el.style.setProperty('--hud-left',((w-aw)/2+12)+'px');el.style.setProperty('--hud-width',(aw-24)+'px');el.style.setProperty('--hud-top',(top+enemyH+4)+'px');
  return S.lay;
}

// ---------- 操作：交給玩法 ----------
let down = false;
cv.addEventListener('pointerdown', e => { e.preventDefault(); if (!S || !S.run) return; down = true; S.game.down?.(e.clientX, e.clientY); });
cv.addEventListener('pointermove', e => { if (!S || !S.run || !down) return; S.game.move?.(e.clientX, e.clientY); });
addEventListener('pointerup', e => { if (!down) return; down = false; if (S && S.run) S.game.up?.(e.clientX, e.clientY); });

function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!S) return;
  const L = size();
  S.t += dt;
  if (S.run) S.game.tick(dt);
  if(S.drink){S.drink.elapsed+=dt;if(S.drink.elapsed>=1.25){const present=S.drink.present;S.drink=null;present();}}
  if (S.party != null && (S.party -= dt) < 0) { S.party = 0.7; confetti(L); }
  if (S.run && S.pur >= 99.99 && !S.game.busy?.()) win();   // 留一點誤差：100/格數 加總可能差一點點才滿
  for (const s of S.shots) {
    s.t += dt; const k = Math.min(1, s.t / s.d), e = k * k;
    s.x = s.x0 + (L.ex - s.x0) * e + Math.sin(k * 3.14) * (s.x0 < L.ex ? -30 : 30); s.y = s.y0 + (L.ey - s.y0) * e;
    if (k >= 1) { s.hit = true; if (S.hitT <= 0) S.hitT = 0.25; S.hurt = 1;  // 連點時不重複閃白，免得整隻一直是白的
      if (S.rings.length < 2) S.rings.push({ t: 0 }); api.burst(L.ex + (Math.random() - 0.5) * L.er, L.ey + (Math.random() - 0.5) * L.er * 0.6, s.col, 4, 120); }
  }
  S.shots = S.shots.filter(s => !s.hit);
  S.hitT = Math.max(0, S.hitT - dt); S.shake = Math.max(0, S.shake - dt);
  S.hurt = Math.max(0, S.hurt - dt / 0.5); S.blink -= dt; if (S.blink < -0.12) S.blink = 2 + Math.random() * 2.5;
  for (const r of S.rings) r.t += dt; S.rings = S.rings.filter(r => r.t < 0.5);
  if (S.win) S.win += dt;
  for (const p of S.fx) { p.x += p.vx * dt; p.y += p.vy * dt; if (!p.conf) { p.vx *= 0.94; p.vy *= 0.94; } p.life -= dt; }
  S.fx = S.fx.filter(p => p.life > 0);
  bar.style.width = Math.min(100, S.pur).toFixed(1) + '%';
  draw(L);
  if (el.classList.contains('show')) raf = requestAnimationFrame(tick);
}

function win() {
  S.run = false; S.win = 0.001; S.pur = 100;
  const L = S.lay; api.burst(L.ex, L.ey, '#ffcf5a', 60, 320); api.burst(L.ex, L.ey, '#7fe8ff', 40, 240);
  sfx.pick();
  const { done, node, lv, ph } = S;
  // BOSS 還有下一關：同一個畫面接著打，濁淵身上的濁色一關一關褪掉
  if (node.boss && ph < BOSS_PHASES.length - 1) {
    const nx = gameOf(node, ph + 1);
    setTimeout(() => { if (!S || S.node !== node) return; showMsg(t('bossNext', { n: ph + 1 }), t('bossPhase', { n: ph + 2, m: BOSS_PHASES.length }) + '\n' + t('how_' + nx.key), t('battleGo'), () => { start(node, lv, done, ph + 1); S.run = true; }); }, 1300);
    return;
  }
  setTimeout(() => { if (S && S.node === node) victory(node, done); }, 1300);
}
// 淨化完成：發亮的守門獸與這一場拿到的獎勵，按「收下獎勵」才回到世界
function victory(node, done) {
  vic.querySelector('.vb').src = SPR[node.id]?.src || '';
  vic.querySelector('h2').textContent = t('vicTitle');
  vic.querySelector('.vs').textContent = node.boss ? t('vicBoss') : t('vicSub', { name: SPR[node.id] && !node.wild ? t('beast_' + node.id) : node.name });
  vic.querySelector('.vrw small').textContent = t('vicReward');
  vic.querySelector('.vrw').hidden = !REWARD.length;
  vic.querySelector('ul').innerHTML = REWARD.map(r => `<li>${r}</li>`).join('');
  const b = vic.querySelector('button'); b.textContent = t(REWARD.length ? 'vicTake' : 'vicOk');
  vic.classList.add('show'); S.party = 0; sfx.victory();
  try { navigator.vibrate && navigator.vibrate([40, 50, 40, 50, 120]); } catch { }
  b.onclick = e => { e.stopPropagation(); vic.classList.remove('show'); el.classList.remove('show'); S = null; cancelAnimationFrame(raf); done && done(true); };
}
// 成就裡重播：只出淨化完成卡（不打仗、沒有獎勵），按「好」收起
export function replayVictory(node) {
  return new Promise(res => {
    REWARD = []; el.classList.add('show', 'replay');
    vic.querySelector('.vb').src = SPR[node.id]?.src || '';
    vic.querySelector('h2').textContent = t('vicTitle');
    vic.querySelector('.vs').textContent = node.boss ? t('vicBoss') : t('vicSub', { name: t('beast_' + node.id) });
    vic.querySelector('.vrw').hidden = true;
    const b = vic.querySelector('button'); b.textContent = t('vicOk');
    vic.classList.add('show'); sfx.victory();
    b.onclick = e => { e.stopPropagation(); vic.classList.remove('show'); el.classList.remove('show', 'replay'); res(); };
  });
}
// 彩帶：金、青、粉的小方塊從上方灑下來
function confetti(L) {
  const cols = ['#ffcf5a', '#7fe8ff', '#df86a6', '#ffffff', '#45a884'];
  for (let i = 0; i < 26; i++) S.fx.push({ x: Math.random() * L.w, y: -10 - Math.random() * 40, vx: (Math.random() - 0.5) * 80, vy: 160 + Math.random() * 160, life: 2.2 + Math.random(), col: cols[i % cols.length], conf: 1 });
}
function lose() {
  if (!S.run) return;
  S.run = false; sfx.deny();
  // 保生大帝藥籤：每場一次，快輸的時候補一口氣
  if (MODS.perk('herb') && !S.herb && S.game.revive) { S.herb = 1; S.game.revive(); showMsg(t('herbTitle'), t('herbTip'), t('battleGo'), () => { S.run = true; }); return; }
  const { node, lv, done } = S; tries[node.id]++;
  // 野外的濁影：輸了就結束（外面會扣靈光），不給重來
  if (node.boss) { showMsg(t('battleLose'), t('lose_' + gameOf(node, S.ph).key) + '\n' + t('bossLoseTip'), t('wildOk'), () => { S = null; el.classList.remove('show'); cancelAnimationFrame(raf); done(false); }); return; }
  if (node.wild) { showMsg(t('battleLose'), t('lose_' + gameOf(node).key), t('wildOk'), () => { S = null; el.classList.remove('show'); cancelAnimationFrame(raf); done(false); }); return; }
  showMsg(t('battleLose'), t('lose_' + gameOf(node).key) + '\n' + t('loseWalk'), t('battleRetry'), () => { start(node, lv, done); S.run = true; });
}

// ---------- 繪製 ----------
function draw(L) {
  const { w, h } = L, p = S.node.boss ? Math.min(1, (S.ph + S.pur / 100) / BOSS_PHASES.length) : Math.min(1, S.pur / 100), win = S.win ? Math.min(1, S.win / 1.2) : 0, T = S.t;
  g.clearRect(0, 0, w, h);
  const bg = g.createRadialGradient(L.ex, L.ey, 10, w / 2, h * 0.45, Math.max(w, h) * 0.8);
  bg.addColorStop(0, `rgba(${lerp(40, 38, p)},${lerp(30, 82, p)},${lerp(70, 118, p)},1)`);
  bg.addColorStop(1, 'rgba(5,10,22,1)');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.save();
  if (S.shake) g.translate((Math.random() - 0.5) * 12 * S.shake, (Math.random() - 0.5) * 12 * S.shake);
  const spr = SPR[S.node.id] || (S.node.wild ? SPR[S.node.id.replace(/^wild-?/, '')] : null);
  if (spr && spr.complete && spr.naturalWidth) drawBeast(L,spr,p,win,T);
  else {
    // 未載入立繪時也不是黑霧；以暖色酒客剪影暫代。
    const rad=L.er*.49, cx=L.ex,cy=L.ey;
    g.fillStyle='#b58252';g.beginPath();g.arc(cx,cy,rad,0,6.283);g.fill();
    g.fillStyle='#21354b';g.beginPath();g.arc(cx,cy-rad*.48,rad*.89,3.14,6.28);g.fill();
    g.fillStyle='rgba(232,75,81,'+p*.85+')';for(const dir of [-1,1]){g.beginPath();g.arc(cx+dir*rad*.43,cy+rad*.17,rad*.20,0,6.283);g.fill();}
    if(S.drink)drinkCup(cx,cy,rad*3,S.drink.elapsed);
  }
  g.globalAlpha = 1;
  g.save(); S.game.draw(); g.restore();
  // 酒桌對戰不需要底部玩家頭像：保留整個區域給操作和對手立繪。
  for (const q of S.shots) { g.fillStyle = q.col; g.globalAlpha = 0.9; g.fillRect(q.x - 4, q.y - 4, 8, 8); }
  for (const q of S.fx) { g.globalAlpha = Math.min(1, q.life * 2); g.fillStyle = q.col; g.fillRect(q.x - 3, q.y - 3, 6, 6); }
  g.globalAlpha = 1;
  g.restore();
}

// 方塊元素；k = -1 是濁塊。毛玻璃寶石：半透明漸層、細白框、白色線條圖示
function tile(x, y, z, k, o = {}) {
  const h = z / 2, r = z * 0.22;
  g.globalAlpha = o.alpha ?? 1;
  if (k < 0) {
    g.fillStyle = 'rgba(30,22,48,.82)'; rr(x - h, y - h, z, z, r); g.fill();
    g.strokeStyle = 'rgba(170,150,210,.55)'; g.lineWidth = 1.5; g.setLineDash([4, 4]); g.stroke(); g.setLineDash([]);
    g.strokeStyle = 'rgba(170,150,210,.6)'; g.lineWidth = Math.max(1.5, z * 0.05); g.lineCap = 'round';
    const q = z * 0.16; g.beginPath(); g.moveTo(x - q, y - q); g.lineTo(x + q, y + q); g.moveTo(x + q, y - q); g.lineTo(x - q, y + q); g.stroke();
    g.globalAlpha = 1; return;
  }
  const [col, shape] = TILE[k];
  const gr = g.createLinearGradient(x, y - h, x, y + h);
  gr.addColorStop(0, col + 'e6'); gr.addColorStop(1, col + '8c');
  g.fillStyle = gr; rr(x - h, y - h, z, z, r); g.fill();
  const hl = g.createLinearGradient(x, y - h, x, y);
  hl.addColorStop(0, 'rgba(255,255,255,.28)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = hl; rr(x - h, y - h, z, z, r); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.2; rr(x - h + 0.6, y - h + 0.6, z - 1.2, z - 1.2, r); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.95)'; g.fillStyle = 'rgba(255,255,255,.95)'; g.lineWidth = Math.max(2, z * 0.065); g.lineCap = 'round'; g.lineJoin = 'round';
  const q = z * 0.22;
  g.beginPath();
  if (shape === 'wave') { for (const dy of [-0.35, 0.45]) { g.moveTo(x - q * 1.2, y + q * dy); g.bezierCurveTo(x - q * 0.6, y + q * (dy - 0.7), x, y + q * (dy + 0.7), x + q * 1.2, y + q * dy); } g.stroke(); }
  else if (shape === 'tri') { g.moveTo(x - q * 1.2, y + q * 0.8); g.lineTo(x - q * 0.2, y - q * 0.9); g.lineTo(x + q * 0.35, y); g.lineTo(x + q * 0.6, y - q * 0.4); g.lineTo(x + q * 1.2, y + q * 0.8); g.stroke(); }
  else if (shape === 'flower') { for (let a = 0; a < 5; a++) { const an = a / 5 * 6.283 - 1.57, cx = x + Math.cos(an) * q * 0.62, cy = y + Math.sin(an) * q * 0.62; g.moveTo(cx + q * 0.42, cy); g.arc(cx, cy, q * 0.42, 0, 6.283); } g.stroke(); g.beginPath(); g.arc(x, y, q * 0.18, 0, 6.283); g.fill(); }
  else if (shape === 'sun') { g.arc(x, y, q * 0.5, 0, 6.283); for (let a = 0; a < 8; a++) { const an = a / 8 * 6.283; g.moveTo(x + Math.cos(an) * q * 0.85, y + Math.sin(an) * q * 0.85); g.lineTo(x + Math.cos(an) * q * 1.2, y + Math.sin(an) * q * 1.2); } g.stroke(); }
  else if (shape === 'moon') { g.arc(x, y, q, 0.75, 5.53); g.arc(x + q * 0.6, y, q * 0.78, 4.4, 1.88, true); g.closePath(); g.stroke(); }
  else { g.moveTo(x, y - q); g.lineTo(x + q, y); g.lineTo(x, y + q); g.lineTo(x - q, y); g.closePath(); g.stroke(); }
  if (o.special) { // 流眼
    g.strokeStyle = '#7fe8ff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, h * 0.92, S.t * 3, S.t * 3 + 4.6); g.stroke();
    g.strokeStyle = 'rgba(127,232,255,.4)'; g.beginPath(); g.arc(x, y, h * 1.02, 0, 6.283); g.stroke();
  }
  if (o.sel) { g.strokeStyle = '#ffffff'; g.lineWidth = 3; rr(x - h - 3, y - h - 3, z + 6, z + 6, r + 3); g.stroke(); }
  g.lineCap = 'butt'; g.lineJoin = 'miter'; g.globalAlpha = 1;
}
function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const lerp = (a, b, k) => a + (b - a) * k;
const mix = (a, b, k) => { k = Math.max(0, Math.min(1, k)); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`; };

// 測試用
window.__battle = { get: () => S && S.game, state: () => S };

// 守門獸：濁流的暗紫色罩在身上，淨化越多越淡；被打中往後一縮、壓扁再彈回、閃白；淨化完成後金光一閃、原色現身
// 各獸靈頭部在原立繪中的構圖位置；保留立繪及透明邊緣，不再疊紫色濁霧。
const FACE={elephant:[.61,.31],tiger:[.50,.18],leopard:[.72,.31],lion:[.67,.26],dragon:[.25,.24],turtle:[.79,.61],bear:[.54,.22],boss:[.32,.26],wufenpu:[.60,.25],cihcheng:[.57,.31],xinzhuang:[.52,.23],wanhua:[.53,.23],baoan:[.64,.27],zaichun:[.57,.24],shipai:[.35,.28]};
function drinkCup(x,y,sz,k){
  const lift=Math.min(1,k/.30,(1.25-k)/.30),e=Math.max(0,lift),s=sz*.19;
  const cx=x+sz*.31*(1-e)+sz*.04,cy=y+sz*.34*(1-e)+sz*.07;
  g.save();g.translate(cx,cy);g.rotate(-.07-e*1.04);
  // 露出的手握杯柄；杯中液面隨舉杯傾斜，陶杯使用暖金色和酒館相同材質。
  g.fillStyle='#ad754e';g.strokeStyle='#f3c68f';g.lineWidth=Math.max(1,s*.07);
  g.beginPath();g.ellipse(s*.60,s*.16,s*.27,s*.25,0,0,6.283);g.fill();g.stroke();
  g.beginPath();g.ellipse(s*.44,0,s*.26,s*.29,0,0,6.283);g.strokeStyle='#b98954';g.lineWidth=s*.13;g.stroke();
  const body=g.createLinearGradient(-s*.43,0,s*.43,0);body.addColorStop(0,'#95633d');body.addColorStop(.48,'#f0cc91');body.addColorStop(1,'#8e583b');
  g.beginPath();g.moveTo(-s*.43,-s*.34);g.lineTo(s*.43,-s*.34);g.lineTo(s*.30,s*.39);g.quadraticCurveTo(0,s*.52,-s*.30,s*.39);g.closePath();g.fillStyle=body;g.fill();
  g.strokeStyle='#e7bc85';g.lineWidth=Math.max(1,s*.055);g.stroke();
  g.beginPath();g.ellipse(0,-s*.34,s*.43,s*.15,0,0,6.283);g.fillStyle='#5b3025';g.fill();g.stroke();
  g.beginPath();g.ellipse(0,-s*.31,s*.32,s*.09,0,0,6.283);g.fillStyle='#d89b47';g.fill();
  g.restore();
}
function drawBeast(L,spr,p,win,T){
  const sz=Math.min(L.er*2.9,L.w>L.h*1.15?L.ex*1.84:L.w*.82),cx=L.ex,cy=L.ey+Math.sin(T*1.6)*3;
  const [fx,fy]=FACE[S.node.id]||[.53,.28],drink=S.drink,raise=drink?Math.min(1,drink.elapsed/.3,(1.25-drink.elapsed)/.3):0;
  const px=Math.max(1,Math.round(sz*Math.min(2,devicePixelRatio||1)));
  if(tint.width!==px){tint.width=tint.height=px;}
  tg.globalCompositeOperation='source-over';tg.clearRect(0,0,px,px);tg.drawImage(spr,0,0,px,px);
  tg.globalCompositeOperation='source-atop';
  // 紅暈只疊在角色臉部，初始全彩、勝局累積越多便越紅。
  const blush=Math.min(1,p)*.76;
  if(blush>0){
    for(const side of [-1,1]){
      const x=px*(fx+side*.075),y=px*(fy+.025),r=px*.091;
      const gr=tg.createRadialGradient(x,y,0,x,y,r);
      gr.addColorStop(0,'rgba(255,72,76,'+blush+')');gr.addColorStop(1,'rgba(255,89,105,0)');
      tg.fillStyle=gr;tg.fillRect(x-r,y-r,r*2,r*2);
    }
  }
  g.save();g.translate(cx,cy);g.rotate(raise*.045);g.drawImage(tint,-sz/2,-sz/2,sz,sz);
  if(drink)drinkCup((fx-.5)*sz,(fy-.5)*sz,sz,drink.elapsed);
  g.restore();
}
// 測試用：在主控台把這一關直接淨化滿
window.__battle = { fill() { if (S && S.run) S.pur = 100; }, game: () => S && S.game, pur: () => S && S.pur, drinking: () => !!S?.drink, layout: () => S?.lay };
