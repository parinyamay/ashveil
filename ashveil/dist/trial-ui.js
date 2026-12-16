'use strict';
const Race=(()=>{
 const {fmt,rank,segment}=Trial;
 let r=null,book,until,hold=null,collapsed=false;
 const awards=()=>[
  ['✦','First Trial',L('Finish','จบรอบ')],
  ['➤','Swift Ash',L('Under 5 minutes','ต่ำกว่า 5 นาที')],
  ['⌛','Against Time',L('S or higher','S ขึ้นไป')],
  ['◇','Untouchable',L('No damage','ไม่เสีย HP')],
  ['♜','Iron Will',L('No flask','ไม่ใช้ยา')],
  ['♛','Master of Ash',L('Earn SS','ได้ SS')]
 ];
 const practice=()=>L('Practice Run','รอบฝึก');
 const now=()=>performance.now();
 const active=()=>r!==null&&!r.done;
 const delta=x=>x==null?'—':(x<0?'−':'+')+fmt(Math.abs(x));
 function persist(){
  try{storage.setItem(Trial.key,JSON.stringify(book))}
  catch{toast(L('Records kept for this session only','บันทึกเฉพาะครั้งนี้'))}
 }
 const open=()=>Trial.unlocked(prefs.story);
 function label(){
  book??=Trial.load(storage);
  return '<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" fill="none" stroke-width="2">'+
   (open()?'<path d="M5 3h14M5 21h14M7 3v4l10 10v4M17 3v4L7 17v4"/>':'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/>')+
   '</svg> TRIAL OF ASH'+(open()&&!book.seen?' <b>NEW</b>':'')+'<small>'+L('Speedrun Mode','บททดสอบแห่งเถ้าธุลี')+(book.pb?' · PB '+fmt(book.pb.total):'')+'</small>';
 }
 function screen(id,title,html,items){
  change(id);heading(title,true);
  $('panel').innerHTML+=html+'<nav id="sub"></nav>';menu($('sub'),items)
 }
 const back=()=>[L('Main menu','เมนูหลัก'),()=>home(1),'home'];
 function lobby(){
  state=null;
  if(!open())return screen('trial','TRIAL OF ASH','<p>'+L('Defeat The Bell Keeper in Story Chapter I and claim the Memory Core.','ชนะผู้เฝ้าระฆังในเนื้อเรื่องบทที่ 1 และรับแก่นความทรงจำเพื่อปลดล็อก')+'</p>',[back()]);
  book.seen=true;persist();
  screen('trial','TRIAL OF ASH','<p class="stat">'+Trial.rooms.map(Story.label).join(' → ')+'</p><p>'+
   L('One life · Fixed course · No Story upgrades','ชีวิตเดียว · เส้นทางคงที่ · ไม่มีอัปเกรดจากเนื้อเรื่อง')+'<br>'+
   L('Blessing choices count. Pausing or leaving the tab makes this a practice run.','นับเวลาเลือกพรด้วย หยุดเกมหรือออกจากหน้าต่างจะกลายเป็นรอบฝึก')+'</p><p>'+
   L('Tap time / Tab · splits　 Hold ↻ / T 1s · restart','แตะเวลา / Tab ดูเวลาแยกห้อง　กด ↻ / T ค้าง 1 วินาทีเพื่อเริ่มใหม่')+'</p><p class="stat">PB　'+fmt(book.pb?.total)+'</p>',
   [[L('Start','เริ่ม')+' · '+weaponLabel(prefs.weapon),start,'start_trial'],[L('Records','สถิติ'),records,'records'],back()]);
 }
 function start(){
  if(!open())return;
  if(active()&&r.started)end('reset');
  $('race').hidden=true;
  r=Trial.create();hold=null;
  state=Combat.newRun(17,prefs.weapon,{mode:'trial'});
  stall=endDelay=acc=0;feedback=0;$('toast').textContent='';resume();
  change('count');
  until=now()+3000;heading('3');
 }
 function go(){
  resume();prev=now();acc=0;r.started=true;Trial.resume(r,prev);draw();
 }
 function pauseRun(){
  if(!active())return;
  if(scene!=='pause'&&!r.paused)r.from=scene;
  if(scene==='count')r.remaining=Math.max(0,until-now());
  hold=null;r.paused=true;Trial.stop(r,now(),true);
 }
 function unpause(){
  if(!active())return resume();
  r.paused=false;prev=now();acc=0;
  if(r.from==='count'){change('count');until=now()+r.remaining;r.n=null;heading('');return}
  if(r.from==='choice')choice();else resume();
  Trial.resume(r,now());
  draw()
 }
 function end(status){
  Trial.record(book,r,state,status,now());persist();hold=null;$('race').hidden=true;
 }
 function tick(){
  if(!active())return;
  // Combat freezes count under the 4.3 rules.
  if(state.phase==='choice')r.splits.push(Trial.time(r,now()));
  if(['won','dead'].includes(state.phase))end(state.phase);
 }
 function table(final=false){
  const ref=final?r.old:book.pb,bests=final?r.bests:book.bests;
  return '<table class="spl"><tr><th>'+L('Room','ห้อง')+'</th><th>'+L('Time','เวลา')+'</th><th>'+L('Total','สะสม')+'</th><th>Δ PB</th></tr>'+
   Trial.rooms.map((id,i)=>{
    const t=r.splits[i],part=segment(r.splits,i),diff=t!=null&&ref?t-ref.splits[i]:null;
    return '<tr><td>'+(final?Story.label(id):i+1)+'</td><td class="'+(!r.practice&&part!=null&&part<(bests[i]??Infinity)?'gold':'')+'">'+fmt(part)+'</td><td>'+fmt(t)+'</td><td class="'+(diff<0?'fast':diff>0?'slow':'')+'">'+delta(diff)+'</td></tr>'
   }).join('')+'</table>'
 }
 function draw(){
  $('race').hidden=false;
  $('clock').textContent=(r.practice?practice()+' · ':'')+fmt(Trial.time(r,now()))+(collapsed?' ▾':' ▴');
  $('times').hidden=collapsed||scene==='choice';
  if(r.rows!==r.splits.length||r.was!==r.practice){
   $('times').innerHTML=table();r.rows=r.splits.length;r.was=r.practice
  }
 }
 function frame(){
  if(!active()||r.paused)return;
  if(scene==='count'){
   if(document.hidden)return;
   const n=Math.ceil((until-now())/1000);
   if(n<=0)go();
   else if(r.n!==n){r.n=n;heading(String(n));tone(220+n*55,.12)}
   return
  }
  if(hold!=null&&now()-hold>=1000)return start();
  Trial.resume(r,now());
  draw()
 }
 function emblem(i){
  const [symbol,name,desc]=awards()[i];
  return '<div class="'+(book.awards.includes(i)?'gold':'dim')+'">'+symbol+' '+name+'<small>'+desc+'</small></div>'
 }
 function result(){
  const won=state.phase==='won',t=Trial.time(r,now()),pb=won&&!r.practice&&(!r.old||t<r.old.total);
  screen(state.phase,r.practice?practice()+(won?'':' · '+L('Fallen','ตาย')):won?'TRIAL OF ASH':L('Fallen to Ash','กลับคืนสู่เถ้าธุลี'),
   '<p class="score">'+(won?rank(t)+'　':'')+fmt(t)+(pb?' · NEW PB':'')+(won&&r.old?'　'+delta(t-r.old.total):'')+'</p>'+table(true)+
   '<p>'+L('Kills ','สังหาร ')+state.kills+' · '+L('Damage taken ','เสีย HP ')+state.damageTaken+' · '+L('Flasks ','ใช้ยา ')+state.used+'</p>'+counters()+
   '<div class="medals">'+r.newAwards.map(emblem).join('')+'</div>',[[L('Retry','ลองใหม่'),start,'retry'],back()])
 }
 function records(){
  const b=book;
  const row=e=>(e.practice?practice():L('Ranked','แข่งขัน'))+' · '+fmt(e.total)+' · '+(e.status==='won'?rank(e.total):e.status==='dead'?L('Fallen','ตาย'):L('Restart','เริ่มใหม่'));
  let previous;
  try{previous=JSON.parse(storage.getItem('ashveil.trial.4.2'))?.pb?.total}catch{}
  screen('records',L('Records','สถิติ')+' · 4.3',
   '<p class="score">PB　'+fmt(b.pb?.total)+'　'+(b.pb?rank(b.pb.total):'')+'</p><p>'+
   L('Attempts / Clears / Deaths','ลอง / จบ / ตาย')+'　'+[b.attempts,b.wins,b.deaths].join(' / ')+'<br>'+
   L('Previous ranked','รอบแข่งขันก่อนหน้า')+'　'+(b.previous?row(b.previous):'—')+'<br>'+
   L('No damage','ไม่เสีย HP')+'　'+fmt(b.clean)+'　'+L('No flasks','ไม่ใช้ยา')+'　'+fmt(b.dry)+'</p><p class="stat">'+
   L('Best rooms','ดีที่สุดรายห้อง')+'　'+Trial.rooms.map((id,i)=>(i+1)+' · '+fmt(b.bests[i])).join('　')+'</p><div class="medals">'+awards().map((_,i)=>emblem(i)).join('')+'</div>'+
   '<details><summary>'+L('Last 10 attempts','10 รอบล่าสุด')+'</summary>'+b.history.map(row).join('<br>')+'</details><p class="stat">'+'v4.2 PB　'+fmt(previous)+'<br>'+L('Legacy Classic wins / best kills','Classic เดิม ชนะ / สังหารสูงสุด')+'　'+prefs.wins+' / '+prefs.best+'</p>',[[L('Return','กลับ'),lobby,'return']])
 }
 function toggle(){collapsed=!collapsed;draw()}
 function bindControls(){
  $('again').title='Hold 1s · T';
  $('clock').title='Splits · Tab';
  $('clock').onclick=toggle;
  $('again').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);hold=now()};
  $('again').onlostpointercapture=()=>hold=null;
  window.addEventListener('keyup',e=>{if(e.code==='KeyT')hold=null});
  window.addEventListener('keydown',e=>{
   if(!active()||!['play','choice'].includes(scene)||e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.code==='KeyT'||e.code==='Tab'){
    e.preventDefault();if(!e.repeat){if(e.code==='Tab')toggle();else hold=now()}
   }
  })
 }
 function reset(){
  if(active()&&r.started)end('reset');
  r=null;$('race').hidden=true;
 }
 return {label,lobby,frame,pauseRun,unpause,reset,active,result,tick,bindControls,practice};
})();
