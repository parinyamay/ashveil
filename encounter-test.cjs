'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const Combat = require('./ashveil/dist/core.js');
const dt = 1/60;

// Start with a bare arena so that each tell, hitbox and response can be
// checked independently of the route generator. All actions use Combat.step.
function arena(kind, distance=32, height=0) {
  const s=Combat.newRun(87);
  s.player.x=250;
  const x=s.player.x+distance;
  s.platforms=height ? [{x:x-40,w:80,y:height}] : [];
  s.enemies=[Combat.enemy(kind,x,height)];
  return s;
}
function advance(s,frames=1,input={}) {
  const events=[];
  for (let i=0; i<frames; i++) {
    Combat.step(s,dt,i===0 ? input : {move:input.move});
    events.push(...s.events);
  }
  return events;
}
function nearImpact(s,remaining=.1) {
  const e=s.enemies[0];
  if(e.action!=='windup') advance(s);
  assert.equal(e.action,'windup');
  for(let i=0; i<120 && e.duration-e.elapsed>remaining; i++) advance(s);
  assert(e.duration-e.elapsed<=remaining);
  return e;
}
test('combat exposes the room factory and world state for seed-stable travel',()=>{
  const s=Combat.newRun(872);
  assert.equal(s.mode,'classic');
  assert.equal(s.node.biome,'ramparts');
  assert.equal(typeof Combat.enter,'function');
  assert.equal(typeof Combat.random,'function');
  assert.equal(typeof Combat.enemy,'function');
});
test('a sentry fires a locked arrow from its ledge and can be reached by jumping',()=>{
  const s=arena('archer',126,48), e=s.enemies[0];
  advance(s);
  assert.equal(e.move,'arrow');
  assert.equal(e.aimX,s.player.x);
  nearImpact(s);
  advance(s,8);
  assert.equal(s.projectiles[0].kind,'arrow');
  assert.equal(s.enemies[0].y,48);
  const dodge=structuredClone(s);
  advance(s,45);
  assert(s.player.hp<100);
  advance(dodge,38,{move:1,roll:true});
  assert.equal(dodge.player.hp,100);
  advance(dodge,43,{move:1,jump:true});
  assert.equal(dodge.player.y,48);
  const events=advance(dodge,32,{heavy:true,move:-1});
  assert(events.some(ev=>ev.type==='kill'));
});
test('shield knight catches frontal light attacks but exposes its back after a roll',()=>{
  const s=arena('knight'), e=s.enemies[0];
  assert(advance(s,15,{attack:true}).some(ev=>ev.type==='block'));
  assert.equal(e.hp,e.maxHp);
  const other=arena('knight'), knight=other.enemies[0];
  advance(other,18);
  advance(other,29,{move:1,roll:true});
  assert(other.player.x>knight.x);
  advance(other,16,{move:-1,attack:true});
  assert.equal(knight.maxHp-knight.hp,24);
});
test('cultist locks a poison pool to the warned floor and allows escape',()=>{
  const s=arena('cultist',125), e=nearImpact(s,.65);
  assert.equal(e.move,'poison');
  const dodge=structuredClone(s);
  advance(dodge,84,{move:1});
  assert.equal(dodge.player.hp,100);
  const events=advance(s,106);
  assert.equal(s.projectiles[0].kind,'poison');
  assert(events.filter(ev=>ev.type==='hurt').length>=2);
  assert.equal(s.projectiles[0].x,e.aimX);
});
test('a grave warden completes its windup through a heavy hit',()=>{
  const s=arena('warden'),e=s.enemies[0];
  advance(s,29,{heavy:true});
  assert.equal(e.move,'slam');
  assert.equal(e.action,'windup');
  assert(e.hp<e.maxHp);
  assert(!Combat.canParry(e));
  advance(s,48);
  assert(s.player.hp<100);
});
test('wraith floats through an intervening ledge towards the player',()=>{
  const s=arena('wraith',111), e=s.enemies[0];
  s.player.y=84;
  s.platforms.push({x:190,w:90,y:84});
  s.platforms.push({x:180,w:300,y:50});
  advance(s,95);
  assert(e.y>65);
  assert.equal(e.action,'windup');
  assert(Combat.canParry(e));
});
test('an acolyte heals a wounded ally once, without resurrecting dead enemies',()=>{
  const s=arena('acolyte',135), e=s.enemies[0];
  const ally=Combat.enemy('guard',s.player.x+225);
  ally.hp=14;
  s.enemies.push(ally);
  advance(s);
  assert.equal(e.move,'mend');
  const interrupted=structuredClone(s);
  interrupted.enemies[1].hp=0;
  advance(interrupted,77);
  assert.equal(interrupted.enemies[1].hp,0);
  const events=advance(s,77);
  assert.equal(events.filter(ev=>ev.type==='mend').length,1);
  assert(ally.hp>14 && ally.hp<=ally.maxHp);
});
test('upgrades and run blessings apply within caps, training awards no kills',()=>{
  const s=arena('guard'), p=s.player;
  s.boons=['echo','grace'];
  p.hp=65;
  nearImpact(s);
  advance(s,9,{parry:true});
  assert.equal(p.stamina,98);
  advance(s,42,{attack:true});
  assert.equal(p.hp,68);
  s.healAmount=62;
  s.regenMult=1.25;
  p.hp=10;
  p.stamina=0;
  p.regenDelay=0;
  advance(s,60,{heal:true});
  assert.equal(p.hp,72);
  assert(Math.abs(p.stamina-43.75)<.001);
  const practice=arena('guard');
  practice.training=practice.enemies[0].training=true;
  practice.player.hp=1;
  practice.boons=['grace','blood'];
  advance(practice,60);
  assert.equal(practice.player.hp,1);
  const events=advance(practice,44,{heavy:true});
  assert.equal(practice.enemies[0].hp,0);
  assert.equal(practice.kills,0);
  assert(!events.some(ev=>ev.type==='kill'));
  assert.equal(practice.player.hp,1);
});
function keeper(move,phase2=false,distance=30) {
  // Find this opening in the real pattern, with a fresh arena at every index.
  for(let i=0;i<10;i++) {
    const s=arena('keeper',distance), e=s.enemies[0];
    e.enraged=phase2;
    e.cycle=i;
    advance(s);
    if(e.action==='windup' && e.move===move) return s;
  }
  assert.fail('Missing Bell Keeper opening '+move);
}
test('the Keeper adds exactly four new openings in phase two',()=>{
  const phases=[['swing','slam','delayed','charge'],['wave','double','debris','resonance']];
  for(const phase2 of [false,true]) {
    const openings=new Set();
    for(let i=0;i<8;i++) {
      const s=arena('keeper'), e=s.enemies[0];
      e.enraged=phase2;
      e.cycle=i;
      advance(s);
      assert.equal(e.action,'windup');
      openings.add(e.move);
      assert.equal(Combat.canParry(e),['swing','delayed','charge'].includes(e.move));
    }
    assert.deepEqual(openings,new Set(phase2 ? phases.flat() : phases[0]));
  }
});
test('correct parries intercept bell swing, delayed strike and the travelling charge',()=>{
  for(const move of ['swing','delayed','charge']) {
    const s=keeper(move,false,move==='charge'?170:30);
    const e=nearImpact(s);
    const miss=structuredClone(s);
    advance(miss,12);
    assert(miss.player.hp<100,move);
    advance(s,12,{parry:true});
    assert.equal(s.parries,1,move);
    assert.equal(s.player.hp,100);
    assert.equal(Combat.counterTarget(s),e);
    advance(s,32,{attack:true});
    assert.equal(s.criticals,1);
  }
});
test('jump evades ground slam and an expanding wave, double slam strikes twice',()=>{
  for(const move of ['slam','wave']) {
    const s=keeper(move,true,move==='wave'?85:30);
    nearImpact(s,.18);
    const miss=structuredClone(s);
    advance(miss,45,{parry:true});
    assert(miss.player.hp<100,move);
    if(move==='wave') {
      advance(s,14);
      assert.equal(s.projectiles.filter(b=>b.kind==='wave').length,2);
    }
    advance(s,44,{jump:true});
    assert.equal(s.player.hp,100,move);
  }
  const s=keeper('double',true);
  const events=advance(s,125);
  assert.equal(events.filter(ev=>ev.type==='hurt').length,2);
  assert(events.some(ev=>ev.type==='windup'&&ev.value==='repeat'));
});
test('falling debris leaves safe gaps and resonance can be rolled through',()=>{
  const s=keeper('debris',true), e=s.enemies[0];
  assert(e.zones.length>=4);
  const dodge=structuredClone(s);
  advance(s,82);
  assert(s.player.hp<100);
  advance(dodge,25,{move:1});
  advance(dodge,57);
  assert.equal(dodge.player.hp,100);
  const blast=keeper('resonance',true);
  nearImpact(blast);
  const jump=structuredClone(blast);
  advance(jump,17,{jump:true});
  assert(jump.player.hp<100);
  advance(blast,17,{roll:true});
  assert.equal(blast.player.hp,100);
});
test('a fresh, unupgraded player can defeat both Keeper phases using normal controls',()=>{
  const s=arena('keeper',240), e=s.enemies[0],p=s.player;
  let transitions=0;
  for(let frame=0;frame<60*100 && e.hp && p.hp;frame++) {
    const d=Math.abs(p.x-e.x),move=Math.sign(e.x-p.x)||1;
    let input={};
    if (Combat.counterTarget(s)) input={attack:true};
    else if (e.action==='windup') {
      const left=e.duration-e.elapsed;
      if(Combat.canParry(e)) input={move:d>34?move:0,parry:left<.1};
      else if(['slam','double','repeat','wave'].includes(e.move)) input={jump:left<.12};
      else input={roll:left<.1,move};
    } else if(d>44) input={move};
    else if(e.action==='attack' && e.elapsed<.18 && p.stamina>54) input={move,heavy:true};
    Combat.step(s,dt,input);
    transitions+=s.events.filter(ev=>ev.type==='phase2').length;
  }
  assert.equal(transitions,1);
  assert.equal(e.hp,0);
  assert(p.hp>0);
  assert.equal(s.kills,1);
});

const pilot=require('./scripts/pilot.cjs')(Combat);

for(const path of ['woods','gaol']) test('a fresh sword run can complete the '+path+' route using normal inputs',()=>{
  const World=require('./ashveil/dist/world.js');
  for(const seed of [11,17,82,119]) {
    const s=Combat.newRun(seed,'sword',{mode:'story'});
    const rooms=new Set();
    let phases=0;
    for(let frame=0;frame<60*1800 && !['won','dead'].includes(s.phase);frame++){
      if(s.phase==='choice') Combat.choose(s,pilot.choice(s));
      else if(s.phase==='fork') World.branch(s,path,Combat.enter);
      else {
        rooms.add(s.room);
        Combat.step(s,dt,pilot.input(s));
        phases+=s.events.filter(ev=>ev.type==='phase2').length;
      }
    }
    const context=JSON.stringify({seed,path,room:s.room,x:s.player.x,hp:s.player.hp,kills:s.kills});
    assert.equal(s.phase,'won',context);
    assert.equal(s.path,path);
    assert.equal(rooms.size,s.route.length+1);
    assert.equal(phases,1);
    assert(s.parries>0 && s.criticals>0);
    assert(s.profile.lore.includes('core'));
  }
});

test('the browser pilot serializes and clears Classic with ordinary inputs',()=>{
  const createPilot=require('./scripts/pilot.cjs');
  const pilot=Function('Combat','return ('+createPilot.toString()+')(Combat)')(Combat);
  for(const weapon of Object.keys(Combat.weapons)) {
    const s=Combat.newRun(17,weapon);
    for(let i=0;i<60*200 && !['dead','won'].includes(s.phase);i++) {
      if(s.phase==='choice') Combat.choose(s,pilot.choice(s));
      else Combat.step(s,dt,pilot.input(s));
    }
    assert.equal(s.phase,'won',weapon);
    assert.equal(s.node.boss,'veyr');
  }
});

test('walking into a travelling charge triggers contact before the locked endpoint',()=>{
  const s=keeper('charge',false,170),e=s.enemies[0];
  const events=advance(s,70,{move:1});
  assert.equal(events.filter(ev=>ev.type==='hurt').length,1);
  assert(e.x>e.aimX);
  const evade=keeper('charge',false,170);
  advance(evade,44,{move:1});
  advance(evade,32,{move:1,roll:true});
  assert.equal(evade.player.hp,100);
  assert(evade.player.x>evade.enemies[0].x);
});
