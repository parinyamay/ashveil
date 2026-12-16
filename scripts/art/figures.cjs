const {ink,bone,gold,R,A,cos,sin}=require('./pixels.cjs');
const Motion=require('../../ashveil/dist/motion.js');
const tau=Math.PI*2;
const mix=(a,b,q)=>a+(b-a)*q;
const ease=n=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n)};
// Dark metal, shadow, midtone, lit edge, specular, cloth and lamp.
const palettes={
 hero:'242139 44405c 827f99 bdbbcd fff4db 74132a c22034 ff583d fff4a8',
 boss:'2e1629 542639 8e4c3a ca8753 ffe19b 380f29 741833 b43a3d ff4718',
 keeper:'29172b 623142 8a4d37 d5833f ffd989 4e1227 9a2235 dc4530 ff661a',
 guard:'2b1a2b 4b3040 74515b b18077 f8c8a0 461329 8c2535 d74036 ff721b',
 warden:'231827 443444 63596b 95818c e2c1a1 431626 7b2331 b03831 ff6a17',
 knight:'1d1b33 383752 575677 948a98 eac297 4d1425 97212a f15536 ff6112',
 brute:'231726 3d2b39 654451 916257 ecc291 4e1529 7d1f2f d14737 ff6017'
};
function metal(k,rage){
 const [a,b,c,d,e,r,s,h,v]=palettes[k].split(' ');
 return {a,b,c,d,e,r,s,h,v:rage?'fff59a':v};
}
const helmet=[
 '......XX.....','....XXedXX...','...XbcdeddX..','..XabcddeedX.',
 '.XabbccddcddX','.XabcbcddeeeX','XabbabXXXXXvX','XabbabcXvvvXX',
 'XaaabbcdXXXX.','.XXaabdcXdXX.','..XabbdcXcX..','...XXbbccXX..','.....XXXX....'
];
const chest=[
 '....XXXXXXXXX....','..XXaaabccdeXX...','.XabbbccdddedcX..',
 'XabccbcccdddccX..','XaabccbbccdcbX...','.XabbbbccbbbX....',
 '..XaaabbbccX.....','..XbaaaabbcX.....','..XbbbbbcccX.....',
 '.XXddddccccXX....','.XaaaaaaGGabX....','.XbbaaaXGGXaX....',
 '.XabbbbccccddX...','XabbaaabbbbccdX..','XabbbaaaaaabbbX..',
 'XXaaXXXXXXXaaXX..','..XX.......XX....'
];
const shoulder=[
 '....XXXXX....','..XXdeeedXX..','.XbcdddcbbbX.','XbcccbbbaaacX',
 'XccbbbaaaabXX','XdbbaaabbcGX.','XGabbbcdGXX..','.XXGGGXX.....',
 '..XbbbcX.....','...XXXX......'
];
const cage=[
 '......XXX......','.....XGXGX.....','.....XGXGX.....','..XXXXXXXXXXX..',
 '.XGGddGdddGGGX.','XbbXbbXbbXbbbdX','XGcdccdccdccGGX','XbXdXXdXXdXXcGX',
 'XbXdXXdXXdXXcbX','XbXdXXdvvdvvcdX','XbXdXXdXXdXXcbX','XbXdXXdXXdXXcbX',
 'XbXdXXdXXdXXcbX','XbcdccdccdcccdX','XGGddGGdddGGGGX','.XXXXXXXXXXXXX.'
];
const shield=[
 '........XX.......','......XXWGXX.....','....XXGGbbGGXX...','..XXGGccbdccGGXX.',
 'XXGGddccbdccccGGX','XGdcccccbdcccccGX','XGdcbcccbdccbbbGX','XGdcbcccbdccbbbGX',
 'XGdccbccbdcbbbbGX','XGdccccGGGGbbbbGX','XGGGGGGGWWGGGGGGX','XGdaabbGWWGbbbbGX',
 'XGcaaabGGGGbbabGX','XGcaaabbGdbbaabGX','XGcaabbbGdbbaabGX','XGcaabbbGdbbaabGX',
 'XGcaabbbGdbbaabGX','.XGaaabbGdbaabGX.','.XGcaabbGdbaabGX.','..XGaaabGdbabGX..',
 '...XGcaaGdabGX...','....XGcaGdbGX....','.....XGcGdGX.....','......XGGGX......',
 '.......XGX.......','........X........'
];
function legs(b,p,q,run,lean,bend,air=0,stride=0){
 const {line,box,dot}=b;
 for(const side of [1,-1]){
  const step=run?sin(q*tau)*side:0,lift=run?Math.max(0,cos(q*tau)*side)*5:0;
  // Plant the leading foot before contact, then let the back foot catch up.
  const fx=R(side*(4+(stride?2*stride:A(lean)*.5))+step*6-air*4);
  const fy=R(-lift-air*(side<0?6:1)-(side===1?3:1)*sin(stride*Math.PI));
  const kx=R((fx+lean)/2+2+bend*.55+air*4),ky=R(-8+fy*.56+bend*.45);
  const col=side===1?p.b:p.c;
  line(lean+side*2,-14+bend,kx,ky,ink,6);line(kx,ky,fx,fy-3,ink,5);
  line(lean+side*2,-14+bend,kx,ky,col,4);line(kx,ky,fx,fy-3,p.a,3);
  line(kx+1,ky,fx+1,fy-3,col,2);box(kx-2,ky-1,5,2,p.b);
  box(kx,ky-1,3,1,p.d);dot(kx+2,ky,p.e);
  box(fx-2,fy-4,5,4,ink);box(fx-2,fy-3,8,3,ink);box(fx-1,fy-3,4,2,col);
  box(fx+2,fy-2,3,1,p.d);dot(fx-1,fy-4,p.d);
 }
}
function cape(b,p,x,y,t,run,large=false,lift=0){
 const n=large?32:27;
 for(let i=n;i>=0;i--){
  const f=i/n,wave=sin(t*2-i*.29)*1.8+sin(t-i*.33)*1.8;
  const top=y+f*(run?-1:large?12:8)+wave*f-lift*Math.min(1,f*2);
  const deep=(large?26:21)*(1-f**1.65)*(run?.65:1);
  const h=Math.max(1,R(deep+f*(sin(i*1.4)*3+cos(i*2.27)*2)));
  b.box(x-i,top-1,1,h+2,ink);b.box(x-i,top,1,h,p.r);
  b.box(x-i,top,1,Math.max(1,h*(.6+sin(i*.32+t)*.22)),p.s);
  b.box(x-i,top,1,1+(i%8<4?1:0),p.h);
  if(i>8&&i%6<3)b.dot(x-i,top+h+2+sin(i)*2,p.s);
  if(large&&i%5===1)b.dot(x-i,top+3,gold);
 }
}
function arm(b,p,x,y,hx,hy){
 const ex=R((x+hx)*.5-1),ey=R((y+hy)*.5+Math.min(6,Math.max(1,6-A(hx-x)*.19)));
 for(const [col,w] of [[ink,6],[p.b,4],[p.c,2]]){
  b.line(x,y,ex,ey,col,w);b.line(ex,ey,hx,hy,col,w);
 }
 b.line(ex,ey-2,hx-1,hy-2,p.d);b.box(ex-2,ey-1,4,2,p.a);b.dot(ex+1,ey-1,gold);
}
function weapon(b,p,id,x,y,a,len,fire){
 const {l,d,p:fill}=b.local(x,y,a);
 const hammer=id==='hammer',bell=id==='bell',spear=id==='spear',twins=id==='twins',axe=id==='cleaver';
 const end=hammer||bell||spear?len-6:4;
 l(spear?-14:-8,0,end,0,ink,4);l(spear?-13:-7,0,end,0,'915337',2);l(-6,-1,end,-1,'df9954');
 l(-7,-1,-7,1,gold,2);
 if(bell){
  fill(ink,10,-5,14,-9,23,-10,28,-13,30,-12,30,12,28,13,23,10,14,9,10,5);
  fill('7b3830',11,-4,15,-8,24,-9,28,-11,28,11,24,9,15,8,11,4);
  fill('b96532',12,-4,16,-8,25,-9,27,-10,27,-3,14,-1);
  for(const i of [14,17,25,28]){const r=i===28?11:i===25?9:7;l(i,-r,i,r,gold);l(i,-r,i,-3,bone)}
  l(29,-11,29,11,'3a1925');l(30,0,32,0,ink,4);l(30,-1,32,-1,gold,2);
  for(const s of [1,-1]){l(18,0,21,4*s,gold);l(21,4*s,24,0,gold)}
  if(fire){l(29,5,24,2,bone);l(24,2,21,4,bone);l(21,4,17,0,'ff9820')}
 }else if(hammer){
  const h=len-6;
  fill(ink,h-9,-11,h+8,-11,h+8,-7,h+6,0,h+8,7,h+8,11,h-9,11,h-7,0);
  fill(p.b,h-7,-9,h+6,-9,h+4,0,h+6,9,h-7,9,h-5,0);
  for(const s of [-1,1]){l(h-7,s*9,h+6,s*9,p.d,2);l(h+4*s,-9,h+4*s,9,gold);d(h+4*s,-6,bone)}
  fill(gold,h-3,0,h,-5,h+3,0,h,5);fill('992331',h-1,0,h,-3,h+1,0,h,3);d(h,-1,bone);
 }else if(spear){
  fill(ink,len-18,-5,len+1,0,len-18,5,len-14,0);
  fill('9691ab',len-16,-4,len-1,0,len-16,4,len-12,0);l(len-16,-4,len,0,bone);
  l(len-16,0,len-3,0,'ece0cf');l(len-18,-2,len-18,3,gold,2);
  fill('c32130',len-19,1,len-22,6,len-28,5,len-33,8,len-29,3,len-23,3);
 }else{
  const w=axe?5:twins?2:3,tip=twins?-7:axe?-3:0;
  fill(ink,1,-w,len-6,-w,len+1,tip,len-4,w,1,w);
  fill(axe?'895347':'8d8098',3,-w+1,len-6,-w+1,len-1,tip,len-5,w-1,3,w-1);
  l(3,-w+1,len-6,-w+1,fire?'ff932c':bone);l(len-6,-w+1,len,tip,bone);
  l(4,0,len-5,0,fire?'ff601e':'c8bec7');l(4,w-1,len-5,w-1,'4a364c');
  if(axe)for(let i=6;i<len-5;i+=5)d(i,2,gold);
  l(2,-w-3,2,w+3,ink,3);l(2,-w-2,2,w+2,gold);
  d(2,-w-2,bone);d(2,0,'ff4a24');
 }
 b.box(x-2,y-2,5,5,ink);b.box(x-1,y-1,3,3,p.b);b.box(x-1,y-1,3,1,p.e);
}
function enemyPose(k,a,m,q){
 const strike=a==='attack',wind=a==='windup',bell=k==='keeper';

 let start=[-2.64,0,-25],end=[.29,11,-18];
 if(bell){
  // Separate silhouettes for high debris, an outward wave and the inward chime.
  const poses={
   swing:[[-2.81,0,-27],[.27,11,-18]],
   delayed:[[-2.24,-5,-24],[-.24,13,-15]],
   charge:[[-.17,-5,-18],[.02,11,-18]],
   slam:[[-1.98,0,-30],[.42,11,-24]],
   double:[[-2.51,-2,-27],[.33,14,-22]],
   repeat:[[-1.50,7,-29],[.52,7,-25]],
   wave:[[-.96,4,-20],[-.05,15,-24]],
   debris:[[-1.59,9,-31],[-1.94,4,-26]],
   resonance:[[-2.97,-3,-18],[-1.26,4,-19]]
  };
  if(poses[m])[start,end]=poses[m];
 }else if(m==='leap'){start=[-2.1,-1,-28];end=[.46,9,-16]}
 else if(m==='eruption'){start=[-1.54,6,-30];end=[-1.6,7,-23]}
 else if(m==='slam'){start=[-1.92,1,-30];end=[k==='warden'?.19:.39,8,-21]}
 else if(m==='lunge'){start=[-.08,-7,-20];end=[-.02,14,-18]}
 else if(m==='combo'){start=[-2.89,-1,-19];end=[.36,12,-17]}
 else if(m==='follow'){start=[.77,3,-19];end=[-1.35,11,-22]}
 const release=m==='delayed'?.90:.76;
 const ready=wind?ease(q/.52):strike?1:0,hit=wind?ease((q-release)/(1-release)):strike?1:0;
 const recover=strike?ease((q-.18)/.82):0;
 const [angle,hx,hy]=[bell?.12:k==='warden'?.06:.4,7,-17].map((v,i)=>mix(mix(mix(v,start[i],ready),end[i],hit),v,recover));
 return {angle,hx,hy,lean:(hit*5-ready*2)*(1-recover),crouch:ready*2*(1-recover)};
}
function armor(b,k,a,m,q,t,rage){
 const combo=k==='hero'&&a.startsWith('attack')?Number(a.slice(6))||1:0;
 if(combo){
  a='attack';
  // A quarter wave of cloth motion per swing. The loose end trails the torso.
  const phase=combo<4?Math.min(1,q/.8):q;
  t=(combo-1+phase)*tau/4;
  if(combo<4&&q>.8)t=mix(t,combo===1?0:tau,ease((q-.8)/.2));
 }
 const p=metal(k,rage),hero=k==='hero',king=k==='boss',bell=k==='keeper',big=bell||k==='brute'||k==='warden';
 const run=a==='run',air=a==='jump'||a==='fall',dead=a==='dead',roll=a==='roll';
 const v=hero?Motion.sample({action:a,combo,weapon:m,progress:q,duration:a==='parry'?.52:.4,elapsed:q*.4,y:a==='plunge'?50*(1-q):0},t/15,0):enemyPose(k,a,m,q);
 let {angle,hx,hy}=v;
 let x=R(v.lean+(run?2:0)),y=R(v.crouch+(run?A(sin(t))*1.8:combo?0:sin(t)*.85));
 if(air){x=2;y=-2;angle+=a==='jump'?-.47:.12}
 if(a==='hurt'){x-=R(5*sin(q*Math.PI));y+=2}
 if(a==='stagger'){x=5;y=6;hx=4;hy=-14;angle=big?-.14:.17}
 if(a==='heal'){hx=6;hy=-29+6*(1-sin(Math.PI*q))}
 if(dead){x=R(3*q);y=R(8*ease(q));angle=-1.75*q;hy=-18;hx=3}
 if(roll){y=5;x=1}
 if(hero||king){
  cape(b,p,x-3,y-28,t,run||air||roll,king,combo?Math.max(0,y-1):0);
  for(let i=0;i<5;i++){
   const xx=x-10-i*5,yy=y-14+sin(t+i*2)*2;
   b.poly(i%2?p.s:p.r,xx,yy-9,xx+7,yy-11,xx-6,yy+(run||air?-4:2)+i%3);
  }
 }
 const twins=hero&&m==='twins'&&!['heal','roll','dead','hurt'].includes(a);
 if(twins){arm(b,p,x+4,y-22,x+v.ox,y+v.oy);weapon(b,p,m,x+v.ox,y+v.oy,v.off,20)}
 const stride=combo?ease(q/.31)*(1-ease((q-.53)/.27)):0;
 legs(b,p,q,run,x,y,air||roll?1:0,stride);
 if(bell||king||big){
  for(let i=-10;i<=9;i+=3){
   const hem=R(-4+sin(t+i*.5)*1.4+sin(i*1.6)*2);
   b.poly(ink,x+i,y-21,x+i+4,y-19,i+5,hem-1,i-3,hem);
   b.poly(bell&&i%2?'b68769':p.r,x+i,y-19,x+i+2,y-18,i+4,hem-2,i-1,hem-1);
   b.line(x+i,y-16,i,hem-3,i%2?p.s:p.b);
  }
 }
 if(big){b.box(x-11,y-27,22,14,ink);b.box(x-10,y-26,20,12,p.b);b.stamp(x+2,y-28,shoulder,p,true)}
 b.stamp(x-8,y-27,chest,p);
 if(king||bell){
  for(let i of [-1,1]){
   b.poly(ink,6*i,-10,11*i,-8,14*i,-1,4*i,-1);
   b.line(6*i,-9,8*i,-3,p.b,4);b.line(7*i,-8,10*i,-3,p.d);
   b.line(i*5,-2,i*12,-2,p.c);b.dot(i*11,-3,p.e);
  }
  b.poly(ink,x-5,y-18,x+6,y-17,x+5,y-4,x,y-2,x-5,y-5);
  b.poly(p.s,x-4,y-17,x+5,y-17,x+4,y-5,x,y-3,x-4,y-5);
  b.line(x-3,y-16,x-3,y-6,gold);b.line(x+4,y-16,x+4,y-6,gold);
  b.ring(x+1,y-10,2,gold);b.dot(x+1,y-13,bone);
 }
 if(big||king){
  for(let j=0;j<(bell?3:1);j++)for(let i=-9;i<=8;i++){
   const h=R(y-26+4*j+4*(1-(i/9)**2));
   b.dot(x+i,h,i%2?gold:bone);b.dot(x+i,h+1,p.a);
   if(!i){b.ring(x,h,2,gold);b.dot(x,h,bone)}
  }
 }
 const X=x+(a==='stagger'?4:run?2:1),Y=y+(a==='stagger'?3:0);
 if(k==='warden'){
  b.stamp(X-7,Y-43,cage,p);b.ring(X,Y-44,3,gold);
  b.line(X-7,Y-38,X+7,Y-38,'aa7952');b.line(X-6,Y-31,X+6,Y-31,gold);
  b.dot(X+2,Y-34,'ff5d23');b.dot(X+4,Y-34,bone);
 }
 else if(bell){
  b.stamp(X-9,Y-47,[
   '..X............X..','..XG..........GX..','..XdX..XXX...XdX..','..XdX.XGWeX..XdX..',
   '..XGXGdbeedX.XGX..','..XGddabeedbXGGX..','...XGcabGddbcGX...','...XdbabGdcbcdX...',
   '...XdbabGdcbcdX...','...XdcabGdcbbdX...','...XGaabGdbbbGX...','...XXXXXGXXXXX....',
   '..XdXXXXGvvvvXX...','..XdbabbGdbbbdX...','..XdbabcGdcbcdX...','.XGccccdGdddbbGX..',
   '.XGGGGGGWGGGGGGX..','..XabbbbGbbbbbX...','..XXXXXXGXXXXXX...'],p);
  if(rage){
   b.line(X-4,Y-44,X+2,Y-39,'ff8234',2);b.line(X+2,Y-39,X-1,Y-36,bone);
   b.line(X-1,Y-36,X+4,Y-32,'ffb335',2);b.line(X+4,Y-32,X+2,Y-28,bone);
  }
  if(rage)for(let i=0;i<12;i++){
   const r=i*tau/12+t*.13;b.line(X+12*cos(r),Y-36+12*sin(r),X+15*cos(r),Y-36+15*sin(r),i%2?gold:bone);
  }
 }else{
  b.stamp(X-6,Y-39,helmet,p);
  if(king||k==='brute'){
   if(!king)for(const s of [-1,1]){
    b.poly(ink,X+4*s,Y-36,X+10*s,Y-40,X+11*s,Y-45,X+8*s,Y-35,X+4*s,Y-33);
    b.line(X+5*s,Y-35,X+9*s,Y-38,p.d,2);b.line(X+9*s,Y-38,X+11*s,Y-44,p.e);
   }
   if(king){
    b.line(X+2,Y-36,X+2,Y-29,'b60b1d');b.line(X-2,Y-33,X+6,Y-33,'fd351b');b.dot(X+2,Y-33,'fff2b0');
    if(rage)for(let i=-7;i<=7;i++){
     const h=R(7+9*(1+sin(i*2+t*3))*.5);
     b.box(X+i,Y-39-h,1,h,'e63916');b.box(X+i,Y-39-h*.6,1,h*.6,'ffab23');
    }
    for(let i=-2;i<=2;i++){
     const d=i*3;
     b.poly(gold,X+d-2,Y-36,X+d*1.25,Y-48+A(i)*3,X+d+2,Y-36);
     b.line(X+d,Y-37,X+d*1.25,Y-47+A(i)*3,bone);
    }
    b.box(X-5,Y-37,12,2,gold);b.dot(X+2,Y-37,'fa3711');
   }
  }else if(!hero){
   b.poly(p.r,X,Y-37,X-1,Y-42,X-8,Y-43,X-16,Y-36+sin(t)*2,X-7,Y-39);
   b.line(X-1,Y-40,X-8,Y-42,p.h,2);b.line(X-8,Y-42,X-15,Y-37+sin(t)*2,p.s,2);
  }
 }
 b.poly(p.r,x-7,y-28,x+7,y-27,x+4,y-23,x-7,y-25);
 b.line(x-7,y-28,x+5,y-26,p.s,2);b.line(x-5,y-29,x+5,y-27,p.h);
 if(king||bell){
  for(let j=0;j<3;j++)for(let i=-8;i<=8;i++){
    const h=R(y-26+3*j+(j+2)*(1-(i/8)**2));
    b.dot(x+i,h,i%2?gold:p.e);b.dot(x+i,h+1,p.a);
  }
  b.ring(x+1,y-13,2,gold);b.dot(x+1,y-13,bone);
 }
 const handX=x+hx,handY=y+hy;
 if(k==='warden'||k==='brute'||k==='guard'||k==='knight'){
  const n=k==='warden'?14:10;
  for(let i=-n;i<n;i+=3){
   const l=R((k==='guard'?6:10)+sin(i*13+t)*2);
   b.poly(i%2?p.s:p.r,x+i*.6,y-14,x+i*.6+3,y-14,x+i*.8-1,y-14+l);
   if(k==='warden'){b.ring(i*.9,y-12+R(4*cos(i*.13)),1,gold);if(i%2)b.dot(i,y-9,gold)}
  }
 }
 if(k==='warden')for(let i=0;i<7;i++)b.ring(-12+sin(i*.6+t)*2,y-22+i*3,1,i%2?gold:p.d);
 if(hero){for(let i=0;i<3;i++)b.line(X+1+i*2,Y-30,X+i*2,Y-28,ink)}

 if(!twins&&!roll&&a!=='heal'&&(hero||big)){
  const gx=handX-7*cos(angle),gy=handY-7*sin(angle);
  arm(b,p,x+5,y-22,gx,gy);
 }
 arm(b,p,x-6,y-22,handX,handY);
 b.stamp(x-(big?15:11),y-(big?29:26),shoulder,p);
 if(hero||king||bell){b.ring(x-3,y-25,2,gold);b.dot(x-3,y-25,p.s);b.dot(x-4,y-26,bone)}
 if(a==='heal')b.stamp(handX-2,handY-4,['.XXX.','.XGX.','XWWWX','XhshX','XssrX','.XXX.'],p);
 else if(!roll&&!dead)weapon(b,p,hero?m:bell?'bell':k==='brute'?'cleaver':k==='warden'?'hammer':'sword',handX,handY,angle,hero?v.len:king||big?32:27,rage||a==='windup'&&q>.72);
 if(bell&&a==='windup'&&['debris','resonance','wave'].includes(m)){
  const cx=handX+26*cos(angle),cy=handY+26*sin(angle);
  for(let i=0;i<8;i++){
   const f=(i/8+q)%1;
   if(m==='debris')b.line(cx-6+i*2,cy-3-f*6,cx-6+i*2,cy-f*6,i%2?'ff7738':gold);
   if(m==='resonance')b.dot(cx+14*cos(t+i*2.4),cy+14*sin(t+i*2.4),bone);
   if(m==='wave')b.line(cx+6+sin(t)*2,cy-8+2*i,cx+8+sin(t)*2,cy-7+2*i,bone);
  }
 }
 if(k==='knight'&&!dead)b.stamp(x+3+(a==='windup'?4*q:0),y-31,shield,{a:'13233e',b:'243858',c:'345175',d:'7294ab'});
}
function hound(b,a,q,t){
 const run=a==='run',wind=a==='windup',hit=a==='attack';
 const stretch=wind?ease((q-.73)/.27):hit?1-ease(q/.7):0;
 const low=(wind?ease(q/.6):0)*(1-stretch);
 const y=R(-12+low*4+(a==='stagger'?5:0)+(run?sin(t*2)*2:sin(t)));
 const x=R(-low*4+stretch*6-(a==='hurt'?sin(q*Math.PI)*5:0));
 const hide='53313a',mane='8d3031',fur='bd4a35',teeth='f5d3a3';
 for(let i=0;i<25;i++){
  const v=y-2-4*sin(i*.17+t)+i*.16;
  b.box(x-10-i,v,1,Math.max(1,6-i*.19),ink);b.box(x-10-i,v,1,i<17?4:1,mane);b.dot(x-10-i,v,fur);
 }
 for(const side of [1,-1])for(const leg of [-1,1]){
  const step=run?cos(t+leg*1.2)*side:stretch*leg;
  const hip=x+leg*10,K=hip+leg*3+step*4-side*2,F=hip+leg*2+step*9+side*4;
  const Y=run?-Math.max(0,sin(t+leg*1.2)*side*6):0;
  const col=side===1?'46323b':'9d6b5b';
  b.line(hip,y,K,y+6,ink,6);b.line(K,y+6,F,Y-2,ink,4);
  b.line(hip,y,K,y+6,col,4);b.line(K,y+6,F,Y-2,col,2);b.box(F-1,Y-3,6,3,ink);b.box(F,Y-2,4,1,col);b.dot(F+4,Y-1,teeth);
 }
 b.poly(ink,x-16,y+2,x-15,y-5,x-9,y-9,x+1,y-8,x+10,y-12,x+17,y-5,x+13,y+4,x+4,y+4,x-6,y,x-12,y+5);
 b.poly(hide,x-15,y+2,x-12,y-6,x+5,y-6,x+10,y+2,x-7,y-2);
 for(let i=0;i<5;i++)b.line(x-9+i*3,y-5,x-12+i*3,y-1,'a86e55');
 for(let i=-3;i<7;i++){
  const u=x+i*3-2,v=y-8+R(2*cos(t+i*.7)+sin(i*12.13)*2);
  b.poly(i%2?hide:mane,u+4,v+2,u-8,v-5,u-2,v+2,u-5,v+8,u+6,v+6);
  b.line(u-7,v-5,u+2,v,i%2?fur:'744339');b.line(u-3,v+1,u+1,v+4,'3a1b29');if(i%3===1)b.line(u+1,v-2,u-3,v-8,'fd7a28',2);
 }
 const X=x+12+stretch*3,Y=y-7+R(stretch*2);
 const jaw=R(2+6*(wind?ease(q/.55):hit?1-ease(q*4):.18));
 b.poly(ink,X,Y-5,X+7,Y-4,X+17,Y+1,X+15,Y+4,X+5,Y+2,X,Y+8,X-4,Y+1);
 b.poly('875049',X-3,Y-5,X+8,Y-2,X+14,Y+1,X+4,Y+1,X+1,Y+5);
 b.line(X+3,Y+4,X+12,Y+3+jaw,ink,4);b.line(X+3,Y+4,X+12,Y+3+jaw,'90473b',2);
 b.line(X+2,Y-1,X+6,Y,'ff590c',2);b.dot(X+5,Y,bone);
 for(let i=0;i<4;i++)b.line(X+7+i*2,Y+2,X+6+i*2,Y+3+i%2,teeth);
 b.line(X+12,Y+3+jaw,X+13,Y+1+jaw,teeth);
}
module.exports={armor,hound};
