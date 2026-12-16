'use strict';
// Keep the factory self-contained so Playwright can use it in the page.
// These test-only controls are never bundled in the web or offline build.
function createPilot(Combat) {
  // Retain the baseline decision rules from the v3 four-weapon test.
  function classicInput(s) {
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

  // This pilot reads visible positions and attack tells and returns ordinary
  // controller commands. It never changes HP, collision, time or the world graph.
  function journeyInput(s) {
    const p=s.player;
    if (!['idle','run'].includes(p.action)) return {};
    if (Combat.counterTarget(s)) return {attack:true};
    const left=s.enemies.filter(e=>e.hp>0);
    left.sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x));
    const e=left[0];
    const d=e?Math.abs(e.x-p.x):Infinity;
    const move=e?Math.sign(e.x-p.x)||1:1;
    if(s.node.beacons){
      const target=s.objects.find(o=>!o.used);
      if(target && (!e||d>145||p.y>0)){
        const dx=target.x-p.x;
        if(p.grounded&&p.y===target.y&&Math.abs(dx)<28)return {interact:true};
        // Use the outer edge of each platform to jump to the next.
        if(p.y===0&&dx<220)return {move:-1};
        const next=s.platforms.find(q=>q.x>=target.x-216&&q.x<=target.x&&q.y>p.y);
        if(p.grounded&&next&&next.x-p.x<34)return {move:1,jump:true};
        return {move:dx>6?1:0};
      }
    }
    const wind=e?.action==='windup', eta=wind?e.duration-e.elapsed:Infinity;
    if (s.node.boss) {
      if (wind) {
        if(Combat.canParry(e)) return {move:d>34?move:0,parry:eta<.1};
        if(['slam','double','repeat','wave'].includes(e.move)) return {jump:eta<.12};
        return {roll:eta<.1,move};
      }
      if(d>44) return {move};
      return e.action==='attack' && e.elapsed<.18 && p.stamina>54 ? {move,heavy:true} : {};
    }
    const object=s.objects.find(o=>['rest','shrine','chest'].includes(o.kind) && s.room && !o.used && !o.y && Math.abs(o.x-p.x)<30);
    if(object && !e) return {interact:true};
    if(p.hp<=p.maxHp-(e?42:20) && p.flasks && d>120 && p.y===0 && !s.status) return {heal:true};
    if (s.status==='poison' && p.grounded && p.stamina>=24 && d>60) return {move:1,roll:true};
    if(!e) return {move:1,interact:p.x>=s.exitX-26};
    if(p.y>=e.y+30 && p.grounded) {
      const ledge=s.platforms.find(q=>q.y===p.y && q.x<=p.x && q.x+q.w>=p.x);
      return {move:ledge && p.x<ledge.x+ledge.w*.5?-1:1};
    }
    if(e.kind==='archer' && p.y<e.y-23) return {move:d>16?move:0,jump:p.grounded&&d<60};
    if(!p.grounded) return {move:d>20?move:0};
    if(wind && Combat.canParry(e) && d<=e.range) return {move:d>30?move:0,parry:eta<.095};
    if(wind && e.move==='slam' && d<=e.range) {
      if (eta<.18) return {move,roll:true};
      if(eta<.85) return {move:d>30?move:0};
    }
    if(e.kind==='knight' && (e.action==='run'||wind)) return {move:d>32?move:0};
    if (d>51 || Math.abs(e.y-p.y)>28) return {move};
    if (e.hp<=24 && d<43 && p.stamina>=18) return {move,attack:true};
    if (p.stamina>=34) return {move,heavy:true};
    return {move:d>30?move:0};
  }

  function journeyChoice(s) {
    const id=['blood','fury','flask','heart','breath','feather'].find(x=>s.choices.includes(x));
    return Math.max(0,s.choices.indexOf(id));
  }

  return {
    input: s=>s.mode==='story' ? journeyInput(s) : classicInput(s),
    choice: s=>s.mode==='story' ? journeyChoice(s) : 0
  };
}
module.exports=createPilot;
