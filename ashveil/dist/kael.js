// Draft 04. Hero poses are sampled in local pixel space with feet at y=0.
// The browser and the PNG atlas painter share the same grip and armour rig.
const Kael=((rules,pixels)=>{
'use strict';
const {ink,bone,gold,R,A,cos,sin,brush}=pixels;
const pal={a:'242139',b:'44405c',c:'827f99',d:'bdbbcd',e:'fff4db',r:'74132a',s:'c22034',h:'ff583d',v:'fff4a8'};
const weapons=['sword','spear','hammer','twins'];
const colors=['#ffb760','#6ed9ff','#ff8758','#c5a0ff'];
const lightInfo=weapons.map((key,k)=>({key,color:colors[k],tempo:rules.weapons[key].light.duration*1000,
 dir:[['','down','lr','rl','slam'],['','line','rl','up','line'],['','rl','lr','up','slam'],['','rl','lr','up','cross']][k]}));
const heavyMoves=weapons.map((key,k)=>({key,color:colors[k],tempo:rules.weapons[key].heavy.duration*1000,wait:rules.windups[key]*1000,
 dir:[['','rl','up','','slam'],['','line','lr','','line'],['','rl','down','','slam'],['','down','lr','','cross']][k]}));
const {weapon}=pixels;
const helmet=[
 '......XX.....','....XXedXX...','...XbcdeddX..','..XabcddeedX.',
 '.XabbccddcddX','.XabcbcddeeeX','XabbabXXXXXvX','XabbabcXvvvXX',
 'XaaabbcdXXXX.','.XXaabdcXdXX.','..XabbdcXcX..','...XXbbccXX..','.....XXXX....'
];
// Poses in the study use pitch and depth, shoulder turn, body weight, and both grips.
// [lean, knees, turn, gripX, gripY, pitch, yaw, offX, offY, offPitch, offYaw]
const G=[1,1,0,-3,-25,-127,0],P=[1,1,0,10,-20,-13,0],
 H=[0,2,-1,6,-24,-34,180],T=[1,2,0,10,-19,-42,3,-8,-17,-14,-180];
const lightPoses=[
[G,
 [[-3,0,2,-1,-30,-143,4],[1,1,1,8,-30,-70,5],[6,2,-2,13,-21,17,-28],[6,5,-3,10,-15,11,-52],[2,4,-3,5,-16,1,-77]],
 [[0,4,-4,1,-16,0,-102],[4,5,-2,10,-16,-1,-59],[6,4,3,14,-18,-3,25],[4,3,4,9,-17,-4,76],[2,3,4,6,-18,-5,92]],
 [[-2,2,4,2,-23,-5,107],[4,1,3,10,-23,-4,63],[7,1,-3,15,-24,-2,-26],[4,2,-4,10,-23,-6,-72],[0,1,-3,7,-24,-19,-86]],
 [[-4,-1,-1,0,-31,-139,-14],[1,0,1,8,-32,-81,0],[9,6,2,14,-19,25,2],[8,6,2,12,-17,16,0],G]],
[P,
 [[-3,3,2,4,-20,-8,6],[0,2,1,9,-21,-5,4],[5,2,-2,15,-22,-2,0],[4,3,-1,13,-20,0,1],[0,3,2,6,-18,1,30]],
 [[-3,5,3,1,-16,1,77],[2,6,2,9,-16,0,48],[6,4,-3,14,-16,1,-17],[4,4,-4,9,-14,5,-64],[1,4,-3,4,-15,5,-76]],
 [[-1,4,-3,0,-15,6,-85],[3,3,-1,9,-17,6,-46],[5,0,2,13,-21,-19,15],[4,0,3,10,-23,-29,40],[0,1,2,4,-22,-17,28]],
 [[-4,4,3,1,-17,-5,8],[1,4,1,10,-17,-4,3],[9,6,-3,19,-18,-4,0],[9,6,-3,18,-18,-4,0],P]],
[H,
 [[-3,3,3,0,-23,-10,162],[3,3,2,8,-22,-5,80],[7,2,-3,14,-23,-1,-25],[5,4,-3,9,-19,3,-70],[2,5,-4,5,-18,4,-89]],
 [[-2,4,-4,0,-19,4,-116],[2,6,-2,9,-18,3,-68],[7,6,2,13,-19,-2,13],[6,6,3,10,-19,-3,68],[2,5,4,6,-18,-5,80]],
 [[-3,5,4,2,-19,-3,89],[1,5,2,8,-18,2,39],[6,1,1,13,-17,-39,0],[4,-1,0,9,-26,-92,0],[0,-1,0,3,-31,-118,0]],
 [[-4,-1,0,-2,-32,-130,0],[0,0,1,8,-31,-84,0],[8,6,1,13,-19,4,0],[8,6,1,13,-18,2,0],[0,2,-1,6,-24,-146,0]]],
[T,
 [[0,3,3,5,-18,-9,111,-7,-19,-6,-176],[4,3,2,10,-17,-8,62,-7,-20,-19,-176],[6,4,-2,14,-18,-6,-16,-5,-21,-16,-167],[4,4,-3,9,-17,-6,-73,-2,-21,-19,-140],[2,3,-3,5,-18,10,-68,2,-21,-8,-116]],
 [[-1,3,-3,3,-19,26,-44,0,-21,4,-94],[2,3,-2,3,-19,29,-6,8,-21,-5,-56],[6,2,2,4,-18,32,15,14,-24,-8,22],[3,2,4,0,-17,33,33,8,-22,-10,77],[1,3,3,-2,-17,28,45,7,-23,-7,88]],
 [[-2,4,2,-2,-16,29,38,10,-22,-17,38],[2,4,1,7,-13,22,24,11,-20,2,5],[6,1,0,14,-20,-43,2,7,-15,23,0],[2,0,0,9,-25,-78,0,5,-15,29,-4],[1,1,1,5,-26,-101,6,4,-16,35,6]],
 [[-2,2,2,1,-28,-138,1,0,-15,33,7],[2,3,1,7,-27,-46,3,7,-12,19,1],[7,4,-1,12,-26,40,0,12,-9,-27,0],[5,4,-2,8,-22,36,-42,7,-18,-59,-41],T]]
];
// Use the nearest representation for the returning blade, to avoid an unintended spin.

// The last wind-up pose is also the first pose of the release.
const heavyPoses=[
 [G,
 [[-4,3,4,1,-25,-14,148],[2,4,4,10,-23,-6,65],[8,5,-3,15,-22,-2,-17],[7,5,-4,11,-19,2,-64],[3,5,-4,6,-17,7,-95]],
 [[0,6,-4,2,-15,17,-79],[3,5,-2,9,-14,17,-32],[7,1,3,14,-18,-39,12],[5,-1,2,10,-23,-71,7],[1,0,1,5,-28,-92,3]],
 [[-1,0,0,3,-30,-103,2],[-3,0,0,1,-31,-114,1],[-4,0,0,0,-32,-124,0],[-5,1,1,-1,-31,-132,0],[-3,3,2,-1,-30,-138,0]],
 [null,[3,2,1,10,-30,-72,1],[10,7,1,16,-19,22,0],[10,7,1,14,-18,17,0],G]],
 [P,
 [[-4,2,2,3,-25,0,0],[2,3,1,9,-24,5,0],[7,5,-2,16,-21,12,-4],[7,6,-2,13,-20,12,-13],[2,4,-3,7,-19,10,-60]],
 [[-2,3,-4,1,-21,0,-95],[3,2,-2,9,-22,-3,-53],[7,2,3,15,-24,-2,16],[6,2,4,11,-23,-6,57],[2,2,3,7,-21,-8,72]],
 [[0,3,3,6,-20,-7,54],[-2,4,2,4,-19,-6,35],[-4,5,2,2,-18,-5,17],[-6,5,2,0,-17,-4,5],[-6,5,2,-1,-17,-4,0]],
 [null,[-2,5,2,6,-18,-4,0],[11,6,-3,19,-19,-5,0],[10,6,-3,18,-19,-5,0],P]],
 [H,
 [[-4,4,3,1,-23,-12,165],[4,3,2,9,-23,-6,78],[8,3,-3,15,-24,-4,-23],[6,3,-4,11,-22,-3,-72],[1,2,-4,6,-22,-9,-105]],
 [[-3,0,-3,1,-26,-45,-109],[3,1,-1,10,-25,-51,-32],[8,6,3,14,-20,9,14],[7,6,3,12,-18,0,9],[3,2,2,10,-22,-52,5]],
 [[2,1,2,8,-26,-70,4],[0,0,1,6,-29,-88,3],[-2,-1,1,4,-31,-102,1],[-4,-1,1,2,-32,-113,0],[-4,1,2,0,-32,-126,0]],
 [null,[0,1,2,8,-30,-80,0],[9,7,2,15,-19,3,0],[9,7,2,14,-19,3,0],[0,2,-1,6,-24,-146,0]]],
 [T,
 [[-3,2,3,0,-26,-118,4,-6,-16,-8,-176],[3,2,1,11,-26,-49,9,0,-17,-9,-105],[7,4,-2,14,-23,22,0,10,-13,20,-38],[6,4,-3,9,-18,33,-38,14,-20,-34,8],[2,3,-3,4,-17,16,-79,8,-22,-13,-70]],
 [[-2,3,-4,0,-17,7,-97,3,-24,-4,-112],[2,3,-2,5,-15,8,-73,10,-23,0,-51],[7,3,3,13,-15,6,-24,15,-24,-2,20],[6,3,4,13,-16,-3,35,11,-24,-5,71],[1,3,4,7,-20,-21,78,8,-19,12,55]],
 [[0,4,3,5,-23,-41,55,7,-17,18,37],[-2,5,3,4,-25,-61,38,6,-15,23,25],[-3,5,2,2,-26,-80,26,4,-14,25,14],[-4,6,2,0,-27,-103,16,2,-14,29,7],[-4,6,2,-1,-28,-125,7,0,-14,34,1]],
 [null,[2,4,1,9,-28,-60,0,10,-14,24,0],[10,5,-2,15,-26,42,0,15,-11,-25,0],[9,5,-2,11,-21,37,-36,12,-19,-49,-18],T]]
];
for(const moves of heavyPoses)moves[4][0]=moves[3][4];
let heavy=true,info=heavyMoves,poses=heavyPoses;
// Remap the release to its authored angle without repeating the preparation.
function schedule(k){
 const w=info[k],d=w.tempo;
 const span=heavy?[d,d,.26*d+w.wait,.74*d]:[d,d,d,d];
 const edge=[0];for(const ms of span)edge.push(edge.at(-1)+ms);
 function frame(ms){
  if(ms<=0||ms>=edge[4])return [0,0];
  const j=span.findIndex((_,i)=>ms<edge[i+1])+1;
  const u=(ms-edge[j-1])/span[j-1];
  return [j,heavy&&j===4?.26+.74*u:u];
 }
 return {edge,span,frame,total:edge[4]};
}

const times=[0,.26,.41,.56,.71,1];
function sample(k,j,q){
 if(!j)return poses[k][0].slice();
 const moves=poses[k],keys=[j===1?moves[0]:moves[j-1][4],...moves[j]];
 if(heavy&&k===0&&j===1)keys[0]=[1,1,0,-3,-25,-53,180];
 let i=0;while(i<4&&times[i+1]<q)i++;
 const t=(q-times[i])/(times[i+1]-times[i]);
 return keys[i].map((a,n)=>{
  const b=keys[i+1][n],prev=keys[Math.max(0,i-1)][n],next=keys[Math.min(5,i+2)][n];
  const m=(x,y)=>x*y>0?2*x*y/(x+y):0;
  return a+(b-a)*t*t*(3-2*t)+t*(1-t)*((1-t)*m(a-prev,b-a)-t*m(b-a,next-b));
 });
}
const rad=Math.PI/180, W=136,Y=78,HH=86;
const origin=[52,45,53,58], reach=[36,52,30,23];
function proj(k,v,off=false){
 const i=off?7:3,p=v[i+2]*rad,y=v[i+3]*rad,depth=sin(y)*cos(p);
 const dx=cos(p)*cos(y)-depth*.12,dy=sin(p)+depth*.21;
 let len=reach[k]*Math.hypot(dx,dy),a=Math.atan2(dy,dx);
 if(k===2)len=Math.max(17,len);
 if(k===1)len=Math.max(21,len);
 len=Math.max(k===0?14:10,len);
 let x=v[0]+v[i],h=v[1]+v[i+1];
 const floor=k===2?(len+2)*sin(a)+11*A(cos(a)):k===3?(len+1)*sin(a)-7*cos(a):(len+1)*sin(a);
 h=Math.min(h,-1-floor);
 const tip=n=>[x+cos(a)*n+(k===3?7*sin(a):0),h+sin(a)*n-(k===3?7*cos(a):0)];
 return {x,h,a,len,depth,tip};
}
function sweep(ctx,k,j,q,near,dir,color,outer){
 // Flatten the projection of a horizontal ring into the side-view plane.
 const inFront=dir==='rl',radius=reach[k],tip=near.tip(near.len+1);
 let cx=tip[0]-radius*.95,cy=tip[1]+(inFront?2:-2);
 const arc=(r,u)=>{
  const theta=u*Math.PI*(inFront?-1:1);
  return [cx+cos(theta)*radius*r,cy+sin(theta)*(6+radius*.12)*r];
 };
 const t0=Math.max(.26,q-.29),t1=Math.min(q,.695);
 const stop=(t1-.56)/.32,span=Math.min(.91,(t1-t0)*3.6);
 const lower=outer?(inFront?-1:0):(inFront?0:-1);
 const a=Math.max(lower,stop-span),b=Math.min(lower+1,stop);
 if(b<a)return;
 const pts=Array.from({length:41},(_,i)=>a+(b-a)*i/40);
 for(const [size,ink] of [[.65,color+'4a'],[.34,color+'a5'],[.11,'#fff7dc']]){
  ctx.beginPath();
  for(const u of pts)ctx.lineTo(...arc(1,u));
  for(const u of pts.slice().reverse())ctx.lineTo(...arc(1-size*Math.max(0,1-(stop-u)/span),u));
  ctx.fillStyle=ink;ctx.fill();
 }
 if(b-a>.14)for(const i of [4,13,22,32,37]){const [x,y]=arc(1.15+i%3*.08,pts[i]);ctx.fillStyle=i%2?color:'#fff8c8';ctx.fillRect(R(x),R(y),i%2?2:1,1)}
}
function trace(ctx,k,j,q,off=false,outer=false){
 const dir=info[k].dir[j],color=info[k].color;
 if(!j||q<.27||q>.84||heavy&&j===3)return;
 if(k===3&&!heavy&&(j===2?!off:j!==4&&off))return;
 if(heavy&&k===3&&j===1&&off&&q<.45)return;
 ctx.save();ctx.globalAlpha*=Math.min(1,(q-.27)/.23,(.84-q)/.22);
 const near=proj(k,sample(k,j,q),off);
 if(dir==='lr'||dir==='rl'){
  // At contact the bright leading edge meets the weapon on its visible side.
  const anchor=proj(k,sample(k,j,.56),off);
  sweep(ctx,k,j,q,anchor,dir,color,outer);
  ctx.restore();return
 }
 if(outer){ctx.restore();return}
 const [tx,ty]=near.tip(near.len+1);
 const pts=[];
 for(let i=0;i<=32;i++){
  const u=Math.max(.26,q-.25+i/32*.25);
  const p=proj(k,sample(k,j,u),off);
  pts.push(p);
 }
 const brushColor=j===4&&k===2?'#ffb854':color;
 function band(width,shade){
  ctx.beginPath();
  for(const p of pts)ctx.lineTo(...p.tip(p.len+1));
  for(let i=32;i>=0;i--){const p=pts[i];ctx.lineTo(...p.tip(p.len+1-width*i/32))}
  ctx.fillStyle=shade;ctx.fill();
 }
 if(dir==='cross'){
  ctx.save();
  ctx.translate(heavy?42:36,-16);ctx.rotate((off?-1:1)*.83);
  for(const r of [4,2,1]){
   ctx.beginPath();ctx.moveTo(-26,0);ctx.quadraticCurveTo(-4,-r,18,-r*.5);ctx.lineTo(20,0);
   ctx.quadraticCurveTo(-2,r*1.8,-26,0);ctx.fillStyle=r===1?'#f9f4ff':r===2?'#dbb9ffba':color+'59';ctx.fill();
  }
  ctx.restore()
 }else if(dir==='line'){
  ctx.save();ctx.translate(tx,ty);ctx.rotate(near.a);
  for(const r of [4,1]){ctx.beginPath();ctx.moveTo(-44,-r);ctx.lineTo(9,0);ctx.lineTo(-42,r);ctx.fillStyle=r===1?'#fffde4':color+'85';ctx.fill()}
  ctx.fillStyle=color;ctx.fillRect(-26,-3,21,1);ctx.fillRect(-35,3,24,1);ctx.restore();
 }else{
  band(heavy?(j===4?20:16):j===4?16:12,brushColor+'42');band(7,brushColor+'9c');band(2,'#fff5d9');
  for(const i of [2,5,8,12,15,19,23,28,31]){
   const p=pts[i];const [a,b]=p.tip(p.len+4+(i*7)%5);
   ctx.fillStyle=i%2?color:boneHex;ctx.fillRect(R(a),R(b),1,1)
  }
 }
 if(j===4&&q>.49&&q<.74&&!off){
  const down=dir==='slam',a=dir==='cross'?(heavy?42:36):tx,b=down?-2:dir==='cross'?-16:ty;
  ctx.save();ctx.translate(a,b);ctx.fillStyle=brushColor;
  if(heavy&&down&&q>=.54){
   for(const side of [-1,1]){
    const u=Math.min(1,(q-.54)*9),r=(k===2?52:22)*Math.sqrt(u);
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(side*r*.65,-2-u*3);
    ctx.lineTo(side*r,-1);ctx.closePath();ctx.fillStyle=color+'ab';ctx.fill();
    for(let i=0;i<5;i++){
     ctx.fillStyle=i%2?color:'#fff2c8';
     ctx.fillRect(side*r*(.44+i*.17),-(4+i*9%13)*sin(Math.PI*u),2,2)
    }
   }
  }
  for(let i=0;i<13;i++){
   const ang=down?Math.PI*(1+i/13):Math.PI*2*i/13,d=(4+i*7%10)*(1+(q-.56)*5);
   ctx.fillRect(R(cos(ang)*d),R(sin(ang)*d),1+i%2,1);
  }
  ctx.beginPath();for(let i=0;i<8;i++){let r=i%2?1:i%4?7:10;ctx.lineTo(cos(i*Math.PI/4)*r,sin(i*Math.PI/4)*r)}ctx.fillStyle='#fff9c7';ctx.fill();ctx.restore()
 }
 ctx.restore();
}
const boneHex='#fff2ca';
// The grip and tip tracks belong to draft 03. Body motion is sampled on a
// separate timeline, so scrubbing, pausing and slow playback give the same pose.
const lim=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
const blend=(a,b,f)=>a+f*(b-a);
const rise=(a,b,v)=>{const u=lim((v-a)/(b-a));return u*u*(3-2*u)};
const peak=(a,b,c,t)=>rise(a,b,t)*(1-rise(b,c,t));
const cycles=new Map(),hz=120;
// Forward stride in pixels, per cut. No step for planted pivots or a wind-up.
const strides=[
 [[3,0,2,5],[4,0,1,8],[3,0,0,4],[2,0,2,5]],
 [[4,0,0,7],[5,0,0,10],[3,1,0,5],[3,2,0,8]]
];
function bodyTrack(k){
 const key=(heavy?4:0)+k;
 if(cycles.has(key))return cycles.get(key);
 const d=schedule(k),mass=[1,.82,1.26,.62][k],count=Math.ceil(d.total*hz/1000),dt=d.total/count;
 const raw=t=>{const [j,q]=d.frame(t);return sample(k,j,q)};
 const frames=[];
 function body(t){
  const [j,q]=d.frame(t),v=raw(t);
  const active=rise(0,Math.min(90,info[k].tempo*.2),Math.min(t,d.total-t));
  const lead=raw(t+active*Math.min(53,info[k].tempo*.085)),lag=raw(t-active*Math.min(44,info[k].tempo*.08));
  const dir=info[k].dir[j],wind=heavy&&j===3,final=j===4;
  const turn=dir==='lr'||dir==='rl',drive=dir==='line'||dir==='cross',low=dir==='slam'||dir==='down';
  const release=wind?0:heavy&&final?.26:0;
  const f=(q-release)/(1-release),hit=(.56-release)/(1-release);
  const contact=hit;
  const force=mass*(heavy?1.28:.85)*(final?1.2:1);
  const load=wind?rise(.05,.84,q):j?peak(0,.23,.43,f):0;
  const windover=heavy&&final?1-rise(0,.25,f):0;
  const coil=load+windover;
  const leadIn=wind||!j?0:peak(hit-.35,hit-.1,hit+.15,f);
  const push=wind||!j?0:peak(hit-.28,hit+.04,Math.min(1,hit+.41),f);
  const settle=wind||!j?0:peak(hit-.04,hit+.115,Math.min(1,hit+.42),f);
  const rebound=wind||!j?0:peak(hit+.11,hit+.26,1,f);
  const riseCut=dir==='up';
  // Pelvis moves early, then brakes underneath the sternum. The helmet
  // follows the ribcage with a shorter throw so Kael keeps looking ahead.
  const hipX=.48*v[0]+.19*lead[0]+force*(1.14*leadIn-.70*settle-1.25*coil);
  const hipY=Math.min(-11.6,-16+.43*v[1]+force*(coil*.87+(riseCut?-.48:.78)*settle-.5*rebound));
  const dive=drive?1.38:low?1.15:turn?.86:riseCut?.42:.8;
  const tilt=lim((v[0]-.4)*.048+force*(push*.18*dive+settle*.09-coil*.12)-.10*leadIn,-.48,.72);
  const sx=hipX+10.5*sin(tilt),sy=hipY-10.5*cos(tilt)+.14*v[1]-(riseCut?1:0)*push;
  const twist=lim((v[2]*.64+lead[2]*.36)/4+(turn?(dir==='lr'?1:-1)*.31*leadIn:0),-1,1);
  const headTilt=lim(tilt*.36+.09*settle-.1*coil,-.20,.30);
  const headX=sx+1.4+sin(tilt)*3.4+.16*(lag[0]-v[0]);
  const headY=sy-7.9+1.25*(1-cos(tilt))+.11*(lag[1]-v[1])+.55*settle;
  const step=j?strides[+heavy][k][j-1]:0;
  const land=contact-.06,leave=Math.min(.84,contact+(final?.35:.26));
  const plant=rise(.045,land,f)-rise(leave,.995,f);
  const bootUp=step?peak(.045,land*.58,land,f)*(step>4?3.7:2.4)+peak(leave,(leave+.995)/2,.995,f)*1.8:0;
  const heel=lim((hipX-1)*.43+push*1.2,0,3.6);
  const armLift=lim((-v[4]-20)/11);
  const backX=sx-4.3-1.7*twist,backY=sy-1.4-armLift;
  return {t,v,j,q,force,coil,push,settle,tilt,twist,hipX,hipY,sx,sy,headTilt,headX,headY,
   foot:8.5+step*plant,bootUp,heel,backX,backY,armLift,drive:dive,leadIn};
 }
 for(let i=0;i<=count;i++)frames.push(body(i===count?d.total:i*dt));
 // Follow the actual moving clasp. A spring chain transmits the pull down
 // the fabric. Each link has a rest angle, damping and a length constraint.
 const nodes=Array.from({length:13},(_,i)=>({x:0,y:0,vx:0,vy:0}));
 let old=frames[0],flap=0,flapV=0;
 for(let idx=-110;idx<=count;idx++){
  const a=frames[Math.max(0,idx)];
  const dx=a.backX-old.backX,dy=a.backY-old.backY;
  const air=lim(.50*a.push*a.force+.27*a.leadIn+.15*A(a.twist)+.06*a.settle,0,1.25);
  const sway=(a.twist-old.twist)*6;
  flapV=(flapV+.15*(-2*dx-.65*dy+2.5*air-flap))* .80;flap+=flapV;
  a.flap=flap;
  nodes[0].x=a.backX;nodes[0].y=a.backY;
  for(let i=1;i<nodes.length;i++){
   const n=nodes[i],prev=nodes[i-1],f=i/12;
   const target=.61-.63*f-.62*air+.095*a.twist+.18*sin(f*8-.4*flap)+.16*f*sin(11*f-idx*.09)*rise(0,120,a.t);
   const aimX=prev.x-(k===1?2.37:2.7)*cos(target),aimY=prev.y+2.7*sin(target);
   if(idx===-110){n.x=aimX;n.y=aimY}
   n.vx=(n.vx+.25*(aimX-n.x)-.044*air+.05*sway)*.74;
   n.vy=(n.vy+.25*(aimY-n.y)-.04*air-.025*dy)*.74;
   const ux=Math.min(-.72,n.x+n.vx-prev.x),uy=n.y+n.vy-prev.y;
   const scale=lim(Math.hypot(ux,uy),k===1?2.1:2.48,k===1?2.4:2.9)/Math.hypot(ux,uy);
   const xx=prev.x+ux*scale,yy=prev.y+uy*scale;
   n.vx=lim(xx-n.x,-1,1);n.vy=lim(yy-n.y,-1,1);
   n.x=xx;n.y=Math.min(-5,yy);
  }
  a.cloth=nodes.map(n=>[n.x,n.y]);old=a;
 }
 // Return gently to the resting drape at the end, after the hands recover.
 for(let i=0;i<=count;i++){
  const a=frames[i],r=rise(d.total-Math.min(152,d.span[3]*.29),d.total,a.t);
  a.flap=blend(a.flap,frames[0].flap,r);
  a.cloth.forEach((point,j)=>{for(let m=0;m<2;m++)point[m]=blend(point[m],frames[0].cloth[j][m],r)});
 }
 function at(j,q,lag=0){
  const u=heavy&&j===4?(q-.26)/.74:q;
  const t=j?d.edge[j-1]+d.span[j-1]*u:0;
  const after=Math.min(t,d.total-t);
  return frames[lim(R((t-lag*rise(0,105,after))/dt),0,count)];
 }
 const bank={at,frames,d};
 cycles.set(key,bank);
 return bank;
}
function drape(b,a,p){
 const points=a.cloth;
 const pt=(u)=>{
  const at=lim(u,0,.999999)*12,i=Math.floor(at);
  return points[i].map((x,m)=>blend(x,points[i+1][m],at-i));
 };
 // Four overlapping, torn panels. The hem lags behind the metal clasp.
 const strips=[];
 for(let i=0;i<=34;i++){
  const f=i/34,[x,y]=pt(f),tail=Math.sin(f*16+.85*a.flap);
  const length=lim(19.8*(1-f**1.52)+f*(tail*2.3+sin(i*1.56)*2.9)+2,1.1,24);
  const hemX=x+5*(1-f)-a.flap*(.55+f);
  const hemY=Math.min(-2.8,y+length-a.flap*.58);
  strips.push([x,y,hemX,hemY]);
 }
 function between(s,h){return [blend(s[0],s[2],h),blend(s[1],s[3],h)]}
 function ribbon(col,i,above,below,da=0,db=0){
  const p=strips[i],n=strips[i+1];
  b.poly(col,...between(p,above),...between(n,above+da),...between(n,below+db),...between(p,below))
 }
 for(let i=33;i>=0;i--)ribbon(ink,i,-.08,1.07);
 for(let i=33;i>=0;i--){
  const f=i/34,fold=.48+.24*sin(f*12+a.flap*.48);
  ribbon('670e2a',i,0,1);
  ribbon('a4112d',i,.04,.83+sin(f*17)*.08);
  ribbon('d82635',i,.025,fold,.01,.015);
  const pleat=.13+.09*sin(f*10+.8*a.flap);
  if(i>3&&i<31)ribbon('ed3735',i,pleat,pleat+.075);
  if(i>10&&i<30)ribbon('680f2a',i,.65+.13*sin(f*9-a.flap*.32),.74+.13*sin(f*9-a.flap*.32));
  ribbon('ff5637',i,0,.07);
  if(i>4&&i<23)ribbon('740f27',i,.48+.012*i,.51+.015*i);
  if((i%9===2||i%8===5)&&i>6){
   const [x,y]=between(strips[i],1);b.dot(x-1,Math.min(-1,y+1),p.h)
  }
 }
 const [xx,yy]=points[0];
 for(let i=0;i<2;i++){
  const tip=points[10+i*2];
  b.poly(i?p.s:p.r,xx,yy+i*2,xx+1,yy+6+i*3,tip[0]-1,Math.min(-2,tip[1]+5+i*3-1.5*a.flap));
 }
}
function joint(x,y,u,v,bend,reach){
 const dx=u-x,dy=v-y,d=Math.max(.1,Math.hypot(dx,dy));
 const arch=Math.sqrt(Math.max(0,reach*reach-d*d/4))*bend;
 return [(x+u)/2-dy/d*arch,(y+v)/2+dx/d*arch]
}
// Each plate uses its own local axes. No whole-body rotation or image warp.
function segment(b,x,y,u,v,r,shade,lit){
 const t=Math.atan2(v-y,u-x),d=Math.hypot(u-x,v-y);
 const {p,l}=b.local(x,y,t);
 p(ink,-1,-r,d+1,1-r,d+1,r-1,-1,r);
 p(shade,0,1-r,d,r>2?2-r:0,d,r-2,0,r-1);
 l(0,1-r,d*.65,1-r,lit);
}
function boot(b,a,front,p){
 const hx=a.hipX+(front?2.8:-2.9),hy=a.hipY+.6;
 const fx=front?a.foot:-8+a.heel*.35,fy=front?-a.bootUp:-a.heel;
 const [kx,ky]=joint(hx,hy,fx,fy-3,front?-.81:-.53,9.45);
 const c=front?p.b:p.c,h=front?p.c:p.d;
 segment(b,hx,hy,kx,ky,3.8,c,h);
 segment(b,kx,ky,fx,fy-2.8,3,p.b,h);
 b.line(kx+1,ky,fx+1,fy-3,h);
 b.poly(ink,kx-3,ky-2,kx+2,ky-3,kx+4,ky,kx,ky+3,kx-3,ky+1);
 b.line(kx-2,ky,kx+2,ky-1,c,2);b.line(kx-1,ky-2,kx+2,ky-2,h);b.dot(kx+2,ky-1,p.e);
 const sh=b.local(fx,fy-1,front?-a.bootUp*.08:Math.atan2(a.heel,5));
 sh.p(ink,-2,-4,2,-4,6,-2,6,0,-2,0);
 sh.l(-1,-2,3,-2,c,2);sh.l(1,-3,4,-2,h);sh.d(4,-2,p.e);
 if(!front)b.line(fx+3,fy-1,-3,-1,ink,2);
}
function breastplate(b,a,prev,p){
 const x=a.hipX,y=a.hipY,roll=prev.twist*1.7;
 // Short leather skirt, overlapping articulated faulds, and belt.
 const skirt=b.local(x,y,prev.tilt*.46+prev.flap*.062);
 skirt.p(ink,-6,-2,5,-2,7,5,3,4,0,8,-7,6);
 skirt.p(p.r,-4,0,4,0,0,6,-4,4);
 skirt.p(p.a,-6,-1,0,0,-2,4,-7,5);skirt.l(-6,3,-2,2,p.c);
 for(let i=0;i<3;i++){
  const t=(i+1)/4,xx=blend(x,a.sx,t),yy=blend(y,a.sy,t);
  const shell=b.local(xx,yy,prev.tilt*.72+.10*roll);
  shell.p(ink,-6,-2,5,-2,6,1,0,3,-6,2);
  shell.p(i%2?p.b:p.a,-5,-1,5,-1,4,1,-1,2,-5,1);
  shell.l(-4,1,1,1,p.c);shell.d(3,0,p.d)
 }
 const t=b.local(a.sx,a.sy,a.tilt*.92);
 const ridge=2.5-a.twist*3.3;
 t.p(ink,-7,-3,-2,-5,5,-4,8,-1,6,4,ridge,7,-6,4);
 t.p(p.c,-6,-2,-3,-4,5,-3,7,-1,5,3,ridge,5,-5,3);
 t.p(p.d,ridge-2,-3,5,-3,7,0,5,1,ridge,4);
 t.l(0,-3,5,-3,p.d);t.l(ridge+1,-2,ridge,3,p.d);t.d(ridge,1,p.e);
 t.l(-4,2,ridge,5,p.a,2);t.l(ridge,5,6,2,p.d);
 const belt=b.local(x,y,.04*roll+prev.tilt*.4);
 belt.l(-5,0,5,0,ink,4);belt.l(-5,-1,4,-1,p.c);
 belt.l(-5,1,0,1,p.b);belt.d(-4,0,gold);belt.l(1-roll,0,3-roll,0,gold,2);belt.d(2-roll,0,ink);
}
// The visor tracks the opponent while the collar pivots with the chest.
function head(b,a,prev,p,visorOnly=false){
 const ox=R(a.headX),oy=R(a.headY+.16*(prev.headY-a.headY)),r=prev.headTilt;
 const c=cos(r),s=sin(r);
 if(!visorOnly)b.line(a.sx,a.sy+1,ox,oy,ink,8);
 for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++){
  const shade=helmet[R(y*c-x*s)+6]?.[R(x*c+y*s)+6];
  if(shade&&shade!=='.')b.dot(ox+x,oy+y,shade==='X'?ink:p[shade]);
 }
 if(visorOnly)return;
 const scarf=b.local(a.sx,a.sy-1,a.tilt*.45+.08*prev.twist);
 scarf.p(ink,-8,-4,6,-3,7,0,1,2,-7,1);
 scarf.p(p.r,-8,-3,6,-2,5,0,1,1,-6,0);
 scarf.l(-7,-3,4,-2,p.s,2);scarf.l(-4,-3,2,-3,p.h);
}
function handRig(a,near,grip){
 const {x,h}=grip;
 const y=a.sy+(near?1:-.8)*a.twist;
 const raise=lim((y-h+1)*.18,0,2.8);
 // Reach from the shoulder socket instead of stretching the stamped chest.
 const socket=a.sx+(near?-4.1:3.4)+(near?-1:1)*a.twist*3;
 const sx=socket+lim(x-socket-12,0,6)-lim(socket-x-12,0,4),sy=y-raise;
 const reach=Math.hypot(x-sx,h-sy);
 const bend=.62+.26*lim((reach-5)/9);
 // Pole vector is kept below and behind the shoulder for folded elbows.
 const midX=blend(sx,x,.49),midY=blend(sy,h,.49);
 const slack=Math.sqrt(Math.max(0,8.8**2-(reach*.5)**2));
 const ang=lim(.38+(sy-h)*.078,.09,1.6);
 const ex=midX-slack*bend*sin(ang),ey=midY+slack*bend*cos(ang);
 return {sx,sy,ex,ey,x,h,raise,angle:Math.atan2(ey-sy,ex-sx)}
}
function bracer(b,g,p,near){
 const {sx,sy,ex,ey,x,h}=g;
 segment(b,sx,sy,ex,ey,3.4,near?p.c:p.b,p.d);
 b.line(ex-1,ey,ex+1,ey,ink,5);b.line(ex-1,ey-1,ex+1,ey-1,p.c);
 b.dot(ex-1,ey,gold);
 segment(b,ex,ey,x,h,3.1,p.b,near?p.d:p.c);
 const band=b.local(blend(ex,x,.64),blend(ey,h,.64),Math.atan2(h-ey,x-ex));
 band.l(0,-2,0,2,p.c);band.l(1,-2,1,1,gold);band.d(1,-2,p.e);
}
function pauldron(b,a,g,lag,p,near){
 const moving=lim((lag.ex-lag.sx)*.042,-.27,.32);
 const rx=near?g.sx-1:g.sx+.6,ry=g.sy-.8-(lag.raise*.33);
 const rot=lim(.43*a.tilt+moving+.12*a.twist-.06*lag.raise,-.45,.54);
 const plate=b.local(rx,ry,rot);
 for(let i=2;i>=1;i--){
  const l=b.local(rx+(lag.ex-lag.sx)*.09*i,ry+2*i-.32*lag.raise,rot-.15*i);
  l.p(ink,-5,-2,4,-2,4,1,-2,3,-5,1);
  l.l(-4,0,2,1,p.b,2);l.l(-4,1,0,2,near?p.c:p.b);
 }
 plate.p(ink,-6,0,-5,-3,-2,-5,3,-5,6,-2,6,1,0,4,-6,2);
 plate.p(p.b,-5,-1,-2,-4,3,-4,5,-1,4,1,-1,2,-5,1);
 plate.p(p.c,-4,-1,-1,-4,2,-4,4,-2,0,0);
 plate.l(-2,-3,2,-4,p.d);plate.l(2,-4,4,-2,p.d);
 plate.l(-4,-1,-1,-1,p.d);plate.d(-1,-3,p.e);plate.l(-5,1,0,3,gold);plate.l(0,3,5,0,gold);
 plate.d(1,-4,p.e);plate.d(-3,-1,p.d);plate.d(3,0,p.e);
}
function grips(k,v){
 const first=proj(k,v),second=k===3?proj(k,v,true):{
  x:first.x-(k===1?15:7)*cos(first.a),h:first.h-(k===1?15:7)*sin(first.a)
 };
 return {first,second,near:k===1?second:first,far:k===1?first:second};
}
function actor(k,v,j,q,recover=0,breathe=0){
 const track=bodyTrack(k),ready=track.at(0,0);
 function bodyAt(offset){
  const a=track.at(j,q,offset);
  if(!recover&&!breathe)return a;
  const out={...a};
  for(const key of Object.keys(out))if(typeof out[key]==='number')out[key]=blend(out[key],ready[key],recover);
  out.cloth=a.cloth.map(([x,y],i)=>[blend(x,ready.cloth[i][0],recover),blend(y,ready.cloth[i][1],recover)+breathe*(1-i/6)]);
  out.v=recover?v:a.v;
  for(const key of ['headY','sy','backY'])out[key]+=breathe;
  return out;
 }
 const a=bodyAt(0),lag=bodyAt(heavy?59:37);
 const g=grips(k,v),old=grips(k,lag.v),right=handRig(a,true,g.near),left=handRig(a,false,g.far);
 const img=raster,b=brush(img,origin[k],Y),p=pal;
 const blade=r=>weapon(b,p,info[k].key,r.x,r.h,r.a,r.len,false);
 function glove(r){
  b.box(r.x-2,r.h-2,5,5,ink);b.box(r.x-1,r.h-1,3,3,p.b);b.box(r.x-1,r.h-1,3,1,p.d);b.dot(r.x+1,r.h,p.c)
 }
 img.data.fill(0);
 drape(b,a,p);
 boot(b,a,true,p);
 bracer(b,left,p,false);pauldron(b,a,left,handRig(lag,false,old.far),p,false);
 // ±180° represent the same rear blade. Ignore floating point roundoff.
 if(k===3&&g.second.depth<=1e-6)blade(g.second);
 boot(b,a,false,p);
 breastplate(b,a,lag,p);head(b,a,lag,p);
 if(k===3&&g.second.depth>1e-6)blade(g.second);
 bracer(b,right,p,true);pauldron(b,a,right,handRig(lag,true,old.near),p,true);
 blade(g.first);glove(g.second);glove(g.first);
 // The raised haft passes on the far side of the helmet. The silhouette
 // stays readable through the wind-up, even in a single paused pixel frame.
 if((k===2||k===3||k===0)&&g.first.h<a.headY+8&&g.first.x<a.headX+8)head(b,a,lag,p,true);
 // Occlusion by the stone floor matches the in-game stage.
 img.data.fill(0,(Y+1)*W*4);
 return img;
}

// A single reusable raster avoids allocating a canvas per frame.
const raster={width:W,height:HH,data:new Uint8ClampedArray(W*HH*4)};
let surface,layer,image;
function select(action){
 heavy=action==='heavy';
 info=heavy?heavyMoves:lightInfo;
 poses=heavy?heavyPoses:lightPoses;
}
// Preserve game hit markers while reaching the corresponding contact pose.
// Heavy 3 contains two art segments: a moving wind-up and the release.
function segmentFor(id,kind,index,progress){
 const k=weapons.indexOf(id),w=rules.weapons[id],p=lim(progress);
 if(kind==='idle')return {k,j:0,q:0};
 if(kind==='heavy'&&index===3){
  const extra=rules.windups[id],duration=w.heavy.duration;
  const elapsed=p*(duration+extra),load=duration*.26+extra;
  return elapsed<load?{k,j:3,q:elapsed/load}:{k,j:4,q:lim((elapsed-extra)/duration)};
 }
 const marker=kind==='attack'?w.light.point:w.heavy.point;
 // The two twin contacts straddle the middle of the heavy sweep.
 const first=(kind==='heavy' && w.heavy.secondPoint) ? .48 : .56;
 const q=p<=marker?p*first/marker:first+(1-first)*(p-marker)/(1-marker);
 return {k,j:index,q};
}
function pose(id,kind,index,progress,recovery=0,breathe=0){
 select(kind);
 const {k,j,q}=segmentFor(id,kind,index,progress);
 const v=sample(k,j,q),r=rise(0,1,recovery);
 if(r){
  const rest=poses[k][0];
  // Use an equivalent angle on the same side of the seam when lowering
  // the hammer or the rear dagger. Don't spin through the character.
  for(let i=0;i<v.length;i++){
   let diff=rest[i]-v[i];
   if([5,6,9,10].includes(i))diff-=360*R(diff/360);
   v[i]+=diff*r;
  }
 }
 v[4]+=breathe;
 if(k===3)v[8]+=breathe;
 const img=actor(k,v,j,q,r,breathe);
 return {img,k,j,q,v,ox:origin[k],oy:Y};
}
function draw(ctx,u){
 const {img,k,j,q,v,ox,oy}=pose(u.weapon,u.action,u.combo||1,u.progress);
 if(!surface){
  surface=document.createElement('canvas');surface.width=W;surface.height=HH;
  layer=surface.getContext('2d');image=new ImageData(img.data,W,HH);
 }
 ctx.save();ctx.beginPath();ctx.rect(-ox,-oy,W,oy+1);ctx.clip();
 trace(ctx,k,j,q);if(k===3)trace(ctx,k,j,q,true);
 if(heavy&&j===3){
  const glow=sin(Math.PI*q),hand=proj(k,v),[a,h]=hand.tip(hand.len);
  ctx.save();ctx.globalAlpha*=glow*.55;
  const halo=ctx.createRadialGradient(a,h,0,a,h,16);
  halo.addColorStop(0,info[k].color);halo.addColorStop(1,info[k].color+'00');
  ctx.fillStyle=halo;ctx.fillRect(a-16,h-16,32,32);
  for(let i=0;i<10;i++){
   const r=(1-q)*16+6+i%4;
   ctx.fillStyle=info[k].color;
   ctx.fillRect(R(a+r*cos(5*i)),R(h+r*sin(5*i)),2,1);
  }
  ctx.restore()
 }

 layer.putImageData(image,0,0);
 if(u.flash>0){
  layer.save();layer.globalCompositeOperation='source-atop';layer.fillStyle='#ffefd7';
  layer.globalAlpha=Math.min(.86,u.flash*7);layer.fillRect(0,0,W,HH);layer.restore();
 }
 ctx.drawImage(surface,-ox,-oy);
 if(['lr','rl'].includes(info[k].dir[j])){
  ctx.globalAlpha*=.75;trace(ctx,k,j,q,k===3&&j===2,true)
 }
 ctx.restore();
}
return {pose,segmentFor,draw};
})(typeof module!=='undefined'?require('./core.js'):Combat,typeof module!=='undefined'?require('./pixels.js'):PixelArt);
if(typeof module!=='undefined')module.exports=Kael;
