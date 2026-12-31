// Browser smoke tests use the real page, the original entry modal and original battle wrapper.
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=process.env.QA_SCREENSHOTS_DIR;
if(out)fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 try{
  for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
   const page=await browser.newPage({viewport,hasTouch:viewport.width===390,isMobile:viewport.width===390});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   const snap=async name=>{if(out&&viewport.width===390)await page.screenshot({path:path.join(out,name+'.png')});};
   await page.goto('http://127.0.0.1:8876/',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>!!window.__game,null,{timeout:60000});
   await page.evaluate(()=>document.fonts.ready);
   assert.equal(await page.title(),'酒國英豪');
   assert.equal(await page.locator('#film,.film-btn').count(),0);
   assert.equal(await page.locator('#launch.show').count(),0);
   assert.equal(await page.locator('#title .start b').textContent(),'實地走訪');
   assert.equal(await page.locator('#title .spirit b').textContent(),'虛擬酒館之旅');
   await snap('00-home-390x844');
   const locations=await page.evaluate(()=>({real:__game.REAL.length,first:__game.NODES[0].name,lat:__game.REAL[1].lat}));
   assert.equal(locations.real,15);assert.equal(locations.first,'Twilight');assert.ok(locations.lat>25);
   await page.locator('#title .spirit').click();
   for(let i=0;i<22;i++){if(await page.evaluate(()=>__game.G.state==='play'))break;await page.locator('#dialog').click({force:true});await page.waitForTimeout(100);}
   await page.waitForFunction(()=>__game.G.state==='play',null,{timeout:20000});
   await page.waitForTimeout(1000);
   await snap('00b-taipei-map-390x844');
   const count=await page.evaluate(()=>{const g=__game;const m=g.motes.find(m=>!m.taken);g.P.x=m.x;g.P.z=m.z;g.P.y=m.y-0.9;g.P.ry=g.P.y;g.P.vx=g.P.vz=0;return g.G.collected;});
   await page.waitForFunction(n=>__game.G.collected>n,count,{timeout:12000});
   console.log('PASS pickup increments existing collection',viewport);
   // Moving to a discovery can open the original info page. Reload to test the battle without bypassing that UI.
   await page.goto('http://127.0.0.1:8876/?play',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__game?.G.state==='play',null,{timeout:60000});
   const venue=await page.evaluate(()=>{const v=__game.REAL.find(r=>r.id==='huashan');__game.showCard(v.name,v.sub,v.text,'',v.id,true);return v.name;});
   assert.equal(venue,'Twilight');
   await page.locator('#spot:not([hidden])').waitFor();
   await page.waitForFunction(()=>document.querySelector('#spot .ph img')?.naturalWidth>0);
   assert.match(await page.locator('#spot .cover-note').textContent(),/非店家實景/);
   const links=await page.locator('#spot .cr a').evaluateAll(as=>as.map(a=>a.href));
   assert.ok(links.some(l=>l.includes('google.com/maps/search')));assert.ok(links.some(l=>l.includes('qqtaro.com/venues/83')));assert.ok(links.some(l=>l.includes('data.gov.tw/dataset/155472')));
   await snap('00c-venue-cover-390x844');
   await page.locator('#spot .xbtn').click();
   await page.locator('#spot').waitFor({state:'hidden'});
   console.log('PASS correct venue cover and data provenance',viewport);
   for(const [index,name] of ['taiwan-fist','rhythm-369','liar-dice','rock-paper-scissors'].entries()){
      await page.evaluate(i=>__game.fight(__game.NODES[i],()=>{}),index);
      await page.locator('#battle .msg button').click();
      await page.waitForFunction(()=>document.querySelector('#battle').classList.contains('show')&&!document.querySelector('#battle .msg').classList.contains('show'));
      await page.waitForTimeout(250);
      assert.equal(await page.locator('#battle .game-kind').textContent(),['台灣拳','三六九','大話骰','石頭剪刀布'][index]);
      const headerBounds=await page.locator('#battle .game-kind').boundingBox();const statsBounds=await page.locator('#battle header').boundingBox();assert.ok(headerBounds.y+headerBounds.height<statsBounds.y,'game title above venue with space');
      const timerBounds=await page.locator('#battle .timer-hud').boundingBox();assert.ok(timerBounds.x>=statsBounds.x+statsBounds.width,'timer isolated to the right');
      assert.match(await page.locator('#battle .timer-hud .time-number').textContent(),/^1:[34][0-9]$/);
      assert.equal(await page.locator('#battle .round-wins .round-pips i.on').count(),0);assert.equal(await page.locator('#battle .round-losses .round-pips i.on').count(),0);
      assert.ok(await page.locator('#battle .round-wins .round-pips i').count()>=4);
      await snap('0'+(index+1)+'-'+name+'-390x844');
      // Actual first fist round: click an upper-row choice, then its guess, across desktop and mobile.
      if(index===0){
       const coords=await page.evaluate(()=>{
         const {area,ey,er}=__battle.layout(),r=__battle.game().controlRects();
         const center=q=>({x:q.x+q.w/2,y:q.y+q.h/2}),c0=center(r[0]),c1=center(r[1]),c3=center(r[3]);
         return {x:c0.x,y:c0.y,dx:c1.x-c0.x,dy:c3.y-c0.y,area,er,ey,w:innerWidth,h:innerHeight};
       });
       if(viewport.width===390){assert.ok(coords.area.y>330,'opponent has expanded portrait area');assert.ok(coords.area.y+coords.area.h>820,'controls fill former avatar area');}
       // NPC shows THREE fingers (toward player); player shows one and correctly guesses four.
       await page.evaluate(()=>{window.__oldRandom=Math.random;Math.random=()=>0.55;});
       await page.mouse.click(coords.x+coords.dx,coords.y);await page.mouse.click(coords.x,coords.y+coords.dy);
       await page.waitForFunction(()=>__battle.drinking());assert.ok(await page.evaluate(()=>__battle.pur()>0));assert.equal(await page.locator('#battle .round-wins .round-pips i.on').count(),1);
       const timerBefore=await page.locator('#battle .time-number').textContent();
       await page.evaluate(()=>{Math.random=window.__oldRandom;delete window.__oldRandom;});
       await page.waitForTimeout(470);
       await snap('01a-opponent-sips-390x844');
       const result=page.locator('#battle .msg.round.show');
       await result.waitFor({state:'visible'});assert.equal(await result.locator('button').textContent(),'繼續');assert.match(await result.locator('p').textContent(),/酒仙：3 指/);assert.match(await result.locator('p').textContent(),/合計 4/);
       await page.waitForTimeout(1800);assert.ok(await result.isVisible(),'round result must not dismiss itself');assert.equal(await page.locator('#battle .time-number').textContent(),timerBefore,'timer paused during drinking and result');
       await snap('01b-fist-result-390x844');
       await result.locator('button').click();await result.waitFor({state:'hidden'});
       await page.mouse.click(coords.x,coords.y);await page.mouse.click(coords.x,coords.y);await result.waitFor({state:'visible'});
       await result.locator('button').click();await result.waitFor({state:'hidden'});
       console.log('PASS fist result remains through Continue; next round works',viewport);
      }
      if(index===3){
       const point=await page.evaluate(()=>{const r=__battle.game().controlRects()[2];return {x:r.x+r.w/2,y:r.y+r.h/2};});
       // Lion paper (five fingers) vs player scissors, actual reveal before the dialog.
       await page.evaluate(()=>{window.__oldRandom=Math.random;Math.random=()=>0.4;});
       await page.mouse.click(point.x,point.y);
       await page.waitForFunction(()=>__battle.drinking());
       await page.evaluate(()=>{Math.random=window.__oldRandom;delete window.__oldRandom;});
       await page.waitForTimeout(470);await snap('04a-lion-hand-390x844');
       await page.locator('#battle .msg.round.show').waitFor({state:'visible'});
       await page.locator('#battle .msg.round.show button').click();
      }
      await page.locator('#battle .quit').click();
      await page.waitForFunction(()=>__game.G.state==='play');
   }
   if(viewport.width===390){
    await page.goto('http://127.0.0.1:8876/?play&at=elephant&yaw=1.8',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.__game?.G.state==='play',null,{timeout:60000});await page.waitForTimeout(900);await snap('05-tavern-neighborhood-390x844');
   }
   assert.deepEqual(errors,[]);
   console.log('PASS default entry, pickup, four tavern game canvases and leave',viewport);
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
