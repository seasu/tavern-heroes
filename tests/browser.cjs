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
   for(const [index,name] of ['taiwan-fist','rhythm-369','liar-dice','rock-paper-scissors'].entries()){
      await page.evaluate(i=>__game.fight(__game.NODES[i],()=>{}),index);
      await page.locator('#battle .msg button').click();
      await page.waitForFunction(()=>document.querySelector('#battle').classList.contains('show')&&!document.querySelector('#battle .msg').classList.contains('show'));
      await page.waitForTimeout(250);
      await snap('0'+(index+1)+'-'+name+'-390x844');
      await page.locator('#battle .quit').click();
      await page.waitForFunction(()=>__game.G.state==='play');
   }
   assert.deepEqual(errors,[]);
   console.log('PASS default entry, pickup, four tavern game canvases and leave',viewport);
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
