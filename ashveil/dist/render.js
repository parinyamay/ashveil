'use strict';
const Art=(()=>{
const cv=document.querySelector('#world'); let c=cv.getContext('2d',{alpha:false});
const bg=new Image();bg.src='keep.png';
const round=Math.round, sin=Math.sin, cos=Math.cos, PI=Math.PI, floor=Math.floor;
const ink='#100c1a', edge='#ffbc75', red='#c31e32', bone='#fff1c5';
let surfaces=[], W=480, H=270, ground=213, camera=0, lastRoom=0, fx=[], shock=0,t=0;
function resize(){
 const ratio=cv.clientWidth/cv.clientHeight;
 W=Math.max(248,Math.min(520,round(270*ratio)));H=round(W/ratio);
 ground=round(H*.79);cv.width=W;cv.height=H;c.imageSmoothingEnabled=false;
}
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))}
function poly(color,...xy){c.fillStyle=color;c.beginPath();for(let i=0;i<xy.length;i+=2)c.lineTo(round(xy[i]),round(xy[i+1]));c.closePath();c.fill()}
function line(color,x,y,u,v,size=1){
 const n=Math.max(Math.abs(u-x),Math.abs(v-y),1);
 for(let i=0;i<=n;i++)box(x+(u-x)*i/n,y+(v-y)*i/n,size,size,color)
}
function glow(x,y,r,color){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#f1391600');box(x-r,y-r,r*2,r*2,g)
}
const rnd=i=>{let a=sin(i*171.761+21.47)*63464.53;return a-floor(a)};
function flame(x,y,scale=1){
 c.save();c.translate(round(x),round(y));c.scale(scale,scale);
 glow(0,-5,24,'#ff4808a6');
 for(let i=0;i<6;i++){
  let q=(t*2+i*.167)%1;
  box(sin(i+t*7)*2,-q*14,2,3,q>.6?'#ff5c15':'#ffb822')
 }
 poly('#ff7518',-4,0,-3,-7,0,-11+sin(t*14)*4,1,-4,3,-8,4,-1);
 poly('#fff395',-2,0,0,-8,2,-2,1,1);c.restore()
}
function scenery(s){
 const k=s.room-1, w=Math.max(W*1.18,H*1.78),h=w*.5625;
 box(0,0,W,H,'#57142b');
 if(bg.naturalWidth){
 c.save();if(k===1||k===2){c.translate(W,0);c.scale(-1,1)}
 c.drawImage(bg,round(-(w-W)*(.22+.58*camera/Math.max(1,s.width-W))),round((H-h)*.4),round(w),round(h));
 c.restore()
 }
 box(0,0,W,H,['#2c0b2326','#21125666','#ce521827','#24021655'][k]);
 c.save();c.translate(-round(camera*.47),ground);
 const stone=['#351530','#241836','#41212d','#240f23'][k];
 for(let i=-1;i<9;i++){
 let x=i*208+round(W*.63)-104+k*37;
 if(k===2 && i%2===0)continue;
 if(x<camera*.47-222||x>camera*.47+W+64)continue;
 c.save();c.translate(x,0);c.globalAlpha=.83;
 if(k!==2)for(let side of [-1,1]){
 c.save();c.scale(side,1);
 poly(stone,0,-H,105,-H,105,-209,69,-187,42,-165,25,-134,9,-55,0,0);
 for(let a=0;a<4;a++)line('#582538',18+a*3,-139-a*3,59+a*3,-180-a*3);
 c.restore();
 }
 if(k===2){poly(stone,-10,-98,-7,-106,1,-90,7,-98,10,-94,10,0,-10,0);c.beginPath();c.rect(-15,-85,30,85);c.clip()}
 box(-10,-H,20,H,stone);box(-6,-H,3,H,'#51223b');box(7,-H,2,H,'#713343');
 for(let j=0;j<5;j++){box(-14,-j*53-5,28,4,stone);box(-14,-j*53-6,28,1,'#883b44')}
 if(i%2===0){
 for(let j=0;j<50;j++){let yy=-151+sin(PI*j/50)*36;box(j*4,yy,4,2,stone);if(j%3===1)box(j*4+2,yy+2,1,5+rnd(j)*12,stone)}
 }
 for(let j=0;j<16;j++)box(-8+j,-110,1,53+rnd(j+125)*18-j,'#731326');
 box(-6,-109,1,55,'#aa3431');box(5,-109,1,47,'#aa3431');
 poly('#cb6041',0,-101,3,-92,0,-76,-3,-92);
 c.restore();
 }
 c.restore();
 const fog=c.createLinearGradient(0,ground-75,0,ground+5);fog.addColorStop(0,'#ed6d5f00');fog.addColorStop(1,['#ff9074b3','#c77aa1d5','#ffad53ca','#fd5045cc'][k]);box(0,ground-75,W,80,fog);
 c.save();c.translate(-round(camera*.78),ground);
 for(let j=0;j<85;j++){
 let x=j*21,y=-7-floor(rnd(j)*13);
 if(x<camera*.78-40||x>camera*.78+W+40)continue;
 box(x,y,19,25,'#341628');box(x-1,y-1,21,2,'#592235');
 if(j%3===0){line('#361226',x,y,x+7,y-17);line('#361226',x+2,y-10,x+10,y-7)}
 if(j%9===1){box(x+6,-44,6,45,'#291329');box(x+3,-48,12,6,ink);box(x+4,-41,10,2,'#87343a');flame(x+9,-49,.9)}
 }
 c.restore()
}
function masonry(x,y,w,base){
 c.save();c.beginPath();c.rect(x,y,w,base?H:40);c.clip();
 let palette=['#2b1929','#211421','#382032','#201521','#170f1e'];
 box(x,y,w,base?H:13,ink);
 for(let j=0;j<(base?12:2);j++){
 let by=y+j*8;
 for(let i=-1;i<w/21+1;i++){
 let bx=x+i*21+(j%2)*10, v=i+j*37+x;
 box(bx,by,20,7,palette[floor(rnd(v)*5)]);box(bx,by,20,1,j===0?'#ffb476':j===1?'#804659':'#462238');
 box(bx,by+1,1,6,'#5c3343');box(bx+1,by+1,18,1,j===0?'#b05a4b':'#372232');
 for(let z=0;z<4;z++)box(bx+2+rnd(v*z)*14,by+2+rnd(v+z)*4,1+rnd(z+v)*4,1,z===0?'#613344':ink)
 }
 }
 if(base){
 const g=c.createLinearGradient(0,y,0,y+45);g.addColorStop(0,'#07061100');g.addColorStop(1,'#08060f');box(x,y+4,w,H,g)
 }else{
 for(let j=0;j<w;j+=3){box(x+j,y+15,3,rnd(j+x)*8,ink);if(rnd(j)>.8)box(x+j,y+19,1,rnd(j)*20,'#2c1528')}
 poly(ink,x,y+13,x+19,y+13,x+9,y+30);poly(ink,x+w,y+13,x+w-19,y+13,x+w-9,y+30)
 }
 c.restore()
}
function gate(x,open){
 c.save();c.translate(round(x),0);
 if(open)glow(0,-35,64,'#ffbc50bf');
 poly(ink,-23,0,-23,-54,-15,-71,0,-83,15,-71,23,-54,23,0);
 poly(open?'#ff8639':'#321a29',-16,0,-16,-52,-10,-66,0,-74,10,-66,16,-52,16,0);
 for(let a of [-1,1]){
 box(a*20-5,-57,10,57,'#251522');box(a*20-2,-56,3,54,'#693441');
 box(a*20-7,-58,14,5,ink);box(a*20-6,-58,12,1,edge);box(a*20-6,-6,12,6,ink);
 line('#ad5d4a',a*18,-58,0,-78,2);
 }
 if(open){
 for(let j=-13;j<=13;j++)box(j,-62+Math.abs(j)*1.4+4*sin(t*4+j),1,69,Math.abs(j)<9?bone:'#ffbc61');
 glow(0,-21,37,'#fff3a3a0')
 }else{for(let j=-13;j<=13;j+=5)box(j,-55,2,55,ink);for(let j=0;j<2;j++)line('#934f4e',-19,-12-j*35,19,-47+j*35,2)}
 c.restore()
}
function blade(angle,len,enemy,fire){
 let metal=enemy?'#af8892':'#e8e3dc',light=fire?'#ff743a':bone;
 c.save();c.rotate(angle);
 box(-7,-1,11,3,ink);box(-7,-2,3,4,'#bf8053');
 poly(ink,1,-3,len-5,-3,len+2,0,len-5,3,1,3);
 poly(metal,3,-2,len-6,-2,len,0,len-6,2,3,2);
 box(4,0,len-9,2,enemy?'#763447':'#787988');
 box(4,-2,len-9,1,light);
 if(fire)box(4,0,len-6,1,'#ff4917');
 box(1,-6,2,12,'#592331');box(2,-5,1,10,'#ffc475');box(0,-1,4,3,'#cd783e');c.restore()
}
function armament(id,angle,len){
 if(id==='sword'){blade(angle,len,false,false);return}
 c.save();c.rotate(angle);
 if(id==='spear'){
  box(-14,-2,len+9,4,ink);box(-13,-1,len+7,2,'#994f39');box(-13,-1,len+7,1,'#edbe7f');
  for(let i=-12;i<13;i+=4)box(i,-1,2,2,'#763342');
  poly(ink,len-17,-5,len+2,0,len-17,5,len-14,0);
  poly('#bab6c7',len-15,-4,len,0,len-15,4,len-12,0);
  poly('#fff8df',len-15,-4,len,0,len-12,0);
  box(len-18,-3,3,6,'#d59955');
  poly('#da2031',len-18,2,len-21,7,len-26,5,len-33,9,len-28,3,len-23,4);
 }else if(id==='hammer'){
  box(-10,-2,len+6,5,ink);box(-9,-1,len+5,3,'#905135');box(-9,-1,len+5,1,'#efb866');
  for(let i=-5;i<len-13;i+=4)box(i,-1,2,3,'#57253a');
  box(-11,-3,4,6,'#bd844c');
  c.translate(len-6,0);
  poly(ink,-9,-11,7,-11,9,-9,6,0,9,9,7,11,-9,11,-10,8,-6,0,-10,-8);
  poly('#737895',-8,-9,7,-9,4,0,7,9,-8,9,-5,0);
  box(-6,-7,10,14,'#39374e');box(-8,-10,15,3,'#e3d5ad');box(-8,7,15,3,'#bc8051');
  box(-6,-7,2,14,'#986543');box(3,-7,2,14,'#986543');
  poly('#edaa64',-5,0,-1,-6,3,0,-1,6);poly('#ad2d2b',-3,0,-1,-4,1,0,-1,4);
  box(-1,-2,1,4,'#fff4a0');
 }else{
  box(-6,-1,10,3,ink);box(-6,-1,3,2,'#e6a464');
  poly(ink,0,-2,len-5,-4,len+2,-9,len-1,-1,len-7,3,0,3);
  poly('#c2c1db',1,-1,len-6,-3,len,-6,len-2,-1,len-7,2,1,2);
  poly('#fffde6',2,-1,len-6,-3,len,-6,len-7,0);
  box(1,-4,2,9,'#f1ae60');box(0,-1,4,3,'#a32d31');
 }
 c.restore()
}
function portrait(canvas,id){
 const old=c;c=canvas.getContext('2d');
 c.save();c.translate(36,36);
 c.strokeStyle='#a8744848';c.lineWidth=.7;
 for(const radius of [26,29]){c.beginPath();c.arc(0,0,radius,0,2*PI);c.stroke()}
 for(let i=0;i<16;i++){c.rotate(PI/8);box(0,-30,1,i%4?2:5,'#e5aa6277')}
 glow(0,0,30,'#ff4a202c');
 if(id==='twins'){
  c.save();c.translate(12,11);c.scale(-1.55,1.55);armament(id,-.78,23);c.restore()
 }
 c.translate(id==='spear'?-11:-14,id==='spear'?11:14);
 let size={sword:1.4,spear:1.03,hammer:1.42,twins:1.65}[id];
 c.scale(size,size);armament(id,-PI/4,{sword:31,spear:47,hammer:29,twins:23}[id]);c.restore();c=old
}
const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
const mix=(x,y,k)=>x+(y-x)*k;
function pose(u){
 const ground=surfaces.reduce((top,b)=>b.x<=u.x&&u.x<=b.x+b.w&&b.y<=u.y?Math.max(top,b.y):top,0);
 return Motion.sample(u,t,ground)
}
function trail(v,secondary=false){
 const arc=secondary?v.offArc:v.arc;
 if(arc<=.01)return;
 c.save();c.globalAlpha*=arc;
 c.translate(secondary?v.ox:v.hx,secondary?v.oy:v.hy);
 const angle=secondary?v.off:v.angle;
 if(v.trail==='thrust'){
  c.rotate(angle);let x=v.len;
  poly('#ffcd749c',x-52,-4,x+15,0,x-54,3);
  box(x-32,-1,45,2,bone);box(x-15,-4,21,1,'#ffc653');
 }else{
  const sign=secondary||v.reversed?-1:1;
  const radius=v.len+(v.trail==='crush'?3:2);
  c.rotate(angle);c.scale(1,sign);
  const colors=v.crit?['#a4e6ff91','#a6efffc4','#ffffff']:v.trail==='crush'?['#ff4d163b','#ff802e9a','#fff5b4']:['#ff742f52','#ffc464b8','#fff9da'];
  if(v.reversed&&!secondary)c.scale(1,.5);
  const sweep=secondary?1.74:v.trail==='crush'?1.68:2.15;
  for(let i=0;i<3;i++){
   c.beginPath();
   for(let j=0;j<=20;j++){
    const r=radius-(1-j/20)*3,a=-sweep*(1-j/20);
    c.lineTo(cos(a)*r,sin(a)*r)
   }
   for(let j=20;j>=0;j--){
    const r=radius-(1-j/20)*3-[11,5,2][i]*(j/20),a=-sweep*(1-j/20);
    c.lineTo(cos(a)*r,sin(a)*r)
   }
   c.fillStyle=colors[i];c.fill()
  }
 }
 c.restore()
}
function star(x,y,r,color){
 poly(color,x,y-r,x+1,y-1,x+r*.75,y,x+1,y+1,x,y+r,x-1,y+1,x-r*.75,y,x-1,y-1)
}
function signal(u){
 const open=Combat.canParry(u),ready=open&&(u.duration-u.elapsed<=Combat.parryWindow);
 const h=u.kind==='hound'?34:u.kind==='boss'?56:51;
 if(u.move==='leap'&&u.y>10)return;
 const col=ready?'#fffbd6':open?'#68efff':'#ff4d24';
 glow(0,-h,ready?22:14,open?'#3ce8ffbb':'#ff322bce');
 if(open){
  poly(col,-6,-h-4,0,-h-7,6,-h-4,5,-h+2,0,-h+7,-5,-h+2);
  poly('#153343',-4,-h-3,0,-h-5,4,-h-3,3,-h+1,0,-h+5,-3,-h+1);
  if(ready){star(0,-h,8,bone);box(-15,-h,8,1,bone);box(8,-h,8,1,bone)}
  else box(-1,-h-2,2,5,col)
 }else{
  poly(col,0,-h-7,6,-h,0,-h+7,-6,-h);box(-1,-h-4,2,5,bone);box(-1,-h+2,2,2,bone)
 }
}
function warning(x,r,q){
 box(x-r,-3,2*r,4,'#670e22');box(x-r*q,-3,r*2*q,3,'#ff6932');
 for(let a=-r;a<=r;a+=5){
  const height=2+q*10*rnd(a+Math.floor(t*18));
  box(x+a,-height-3,2,height,'#ff5c299a')
 }
 for(let side of [-1,1]){
  const edge=x+side*r;
  line('#ffcc72',edge,-2,edge,-10);line('#ffcc72',edge,-10,edge-side*4,-5)
 }
 glow(x,-2,r*1.3,'#ff422567')
}
function bossPose(u){
 const q=u.progress,attack=u.action==='attack',wind=u.action==='windup';
 const recovery=attack?smooth((q-.17)/.83):0;
 let angle=.42,hx=7,hy=-16;
 if(!wind&&!attack)return {angle,hx,hy};
 const ready=wind?smooth(q/.45):1,release=wind?smooth((q-.76)/.24):1;
 let start=[-2.64,0,-25],end=[.4,11,-18];
 switch(u.move){
  case 'leap':start=[-2.1,-1,-28];end=[.46,9,-16];break;
  case 'eruption':start=[-1.54,6,-30];end=[-1.60,7,-23];break;
  case 'slam':start=[-1.92,1,-30];end=[.55,8,-17];break;
  case 'lunge':start=[-.08,-7,-20];end=[-.02,14,-18];break;
  case 'combo':start=[-2.89,-1,-19];end=[.36,12,-17];break;
  case 'follow':start=[1.13,3,-14];end=[-1.35,11,-22];break
 }
 const values=[angle,hx,hy].map((n,i)=>mix(mix(mix(n,start[i],ready),end[i],release),n,recovery));
 if(wind&&u.move==='eruption'){
  glow(6,-54,30,'#ea2416a0');
  for(let i=0;i<14;i++){
   const a=t*3+PI*i/7;
   box(6+cos(a)*14,-54+sin(a)*14,2,2,'#ffd977')
  }
  star(6,-54,8,'#ffc464')
 }
 return {angle:values[0],hx:values[1],hy:values[2]}
}
function combatFX(e,shake){
 if(e.type==='pillar'){
  fx.push({column:true,x:e.x,y:e.y,r:Number(e.value)||18,life:.47});
  if(shake)shock=3
 }
 if(e.type==='parry'||e.type==='critical'){
  const crit=e.type==='critical',col=crit?'#ffe491':'#85f8ff';
  const x=e.x,y=e.y+(crit?25:21);
  if(shake)shock=crit?5:2;
  fx.push({burst:true,crit,x,y,life:.38,col});
  if(crit)fx.push({x,y:y+18,vx:0,vy:32,life:.85,col:'#ffe99a',text:'✦ '+e.value});
  for(let i=0;i<32;i++){
   const a=PI*i/16,v=44+Math.random()*110;
   fx.push({x,y,vx:cos(a)*v,vy:sin(a)*v+12,life:.13+Math.random()*.25,col:i%2?bone:col})
  }
 }
}
function burst(f){
 c.save();c.translate(round(f.x),-round(f.y));
 if(f.column){
  const q=1-f.life/.47,h=92*smooth(q/.21)*(1-smooth((q-.49)/.51));
  c.globalAlpha=1-smooth((q-.5)/.5);glow(0,-h*.4,48,'#fc3a0ed9');
  const rise=Math.floor(t*24);
  for(let j=-f.r;j<=f.r;j+=2){
   const edge=Math.abs(j/f.r);
   const size=h*(1-.55*edge)*(.69+.31*rnd(j+rise));
   box(j,-size,3,size,'#c11c1d');
   box(j,-size*.82,3,size*.82,'#ff5821');
   box(j,-size*.61,3,size*.61,'#ffb634');
   if(edge<.75)box(j,-size*.48,3,size*.48,'#fff6bd')
  }
  for(let i=0;i<19;i++){
   const level=(rnd(i+f.x)+q*1.25)%1;
   const x=(rnd(2*i+f.x)-.5)*f.r*2.45;
   box(x,-level*h*1.23,1+i%2,2+i%5,i%3?'#ffd665':'#ff7632')
  }
  box(-f.r,-3,f.r*2,3,'#fff8c5');
 }else{
  const q=1-f.life/.38;
  c.globalAlpha=1-q;glow(0,0,44,f.crit?'#ff9517bd':'#60ebffbf');star(0,0,33*(1-q),bone);
  c.strokeStyle=f.col;c.lineWidth=2;c.beginPath();c.arc(0,0,7+q*33,0,PI*2);c.stroke();
  if(f.crit){poly(bone,-60,27,0,-3,58,-28,1,2);poly('#ffbd56',-44,-26,2,-2,45,24,-2,1)}
 }
 c.restore()
}
function mage(u){
 const q=u.progress, charge=u.action==='windup', bob=round(1.5*sin(t*4));
 c.save();c.translate(0,bob);
 poly(ink,-10,-2,-6,-19,-10,-25,-6,-29,-8,-38,0,-43,8,-34,7,-25,11,-18,7,-11,13,-1,3,-4,0,-1,-4,-5,-14,-1);
 poly('#442358',-10,-4,-4,-22,4,-23,9,-4,3,-7,1,-3,-3,-8);
 poly('#8d5399',-5,-24,4,-23,1,-15,-4,-9);
 poly('#764584',-8,-27,-4,-37,0,-41,7,-33,8,-24,-1,-19);
 poly('#190e2b',-4,-27,1,-36,7,-30,6,-24,2,-22);
 box(2,-30,5,2,'#dfb0ff');box(3,-30,3,1,'#fff');
 line('#cf85e6',-8,-26,1,-20);line('#cf85e6',0,-20,8,-24);
 poly('#e8b462',-2,-20,0,-23,3,-20,0,-16);
 line('#271533',-2,-20,8,-22,5);box(6,-21,5,3,'#d09ec9');
 box(10,-29,2,28,'#45263a');box(10,-27,1,25,'#d2a15e');
 poly('#e1ac6c',7,-31,11,-28,15,-31,11,-24);
 glow(11,-32,9,'#c878ffdf');poly('#d38aff',8,-32,11,-37,14,-32,11,-28);
 if(charge){
  glow(11,-21,9+q*19,'#b347ffed');
  for(let i=0;i<8;i++){let a=t*5+i*PI/4;box(10+cos(a)*(14-q*8),-21+sin(a)*(14-q*8),2,2,'#f3c2ff')}
  box(9,-23,5,5,bone)
 }
 c.restore()
}
function projectile(b){
 c.save();c.translate(round(b.x),-round(b.y));c.rotate(Math.atan2(-b.vy,b.vx));
 glow(0,0,15,'#c85bffed');
 poly('#842de6',-23,0,-6,-4,2,-4,6,0,2,4,-6,4);
 poly('#edbaff',-16,0,-3,-3,3,-2,5,0,3,2,-3,3);
 box(-3,-1,7,2,'#fffdf9');
 for(let j=1;j<=4;j++)box(-5*j,round(sin(18*t+j)*5),2,1,'#f1bdff');c.restore()
}

function wolf(u,walk){
 const wind=u.action==='windup', atk=u.action==='attack';
 c.translate(0,wind?4:atk?-3:0);
 for(let i of [-1,1]){
 let x=i*8;line(ink,x,-9,x+walk*i,-3,4);box(x+walk*i,-3,6,3,ink);
 }
 poly(ink,-9,-10,-23,-22,-17,-12,-22,-15,-15,-6,3,-5,12,-7,20,-11,13,-17,9,-24,7,-18,1,-21,1,-17,-8,-16);
 poly('#683247',-15,-17,-7,-13,6,-16,-4,-10,-8,-11);
 poly('#cc4737',-4,-19,7,-17,1,-15,-9,-14);
 box(11,-14,4,2,'#ff6c26');box(14,-11,2,3,bone);box(18,-11,1,2,bone)
}
function unit(u){
 const hero=u.kind==='hero',boss=u.kind==='boss',brute=u.kind==='brute',a=u.action,q=Math.min(1,u.progress||0),wind=a==='windup',atk=a==='attack'||a==='heavy',roll=a==='roll',run=a==='run',dead=a==='dead'||u.hp<=0;
 if(dead&&q>=1)return;
 let scale=boss?1.86:brute?1.28:1, walk=run?round(sin(t*15)*5):1;
 c.save();c.translate(round(u.x),-round(u.y));c.scale(u.dir*scale,scale);
 if(u.grounded)box(-11,-1,23,2,'#110811aa');
 if(u.enraged){glow(0,-23,45,'#ff4b1c82');for(let j=0;j<12;j++)box(-14+rnd(j)*26,-(t*27+j*7)%50,1,2,'#ffb14a')}
 if(dead){c.globalAlpha=1-q;c.rotate(q*1.5)}
 if(roll){c.translate(0,-10);c.rotate(q*PI*2);c.scale(.84,.64);c.translate(0,15);c.globalAlpha=.75}
 if(a==='hurt')c.rotate(-.24);
 if(a==='stagger'){
  const h=u.kind==='hound'?28:boss?52:42;
  for(let i=0;i<3;i++){
    const a=t*5+2*PI*i/3;star(cos(a)*10,-h+sin(a)*3,3,'#ffea8d')
  }
  box(-12,-h-8,24,2,ink);box(-12,-h-8,24*(1-q),2,'#77f6ff');
  c.rotate(.31);c.scale(1,.77)
 }
 if(boss&&wind&&u.move==='leap'&&q<.24)c.scale(1,1-.25*sin(q/.24*PI));
 if(hero&&u.invuln>0&&!roll&&a!=='riposte'&&floor(t*17)%2)c.globalAlpha=.55;
 const lit=u.flash>0, armor=lit?bone:hero?'#a9aabb':boss?'#bf895c':'#735666', sheen=lit?'#fff':hero?'#fff4dc':boss?'#ffd984':'#da9e83', dark=hero?'#414159':'#43293b', cloth=hero?red:boss?'#501031':'#36213a';
 if(u.kind==='hound'){wolf(u,walk)}else if(u.kind==='mage'){mage(u)}else{
 const v=hero?pose(u):null;
 if(hero){
  c.save();c.beginPath();c.rect(-100,-150,200,150);c.clip();
  if(a==='plunge'){for(let i=0;i<9;i++)box(-10+i*3,-39-rnd(i)*26,1,5+q*20,'#ffd486a0')}
  if(a==='parry'&&u.elapsed<=Combat.parryWindow){
   glow(14,-20,27,'#64ebffb3');
   c.strokeStyle='#bafaff';c.lineWidth=2;c.beginPath();c.arc(-1,-19,24,-1.06,1.06);c.stroke();
   star(23,-19,5,bone)
  }
  if(u.weapon==='twins'&&a!=='heal'&&a!=='roll'){
   c.save();c.translate(v.lean,v.crouch);
   trail(v,true);
   line(ink,3,-21,v.ox,v.oy,4);line(armor,3,-21,v.ox,v.oy,2);
   c.translate(v.ox,v.oy);armament('twins',v.off,20);c.restore()
  }
 }
 for(let side of [-1,1]){
 const f=side*4+walk*side+(hero?side*Math.abs(v.lean)*.46:0),leg=side===1?armor:dark,lift=run?round(Math.max(0,cos(t*15)*side*4)):0;
 line(ink,side*2-2,-15,f-2,-5-lift,5);box(f-3,-6-lift,6,6,ink);box(f+1,-3-lift,5,3,ink);
 box(f-2,-8-lift,4,5,leg);box(f,-7-lift,1,4,sheen);box(f-1,-3-lift,5,1,armor)
 }
 const breathing=run?Math.abs(walk)*.4:sin(t*3)*.6;
 c.translate(hero?v.lean+(run?2:0):atk?2:0,round(breathing+(wind?2:0)+(hero?v.crouch:0)));
 if(hero||boss){
 for(let i=0;i<26;i++){
 let f=i/26,yy=round(-26+f*(run?-1:8)+sin(t*5-f*6)*f*3),length=round((1-f)*(run?9:18)+rnd(i)*3);
 box(-i-3,yy,1,length,boss?'#44102a':'#7f1027');box(-i-3,yy,1,Math.max(1,length*.56),cloth);box(-i-3,yy,1,1,boss?'#be5838':'#ff4630');
 if(i<22)box(-i-3,yy+length+2,1,1+sin(i)*2,cloth)
 }
 }
 poly(ink,-8,-25,0,-28,8,-24,6,-16,9,-10,-8,-10,-6,-17);
 poly(dark,-6,-22,0,-25,7,-22,4,-16,0,-14,-5,-17);
 poly(armor,-3,-23,6,-24,4,-18,0,-16);
 box(0,-21,5,1,sheen);box(-5,-15,11,2,'#703b32');box(1,-15,3,2,'#efb25e');
 poly(dark,-4,-13,4,-13,7,-9,-6,-9);box(-5,-11,11,1,armor);
 poly(ink,-6,-26,-5,-33,0,-38,6,-33,7,-26,3,-23,-4,-24);
 poly(armor,-5,-31,0,-36,5,-32,6,-27,2,-24,-4,-27);
 poly(dark,-5,-31,0,-34,0,-26,-4,-27);
 line(sheen,0,-36,5,-31);box(0,-32,1,6,sheen);box(1,-31,6,2,ink);
 box(3,-30,3,1,hero?'#fff4b2':'#ff4619');box(3,-28,1,3,ink);box(5,-28,1,2,ink);
 if(boss||brute){
 for(let side of [-1,1])poly(sheen,side*3,-33,side*9,-39,side*7,-33,side*4,-30);
 if(boss){poly('#efb452',-6,-34,-4,-41,-1,-36,1,-46,3,-36,6,-40,5,-33);glow(4,-30,11,'#ff2b1799')}
 }
 if(!hero&&!boss){box(-3,-37,3,5,cloth);poly('#aa2a32',-1,-36,-10,-39,-15,-34,-8,-36,-2,-34)}
 box(-6,-26,12,3,cloth);box(-5,-26,9,1,hero?'#ff563b':'#b85446');
 poly(ink,-11,-19,-9,-24,-4,-25,0,-21,-2,-18,-9,-16);
 poly(armor,-10,-20,-8,-23,-4,-24,-1,-21,-3,-19);
 box(-8,-23,5,1,sheen);box(-9,-19,7,1,dark);
 if(hero){
  const {hx,hy,angle,len}=v;
  trail(v);
  if((u.weapon==='hammer'||u.weapon==='spear'||u.weapon==='sword'&&a==='heavy')&&a!=='heal'){
   const gx=hx-7*cos(angle),gy=hy-7*sin(angle);
   line(ink,2,-21,gx-1,gy,4);line(armor,3,-21,gx,gy,2);
   box(gx-2,gy-1,4,3,sheen)
  }
  if(a==='heal'){glow(2,-20,24,'#fff75a90');box(6,-31,4,6,'#ff9c35')}
  const ex=(hx-6)/2-2,ey=(hy-20)/2+3;
  line(ink,-6,-20,ex,ey,4);line(ink,ex,ey,hx-1,hy,4);
  line(armor,-5,-20,ex,ey,2);line(armor,ex,ey,hx,hy,2);
  c.translate(round(hx),round(hy));
  if(a!=='heal')armament(u.weapon,angle,len);
  box(-2,-1,4,4,dark);box(-2,-2,4,2,sheen);c.restore()
 }else{
 let angle=run?.34:.42,hx=7,hy=-16;
 if(boss){({angle,hx,hy}=bossPose(u));
 if(atk&&q<.22&&u.move!=='eruption'){
   const up=u.move==='follow';
   trail({arc:1-q/.22,hx,hy,angle,len:29,reversed:up,trail:u.move==='lunge'?'thrust':'cut'})
 }
 }else if(wind){
 const windup=smooth(q/.72),release=smooth((q-.78)/.22);
 angle=mix(mix(.42,-2.64,windup),u.move==='lunge'?-.08:.4,release);
 hy=mix(-16-9*windup,-18,release);hx=mix(7-7*windup,11,release)
 }
 else if(roll){angle=-2.8;hx=1;hy=-14}
 else if(atk){
 const recovery=smooth((q-.23)/.77);
 angle=mix(u.move==='lunge'?-.08:.4,.42,recovery);
 hx=mix(11,7,recovery);hy=mix(-18,-16,recovery);
 if(q<=.17){
 c.save();c.globalAlpha*=1-smooth(q/.17);c.beginPath();
 c.arc(3,-15,35,-1.94,.55);c.arc(1,-14,30,.55,-1.94,true);c.closePath();c.fillStyle='#ff633a';c.fill();c.restore()
 }
 }
 if(a==='heal'){hx=6;hy=-27;glow(2,-20,24,'#fff75a90');box(6,-31,4,6,'#ff9c35')}
 if(a==='stagger'){angle=.025;hx=2;hy=-16}
 line(ink,-6,-20,hx-1,hy,4);line(armor,-5,-20,hx,hy,2);
 c.save();c.translate(round(hx),round(hy));if(a!=='heal')blade(angle,brute?32:27,true,wind||u.enraged);box(-2,-1,4,4,dark);box(-2,-2,4,2,sheen);c.restore()
 }
 }
 if(wind)signal(u);
 c.restore();
 if(!hero&&!boss&&!dead&&u.hp<u.maxHp){
 let y=-u.y-(u.kind==='hound'?27:42*scale);box(u.x-12,y,25,3,ink);box(u.x-11,y+1,23*u.hp/u.maxHp,1,'#ff653c')
 }
}
function effects(events,shake){
 for(const e of events){
 combatFX(e,shake);
 if(e.type==='impact'){
  if(shake)shock=5;
  fx.push({ring:true,x:e.x,y:e.y,life:.36,r:e.value});
  for(let i=-30;i<=30;i++)fx.push({x:e.x+i*.4,y:e.y+1,vx:i*7,vy:Math.random()*99,life:.18+Math.random()*.24,col:i%3?'#ff872b':'#fff2aa'})
 }
 if(e.type==='swing' && ['slam','leap'].includes(e.value)){
   if(shake)shock=4;
   for(let i=-38;i<=38;i++)fx.push({x:e.x+i*1.6,y:e.y+1,vx:i*1.45,vy:Math.random()*57,life:.14+Math.random()*.28,col:i%3?'#ff7134':'#ffe994'})
 }
 let hit=['hit','hurt','kill'].includes(e.type),heal=e.type==='heal';
 if(!hit&&!heal&&!['jump','roll','phase2'].includes(e.type))continue;
 if(shake&&hit)shock=e.type==='hurt'?4:2;
 const n=hit?18:heal?22:9;
 for(let i=0;i<n;i++)fx.push({x:e.x,y:e.y+(hit?13:1),vx:(Math.random()-.5)*(hit?116:50),vy:Math.random()*80,life:.2+Math.random()*.34,col:heal?'#fff59b':hit?(i%3?'#ff923c':bone):'#c09787'});
 if(hit&&Number(e.value)>0)fx.push({x:e.x,y:e.y+35,vx:0,vy:25,life:.6,col:e.type==='hurt'?'#ff7759':bone,text:String(e.value)})
 }
}
function frame(s,dt){
 if(!cv.width||Math.abs(cv.clientWidth/cv.clientHeight-W/H)>.02)resize();
 t=s.time;surfaces=s.platforms;const p=s.player;
 const target=Math.max(0,Math.min(p.x-W*.42,s.width-W));
 if(lastRoom!==s.room||t<.05){lastRoom=s.room;camera=target;fx=[];shock=0}
 camera+=(target-camera)*Math.min(1,dt*6);
 scenery(s);
 c.save();c.translate(-round(camera)+round(sin(t*171)*shock),ground+round(cos(t*187)*shock));shock*=.81;
 gate(s.exitX,s.cleared);
 const start=floor(camera/21)*21;
 for(let i=start;i<start+W+42;i+=7){
 let a=rnd(i);if(a>.65){line(ink,i,0,i-1,-a*6);line('#59243b',i-1,-2,i+3,-5)}
 if(a>.96){box(i,-12,2,12,ink);box(i-4,-10,10,2,ink)}
 }
 for(const a of s.platforms)masonry(a.x,-a.y,a.w,false);
 masonry(0,0,s.width,true);
 for(let i=0;i<s.width;i+=41){box(i,15,5,2,'#4f293a');box(i+1,17,3,12,ink)}
 for(const e of s.enemies){
 if(e.action==='windup'&&e.move==='eruption'){
 for(const x of e.zones)warning(x,e.range,e.progress)
 }else if(e.action==='windup'&&e.move==='leap'){
 warning(e.aimX,e.range,e.progress)
 }else if(e.action==='windup'&&e.move==='cast'){
 const x=e.x+10*e.dir,y=e.y+21;
 for(let i=0;i<40;i++){
 const f=i/40;
 box(mix(x,e.aimX,f),-mix(y,e.aimY,f),2,1,f<e.progress?'#fce2ff':'#b87ddb')
 }
 const size=10-6*e.progress;
 for(let side of [-1,1]){
 box(e.aimX+side*size,-e.aimY-2,1,5,'#ffe1ff');box(e.aimX-2,-e.aimY+side*size,5,1,'#ffe1ff')
 }
 }else if(e.action==='windup'){
 let range=e.range||39;
 const both=e.move==='slam',width=both?range*2:range,x=both?e.x-range:e.dir===1?e.x:e.x-range;
 if(both)warning(e.x,e.range,e.progress);
 else{
  box(x,-e.y-2,width,2,'#163446');box(e.dir===1?x:e.x-width*e.progress,-e.y-2,width*e.progress,2,'#8cf6ff')
 }
 }
 if(e.x>camera-100&&e.x<camera+W+100)unit(e)
 }
 for(const b of s.projectiles)projectile(b);
 unit(p);
 for(const f of fx){f.life-=dt;
 if(f.burst||f.column){burst(f);continue}
 if(f.ring){
  const q=1-Math.max(0,f.life/.36),r=f.r*(1-(1-q)**3);
  c.save();c.globalAlpha=1-q;
  glow(f.x,-f.y,28,'#ffb344e3');
  for(const side of [-1,1]){
   const x=f.x+r*side;
   poly('#ff7b29ce',f.x,-f.y,x,-f.y-2,x+side*4,-f.y-17,x-side*7,-f.y-7,x-side*8,-f.y-12,x-side*20,-f.y-3);
   line('#ffe9a4',f.x,-f.y-1,x,-f.y-2,2);
   line('#ffdf7e',x,-f.y-1,x+side*4,-f.y-13,2)
  }
  c.restore();continue
 }
 f.x+=f.vx*dt;f.y+=f.vy*dt; c.globalAlpha=Math.min(1,Math.max(0,f.life*5));
 if(f.text){c.fillStyle=f.col;c.font='bold 10px Georgia';c.strokeStyle=ink;c.lineWidth=2;c.strokeText(f.text,f.x,-f.y);c.fillText(f.text,f.x,-f.y)}
 else{f.vy-=125*dt;box(f.x,-f.y,2,1,f.col)}
 }
 c.globalAlpha=1;fx=fx.filter(f=>f.life>0);
 c.restore();
 for(let i=0;i<58;i++){
 const y=(rnd(i+29)*H+H-t*(5+i%6)*.8%H)%H;
 box((rnd(i+18)*W+t*3+sin(t+i)*3)%W,y,i%5?1:2,1,i%3?'#ff995a99':'#ffdc94cc')
 }
}
return {resize,frame,effects,portrait};
})();
