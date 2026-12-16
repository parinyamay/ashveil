// Story progress is shared between attempts. Room, inventory and RNG belong to the run.
const World = (() => {
 'use strict';
 const tuning=typeof module!=='undefined'?require('./balance.js'):Balance;
 const classicRooms=['ramparts','cloister','bridge','throne'];
 const upgrades={heart:[8,3],breath:[8,3],regen:[10,3],potion:[10,3],grace:[18,1],letter:[8,1]};
 const memories=['veil','wood','iron','vow','thread','last','letter','core'];
 const int=(v,max=1e8)=>Number.isSafeInteger(v)?Math.min(max,Math.max(0,v)):0;
 function profile(raw={}){
  raw=raw||{};
  const p={shards:int(raw.shards),deaths:int(raw.deaths),wins:int(raw.wins),best:int(raw.best),
   seen:!!raw.seen,levels:{},lore:memories.filter(k=>Array.isArray(raw.lore)&&raw.lore.includes(k))};
  for(const [key,[,max]] of Object.entries(upgrades))p.levels[key]=int(raw.levels?.[key],max);
  return p;
 }
 function load(store,defaults){
  for(const key of ['ashveil.v4','ashveil.v1']){
   try{
    const obj=JSON.parse(store.getItem(key));
    if(!obj||typeof obj!=='object'||Array.isArray(obj))continue;
    const out={...defaults,story:profile(key==='ashveil.v4'?obj.story:null)};
    if(['th','en'].includes(obj.lang))out.lang=obj.lang;
    if(['sword','spear','hammer','twins'].includes(obj.weapon))out.weapon=obj.weapon;
    for(const k of ['master','sfx','ambient','indicators'])if(Number.isFinite(obj[k]))out[k]=int(obj[k],100);
    if([50,75,100].includes(obj.aura))out.aura=obj.aura;
    for(const k of ['telegraph','intensity'])if([0,1,2].includes(obj[k]))out[k]=obj[k];
    for(const k of ['sound','shake','fan','reduceFlash','colorblind','dynamic'])if(typeof obj[k]==='boolean')out[k]=obj[k];
    if(Number.isFinite(obj.music))out.music=int(obj.music,100);
    for(const k of ['best','wins'])out[k]=int(obj[k]);
    return out;
   }catch{}
  }
  return {...defaults,story:profile()};
 }
 function save(store,prefs){
  try{store.setItem('ashveil.v4',JSON.stringify(prefs));return true}catch{return false}
 }
 function price(p,key){return upgrades[key][0]*(p.levels[key]+1)}
 function buy(p,key){
  if(!Object.hasOwn(upgrades,key)||p.levels[key]>=upgrades[key][1]||p.shards<price(p,key))return false;
  p.shards-=price(p,key);p.levels[key]++;
  if(key==='letter'&&!p.lore.includes(key))p.lore.push(key);
  return true;
 }
 function classic(room){
  const biome=classicRooms[room-1];
  return {biome,type:biome==='throne'?'boss':'combat',boss:biome==='throne'?'veyr':null};
 }
 const areas={
  ramparts:{foes:['guard','guard','hound','archer','brute','knight','guard','mage'],elite:'knight',lore:'veil',stop:'treasure'},
  woods:{foes:['hound','cultist','archer','wraith','hound','guard','cultist','brute'],elite:'cultist',lore:'wood',stop:'shrine'},
  gaol:{foes:['guard','warden','mage','knight','archer','wraith','hound','warden'],elite:'warden',lore:'iron',stop:'shrine'},
  cloister:{foes:['knight','acolyte','guard','wraith','brute','mage','warden','archer'],elite:'warden',lore:'vow',stop:'rest'}
 };
 // Authored encounter groups, ledge patterns and optional routes are shuffled separately from combat.
 const layouts=[
  {w:2410,slots:[223,475,625,960,1220,1540,1690,2050,2200],steps:[340,810,1370,1830]},
  {w:2580,slots:[254,430,720,1030,1170,1510,1800,1970,2320],steps:[540,835,1320,2120]},
  {w:2260,slots:[232,550,710,997,1320,1460,1790,2010],steps:[340,835,1590,1870]},
  {w:2100,slots:[290,620,965,1320,1660,1870],steps:[380,780,1110,1430]},
 ];
 const hub={type:'hub',biome:'hub',optional:true};
 function graph(seed,path){
  let n=seed>>>0;
  const roll=max=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor(n/4294967296*max)};
  const route=[];
  for(const biome of ['ramparts',...(['woods','gaol'].includes(path)?[path,'cloister']:[])]){
   const area=areas[biome],order=roll(2)?['traversal','combat']:['combat','traversal'];
   const types=['combat',...order,'elite','combat',area.stop];
   if(biome!=='cloister')types.splice(4,0,'beacons');
   const start=roll(3);
   let fight=0;
   types.forEach((type,i)=>{
    const layout=type==='combat'?(start+fight++)%3:3;
    route.push({biome,type,layout,variant:type==='beacons'?start:roll(8),beacons:type==='beacons',optional:!['combat','elite'].includes(type),
     reward:type==='elite',fork:biome==='ramparts'&&i===types.length-1,ordinal:i+1});
   });
  }
  if(['woods','gaol'].includes(path))route.push({type:'boss',biome:'cloister',boss:'keeper',ordinal:7});
  return route;
 }
 function applyStats(s){
  const p=s.player,l=s.profile.levels;
  p.maxHp=100+l.heart*8;p.maxStamina=100+l.breath*7;
  p.hp=p.maxHp;p.stamina=p.maxStamina;
  s.healAmount=tuning.player.heal+l.potion*5;s.regenMult=1+l.regen*.08;
 }
 function attach(s,options={}){
  s.mode=options.mode==='story'?'story':'classic';
  if(options.mode==='trial')s.mode='trial';
  if(s.mode!=='story')return;
  s.profile=options.profile||profile();s.room=0;s.path=null;s.route=graph(s.seed);
  s.total=graph(s.seed,'woods').length;s.earned=0;s.dirty=false;s.secret=false;s.returnPoint=null;
  applyStats(s);
 }
 function object(s,kind,x,y=0,id){s.objects.push({kind,x,y,used:false,id})}
 function stairs(s,x){
  s.platforms.push({x,y:38,w:76},{x:x+85,y:78,w:78},{x:x+174,y:117,w:84});
 }
 function enter(s,enemy,random){
  if(s.mode!=='story'){s.node=classic(s.room);return false}
  const room=s.room?s.route[s.room-1]:hub;
  const node=s.node=s.secret?{...room,type:'secret',optional:true,reward:false}:room;
  const {type,biome}=node;
  s.objects=[];s.hazards=[];s.training=false;s.regenMult=1+s.profile.levels.regen*.08;
  s.status='';s.dialog=null;s.curse=0;s.poisonTime=0;
  if(type==='hub'){
   s.width=1040;s.exitX=950;s.player.x=100;
   for(const [kind,x] of Object.entries({fire:100,elara:190,mordren:330,training:465,nyra:690,shrine:795,gate:950}))object(s,kind,x);
   return true;
  }
  if(node.boss){s.width=520;s.exitX=474;s.enemies.push(enemy(node.boss,396));return true}
  const area=areas[biome],layout=layouts[node.layout];
  if(node.beacons){
   s.width=2490;
   // Each ascent is within the 64 px jump apex. Lanterns illuminate the next crossing.
   for(let i=0;i<3;i++){
    const x=185+i*786+node.variant*25;
    stairs(s,x);object(s,'beacon',x+216,117);
    s.enemies.push(enemy(['guard','hound',area.elite][i],x+520));
   }
  }else if(type==='secret'){
   s.width=690;stairs(s,154);object(s,'chest',375,117);object(s,'fragment',496,0,biome==='ramparts'?'thread':'last');
  }else if(['treasure','rest','shrine'].includes(type)){
   s.width=750;stairs(s,175);object(s,type==='treasure'?'chest':type,275);
   object(s,'fragment',385,117,area.lore);
   if(type==='shrine')object(s,'rest',520);
  }else{
   s.width=layout.w;
   for(const x of layout.steps){
    const y=34+random(s,15);s.platforms.push({x,y,w:95});
    if(type==='traversal')s.platforms.push({x:x+89,y:y+41,w:91});
   }
   if(type==='traversal'){
    object(s,'secret',layout.steps[1]+130,s.platforms[3].y);
    object(s,'chest',layout.steps[3]+123,s.platforms[7].y);
   }
   layout.slots.forEach((x,i)=>{
    if(type==='traversal'&&i%2)return;
    let kind=area.foes[(i+node.variant)%area.foes.length];
    if(biome==='ramparts'&&s.room===1&&i<3)kind=['guard','guard','hound'][i];
    const elite=type==='elite'&&i===layout.slots.length-1;
    if(elite)kind=area.elite;
    const y=kind==='archer'?46:0;
    if(y)s.platforms.push({x:x-42,y,w:84});
    const e=enemy(kind,x,y);
    if(biome==='woods'&&i===3&&kind!=='archer'&&!elite)e.ambush=true;
    e.elite=elite;tuning.scale(e,biome);
    s.enemies.push(e);
   });
   const hazard={woods:'poison',gaol:'water',cloister:'bell'}[biome];
   if(hazard)layout.steps.forEach((x,i)=>{
    s.hazards.push({kind:hazard,x:x-12,y:0,w:hazard==='water'?218:hazard==='bell'?126:96,timer:1.6+i*.74,active:hazard!=='bell'});
   });
  }
  s.exitX=s.width-54;
  return true;
 }
 function offer(s,random){
  const pool=['heart','fury','breath','flask','blood','feather'];
  if(s.profile.levels.grace)pool.push('grace');
  if(s.profile.lore.includes('core'))pool.push('echo');
  const left=pool.filter(id=>!s.boons.includes(id)),out=[];
  while(left.length&&out.length<3)out.push(left.splice(random(s,left.length),1)[0]);
  return out;
 }
 function advance(s,enter){
  if(s.node.fork){s.phase='fork';return}
  s.room++;enter(s);
 }
 function branch(s,path,enter){
  if(s.phase!=='fork'||!['woods','gaol'].includes(path))return false;
  s.path=path;s.route=graph(s.seed,path);s.room++;enter(s);return true;
 }
 function choose(s,index,enter){
  if(s.phase!=='choice'||!Number.isInteger(index)||!s.choices[index])return;
  const id=s.choices[index],p=s.player;s.boons.push(id);
  if(id==='heart'){p.maxHp+=30;p.hp+=30}
  if(id==='breath'){p.maxStamina+=30;p.stamina+=30}
  if(id==='flask'){p.maxFlasks++;p.flasks++}
  s.choices=[];s.phase='play';
  if(s.afterBoon==='advance')advance(s,enter);
  s.afterBoon=null;
 }
 function shards(s,n){s.earned+=n;s.profile.shards+=n;s.dirty=true}
 function recall(s,id){
  if(!s.profile.lore.includes(id)){s.profile.lore.push(id);s.dirty=true;shards(s,3)}
 }
 function open(s){
  if(s.node.beacons)return s.objects.every(o=>o.kind!=='beacon'||o.used);
  return s.cleared||s.node.optional;
 }
 function nearest(s){
  return s.objects.find(o=>!o.used&&Math.abs(o.x-s.player.x)<=33&&Math.abs(o.y-s.player.y)<24);
 }
 function update(s,dt,input,{hurt,emit,enemy,start}){
  const p=s.player;
  s.status='';s.regenMult=1+s.profile.levels.regen*.08;
  if(s.node.type==='hub'){
   s.time=0;
   if(s.training){
    if(Math.abs(p.x-510)>125){s.training=false;s.enemies=[];p.hp=p.maxHp}
    else if(!s.enemies[0]?.hp){
     const dummy=enemy('guard',530);dummy.training=true;s.enemies=[dummy];s.cleared=false;
    }
   }
   return;
  }
  for(const e of s.enemies){
   if(e.ambush&&p.x>e.x-86){
    e.ambush=false;e.alerted=true;emit(s,'ambush',e);
   }
  }
  for(const h of s.hazards){
   const inside=p.x>=h.x&&p.x<=h.x+h.w;
   if(h.kind==='bell'){
    h.timer-=dt;
    if(h.timer<=0){h.active=!h.active;h.timer=h.active?.32:3.4;if(h.active&&Math.abs(h.x-p.x)<260)emit(s,'bell',h)}
    if(inside&&h.active&&p.y<26&&!p.invuln){s.curse=4;hurt(s,9,p.dir)}
   }
   if(!inside||p.y>4)continue;
   if(h.kind==='water'){s.regenMult*=.66;s.status='water'}
   if(h.kind==='poison'){
    s.status='poison';
    if(!p.invuln&&s.poisonTime<=0){
     s.poisonTime=1.1;
     if(p.hp<=3)hurt(s,3,0);
     else{p.hp-=3;p.flash=.12;emit(s,'hurt',p,3)}
    }
   }
  }
  s.poisonTime=Math.max(0,s.poisonTime-dt);
  if(s.curse>0){s.curse-=dt;s.regenMult*=.6;s.status='curse'}
 }
 function settle(s){
  if(s.settled||s.mode!=='story'||!['won','dead'].includes(s.phase))return;
  s.settled=true;s.profile.best=Math.max(s.profile.best,s.kills);s.dirty=true;
  if(s.phase==='won'){s.profile.wins++;recall(s,'core');shards(s,25)}
  else s.profile.deaths++;
 }
 function exit(s,enter,random,emit,input={}){
  const p=s.player;
  for(const event of s.events)if(event.type==='kill'&&s.room)shards(s,1);
  if(s.node.boss&&s.cleared){s.phase='won';settle(s);return}
  if(!input.interact||!p.grounded||s.node.boss)return;
  const o=nearest(s);
  if(o){
   if(o.kind==='beacon'){
    o.used=true;shards(s,2);emit(s,'beacon',p,s.objects.filter(a=>a.used).length);return;
   }
   if(o.kind==='gate'){s.training=false;s.kills=s.criticals=s.parries=s.time=0;applyStats(s);p.flasks=p.maxFlasks;advance(s,enter);return}
   if(o.kind==='training'){s.training=!s.training;s.enemies=[];p.hp=p.maxHp;emit(s,'practice',p,s.training);return}
   if(o.kind==='secret'){
    s.returnPoint={x:p.x+30,y:p.y,roomState:{node:s.node,width:s.width,exitX:s.exitX,
     enemies:s.enemies,objects:s.objects,hazards:s.hazards,platforms:s.platforms,
     projectiles:s.projectiles,cleared:s.cleared,curse:s.curse,poisonTime:s.poisonTime}};
    o.used=true;s.secret=true;enter(s);return;
   }
   if(o.kind==='rest'||o.kind==='fire'){
    p.hp=p.maxHp;p.flasks=p.maxFlasks;o.used=o.kind==='rest';emit(s,'rest',p);return;
   }
   if(o.kind==='chest'){o.used=true;shards(s,8);p.flasks=Math.min(p.maxFlasks,p.flasks+1);emit(s,'chest',p,8);return}
   if(o.kind==='shrine'&&s.room){
    o.used=true;s.choices=offer(s,random);
    if(s.choices.length){s.afterBoon='stay';s.phase='choice'}else shards(s,6);
    return;
   }
   if(o.kind==='fragment'){o.used=true;recall(s,o.id);emit(s,'fragment',p,o.id)}
   s.dialog=o;s.phase='dialog';return;
  }
  if(!open(s)||Math.abs(p.x-s.exitX)>32||p.y!==0||!s.room)return;
  if(s.secret){
   const r=s.returnPoint;
   Object.assign(s,r.roomState,{secret:false,returnPoint:null,status:''});
   Object.assign(p,{x:r.x,y:r.y,vy:0,invuln:.5,grounded:true,buffer:null,target:null,action:'idle',duration:0,progress:0,elapsed:0});
   return;
  }
  if(!s.node.optional)p.flasks=Math.min(p.maxFlasks,p.flasks+1);
  if(s.node.reward){
   s.choices=offer(s,random);
   if(s.choices.length){s.afterBoon='advance';s.phase='choice';return}
  }
  advance(s,enter);
 }
 return {classic,open,graph,attach,enter,offer,choose,branch,update,exit,profile,load,save,buy,price,upgrades,nearest,memories,applyStats,settle};
})();
if(typeof module!=='undefined')module.exports=World;
