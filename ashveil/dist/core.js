// Positions are measured at the feet. Positive y goes up from the floor.
const Combat = (() => {
  'use strict';
  const blessings = ['heart', 'fury', 'breath', 'flask', 'blood', 'feather'];
  const weapons = {
    sword: {
      light:{cost:18, damage:24, range:44, duration:.43, point:.36},
      heavy:{cost:34, damage:52, range:56, duration:.83, point:.48},
      plunge:{cost:32, damage:46, range:54}
    },
    spear: {
      light:{cost:19, damage:22, range:68, duration:.50, point:.40},
      heavy:{cost:36, damage:49, range:83, duration:.89, point:.49},
      plunge:{cost:31, damage:52, range:43}
    },
    hammer: {
      light:{cost:25, damage:37, range:42, duration:.63, point:.46},
      heavy:{cost:44, damage:78, range:54, duration:1.08, point:.53},
      plunge:{cost:43, damage:65, range:70}
    },
    twins: {
      light:{cost:11, damage:16, range:31, duration:.26, point:.32},
      heavy:{cost:23, damage:35, range:39, duration:.53, point:.42, secondPoint:.64},
      plunge:{cost:23, damage:34, range:47}
    }
  };
  const weaponIds = Object.keys(weapons);
  const parryWindow=.20, ripostePoint=.46;
  const criticalPower={sword:105, spear:100, hammer:122, twins:94};
  const parryMoves=['slash','lunge','combo','follow'];
  const canParry = e => e.action==='windup' && parryMoves.includes(e.move);
  const patterns=[
    ['leap','combo','eruption','slash','lunge','slam'],
    ['eruption','lunge','combo','leap','slam','slash']
  ];
  function nextMove(e) {
    const pattern=patterns[Number(e.enraged)];
    return pattern[e.cycle%pattern.length];
  }
  function counterTarget(s) {
    const p=s.player;
    if (s.phase!=='play'||!p.grounded||!free(p)) return null;
    let best=null, reach=70;
    for (const e of s.enemies) {
      const d=Math.abs(e.x-p.x);
      if (e.hp && e.action==='stagger' && e.progress<1 && d<=reach && Math.abs(e.y-p.y)<24) {
        best=e;
        reach=d;
      }
    }
    return best;
  }
  const attackStats = (p, kind) => weapons[p.weapon][kind === 'attack' ? 'light' : kind];
  const foes = {
    guard: {hp: 46, speed: 40, damage: 15, range: 44, windup: .62, recovery: .76},
    hound: {hp: 30, speed: 76, damage: 12, range: 60, windup: .48, recovery: .70},
    brute: {hp: 94, speed: 31, damage: 24, range: 58, windup: .84, recovery: 1.03},
    mage: {hp: 43, speed: 30, damage: 14, range: 217, windup: .87, recovery: 1.08},
    boss: {hp: 380, speed: 54, damage: 23, range: 62, windup: .69, recovery: .95}
  };
  const clamp = (n, hi) => Math.max(0, Math.min(n, hi));
  const free = u => u.action === 'idle' || u.action === 'run';
  const has = (s, id) => s.boons.includes(id);

  // Keep the PRNG state in the run, independent of rendering and frame rate.
  function random(s, n) {
    let v = s.rng = (s.rng + 0x6d2b79f5) >>> 0;
    v = Math.imul(v ^ v >>> 15, v | 1);
    v ^= v + Math.imul(v ^ v >>> 7, v | 61);
    return Math.floor(((v ^ v >>> 14) >>> 0) / 4294967296 * n);
  }
  function unit(kind, x, y = 0) {
    const hp = kind === 'hero' ? 100 : foes[kind].hp;
    return {kind, x, y, vy:0, grounded:true, dir:kind === 'hero' ? 1 : -1,
      hp, maxHp:hp, invuln:0, flash:0, action:'idle', elapsed:0, duration:0, progress:0};
  }
  function enemy(kind, x, y) {
    return {...unit(kind, x, y), move:'slash', range:foes[kind].range, enraged:false,
      cycle:0, alerted:false, drop:false};
  }
  function start(u, action, duration = 0) {
    u.elapsed = u.progress = 0;
    u.action = action;
    u.duration = duration;
    u.struck = false;
    u.followed = false;
  }
  function tick(u, dt) {
    u.invuln = Math.max(0, u.invuln - dt);
    u.flash = Math.max(0, u.flash - dt);
    u.elapsed += dt;
    u.progress = u.duration ? clamp(u.elapsed / u.duration, 1) : u.elapsed % 1;
  }
  function emit(s, type, u, value) {
    s.events.push({type, x:u.x, y:u.y, value});
  }
  function newRun(seed = 1, weapon = 'sword') {
    const player = {...unit('hero', 65), stamina:100, maxStamina:100,
      weapon:weaponIds.includes(weapon) ? weapon : 'sword',
      flasks:2, maxFlasks:2, regenDelay:0, buffer:null, coyote:0};
    const s = {seed:seed>>>0, rng:seed>>>0, player, room:1, events:[],
      choices:[], boons:[], kills:0, parries:0, criticals:0, time:0};
    enter(s);
    return s;
  }
  function enter(s) {
    const p = s.player;
    Object.assign(p, {x:65, y:0, vy:0, dir:1, grounded:true, stamina:p.maxStamina,
      regenDelay:0, buffer:null, target:null, switchPending:false, invuln:0, flash:0, coyote:0});
    start(p, 'idle');
    Object.assign(s, {phase:'play', cleared:false, enemies:[], projectiles:[], platforms:[], events:[], choices:[]});
    s.width = s.room === 4 ? 520 : 1010 + 112*s.room + random(s, 100);
    s.exitX = s.width - 54;
    if (s.room === 4) {
      s.enemies.push(enemy('boss', 396));
      return;
    }
    const pick = (...kinds) => kinds[random(s, kinds.length)];
    const kinds = [
      ['guard', pick('hound','guard'), 'mage', 'brute'],
      [pick('guard','hound'), 'brute', 'hound', 'mage', pick('guard','brute')],
      [pick('hound','guard'), 'guard', 'mage', pick('hound','brute'), 'brute']
    ][s.room-1];
    const spacing = (s.width - 438) / (kinds.length - 1);
    kinds.forEach((kind, i) => {
      const x = Math.round(265 + i*spacing) + random(s, 34);
      const w = 88 + random(s, 51);
      const y = 36 + random(s, 15);
      const sentry = i === 1 || (i === 3 && s.room === 3);
      s.platforms.push({x:Math.round(x - w/2 + (sentry ? 0 : 68)), y, w});
      s.enemies.push(enemy(kind, x, sentry ? y : 0));
    });
  }
  function choose(s, index) {
    if (s.phase !== 'choice' || !Number.isInteger(index) || !s.choices[index]) return;
    const p = s.player, id = s.choices[index];
    s.boons.push(id);
    if (id === 'heart') { p.maxHp += 30; p.hp += 30; }
    if (id === 'breath') p.maxStamina += 30;
    if (id === 'flask') { p.maxFlasks++; p.flasks++; }
    p.flasks = Math.min(p.maxFlasks, p.flasks + 1);
    s.room++;
    enter(s);
  }
  function move(s, u, dx) {
    u.x = 10 + clamp(u.x + dx - 10, s.width - 20);
  }
  function fall(s, u, dt) {
    const last = u.y;
    u.vy -= 700 * dt;
    u.y += u.vy * dt;
    let floor = 0;
    if (u.vy <= 0 && !u.drop) {
      for (const q of s.platforms) {
        if (q.x <= u.x && u.x <= q.x+q.w && last >= q.y && u.y <= q.y) {
          floor = Math.max(floor, q.y);
        }
      }
    }
    u.grounded = u.y <= floor;
    if (u.grounded) { u.y = floor; u.vy = 0; }
  }
  function damageEnemy(s,e,base,critical=false) {
    const p=s.player;
    const damage=Math.round(base*(has(s,'fury') ? 1.25 : 1));
    if (critical) {
      s.criticals++;
      emit(s,'critical',e,Math.min(e.hp,damage));
    } else emit(s,'hit',e,damage);
    e.hp=Math.max(0,e.hp-damage);
    e.flash=.12;
    e.alerted=true;
    if (!e.hp) {
      start(e,'dead',.45);
      s.kills++;
      emit(s,'kill',e,e.kind);
      if (has(s,'blood')) p.hp=Math.min(p.maxHp,p.hp+8);
    } else if (e.kind==='boss' && !e.enraged && e.hp<=e.maxHp/2) {
      e.enraged=true;
      e.cycle=0;
      start(e,'hurt',.56);
      emit(s,'phase2',e);
    } else if (critical) start(e,'hurt',.42);
  }
  function strike(s, p, second=false) {
    const plunge = p.action === 'plunge', heavy = p.action === 'heavy' || plunge;
    const stats = attackStats(p,p.action);
    const area=p.weapon==='hammer' && p.action==='heavy';
    const reachY=plunge ? 27 : p.weapon==='sword' ? 34 : p.weapon==='spear' ? 15 : 25;
    const back=plunge ? stats.range : p.weapon==='sword' ? 15 : p.weapon==='spear' ? 3 : 9;
    const damage=stats.secondPoint ? (second ? 18 : 17) : stats.damage;
    if (plunge) emit(s,'impact',p,stats.range);
    else emit(s, 'swing', p, p.action);
    if (area) emit(s,'impact',{x:p.x+p.dir*22,y:p.y},32);
    for (const e of s.enemies) {
      const dx = (e.x-p.x)*p.dir;
      if (!e.hp) continue;
      if (area ? Math.hypot(dx-22,e.y-p.y)>32 : dx < -back || dx>stats.range || Math.abs(e.y-p.y)>reachY) continue;
      damageEnemy(s,e,damage);
      if (e.hp && e.kind!=='boss' && (e.kind!=='brute'||area||(heavy && e.action!=='windup'))) {
        start(e,'hurt',heavy ? .38 : .23);
        const knock=stats.secondPoint && !second ? 0 : heavy ? 8 : 3;
        move(s, e, (plunge ? Math.sign(e.x-p.x) : p.dir) * knock);
      }
    }
  }
  function command(s, p, kind) {
    if (kind === 'heal') {
      if (!p.flasks || p.hp === p.maxHp) { emit(s,'empty',p,kind); return; }
      start(p,'heal',.84);
      return;
    }
    if (kind === 'attack' || kind === 'heavy') {
      if (!p.grounded) kind='plunge';
      else {
        const target=counterTarget(s);
        if (target) {
          p.target=target;
          p.dir=Math.sign(target.x-p.x)||p.dir;
          start(p,'riposte',.66);
          p.invuln=Math.max(p.invuln,p.duration);
          return;
        }
      }
    }
    const stats = attackStats(p,kind);
    const cost = kind === 'roll' ? (has(s,'feather') ? 12 : 24) : kind==='parry' ? 14 : stats.cost;
    if (p.stamina < cost) { emit(s,'empty',p,kind); return; }
    p.stamina -= cost;
    p.regenDelay = kind === 'heavy' ? .65 : kind === 'plunge' ? .55 : .44;
    if (kind === 'roll') {
      start(p,'roll',.46);
      p.invuln = Math.max(.32,p.invuln);
      emit(s,'roll',p);
    } else if (kind==='parry') start(p,kind,.52);
    else start(p,kind,kind === 'plunge' ? .4 : stats.duration);
  }
  function hero(s, dt, input) {
    const p = s.player, dir = Math.sign(input.move || 0);
    tick(p,dt);
    if (p.grounded) p.coyote = .085;
    else p.coyote = Math.max(0,p.coyote-dt);
    p.regenDelay = Math.max(0,p.regenDelay-dt);
    if (!p.regenDelay) p.stamina = Math.min(p.maxStamina,p.stamina+35*dt);
    if (p.progress === 1 && p.action !== 'plunge') start(p,'idle');
    if (input.switchWeapon) p.switchPending=true;
    if (p.buffer && (p.buffer.left -= dt) < 0) p.buffer = null;
    const kind = ['roll','parry','heal','heavy','attack'].find(k=>input[k]);
    if (kind) p.buffer = {kind,left:.14};
    if (free(p)) {
      if (p.switchPending) {
        p.switchPending=false;
        p.weapon=weaponIds[(weaponIds.indexOf(p.weapon)+1)%weaponIds.length];
        emit(s,'weapon',p,p.weapon);
      }
      if (dir) p.dir = dir;
      if (input.jump && p.coyote>0) {
        p.vy = 300;
        p.grounded = false;
        p.coyote = 0;
        emit(s,'jump',p);
      }
      if (p.buffer) {
        command(s,p,p.buffer.kind);
        p.buffer = null;
      }
    }
    if (free(p)) {
      const action = dir ? 'run' : 'idle';
      if (action !== p.action) start(p,action);
      move(s,p,dir*92*dt);
    } else if (p.action === 'roll') {
      move(s,p,p.dir*(215-135*p.progress)*dt);
    } else if (p.action==='riposte' && p.target) {
      const target=p.target;
      move(s,p,p.dir*clamp(Math.abs(target.x-p.x)-17,210*dt));
      if (p.progress>=ripostePoint) {
        p.target=null;
        damageEnemy(s,target,criticalPower[p.weapon],true);
      }
    } else if (p.action === 'plunge') {
      move(s,p,dir*68*dt);
      // Preserve upward momentum on a simultaneous jump, or briefly hang at the apex.
      p.vy = p.progress < .4 ? Math.max(p.vy,700*dt) : -390;
    } else if (p.action === 'attack' || p.action === 'heavy') {
      const heavy = p.action === 'heavy', {point,secondPoint} = attackStats(p,p.action);
      if (p.progress > point-.12 && p.progress < point) move(s,p,p.dir*dt*(heavy?78:62));
      if (!p.struck && p.progress >= point) {
        p.struck = true;
        strike(s,p);
      }
      if (secondPoint && !p.followed && p.progress>=secondPoint) {
        p.followed=true;
        strike(s,p,true);
      }
    } else if (p.action === 'heal' && p.progress>=.63 && !p.struck) {
      p.struck = true;
      const amount = Math.min(48,p.maxHp-p.hp);
      p.flasks--;
      p.hp += amount;
      emit(s,'heal',p,amount);
    }
    fall(s,p,dt);
    if (p.action === 'plunge' && p.grounded) {
      strike(s,p);
      start(p,'land',.29);
    }
  }
  function windup(s,e,stats,follow=false) {
    let duration = stats.windup;
    e.move = e.kind === 'hound' ? 'lunge' : e.kind === 'brute' ? 'slam' : 'slash';
    e.range = stats.range;
    if (e.kind === 'mage') {
      e.move='cast';
      e.aimX=s.player.x;
      e.aimY=s.player.y+17;
    }
    if (e.kind === 'boss') {
      e.move=follow ? 'follow' : nextMove(e);
      if (!follow) e.cycle++;
      if (e.move === 'slam') { e.range=81; duration=.95; }
      if (e.move === 'lunge') { e.range=94; duration=.74; }
      if (e.move==='combo') { e.range=63; duration=.67; }
      if (e.move==='follow') { e.range=72; duration=.42; }
      if (e.move==='leap') {
        e.range=56;
        e.fromX=e.x;
        e.aimX=s.player.x;
        duration=1.08;
      }
      if (e.move==='eruption') {
        e.range=e.enraged ? 19 : 17;
        const spacing=e.enraged ? 86 : 108;
        e.zones=[];
        for (let x=s.player.x%spacing;x<=s.width;x+=spacing) e.zones.push(x);
        duration=1.12;
      }
      if (e.enraged) duration *= .83;
    }
    start(e,'windup',duration);
    emit(s,'windup',e,e.move);
  }
  function hostileStrike(s,e,stats) {
    const p=s.player;
    if (e.move==='cast') {
      const x=e.x+10*e.dir, y=e.y+21;
      const dx=e.aimX-x, dy=e.aimY-y;
      const speed=155/(Math.hypot(dx,dy)||1);
      const bolt={x,y,vx:dx*speed,vy:dy*speed,life:2.4};
      s.projectiles.push(bolt);
      emit(s,'cast',bolt);
      return;
    }
    emit(s,'swing',e,e.move);
    if (e.move==='eruption') {
      for (const x of e.zones) emit(s,'pillar',{x,y:0},e.range);
      if (!p.invuln && p.y<83 && e.zones.some(x=>Math.abs(x-p.x)<=e.range)) {
        hurt(s,stats.damage,Math.sign(p.x-e.x)||e.dir);
      }
      return;
    }
    if (e.move === 'lunge') {
      const travel = Math.min(e.range-26, Math.max(0,(p.x-e.x)*e.dir-15));
      move(s,e,travel*e.dir);
    }
    const dx = (p.x-e.x)*e.dir, slam = e.move === 'slam'||e.move==='leap';
    if (p.invuln>0 || dx < (slam ? -e.range : -8) || dx > (e.move==='lunge' ? 26 : e.range)
        || Math.abs(p.y-e.y) > (slam ? 19 : 30)) return;
    if (p.action==='parry' && p.elapsed<parryWindow && canParry(e)) {
      s.parries++;
      start(e,'stagger',e.kind==='boss' ? 1.1 : 1.4);
      start(p,'idle');
      p.invuln=.31;
      emit(s,'parry',e);
      return;
    }
    const combo=e.move==='combo'||e.move==='follow';
    hurt(s,(combo ? 16 : stats.damage) + (e.enraged ? 3 : 0),Math.sign(p.x-e.x)||e.dir);
  }
  function hurt(s,damage,dir) {
    const p=s.player;
    p.hp = Math.max(0,p.hp-damage);
    p.flash = .16;
    p.invuln = .62;
    p.buffer = null;
    move(s,p,dir*10);
    emit(s,'hurt',p,damage);
    if (!p.hp) {
      start(p,'dead',.5);
      s.phase = 'dead';
    } else start(p,'hurt',.27);
  }
  function projectiles(s,dt) {
    const p=s.player;
    for (let i=s.projectiles.length-1; i>=0; i--) {
      const b=s.projectiles[i];
      b.x+=b.vx*dt;
      b.y+=b.vy*dt;
      b.life-=dt;
      if (Math.abs(b.x-p.x)<=10 && b.y>=p.y-2 && b.y<=p.y+36) {
        if (!p.invuln) hurt(s,foes.mage.damage,Math.sign(b.vx));
        s.projectiles.splice(i,1);
      } else if (b.life<=0 || b.x<0 || b.x>s.width || b.y<0 || b.y>220) {
        s.projectiles.splice(i,1);
      }
    }
  }
  function foe(s,e,dt) {
    const p=s.player, stats=foes[e.kind];
    // A counter started just before the opening closes still owns the target.
    if (p.target===e) return;
    tick(e,dt);
    if (!e.hp) return;
    const dx=p.x-e.x, d=Math.abs(dx);
    if (d < (e.kind === 'boss' ? 300 : e.kind==='mage' ? stats.range : 162)) e.alerted = true;
    if (!e.alerted) return;
    // Sentries leave their ledges when approached from below.
    if (e.y > p.y+27 && d<90) e.drop=true;
    if (e.action==='windup' && e.move==='leap') {
      const t=clamp((e.progress-.24)/.76,1);
      e.x=e.fromX+(e.aimX-e.fromX)*t;
      e.y=288*t*(1-t);
      e.grounded=t===0 || t===1;
    } else fall(s,e,dt);
    if (e.action === 'windup') {
      if (e.progress===1) {
        hostileStrike(s,e,stats);
        if (e.action==='windup') {
          const recovery=e.move==='combo' ? .18 : stats.recovery;
          start(e,'attack',recovery*(e.enraged ? .82 : 1));
        }
      }
      return;
    }
    if (e.action==='attack' && e.move==='combo' && e.progress===1) {
      e.dir=Math.sign(dx)||e.dir;
      windup(s,e,stats,true);
      return;
    }
    if (e.progress === 1) start(e,'idle');
    if (!free(e)) return;
    e.dir = Math.sign(dx) || e.dir;
    const reach = e.kind === 'boss' ? ({leap:172,eruption:245,lunge:86}[nextMove(e)] || (e.enraged ? 56 : 51)) : stats.range-8;
    if (d<=reach && (e.kind==='mage'||Math.abs(p.y-e.y)<32) && e.grounded) {
      windup(s,e,stats);
    } else if (d>16) {
      if (e.action !== 'run') start(e,'run');
      move(s,e,e.dir*stats.speed*(e.enraged?1.35:1)*dt);
    } else if (e.action!=='idle') start(e,'idle');
  }
  function step(s,dt,input={}) {
    s.events.length = 0;
    if (s.phase !== 'play') return;
    s.time += dt;
    hero(s,dt,input);
    for (const e of s.enemies) {
      foe(s,e,dt);
      if (s.phase==='dead') return;
    }
    if (!s.cleared && s.enemies.every(e=>!e.hp)) {
      s.cleared = true;
      s.projectiles.length=0;
      emit(s,'clear',s.player);
      if (s.room === 4) { s.phase='won'; return; }
    }
    projectiles(s,dt);
    if (s.phase==='dead') return;
    if (s.cleared && input.interact && Math.abs(s.player.x-s.exitX)<=32 && s.player.y===0) {
      const pool = blessings.filter(id=>!has(s,id));
      while (s.choices.length<3) s.choices.push(pool.splice(random(s,pool.length),1)[0]);
      s.phase='choice';
    }
  }
  return {newRun,step,choose,weapons,parryWindow,ripostePoint,canParry,counterTarget};
})();
if (typeof module !== 'undefined') module.exports = Combat;
