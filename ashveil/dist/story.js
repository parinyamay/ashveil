// Localized story panels use the same keyboard and pointer focus system as Classic.
const Story=(()=>{
 const names={
 hub:['The Last Ember','ถ่านไฟสุดท้าย'],ramparts:['Ashen Ramparts','กำแพงเถ้าถ่าน'],woods:['Weeping Woods','ป่าร่ำไห้'],
 gaol:['Sunken Gaol','คุกจมน้ำ'],cloister:['Vesper Cloister','วิหารสนธยา'],bridge:['Cinder Bridge','สะพานเพลิง'],throne:['The Hollow Throne','บัลลังก์ว่างเปล่า'],
 beacon:['Light beacon','จุดไฟสัญญาณ'],beacons:['Beacons','หอไฟ'],combat:['Battle','ต่อสู้'],elite:['Elite','ศัตรูชั้นสูง'],traversal:['Crossing','ทางผ่าน'],treasure:['Treasury','ห้องสมบัติ'],boss:['Sanctum','เขตบอส'],
 elara:['Elara','เอลารา'],nyra:['Sister Nyra','ซิสเตอร์ไนรา'],mordren:['Mordren','มอร์เดรน'],fire:['Rest by the fire','พักข้างกองไฟ'],
 shrine:['Memory Shrine','ศาลความทรงจำ'],training:['Sparring ground','ลานฝึก'],gate:['Begin journey','ออกเดินทาง'],secret:['Hidden passage','ทางลับ'],
 chest:['Open chest','เปิดหีบ'],fragment:['Memory fragment','เศษความทรงจำ'],rest:['Sanctuary','จุดพัก'],water:['Flooded · Slower stamina recovery','น้ำขัง · ฟื้นแรงช้าลง'],
 poison:['Poison · Jump clear','พิษ · กระโดดข้าม'],curse:['Bell curse · Slower recovery','คำสาประฆัง · ฟื้นแรงช้าลง'],
 swing:['Bell swing','เหวี่ยงระฆัง'],delayed:['Delayed strike','ฟันหน่วงจังหวะ'],charge:['Charging attack','พุ่งกระแทก'],wave:['Sound wave','คลื่นเสียง'],
 double:['Double slam','ทุบสองครั้ง'],repeat:['Second slam','ทุบซ้ำ'],debris:['Falling debris','หินถล่ม'],resonance:['Resonance','เสียงสะท้อนระเบิด'],
 arrow:['Hollow arrow','ศรกลวง'],mend:['Mending chime','ระฆังรักษา'],spore:['Blight','พิษเน่า'],drain:['Soul drain','สูบวิญญาณ'],
 };
 const label=id=>names[id]?L(...names[id]):L('Strike','โจมตี');
 const lore={
  veil:[['The missing year','ปีที่หายไป'],['The wall keeps count of seven hundred winters. The final tally is in my handwriting.','รอยขีดบนกำแพงนับได้เจ็ดร้อยฤดูหนาว ขีดสุดท้ายเป็นลายมือของข้าเอง']],
  wood:[['Roots of grief','รากแห่งความโศก'],['I buried my mother beneath this ash. Each dawn she returns and asks me who lies here.','ข้าฝังแม่ไว้ใต้ต้นแอชนี้ ทุกเช้านางกลับมาถามข้าว่าใครหลับอยู่ที่นี่']],
  iron:[['Prison roll','บัญชีนักโทษ'],['Cell nine. A knight without a name, arrested for begging the king to let the dead sleep.','ห้องขังที่เก้า อัศวินนิรนาม ถูกจับเพราะวอนให้กษัตริย์ยอมให้คนตายได้หลับใหล']],
  vow:[['A second seal','ตราดวงที่สอง'],['The covenant bears two seals. One is Veyr’s crown. The other fits the ring on my finger.','พันธสัญญามีตราสองดวง ดวงแรกคือมงกุฎของเวียร์ อีกดวงพอดีกับแหวนที่นิ้วข้า']],
  thread:[['Scarlet thread','ด้ายแดง'],['Someone stitched a tiny sun into the lining of this cloak. Beneath it, a single letter. E.','ใครคนหนึ่งปักรูปดวงอาทิตย์เล็ก ๆ ไว้ในซับผ้าคลุม ใต้รูปนั้นมีอักษรตัวเดียว เอลาราเคยเขียนแบบนี้']],
  last:[['Unfinished prayer','คำภาวนาที่ค้างคา'],['A voice behind the altar. “Kael, when I ask you, promise your hand will not tremble.”','เสียงจากหลังแท่นบูชา “เคล เมื่อถึงเวลาที่ข้าร้องขอ สัญญานะว่ามือเจ้าจะไม่สั่น”']],
  letter:[['A torn letter','จดหมายขาดวิ่น'],['Father thinks the Hollow Sun can return what he lost. If he lights the altar, take my cloak and find the bell. — Elara','เสด็จพ่อคิดว่าตะวันกลวงจะคืนสิ่งที่เสียไปให้ได้ หากพระองค์จุดไฟที่แท่น จงนำผ้าคลุมของข้าไปตามหาระฆัง — เอลารา']],
  core:[['The silent bell','ระฆังไร้เสียง'],['Inside the bell, a memory beats like a heart. I see my gauntlets, wet with ash, lifting the ritual flame to the king.','ในระฆังมีความทรงจำเต้นดั่งหัวใจ ข้าเห็นถุงมือเกราะเปื้อนเถ้าถ่านของตัวเองกำลังชูไฟพิธีถวายกษัตริย์']]
 };
 const voices={
  elara:[
   ['Kael. You still wear the red cloak. Follow the embers east, past the forge. Silence the bell before it takes your name.','เคล เจ้ายังสวมผ้าคลุมแดงอยู่ ตามสะเก็ดไฟไปทางขวา ผ่านโรงตีเหล็กไป จงหยุดระฆังก่อนมันพรากชื่อเจ้าไป'],
   ['You came back. Did the walls move again? Each time you forget, Aethermoor forgets with you.','เจ้ากลับมาแล้ว กำแพงย้ายที่อีกหรือ ทุกครั้งที่เจ้าลืม เอเธอร์มัวร์ก็ลืมไปพร้อมเจ้า'],
   ['You ask me my name each time. Today I shall ask yours. Hold on to it, Kael.','เจ้าถามชื่อข้าทุกครั้ง วันนี้ข้าจะถามชื่อเจ้าบ้าง รักษามันไว้ให้ดีนะ เคล']],
  mordren:[
   ['Four weapons survived the ash. Try them in the yard to my right. Watch for the flash of blue, then parry and strike.','อาวุธสี่ชิ้นรอดจากเถ้าธุลี ลองได้ที่ลานด้านขวา รอโล่สีฟ้าวาบแล้วปัดก่อนสวนกลับ'],
   ['A shield stops a blade from the front. Roll past it, or strike from above.','โล่กันคมดาบที่มาจากด้านหน้าได้ กลิ้งไปข้างหลังหรือกระโดดทุบจากด้านบนสิ'],
   ['I have reforged this steel more times than I remember. Try the spear if you need a little distance.','ข้าตีเหล็กชิ้นนี้ซ้ำจนจำจำนวนครั้งไม่ได้แล้ว หากอยากเว้นระยะ ลองหอกดูสิ']],
  nyra:[
   ['Save the shards you find. At the shrine beside me they can strengthen what death leaves behind.','เก็บเศษผลึกที่พบไว้สิ ศาลข้างข้าจะใช้มันเสริมสิ่งที่ความตายพรากไปไม่ได้'],
   ['Death took your blessings, but your fragments are safe. I kept them in this book.','ความตายพรากพรของเจ้าไป แต่ความทรงจำยังปลอดภัย ข้าจดลงสมุดเล่มนี้แล้ว'],
   ['The princess wrote to you once. I found part of her letter. The shrine can restore the ink.','เจ้าหญิงเคยเขียนถึงเจ้า ข้าพบจดหมายส่วนหนึ่ง ศาลจะช่วยคืนรอยหมึกได้']]
 };
 const pages=[
  [['Aethermoor','เอเธอร์มัวร์'],['Seven hundred years ago, King Veyr lost his daughter Elara. To conquer death he swore a pact with the Hollow Sun.','เจ็ดร้อยปีก่อน กษัตริย์เวียร์สูญเสียเจ้าหญิงเอลารา เพื่อเอาชนะความตาย พระองค์จึงทำพันธสัญญากับตะวันกลวง']],
  [['The Last Eclipse','สุริยคราสสุดท้าย'],['The sun went dark. Ash fell instead of rain. The dead rose again, leaving a memory behind with every return.','ดวงอาทิตย์ดับลง เถ้าธุลีโปรยแทนสายฝน ผู้ตายฟื้นคืน และทุกครั้งที่กลับมา ความทรงจำส่วนหนึ่งก็หายไป']],
  [['A name in the ash','ชื่อในเถ้าธุลี'],['A knight wakes beside a dying fire. He remembers neither the kingdom nor the crimson cloak. A voice whispers, “Kael.”','อัศวินลืมตาข้างกองไฟที่ใกล้มอด เขาจำอาณาจักรนี้ไม่ได้ แม้แต่ผ้าคลุมสีแดงก็ไม่คุ้นตา เสียงหนึ่งกระซิบว่า “เคล”']]
 ];
 let shot=0;
 function opening(i=0){
  change('intro');shot=i;heading(L(...pages[i][0]),true);
  $('panel').insertAdjacentHTML('afterbegin','<canvas id="vision" width="420" height="126"></canvas>');
  $('panel').innerHTML+='<p>'+L(...pages[i][1])+'</p><nav id="sub"></nav>';
  menu($('sub'),[[i===2?L('Awaken','ตื่นขึ้น'):L('Continue','ถัดไป'),()=>i===2?startStory():opening(i+1),'continue'],[L('Skip prologue','ข้ามบทนำ'),startStory,'skip']]);
  drawIntro(0)
 }
 function drawIntro(ms){
  const c=$('vision').getContext('2d'),t=reduced?0:ms*.001;
  const box=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.floor(x),Math.floor(y),w,h)};
  const sky=c.createLinearGradient(0,0,0,126);
  sky.addColorStop(0,'#100e1d');sky.addColorStop(1,['#c25d3f','#792d2b','#573449'][shot]);box(0,0,420,126,sky);
  const sunX=[286,210,105][shot];
  const aura=c.createRadialGradient(sunX,48,12,sunX,48,92);
  aura.addColorStop(0,'#ff9e52');aura.addColorStop(1,'#df324300');box(sunX-92,-44,184,184,aura);
  for(let j=-30;j<=30;j++){
   const r=Math.floor(Math.sqrt(900-j*j));box(sunX-r,48+j,2*r+1,1,'#ffca7b');
   if(Math.abs(j)<29){const u=Math.floor(Math.sqrt(841-j*j));box(sunX-u+(shot?0:-5),47+j,2*u+1,1,'#1e1120')}
  }
  for(let layer=0;layer<3;layer++)for(let x=0;x<420;x+=3){
   const y=78+layer*13+Math.sin(x*.034+layer)*9+Math.cos(x*.055)*5+Math.sin(x*5)*2;
   box(x,y,3,126-y,['#452338','#31182b','#1a101f'][layer]);
  }
  const tower=(x,h,w)=>{
   box(x,115-h,w,h,'#160e1c');
   for(let j=0;j<w;j++)box(x+j,115-h-Math.min(j,w-j)*3,1,Math.min(j,w-j)*3,'#160e1c');
   box(x+w/2,105-h-w*1.5,1,15,'#160e1c');
   for(let y=122-h;y<105;y+=10)for(let j=3;j<w-1;j+=5)if((j+y)%3)box(x+j,y,1,4,'#dc7f44');
  };
  for(let i=0;i<12;i++)tower((shot===2?260:32)+i*12,20+Math.floor(22*(1+Math.sin(i*.61))),10+i%4);
  box(0,106,420,20,'#0d0b14');
  if(shot===2){
   for(let i=0;i<21;i++){const h=Math.floor(9+6*Math.sin(i*5+t*7));box(227+i,107-h,1,h,'#fa6426');box(227+i,109-h*.56,1,h*.5,'#ffd27a')}
   box(181,82,13,25,'#090911');box(184,75,10,9,'#9494a5');box(188,79,7,2,'#150f20');
   for(let j=0;j<32;j++)box(154+j,99-j*.55+Math.sin(j*.4+t*3)*2,1,7,'#b22432');
   box(198,83,2,25,'#e8bf92');box(194,88,10,2,'#c99662');
  }
  for(let i=0;i<100;i++)box((i*77+t*(i%5+1))%420,(i*31+Math.sin(i)*12+t*(5+i%8))%126,1,1,i%3?'#fff2d282':'#ff944d');
 }
 function startStory(){
  prefs.story.seen=true;save();state=Combat.newRun(Math.floor(Math.random()*4294967296),prefs.weapon,{mode:'story',profile:prefs.story});
  stall=0;endDelay=0;resume();announce(L('Follow the embers east  →','ตามสะเก็ดไฟไปทางขวา  →'),2.6);
 }
 const back=()=>[L('Back','กลับ'),resumeStory,'back'];
 function resumeStory(){state.phase='play';resume()}
 function read(id,close=resumeStory){
  change('reading');heading(L(...lore[id][0]));
  $('panel').innerHTML+='<p class="quote">'+L(...lore[id][1])+'</p><nav id="sub"></nav>';
  menu($('sub'),[[L('Return','กลับ'),close,'back']]);
 }
 function journal(close=resumeStory){
  change('journal');heading(L('Book of Memories','สมุดความทรงจำ'));
  const ids=prefs.story.lore;
  $('panel').innerHTML+='<p>'+ids.length+' / '+World.memories.length+'　·　'+L('Memory fragments','เศษความทรงจำ')+'</p><nav id="sub"></nav>';
  if(!ids.length)$('sub').insertAdjacentHTML('beforebegin','<p>'+L('Look above the resting places for a glimmer of blue.','มองหาแสงสีฟ้าบนทางยกระดับเหนือจุดพัก')+'</p>');
  menu($('sub'),[...ids.map(id=>[L(...lore[id][0]),()=>read(id,()=>journal(close)),'lore_'+id]),[L('Back','กลับ'),close,'back']]);
 }
 function shrine(idx=0){
  change('shrine');heading(label('shrine'));
  const p=prefs.story,entries=Object.keys(World.upgrades);
  const titles=[L('Vitality  +8 HP','พลังชีวิต +8'),L('Endurance  +7 stamina','สตามินา +7'),L('Recovery  +8%','ฟื้นแรง +8%'),L('Flasks  +5 HP','ยาฟื้นชีวิตเพิ่ม 5'),L('Unlock · Grace','ปลดล็อกพรเมตตา'),L('Restore letter','ฟื้นจดหมาย')];
  $('panel').innerHTML+='<p class="stat">◆ '+p.shards+'　'+L('Memory Shards','เศษผลึกความทรงจำ')+'</p>'+entries.map((key,i)=>{
   const level=p.levels[key],max=World.upgrades[key][1];
   return '<button class="row" data-cy="btn_upgrade_'+key+'"><span>'+titles[i]+'　'+level+'/'+max+'</span><b>'+(level===max?'✓':'◆ '+World.price(p,key))+'</b></button>'
  }).join('')+'<button class="back" data-cy="btn_back">'+L('Back','กลับ')+'</button>';
  bind($('panel'),[...entries.map((key,i)=>[key,()=>{
   if(World.buy(p,key)){
    World.applyStats(state);save();scoreCue('fragment');
    if(key==='letter')read(key,()=>shrine(i));else shrine(i);
   }else toast(p.levels[key]===World.upgrades[key][1]?L('Already restored','ฟื้นคืนครบแล้ว'):L('More shards needed','เศษผลึกไม่พอ'));
  }]),back()],idx);
 }
 function dialog(){
  const o=state.dialog;
  if(o.kind==='shrine')return shrine();
  if(o.kind==='fragment')return read(o.id);
  change('dialog');heading(label(o.kind));
  $('panel').innerHTML+='<p class="quote">'+L(...voices[o.kind][Math.min(2,prefs.story.deaths)])+'</p><nav id="sub"></nav>';
  const action={elara:[L('View route','ดูเส้นทาง'),()=>map(resumeStory),'route'],mordren:[L('Armory','คลังอาวุธ'),armory,'forge'],nyra:[L('Open journal','เปิดสมุดบันทึก'),()=>journal(),'journal']}[o.kind];
  menu($('sub'),[action,back()]);
 }
 function map(close=resumeStory,fork=false){
  change(fork?'fork':'map');heading(fork?L('A divided road','สองเส้นทาง'):L('The Shattered Kingdom','อาณาจักรที่แตกสลาย'),true);
  const s=state,biome=s.node.biome;
  const node=id=>'<span class="way '+(biome===id&&!s.node.boss?'current':s.path&&['gaol','woods'].includes(id)&&s.path!==id?'dim':'')+'"><i></i>'+label(id)+'</span>';
  const keeper=L('The Bell Keeper','ผู้เฝ้าระฆัง');
  $('panel').innerHTML+='<div class="atlas">'+node('hub')+node('ramparts')+'<div class="forkways">'+node('woods')+node('gaol')+'</div>'+node('cloister')+'<span class="way '+(s.node.boss?'current':'')+'"><i></i>'+keeper+'</span></div>';
  if(fork){
   const items=[[label('woods'),()=>pick('woods'),'woods',L('Poison pools and ambushes. Take the high path.','แอ่งพิษและการซุ่มโจมตี ใช้เส้นทางบนที่สูง')],[label('gaol'),()=>pick('gaol'),'gaol',L('Floodwater slows recovery. Watch the wardens.','น้ำขังทำให้ฟื้นแรงช้า ระวังผู้คุมสุสาน')]];
   $('panel').innerHTML+='<div id="cards">'+items.map(([name,,id,desc])=>'<button class="card '+id+'" data-cy="btn_'+id+'"><strong>'+name+'</strong><span>'+desc+'</span></button>').join('')+'</div>';
   bind($('cards'),items);return;
  }
  const rooms=s.route.filter(n=>n.biome===(s.room?biome:'ramparts'));
  $('panel').innerHTML+='<div class="itinerary">'+rooms.map(n=>'<span class="'+(s.room&&n.ordinal===s.node.ordinal?'current':'')+'">'+label(n.type)+'</span>').join('')+'</div><p class="stat">'+L('Seed','รหัสแผนที่')+' '+s.seed+'　·　◆ '+s.profile.shards+'</p><nav id="sub"></nav>';
  menu($('sub'),[[L('Back','กลับ'),close,'back']]);
 }
 function pick(path){if(World.branch(state,path,Combat.enter)){scoreCue('travel');resume();arrival()}}
 function ending(){
  const won=state.phase==='won';World.settle(state);save();
  heading(won?L('Chapter I complete','จบบทที่ 1'):L('Fallen to Ash','กลับคืนสู่เถ้าธุลี'),true);
  $('panel').innerHTML+='<p class="quote">'+(won?L(...lore.core[1]):L('The fire remembers you. Your blessings fade, but your shards remain.','กองไฟยังจดจำเจ้า พรเลือนหายไป แต่เศษผลึกยังคงอยู่'))+'</p>'+
   (won?'<p class="stat">'+L('Memory Core received · Bell Echo blessing unlocked','ได้รับแก่นความทรงจำ · ปลดล็อกพรเสียงสะท้อนระฆัง')+'</p>':'')+
   '<p>'+stats()+'</p>'+counters()+'<p class="stat">◆ +'+state.earned+'　·　'+L('Deaths ','ตาย ')+prefs.story.deaths+'　·　'+L('Victories ','ชนะ ')+prefs.story.wins+'</p><nav id="sub"></nav>';
  if(state.newTrial)$('sub').insertAdjacentHTML('beforebegin','<p class="score">✦ '+L('Unlocked','ปลดล็อกแล้ว')+' · TRIAL OF ASH</p>');
  menu($('sub'),[[L('Return to the Last Ember','กลับสู่ถ่านไฟสุดท้าย'),startStory,'return_hub'],[L('Main Menu','เมนูหลัก'),()=>home(),'home']]);
 }
 return {label,opening,drawIntro,startStory,dialog,shrine,journal,map,ending,resumeStory};
})();
