'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const Combat = require('./ashveil/dist/core.js');
const dt = 1 / 60;
function play(s, count, cmd = {}) {
  const events = [];
  for (let i = 0; i < count; i++) {
    Combat.step(s, dt, i === 0 ? cmd : {move: cmd.move});
    events.push(...s.events);
  }
  return events;
}
function duel() {
  const s = Combat.newRun(45);
  s.enemies.length = 1;
  s.enemies[0].x = s.player.x + 30;
  return s;
}
test('seed reproduces the room and the entire simulation', () => {
  const a = Combat.newRun(30), b = Combat.newRun(30);
  assert.notDeepEqual(a.platforms, Combat.newRun(31).platforms);
  for (let i=0; i<360; i++) {
    const cmd = {move: 1, jump:i%103===0, attack:i%37===0, roll:i%130===0};
    for(const s of [a,b]) Combat.step(s,dt,cmd);
  }
  assert.deepEqual(a,b);
});
test('jump reaches a platform and walks off its edge', () => {
  const s = Combat.newRun(43);
  const q = s.platforms[0];
  s.player.x = q.x+15;
  play(s, 55, {jump:true});
  assert.equal(s.player.y,q.y);
  assert(s.player.grounded);
  play(s, 45, {move:-1});
  assert.equal(s.player.y,0);
});
test('heavy attack commits before damage, hits only once and forces recovery', () => {
  const s=duel(), p=s.player, e=s.enemies[0], hp=e.hp;
  play(s, 10, {heavy:true});
  assert.equal(p.stamina,66);
  assert.equal(e.hp,hp);
  const ev = play(s, 18, {roll:true});
  assert.equal(p.action,'heavy');
  assert.equal(ev.filter(ev=>ev.type==='hit').length,1);
  assert(e.hp<hp);
  assert(!play(s,20).some(ev=>ev.type==='hit'));
});
test('light attack faces its target, spends stamina once and cannot hit behind', () => {
  const s=duel();
  let ev=play(s,12,{move:-1,attack:true});
  assert.equal(s.player.stamina,82);
  assert(!ev.some(ev=>ev.type==='hit'));
  ev=play(duel(),20,{attack:true});
  assert.equal(ev.filter(ev=>ev.type==='hit').length,1);
});
test('exhaustion denies a roll and recovers while idle', () => {
  const s=Combat.newRun(11);
  s.player.stamina=2;
  assert(play(s,1,{roll:true}).some(ev=>ev.type==='empty'));
  assert.equal(s.player.action,'idle');
  play(s,240);
  assert.equal(s.player.stamina,100);
});
test('telegraph gives enough time to roll through a strike', () => {
  const s=duel();
  play(s,1);
  assert.equal(s.enemies[0].action,'windup');
  while(s.enemies[0].progress<0.8) play(s,1);
  const stationary = structuredClone(s);
  play(stationary,25);
  assert(stationary.player.hp<100);
  play(s,25,{roll:true,move:1});
  assert(s.player.x>s.enemies[0].x);
  assert.equal(s.player.hp,100);
});
test('healing is delayed, costs a flask, and is denied at full health', () => {
  const s=Combat.newRun(33), p=s.player;
  play(s,50,{heal:true});
  assert.equal(p.flasks,2);
  p.hp=40;
  play(s,5,{heal:true});
  assert.equal(p.hp,40);
  play(s,50);
  assert.equal(p.hp,88);
  assert.equal(p.flasks,1);
});
test('lethal damage ends the run and freezes combat', () => {
  const s=duel();
  s.player.hp=1;
  play(s,100);
  assert.equal(s.phase,'dead');
  assert.equal(s.player.action,'dead');
  const t=s.time;
  play(s,12,{heal:true});
  assert.equal(s.time,t);
  assert.equal(s.events.length,0);
});
test('gate requires a clear, proximity and interaction; invalid choices cannot advance', () => {
  const s=duel();
  const oldX=s.player.x;
  s.player.x=s.exitX;
  play(s,1,{interact:true});
  assert.equal(s.phase,'play');
  s.player.x=oldX;
  s.enemies[0].hp=1;
  const events=play(s,35,{attack:true});
  assert(events.some(ev=>ev.type==='clear'));
  assert(s.cleared);
  play(s,1,{interact:true});
  assert.equal(s.phase,'play');
  s.player.x=s.exitX;
  play(s,1,{interact:true});
  assert.equal(s.phase,'choice');
  assert.equal(new Set(s.choices).size,3);
  Combat.choose(s,4);
  assert.equal(s.phase,'choice');
  const boon=s.choices[0];
  Combat.choose(s,0);
  assert.equal(s.room,2);
  assert.deepEqual(s.boons,[boon]);
  assert(!s.cleared);
});
function fight(s) {
  const p=s.player;
  if(s.cleared) return {move:p.x<s.exitX?1:0,interact:true};
  const e=s.enemies.filter(e=>e.hp>0).sort((a,b)=>Math.abs(p.x-a.x)-Math.abs(p.x-b.x))[0];
  const d=Math.abs(e.x-p.x), dir=Math.sign(e.x-p.x)||1;
  if(!['run','idle'].includes(p.action)) return {};
  if(e.action==='windup' && d<e.range+20) {
    if(e.progress>0.72 && p.stamina>=24) return {move:dir,roll:true};
    return {move:d>28?dir:0};
  }
  if(p.hp<=52 && p.flasks && (d>125 || e.action==='attack' && e.progress<0.45)) return {heal:true};
  if(p.grounded && p.y>e.y+23) return {move:-1};
  const reach=Math.min(42,Combat.weapons[p.weapon].light.range);
  if(d>reach || Math.abs(e.y-p.y)>23) return {move:dir, jump:d<65 && e.y>p.y+23};
  if(p.stamina>=54 || (p.stamina>=34 && e.hp<=52)) return {move:dir,heavy:true};
  if(p.stamina>=18 && e.hp<=24) return {move:dir,attack:true};
  return {move:d<55?-dir:0};
}
for (const weapon of ['sword','spear','hammer','twins']) test('four rooms are winnable with normal inputs, including both boss phases, using '+weapon, () => {
  for(const seed of [17, 82, 119]) {
    const s=Combat.newRun(seed,weapon);
    let secondPhase=0;
    for(let i=0;i<60*200 && !['dead','won'].includes(s.phase);i++) {
      if(s.phase==='choice') {
        assert.equal(s.choices.length,3);
        assert(s.choices.every(id=>!s.boons.includes(id)));
        Combat.choose(s,0);
        continue;
      }
      Combat.step(s,dt,fight(s));
      if(s.events.some(ev=>ev.type==='phase2')) secondPhase++;
    }
    assert.equal(s.phase,'won',JSON.stringify({seed,room:s.room,player:s.player,foes:s.enemies.filter(e=>e.hp>0)}));
    assert.equal(s.room,4);
    assert.equal(s.boons.length,3);
    assert.equal(secondPhase,1);
    assert(s.kills>=10);
  }
});

test('each blessing applies its stated effect and travel replenishes one flask', () => {
  function take(id) {
    const s=Combat.newRun(51);
    s.phase='choice';
    s.choices=[id];
    s.player.hp=45;
    s.player.flasks=0;
    s.player.stamina=4;
    Combat.choose(s,0);
    assert.equal(s.player.flasks,id==='flask'?2:1);
    assert.equal(s.player.stamina,s.player.maxStamina);
    return s;
  }
  const heart=take('heart').player;
  assert.equal(heart.maxHp,130);
  assert.equal(heart.hp,75);
  assert.equal(take('breath').player.maxStamina,130);
  assert.equal(take('flask').player.maxFlasks,3);
  const feather=take('feather');
  play(feather,1,{roll:true});
  assert.equal(feather.player.stamina,88);
  for(const id of ['blood','fury']) {
    const s=take(id);
    s.enemies[0].hp=1;
    s.enemies[0].x=s.player.x+32;
    const hit=play(s,28,{heavy:true}).find(event=>event.type==='hit');
    assert.equal(hit.value,id==='fury'?65:52);
    assert.equal(s.player.hp,id==='blood'?53:45);
  }
});
test('a flask interrupted during windup remains usable', () => {
  const s=duel();
  s.player.hp=58;
  play(s,21);
  play(s,42,{heal:true});
  assert.equal(s.player.flasks,2);
  assert.equal(s.player.hp,43);
});
test('a second attack can be buffered in late recovery without cancelling the first', () => {
  const s=Combat.newRun(1);
  play(s,22,{attack:true});
  play(s,1,{heavy:true});
  assert.equal(s.player.action,'attack');
  play(s,6);
  assert.equal(s.player.action,'heavy');
  assert(s.player.stamina>=48 && s.player.stamina<50);
});

test('weapon selection, switching and queued switch preserve the active strike', () => {
  const s=Combat.newRun(1,'hammer');
  assert.equal(s.player.weapon,'hammer');
  assert.equal(Combat.newRun(1,'invalid').player.weapon,'sword');
  play(s,1,{heavy:true});
  const stamp=s.player.stamina;
  play(s,1,{switchWeapon:true});
  assert.equal(s.player.weapon,'hammer');
  assert.equal(s.player.stamina,stamp);
  const events=play(s,80);
  assert.deepEqual(events.filter(e=>e.type==='weapon').map(e=>e.value),['twins']);
  for(const id of ['sword','spear','hammer','twins']) {
    play(s,1,{switchWeapon:true});
    assert.equal(s.player.weapon,id);
  }
  s.phase='choice'; s.choices=['breath'];
  Combat.choose(s,0);
  assert.equal(s.player.weapon,'twins');
});
test('all weapons deal the advertised light/heavy damage on their impact frames', () => {
  for (const id of ['sword','spear','hammer','twins']) {
    for(const kind of ['light','heavy']) {
      const s=duel(), p=s.player, e=s.enemies[0];
      p.weapon=id;
      const data=Combat.weapons[id][kind];
      play(s,1,{[kind==='light'?'attack':'heavy']:true});
      assert.equal(p.stamina,100-data.cost);
      assert.equal(p.duration,data.duration);
      let hits=0, total=0;
      const times = id==='twins' && kind==='heavy' ? [data.point,.64] : [data.point];
      for(let i=0;i<Math.ceil(data.duration/dt);i++) {
        const ev=play(s,1).filter(e=>e.type==='hit');
        if(ev.length) {
          const point=times[hits];
          assert(p.progress>=point && p.progress<point+dt/data.duration+.001);
          total+=ev[0].value;
          hits+=ev.length;
        }
      }
      assert.equal(hits,times.length,id+kind+' hp left '+e.hp);
      assert.equal(total,data.damage);
    }
  }
});
test('spear alone can hit a target 66px away with a light attack', () => {
  for(const id of ['sword','spear','hammer','twins']) {
    const s=duel();
    s.player.weapon=id;
    s.enemies[0].x=s.player.x+66;
    const hit=play(s,22,{attack:true}).some(ev=>ev.type==='hit');
    assert.equal(hit,id==='spear');
  }
});
test('jump and strike in one frame reaches real height then impacts both sides once', () => {
  const s=duel(), p=s.player;
  s.enemies.push({...s.enemies[0],x:p.x-30});
  play(s,1,{jump:true,attack:true});
  assert.equal(p.action,'plunge');
  assert.equal(p.stamina,100-Combat.weapons.sword.plunge.cost);
  play(s,8);
  assert(p.y>30);
  assert(s.enemies.every(e=>e.hp===e.maxHp));
  const events=play(s,16);
  assert.equal(p.action,'land');
  assert.equal(events.filter(ev=>ev.type==='hit').length,2);
  assert.deepEqual(events.filter(ev=>ev.type==='impact'),[{type:'impact',x:p.x,y:0,value:Combat.weapons.sword.plunge.range}]);
  assert(!play(s,30).some(ev=>ev.type==='impact'||ev.type==='hit'));
});
test('midair heavy steers and lands on a one-way platform', () => {
  const s=Combat.newRun(14,'twins'), p=s.player;
  s.platforms=[{x:p.x-20,y:40,w:100}];
  play(s,21,{jump:true});
  const x=p.x;
  const events=play(s,30,{heavy:true,move:1});
  assert(p.x>x);
  assert.equal(p.y,40);
  assert.equal(events.find(ev=>ev.type==='impact').y,40);
});
function caster() {
  const s=Combat.newRun(32);
  s.enemies=s.enemies.filter(e=>e.kind==='mage');
  assert.equal(s.enemies.length,1);
  s.enemies[0].x=s.player.x+161;
  return s;
}
test('all normal rooms have a mage, and travel removes projectiles', () => {
  const s=Combat.newRun(1);
  assert.equal(s.enemies[0].kind,'guard');
  for(const id of ['heart','breath','fury']) {
    assert(s.enemies.some(e=>e.kind==='mage' && e.y===0));
    s.projectiles.push({x:62,y:17,vx:15,vy:0});
    s.phase='choice'; s.choices=[id];
    Combat.choose(s,0);
    assert.equal(s.projectiles.length,0);
  }
  assert.deepEqual(s.enemies.map(e=>e.kind),['boss']);
});
test('magic has locked aim, travels visibly, inflicts one hit and can be jumped or rolled', () => {
  const s=caster(), m=s.enemies[0], p=s.player;
  play(s,1);
  assert.equal(m.action,'windup');
  assert.equal(m.move,'cast');
  assert.equal(m.aimX,p.x);
  assert.equal(m.aimY,p.y+17);
  const moving=structuredClone(s);
  play(moving,20,{move:-1});
  assert.equal(moving.enemies[0].aimX,p.x);
  const events=play(s,65);
  assert.equal(events.filter(ev=>ev.type==='cast').length,1);
  assert.equal(s.projectiles.length,1);
  const b=s.projectiles[0];
  assert(b.x>p.x && b.x<m.x && b.vx<0 && b.vy<0);
  while(s.projectiles.length && b.x>p.x+50) play(s,1);
  const walking=structuredClone(s), dodge=structuredClone(s);
  assert.equal(play(walking,35).filter(ev=>ev.type==='hurt').length,1);
  assert(walking.player.hp<100);
  play(dodge,40,{move:1,roll:true});
  assert.equal(dodge.player.hp,100);
  play(s,40,{jump:true});
  assert.equal(s.player.hp,100);
});

function readyParry() {
  const s=duel();
  play(s,35);
  assert(Combat.canParry(s.enemies[0]));
  const events=play(s,5,{parry:true});
  assert.equal(events.filter(ev=>ev.type==='parry').length,1);
  assert.equal(s.player.action,'idle');
  assert.equal(s.player.stamina,86);
  assert.equal(s.player.hp,100);
  assert.equal(s.parries,1);
  assert.equal(s.enemies[0].action,'stagger');
  assert.equal(Combat.counterTarget(s),s.enemies[0]);
  return s;
}
test('parry has a short active window, recovery on miss, and a stamina cost', () => {
  const s=duel();
  assert.equal(Combat.parryWindow,.2);
  play(s,21);
  play(s,15,{parry:true});
  assert.equal(s.player.action,'parry');
  play(s,5);
  assert.equal(s.parries,0);
  assert.equal(s.player.hp,85);
  const poor=duel();
  poor.player.stamina=3;
  assert(play(poor,1,{parry:true}).some(ev=>ev.type==='empty'));
  assert.equal(poor.player.action,'idle');
});
test('counter is manual, expires if unused, and requires proximity', () => {
  const s=readyParry(), p=s.player;
  p.x=s.enemies[0].x+80;
  assert.equal(Combat.counterTarget(s),null);
  p.x-=50;
  assert.equal(Combat.counterTarget(s),s.enemies[0]);
  play(s,92);
  assert.equal(s.criticals,0);
  assert.equal(s.enemies[0].hp,46);
  assert.equal(Combat.counterTarget(s),null);
});
test('last-frame manual counter consumes stagger once, auto-faces and cannot splash', () => {
  for (const key of ['attack','heavy']) {
    const s=readyParry(), p=s.player, e=s.enemies[0];
    s.boons=['blood'];
    p.hp=70;
    while(e.progress<.985) play(s,1);
    const bystander={...e, x:e.x-7, action:'windup', elapsed:.5,duration:.62};
    s.enemies.push(bystander);
    p.dir=-1;
    p.stamina=0;
    const x=p.x;
    play(s,1,{[key]:true});
    assert.equal(p.action,'riposte');
    assert.equal(p.dir,1);
    assert.equal(Combat.counterTarget(s),null);
    play(s,12);
    assert(p.x>x);
    assert.equal(e.hp,46);
    const events=play(s,35,{attack:true});
    assert.equal(s.criticals,1);
    assert.equal(s.kills,1);
    assert.equal(bystander.hp,46);
    assert.equal(p.hp,78);
    assert.equal(events.filter(ev=>ev.type==='hit').length,0);
    assert.deepEqual(events.filter(ev=>ev.type==='critical').map(ev=>ev.value),[46]);
  }
});
function arena(enraged=false) {
  const s=Combat.newRun(5);
  for(const id of ['blood','breath','flask']) {
    s.phase='choice';s.choices=[id];Combat.choose(s,0);
  }
  const e=s.enemies[0];
  e.enraged=enraged;
  s.player.x=190;
  e.x=220;
  return s;
}
function bossMove(move,enraged=false) {
  const s=arena(enraged), e=s.enemies[0];
  for(let i=0;i<1800;i++) {
    s.player.invuln=1;
    play(s,1);
    if(e.action==='windup' && e.move===move) {
      s.player.invuln=0;
      return s;
    }
  }
  assert.fail('missing '+move);
}
test('boss uses six distinct attacks in both phases, with readable parry tells', () => {
  for(const move of ['slash','lunge','slam','combo','follow','leap','eruption']) {
    const a=bossMove(move).enemies[0], b=bossMove(move,true).enemies[0];
    assert.equal(Combat.canParry(a),['slash','lunge','combo','follow'].includes(move));
    assert(b.duration<a.duration,move);
  }
});
test('parrying the first cut cancels the follow-up; a critical triggers phase two', () => {
  const s=bossMove('combo'), e=s.enemies[0];
  e.hp=219;
  while(e.progress<.85) play(s,1);
  play(s,10,{parry:true});
  assert.equal(e.action,'stagger');
  const events=play(s,47,{attack:true});
  assert.equal(events.filter(ev=>ev.type==='phase2').length,1);
  assert(!events.some(ev=>ev.value==='follow'));
  assert.equal(s.criticals,1);
  assert.equal(e.enraged,true);
  assert.equal(s.player.hp,100);
});
test('leap locks position from midrange and cannot be parried', () => {
  const s=arena(), e=s.enemies[0];
  e.x=s.player.x+154;
  play(s,1);
  assert.equal(e.move,'leap');
  const target=e.aimX;
  play(s,40);
  assert(e.y>45);
  assert(e.x>target && e.x<target+154);
  while(e.progress<.91) play(s,1);
  const escape=structuredClone(s);
  escape.player.x+=e.range+10;
  play(escape,12);
  assert.equal(escape.player.hp,100);
  play(s,12,{parry:true});
  assert.equal(e.x,target);
  assert.equal(e.y,0);
  assert(s.player.hp<100);
  assert.equal(s.parries,0);
});
test('eruption pillars hit their telegraphs once, leaving gaps safe', () => {
  const s=bossMove('eruption'), e=s.enemies[0];
  assert(e.zones.length>=3);
  const gap=structuredClone(s);
  gap.player.x=(e.zones[0]+e.zones[1])/2;
  play(gap,80);
  assert.equal(gap.player.hp,100);
  const events=play(s,80);
  assert.deepEqual(events.filter(ev=>ev.type==='pillar').map(ev=>ev.x),e.zones);
  assert.equal(events.filter(ev=>ev.type==='hurt').length,1);
});
test('sword sweeps high, spear thrust stays narrow, hammer lands an area blow', () => {
  for (const weapon of ['sword','spear','hammer']) {
    const s=duel(), p=s.player;
    p.weapon=weapon;
    const high={...s.enemies[0], x:p.x+25, y:25,action:'hurt',duration:2,drop:false};
    s.platforms=[{x:p.x+20,y:25,w:60}];
    s.enemies.push(high);
    const events=play(s,39,{heavy:true});
    if(weapon==='sword') assert(high.hp<high.maxHp);
    if(weapon==='spear') assert.equal(high.hp,high.maxHp);
    if(weapon==='hammer') assert(events.some(ev=>ev.type==='impact'&&ev.x>p.x));
  }
});
test('a parry receives melee on its first frame but not a bolt or area slam', () => {
  for (const move of ['follow','slash','lunge','slam']) {
    const s=bossMove(move), e=s.enemies[0];
    while(e.duration-e.elapsed>dt) play(s,1);
    play(s,1,{parry:true});
    assert.equal(s.parries,move==='slam'?0:1,move);
    assert.equal(s.player.hp===100,move!=='slam',move);
  }
  const s=caster();
  s.projectiles.push({x:s.player.x,y:17,vx:-155,vy:0,life:1});
  play(s,1,{parry:true});
  assert.equal(s.parries,0);
  assert.equal(s.player.hp,86);
});
test('a lethal counter wins at its impact frame, without a second strike or hit event', () => {
  const s=bossMove('slash'), e=s.enemies[0];
  e.hp=45;
  while(e.progress<.9) play(s,1);
  play(s,6,{parry:true});
  play(s,1,{attack:true});
  assert.equal(s.player.action,'riposte');
  let frames=0;
  while(s.phase==='play' && frames++<50) play(s,1);
  assert.equal(s.phase,'won');
  assert(s.player.progress>=Combat.ripostePoint && s.player.progress<Combat.ripostePoint+dt/s.player.duration);
  assert.equal(s.criticals,1);
  assert.deepEqual(s.events.map(ev=>ev.type),['critical','kill','clear']);
});
