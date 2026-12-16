const test=require('node:test'),assert=require('node:assert/strict');
const C=require('./ashveil/dist/core.js'),T=require('./ashveil/dist/trial.js'),W=require('./ashveil/dist/world.js');
const dt=1/60,step=(s,cmd)=>C.step(s,dt,cmd);
function arena(weapon='sword',kind='guard',distance=30){
 const s=C.newRun(17,weapon);s.enemies=[C.enemy(kind,65+distance)];s.platforms=[];return s;
}
for(const [weapon,costs] of Object.entries({sword:[34,22,15],spear:[31,20,14],twins:[23,15,10],hammer:[47,31,21]})){
 test(weapon+' pays rounded costs without regeneration, resets after finisher',()=>{
  const s=arena(weapon),p=s.player;s.enemies=[];s.regenMult=0;
  const paid=[];
  for(let i=0;i<250;i++){
   const before=p.stamina;
   step(s,{heavy:i===0||p.elapsed===dt&&p.action==='heavy'&&p.combo<3});
   if(p.stamina<before)paid.push(before-p.stamina);
  }
  assert.deepEqual(paid,costs);p.stamina=100;step(s,{heavy:true});assert.equal(p.stamina,100-costs[0])
 });
}
test('spear tip, twin flank and hammer shield damage depend on contact',()=>{
 function hit(w,d,dir,kind='warden'){
  const s=arena(w,kind,d),e=s.enemies[0];e.dir=dir;
  if(kind==='warden')Object.assign(e,{action:'attack',duration:2});
  for(let i=0;i<60;i++){
   step(s,i===0?{[w==='hammer'?'heavy':'attack']:true}:{});
   if(e.hp<e.maxHp)return e.maxHp-e.hp;
  }
 }
 assert.equal(hit('spear',66,-1),26);assert.equal(hit('spear',25,-1),23);
 assert.equal(hit('twins',23,1),19);assert.equal(hit('twins',23,-1),16);
 assert.equal(hit('hammer',26,-1,'knight'),76);
});
for(const kind of ['guard','brute','hound','mage'])test(kind+' emits one timed warning before impact',()=>{
 const s=arena('sword',kind),e=s.enemies[0];let count=0;
 for(let n=0;n<120;n++){
  step(s);
  for(const ev of s.events.filter(e=>e.type==='indicator')){
   count++;assert.equal(ev.value,C.canParry(e)?'guard':'danger');
   const eta=C.impactIn(e,s.player);assert(eta<=.200001&&eta>=.2-dt-.000001)
  }
  if(e.action==='attack')break;
 }
 assert.equal(count,1);assert.equal(C.impactIn(e,s.player),Infinity)
});
test('an interrupted windup cannot signal and no more than two foes prepare at once',()=>{
 const s=arena();s.enemies=Array.from({length:6},()=>C.enemy('guard',92));
 step(s);assert.equal(s.enemies.filter(e=>e.action==='windup').length,1);
 s.enemies.splice(1);step(s,{heavy:true});
 for(let i=0;i<50;i++){step(s);assert(!s.events.some(e=>e.type==='indicator'))}
});
test('charge warning follows projected player contact before the locked endpoint',()=>{
 const e={move:'charge',action:'windup',duration:1,elapsed:.6,fromX:10,aimX:110,dir:1};
 assert(Math.abs(C.impactIn(e,{x:48})-.176)<1e-6);
 assert.equal(C.impactIn(e,{x:200}),.4)
});
test('4.2 records are preserved independently and new settings survive reload',()=>{
 const data={'ashveil.trial.4.2':JSON.stringify({pb:{total:173000}})};
 const store={getItem:k=>data[k],setItem:(k,v)=>data[k]=v};
 assert.equal(T.key,'ashveil.trial.4.3');assert.equal(T.load(store).pb,undefined);
 store.setItem(T.key,JSON.stringify(T.load(store)));assert.equal(JSON.parse(data['ashveil.trial.4.2']).pb.total,173000);
 const prefs={fan:true,sound:false,master:25,ambient:50,indicators:75,sfx:0,telegraph:2,aura:75,dynamic:false,intensity:1,reduceFlash:true,colorblind:true};
 W.save(store,prefs);const saved=W.load(store,{});
 for(const k of Object.keys(prefs))assert.equal(saved[k],prefs[k])
});
test('elite lunge uses a visible knight windup and attack instead of idle',()=>{
 const sprites=require('./ashveil/dist/sprites.js');
 for(const action of ['windup','attack']){
  const u={...C.enemy('knight',100),action,move:'lunge',progress:.5,elite:true};
  assert.equal(sprites.frame(u,0).name,'slash-'+action)
 }
});
