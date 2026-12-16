const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const assert=require('node:assert/strict');
const url=process.argv[2]||pathToFileURL(resolve('ashveil/dist/index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
 const problems=[];
 const make=async(opts)=>{
  const page=await browser.newPage(opts);
  page.setDefaultTimeout(10000);
  page.on('pageerror',e=>problems.push(e.message));page.on('response',r=>{if(r.status()>=400)problems.push(r.url())});
  await page.goto(url);
  return page;
 };
 const page=await make({viewport:{width:1360,height:768},locale:'en-US'});
 const snap=async(p,name)=>{await p.waitForTimeout(310);if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.png'})};
 const btn=(p,id)=>p.locator('[data-cy="btn_'+id+'"]');
 await snap(page,'home4');
 await btn(page,'story').waitFor();
 await page.keyboard.press('Enter');await snap(page,'opening4');
 await page.keyboard.press('Escape');await snap(page,'hub4');
 assert.match(await page.locator('#stage').innerText(),/Last Ember/i);
 await page.keyboard.press('m');await snap(page,'map4');await page.keyboard.press('Escape');
 await page.keyboard.down('d');
 await page.waitForFunction(()=>World.nearest(state)?.kind==='elara');
 await page.keyboard.up('d');
 await page.keyboard.press('e');
 await page.locator('body[data-scene=dialog] #heading').waitFor();
 await snap(page,'elara4');
 assert.match(await page.locator('#heading').innerText(),/elara/i);
 await page.keyboard.press('Escape');await page.keyboard.press('Escape');await snap(page,'pause4');
 const phone=await make({viewport:{width:844,height:390},hasTouch:true,isMobile:true,locale:'th-TH'});
 await btn(phone,'story').tap();await btn(phone,'skip').tap();await snap(phone,'mobile4');
 // Hold the stick and press an action with a separate pointer.
 const stick=await btn(phone,'stick').boundingBox(),attack=await btn(phone,'attack').boundingBox();
 const flask=await btn(phone,'heal').boundingBox();
 assert(flask.x>attack.x && flask.y>attack.y && attack.width>flask.width);
 assert.equal(await btn(phone,'attack').evaluate(b=>getComputedStyle(b).borderRadius),'50%');
 const client=await phone.context().newCDPSession(phone);
 const send=(type,...touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints});
 const hand={x:stick.x+stick.width*.8,y:stick.y+stick.height/2,id:1};
 await send('touchStart',hand);
 await phone.waitForFunction(()=>stickMove===1);
 await send('touchStart',hand,{x:attack.x+attack.width/2,y:attack.y+attack.height/2,id:2});
 await phone.waitForFunction(()=>state.player.action==='attack'&&stickMove===1);
 await send('touchCancel');
 await phone.waitForFunction(()=>stickMove===0);
 await phone.reload();await btn(phone,'story').tap();
 await btn(phone,'interact').tap();await btn(phone,'map').tap();await snap(phone,'mobileMap4');
 await btn(phone,'back').tap();await btn(phone,'jump').tap();await phone.waitForFunction(()=>state.player.y>0);
 await phone.setViewportSize({width:390,height:844});await snap(phone,'portrait4');
 await btn(phone,'pause').tap();await snap(phone,'portraitPause4');
 assert.deepEqual(problems,[]);console.log('Keyboard, mobile touch, story introduction, dialogue and map passed',url);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
