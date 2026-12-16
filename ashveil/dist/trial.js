const Trial=(()=>{
 'use strict';
 const key='ashveil.trial.4.2',rooms=['ramparts','cloister','bridge','throne'];
 const unlocked=p=>p.wins>0||p.lore.includes('core');
 const rank=t=>t<150000?'SS':t<210000?'S':t<300000?'A':t<420000?'B':'C';
 const fmt=t=>t==null?'—':String(Math.floor(t/60000)).padStart(2,'0')+':'+String(Math.floor(t/1000)%60).padStart(2,'0')+'.'+String(Math.floor(t%1000)).padStart(3,'0');
 function load(store){
  const empty={seen:false,attempts:0,wins:0,deaths:0,bests:[],history:[],awards:[]};
  try{
   const d=JSON.parse(store.getItem(key));
   if(d&&['history','awards','bests'].every(k=>Array.isArray(d[k])))return {...empty,...d};
  }catch{}
  return empty;
 }
 function create(){
  return {elapsed:0,start:null,splits:[],practice:false,done:false};
 }
 function time(r,now){return Math.floor(r.elapsed+(r.start==null?0:Math.max(0,now-r.start)))}
 function stop(r,now,practice=false){
  if(r.done)return;
  if(r.start!=null)r.elapsed+=Math.max(0,now-r.start);
  r.start=null;r.practice||=practice;
 }
 function resume(r,now){if(!r.done&&r.start==null)r.start=now}
 const segment=(a,i)=>a[i]==null?null:a[i]-(a[i-1]||0);
 function record(d,r,s,status,now){
  if(r.done)return;
  stop(r,now);r.done=true;
  const total=time(r,now),won=status==='won';
  if(won)r.splits.push(total);
  const entry={total,status,practice:r.practice,splits:r.splits.slice(),damage:s.damageTaken,used:s.used};
  r.old=d.pb;r.bests=d.bests.slice();r.newAwards=[];
  d.history=[entry,...d.history].slice(0,10);
  if(r.practice)return;
  d.attempts++;d.previous=entry;
  if(status==='dead')d.deaths++;
  r.splits.forEach((_,i)=>d.bests[i]=Math.min(d.bests[i]??Infinity,segment(r.splits,i)));
  if(!won)return;
  d.wins++;
  if(!d.pb||total<d.pb.total)d.pb=entry;
  if(!s.damageTaken)d.clean=Math.min(total,d.clean??Infinity);
  if(!s.used)d.dry=Math.min(total,d.dry??Infinity);
  [true,total<300000,total<210000,!s.damageTaken,!s.used,total<150000].forEach((yes,i)=>{
   if(yes&&!d.awards.includes(i)){r.newAwards.push(i);d.awards.push(i)}
  });
 }
 return {key,rooms,unlocked,rank,fmt,load,create,time,stop,resume,record,segment};
})();
if(typeof module!=='undefined')module.exports=Trial;
