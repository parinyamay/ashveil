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
 // Monotone cubic tangents keep momentum through contact, with no overshoot
 // at a change of direction. Each row ends at the next wind-up's starting grip.
 function curve(frames,q){
  const i=Math.max(1,frames.findIndex(([at],i)=>i&&at>=q));
  const [start,a]=frames[i-1],[end,b]=frames[i],dt=end-start;
  const f=(q-start)/dt,w=1-f;
  return a.map((x,j)=>{
   const slope=k=>(frames[k+1][1][j]-frames[k][1][j])/(frames[k+1][0]-frames[k][0]);
   function tangent(k){
    if(!k||k===frames.length-1)return 0;
    const left=slope(k-1),right=slope(k);
    return left*right<=0?0:2*left*right/(left+right);
   }
   return mix(x,b[j],smooth(f))+dt*f*w*(w*tangent(i-1)-f*tangent(i));
  });
 }
 // Load, strike, follow-through, carry. The last carry settles to rest.
 const lights={
  sword:[
   [key(.72,-2,-22,-3,4),key(-.06,10,-16,4,2),key(-1.13,9,-22,4,0),key(-1.92,3,-25,0,-1)],
   [key(-2.42,-2,-25,-3,1),key(-.14,11,-19,5,3),key(.34,10,-19,5,4),key(.55,3,-20,-1,3)],
   [key(.68,-4,-21,-4,4),key(.04,12,-15,5,2),key(-1.32,8,-24,4,-1),key(-2.04,1,-28,-1,-1)],
   [key(-2.8,-4,-27,-5,2),key(-.1,13,-19,6,4),key(.36,10,-20,6,5)]
  ],
  spear:[
   [key(.06,-7,-21,-4,4),key(-.03,12,-17,5,2),key(-.01,13,-17,5,3),key(-.07,2,-15,0,2)],
   [key(-.1,-5,-15,-3,3),key(-.14,11,-16,6,1),key(-.12,12,-17,6,2),key(.01,0,-22,-1,0)],
   [key(.14,-6,-23,-4,2),key(.11,12,-21,4,4),key(.12,13,-21,5,5),key(.04,-2,-17,-2,4)],
   [key(-.04,-9,-16,-5,5),key(-.08,13,-16,6,2),key(-.06,14,-17,6,3)]
  ],
  hammer:[
   [key(-2.64,-2,-21,-4,3),key(-.09,10,-18,4,3),key(.17,10,-18,5,4),key(.19,6,-17,1,3)],
   [key(.25,-2,-18,-4,5),key(-.16,10,-15,5,2),key(-1.12,7,-22,3,0),key(-1.97,1,-24,-2,0)],
   [key(-2.96,-4,-21,-5,4),key(.01,10,-19,5,3),key(.13,11,-18,5,4),key(-.61,7,-19,1,2)],
   [key(-2.24,0,-29,-4,-1),key(-.12,11,-20,6,5),key(.16,9,-20,6,6)]
  ],
  twins:[
   [key(-1.34,4,-22,-2,2,2.58,-6,-15),key(.04,10,-19,4,2,1.72,-5,-16),key(.59,6,-17,4,3,1.1,-1,-16),key(.95,0,-17,0,3,.69,4,-16)],
   [key(1.61,-5,-17,-2,4,.8,1,-16),key(2.32,-7,-18,4,2,-.13,11,-14),key(2.54,-6,-21,3,0,-1.14,7,-21),key(1.38,-2,-17,0,1,-1.84,3,-23)],
   [key(.97,0,-16,-2,3,-2.1,1,-22),key(-.22,10,-14,5,2,-1.33,5,-21),key(-1.21,7,-21,3,0,-.14,6,-21),key(-1.84,2,-23,-1,0,.7,3,-16)],
   [key(-2.28,-3,-24,-3,2,1.2,0,-16),key(.19,11,-22,5,3,-.32,11,-13),key(.82,7,-17,4,4,-1.14,6,-21)]
  ]
 };
 function light(id,n,q,normal){
  const p=rules.weapons[id].light.point,seq=lights[id];
  const [load,contact,follow,carry]=seq[n-1];
  const start=n===1?normal:seq[n-2][3];
  const frames=[[0,start],[p*.44,load],[p,contact],[p+.135,follow]];
  if(carry)frames.push([.8,carry]);
  else frames.push([.76,follow.map((x,i)=>mix(x,normal[i],.26))]);
  frames.push([1,normal]);
  const v=curve(frames,q);
  // Lift the wrists to clear the floor as the tips sweep under the body.
  // The hammer needs clearance for the corners and the twins have hooked tips.
  const clearance=(a,len)=>{
   const y=Math.sin(a),x=Math.cos(a);
   if(id==='hammer')return 32*y+11*Math.abs(x);
   if(id==='twins')return Math.max((len+1)*y-7*x,(len-4)*y+2*Math.abs(x));
   return (len+1)*y;
  };
  const floor=-1-v[4];
  v[2]=Math.min(v[2],floor-clearance(v[0],lengths[id]));
  if(id==='twins')v[7]=Math.min(v[7],floor-clearance(v[5],20));
  const power=pulse(q,p,.21),swap=id==='twins'&&n===2;
  const reversed=id==='hammer'?n===2:id==='sword'?n%2===1:id==='twins'&&n===3;
  return {v,arc:swap?0:power,offArc:swap||id==='twins'&&n===4?power:0,reversed};
 }
 function sample(u,time,ground){
  const {action:a,weapon:id,progress:q}=u;
  const spear=id==='spear',hammer=id==='hammer',twins=id==='twins';
  const normal=key(...rest[id]),crit=a==='riposte',heavy=a==='heavy'||crit;
  let v=normal.slice(),arc=0,offArc=0,len=lengths[id],trail='cut',reversed=false;
  if(a==='attack'){
   ({v,arc,offArc,reversed}=light(id,u.combo||1,q,normal));
   trail=spear?'thrust':hammer?'crush':'cut';
  }else if(heavy){
   const stats=rules.weapons[id].heavy,p=crit?rules.ripostePoint:stats.point;
   const big=crit?1.3:1;
   let frames=[];
   if(spear){
    // Pull the shaft back, plant the lead foot, then drive straight through.
    trail='thrust';
    frames=[[p*.54,key(-.045,-3,-19,-3,2)],[p-.125,key(.055,-8,-21,-5,5)],
     [p,key(crit?-.07:.012,17,-21,9,5)],
     [p+.105,key(0,18,-19,8,4)],[.82,key(-.09,2,-17,-1,2)]];
   }else if(hammer){
    // The heavy head hangs overhead before it drops.
    trail='crush';
    frames=[[.16,key(-2.46,1,-24,-4,4)],[p-.19,key(-2.16,0,-31,-5,0)],
     [p-.13,key(-1.96,1,-32,-4,-1)],[p-.05,key(-.65,9,-26,3,2)],
     [p,key(.15,10,-20,6,6)],[p+.13,key(.14,10,-20,6,6)],[.82,key(-.15,8,-18,3,2)]];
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
    // Heavy and riposte sweep over the shoulder.
    frames=[[p*.45,key(-1.82,2,-24,-3,2)],[p-.145,key(-2.76,-3,-24,-5,4)],
     [p-.065,key(-1.45,6,-29,0,0)],[p,key(-.08,13,-20,6,4)],
     [p+.115,key(.38,12,-19,6,5)],[.86,key(.23,9,-16,3,3)]];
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
