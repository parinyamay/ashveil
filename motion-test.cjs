const test=require('node:test'), assert=require('node:assert/strict');
const Combat=require('./ashveil/dist/core.js');
const sample=require('./ashveil/dist/motion.js').sample;
function pose(weapon,action,progress){
 const d=Combat.weapons[weapon][action==='heavy'?'heavy':'light'];
 return sample({weapon,action,progress,duration:action==='parry'?.52:d.duration,elapsed:progress*d.duration},0,0)
}
for(const id of Object.keys(Combat.weapons))test(id+' poses are continuous and the strike aligns with the hit',()=>{
 for(const action of ['attack','heavy','riposte','parry']){
 const rest=pose(id,'idle',0);
 let prev=pose(id,action,0);
 for(let i=1;i<=240;i++){
  const v=pose(id,action,i/240);
  for(const key of ['hx','hy','angle','lean','crouch','ox','oy','off']){
   assert.ok(Number.isFinite(v[key]),key);
   assert.ok(Math.abs(v[key]-prev[key])<3,key+' jumps in '+action+' '+id);
  }
  prev=v
 }
 for(const key of ['hx','hy','angle','lean','crouch'])assert.ok(Math.abs(prev[key]-rest[key])<.01,key+' recovery');
 if(action==='parry')continue;
 const point=action==='riposte'?Combat.ripostePoint:Combat.weapons[id][action==='attack'?'light':'heavy'].point;
 const v=pose(id,action,point);
 assert.ok(v.arc>.9);
 assert.ok(v.lean+v.hx+v.len*Math.cos(v.angle)>20)
 }
});
test('distinct class motions',()=>{
 let spear=pose('spear','heavy',Combat.weapons.spear.heavy.point);
 assert.ok(Math.abs(spear.angle)<.1);
 const first=pose('twins','heavy',Combat.weapons.twins.heavy.point),second=pose('twins','heavy',Combat.weapons.twins.heavy.secondPoint);
 assert.ok(first.arc>first.offArc && second.offArc>second.arc);
 assert.ok(pose('hammer','heavy',.29).hy<-24);
 assert.ok(pose('sword','heavy',.29).angle<-2);
});
