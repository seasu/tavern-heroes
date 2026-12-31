// Browser smoke check: real entry point on desktop and mobile-sized viewport.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async () => {
  const browser = await chromium.launch({headless:true, executablePath:process.env.CHROME_PATH,
    args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
  try {
    for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
      const page=await browser.newPage({viewport});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto('http://127.0.0.1:8876/',{waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>!!window.__game,{timeout:60000});
      assert.equal(await page.title(),'酒國英豪');
      assert.equal(await page.locator('#film, .film-btn').count(),0);
      assert.equal(await page.locator('#launch.show').count(),0);
      assert.equal(await page.locator('#title h1').textContent(),'酒國英豪');
      const locations=await page.evaluate(()=>({real:__game.REAL.length,first:__game.NODES[0].name,lat:__game.REAL[1].lat}));
      assert.equal(locations.real,15);assert.equal(locations.first,'Twilight');assert.ok(locations.lat>25);
      await page.locator('#title .spirit').click();
      for(let i=0;i<22;i++){
        if(await page.evaluate(()=>__game.G.state==='play'))break;
        await page.locator('#dialog').click({force:true});await page.waitForTimeout(100);
      }
      await page.waitForFunction(()=>__game.G.state==='play', {timeout:20000});
      const collected=await page.evaluate(()=>{const g=__game;const m=g.motes.find(m=>!m.taken);g.P.x=m.x;g.P.z=m.z;g.P.y=m.y-0.9;g.P.ry=g.P.y;g.P.vx=g.P.vz=0;return g.G.collected;});
      await page.waitForFunction(n=>__game.G.collected>n,collected);
      await page.evaluate(()=>__game.fight(__game.NODES[0],()=>{}));
      await page.locator('#battle .msg button').click();
      await page.waitForFunction(()=>document.querySelector('#battle').classList.contains('show'));
      assert.equal(await page.locator('#battle header b').textContent(),'Twilight ★');
      await page.locator('#battle .quit').click();
      await page.waitForFunction(()=>__game.G.state==='play');
      assert.deepEqual(errors,[]);
      console.log('PASS actual game entry, original flow, battle overlay, leave',viewport);
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
