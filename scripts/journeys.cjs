// Run from the source root with Playwright installed. No game state is edited.
// Send input through the actual keyboard handlers, sample rendered frames, and
// skip wall-clock waits between 60 Hz ticks. The game stays at normal physics dt.
async function journey(browser,url,createPilot,path,shots,seed=17) {
 const page=await browser.newPage({viewport:{width:1280,height:720},locale:'en-US'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 try {
 await page.addInitScript(()=>{
  const frameQueue=[];
  window.requestAnimationFrame=fn=>frameQueue.push(fn);
  window.renderNext=()=>frameQueue.splice(0).forEach(fn=>fn(performance.now()));
 });
 if(path==='trial')await page.addInitScript(()=>localStorage.setItem('ashveil.v4',JSON.stringify({story:{wins:1}})));
 await page.goto(url);
 // A procedural fallback must not hide a missing or undecodable atlas in CI.
 const missing=await page.evaluate(()=>Object.keys(Sprites.sheets).filter(k=>!Sprites.loaded(k)));
 if(missing.length)throw Error('Missing sprites '+missing.join(', '));
 await page.addScriptTag({content:'window.pilot=('+createPilot.toString()+')(Combat)'});
 await page.evaluate(({path,seed})=>{
  const originalDraw=Sprites.draw,seen=new Set();
  Sprites.draw=(ctx,u,time)=>{
   const ok=originalDraw(ctx,u,time);
   if(ok)seen.add(u.kind+(u.enraged?' II':''));
   return ok;
  };
  window.renderedSprites=seen;
  const button=id=>document.querySelector('[data-cy="btn_'+id+'"]').click();
  button('audio');
  if(path!=='trial')button('story');
  const rng=Math.random;Math.random=()=>seed/4294967296;
  button(path==='trial'?'new_run':'skip');Math.random=rng;
  if(path==='trial'){
   let clock=0;
   Object.defineProperty(performance,'now',{value:()=>clock});
   window.advanceClock=ms=>clock+=ms;
   button('start_trial');
  }
  const keys={attack:'KeyJ',heavy:'KeyK',roll:'ShiftLeft',heal:'KeyQ',parry:'KeyF',jump:'Space',interact:'KeyE'};
  window.drive=()=>{
   const initial=state.node;
   for(let n=0;n<9000;n++){
    if(scene==='choice'){options[pilot.choice(state)].click();continue}
    if(scene==='fork'){button(path);continue}
    if(scene==='ending')break;
    if(scene!=='play')throw Error('Unexpected '+scene);
    const input=pilot.input(state),codes=[];
    if(input.move)codes.push(input.move>0?'KeyD':'KeyA');
    for(const k in keys)if(input[k])codes.push(keys[k]);
    for(const code of codes)window.dispatchEvent(new KeyboardEvent('keydown',{code}));
    if(path==='trial'){advanceClock(1000/60);stall=0;Race.frame()}
    step();
    for(const code of codes)window.dispatchEvent(new KeyboardEvent('keyup',{code}));
    if(n%90===0){Art.frame(state,1/60);hud()}
    if(state.node!==initial||scene==='ending'||(state.node.boss&&state.enemies[0].enraged&&!window.seenII)){
     if(state.node.boss&&state.enemies[0].enraged)window.seenII=true;
     break
    }
    if(n===8999)throw Error('Stuck '+JSON.stringify([state.room,state.player.x,state.player.hp,state.node]));
   }
   Art.frame(state,1/60);hud();
   return {room:state.room,biome:state.node.biome,phase:state.phase,second:!!window.seenII,kills:state.kills,seconds:Math.round(state.time),hp:state.player.hp,seed:state.seed,parries:state.parries,criticals:state.criticals};
  }
 },{path,seed});
 if(path==='trial'){await page.evaluate(()=>{advanceClock(3000);renderNext()})}
 const seen=new Set();let result;
 for(let i=0;i<40;i++){
  result=await page.evaluate(()=>window.drive());
  const tag=result.second?'keeper2':result.biome;
  if(shots&&!seen.has(tag))await page.screenshot({path:shots+'/'+path+'-'+tag+'.png'});
  seen.add(tag);
  if(['won','dead'].includes(result.phase))break;
 }
 if(errors.length||result.phase!=='won')throw Error(JSON.stringify({path,result,errors}));
 await page.evaluate(()=>{for(let j=0;j<14;j++)loop(prev+60)});
 if(await page.evaluate(()=>scene!=='won'))throw Error('Ending unavailable');
 await page.waitForTimeout(300);
 if(shots)await page.screenshot({path:shots+'/'+path+'-end.png'});
 if(path==='trial'){
  const saved=await page.evaluate(()=>Trial.load(localStorage));
  if(saved.pb?.splits.length!==4||Math.abs(saved.pb.total/1000-result.seconds)>1)throw Error('Trial timing mismatch');
  await page.keyboard.press('Enter');
  if(!await page.evaluate(()=>scene==='count'&&state.room===1&&!state.boons.length))throw Error('Retry failed');
 }else{
  if(!await page.evaluate(()=>document.querySelector('#panel').textContent.includes('TRIAL OF ASH')))throw Error('Unlock missing');
  await page.evaluate(()=>document.querySelector('[data-cy=btn_return_hub]').click());
  if(!await page.evaluate(()=>state.node.type==='hub'&&state.profile.lore.includes('core')&&!state.boons.length))throw Error('Core missing');
 }
 if(errors.length)throw Error(errors.join());
 const sprites=await page.evaluate(()=>[...window.renderedSprites]);
 const boss=path==='trial'?'boss':'keeper';
 for(const kind of ['hero',boss,boss+' II'])if(!sprites.includes(kind))throw Error('Unrendered '+kind);
 return {path,...result,sprites};
 }finally{await page.close()}
}
if(require.main===module)(async()=>{
 const browser=await require('playwright').chromium.launch();
 try{
  const url=process.argv[2]||require('node:url').pathToFileURL(require('node:path').resolve('ashveil/dist/index.html')).href;
  for(const path of ['trial','woods','gaol'])console.log(await journey(browser,url,require('./pilot.cjs'),path,process.env.SHOTS));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
module.exports=journey;
