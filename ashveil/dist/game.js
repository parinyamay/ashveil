'use strict';
const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let storage;
try{storage=window.localStorage}catch{}
const audioDefaults={master:100,music:75,sfx:100,ambient:75,indicators:100,dynamic:true,intensity:0};
const prefs=World.load(storage,{lang:navigator.language.startsWith('th')?'th':'en',sound:true,...audioDefaults,aura:100,telegraph:0,colorblind:false,reduceFlash:reduced,weapon:'sword',shake:!reduced,best:0,wins:0});
let saveWarned=false;
function save(){
 if(!World.save(storage,prefs)&&!saveWarned){saveWarned=true;toast(L('Storage unavailable · Progress lasts for this session','บันทึกไม่ได้ · ความคืบหน้าจะอยู่จนกว่าจะปิดหน้านี้'))}
}
const L=(en,th)=>prefs.lang==='th'?th:en;
let state=null,scene='home',previous='home',selection=0,options=[],held={},press={},noticeTime=0,feedback=0,stall=0,endDelay=0;
let ac,master,score,sfx,indicators;
function mixAudio(){
 if(!ac)return;
 master.gain.value=prefs.sound?prefs.master/100:0;
 sfx.gain.value=.44*prefs.sfx/100;
 indicators.gain.value=.44*prefs.indicators/100
}
function unlock(){
 if(!window.AudioContext)return;
 if(!ac){
 ac=new AudioContext();master=ac.createGain();master.connect(ac.destination);
 sfx=ac.createGain();indicators=ac.createGain();sfx.connect(master);indicators.connect(master);
 mixAudio();score=Score.create(ac,master,sfx)
 }
 if(ac.state==='suspended')ac.resume().catch(()=>{})
}
function tone(freq,len,vol=.12,wave='sine',to=freq,delay=0,bus=sfx){
 if(!ac||!prefs.sound)return;
 const o=ac.createOscillator(),g=ac.createGain(),at=ac.currentTime+delay;
 o.type=wave;o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(to,at+len);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+Math.min(.02,len*.18));g.gain.exponentialRampToValueAtTime(.0001,at+len);
 o.connect(g);g.connect(bus);o.start(at);o.stop(at+len+.02)
}
function sound(type,value){
 switch(type){
 case 'indicator':
  if(!prefs.indicators)return;
  score?.duck();
  if(value==='guard'){
   tone(1420,.18,.19,'sine',1690,0,indicators);tone(2560,.13,.08,'sine',2200,.012,indicators)
  }else tone(167,.22,.32,'triangle',49,0,indicators);
  break;
 case 'parry':
  score?.duck();
  tone(246,.3,.27,'triangle',112);tone(1568,.72,.19);tone(2217,.45,.085);tone(3136,.33,.055);break;
 case 'critical':
  tone(175,.63,.48,'triangle',23);tone(815,.2,.16,'sawtooth',55);tone(987,.73,.12,'sine',1046,.065);break;
 case 'impact':tone(155,.65,.6,'triangle',26);tone(420,.22,.13,'sawtooth',46);tone(61,.62,.32,'sine',34);break;
 case 'weapon':tone(525,.28,.14,'triangle',940);tone(1318,.3,.07,'sine',1046,.08);break;
 case 'cast':tone(950,.46,.12,'triangle',156);tone(698,.36,.085,'sine',170,.04);break;
 case 'select':tone(580,.2,.085,'sine',760);break;
 case 'enter':tone(196,.9,.22);tone(293,1,.16,'sine',294,.06);break;
 case 'hit':case 'hurt':tone(type==='hit'?143:81,.36,.46,'triangle',31);tone(817,.125,.1,'sawtooth',58);tone(1460,.38,.07);break;
 case 'swing':
  if(value==='leap'||value==='slam'||value==='eruption'){tone(156,.72,.38,'triangle',24);tone(83,.6,.22,'sawtooth',29)}
  else if(value==='attack'||value==='heavy'){
   const id=state.player.weapon;
   if(state.player.combo===Combat.chains[state.player.action] && state.player.combo)tone(195,.29,.19,'triangle',45);
   if(id==='spear')tone(550,.17,.07,'triangle',85);
   else if(id==='twins')tone(460,.115,.08,'sawtooth',62);
   else if(id==='hammer')tone(146,.29,.22,'triangle',32);
   else tone(304,.23,.13,'sawtooth',36)
  }else tone(230,.18,.11,'sawtooth',31);
  break;
 case 'windup':
  if(!prefs.indicators)break;
  if(['slam','leap','eruption'].includes(value))tone(68,.74,.17,'triangle',141,0,indicators);
  else tone(190,.33,.085,'triangle',470,0,indicators);
  break;
 case 'heal':case 'clear':case 'won':[329,493,659,784].forEach((v,i)=>tone(v,1,.12,'sine',v,.1*i));break;
 case 'roll':case 'jump':tone(120,.22,.13,'triangle',38);break;
 case 'phase2':case 'dead':tone(110,2,.35,'sawtooth',28);break;
 case 'empty':tone(90,.18,.1,'square',70)
 }
}
function scoreCue(type){if(prefs.sound&&!document.hidden)score?.cue(type)}
function music(){
 if(!score)return;
 const story=state?.mode==='story',boss=state?.node?.boss;
 const mode=scene==='intro'?'intro':scene==='won'?(story?'memory':'victory'):scene==='dead'?'death':
   !state?'home':boss==='keeper'?(state.enemies[0].enraged?'resonance':'keeper'):
   !boss?state.node.biome:state.enemies[0].enraged?'enraged':'boss';
 const audible=prefs.sound&&!document.hidden;
 const subdued=state&&!['play','won','dead','ending'].includes(scene);
 const heat=!prefs.dynamic?0:prefs.intensity===1?1:prefs.intensity===2?3:Score.mood(state);
 score.update(mode,audible?prefs.music/100*(subdued?.28:1):0,{ambient:audible?prefs.ambient/100*(subdued?.28:1):0,heat,room:state?.room,type:state?.node?.type,trial:state?.mode==='trial'})
}
window.addEventListener('pointerdown',unlock,{passive:true});
const arms=['sword','spear','hammer','twins'];
function weaponLabel(id){
 return {sword:L('Greatsword','ดาบใหญ่'),spear:L('Spear','หอก'),hammer:L('Warhammer','ค้อนศึก'),twins:L('Twin Blades','ดาบคู่')}[id]
}
function weaponTrait(id){
 return {sword:L('Sweeps · overhead cut','ฟันกวาดและผ่าลง'),spear:L('+15% at the tip','ปลายหอก +15%'),hammer:L('Heavy breaks guard','ท่าหนักทะลุโล่'),twins:L('+18% from behind','โจมตีด้านหลัง +18%')}[id]
}
function armory(){
 const inHub=state?.node.type==='hub';
 const leave=()=>inHub?Story.resumeStory():home(2);
 change('armory');heading(L('Armory','คลังอาวุธ'),true);
 const modes=[L('Power','พลังโจมตี'),L('Reach','ระยะ'),L('Speed','ความเร็ว')];
 const cols=arms.map(id=>Combat.weapons[id].heavy);
 const metrics=w=>[w.damage,w.range,1/w.duration];
 const max=modes.map((_,i)=>Math.max(...cols.map(w=>metrics(w)[i])));
 $('panel').innerHTML+='<p>'+L('Choose your starting weapon. Press R or tap the weapon in battle to switch.','เลือกอาวุธเริ่มต้น ระหว่างต่อสู้กด R หรือแตะชื่ออาวุธเพื่อสลับ')+'</p><div id="rack">'+arms.map((id,i)=>{
 const w=cols[i],bars=metrics(w).map((m,j)=>'<div class="rating"><span>'+modes[j]+'</span><i><u style="width:'+Math.round(100*m/max[j])+'%"></u></i></div>').join('');
 return '<button data-cy="btn_equip_'+id+'" class="gear"><canvas width="72" height="72"></canvas><strong>'+weaponLabel(id)+'</strong><small>'+weaponTrait(id)+'</small><div class="ratings">'+bars+'</div><span class="equip">'+(prefs.weapon===id?L('Equipped','สวมใส่อยู่'):L('Equip','สวมใส่'))+'</span></button>'
 }).join('')+'</div><button class="back" data-cy="btn_back">'+L('Back','กลับ')+'</button>';
 const items=arms.map(id=>[id,()=>{prefs.weapon=id;save();if(inHub){Combat.equip(state.player,id);Story.resumeStory()}else home(0);toast(L('Equipped · ','สวมใส่ · ')+weaponLabel(id))}]);
 items.push(['',leave]);bind($('panel'),items,Math.max(0,arms.indexOf(prefs.weapon)));
 $('rack').querySelectorAll('canvas').forEach((el,i)=>Art.portrait(el,arms[i]))
}
const icons={resolve:'<path d="M12 2l7 12-7 8-7-8zM12 9v8"/>',
 parry:'<path d="M12 2 3 6v6q1 6 9 10 8-4 9-10V6Z"/><path d="m12 5 1.5 5.5L18 12l-4.5 1L12 18l-1.5-5L6 12l4.5-1.5Z" fill="currentColor" stroke="none"/>',
 sword:'<path d="m7 14 10-12 5 0-1 5-11 10M4 11l9 9m-11 2 6-6M11 13l7-8"/>',
 spear:'<path d="M2 22 16 8M13 9l2-5 7-2-2 7-5 2Z M9 11l4 4 M12 11l5 3"/>',
 hammer:'<path d="M3 21l10-10m-5-5 5-4 9 9-4 5Zm5-4 4 1 4 4 1 4M2 19l3 3"/>',
 twins:'<path d="m3 21 5-5m-4-4 8 8M8 16 20 4l1 4-10 10M21 21l-5-5m-4 4 8-8M8 12 3 7V3l9 9"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
 full:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
 exit:'<path d="M9 3v6H3m12-6v6h6m0 6h-6v6M9 21v-6H3"/>',
 pause:'<path d="M9 5v14m6 0V5" stroke-width="3"/>',
 left:'<path d="m15 4-8 8 8 8"/>',right:'<path d="m9 4 8 8-8 8"/>',
 attack:'<path d="m7 14 11-11 3 0 0 3-11 11M5 12l7 7m-9 2 5-5"/>',
 heavy:'<path d="M2 22l6-6m-5-5 10 10M5 13 16 2h6v6L11 19M9 15l8-8"/>',
 jump:'<path d="M12 21V3m-8 8 8-8 8 8"/>',
 roll:'<path d="M4 12a8 8 0 1 1 8 8H4M1 9l3 4 4-4M9 16h3a4 4 0 1 0-4-4"/>',
 interact:'<path d="M4 22V7l8-5 8 5v15M9 22V10l6-3v15"/>',
 heart:'<path d="m12 21-9-10C-1 3 8 1 12 7c4-6 13-4 9 4Z"/>',
 breath:'<path d="M2 8h12a3 3 0 1 0-3-3M4 12h15a3 3 0 1 0-1-6M2 16h11a3 3 0 1 1-3 3"/>',
 blood:'<path d="M12 2C10 7 5 11 5 15a7 7 0 0 0 14 0c0-4-5-8-7-13ZM8 15q0 3 3 3"/>',
 feather:'<path d="m2 22 14-14M6 18C3 8 10 3 21 2q0 7-3 11l-5 1 2 2q-4 3-9 2Z"/>',
 flask:'<path d="M9 3h6v5l4 5v6l-3 3H8l-3-3v-6l4-5Z" fill="#50182b"/><path d="M7 13h10v5l-2 2H9l-2-2Z" fill="#ff7538" stroke="none"/><path d="M8 3h8M9 6h6"/>',
 mark:'<path d="M12 1 23 12 12 23 1 12Z" fill="#1a101d" stroke="#d99c65"/><circle cx="12" cy="12" r="6" stroke="#ff6633"/><path d="m12 3 1 6-1 12-1-12ZM8 8l4 2 4-2" stroke="#ffe2ac"/>'
};
icons.echo=icons.parry;icons.grace=icons.heart;icons.fury=icons.heavy;icons.heal=icons.flask;
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.65" fill="none" stroke-linejoin="round" stroke-linecap="round">'+icons[name]+'</svg>';
const flank='<svg class="flank" viewBox="0 0 72 20" aria-hidden="true"><path fill="currentColor" d="M0 10 45 9 53 10 45 11Z M32 10l9-3 9 3-9 3Z M49 10l11-7 11 7-11 7Z"/><path fill="#8a2715" d="m54 10 6-4 6 4-6 4Z"/><path fill="#ffcb79" d="m57 10 3-3 3 3-3 3Z"/></svg>';
function boon(id){
 return {resolve:L(['Last Resolve','Deal 35% extra damage below 30% HP.'],['ปณิธานสุดท้าย','เพิ่มดาเมจ 35% เมื่อ HP ต่ำกว่า 30%']),echo:L(['Bell Echo','Recover 12 stamina on a successful parry.'],['เสียงสะท้อนระฆัง','ฟื้นสตามินา 12 เมื่อปัดสำเร็จ']),
 grace:L(['Grace','Restore 3 HP after each kill.'],['เมตตา','ฟื้นพลังชีวิต 3 เมื่อกำจัดศัตรู']),
 heart:L(['Iron Heart','Gain 30 max HP and restore 30 HP.'],['หัวใจเหล็ก','เพิ่มพลังชีวิตสูงสุด 30 และฟื้น 30 หน่วย']),
 fury:L(['Cinder Edge','Deal 25% more damage with every strike.'],['คมดาบเพลิง','เพิ่มความเสียหายทุกท่า 25%']),
 breath:L(['Deep Breath','Gain 30 max stamina.'],['ลมหายใจนิรันดร์','เพิ่มสตามินาสูงสุด 30 หน่วย']),
 flask:L(['Sacred Vessel','Carry one extra healing flask and fill it.'],['ขวดศักดิ์สิทธิ์','เพิ่มขวดยาพร้อมใช้ 1 ขวด']),
 blood:L(['Blood Rite','Restore 8 HP with each kill.'],['พิธีโลหิต','ฟื้นพลังชีวิต 8 หน่วยเมื่อสังหารศัตรู']),
 feather:L(['Raven Step','Roll for 12 stamina instead of 24.'],['ก้าวอีกา','ลดสตามินาที่ใช้กลิ้งจาก 24 เป็น 12'])}[id]
}
function keys(){
 return [['A D',L('Move','เดิน')],['Space',L('Jump','กระโดด')],['J',L('Quick strike','โจมตีเบา')],['K',L('Heavy strike','โจมตีหนัก')],['Shift',L('Dodge roll','กลิ้งหลบ')],['Q',L('Heal','ใช้ยา')],['E',L('Interact','สำรวจ')],['R',L('Switch weapon','สลับอาวุธ')],['Space J/K',L('Plunging strike','กระโดดทุบพื้น')],['F',L('Parry','ปัดป้อง')],['Esc',L('Pause','หยุดเกม')],['M',L('Route map','แผนที่')]]
}
const caps=k=>k.split(' ').map(x=>'<kbd>'+x+'</kbd>').join('');
const pair=(k,label)=>'<span class="pair">'+caps(k)+label+'</span>';
function select(i,play=true){
 if(!options.length)return;
 selection=(i+options.length)%options.length;
 options.forEach((b,j)=>{b.classList.toggle('active',j===selection);if(b.classList.contains('row')||b.classList.contains('back'))b.style.color=j===selection?'#ffd296':''});
 if(play){sound('select');options[selection]?.scrollIntoView({block:'nearest'})}
}
function bind(root,items,focus=0){
 options=Array.from(root.querySelectorAll('button'));
 options.forEach((b,i)=>{
 b.onpointerenter=e=>{if(e.pointerType==='mouse'&&selection!==i)select(i)};
 b.onfocus=()=>select(i,false);
 b.onclick=()=>{unlock();sound('enter');items[i][1]()}
 });select(focus,false)
}
function menu(el,items,idx=0){
 el.innerHTML=items.map(([label,fn,id])=>'<button data-cy="btn_'+id+'" class="option">'+flank+'<span>'+label+'</span>'+flank+'</button>').join('');
 bind(el,items,idx)
}
function change(next){
 stickMove=0;scene=next;document.body.dataset.scene=scene;document.documentElement.lang=prefs.lang;
 $('field').hidden=!state;document.body.classList.toggle('playing',!!state);
 $('overlay').hidden=['home','play'].includes(scene);options=[];held={};press={};
 document.querySelectorAll('#touch button').forEach(b=>b.classList.remove('down'));
 if(!$('overlay').hidden)$('overlay').scrollTop=0
}
function util(){
 const muted=!prefs.sound,fs=!!document.fullscreenElement;
 $('utils').innerHTML=['en','th'].map(l=>'<button data-cy="btn_lang_'+l+'" class="locale '+(prefs.lang===l?'on':'')+'" lang="'+l+'">'+l.toUpperCase()+'</button>').join('')+'<i></i>';
 for(const b of $('utils').querySelectorAll('button'))b.onclick=()=>{prefs.lang=b.lang;save();home(selection)};
 function tool(id,name,label,fn){
 const b=document.createElement('button');b.className='icon';b.dataset.cy='btn_'+id;b.innerHTML=icon(name);b.title=label;b.ariaLabel=label;b.onclick=fn;$('utils').append(b)
 }
 tool('audio',muted?'mute':'sound',muted?L('Enable sound','เปิดเสียง'):L('Mute','ปิดเสียง'),()=>{toggleAudio();util()});
 if(document.fullscreenEnabled)tool('fullscreen',fs?'exit':'full',L('Full screen','เต็มจอ'),fullscreen)
}
function toggleAudio(){
 unlock();prefs.sound=!prefs.sound;save();mixAudio();sound('enter')
}
async function fullscreen(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{toast(L('Full screen is unavailable here','หน้าต่างนี้ไม่รองรับโหมดเต็มจอ'))}
}
document.addEventListener('fullscreenchange',()=>{if(scene==='home')util()});
function toast(msg){$('toast').textContent=msg;feedback=2}
function home(idx=0){
 Race.reset();state=null;change('home');
 $('chapter').textContent=L('The Shattered Kingdom','อาณาจักรที่แตกสลาย')+'  ·  v4.3.1';
 menu($('mainmenu'),[[L('Story Mode','โหมดเนื้อเรื่อง'),()=>prefs.story.seen?Story.startStory():Story.opening(),'story'],[Race.label(),Race.lobby,'new_run'],[L('Armory','คลังอาวุธ'),armory,'armory'],[L('How to Play','วิธีเล่น'),()=>info('help'),'help'],[L('Settings','ตั้งค่า'),()=>info('settings'),'settings']],idx);
 $('hint').innerHTML=pair('↑ ↓',L('Navigate','เลื่อนเมนู'))+pair('Enter',L('Select','เลือก'));util()
}
function heading(text,wide=false){
 $('panel').className=wide?'wide':'';$('panel').innerHTML='<h2 id="heading">'+text+'</h2>'
}
function info(which,idx=0){
 if(scene==='pause'||scene==='home')previous=scene;
 change(which);
 const back=()=>previous==='pause'?pause():home(which==='help'?3:4),items=[];
 if(which==='help'){
 heading(L('How to Play','วิธีเล่น'),true);
 const guide=[
  [L('Touch controls','ปุ่มสัมผัส'),L('Drag the left stick sideways. Tap the large sword for light attacks and the upper sword for heavy attacks. Switch Ring or Fan in Settings.','ลากจอยซ้ายเพื่อเดิน แตะดาบใหญ่กลางกลุ่มเพื่อโจมตีเบา ดาบด้านบนเพื่อโจมตีหนัก เปลี่ยนวงแหวนหรือแบบพัดได้ในตั้งค่า')],
  ['Trial of Ash',L('Win Chapter I. Enter to start or retry, T for 1 second to restart, Tab for splits, 1–3 for blessings. Esc or focus loss makes the run practice.','จบบทที่ 1 เพื่อปลดล็อก Enter เริ่มหรือลองใหม่ T ค้าง 1 วินาทีเริ่มใหม่ Tab ดูเวลา 1–3 เลือกพร Esc หรือออกจากหน้าต่างจะเป็นรอบฝึก')],
  [L('Light combo','คอมโบโจมตีเบา'),L('Press J or tap light attack once per swing. Queue the next swing before the current one ends. The fourth deals 15% more damage.','กด J หรือแตะโจมตีเบาทีละครั้ง กดล่วงหน้าได้หนึ่งจังหวะ ท่าที่ 4 แรงขึ้น 15%')],
  [L('Heavy combo','คอมโบโจมตีหนัก'),L('Press K or tap heavy attack three times. Kael winds up before the last blow, which deals 25% more damage.','กด K หรือแตะโจมตีหนัก 3 ครั้ง เคลจะถ่ายน้ำหนักก่อนท่าสุดท้ายที่แรงขึ้น 25%')],
  [L('Parry','ปัดป้อง'),L('When the blue shield flashes, press F or tap the shield just before contact. A miss leaves you exposed.','เมื่อโล่สีฟ้าวาบก่อนโดนโจมตี ให้กด F หรือแตะปุ่มโล่ ถ้าปัดพลาดจะเปิดช่องให้ศัตรูโจมตี')],
  [L('Critical counter','สวนกลับคริติคอล'),L('Stay close. Press J or K while the enemy is staggered to counter without spending stamina.','อยู่ใกล้ศัตรูที่เสียหลัก แล้วกด J หรือ K หรือแตะปุ่มโจมตีก่อนแถบเวลาหมด ท่าสวนกลับไม่ใช้สตามินา')],
  [L('Dodge','หลบหลีก'),L('Red diamonds warn of attacks you cannot parry. Roll away from slams, avoid violet bolts and move between flame columns.','สัญลักษณ์ข้าวหลามตัดสีแดงคือท่าที่ปัดไม่ได้ กลิ้งหลบท่าทุบและลูกพลังสีม่วง หรือขยับไปอยู่ระหว่างเสาเพลิง')],
  [L('Clear the room','ผ่านด่าน'),L('Clear battles and elites. Other gates open freely. In Story, use E at glowing objects and M for the route. Shards survive death.','กำจัดศัตรูในห้องต่อสู้และห้องชั้นสูง ห้องอื่นเดินผ่านได้ กด E สำรวจของเรืองแสง กด M ดูเส้นทาง ตายแล้วผลึกยังอยู่')]
 ];
 $('panel').innerHTML+='<div class="guide"><div>'+keys().map(([k,label])=>'<div class="row">'+label+'<span>'+caps(k)+'</span></div>').join('')+'</div><div>'+guide.map(([name,body])=>'<h3>'+name+'</h3><p>'+body+'</p>').join('')+'</div></div>'
 }else{
 heading(L('Settings','ตั้งค่า'));
 const val=v=>v?L('On','เปิด'):L('Off','ปิด');
 items.push([L('All sound','เสียงทั้งหมด'),()=>{toggleAudio();info(which,0)},'sound',val(prefs.sound)],
 [L('Music volume','ระดับเสียงเพลง'),()=>{prefs.music=(prefs.music+25)%125;save();info(which,1)},'music',prefs.music+'%'],
 [L('Screen shake','การสั่นของจอ'),()=>{prefs.shake=!prefs.shake;save();info(which,2)},'shake',val(prefs.shake)],
 [L('Language','ภาษา'),()=>{prefs.lang=prefs.lang==='th'?'en':'th';save();info(which,3)},'language',L('English','ไทย')]);
 items.push([L('Touch controls','ปุ่มสัมผัส'),()=>{prefs.fan=!prefs.fan;save();info(which,4)},'layout',prefs.fan?L('Fan','แบบพัด'):L('Ring','วงแหวน')]);
 if(document.fullscreenEnabled)items.push([L('Full screen','เต็มจอ'),async()=>{await fullscreen();if(scene===which)info(which,5)},'full',val(document.fullscreenElement)]);
 const setting=(id,label,choices,names)=>{
  const index=items.length,pos=choices.indexOf(prefs[id]);
  items.push([label,()=>{prefs[id]=choices[(pos+1)%choices.length];mixAudio();save();info(which,index)},id,names[pos]])
 };
 setting('telegraph',L('Attack cues','สัญญาณโจมตี'),[0,1,2],L(['Aura','Classic','Aura + Classic'],['ออร่า','แบบเดิม','ออร่า + แบบเดิม']));
 setting('aura',L('Aura strength','ความเข้มออร่า'),[50,75,100],['50%','75%','100%']);
 const toggle=(id,label)=>setting(id,label,[false,true],[val(false),val(true)]);
 toggle('reduceFlash',L('Reduced flash','ลดแสงวาบ'));
 toggle('colorblind',L('Colourblind support','โหมดตาบอดสี'));
 for(const [id,label] of [['master',L('Master','เสียงรวม')],['sfx',L('Sound effects','เอฟเฟกต์เสียง')],['ambient',L('Ambient','เสียงแวดล้อม')],['indicators',L('Combat indicators','เสียงเตือนต่อสู้')]]){
  setting(id,label,[0,25,50,75,100],['0%','25%','50%','75%','100%'])
 }
 toggle('dynamic',L('Dynamic music','เพลงตามสถานการณ์'));
 setting('intensity',L('Music intensity','ความเข้มดนตรี'),[0,1,2],L(['Auto','Low','High'],['อัตโนมัติ','ต่ำ','สูง']));
 items.push([L('Restore audio defaults','คืนค่าเสียงเริ่มต้น'),()=>{Object.assign(prefs,audioDefaults,{sound:true});mixAudio();save();info(which)},'defaults','↺']);
 $('panel').innerHTML+=items.map(([label,fn,id,v])=>'<button data-cy="btn_'+id+'" class="row"><span>'+label+'</span><b>'+v+'</b></button>').join('')
 }
 $('panel').innerHTML+='<button data-cy="btn_back" class="back">'+L('Back','กลับ')+'</button>';items.push(['',back]);bind($('panel'),items,idx);if(idx)options[idx]?.scrollIntoView({block:'nearest'})
}
function pause(){
 Race.pauseRun();change('pause');$('race').hidden=true;heading(Race.active()?Race.practice():L('Paused','หยุดชั่วคราว'));
 $('panel').innerHTML+='<p>'+stats()+'</p>'+counters()+(state.boons.length?'<p>'+state.boons.map(b=>boon(b)[0]).join(' · ')+'</p>':'')+'<nav id="sub"></nav>';
 const extra=state.mode==='story'?[[L('Route map','แผนที่'),()=>Story.map(pause),'route'],[L('Book of Memories','สมุดความทรงจำ'),()=>Story.journal(pause),'journal']]:[];
 menu($('sub'),[[L('Resume','เล่นต่อ'),Race.unpause,'resume'],...extra,[L('How to Play','วิธีเล่น'),()=>info('help'),'pause_help'],[L('Settings','ตั้งค่า'),()=>info('settings'),'pause_settings'],[L('End Run','จบรอบ'),confirmEnd,'end_run']])
}
function confirmEnd(){
 change('confirm');heading(L('End this run?','จบรอบนี้หรือไม่'));$('panel').innerHTML+='<p>'+L('Your current blessings and progress will be lost.','พรที่เลือกและความคืบหน้าในรอบนี้จะหายไป')+'</p><nav id="sub"></nav>';menu($('sub'),[[L('Return','กลับ'),pause,'return'],[L('End Run','จบรอบ'),()=>home(),'end_run']])
}
function counters(){
 return '<p class="stat">'+L('Parries','ปัดสำเร็จ')+'　'+state.parries+'　·　'+L('Critical counters','สวนคริติคอล')+'　'+state.criticals+'</p>'
}
function stats(){
 return (state.room?L('Room ','ห้อง ')+state.room+' / '+(state.total||4):Story.label('hub'))+'　·　'+state.kills+L(' slain',' ศพ')+'　·　'+Math.floor(state.time/60)+':'+String(Math.floor(state.time%60)).padStart(2,'0')
}
function finish(){
 change(state.phase);sound(state.phase);
 if(state.mode==='story'){Story.ending();return}
 Race.result();
}
function choice(){
 change('choice');heading(L('Choose a Blessing','เลือกพร'),true);
 $('panel').innerHTML+='<p>'+L('Your blessing lasts for this run.','พรจะอยู่กับคุณตลอดรอบนี้')+'</p><div id="cards">'+state.choices.map((id,i)=>'<button data-cy="btn_boon_'+id+'" class="card">'+icon(id)+'<strong>'+boon(id)[0]+'</strong><span>'+boon(id)[1]+'</span><kbd>'+(i+1)+'</kbd></button>').join('')+'</div>';
 if(Race.active()){
  $('panel').innerHTML+='<button class="racePause">'+L('Pause','หยุดเกม')+'</button>';
  $('panel').lastChild.onclick=pause;
 }
 bind($('cards'),state.choices.map((id,i)=>[id,()=>{const from=state.node;Combat.choose(state,i);resume();if(from!==state.node&&state.mode==='story'){scoreCue('travel');arrival()}}]))
}
function stage(){
 const s=state,story=s.mode==='story',n=s.node;
 $('quick').innerHTML=n.boss?'':(story&&!s.room?[0,6,11,9,2]:[0,1,2,3,9,4,5]).map(i=>pair(...keys()[i])).join('');
 const subtitle=!story?L('ROOM ','ห้อง ')+s.room+' / 4':!s.room?L('SANCTUARY','เขตปลอดภัย'):Story.label(n.type)+'  ·  '+n.ordinal+' / '+s.route.filter(v=>v.biome===n.biome).length;
 $('stage').innerHTML=Story.label(n.biome)+'<small>'+subtitle+'</small>';
 const map=$('mapButton');map.hidden=!story;
 map.onclick=()=>Story.map();map.ariaLabel=L('Route map (M)','แผนที่ (M)');
 $('worldLabels').replaceChildren();
 if(story)for(const o of s.objects){
  const el=document.createElement('span');el.textContent=Story.label(o.kind);$('worldLabels').append(el);
 }
}
let stickMove=0;
function touchControls(){
 const pad=$('touch');
 pad.className=prefs.fan?'fan':'';
 const labels=keys();
 const action=(k,i)=>'<button data-cy="btn_'+k+'" data-key="'+k+'" aria-label="'+labels[i][1]+'">'+icon(k)+'</button>';
 pad.innerHTML='<button id="stick" data-cy="btn_stick" aria-label="'+labels[0][1]+'"><i>'+icon('mark')+'</i></button>'+
  '<div class="actions">'+action('roll',4)+action('jump',1)+action('parry',9)+action('attack',2)+action('heavy',3)+action('heal',5)+action('interact',6)+'</div>';
 const stick=$('stick'),knob=stick.firstChild;
 let owner=null;
 function drag(e){
  if(e.pointerId!==owner)return;
  const box=stick.getBoundingClientRect(),radius=box.width*.27;
  const x=(e.clientX-box.left-box.width/2)/radius,y=(e.clientY-box.top-box.height/2)/radius;
  const scale=radius/Math.max(1,Math.hypot(x,y));
  knob.style.transform='translate('+x*scale+'px,'+y*scale+'px)';
  stickMove=Math.abs(x)>.24?Math.sign(x):0;
 }
 stick.onpointerdown=e=>{
  if(owner!==null)return;
  e.preventDefault();owner=e.pointerId;stick.setPointerCapture(owner);stick.classList.add('down');drag(e)
 };
 stick.onpointermove=drag;
 stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=e=>{
  if(owner!==e.pointerId)return;
  owner=null;stickMove=0;knob.style.transform='';stick.classList.remove('down')
 };
 for(const b of pad.querySelectorAll('[data-key]')){
  const k=b.dataset.key;
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press[k]=true;b.classList.add('down')};
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>b.classList.remove('down')
 }
}
function resume(){
 document.activeElement?.blur();change('play');Art.resize();$('sigil').innerHTML=icon('mark');
 $('swap').onclick=()=>{press.switchWeapon=true;$('swap').blur()};
 $('swap').title=L('Switch weapon (R)','สลับอาวุธ (R)');
 $('pause').innerHTML=icon('pause');$('pause').ariaLabel=L('Pause','หยุดเกม');$('pause').onclick=pause;
 stage();
 $('notice').textContent='';noticeTime=0;
 touchControls();
 hud();Art.frame(state,0)
}
const touchScreen=()=>matchMedia('(pointer:coarse),(max-width:660px)').matches;
function combatCue(s){
 const counter=Combat.counterTarget(s),p=s.player;
 const enemy=s.enemies.filter(e=>e.action==='windup'&&e.hp>0)
   .sort((a,b)=>Combat.impactIn(a,p)-Combat.impactIn(b,p))[0];
 const can=enemy&&Combat.canParry(enemy),ready=can&&Combat.impactIn(enemy,p)<=Combat.parryWindow+1e-8;
 const cue=$('cue'),touch=touchScreen();
 $('hud').classList.toggle('parry-now',!!ready);
 $('hud').classList.toggle('counter-now',!!counter);
 let label='',kind='',fill=0;
 if(counter){
  label=touch?L('Parried!  ·  Tap attack','ปัดสำเร็จ  ·  แตะโจมตี'):L('Parried!  ·  J / K  Counter','ปัดสำเร็จ  ·  J / K  สวนกลับ');
  kind='counter';fill=1-counter.progress
 }else if(p.action==='riposte'||p.action==='dead'){
  label=''
 }else if(enemy){
  const name=({poison:L('Toxic pool','บ่อพิษ'),slash:L('Slash','ฟันกวาด'),lunge:L('Lunge','พุ่งแทง'),combo:L('Twin cut','ฟันคู่'),follow:L('Return cut','ฟันย้อน'),leap:L('Royal descent','ราชันกระโจน'),eruption:L('Flame pillars','เสาเพลิง'),slam:L('Ground slam','ทุบพื้น'),cast:L('Arcane bolt','ลูกพลัง')})[enemy.move]||Story.label(enemy.move);
  const action=['wave','slam','double','repeat'].includes(enemy.move)?L('Jump','กระโดด'):enemy.move==='mend'?L('Interrupt','ขัดจังหวะ'):!can?L('Dodge','หลบ'):ready?(touch?L('Tap shield!','แตะโล่!'):L('F  Parry!','F  ปัดเลย!')):L('Get ready','เตรียมปัด');
  label=name+'  ·  '+action;kind=ready?'ready':can?'guard':'danger';fill=enemy.progress
 }
 cue.hidden=!label;
 if(cue.firstElementChild.textContent!==label)cue.firstElementChild.textContent=label;
 cue.dataset.kind=kind;cue.lastElementChild.style.transform='scaleX('+fill+')';
}
let itemsKey='';
function hud(){
 const s=state,p=s.player;combatCue(s);
 $('hp').style.width=100*p.hp/p.maxHp+'%';$('hpText').textContent=p.hp+' / '+p.maxHp;
 $('stam').style.width=100*p.stamina/p.maxStamina+'%';
 const combo=$('combo');
 const size=Combat.chains[p.comboKind]||4;
 if(combo.dataset.step!==String(p.combo)||combo.dataset.size!==String(size)){
  combo.dataset.size=size;
  combo.lastElementChild.hidden=size===3;
  combo.hidden=!p.combo;
  combo.dataset.step=p.combo;
  [...combo.children].forEach((dot,i)=>dot.classList.toggle('lit',i<p.combo));
 }
 const key=[p.flasks,p.weapon,prefs.lang,s.boons.join(',')].join('|');if(itemsKey!==key){
 $('swap').innerHTML=icon(p.weapon)+'<span>'+weaponLabel(p.weapon)+'</span><kbd>R</kbd><span class="cycle">⟳</span>';
 $('items').innerHTML=icon('flask')+' × '+p.flasks+(s.boons.length?'<i></i>'+s.boons.map(icon).join(''):'');itemsKey=key
 }
 $('boss').hidden=!s.node.boss;
 if(s.node.boss){const e=s.enemies[0];$('bossLife').style.width=e.hp/e.maxHp*100+'%';$('bossName').textContent=(s.node.boss==='keeper'?L('The Bell Keeper','ผู้เฝ้าระฆัง'):L('Veyr, the Crownless','เวียร์ ราชันไร้มงกุฎ'))+(e.enraged?'  ·  II':'  ·  I')}
 const story=s.mode==='story',o=story&&World.nearest(s);
 const gate=!s.node.boss&&s.room>0&&Math.abs(p.x-s.exitX)<=32&&p.y===0;
 const near=gate&&World.open(s);
 $('touch').querySelector('[data-key="interact"]').hidden=!(near||o);
 const prefix=touchScreen()?'': 'E  ·  ';
 let msg=o?prefix+(s.training&&o.kind==='training'?L('Stop training','เลิกฝึก'):Story.label(o.kind)):
  near?prefix+L('Enter gate','เข้าประตู'):s.node.beacons&&!World.open(s)?L('Light the high beacons','จุดไฟบนหอสูง')+'  ·  '+s.objects.filter(v=>v.used).length+' / 3  '+(s.objects.find(v=>!v.used).x<p.x?'←':'→'):gate?L('Defeat the remaining enemies','กำจัดศัตรูที่เหลือก่อน'):
  s.status?Story.label(s.status):s.cleared&&!s.node.boss&&s.room?L('Gate open  ·  Head right','ประตูเปิดแล้ว  ·  ไปทางขวา'):'';
 const obj=$('objective');if(obj.textContent!==msg)obj.textContent=msg;
 if(story){
  const map=$('mapButton'),label='◆ '+s.profile.shards+'  ·  '+L('Map','แผนที่');
  if(map.textContent!==label)map.textContent=label;
  const children=$('worldLabels').children;
  for(let i=0;i<s.objects.length;i++){
   const v=s.objects[i],el=children[i];if(!el)continue;
   const point=Art.screen(v.x,v.y+(v.kind==='gate'?90:55));
   const covered=point.y<innerHeight*.19&&innerWidth>innerHeight;
   el.hidden=covered||v.used||o===v||Math.abs(p.x-v.x)>205||point.x<25||point.x>innerWidth-25;
   if(!el.hidden){el.style.left=point.x+'px';el.style.top=point.y+'px'}
  }
 }
}
function announce(msg,time=1.35){$('notice').textContent=msg;noticeTime=time}
function arrival(){
 if(state.mode!=='story')return;
 const n=state.node;
 const tips={ramparts:L('Watch for blue  ·  Parry, then strike','รอโล่ฟ้าวาบ  ·  ปัดแล้วสวนกลับ'),woods:L('Stay above the poison','ขึ้นที่สูงเพื่อหลบพิษ'),gaol:L('Water slows stamina recovery','น้ำขังทำให้ฟื้นแรงช้า'),cloister:L('Jump when the bell tolls','กระโดดเมื่อระฆังดัง')};
 const msg=n.boss?L('The Bell Keeper','ผู้เฝ้าระฆัง'):n.ordinal===1?tips[n.biome]:
  n.beacons?L('Jump up the ledges to light all three beacons','กระโดดขึ้นแท่นเพื่อจุดไฟทั้งสามหอ'):n.type==='traversal'?L('A hidden path lies above','มีทางลับอยู่เบื้องบน'):n.type==='elite'?L('Defeat the elite for a blessing','ชนะศัตรูชั้นสูงเพื่อรับพร'):Story.label(n.type);
 announce(msg,2)
}
function step(){
 const before=state.node,wasUnlocked=Trial.unlocked(prefs.story);
 const input={...press,move:stickMove||Number(!!(held.right||press.right))-Number(!!(held.left||press.left))};press={};Combat.step(state,1/60,input);
 if(state.mode==='story'&&!wasUnlocked&&Trial.unlocked(prefs.story))state.newTrial=true;
 if(before!==state.node){stage();scoreCue('travel');arrival()}
 if(state.phase==='dead')World.settle(state);
 if(state.dirty){state.dirty=false;save()}
 Art.effects(state.events,prefs.shake&&!prefs.reduceFlash);
 const played=new Set();
 for(const e of state.events){
 if(!played.has(e.type)||e.type==='indicator')sound(e.type,e.value);
 played.add(e.type);
 if(['bell','chest','fragment'].includes(e.type))scoreCue(e.type);
 if(e.type==='beacon'){scoreCue('fragment');announce(e.value===3?L('Gate open  →','ประตูเปิดแล้ว  →'):L('Beacon lit','จุดไฟแล้ว')+'  '+e.value+' / 3')}
 if(e.type==='block')announce(L('Guarded  ·  Roll behind or plunge','ติดโล่  ·  กลิ้งไปด้านหลังหรือกระโดดทุบ'),1.25);
 if(e.type==='ambush')announce(L('Ambush!','ระวังศัตรูซุ่มโจมตี!'),.75);
 if(e.type==='chest')announce(L('Chest opened  ·  ◆ +8','เปิดหีบแล้ว  ·  ◆ +8'));
 if(e.type==='rest'){sound('heal');announce(L('Health and flasks restored','ฟื้นพลังชีวิตและเติมยาแล้ว'))}
 if(e.type==='practice')announce(e.value?L('Parry the blue flash, then strike','ปัดเมื่อโล่ฟ้าวาบ แล้วสวนกลับ'):L('Training ended','สิ้นสุดการฝึก'));

 if(e.type==='parry'){stall=Math.max(stall,Balance.stop.parry);announce('',0)}
 if(e.type==='critical'){stall=Math.max(stall,Balance.stop.critical);announce(L('Critical counter','สวนกลับคริติคอล')+'  ·  '+e.value,.88)}
 if(e.type==='hit'){
  const p=state.player,key=p.action==='heavy'?(p.combo===3?'finisher':'heavy'):p.weapon;
  stall=Math.max(stall,Balance.stop[key])
 }
 if(e.type==='hurt'||e.type==='impact')stall=Math.max(stall,e.type==='impact'?.068:.045);
 if(e.type==='weapon')announce(weaponLabel(state.player.weapon)+' · '+weaponTrait(state.player.weapon),1.1);
 if(e.type==='empty'&&e.value!=='heal'&&!prefs.reduceFlash)$('stam').parentNode.animate?.([{outline:'2px solid #ffb070'},{outline:'2px solid transparent'}],320);
 if(e.type==='empty')announce(e.value==='heal'?(state.player.flasks?L('Health is full','พลังชีวิตเต็มแล้ว'):L('No flasks left','ยาหมดแล้ว')):L('Out of stamina','สตามินาไม่พอ'),.8);
 if(e.type==='phase2')announce((state.events.some(x=>x.type==='critical')?L('Critical!  ·  ','คริติคอล!  ·  '):'')+(state.node.boss==='keeper'?L('The bell cracks','ระฆังปริร้าว'):L('The crown ignites','มงกุฎลุกเป็นไฟ')));
 }
 Race.tick();
 if(state.phase==='dialog')Story.dialog();
 if(state.phase==='fork')Story.map(null,true);
 if(state.phase==='choice')choice();
 if(state.phase==='won'||state.phase==='dead'){endDelay=.65;change('ending')}
}
const keyMap={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'jump',Space:'jump',ArrowUp:'jump',KeyF:'parry',KeyJ:'attack',KeyK:'heavy',ShiftLeft:'roll',ShiftRight:'roll',KeyL:'roll',KeyQ:'heal',KeyR:'switchWeapon',KeyE:'interact'};
window.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.code==='Tab')return;
 const k=e.code;
 if(!keyMap[k]&&!['Escape','Enter','ArrowDown','Digit1','Digit2','Digit3','KeyP','KeyM'].includes(k))return;
 if((k==='Enter'||k==='Space')&&document.activeElement?.closest('#utils')&&scene==='home')return;
 e.preventDefault();if(e.repeat)return;unlock();
 if(scene==='play'){
 if((k==='Enter'||k==='Space')&&document.activeElement===$('pause')){pause();return}
 if((k==='Space'||k==='Enter')&&document.activeElement===$('swap')){$('swap').click();return}
 if(k==='KeyM'&&state.mode==='story'){Story.map();return}
 if(k==='Escape'||k==='KeyP'){pause();return}
 if(keyMap[k])held[keyMap[k]]=press[keyMap[k]]=true;return
 }
 if(k==='Escape'){
 if(Race.active()&&['choice','count'].includes(scene)){pause();return}
 if(['trial','records'].includes(scene)){options.at(-1)?.click();return}
 if(['armory','intro','dialog','shrine','journal','reading','map'].includes(scene))options.at(-1)?.click();else if(scene==='pause')Race.unpause();else if(scene==='help'||scene==='settings')options.at(-1).click();else if(scene==='confirm')pause();
 return
 }
 if(scene==='choice'&&k.startsWith('Digit')){options[Number(k.at(-1))-1]?.click();return}
 if(['ArrowDown','ArrowRight','KeyD'].includes(k))select(selection+1);
 if(['ArrowUp','ArrowLeft','KeyA','KeyW'].includes(k))select(selection-1);
 if(k==='Enter'||k==='Space')options[selection]?.click()
});
window.addEventListener('keyup',e=>{if(keyMap[e.code])held[keyMap[e.code]]=false});
window.addEventListener('blur',()=>{if(scene==='play'||Race.active()&&['choice','count'].includes(scene))pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(scene==='play'||Race.active()&&['choice','count'].includes(scene)))pause();music()});
document.addEventListener('contextmenu',e=>e.preventDefault());
const ash=$('ash'),ink=ash.getContext('2d');
let prev=performance.now(),acc=0,embers=Array.from({length:110},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
function drift(ms){
 const w=innerWidth,h=innerHeight;
 if(ash.width!==w||ash.height!==h){ash.width=w;ash.height=h}ink.clearRect(0,0,w,h);
 for(const [x,y,s,v] of embers){
 const t=reduced?0:ms/1000,px=((x*w+t*(v*11+4)+Math.sin(t+v*13)*7)%w)|0,py=((y*h+h-t*(s*23+7)%h)%h)|0;
 ink.globalAlpha=(.6+.35*Math.sin(t*3+v*28))*(.4+s*.6);ink.fillStyle=v>.8?'#ffc878':'#ff5329';
 ink.fillRect(px,py,1+Math.floor(s*3),1+Math.floor(s*2));if(s>.66){ink.globalAlpha*=.18;ink.fillRect(px-2,py-2,6,6)}
 }
}
function loop(ms){
 let dt=Math.min(.06,(ms-prev)/1000);prev=ms;
 if(feedback>0&&(feedback-=dt)<=0)$('toast').textContent='';
 const counting=scene==='count';Race.frame();if(counting)dt=0;music();if(!state)drift(ms);if(scene==='intro')Story.drawIntro(ms);
 if(scene==='play'){
 if(noticeTime>0&&(noticeTime-=dt)<=0)$('notice').textContent='';
 if(stall>0)stall-=dt;else acc+=dt;
 while(acc>=1/60&&scene==='play'&&stall<=0){step();acc-=1/60}
 Art.frame(state,dt);hud()
 }else if(scene==='ending'){
 endDelay-=dt;state.time+=dt;
 const fallen=state.phase==='dead'?state.player:state.enemies[0];fallen.progress=Math.min(1,fallen.progress+dt*2);
 Art.frame(state,dt);if(endDelay<=0)finish()
 }
 requestAnimationFrame(loop)
}
Race.bindControls();home();requestAnimationFrame(loop)
