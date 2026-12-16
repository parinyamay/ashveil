// Positions are measured at the feet. Positive y goes up from the floor.
const Combat = (() => {
  'use strict';
  const tune=typeof module!=='undefined'?require('./balance.js'):Balance;
  const world = typeof module !== 'undefined' ? require('./world.js') : World;
  const blessings = ['heart', 'fury', 'breath', 'flask', 'blood', 'feather'];
  const weapons = {
    sword: {
      light:{range:44, duration:.43, point:.36},
      heavy:{range:56, duration:.83, point:.48},
      plunge:{cost:32, damage:46, range:54}
    },
    spear: {
      light:{range:68, duration:.50, point:.40},
      heavy:{range:83, duration:.89, point:.49},
      plunge:{cost:31, damage:52, range:43}
    },
    hammer: {
      light:{range:42, duration:.63, point:.46},
      heavy:{range:54, duration:1.08, point:.53},
      plunge:{cost:43, damage:65, range:70}
    },
    twins: {
      light:{range:31, duration:.26, point:.32},
      heavy:{range:39, duration:.53, point:.42, secondPoint:.64},
      plunge:{cost:23, damage:34, range:47}
    }
  };
  for(const [key,[light,lc,heavy,hc]] of Object.entries(tune.weapons)){
    Object.assign(weapons[key].light,{cost:lc,damage:light});
    Object.assign(weapons[key].heavy,{cost:hc,damage:heavy});
  }
  const chains={attack:4,heavy:3};
  const windups={sword:.16,spear:.13,hammer:.22,twins:.10};
  // The added time belongs to the third swing. A single contact resolves
  // the crossed blades together, including the bonus before rounding.
  function markers(p){
    const stats=attackStats(p,p.action);
    if(p.action==='heavy'&&p.combo===3)return {point:.56,delay:windups[p.weapon]};
    return {point:stats.point,secondPoint:stats.secondPoint,delay:0};
  }
  const weaponIds = Object.keys(weapons);
  const parryWindow=tune.player.window, ripostePoint=.46;
  const criticalPower={sword:105, spear:100, hammer:122, twins:94};
  const parryMoves=['slash','lunge','combo','follow','swing','delayed','charge'];
  const canParry = e => e.action==='windup' && parryMoves.includes(e.move);
  const patterns=[
    ['leap','combo','eruption','slash','lunge','slam'],
    ['eruption','lunge','combo','leap','slam','slash']
  ];
  const keeperPatterns=[
    ['swing','slam','delayed','charge'],
    ['wave','charge','double','swing','debris','delayed','resonance','slam']
  ];
  // Range is the actual hitbox. Reach controls when the boss starts winding up.
  const bellAttacks={
    swing:     {range:65, reach:56, duration:.72},
    slam:      {range:85, reach:66, duration:.97},
    delayed:   {range:74, reach:62, duration:1.32},
    charge:    {range:45, reach:212,duration:1.05},
    wave:      {range:16, reach:330,duration:1.04},
    double:    {range:78, reach:62, duration:.91},
    repeat:    {range:96, reach:0,  duration:.78},
    debris:    {range:18, reach:360,duration:1.35},
    resonance: {range:106,reach:86, duration:1.24}
  };
  const isBoss=e=>e.kind==='boss'||e.kind==='keeper';
  function nextMove(e) {
    const pattern=(e.kind==='keeper'?keeperPatterns:patterns)[Number(e.enraged)];
    return pattern[e.cycle%pattern.length];
  }
  function impactIn(e,p){
    if(e.action!=='windup')return Infinity;
    const travel=e.aimX-e.fromX;
    if(e.move==='charge'&&p&&travel){
      const fraction=clamp((p.x-e.fromX-18*e.dir)/travel,1);
      return Math.max(0,e.duration*(.72+.28*fraction)-e.elapsed);
    }
    return Math.max(0,e.duration-e.elapsed);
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
    guard: {speed: 40, range: 44, windup: .62, recovery: .76},
    hound: {speed: 76, range: 60, windup: .63, recovery: .88},
    brute: {speed: 31, range: 58, windup: .84, recovery: 1.03},
    mage: {speed: 30, range: 217, windup: .87, recovery: 1.08},
    archer: {speed: 0, range: 230, windup: .88, recovery: 1.28},
    knight: {speed: 37, range: 49, windup: .72, recovery: 1.04},
    cultist: {speed: 38, range: 182, windup: 1.03, recovery: 1.65},
    warden: {speed: 29, range: 68, windup: 1.05, recovery: 1.18},
    wraith: {speed: 64, range: 48, windup: .59, recovery: .82},
    acolyte: {speed: 42, range: 44, windup: .81, recovery: 1.32},
    keeper: {speed: 52, range: 65, windup: .72, recovery: 1.06},
    boss: {speed: 54, range: 62, windup: .69, recovery: .95}
  };
  for(const [key,[hp,damage]] of Object.entries(tune.foes))Object.assign(foes[key],{hp,damage});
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
  function start(u, action, duration = 0, combo = 0) {
    if (u.kind==='hero') {
      u.comboKind=combo ? (action==='idle'?u.comboKind:action) : null;
      u.combo=combo;
      u.release=0;
    }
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
  function equip(p,weapon){
    if(!weaponIds.includes(weapon)||p.weapon===weapon)return;
    if(p.action==='heavy'||p.action==='attack')start(p,'idle');
    p.weapon=weapon;
    p.combo=p.release=0;
    p.comboKind=p.buffer=null;
    p.switchPending=false;
  }
  function newRun(seed = 1, weapon = 'sword', options = {}) {
    const player = {...unit('hero', 65), stamina:100, maxStamina:100,
      weapon:weaponIds.includes(weapon) ? weapon : 'sword',
      flasks:2, maxFlasks:2, regenDelay:0, buffer:null, coyote:0};
    if(options.mode==='trial')seed=17;
    const s = {damageTaken:0,used:0,seed:seed>>>0, rng:seed>>>0, player, room:1, events:[],
      choices:[], boons:[], kills:0, parries:0, criticals:0, time:0};
    world.attach(s,options);
    enter(s);
    return s;
  }
  function enter(s) {
    const p = s.player;
    Object.assign(p, {x:65, y:0, vy:0, dir:1, grounded:true, stamina:p.maxStamina,
      regenDelay:0, buffer:null, target:null, switchPending:false, invuln:0, flash:0, coyote:0});
    start(p, 'idle');
    Object.assign(s, {phase:'play', cleared:false, enemies:[], projectiles:[], platforms:[], events:[], choices:[]});
    if (world.enter(s,enemy,random)) return;
    s.width = s.node.boss ? 520 : 1010 + 112*s.room + random(s, 100);
    s.exitX = s.width - 54;
    function spawn(...args){
      const e=enemy(...args);
      if(s.mode==='trial')tune.scale(e,null,true);
      s.enemies.push(e);
    }
    if (s.node.boss) {
      spawn('boss',396);
      return;
    }
    const pick = (...kinds) => kinds[random(s, kinds.length)];
    const kinds = [
      ['guard', pick('hound','guard'), 'mage', 'brute'],
      [pick('guard','hound'), 'brute', 'hound', 'mage', pick('guard','brute')],
      [pick('hound','guard'), 'guard', 'mage', pick('hound','brute'), 'brute']
    ][s.room-1];
    if(s.mode==='trial'){
      kinds.push('guard','hound','brute');
      s.width+=540;s.exitX=s.width-54;
    }
    const spacing = (s.width - 438) / (kinds.length - 1);
    kinds.forEach((kind, i) => {
      const x = Math.round(265 + i*spacing) + random(s, 34);
      const w = 88 + random(s, 51);
      const y = 36 + random(s, 15);
      const sentry = i === 1 || (i === 3 && s.room === 3);
      s.platforms.push({x:Math.round(x - w/2 + (sentry ? 0 : 68)), y, w});
      spawn(kind,x,sentry?y:0);
    });
  }
  function choose(s, index) {
    if (s.mode==='story') return world.choose(s,index,enter,random);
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
    const damage=Math.round(base*(has(s,'fury') ? 1.25 : 1)*(has(s,'resolve')&&p.hp<p.maxHp*.3?1.35:1));
    if (critical) {
      s.criticals++;
      emit(s,'critical',e,Math.min(e.hp,damage));
    } else emit(s,'hit',e,damage);
    e.hp=Math.max(0,e.hp-damage);
    e.flash=.12;
    e.alerted=true;
    if (!e.hp) {
      start(e,'dead',.45);
      if (e.training) return;
      s.kills++;
      emit(s,'kill',e,e.kind);
      const heal=(has(s,'blood')?8:0)+(has(s,'grace')?3:0);
      if (heal) p.hp=Math.min(p.maxHp,p.hp+heal);
    } else if (isBoss(e) && !e.enraged && e.hp<=e.maxHp/2) {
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
    const back=plunge ? stats.range : p.weapon==='sword' ? 15 : p.weapon==='spear' ? 8 : 9;
    const finisher=p.action==='heavy'&&p.combo===3;
    const split=stats.secondPoint&&!finisher;
    const damage=split ? (second ? Math.ceil(stats.damage/2) : Math.floor(stats.damage/2)) : stats.damage*(finisher?1.25:p.combo===4?1.15:1);
    if (plunge) emit(s,'impact',p,stats.range);
    else emit(s, 'swing', p, p.action);
    if (area) emit(s,'impact',{x:p.x+p.dir*22,y:p.y},32);
    for (const e of s.enemies) {
      const dx = (e.x-p.x)*p.dir;
      if (!e.hp) continue;
      if (area ? Math.hypot(dx-22,e.y-p.y)>32 : dx < -back || dx>stats.range || Math.abs(e.y-p.y)>reachY) continue;
      const shield=e.kind==='knight' && !plunge && (p.x-e.x)*e.dir>=0 &&
        (free(e)||e.action==='windup');
      if (shield) {
        emit(s,'block',e);
        if (!heavy) continue;
      }
      const bonus=plunge?1:p.weapon==='spear'&&dx>=stats.range*.74?1.15:
        p.weapon==='twins'&&(p.x-e.x)*e.dir<0?1.18:1;
      damageEnemy(s,e,shield&&!area ? Math.ceil(damage*.55) : damage*bonus);
      if (e.hp && !isBoss(e) && e.kind!=='warden' && (e.kind!=='brute'||area||(heavy && e.action!=='windup'))) {
        start(e,'hurt',(heavy ? .38 : .23)*(p.weapon==='twins'?.7:p.weapon==='sword'?1.15:1));
        const knock=split && !second ? 0 : heavy ? 8 : 3;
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
    const next=kind===p.comboKind?p.combo+1:1;
    const cost=kind==='roll'?(has(s,'feather')?12:tune.player.roll):kind==='parry'?tune.player.parry:
      kind==='heavy'?Math.round(stats.cost*tune.heavy[next-1]):stats.cost;
    if (p.stamina < cost) { p.combo=0; p.comboKind=null; emit(s,'empty',p,kind); return; }
    p.stamina -= cost;
    p.regenDelay = kind === 'heavy' ? .65 : kind === 'plunge' ? .55 : .44;
    if (kind === 'roll') {
      start(p,'roll',.46);
      p.invuln = Math.max(tune.player.invulnerable,p.invuln);
      emit(s,'roll',p);
    } else if (chains[kind]) {
      const delay=kind==='heavy'&&next===3?windups[p.weapon]:0;
      start(p,kind,stats.duration+delay,next);
    }
    else if (kind==='parry') start(p,kind,.52);
    else start(p,kind,kind === 'plunge' ? .4 : stats.duration);
  }
  function hero(s, dt, input) {
    const p = s.player, dir = Math.sign(input.move || 0);
    tick(p,dt);
    if (p.grounded) p.coyote = .085;
    else p.coyote = Math.max(0,p.coyote-dt);
    p.regenDelay = Math.max(0,p.regenDelay-dt);
    if (!p.regenDelay) p.stamina = Math.min(p.maxStamina,p.stamina+tune.player.regen*dt*(s.regenMult??1));
    // The next matching attack starts at the previous follow-through. If the player
    // waits, release the guard without locking out movement or defence.
    if (p.progress === 1 && p.action !== 'plunge') {
      const link=p.combo && p.combo<chains[p.action] && p.grounded;
      start(p,'idle',0,link?p.combo:0);
    }
    if (free(p) && p.combo && p.elapsed>=.16) {
      p.release=p.combo;
      p.combo=0;
    }
    if (input.switchWeapon) p.switchPending=true;
    if (p.buffer && (p.buffer.left -= dt) < 0) p.buffer = null;
    const kind = ['roll','parry','heal','heavy','attack'].find(k=>input[k]);
    if (kind) {
      // One deliberate tap queues one follow-up, even for the slow hammer.
      const chain=kind===p.action && p.combo<chains[kind];
      p.buffer={kind,left:chain ? p.duration-p.elapsed+.04 : .14};
    }
    if(p.weapon==='twins'&&p.buffer?.kind==='roll'&&chains[p.action]&&p.progress>=.8&&p.stamina>=(has(s,'feather')?12:tune.player.roll))start(p,'idle');
    if (free(p)) {
      if (p.switchPending) {
        p.switchPending=false;
        p.combo=p.release=0; p.comboKind=null;
        p.weapon=weaponIds[(weaponIds.indexOf(p.weapon)+1)%weaponIds.length];
        emit(s,'weapon',p,p.weapon);
      }
      if (dir) p.dir = dir;
      if (input.jump && p.coyote>0) {
        p.combo=p.release=0; p.comboKind=null;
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
      const heavy=p.action==='heavy', {point,secondPoint,delay}=markers(p);
      const swing=(p.elapsed-delay)/(p.duration-delay);
      if (swing > point-.12 && swing < point) move(s,p,p.dir*dt*(heavy?78:62));
      if (!p.struck && swing >= point) {
        p.struck = true;
        strike(s,p);
      }
      if (secondPoint && !p.followed && swing>=secondPoint) {
        p.followed=true;
        strike(s,p,true);
      }
    } else if (p.action === 'heal' && p.progress>=.63 && !p.struck) {
      p.struck = true;
      const amount = Math.min(s.healAmount??tune.player.heal,p.maxHp-p.hp);
      p.flasks--;s.used++;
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
    e.move = e.kind === 'hound' ? 'lunge' : (e.kind === 'brute'||e.kind==='warden') ? 'slam' : 'slash';
    e.range = stats.range;
    if (e.kind === 'mage'||e.kind==='archer') {
      e.move=e.kind==='mage'?'cast':'arrow';
      e.aimX=s.player.x;
      e.aimY=s.player.y+17;
    }
    if (e.kind==='cultist') {
      e.move='poison';
      e.aimX=s.player.x;
      e.aimY=0;
      e.range=33;
      for (const q of s.platforms) {
        if (q.x<=e.aimX && e.aimX<=q.x+q.w && q.y<=s.player.y) e.aimY=Math.max(e.aimY,q.y);
      }
    }
    if (e.kind==='keeper') {
      e.move=follow?'repeat':nextMove(e);
      if (!follow) e.cycle++;
      const attack=bellAttacks[e.move];
      e.range=attack.range;
      duration=attack.duration*(e.enraged && !follow ? .9 : 1);
      if (e.move==='charge') {
        e.fromX=e.x;
        const travel=Math.max(0,Math.abs(s.player.x-e.x)-18);
        e.aimX=e.x+e.dir*travel;
      } else if (e.move==='debris') {
        e.zones=[];
        for(let x=s.player.x%94; x<=s.width; x+=94) e.zones.push(x);
      }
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
    if(e.elite&&e.kind==='knight'&&e.cycle++%2){e.move='lunge';e.range=75;duration=.82}
    if(e.elite&&e.kind==='warden'&&e.cycle++%2){e.range+=18;duration+=.33}
    if(e.elite&&e.kind==='cultist')e.range+=12;
    e.warned=false;e.warningAt=null;
    start(e,'windup',duration);
    emit(s,'windup',e,e.move);
  }
  function hostileStrike(s,e,stats) {
    const p=s.player;
    if (e.move==='mend') {
      const ally=s.enemies[e.ally];
      if (ally && ally.hp>0) {
        const amount=Math.min(18,ally.maxHp-ally.hp);
        ally.hp+=amount;
        emit(s,'mend',ally,amount);
      }
      return;
    }
    if (e.move==='poison') {
      const pool={kind:'poison',x:e.aimX,y:e.aimY,vx:0,vy:0,life:2.55,r:e.range,cooldown:0,damage:stats.damage};
      s.projectiles.push(pool);
      emit(s,'poison',pool,pool.r);
      return;
    }
    if (e.move==='cast'||e.move==='arrow') {
      const x=e.x+10*e.dir, y=e.y+21;
      const dx=e.aimX-x, dy=e.aimY-y;
      const speed=(e.move==='arrow'?196:155)/(Math.hypot(dx,dy)||1);
      const bolt={x,y,damage:stats.damage,vx:dx*speed,vy:dy*speed,life:2.4};
      if(e.move==='arrow') {bolt.kind='arrow';bolt.damage=stats.damage;}
      s.projectiles.push(bolt);
      emit(s,'cast',bolt);
      return;
    }
    emit(s,'swing',e,e.move);
    if (e.kind==='keeper') emit(s,'bell',e,e.move);
    if (e.move==='wave') {
      for(const dir of [-1,1]) {
        s.projectiles.push({kind:'wave',x:e.x,y:12,vx:dir*178,vy:0,life:3,damage:18});
      }
      emit(s,'wave',e);
      return;
    }
    if (e.move==='eruption'||e.move==='debris') {
      for (const x of e.zones) emit(s,'pillar',{x,y:0},e.range);
      if (!p.invuln && (e.move==='debris'||p.y<83) && e.zones.some(x=>Math.abs(x-p.x)<=e.range)) {
        hurt(s,stats.damage,Math.sign(p.x-e.x)||e.dir);
      }
      return;
    }
    if (e.move === 'lunge') {
      const travel = Math.min(e.range-26, Math.max(0,(p.x-e.x)*e.dir-15));
      move(s,e,travel*e.dir);
    }
    const dx = (p.x-e.x)*e.dir, slam = ['slam','leap','double','repeat','resonance'].includes(e.move);
    if (slam && e.kind==='keeper') emit(s,'impact',e,e.range);
    const height=e.move==='resonance'?112:slam?19:30;
    if (p.invuln>0 || dx < (slam ? -e.range : -8) || dx > (e.move==='lunge' ? 26 : e.range)
        || Math.abs(p.y-e.y) > height) return;
    if (p.action==='parry' && p.elapsed<parryWindow && canParry(e)) {
      s.parries++;
      if (has(s,'echo')) p.stamina=Math.min(p.maxStamina,p.stamina+12);
      start(e,'stagger',isBoss(e) ? 1.1 : 1.4);
      start(p,'idle');
      p.invuln=.31;
      emit(s,'parry',e);
      return;
    }
    const combo=e.move==='combo'||e.move==='follow';
    hurt(s,(isBoss(e)&&slam?37:combo ? 16 : stats.damage) + (e.enraged ? 3 : 0),Math.sign(p.x-e.x)||e.dir);
  }
  function hurt(s,damage,dir) {
    const p=s.player;
    s.damageTaken+=Math.min(p.hp-(s.training?1:0),damage);
    p.hp = Math.max(s.training?1:0,p.hp-damage);
    p.flash = .16;
    p.invuln = .69;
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
      if (b.kind==='poison') {
        b.cooldown-=dt;
        if (b.life<=0) s.projectiles.splice(i,1);
        else if (!p.invuln && b.cooldown<=0 && Math.abs(b.x-p.x)<=b.r && Math.abs(p.y-b.y)<9) {
          b.cooldown=.95;
          hurt(s,b.ticked?5:b.damage??foes.cultist.damage,0);b.ticked=true;
        }
        continue;
      }
      const hitsHeight=b.kind==='wave' ? p.y<=16 : b.y>=p.y-2 && b.y<=p.y+36;
      if (Math.abs(b.x-p.x)<=10 && hitsHeight) {
        if (!p.invuln) hurt(s,b.damage??foes.mage.damage,Math.sign(b.vx));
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
    const ranged=e.kind==='mage'||e.kind==='archer'||e.kind==='cultist';
    const sense=e.kind==='keeper'?Infinity:e.kind==='boss'?300:ranged?stats.range:e.kind==='acolyte'?215:162;
    if (e.ambush&&!e.alerted) return;
    if (d < sense) e.alerted = true;
    if (!e.alerted) return;
    // Archers hold their firing position. Other sentries pursue from above.
    if (e.y > p.y+27 && d<90 && e.kind!=='archer') e.drop=true;
    let contact=false;
    if (e.kind==='wraith') {
      // Phase through ledges while hunting. Commit to height on the tell.
      if (free(e)) e.y+=Math.sign(p.y-e.y)*Math.min(72*dt,Math.abs(p.y-e.y));
    } else if (e.action==='windup' && e.move==='charge') {
      const t=clamp((e.progress-.72)/.28,1);
      e.x=e.fromX+(e.aimX-e.fromX)*t;
      // Resolve a player walking into the dash, even before its locked endpoint.
      contact=t>0 && e.fromX!==e.aimX && !p.invuln && Math.abs(p.y-e.y)<=30 &&
        dx*e.dir>=0 && (p.x-e.x)*e.dir<=18;
    } else if (e.action==='windup' && e.move==='leap') {
      const t=clamp((e.progress-.24)/.76,1);
      e.x=e.fromX+(e.aimX-e.fromX)*t;
      e.y=288*t*(1-t);
      e.grounded=t===0 || t===1;
    } else fall(s,e,dt);
    if (e.action === 'windup') {
      if(!e.warned&&e.move!=='mend'&&impactIn(e,p)<=parryWindow+1e-8){
        e.warned=true;e.warningAt=e.elapsed;emit(s,'indicator',e,canParry(e)?'guard':'danger');
      }
      if (e.progress===1 || contact) {
        hostileStrike(s,e,e.damage?{...stats,damage:e.damage}:stats);
        if (e.action==='windup') {
          const recovery=e.move==='combo' ? .18 : e.move==='double' ? .15 : stats.recovery+(e.kind==='warden'||e.kind==='brute'?.22:0);
          start(e,'attack',recovery*(e.enraged ? .82 : 1));
        }
      }
      return;
    }
    if (e.action==='attack' && (e.move==='combo'||e.move==='double') && e.progress===1) {
      e.dir=Math.sign(dx)||e.dir;
      windup(s,e,stats,true);
      return;
    }
    if (e.progress === 1) start(e,'idle');
    if (!free(e)) return;
    e.dir = Math.sign(dx) || e.dir;
    if (e.kind==='acolyte') {
      e.ally=s.enemies.findIndex(a=>a!==e && a.hp>0 && a.hp<a.maxHp && Math.abs(e.x-a.x)<200);
      if (e.ally>=0) {
        const ally=s.enemies[e.ally];
        e.move='mend';
        e.aimX=ally.x;
        e.aimY=ally.y+18;
        start(e,'windup',1);
        emit(s,'windup',e,e.move);
        return;
      }
    }
    const reach = e.kind==='keeper' ? bellAttacks[nextMove(e)].reach :
      e.kind === 'boss' ? ({leap:172,eruption:245,lunge:86}[nextMove(e)] || (e.enraged ? 56 : 51)) : stats.range-8;
    if(!isBoss(e)&&d<=reach){
      if(ranged&&s.enemies.some(a=>a!==e&&a.hp&&['warden','brute'].includes(a.kind)&&Math.abs(a.x-p.x)<80)&&
         (e.action==='idle'&&e.elapsed<1.4||e.action==='run')){if(e.action==='run')start(e,'idle');return}
      let count=0;
      for(const a of s.enemies){
        if(a.action==='windup'&&a.hp&&(a.elapsed<.32||++count>=2))return;
      }
    }
    if (d<=reach && (ranged||Math.abs(p.y-e.y)<(e.kind==='wraith'?15:32)) && e.grounded) {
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
    if (s.mode==='story') {
      world.update(s,dt,input,{hurt,emit,enemy,start});
      if (s.phase!=='play') return;
    }
    for (const e of s.enemies) {
      foe(s,e,dt);
      if (s.phase==='dead') return;
    }
    if (!s.cleared && s.enemies.every(e=>!e.hp)) {
      s.cleared = true;
      s.projectiles.length=0;
      emit(s,'clear',s.player);
      if (s.mode!=='story' && s.node.boss) { s.phase='won'; return; }
    }
    projectiles(s,dt);
    if (s.phase==='dead') return;
    if (s.mode==='story') return world.exit(s,enter,random,emit,input);
    if (s.cleared && input.interact && Math.abs(s.player.x-s.exitX)<=32 && s.player.y===0) {
      if(s.mode==='trial'){
        s.choices=[['fury','breath','feather'],['blood','heart','echo'],['flask','grace','resolve']][s.room-1];
        s.phase='choice';return;
      }
      const pool = blessings.filter(id=>!has(s,id));
      while (s.choices.length<3 && pool.length) s.choices.push(pool.splice(random(s,pool.length),1)[0]);
      if (!s.choices.length) { s.room++; enter(s); return; }
      s.phase='choice';
    }
  }
  return {newRun,step,choose,enter,enemy,random,equip,weapons,chains,windups,markers,parryWindow,ripostePoint,canParry,counterTarget,impactIn};
})();
if (typeof module !== 'undefined') module.exports = Combat;
