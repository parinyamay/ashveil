const test=require('node:test'),assert=require('node:assert/strict');
const C=require('./ashveil/dist/core.js'), Motion=require('./ashveil/dist/motion.js'), Sprites=require('./ashveil/dist/sprites.js');
const tick=(s,input)=>C.step(s,1/60,input);
function arena(weapon='sword'){
 const s=C.newRun(17,weapon);
 s.enemies=[Object.assign(C.enemy('warden',88),{hp:900,action:'hurt',duration:10})];
 return s;
}
function finish(s){
 for(let i=0;i<60&&s.player.action==='attack';i++)tick(s);
 assert.equal(s.player.action,'idle');
}
for(const [weapon,{light}] of Object.entries(C.weapons)){
 test(weapon+' links four taps, one hit and one stamina charge each, then resets',()=>{
  const s=arena(weapon),p=s.player, hits=[], order=[];
  tick(s,{attack:true});
  for(let i=0;i<190 && p.action==='attack';i++){
   if(!p.elapsed)order.push(p.combo);
   const queue=p.combo<4 && p.elapsed===1/60;
   const before=p.stamina;
   tick(s,{attack:queue});
   if(queue)assert.equal(p.stamina,before);
   for(const e of s.events)if(e.type==='hit')hits.push(e.value);
  }
  assert.deepEqual(order,[1,2,3,4]);
  const d=light.damage;
  assert.deepEqual(hits,[d,d,d,Math.round(d*1.15)]);
  assert.equal(p.combo,0);
  p.stamina=100;tick(s,{attack:true});assert.equal(p.combo,1);
 });
 test(weapon+' carries grip, torso, knees and second hand through all three links',()=>{
  const u={kind:'hero',weapon,action:'attack',grounded:true};
  const poses=new Set();
  for(let combo=1;combo<=4;combo++){
   const p={...u,combo}, at=q=>Motion.sample({...p,progress:q},0,0);
   assert.equal(Sprites.frame(p,0).name,weapon+'-attack'+(combo===1?'':combo));
   const v=at(light.point);
   assert.ok(Math.max(v.arc,v.offArc)>.95);
   poses.add(JSON.stringify(v));
   if(combo===4)break;
   const last=at(Sprites.link), next=Motion.sample({...p,combo:combo+1,progress:0},0,0);
   for(const k of ['angle','hx','hy','lean','crouch','off','ox','oy'])assert.ok(Math.abs(last[k]-next[k])<.001,k);
   assert.equal(Sprites.frame({...p,progress:1},0).index,Sprites.link*(Sprites.sheets.hero.count-1));
  }
  assert.equal(poses.size,4);
 });
}
test('a single tap returns to the idle atlas without playing the next cut',()=>{
 const s=arena(),p=s.player;
 tick(s,{attack:true});finish(s);
 const frames=[];
 for(let i=0;i<22;i++){
  const frame=Sprites.frame(p,s.time);
  if(frame.name==='sword-attack')frames.push(frame.index);
  else assert.equal(frame.name,'sword-idle');
  tick(s);
 }
 assert.deepEqual([...new Set(frames)],[20,21,22,23,24,25]);
 assert.equal(p.combo,0);
});
test('late tap continues, waiting, dodging, switching and jumping break the chain',()=>{
 for(const [input,wait,action,combo] of [[{},5,'attack',2],[{},24,'attack',1],[{roll:true},2,'roll',0],[{switchWeapon:true},3,'attack',1],[{jump:true},0,'plunge',0]]){
  const s=arena();tick(s,{attack:true});finish(s);
  for(let i=0;i<wait;i++)tick(s);
  tick(s,{attack:true,...input});
  assert.equal(s.player.action,action);assert.equal(s.player.combo,combo);
 }
});
test('queued taps collapse to one and insufficient stamina or taking damage cancels the queue',()=>{
 const s=arena(),p=s.player;
 for(let i=0;i<6;i++)tick(s,{attack:true});
 finish(s);assert.equal(p.combo,2);
 p.stamina=18;tick(s,{attack:true});tick(s,{attack:true});finish(s);
 assert.ok(p.stamina>=0&&p.stamina<1);assert.equal(p.combo,0);
 p.stamina=100;tick(s,{attack:true});tick(s,{attack:true});
 s.projectiles.push({x:p.x,y:16,vx:15,vy:0,life:2});
 tick(s);assert.equal(p.action,'hurt');assert.equal(p.combo,0);assert.equal(p.buffer,null);
});
