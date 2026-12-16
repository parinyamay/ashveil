const test=require('node:test'),assert=require('node:assert/strict');
const T=require('./ashveil/dist/trial.js'),C=require('./ashveil/dist/core.js'),W=require('./ashveil/dist/world.js');
const pilot=require('./scripts/pilot.cjs')(C);
const race=(w='sword')=>C.newRun(99,w,{mode:'trial'});
test('only Story clears or the core unlock Trial, including migrated saves',()=>{
 for(const [save,yes] of [[{},false],[{wins:54},false],[{story:{wins:1}},true],[{story:{lore:['core']}},true]]){
  const p=W.load({getItem:()=>JSON.stringify({...save,weapon:'twins',lang:'th'})},{});
  assert.equal(T.unlocked(p.story),yes);
  assert.equal(p.lang,'th');assert.equal(p.weapon,'twins');
 }
 const p=W.profile(),s={profile:p,phase:'won',mode:'story',kills:1,earned:0};
 W.settle(s);assert(T.unlocked(p));assert(p.lore.includes('core'));
});
test('trial seed ignores Story progress and offers the same three menus',()=>{
 const a=race(),b=C.newRun(77,'sword',{mode:'trial',profile:W.profile({levels:{heart:3},lore:['core']})});
 assert.deepEqual(a,b);assert.deepEqual([a.player.hp,a.player.stamina,a.player.flasks],[100,100,2]);
 for(const ids of [['fury','breath','feather'],['blood','heart','echo'],['flask','grace','resolve']]){
  a.enemies=[];a.player.x=a.exitX;C.step(a,1/60,{interact:true});
  assert.deepEqual(a.choices,ids);C.choose(a,2);
 }
 assert.equal(a.node.boss,'veyr');
});
test('last resolve requires strictly less than 30 percent HP',()=>{
 for(const hp of [29,30]){
  const s=race();s.boons=['resolve'];s.player.hp=hp;s.enemies=[C.enemy('guard',90)];
  const before=s.enemies[0].hp;
  for(let i=0;i<15;i++)C.step(s,1/60,{attack:i===0});
  assert.equal(before-s.enemies[0].hp,hp===29?32:24)
 }
});
test('clock discards forced waits, includes choice and freezes on victory',()=>{
 const r=T.create();T.resume(r,2000);T.stop(r,3000.75);T.resume(r,5000);
 r.splits.push(T.time(r,6000),T.time(r,7100),T.time(r,8100));
 T.record(T.load(),r,race(),'won',9000.5);
 assert.deepEqual(r.splits,[2000,3100,4100,5001]);assert.equal(T.segment(r.splits,3),901);
 assert.equal(T.fmt(T.time(r,90000)),'00:05.001');
 assert.deepEqual([149999,150000,210000,300000,420000].map(T.rank),['SS','S','A','B','C']);
});
test('practice cannot change ranked counters, splits, previous, medals or PB',()=>{
 const d=T.load(),r=T.create();T.resume(r,100);T.stop(r,200,true);T.resume(r,500);
 r.splits=[25,50,75];T.record(d,r,race(),'won',1000);
 assert.equal(d.history[0].practice,true);d.history=[];assert.deepEqual(d,T.load());
});
test('versioned history, PB, death, reset, medals and best rooms remain independent',()=>{
 const d=T.load();
 for(let i=0;i<12;i++){
  const r=T.create();T.resume(r,0);r.splits=[1000-i];
  T.record(d,r,{damageTaken:i,used:i},i===1?'dead':i===2?'reset':'won',140000+i);
  T.record(d,r,race(),'won',200000);
 }
 assert.equal(d.attempts,12);assert.equal(d.wins,10);assert.equal(d.deaths,1);
 assert.equal(d.history.length,10);assert.equal(d.bests[0],989);assert.equal(d.awards.length,6);
 assert.equal(d.pb.total,140000);assert.equal(d.previous.total,140011);
 assert.equal(d.clean,d.dry);assert.equal(d.clean,140000);
 assert.deepEqual(T.load({getItem:key=>key===T.key?JSON.stringify(d):null}),d);
});
for(const w of Object.keys(C.weapons))test('Trial clear with '+w,()=>{
 const s=race(w);
 for(let i=0;i<30000&&s.phase!=='won'&&s.phase!=='dead';i++){
  if(s.phase==='choice')C.choose(s,0);
  C.step(s,1/60,pilot.input(s));
 }
 assert.equal(s.phase,'won');assert(s.enemies[0].enraged);assert.equal(s.enemies[0].hp,0);
 assert(s.damageTaken>0);assert.equal(s.room,4);
});
