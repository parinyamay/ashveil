// Normalized pose tracks, with impact markers tied to combat time.
// The weapon hand and off hand are measured relative to the moving torso.
const Motion = (rules=>{
 const mix=(a,b,f)=>a+(b-a)*f;
 const smooth=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)};
 const pulse=(q,p,w)=>smooth(1-Math.abs(q-p)/w);
 const rest={sword:[.4,7,-16],spear:[-.18,7,-16],hammer:[-1.94,7,-16],twins:[.52,7,-16]};
 const lengths={sword:33,spear:50,hammer:30,twins:21};
 // angle, grip x/y, lean, knee bend, secondary blade angle and grip x/y
 function key(angle,x,y,lean=0,bend=0,off=2.94,ox=-5,oy=-15){
  return [angle,x,y,lean,bend,off,ox,oy]
 }
 function interpolate(frames,q){
  for(let i=1;i<frames.length;i++){
   const [end,b]=frames[i];if(q>end)continue;
   const [start,a]=frames[i-1],u=smooth((q-start)/(end-start));
   return a.map((value,j)=>mix(value,b[j],u))
  }
  return frames.at(-1)[1]
 }
 function sample(u,time,ground){
  const {action:a,weapon:id,progress:q}=u;
  const spear=id==='spear',hammer=id==='hammer',twins=id==='twins';
  const normal=key(...rest[id]),crit=a==='riposte',heavy=a==='heavy'||crit;
  let v=normal.slice(),arc=0,offArc=0,len=lengths[id],trail='cut',reversed=false;
  if(a==='attack'||heavy){
   const stats=rules.weapons[id][heavy?'heavy':'light'],p=crit?rules.ripostePoint:stats.point;
   const big=crit?1.3:1;
   let frames=[];
   if(spear){
    // Pull the shaft back, plant the lead foot, then drive straight through.
    trail='thrust';
    frames=[[p*.54,key(-.045,-3,-19,-3,2)],[p-.125,key(.055,-8,-21,-5,5)],
     [p,key(crit?-.07:heavy?.012:-.04,heavy?17:12,heavy?-21:-18,heavy?9:5,heavy?5:2)],
     [p+.105,key(0,heavy?18:13,-19,heavy?8:4,4)],[.82,key(-.09,2,-17,-1,2)]];
   }else if(hammer){
    // Light swing from the shoulder. The heavy head hangs overhead before it drops.
    trail='crush';
    frames=heavy?[[.16,key(-2.46,1,-24,-4,4)],[p-.19,key(-2.16,0,-31,-5,0)],
     [p-.13,key(-1.96,1,-32,-4,-1)],[p-.05,key(-.65,9,-26,3,2)],
     [p,key(.15,10,-20,6,6)],[p+.13,key(.14,10,-20,6,6)],[.82,key(-.15,8,-18,3,2)]]:
     [[p-.19,key(-2.64,-1,-21,-3,3)],[p-.08,key(-1.82,5,-22,0,1)],
      [p,key(-.05,10,-17,4,2)],[p+.1,key(.14,10,-18,5,3)],[.81,key(-.36,8,-17,2,1)]];
   }else if(twins){
    // The second hand cuts up through the first trail; it has its own impact marker.
    const two=crit?p:stats.secondPoint;
    frames=[[p-.155,key(-1.93,2,-22,-3,3,1.68,-5,-17)],
     [p,key(.1,10,-19,5,3,crit?-.47:2.56,crit?12:-8,crit?-13:-22)]];
    if(two&&!crit){
     frames.push([p+.085,key(.92,7,-17,3,4,.84,3,-15)],
      [two,key(1.75,1,-20,6,2,-.3,12,-14)],
      [two+.1,key(2.34,-3,-17,2,1,-1.5,6,-20)],
      [.88,key(1.18,5,-17,1,2,.42,1,-18)]);
    }else frames.push([p+.14,key(.87,8,-17,4,4,crit?-1.5:2,crit?7:-5,-21)]);
    if(two)offArc=pulse(q,two,.15);
   }else{
    // The light cut rises from below. Heavy and riposte sweep over the shoulder.
    reversed=!heavy;
    frames=heavy?[[p*.45,key(-1.82,2,-24,-3,2)],[p-.145,key(-2.76,-3,-24,-5,4)],
     [p-.065,key(-1.45,6,-29,0,0)],[p,key(-.08,13,-20,6,4)],
     [p+.115,key(.38,12,-19,6,5)],[.86,key(.23,9,-16,3,3)]]:
     [[p-.145,key(.86,-3,-21,-3,4)],[p,key(-.035,9,-17,4,2)],
      [p+.15,key(-1.23,7,-24,3,0)],[.76,key(-.58,8,-21,1,1)]];
   }
   v=interpolate([[0,normal],...frames,[1,normal]],q);
   arc=pulse(q,p,twins?.15:.185);
   v[3]*=big;
  }else if(a==='parry'){
   const guard=key(spear?-1.3:hammer?-1.82:-1.13,12,-13,2,4,-2.06,15,-12);
   const active=rules.parryWindow/u.duration;
   v=interpolate([[0,normal],[.105,guard],[active,guard],[.65,key(-.85,7,-17,-2,2)],[1,normal]],q);
  }else if(a==='plunge'||a==='land'){
   const landing=a==='land',height=Math.max(0,u.y-ground);
   const prep=landing?1:smooth(q/.31),rise=landing?smooth((q-.16)/.84):0;
   const fall=landing?1:smooth((u.elapsed-.10)/(.09+height/402));
   const up=spear?key(1.32,12,-29,0,-1):key(-2.3,3,-26,-3,-2,2.4,-7,-26);
   const down=spear?key(1.33,9,-29,2,4):key(hammer?.13:twins?.65:.43,9,-20,5,6,2.5,-10,-20);
   const pose=up.map((x,i)=>mix(x,down[i],fall));
   v=normal.map((x,i)=>mix(x,pose[i],prep*(1-rise)));
   arc=landing?1-smooth(q*3):fall;
   if(spear){trail='thrust';len=mix(len,25,prep*(1-rise))}
   if(twins)offArc=arc;
  }else if(a==='roll'){v=key(-2.8,1,-14)}
  else if(a==='run'){v[2]+=Math.sin(time*15)*1.5;v[0]+=Math.sin(time*15)*.075-.09}
  else if(a==='heal'){v=key(0,6,-27)}
  const [angle,hx,hy,lean,crouch,off,ox,oy]=v;
  return {angle,hx,hy,lean,crouch,off,ox,oy,arc,offArc,len,trail,crit,reversed}
 }
 return {sample}
})(typeof module!=='undefined'&&module.exports?require('./core.js'):Combat);
if(typeof module!=='undefined'&&module.exports)module.exports=Motion;
