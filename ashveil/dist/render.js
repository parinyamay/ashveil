'use strict';
const Art=(()=>{
const cv=document.querySelector('#world'); let c=cv.getContext('2d',{alpha:false});
const bg=new Image();bg.src='keep.png';
const round=Math.round, sin=Math.sin, cos=Math.cos, PI=Math.PI, floor=Math.floor;
const ink='#100c1a', edge='#ffbc75', red='#c31e32', bone='#fff1c5';
let surfaces=[], W=480, H=270, ground=213, camera=0, lift=0, lastRoom=0, terrain=null, fx=[], shock=0,t=0;
function resize(){
 const ratio=cv.clientWidth/cv.clientHeight;
 W=Math.max(248,Math.min(520,round(270*ratio)));H=round(W/ratio);
 ground=round(H*.79);terrain=null;cv.width=W;cv.height=H;c.imageSmoothingEnabled=false;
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
 const k=["ramparts","cloister","bridge","throne"].indexOf(s.node.biome), w=Math.max(W*1.18,H*1.78),h=w*.5625;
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
 for(let j=0;j<Math.ceil((s.width+W)/21);j++){
 let x=j*21,y=-7-floor(rnd(j)*13);
 if(x<camera*.78-40||x>camera*.78+W+40)continue;
 box(x,y,19,25,'#341628');box(x-1,y-1,21,2,'#592235');
 if(j%3===0){line('#361226',x,y,x+7,y-17);line('#361226',x+2,y-10,x+10,y-7)}
 if(j%9===1){box(x+6,-44,6,45,'#291329');box(x+3,-48,12,6,ink);box(x+4,-41,10,2,'#87343a');flame(x+9,-49,.9)}
 }
 c.restore()
}
function masonry(x,y,w,base,theme){
 c.save();c.beginPath();c.rect(x,y,w,base?H:40);c.clip();
 let palette=['#2b1929','#211421','#382032','#201521','#170f1e'];
 if(theme)palette=[theme[0],theme[3],theme[4],theme[3],theme[4]];
 box(x,y,w,base?H:13,ink);
 for(let j=0;j<(base?12:2);j++){
 let by=y+j*8;
 for(let i=-1;i<w/21+1;i++){
 let bx=x+i*21+(j%2)*10, v=i+j*37+x;
 box(bx,by,20,7,palette[floor(rnd(v)*5)]);box(bx,by,20,1,theme?(j===0?theme[7]:j===1?theme[5]:theme[3]):j===0?'#ffb476':j===1?'#804659':'#462238');
 box(bx,by+1,1,6,theme?theme[5]:'#5c3343');box(bx+1,by+1,18,1,theme?theme[5]:j===0?'#b05a4b':'#372232');
 for(let z=0;z<4;z++)box(bx+2+rnd(v*z)*14,by+2+rnd(v+z)*4,1+rnd(z+v)*4,1,z===0?(theme?theme[5]:'#613344'):ink)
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
// Memory objects share the same gold diamond. Their shape and palette remain
// readable on the dark foreground even before a localized prompt is in range.
function crystal(x,y,col){
 glow(x,y,15,col+'9c');
 poly(col,x-5,y,x,y-9,x+5,y,x,y+8);
 poly('#fff7cc',x-3,y,x,y-7,x+1,y+3);
 poly('#66354e',x+1,y,x+4,y,x,y+6)
}
function npc(kind,near){
 if(Sprites.loaded(kind)){
  if(kind==='elara')glow(0,-29,37,'#73eef14d');
  if(kind==='mordren')glow(26,-16,22,'#ff69289c');
  if(kind==='nyra')glow(-13,-41,15,'#b15affa0');
  Sprites.draw(c,{kind,action:near?'greet':'idle'},t);
  return
 }
 // A compact procedural version stays visible during download or a failed image request.
 const spirit=kind==='elara',smith=kind==='mordren';
 const robe=spirit?'#85c7d3':'#725d92',light=spirit?'#f6ffff':'#e9b383',bob=round(sin(t*2.9)*(spirit?2:.65));
 if(smith){
  // A broad blacksmith in a studded apron, beside his forge.
  box(12,-10,14,10,ink);box(15,-16,8,7,'#51373c');
  poly(ink,7,-18,38,-18,28,-13,11,-13);box(9,-18,27,2,'#ffdd90');glow(25,-19,23,'#ff570698');
  box(-8,-12,6,12,ink);box(3,-12,6,12,ink);
  c.translate(0,bob);
  poly(ink,-13,-25,-6,-31,7,-30,14,-23,8,-7,-9,-7);
  poly('#9b543b',-6,-27,6,-27,7,-10,-7,-10);box(-8,-15,16,3,'#42222e');
  for(let d of [-1,1]){
   box(d*10-3,-24,6,10,'#b96946');box(d*10-4,-27,8,5,'#695269');box(d*10-3,-27,6,1,edge);
   box(d*10-3,-17,6,5,'#42232e');box(d*5,-26,2,10,'#e89256')
  }
  box(-6,-37,12,11,ink);box(-5,-36,10,6,'#d89363');box(-4,-38,7,2,'#ffca84');
  box(-6,-34,12,2,'#542233');box(-5,-34,2,1,bone);box(0,-34,2,1,bone);
  poly('#d3bac3',-6,-31,1,-30,6,-32,4,-25,-3,-20,-7,-27);box(-4,-29,2,6,bone);
  c.translate(-11,-14);c.rotate(-.38+.1*sin(t*2));box(-1,-16,3,21,'#ad6540');box(-7,-18,15,8,ink);box(-6,-17,13,5,'#8c7890');box(-6,-17,13,1,edge);return
 }
 if(spirit){
  glow(0,-22,40,'#69e4ff94');c.globalAlpha=.92;
  for(let i=0;i<9;i++)box(sin(t*1.5+i)*14,-(i*9+t*12)%54,1,2,'#b5faff')
 }else{
  box(-15,-40,2,40,'#d29a5f');crystal(-14,-40,'#ad8cde')
 }
 c.translate(0,spirit?bob-6:0);
 poly(ink,-12,0,-7,-17,-9,-25,-4,-30,5,-30,9,-21,7,-16,13,0);
 poly(robe,-10,-2,-5,-19,2,-24,6,-18,11,-2,5,-4,-1,-1,-3,-4);
 poly(spirit?'#d3fcfc':'#392a54',-7,-3,-4,-21,1,-24,4,-14,1,-3,-2,-11);
 box(-6,-35+bob,12,11,ink);box(-5,-33+bob,9,7,spirit?'#f2cbad':'#976553');box(-5,-31+bob,2,1,ink);box(-1,-31+bob,1,1,ink);
 if(spirit){
  poly(light,-8,-28,-6,-37,1,-40,7,-35,9,-25,14+sin(t*3)*2,-15,6,-18,1,-32,-3,-35);
  poly('#b52a41',-8,-25,5,-26,16,-21,22,-24+sin(t*4)*3,17,-18,4,-23,-7,-22);
  poly('#ffca66',-6,-36,-7,-41,-3,-38,0,-43,3,-38,6,-40,5,-36)
 }else{
  poly('#342447',-9,-26,-7,-36,0,-43,8,-35,10,-21,4,-24,3,-30,-2,-34);
  line(light,-8,-28,-1,-36);line(light,0,-36,7,-28);
  line(light,-7,-24,2,-15);line(light,2,-15,7,-24);box(1,-16,2,4,bone)
 }
}
function prop(o,training,near){
 const k=o.kind,used=o.used;
 if(used&&['secret','fragment'].includes(k))return;
 c.save();c.translate(round(o.x),-round(o.y));
 if(k==='gate')gate(0,true);
 else if(k==='elara'||k==='nyra'||k==='mordren')npc(k,near);
 else if(k==='beacon'){
  box(-15,-4,30,4,ink);box(-9,-21,18,16,'#522b3a');box(-5,-21,4,16,'#ce8252');
  box(-14,-23,28,6,ink);box(-12,-22,24,2,edge);
  if(used){glow(0,-28,56,'#ff6625bd');flame(0,-24,2.3)}
  else{glow(0,-32,26,'#56cffc66');star(0,-33+sin(t*4)*2,5,'#9eeeff')}
 }
 else if(k==='fire'||k==='rest'){
  // Keep the hearth visible behind the initial spawn.
  if(k==='fire')c.translate(-16,0);
  box(-19,-5,38,5,ink);box(-15,-9,30,5,'#583040');
  for(let i=-3;i<=3;i++){box(i*5-3,-7+Math.abs(i),5,4,'#865053');box(i*5-3,-7+Math.abs(i),4,1,edge)}
  if(!used){
   glow(0,-12,75+5*sin(4*t),'#ff5512a3');
   for(let i=-1;i<=1;i++)flame(i*11,-8,i?1.55:3.35);
   for(let j=0;j<20;j++){let f=(t*.34+rnd(j))%1;box((rnd(j+8)-.5)*33+sin(6*f+j)*3,-7-59*f,1,2,'#ffcd6e')}
   c.translate(-5,-42);blade(1.44,32,false,true)
  }
 }else if(k==='training'){
  for(let d of [-1,1]){line(ink,0,-12,d*10,0,3);line('#985738',0,-13,d*10,-2)}
  box(-2,-43,5,39,ink);box(-1,-43,2,36,'#d98b54');box(-15,-29,32,3,'#985738');
  for(let j=0;j<4;j++){c.beginPath();c.arc(0,-25,11-j*3,0,PI*2);c.fillStyle=j%2?'#aa3543':'#ffe2ac';c.fill()}
  if(training)glow(0,-24,21,'#63faffb8')
 }else if(k==='shrine'){
  for(let i=0;i<4;i++){box(-18+i*4,-5-i*5,36-i*8,5,ink);box(-17+i*4,-5-i*5,34-i*8,1,'#da9165')}
  for(let d of [-1,1]){
   poly('#563348',d*6,-14,d*15,-38,d*18,-44,d*15,-22,d*9,-10);
   line(edge,d*7,-13,d*15,-38)
  }
  if(!used){crystal(0,-32+2*sin(t*3),'#77f9ff');star(0,-48,3,bone)}
 }else if(k==='chest'){
  box(-14,-12,28,12,ink);box(-12,-10,24,8,'#94482d');
  box(-13,-12,26,1,edge);box(-10,-11,2,10,'#db933a');box(8,-11,2,10,'#db933a');
  c.save();c.translate(-13,-12);if(used)c.rotate(-1.2);
  poly(ink,-1,0,0,-6,4,-9,21,-9,26,-5,27,0);box(2,-6,22,5,'#b36a2d');box(4,-8,18,2,edge);
  box(3,-6,2,6,edge);box(21,-6,2,6,edge);c.restore();
  if(!used){box(-3,-14,6,6,'#ffd05c');box(-1,-13,2,3,ink);glow(0,-15,23,'#ffbd3099');star(8,-22+sin(4*t),4,bone)}
 }else if(k==='fragment')crystal(0,-17+sin(t*4)*3,'#ffe483');
 else if(k==='secret'){
  poly(ink,-12,0,-12,-26,0,-40,12,-26,12,0);
  for(const d of [-1,1]){line('#70c5cd',d*10,-1,d*10,-25);line('#70c5cd',d*10,-25,0,-36)}
  for(let j=0;j<16;j++)box(7*sin(j*3+t),-(j*4+t*13)%29,1,2,'#80f8fc');glow(0,-14,20,'#42b0d699')
 }
 c.restore()
}
function pool(x,y,w,poison){
 const glowColor=poison?'#92ea4f5c':'#78ddff55',deep=poison?'#487d29':'#20597e',rim=poison?'#beff69':'#7fdbff';
 box(x,y-5,w,9,deep);box(x,y+4,w,7,glowColor);
 for(let j=0;j<w;j+=3){
  const H=round(5+sin(j*.17+t*4)+sin(j*.065-t*2)*2);
  box(x+j,y-H,3,H+2,deep);box(x+j,y-H,3,1,rim);
  if(j%12===0){
   box(x+j,y-2+sin(t*4+j)*2,5,1,glowColor);
   if(poison)box(x+j,y-6-(t*11+j*3)%14,2,2,rim)
  }
 }
}
function hazard(a){
 const x=a.x+a.w/2,y=-a.y;
 if(a.kind!=='bell'){pool(a.x,y,a.w,a.kind==='poison');return}
 box(a.x,y+1,a.w,2,'#ac5439');
 for(let j=3;j<a.w;j+=10)box(a.x+j,y+3,3,2,'#edb763');
 if(a.active){
  glow(x,y-6,a.w*.69,'#ff6c1bd6');
  for(let i=0;i<a.w;i+=3){
   const h=19+6*sin(t*18+i*.09);box(a.x+i,y-h,3,h,'#ff721467');box(a.x+i,y-h,3,2,'#fff4ab')
  }
 }else if(a.timer<.9)warning(x,a.w/2,1-a.timer/.9)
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
let player;
function aura(u){
 if(prefs.telegraph===1||!u.hp)return;
 const gold=u.action==='stagger';
 if(!gold&&(u.action!=='windup'||u.move==='mend'))return;
 const open=Combat.canParry(u),eta=Combat.impactIn(u,player);
 const ready=!gold&&eta<=Combat.parryWindow+1e-8;
 const flare=ready&&u.warningAt!=null&&u.elapsed-u.warningAt<.065&&!prefs.reduceFlash;
 const base=gold?'#ffd161':open?(prefs.colorblind?'#50baff':'#42efff'):(prefs.colorblind?'#ff852d':'#fa294e');
 const opacity=(gold?.91:ready?1:.4+.55*u.progress)*prefs.aura/100;
 c.save();c.globalAlpha*=opacity;
 const x=gold?0:u.kind==='hound'?12:9,y=u.kind==='hound'?-14:-24;
 glow(x,y,ready?26:16,base+'9a');
 if(!gold&&!open)for(let j=0;j<7;j++){
  const r=(1-u.progress)*21+4;
  box(x+r*cos(j*3+t*4),y+r*sin(j*3+t*4),1,2,base)
 }

 c.restore();
 return {opacity,width:ready&&!prefs.reduceFlash?2:1,color:flare&&open?'#eeffff':base}
}
function signal(u){
 const open=Combat.canParry(u),ready=open&&Combat.impactIn(u,player)<=Combat.parryWindow+1e-8;
 const h=u.kind==='hound'?34:u.kind==='keeper'?58:u.kind==='boss'?56:54;
 if(u.move==='leap'&&u.y>10)return;
 const col=ready?'#fffbd6':open?'#68efff':'#ff4d24';
 glow(0,-h,ready?22:14,open?'#3ce8ffbb':'#ff322bce');
 if(open){
  poly(col,-6,-h-4,0,-h-7,6,-h-4,5,-h+2,0,-h+7,-5,-h+2);
  poly('#153343',-4,-h-3,0,-h-5,4,-h-3,3,-h+1,0,-h+5,-3,-h+1);
  if(ready&&!prefs.reduceFlash&&u.warningAt!=null&&u.elapsed-u.warningAt<.065){star(0,-h,8,bone);box(-15,-h,8,1,bone);box(8,-h,8,1,bone)}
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
 if(b.kind==='poison'){
  c.save();c.globalAlpha=Math.min(1,b.life*5);pool(b.x-b.r,-b.y,b.r*2,true);c.restore();return
 }
 if(b.kind==='wave'){
  c.save();c.translate(round(b.x),-round(b.y));c.scale(Math.sign(b.vx),1);
  glow(0,0,24,'#ff9437ad');
  for(let j=0;j<3;j++){
   const x=6-j*6;
   poly(j?edge:bone,x-9,-13,x,-5,x,6,x-8,12,x-4,3,x-4,-5)
  }
  box(-17,11,23,1,bone);c.restore();return
 }
 if(b.kind==='arrow'){
  c.save();c.translate(round(b.x),-round(b.y));c.rotate(Math.atan2(-b.vy,b.vx));
  glow(0,0,10,'#ff702ba6');box(-21,-1,20,3,ink);box(-20,0,21,1,edge);
  poly(bone,4,0,-3,-3,-3,3);poly('#ff762b',-16,0,-23,-3,-20,0,-23,3);c.restore();return
 }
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
function archer(u){
 const wind=u.action==='windup',q=wind?u.progress:0;
 const tilt=wind?Math.atan2(u.y+21-u.aimY,(u.aimX-u.x)*u.dir):.32;
 // Hollow hood and a sheaf of broken shafts.
 for(let i=0;i<3;i++){line(ink,-5,-14,-15+i*3,-32-i*3,2);box(-15+i*3,-33-i*3,2,4,'#e8a578')}
 box(-9,-11,4,11,ink);box(3,-9,5,9,ink);box(6,-3,4,3,ink);
 poly(ink,-11,-7,-7,-19,-10,-28,-3,-40,5,-38,10,-28,6,-24,8,-17,11,-7);
 poly('#644453',-8,-9,-3,-24,6,-23,3,-16,8,-9);
 poly('#a45e3f',-9,-26,-3,-38,4,-37,8,-32,2,-33,-2,-26);
 box(2,-30,5,1,'#fff8a2');line('#da8b53',-7,-25,0,-21,2);
 c.save();c.translate(9,-21);c.rotate(tilt);
 line(ink,-9,-1,4,-1,4);box(-6,0,10,2,'#b68f69');
 const draw=round(-q*12);
 for(let d of [-1,1]){
  line('#ffc46c',4,0,4,d*7,2);line('#cd844e',4,d*7,-3,d*14,2);
  line('#ffeace',-3,d*14,draw-3,0)
 }
 if(wind){
  box(draw-5,0,24,1,edge);poly(bone,draw+23,0,draw+16,-3,draw+16,3);
  glow(draw+19,0,6+6*q,'#ff743ccb');box(draw-5,-1,3,4,'#dbb28a')
 }
 c.restore()
}
function revenant(u){
 const ghost=u.kind==='wraith',rot=u.kind==='cultist',wind=u.action==='windup';
 const hi=ghost?'#affbff':rot?'#d2fa84':'#ffd989',shade=ghost?'#4e9aab':rot?'#708637':'#ac4938',body=ghost?'#184056':rot?'#384b2d':'#632338';
 const bob=round(sin(4*t)*1.3);
 c.save();c.translate(0,ghost?bob-4:bob);
 if(ghost){
  glow(1,-20,28,'#72ebf75c');c.globalAlpha*=.85;
  for(let i=0;i<7;i++){
   const h=(t*27+i*5)%36;box(-18+10*sin(t*3+i),-h,1,6,hi+'cc')
  }
 }
 poly(ink,-14,0,-8,-14,-12,-21,-8,-25,-8,-32,0,-42,9,-34,8,-25,12,-20,7,-15,11,-2,3,-4,0,0,-5,-4);
 poly(body,-10,-3,-6,-24,3,-23,10,-4,0,-8,-3,-2,-4,-10);
 poly(shade,-9,-28,-6,-34,0,-40,7,-34,2,-36,-2,-32,-3,-26,4,-22,-6,-23);
 line(hi,-8,-23,2,-18);line(hi,2,-18,8,-23);box(1,-31,6,2,hi);
 for(let i=0;i<3;i++)box(i*2,-28,1,2+i,shade);
 if(ghost){
  for(let j=0;j<5;j++)poly(body,-4,-18,-9-j*3,-16+j*5+sin(t*4+j)*3,2,-10+j);
  const strike=u.action==='attack',q=wind?u.progress:strike?1:0;
  c.translate(6,-18);c.rotate(wind?-2*smooth(q)+2.5*smooth((q-.8)*5):.55);
  poly(hi,0,-2,17,-3,28,-11,21,-1,9,2,0,2);box(3,-4,2,9,shade);
  if(strike&&u.progress<.28)glow(18,0,22,'#b2fdff9c')
 }else if(rot){
  for(let i=0;i<5;i++)box(-11+rnd(i)*6,-32+i*3,3,3,i%2?shade:hi);
  const y=-14-(wind?u.progress*12:0);
  line(ink,0,-18,11,y,4);box(9,y,5,3,shade);glow(12,y-3,wind?19:8,'#b3ff419d');
  poly(hi,8,y-3,10,y-8,10,y-11,14,y-11,14,y-8,16,y-3,14,y-1,10,y-1);box(10,y-6,4,4,'#79aa26')
 }else{
  poly('#eaa63d',-7,-35,0,-47,8,-34,1,-37);box(0,-43,1,5,bone);
  const raised=wind&&u.move==='mend';
  c.translate(11,raised?-32:-16);if(raised)glow(0,0,23,'#ffdd6daa');
  box(-1,-9,2,12,edge);poly(hi,-7,5,-4,0,-3,-4,3,-4,4,0,7,5);
  box(-5,3,11,1,'#a04932');box(-1,5,3,2,bone);
  if(wind&&!raised)blade(-2.1+2.5*smooth((u.progress-.73)/.27),22,true,true)
 }
 c.restore()
}
function shield(wind,q){
 c.save();c.translate(wind?11+5*q:12,-18);
 poly(ink,-6,-10,1,-14,9,-10,10,5,3,15,-6,9);
 poly('#cd9e57',-5,-9,1,-12,7,-9,8,5,3,13,-4,8);
 poly('#294960',-3,-8,1,-10,6,-8,6,4,3,10,-2,7);
 box(1,-10,2,19,'#7698a7');box(-3,-3,10,2,'#d1a966');box(0,-4,4,5,bone);
 c.restore()
}
function keeper(u,walk){
 const wind=u.action==='windup',attack=u.action==='attack',q=u.progress,rage=u.enraged;
 const shade=rage?'#7b1730':'#4c3445',gold=u.flash>0?bone:rage?'#ff9840':'#da9850',hi=rage?'#fff59b':'#ffdd91';
 const beat=round(sin(t*3)*.65),ready=wind?smooth(q/.48):attack?1:0;
 const cast=['wave','resonance','debris'].includes(u.move),charge=u.move==='charge',heavy=['slam','double','repeat'].includes(u.move);
 const release=wind?smooth((q-(u.move==='delayed'?.9:.77))/(u.move==='delayed'?.1:.23)):attack?1:0;
 const recovery=attack?smooth((q-.18)/.82):0;
 const pose=(rest,raised,struck)=>mix(mix(mix(rest,raised,ready),struck,release),rest,recovery);
 const angle=charge?pose(.45,-.17,.02):cast?pose(.45,-1.62,-1.55):heavy?pose(.45,-1.98,.63):pose(.45,-2.81,.27);
 const hx=pose(6,charge?-5:cast?9:0,cast?10:11),hy=pose(-16,charge?-18:cast?-30:-27,cast?-28:-18);
 if(rage){
  for(let j=0;j<12;j++){
   const a=j*PI/6+t*.5;
   line('#ffbf55',cos(a)*12,-34+sin(a)*12,cos(a)*15,-34+sin(a)*15)
  }
 }
 for(let d of [-1,1]){
  const x=d*(5+walk*.55);line(ink,d*3,-17,x-2,-6,6);box(x-3,-7,8,7,ink);box(x-2,-6,5,3,shade);box(x-2,-6,5,1,gold)
 }
 c.translate(0,beat);
 // Pilgrim's vestments, chained pauldrons, an eyeless bronze reliquary.
 for(let j=0;j<7;j++){
  const x=-15+j*4;poly(ink,x,-27,x-3+sin(t*3+j)*2,-4+rnd(j)*3,x+6,-8,x+6,-25);
  line(j%2?shade:'#72202d',x+1,-22,x,-6,2)
 }
 poly(ink,-14,-25,-7,-32,6,-32,14,-25,7,-16,10,-9,-9,-9,-6,-17);
 poly(shade,-9,-24,0,-29,10,-25,5,-15,0,-11,-7,-16);
 for(let j=0;j<3;j++){line(gold,-7,-25+j*3,1,-20+j*3);line(gold,1,-20+j*3,8,-25+j*3)}
 poly('#a72a2e',-3,-16,5,-16,7,-3,1,-7,-3,-2);box(0,-15,1,9,gold);
 for(const d of [-1,1]){
  c.save();c.scale(d,1);poly(ink,4,-30,10,-32,17,-27,15,-20,6,-21);
  poly(gold,5,-29,10,-30,16,-26,14,-22,8,-23);
  poly('#624042',7,-28,11,-29,15,-26,14,-24,9,-25);
  box(9,-29,4,1,hi);box(13,-25,1,5,gold);c.restore()
 }
 poly(ink,-9,-28,-6,-40,0,-46,6,-41,9,-28);
 poly(gold,-7,-30,-4,-40,0,-44,5,-39,7,-30);
 poly('#57303a',-5,-31,-3,-39,0,-42,1,-30);
 box(-8,-31,17,2,hi);box(-6,-36,14,3,ink);box(1,-35,6,1,rage?'#fffeb4':'#ff5929');box(3,-39,1,11,hi);
 for(let d of [-1,1]){line(gold,d*4,-38,d*8,-44,2);line(hi,d*8,-44,d*7,-47)}
 if(rage)glow(2,-35,13,'#ff6617ab');
 if(attack&&!cast&&q<.24)trail({arc:1-q/.24,hx,hy,angle,len:29,trail:charge?'thrust':'crush'});
 line(ink,-10,-23,hx-2,hy,5);line(gold,-9,-22,hx,hy,2);
 c.save();c.translate(round(hx),round(hy));c.rotate(angle);
 box(-10,-2,34,4,ink);box(-9,-1,31,2,'#a26137');box(-10,-2,3,4,hi);
 for(let j=-6;j<19;j+=4)box(j,-1,1,3,gold);
 box(-2,-2,4,4,'#704738');box(-2,-2,4,1,hi);
 c.translate(21,0);
 if(wind||rage)glow(0,0,wind?10+q*16:16,rage?'#ff4515ba':'#ffae32aa');
 poly(ink,-11,8,-7,1,-6,-7,-3,-10,3,-10,7,-7,8,1,12,8);
 poly(gold,-9,6,-5,0,-4,-6,0,-8,5,-5,6,1,10,6);
 poly('#673234',-6,5,-3,-5,1,-7,4,-5,6,5);
 box(-5,-5,11,1,hi);box(-7,1,15,1,gold);box(-10,6,21,2,hi);box(-2,8,5,3,gold);
 poly(hi,-2,-2,0,-5,2,-2,0,2);if(rage){line('#fffec3',-4,0,0,3);line('#fffec3',0,3,-3,6)}
 c.restore()
}
// Keep the earlier procedural characters available while a sheet is loading.
function unit(u){
 if(!Sprites.loaded(u.kind))return fallbackUnit(u);
 const k=u.kind,a=u.action,q=Math.min(1,u.progress||0),hero=k==='hero';
 const boss=k==='keeper'||k==='boss',dead=a==='dead'||!u.hp;
 if(dead&&q>=1)return;
 const scale=k==='boss'?1.72:k==='keeper'?1.65:k==='warden'?1.3:k==='brute'?1.37:k==='knight'?1.13:1;
 const head=k==='hound'?29:boss?57:k==='mage'?55:49;
 c.save();c.translate(round(u.x),-round(u.y));c.scale(u.dir*scale,scale);
 if(u.grounded)box(-12,-1,25,2,'#110811af');
 if(dead)c.globalAlpha*=1-smooth(q);
 if(u.enraged){
  glow(0,-31,45,'#ff4b1c90');
  for(let j=0;j<14;j++)box(-17+rnd(j)*31,-(t*27+j*7)%53,1,2,'#ffb14a')
 }
 if(k==='wraith')glow(0,-24,26,'#69f5de52');
 if(k==='mage')glow(13,-40,a==='windup'?12+q*13:10,'#d67bffd1');
 if(u.elite&&!dead){glow(0,-23,30,'#ffb30572');star(-15,-39,5,'#ffe677')}
 if(hero){
  if(a==='roll')c.globalAlpha*=.78;
  else if(u.invuln>0&&a!=='riposte'&&floor(t*17)%2)c.globalAlpha*=.55;
  if(a==='plunge')for(let i=0;i<9;i++)box(-10+i*3,-39-rnd(i)*26,1,5+q*20,'#ffd486a0');
  if(a==='parry'&&u.elapsed<=Combat.parryWindow){
   glow(14,-20,27,'#64ebffb3');
   c.strokeStyle='#bafaff';c.lineWidth=2;c.beginPath();c.arc(-1,-19,24,-1.06,1.06);c.stroke();star(23,-19,5,bone)
  }
  if(a==='heal')glow(5,-24,25,'#fcff84a8');
  c.save();c.beginPath();c.rect(-100,-150,200,151);c.clip();
  if(a!=='attack'&&a!=='heavy'){
   const v=pose(u);c.translate(v.lean,v.crouch);trail(v);
   if(u.weapon==='twins')trail(v,true);
  }
  c.restore()
 }else if(a==='attack'&&q<.22&&!['arrow','mend','cast','poison','eruption','resonance','debris','wave'].includes(u.move)){
  const thrust=u.move==='lunge'||u.move==='charge';
  trail({arc:1-q/.22,hx:10,hy:-18,angle:thrust?0:.32,len:k==='hound'?17:boss?32:27,reversed:u.move==='follow',trail:thrust?'thrust':'cut'})
 }
 Sprites.draw(c,u,t,hero?null:aura(u));
 if(u.training){box(-6,-27,10,3,'#2aacb5');box(-4,-27,4,1,bone)}
 if(a==='stagger'){
  for(let i=0;i<3;i++){const r=t*5+2*PI*i/3;star(cos(r)*10,-head+sin(r)*3,3,'#ffea8d')}
  box(-12,-head-8,24,2,ink);box(-12,-head-8,24*(1-q),2,'#ffd161')
 }
 if(a==='windup'&&u.move!=='mend'){
  c.save();if(k==='mage'||k==='acolyte'||k==='warden')c.translate(0,-7);signal(u);c.restore()
 }
 c.restore();
 if(!hero&&!boss&&!dead&&u.hp<u.maxHp){
  const barY=-u.y-round((head-3)*scale);
  box(u.x-12,barY,25,3,ink);box(u.x-11,barY+1,23*u.hp/u.maxHp,1,'#ff653c')
 }
}
function fallbackUnit(u){
 const hero=u.kind==='hero',boss=u.kind==='boss',brute=u.kind==='brute',a=u.action,q=Math.min(1,u.progress||0),wind=a==='windup',atk=a==='attack'||a==='heavy',roll=a==='roll',run=a==='run',dead=a==='dead'||u.hp<=0;
 if(dead&&q>=1)return;
 let scale=boss?1.86:u.kind==='keeper'?1.74:u.kind==='warden'?1.39:u.kind==='knight'?1.15:brute?1.28:1, walk=run?round(sin(t*15)*5):1;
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
  box(-12,-h-8,24,2,ink);box(-12,-h-8,24*(1-q),2,'#ffd161');
  c.rotate(.31);c.scale(1,.77)
 }
 if(boss&&wind&&u.move==='leap'&&q<.24)c.scale(1,1-.25*sin(q/.24*PI));
 if(hero&&u.invuln>0&&!roll&&a!=='riposte'&&floor(t*17)%2)c.globalAlpha=.55;
 const lit=u.flash>0, armor=lit?bone:hero?'#a9aabb':boss?'#bf895c':'#735666', sheen=lit?'#fff':hero?'#fff4dc':boss?'#ffd984':'#da9e83', dark=hero?'#414159':'#43293b', cloth=hero?red:boss?'#501031':'#36213a';
 if(u.elite&&!dead){glow(0,-23,30,'#ffb30572');star(-13,-38,5,'#ffe677')}
 if(u.kind==='keeper'){keeper(u,walk)}
 else if(u.kind==='archer'){archer(u)}
 else if(['cultist','wraith','acolyte'].includes(u.kind)){revenant(u)}
 else if(u.kind==='hound'){wolf(u,walk)}else if(u.kind==='mage'){mage(u)}else{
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
 if(u.kind==='warden'){
  poly(ink,-9,-24,-7,-38,-4,-41,5,-41,8,-37,10,-24);
  for(let j=-6;j<9;j+=3)box(j,-38,1,12,'#9c8791');
  box(-7,-38,15,2,'#e5b77e');box(-8,-27,17,2,'#e5b77e');box(1,-32,6,1,'#ff4c22')
 }else if(!hero&&!boss){box(-3,-37,3,5,cloth);poly('#aa2a32',-1,-36,-10,-39,-15,-34,-8,-36,-2,-34)}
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
 c.save();c.translate(round(hx),round(hy));if(u.kind==='warden')armament('hammer',angle,35);else if(a!=='heal')blade(angle,brute?32:27,true,wind||u.enraged);box(-2,-1,4,4,dark);box(-2,-2,4,2,sheen);c.restore()
 }
 }
 if(u.kind==='knight')shield(wind,q);
 if(u.training){box(-5,-27,10,3,'#2aacb5');box(-3,-27,4,1,bone)}
 if(wind&&u.move!=='mend'){
  if(u.kind==='keeper')c.translate(-5,-5);
  signal(u)
 }
 c.restore();
 if(!hero&&!boss&&u.kind!=='keeper'&&!dead&&u.hp<u.maxHp){
 let y=-u.y-(u.kind==='hound'?27:42*scale);box(u.x-12,y,25,3,ink);box(u.x-11,y+1,23*u.hp/u.maxHp,1,'#ff653c')
 }
}
function effects(events,shake){
 const debris=events.some(e=>e.type==='bell'&&e.value==='debris');
 for(const e of events){
 if(debris&&e.type==='pillar'){
  for(let j=0;j<19;j++)fx.push({x:e.x+(rnd(e.x+j)*2-1)*e.value,y:rnd(j)*50,vx:(rnd(j*2)-.5)*45,vy:20+75*rnd(e.x+j),life:.2+.3*rnd(j),rock:true,col:j%2?'#8f5642':edge});
  if(shake)shock=4;continue
 }
 combatFX(e,shake);
 if(['bell','wave','mend','poison','block'].includes(e.type)){
  const col={bell:'#ffc568',wave:'#fff0b0',mend:'#ffff96',poison:'#beff68',block:'#88e6ff'}[e.type];
  const y=e.y+(e.type==='poison'?1:20);
  for(let j=0;j<16;j++)fx.push({x:e.x,y,vx:cos(j*PI/8)*75,vy:sin(j*PI/8)*42+33,life:.4,col});
  if(e.type==='mend'&&e.value)fx.push({x:e.x,y:y+22,vx:0,vy:29,life:.6,col,text:'+'+e.value});
  if(e.type==='bell')fx.push({sound:true,x:e.x,y,life:.42,r:e.value==='resonance'?106:54,col})
 }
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
 if(shake&&hit)shock=Math.min(5,Math.max(shock,e.type==='hurt'?4:({twins:1,spear:1.5,sword:2,hammer:3.5})[player?.weapon]||2));
 const n=hit?18:heal?22:9;
 for(let i=0;i<n;i++)fx.push({x:e.x,y:e.y+(hit?13:1),vx:(Math.random()-.5)*(hit?116:50),vy:Math.random()*80,life:.2+Math.random()*.34,col:heal?'#fff59b':hit?(i%3?'#ff923c':bone):'#c09787'});
 if(hit&&Number(e.value)>0)fx.push({x:e.x,y:e.y+35,vx:0,vy:25,life:.6,col:e.type==='hurt'?'#ff7759':bone,text:String(e.value)})
 }
}
function telegraph(e){
 if(e.action!=='windup')return;
 const q=e.progress,range=e.range||39,m=e.move;
 if(m==='eruption'||m==='debris'){
  for(const x of e.zones){
   warning(x,range,q);
   if(m!=='debris')continue;
   box(x-range,-ground,2*range,ground,'#ef6a252b');
   for(let j=0;j<8;j++){
    const y=-ground+(ground-11)*q*q*(.55+.43*rnd(j+x)),u=x+range*(rnd(x-j*7)*1.6-.8);
    box(u,y-22,2,24,'#feaa513d');box(u-2,y-4,5,6,'#361c2a');box(u-2,y,5,2,edge)
   }
  }
  return
 }
 if(m==='leap'){warning(e.aimX,range,q);return}
 if(m==='poison'){
  c.save();c.translate(0,-e.aimY);warning(e.aimX,range,q);
  for(let j=0;j<6;j++)box(e.aimX-26+j*10,-11-(j*3+12*t)%9,2,3,'#ccff86');
  c.restore();return
 }
 if(m==='cast'||m==='arrow'||m==='mend'){
  const x=e.x+10*e.dir,y=e.y+21,heal=m==='mend',hot=heal?'#fff49a':m==='arrow'?'#ffdf92':'#fce2ff';
  for(let i=0;i<40;i++){
   const f=i/40;
   box(mix(x,e.aimX,f),-mix(y,e.aimY,f)-(heal?sin(f*PI)*12:0),2,1,f<q?hot:heal?'#eba737':'#b87ddb')
  }
  if(heal){
   box(e.aimX-5,-e.aimY,11,3,hot);box(e.aimX-1,-e.aimY-4,3,11,hot)
  }else{
   const size=10-6*q;
   for(const side of [-1,1]){
    box(e.aimX+side*size,-e.aimY-2,1,5,hot);box(e.aimX-2,-e.aimY+side*size,5,1,hot)
   }
  }
  return
 }
 if(m==='wave'){
  for(let d of [-1,1])for(let j=0;j<4;j++){
   const k=(q*1.2+j*.25)%1,X=e.x+d*(19+82*k);
   line('#ff9354',X,-3,X+d*5,-11,2);line('#ffdc80',X+d*5,-11,X,-18,2)
  }
  warning(e.x,range,q);return
 }
 if(['slam','double','repeat','resonance'].includes(m)){
  c.save();c.translate(0,-e.y);warning(e.x,range,q);
  if(m==='resonance'){
   box(e.x-range,-112,range*2,112,'#ff521923');
   for(let d of [-1,1]){
    const x=e.x+d*range;
    box(x,-112,2,112,'#ffb0409a');
    for(let j=0;j<20;j++)box(x-d*rnd(j)*range,-(j*11+t*77)%110,1,5,'#ffb443aa')
   }
   c.strokeStyle='#ffb556';c.lineWidth=1;
   for(let j=0;j<3;j++){c.beginPath();c.arc(e.x,-26,range*(1-(q+j/3)%1),0,PI*2);c.stroke()}
  }
  if(m==='double'||m==='repeat')for(let j=1;j<=2;j++)star(e.x+e.dir*(31+j*9),-17,5,m==='repeat'&&j===1?'#843a2a':bone);
  c.restore();return
 }
 const charge=m==='charge',origin=charge?e.aimX:e.x,x=e.dir===1?origin:origin-range;
 if(charge)for(let u=0;u<Math.abs(e.fromX-e.aimX);u+=8){
  const pos=e.fromX+e.dir*u;box(pos,-3,4,2,'#6ce7ff');box(pos,-6,1,2,'#a6f8ff')
 }
 if(!prefs.telegraph)return;
 box(x,-e.y-2,range,2,'#163446');box(e.dir===1?x:origin-range*q,-e.y-2,range*q,2,'#8cf6ff')
}
// Platforms are immutable for a room. Cache mortar, grass and platform
// silhouettes together rather than repainting thousands of bricks per frame.
function buildTerrain(s,theme){
 const image=document.createElement('canvas'),previous=c;
 image.width=s.width;image.height=H;c=image.getContext('2d');c.translate(0,ground);

 for(let i=0;i<s.width;i+=7){
 let a=rnd(i);if(a>.65){line(ink,i,0,i-1,-a*6);line('#59243b',i-1,-2,i+3,-5)}
 if(a>.96){box(i,-12,2,12,ink);box(i-4,-10,10,2,ink)}
 }
 for(const a of s.platforms)masonry(a.x,-a.y,a.w,false,theme);
 masonry(0,0,s.width,true,theme);
 for(let i=0;i<s.width;i+=41){box(i,15,5,2,theme?theme[5]:'#4f293a');box(i+1,17,3,12,ink)}
 c=previous;return image
}
function frame(s,dt){
 player=s.player;
 if(fx.length>240)fx.splice(0,fx.length-240);
 if(!cv.width||Math.abs(cv.clientWidth/cv.clientHeight-W/H)>.02)resize();
 const hub=s.node.biome==='hub',theme=s.mode==='story'&&Scenery.themes[s.node.biome];
 t=hub?t+dt:s.time;surfaces=s.platforms;const p=s.player;
 const target=Math.max(0,Math.min(p.x-W*.42,s.width-W));
 if(lastRoom!==s.platforms){lastRoom=s.platforms;terrain=null;camera=target;lift=0;fx=[];shock=0}
 camera+=(target-camera)*Math.min(1,dt*6);
 // Follow the upper ledges on wide screens, keeping the hero below the HUD.
 const climb=s.mode==='story' ? Math.max(0,p.y+52+H*.18-ground) : 0;
 lift+=(climb-lift)*Math.min(1,dt*10);
 if(theme)Scenery.draw(c,s,W,H,ground,camera,t);else scenery(s);
 c.save();c.translate(-round(camera)+round(sin(t*171)*shock),ground+round(lift)+round(cos(t*187)*shock));shock*=.81;
 if(!hub&&!s.node.boss)gate(s.exitX,World.open(s));
 for(const o of s.objects||[])if(o.x>camera-65&&o.x<camera+W+65)prop(o,s.training,Math.abs(o.x-p.x)<62);
 if(!terrain)terrain=buildTerrain(s,theme);
 c.drawImage(terrain,0,-ground);
 for(const a of s.hazards||[])if(a.x<=camera+W&&a.x+a.w>=camera)hazard(a);
 for(const e of s.enemies){
 telegraph(e);
 if(e.action==='windup'&&(e.x<camera||e.x>camera+W)){
  const side=e.x<camera?-1:1,x=side<0?6:W-6,y=-Math.min(ground*.58,e.y+30);
  poly(Combat.canParry(e)?'#7afaff':'#ff633c',x,y,x-side*9,y-6,x-side*9,y+6)
 }
 if(e.x>camera-100&&e.x<camera+W+100){if(e.ambush&&!e.alerted){box(e.x-5,-10,3,1,red);box(e.x+1,-10,3,1,red)}else unit(e)}
 }
 for(const b of s.projectiles)projectile(b);
 unit(p);
 for(const f of fx){f.life-=dt;
 if(f.burst||f.column){burst(f);continue}
 if(f.sound){
  const q=1-f.life/.42;
  c.save();c.globalAlpha=Math.max(0,1-q);c.strokeStyle=f.col;c.lineWidth=2;
  c.beginPath();c.arc(f.x,-f.y,f.r*q,0,2*PI);c.stroke();c.restore();continue
 }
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
 else{f.vy-=(f.rock?480:125)*dt;box(f.x,-f.y,f.rock?4:2,f.rock?4:1,f.col)}
 }
 c.globalAlpha=1;fx=fx.filter(f=>f.life>0);
 c.restore();
 for(let i=0;i<58;i++){
 const y=(rnd(i+29)*H+H-t*(5+i%6)*.8%H)%H;
 box((rnd(i+18)*W+t*3+sin(t+i)*3)%W,y,i%5?1:2,1,theme?theme[7]+(i%3?'99':'dd'):i%3?'#ff995a99':'#ffdc94cc')
 }
}
function screen(x,y){return {x:(x-round(camera))*cv.clientWidth/W,y:(ground+round(lift)-y)*cv.clientHeight/H}}
return {resize,frame,effects,portrait,screen};
})();
