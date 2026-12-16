const test=require('node:test'),assert=require('node:assert/strict');
const C=require('./ashveil/dist/core.js'),S=require('./ashveil/dist/sprites.js');
const tick=(s,cmd)=>C.step(s,1/60,cmd);
function setup(weapon){
 const s=C.newRun(17,weapon);
 s.enemies=[Object.assign(C.enemy('warden',89),{hp:900,action:'hurt',duration:40})];
 return s;
}
function advanceTo(s,combo){
 tick(s,{heavy:true});
 for(let n=0;n<180&&s.player.combo!==combo;n++)tick(s,{heavy:s.player.elapsed===1/60});
 assert.equal(s.player.combo,combo);
}
for(const [weapon,delay] of Object.entries({sword:.16,spear:.13,hammer:.22,twins:.10})){
 test(weapon+' chains K x3 from 100 stamina, winds up without hits, then hits for +25%',()=>{
  const s=setup(weapon),p=s.player,w=C.weapons[weapon].heavy;
  const rows=[],damage=[0,0,0],counts=[0,0,0];
  tick(s,{heavy:true});
  for(let i=0;i<260 && p.action==='heavy';i++){
   if(!p.elapsed){
    rows.push(S.frame(p,s.time).name);
    assert.equal(p.duration,w.duration+(p.combo===3?delay:0));
    assert.ok(p.stamina>=0);
   }
   tick(s,{heavy:p.elapsed===1/60&&p.combo<3});
   for(const e of s.events)if(e.type==='hit'){
    counts[p.combo-1]++;
    damage[p.combo-1]+=e.value;
    if(p.combo===3){
     const target=w.duration*.56+delay;
     assert.ok(p.elapsed>=target&&p.elapsed<target+1/60+.0001);
    }
   }
  }
  assert.deepEqual(rows,['heavy','heavy2','heavy3'].map(a=>weapon+'-'+a));
  assert.deepEqual(damage,[w.damage,w.damage,Math.round(w.damage*1.25)]);
  assert.deepEqual(counts,weapon==='twins'?[2,2,1]:[1,1,1]);
  assert.equal(p.action,'idle');assert.equal(p.combo,0);
 });
}
test('a heavy tap cannot generate extra attacks, and light and heavy never share a chain',()=>{
 for(const [a,b] of [['heavy','attack'],['attack','heavy'],['heavy','heavy']]){
  const s=setup('sword'),p=s.player;
  tick(s,{[a]:true});for(let i=0;i<80&&p.action===a;i++)tick(s);
  assert.equal(p.action,'idle');assert.equal(p.combo,1);
  tick(s,{[b]:true});assert.equal(p.combo,a===b?2:1);
  for(let i=0;i<100;i++)tick(s);
  assert.equal(p.action,'idle');assert.equal(p.combo,0);
 }
});
test('heavy finisher can be interrupted during the extra wind-up',()=>{
 const s=setup('sword'),p=s.player;advanceTo(s,3);
 const hp=s.enemies[0].hp;
 s.projectiles.push({x:p.x,y:16,vx:0,vy:0,life:1});tick(s);
 assert.equal(p.action,'hurt');assert.equal(p.combo,0);
 for(let i=0;i<65;i++)tick(s);
 assert.equal(s.enemies[0].hp,hp);
});
test('insufficient stamina, a weapon switch or a new room drops the heavy chain',()=>{
 for(const mode of ['empty','switch','room']){
  const s=setup('sword'),p=s.player;advanceTo(s,2);
  if(mode==='room')C.enter(s);
  else {
   while(p.action==='heavy')tick(s);
   if(mode==='empty')p.stamina=0;
   tick(s,{heavy:true,switchWeapon:mode==='switch'});
  }
  assert.equal(p.combo,mode==='switch'?1:0);
  if(mode==='switch')assert.equal(p.weapon,'spear');
 }
});

const Kael=require('./ashveil/dist/kael.js');
function pixels(weapon,kind,n,q,release=0){
 return Buffer.from(Kael.pose(weapon,kind,n,q,release).img.data);
}
for(const weapon of Object.keys(C.weapons)){
 test(weapon+' armour and cloth connect at every joint and settle to the same ready pose',()=>{
  const ready=pixels(weapon,'idle',0,0);
  for(const [kind,length] of Object.entries(C.chains)){
   let carry=ready;
   for(let i=1;i<=length;i++){
    assert.ok(pixels(weapon,kind,i,0).equals(carry),kind+' '+i+' start');
    carry=pixels(weapon,kind,i,1);
    if(i<length)assert.ok(pixels(weapon,kind,i,1,1).equals(ready),'early release');
   }
   assert.ok(carry.equals(ready),kind+' final');
  }
 });
 test(weapon+' third heavy has a moving preparation then the contact frame matches damage',()=>{
  const t=C.weapons[weapon].heavy.duration,w=C.windups[weapon];
  const at=ms=>Kael.segmentFor(weapon,'heavy',3,ms/(t+w));
  assert.equal(at(w).j,3);
  const hit=at(t*.56+w);
  assert.equal(hit.j,4);assert.ok(Math.abs(hit.q-.56)<1e-6);
  assert.ok(!pixels(weapon,'heavy',3,0).equals(pixels(weapon,'heavy',3,w/(t+w))));
 });
}
test('armory cannot carry buffered damage to a different weapon',()=>{
 const s=setup('sword');advanceTo(s,2);tick(s,{heavy:true});
 C.equip(s.player,'twins');
 assert.equal(s.player.buffer,null);
 tick(s,{heavy:true});assert.equal(s.player.combo,1);assert.equal(s.player.weapon,'twins');
});
test('hammer cannot chain for free in shallow water',()=>{
 const s=setup('hammer');s.regenMult=.55;advanceTo(s,2);
 s.player.stamina=0;
 tick(s,{heavy:true});
 for(let i=0;i<75;i++)tick(s);
 assert.equal(s.player.action,'idle');assert.equal(s.player.combo,0);
});
