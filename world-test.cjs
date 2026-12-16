const {test}=require('node:test'), assert=require('node:assert/strict');
const World=require('./ashveil/dist/world.js');
const Combat=require('./ashveil/dist/core.js');
test('both paths are reproducible, contain the fork and terminate in one Keeper arena',()=>{
 for(let seed=0;seed<500;seed++) for(const path of ['woods','gaol']){
  const route=World.graph(seed,path);
  assert.deepEqual(route,World.graph(seed,path));
  assert.deepEqual([...new Set(route.map(n=>n.biome))],['ramparts',path,'cloister']);
  assert.equal(route.at(-1).boss,'keeper');
  assert.equal(route.filter(n=>n.boss).length,1);
  for(const area of new Set(route.map(n=>n.biome))){
   const rooms=route.filter(n=>n.biome===area);
   assert.ok(rooms.length>=4 && rooms.length<=7);
  }
 }
});
test('story begins safely at the Last Ember, classic starts on the ramparts',()=>{
 assert.equal(Combat.newRun().node.biome,'ramparts');
 const s=Combat.newRun(3,'spear',{mode:'story'});
 assert.equal(s.node.type,'hub'); assert.equal(s.player.weapon,'spear');
 assert.ok(s.objects.some(o=>o.kind==='gate'));
});
test('safe v1 migration keeps settings, weapon and victories without modifying v1',()=>{
 const v1={lang:'th',weapon:'twins',music:0,sound:false,best:17,wins:3,shake:false};
 const data=new Map([['ashveil.v1',JSON.stringify(v1)]]);
 const store={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const prefs=World.load(store,{});
 for(const [k,v] of Object.entries(v1)) assert.equal(prefs[k],v);
 prefs.story.shards=43;World.save(store,prefs);
 assert.equal(World.load(store,{}).story.shards,43);
 assert.deepEqual(JSON.parse(data.get('ashveil.v1')),v1);
 data.set('ashveil.v4','{');
 assert.equal(World.load(store,{}).best,17);
});
test('permanent attributes are capped and isolated from Classic',()=>{
 const profile=World.profile({shards:999}); for(let i=0;i<5;i++)World.buy(profile,'heart');
 const before=profile.shards;assert.equal(World.buy(profile,'heart'),false);
 assert.equal(profile.shards,before);
 const s=Combat.newRun(12,'sword',{mode:'story',profile});
 assert.equal(s.player.maxHp,124);assert.equal(Combat.newRun().player.maxHp,100);
});
test('small and empty boon pools never offer missing values',()=>{
 const s={profile:World.profile(),boons:['heart','breath','flask','fury','blood'],rng:1};
 assert.deepEqual(World.offer(s,()=>0),['feather']);
 s.boons.push('feather');assert.deepEqual(World.offer(s,()=>0),[]);
});
function story(seed=8,profile=World.profile()){return Combat.newRun(seed,'sword',{mode:'story',profile})}
function use(s,x,y=0){Object.assign(s.player,{x,y,grounded:true});Combat.step(s,1/60,{interact:true})}
test('clearing every required fight permits both routes and all gates with no dead ends',()=>{
 for(const path of ['woods','gaol'])for(let seed=1;seed<=40;seed++){
  const s=story(seed);use(s,s.exitX);
  for(let room=1;room<=s.total;room++){
   assert.equal(s.room,room);assert.equal(s.phase,'play');
   assert.ok(s.enemies.every(e=>e.hp>0&&e.x>0&&e.x<s.width));
   if(!s.node.optional&&!s.node.boss){use(s,s.exitX);assert.equal(s.room,room)}
   if(s.node.beacons)for(const o of s.objects)use(s,o.x,o.y);
   if(!s.node.optional)s.enemies.forEach(e=>e.hp=0);
   use(s,s.exitX);
   if(s.phase==='choice')Combat.choose(s,0);
   if(s.phase==='fork'){assert.equal(World.branch(s,'invalid',Combat.enter),false);World.branch(s,path,Combat.enter)}
  }
  assert.equal(s.phase,'won');assert.equal(s.path,path);assert.equal(s.profile.wins,1);
  assert.ok(s.profile.lore.includes('core'));assert.ok(s.profile.shards>=25);
 }
});
test('death keeps collected shards, drops temporary blessings and starts at the hub',()=>{
 const s=story();use(s,s.exitX);s.boons.push('heart');s.profile.shards=14;
 s.player.hp=1;s.enemies[0].x=s.player.x+20;
 for(let i=0;i<150&&s.phase==='play';i++)Combat.step(s,1/60);
 assert.equal(s.phase,'dead');World.settle(s);World.settle(s);
 const next=story(19,s.profile);
 assert.equal(next.profile.deaths,1);assert.equal(next.profile.shards,14);assert.equal(next.node.type,'hub');assert.deepEqual(next.boons,[]);
});
test('secret detour returns to same enemies and cannot duplicate chest',()=>{
 const s=story();s.room=s.route.findIndex(n=>n.type==='traversal')+1;Combat.enter(s);
 const door=s.objects.find(o=>o.kind==='secret'),enemies=s.enemies;
 use(s,door.x,door.y);assert.equal(s.node.type,'secret');
 use(s,375,117);use(s,375,117);assert.equal(s.profile.shards,8);
 use(s,s.exitX);assert.equal(s.node.type,'traversal');assert.equal(s.enemies,enemies);assert.ok(door.used);
});
test('a real training encounter allows a parry without risking progress',()=>{
 const s=story();use(s,465);let caught=false;
 for(let i=0;i<260;i++){
  const e=s.enemies[0];Combat.step(s,1/60,{parry:e?.action==='windup'&&e.duration-e.elapsed<.12});
  if(s.parries){caught=true;break}
 }
 assert.ok(caught);assert.equal(s.profile.shards,0);
});
test('high beacons unlock their gate independently of remaining enemies',()=>{
 const s=story();assert.equal(World.graph(3,'woods').length,21);
 s.room=s.route.findIndex(n=>n.beacons)+1;Combat.enter(s);
 assert.equal(s.objects.filter(o=>o.kind==='beacon').length,3);
 const before=s.room;use(s,s.exitX);assert.equal(s.room,before);
 for(const o of s.objects.filter(o=>o.kind==='beacon'))use(s,o.x,o.y);
 assert.ok(s.enemies.some(e=>e.hp));assert.equal(World.open(s),true);
 use(s,s.exitX);assert.equal(s.room,before+1);
});
test('the shrine grants permanent upgrades, unlocks and the core boon persists after reload',()=>{
 const p=World.profile({shards:300});
 for(const key of ['breath','regen','potion','letter','grace'])assert.ok(World.buy(p,key));
 const s=story(42,p);assert.equal(s.player.maxStamina,107);assert.equal(s.healAmount,50);assert.equal(s.regenMult,1.08);
 assert.ok(p.lore.includes('letter'));
 s.phase='won';World.settle(s);
 const t=story(43,World.profile(JSON.parse(JSON.stringify(p))));
 t.boons.push('heart','fury','breath','flask','blood','feather');
 assert.deepEqual(World.offer(t,()=>0),['grace','echo']);
 assert.equal(t.profile.wins,1);
});
test('secret return preserves future seeded gameplay',()=>{
 const a=story(42),b=story(42);
 for(const s of [a,b]){
  s.room=s.route.findIndex(n=>n.type==='traversal')+1;Combat.enter(s);
 }
 const o=a.objects.find(v=>v.kind==='secret');use(a,o.x,o.y);use(a,a.exitX);
 assert.equal(a.rng,b.rng);
});
test('players can navigate high stairs after a missed jump without leaving the room',()=>{
 const s=story(88);s.room=s.route.findIndex(n=>n.beacons)+1;Combat.enter(s);
 const o=s.objects[0];
 s.player.x=o.x+16;
 const pilot=require('./scripts/pilot.cjs')(Combat);
 for(let i=0;i<780&&!o.used;i++)Combat.step(s,1/60,pilot.input(s));
 assert.equal(o.used,true);
});
