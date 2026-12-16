// Compare a checkout or a git archive with the same deterministic inputs.
// node scripts/balance.cjs [source directory] [--json]
const root=require('node:path').resolve(process.argv[2]||'.');
const C=require(root+'/ashveil/dist/core.js'),W=require(root+'/ashveil/dist/world.js');
const tune=require('node:fs').existsSync(root+'/ashveil/dist/balance.js')?require(root+'/ashveil/dist/balance.js'):null;
const pilot=require('./pilot.cjs')(C),results=[];
function duel(weapon,kind,style){
 const s=C.newRun(17,weapon,{mode:'story',profile:W.profile()});
 s.room=1;C.enter(s);
 const elite=kind==='elite',foe=elite?'warden':kind;
 const e=C.enemy(foe,145);
 if(elite){e.elite=true;if(tune)tune.scale(e,'gaol');else e.hp=e.maxHp=Math.round(e.hp*1.75)}
 s.enemies=[e];s.platforms=[];s.hazards=[];s.objects=[];s.width=1500;
 const p=s.player,w=C.weapons[weapon];
 let connected=false,min=100,hits=0,attempts=0,full=0,wind=0,recovery=0;
 for(let i=0;i<9000&&p.hp&&e.hp;i++){
  const move=Math.sign(e.x-p.x)||1,d=Math.abs(p.x-e.x);
  const eta=e.action==='windup'?e.duration-e.elapsed:Infinity;
  const input={move};
  if(e.action==='windup')wind++;
  if(e.action==='attack')recovery++;
  if(C.counterTarget(s))input.attack=true;
  else if(style!=='rush'&&eta<.48&&d<=e.range+12){
   input.move=0;
   if(eta<.13)input[style==='parry'&&C.canParry(e)?'parry':'roll']=true
  }else if(d<=(style==='safe'?w.light.range-2:Math.min(w.light.range,39))){
   input.move=0;
   if(style==='safe'&&eta<.8)input.move=-move;
   else if(style==='guard'||style==='parry'||style==='safe')input.heavy=true;
   else input.attack=true;
  }
  if(!['idle','run'].includes(p.action)&&p.elapsed!==1/60){delete input.heavy;delete input.attack}
  C.step(s,1/60,input);min=Math.min(p.stamina,min);
  if(!p.elapsed&&['heavy','attack'].includes(p.action)){attempts++;connected=false}
  if(!connected&&s.events.some(x=>x.type==='hit')){connected=true;hits++;if(p.combo===C.chains[p.action])full++}
 }
 return {weapon,kind,style,won:!e.hp,seconds:+s.time.toFixed(2),damage:s.damageTaken,minStamina:Math.round(min),attempts,hits,full,wind:wind/60,recovery:recovery/60};
}
for(const weapon of Object.keys(C.weapons)){
 for(const kind of ['guard','hound','brute','knight','wraith','elite','keeper'])
 for(const style of ['rush','guard','safe','parry'])results.push(duel(weapon,kind,style));
 for(const mode of ['trial','woods','gaol']){
  const s=C.newRun(17,weapon,mode==='trial'?{mode}:{mode:'story',profile:W.profile()});
  let boss;
  for(let i=0;i<72000;i++){
   if(s.phase==='choice')C.choose(s,pilot.choice(s));
   if(s.phase==='fork')W.branch(s,mode,C.enter);
   if(s.phase!=='play')break;
   if(s.node.boss)boss??=s.time;
   C.step(s,1/60,pilot.input(s))
  }
  results.push({weapon,mode,outcome:s.phase,room:s.room,seconds:Math.round(s.time),boss:boss==null?null:Math.round(s.time-boss),damage:s.damageTaken})
 }
}
if(process.argv.includes('--json'))console.log(JSON.stringify(results,null,2));
else for(const weapon of Object.keys(C.weapons)){
 const rows=results.filter(a=>a.weapon===weapon),d=rows.filter(a=>a.kind&&!['elite','keeper'].includes(a.kind)),wins=d.filter(a=>a.won);
 const sum=(list,k)=>list.reduce((n,a)=>a[k]+n,0);
 console.log(weapon,wins.length+'/'+d.length,(sum(wins,'seconds')/wins.length).toFixed(2)+'s',Math.round(sum(d,'damage')/d.length)+' dmg',Math.round(sum(d,'minStamina')/d.length)+' sta',sum(d,'full')+' chains',Math.round(100*(1-sum(d,'hits')/sum(d,'attempts')))+'% no hit',rows.filter(a=>a.mode).map(a=>[a.mode,a.outcome,a.room,a.seconds,a.boss,a.damage].join('/')).join(' '));
}
