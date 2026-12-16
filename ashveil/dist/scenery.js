// Story vistas. Bake the static geometry once per room, then scroll each plane
// independently. Scenery uses only local hashes and never advances the run RNG.
const Scenery=(()=>{
 'use strict';
 const {sin,cos,PI,round,ceil,floor}=Math;
 const rand=n=>{const a=sin(n*51.713+32.4)*25354;return a-floor(a)};
 const themes={
  hub:['#140e29','#653455','#dfa077','#44223b','#21162c','#a55053','#ffb655','#ffc875'],
  woods:['#081623','#204945','#92b577','#153633','#091f25','#366553','#b7ed77','#c3fa82'],
  gaol:['#090f26','#1a355a','#49899d','#172844','#0a152d','#355778','#6fcdf7','#a1ebff'],
  cloister:['#1e0d24','#79342b','#d8873b','#441f2a','#221020','#8d4431','#ffbe53','#ffdb80']
 };
 let layers=[],key='',c,w,h,g,p,seed;
 function r(x,y,a,b,col){c.fillStyle=col;c.fillRect(round(x),round(y),round(a),round(b))}
 function path(col,...v){
  c.fillStyle=col;c.beginPath();for(let i=0;i<v.length;i+=2)c.lineTo(round(v[i]),round(v[i+1]));c.closePath();c.fill()
 }
 function ray(x,y,u,v,col,width=1){
  const n=ceil(Math.max(Math.abs(x-u),Math.abs(y-v),1));
  for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,width,width,col)
 }
 function light(x,y,radius,col){
  let a=c.createRadialGradient(x,y,0,x,y,radius);a.addColorStop(0,col);a.addColorStop(1,col.slice(0,7)+'00');r(x-radius,y-radius,radius*2,radius*2,a)
 }
 function disc(x,y,size,col){
  for(let i=-size;i<=size;i++){let half=round(Math.sqrt(size*size-i*i));r(x-half,y+i,2*half+1,1,col)}
 }
 function halo(x,y,size,col){
  for(let j=0;j<size*7;j++)r(x+cos(j/size)*size,y+sin(j/size)*size,1,1,col)
 }
 function fog(y,depth,col){
  const a=c.createLinearGradient(0,y,0,y+depth);a.addColorStop(0,col.slice(0,7)+'00');a.addColorStop(1,col);r(0,y,w,depth,a)
 }
 function sky(){
  const a=c.createLinearGradient(0,0,0,g);a.addColorStop(0,p[0]);a.addColorStop(.5,p[1]);a.addColorStop(1,p[2]);r(0,0,w,h,a);
  for(let i=0;i<w*.6;i++)r(rand(i)*w,rand(15+i)*g,1+i%2,1,i%4?p[7]+'4d':'#fffee4ad');
  for(let j=0;j<50;j++)r(rand(j)*w,rand(99+j)*g,rand(j+1)*92,1+rand(32+j)*4,p[3]+'19')
 }
 function spire(x,y,a,col){
  r(x-a,y,a*2,g-y,col);path(col,x-a-3,y,x,y-3*a-4,x+a+3,y);
  r(x,y-3*a-10,1,9,col);r(x-2,y-3*a-7,5,1,col);r(x-a-1,y+2,2*a+2,2,col);
  for(let j=-a+2;j<a;j+=4)r(x+j,y+6,1,rand(j+x)*10+2,p[6]+'66')
 }
 function citadel(){
  for(let i=0;i<w;i+=14){
   const y=g-36-rand(i+seed)*27-sin(i*.05)*16;r(i,y,15,g-y,p[1]);
   if(rand(i+2)>.5)spire(i,y-7,3+floor(rand(i)*7),p[1])
  }
  for(let j=0;j<w;j+=180){
   const y=g-48-rand(6+j+seed)*28;
   for(let i=-3;i<=3;i++)spire(j+i*16,y+Math.abs(i)*9,10-Math.abs(i),p[3])
  }
  fog(g-80,80,p[2]+'c0')
 }
 function rose(x,y,size){
  light(x,y,size*2,p[6]+'8a');
  disc(x,y,size+6,p[3]);disc(x,y,size+3,p[5]);disc(x,y,size+1,p[0]);disc(x,y,size-2,p[1]);
  for(let i=0;i<16;i++){
   const a=i*PI/8,C=cos(a),S=sin(a),L=.88*size;
   const petal=(d,th,col)=>path(col,x+C*d,y+S*d,x+C*L*.62-S*th,y+S*L*.62+C*th,x+C*L,y+S*L,x+C*L*.62+S*th,y+S*L*.62-C*th);
   petal(4,size*.124,p[0]);petal(8,size*.082,i%2?p[5]:p[6]);
   ray(x+C*size*.5,y+S*size*.5,x+C*size*.75,y+S*size*.75,i%2?'#e18a54':'#fff4ba');
   disc(x+cos(a+.098)*size*.92,y+sin(a+.098)*size*.92,1,p[7])
  }
  for(const z of [size+4,size-1,round(size*.36),round(size*.27)])halo(x,y,z,p[6]);
  disc(x,y,round(size*.23),p[7]);disc(x,y-1,round(size*.2),p[0]);
  light(x,y,size,p[7]+'25')
 }
 function arch(x,y,span,col){
  // Ribbed pointed arches built from stepped quadratic mouldings.
  for(const d of [-1,1]){
   for(let j=0;j<=span;j++){
    const v=j/span,Y=y-(2*v-v*v)*span*.87-Math.sqrt(v)*span*.3,X=x+d*(span-j);
    r(X,0,1,Y,col);r(X,Y-3,1,2,p[5]);r(X,Y-9,1,1,p[5]);r(X,Y,1,1,p[6]+'88')
   }
   const X=x+d*span;
   r(X-9,0,18,g,col);r(X-4,0,8,g,p[3]);r(X-6,0,1,g,p[5]);r(X+5,0,1,g,p[5]);
   for(const yy of [y-6,y,g-39,g-11]){
    r(X-13,yy,26,5,col);r(X-12,yy,24,1,p[5]);r(X-8,yy+2,16,1,p[3])
   }
  }
 }
 function chain(x,y,z,col){
  for(let j=y;j<z;j+=7){r(x-1,j,4,5,col);r(x,j+1,2,3,p[5]);r(x,j+4,1,4,col)}
 }
 function bell(x,y,a){
  c.save();c.translate(round(x),round(y));c.scale(a,a);
  light(0,0,74,'#ffa12769');r(-4,-39,8,16,p[4]);disc(0,15,6,p[5]);
  path(p[4],-25,12,-16,-1,-13,-22,-6,-29,6,-29,13,-22,16,-1,25,12);
  path('#813b2b',-20,9,-14,-2,-12,-20,-6,-25,2,-26,-4,-19,-8,0,-13,9);
  path('#b65c2a',18,8,12,-3,10,-18,6,-23,9,-21,14,-2,20,8);
  for(const [Y,l] of [[-22,11],[-19,13],[-4,16],[8,23],[12,25]]){r(-l,Y,l*2,2,p[5]);r(-l,Y,l*.77,1,p[6])}
  path(p[6],0,-16,3,-10,0,1,-3,-10);r(-1,-10,2,6,p[3]);
  c.restore()
 }
 function windows(hub,boss,view){
  const spacing=hub?194:boss?250:154,origin=hub?175:boss?view/2:111+seed%39;
  for(let x=origin-spacing;x<w+spacing;x+=spacing){
   const Y=g-132;
   if(hub){
    // Long-open bays look out across the last lit roofs of the city.
    if(x===origin){
     light(x,Y,98,'#ff885792');halo(x,Y,41,'#ee9552');halo(x,Y,37,'#ffab65');
     disc(x,Y,30,'#fff5c1');disc(x+1,Y-2,29,'#270f28');
     light(x,Y+31,17,'#ffbf67b3');
     for(let j=0;j<36;j++){
      const a=j*PI/18,R=j%3?45:52;
      ray(x+cos(a)*42,Y+sin(a)*42,x+cos(a)*R,Y+sin(a)*R,'#fdb16c')
     }
    }
    for(const d of [-1,1]){
     const X=x+52*d;
     spire(X,Y+58,8,p[3]);spire(X+10*d,Y+65,5,p[3]);
     for(let j=0;j<6;j++)r(X-5+(j%3)*4,Y+67+floor(j/3)*11,1,5,p[6])
    }
    continue
   }
   if(!hub){
    for(let i=-3;i<=3;i++){
     const X=x+i*14,y=Y+Math.abs(i)*6-32;
     r(X-7,y,14,g-y,p[3]);r(X-5,y,10,g-y,p[5]);
     path(p[6]+'8a',X-4,y+26,X,y+16,X+4,y+26,X+4,g,X-4,g);
     r(X-1,y+24,2,g-y,p[3]);for(let j=y+32;j<g;j+=17)r(X-6,j,12,2,p[3])
    }
   }
   rose(x,Y,boss?52:31);
   for(let i=-3;i<=3;i++){
    const X=x+13*i;r(X-1,Y+38,3,56,p[3]);r(X,Y+38,1,53,p[5])
   }
   if(boss){chain(x,0,Y,p[4]);bell(x,Y+1,1.27)}
   for(let d of [-1,1])path('#ffba6314',x+9*d,Y+9,x+27*d,Y+6,x+80*d,g,x-5*d,g)
  }
  fog(g-91,91,p[2]+'db')
 }
 function chapel(hub,boss,view){
  const span=hub?97:boss?125:77,start=hub?175:boss?view/2:111+seed%39;
  for(let x=start-span*2;x<w+span*2;x+=span*2){
   arch(x,g-71,span,p[4]);
   const X=x-span;
   const y=g-(hub?138:117);
   r(X-14,y,28,2,p[5]);
   for(let k=-10;k<=10;k++){
    const size=56-Math.abs(k)*1.8-rand(k+X)*5;
    r(X+k,y+2,1,size,k===-9||k===9?p[6]:k%6?'#611331':'#841f32')
   }
   halo(X,y+19,6,p[6]);r(X,y+11,1,26,p[6]);r(X-3,y+28,7,1,p[6]);
   for(const d of [-1,1]){
    const X=x+d*(span-23);
    chain(X,-3,g-120,p[4]);
    if(hub){
     const y=g-119;
     path(p[4],X-6,y+4,X,y-6,X+6,y+4,X+4,y+14,X-4,y+14);
     r(X-3,y+4,6,7,'#ff9e42');r(X-1,y+4,2,7,'#fff9ba');r(X,y+14,1,7,p[4]);light(X,y+8,23,'#ff842398')
    }else bell(X,g-113,.32)
   }
  }
  fog(g-55,55,p[6]+'61')
 }
 function trees(near){
  const step=near?134:43,col=near?p[4]:p[3];
  for(let j=-1;j<w/step+1;j++){
   let X=j*step+rand(j+seed)*34+22,Y=g,th=near?17:7;
   for(let i=0;Y>-45;i++){
    const x=X+(rand(i*4+j+seed)-.5)*(near?36:22),y=Y-30-round(rand(i+j)*32),a=th*(i===0?1.9:1);
    path(col,X-a,Y+3,X+a,Y+3,x+th,y-1,x-th,y-1);
    for(let k=-th+1;k<th;k+=3){
     const e=rand(k+j);
     if(e>.3)ray(X+k,Y,x+k*.8,y+e*24,near?'#1e3937':'#20413d',e>.67?2:1)
    }
    if(i>0||!near){
     const d=(i+j)%2?-1:1,tip=x+d*(near?79:41);
     path(col,X,Y,X+d*27,Y-20,tip,y-10,tip+d*10,y-26,tip-d*13,y-7,X+d*22,Y-38,x,y);
     for(let k=0;k<28;k++){
      let u=rand(i*j*17+k),tx=tip+(x-tip)*u,ty=y-8+(Y-y-26)*u;
      r(tx,ty,3+rand(k)*9,3+rand(u)*7,col);
      if(k%3===2)r(tx,ty,1+rand(k),8+rand(k+j)*40,col)
     }
    }
    X=x;Y=y;th=Math.max(3,th-2)
   }
  }
  if(near)for(let i=0;i<w*1.3;i++){
   const x=rand(i)*w,y=rand(90+i)*29+18*sin(x/42);
   r(x,y,3+rand(i+20)*10,3+rand(i+35)*6,i%4?p[4]:'#173833')
  }
  fog(g-(near?78:142),near?78:142,near?'#88bb887d':'#aad18ba3')
 }
 function cell(distant){
  const span=distant?33:83;
  for(let j=-1;j<w/(span*2)+1;j++){
   const x=2*j*span+49;
   if(distant){
    const y=g-124-rand(j+seed)*50;light(x,y+26,51,'#4497cb95');
    path('#519cc6',x-16,y+27,x,y,x+16,y+27,x+16,g,x-16,g);
    for(let k=-16;k<=16;k+=5)r(x+k,y,3,g-y,p[3]);
    r(x-16,y+41,32,3,p[3]);r(x-16,y+86,32,3,p[3]);
    path('#6acfef16',x-14,y+36,x+6,y+25,x+63,g,x+14,g)
   }else{
    arch(x,g-79,span,p[4]);
    for(let i=0;i<55;i++)r(x-span+i*3,g-154+sin(PI*i/55)*41,4,3,p[4]);
    const X=x+19,Y=g-98-round(rand(j+seed)*37);
    chain(X,-3,Y,p[4]);chain(X-58,0,Y+39,p[4]);
    for(let k=-12;k<=12;k+=4){ray(X,Y,X+k,Y+14,p[4],2);r(X+k,Y+13,2,29,p[4])}
    for(const z of [13,17,41]){r(X-14,Y+z,29,3,p[4]);r(X-13,Y+z,27,1,p[5])}
    r(X-6,Y+34,10,7,p[4]);disc(X-3,Y+31,3,p[4])
   }
  }
  fog(g-88,88,distant?'#327795c7':'#4da5c574')
 }
 function verge(biome){
  for(let i=0;i<w;i+=6){
   const y=g-5-rand(i+seed)*11;
   if(biome==='woods'){
    for(let j=0;j<4;j++){
     const end=i+rand(i+j)*20-10;
     path(j%2?p[3]:p[4],i-4,g,i+4,g,end,y-4-rand(i*j)*21)
    }
    if(rand(i)>.88){light(i,y,15,'#b1ff4561');r(i,y,1,6,p[5]);r(i-2,y-1,6,2,p[6])}
   }else if(biome==='gaol'){
    r(i,y,7,g-y,p[3]);r(i,y,2,1,p[6]);r(i-4,y+4,7,1,p[5])
   }else{
    r(i,y,7,g-y,p[4]);
    if(i%90<32){
     const f=y-4-rand(i*3)*15;
     r(i,f,3,g-f,p[5]);r(i,f,1,6,p[7]);r(i+1,f-3,1,2,p[7]);light(i,f-4,13,'#ff8d1966')
    }
   }
  }
 }
 function draw(target,s,W,H,ground,camera,t){
  const {biome,boss}=s.node,hub=biome==='hub',id=[biome,boss,s.room,s.width,W,H,s.seed].join('/');
  if(key!==id){
   key=id;layers=[];h=H;g=ground;p=themes[biome];seed=((s.seed||1)+s.room*67)>>>0;
   function layer(speed,paint){
    const image=document.createElement('canvas');
    image.width=w=W+ceil(Math.max(0,s.width-W)*speed)+1;image.height=H;
    c=image.getContext('2d');c.imageSmoothingEnabled=false;paint();layers.push({image,speed})
   }
   layer(.07,()=>{
    sky();if(hub)citadel();
    if(biome==='woods'){const x=round(W*.62);light(x,g-132,125,'#bcffe28f');disc(x,g-132,26,'#c6f7b3');disc(x+5,g-134,24,'#5d8f79')}
   });
   layer(.24,()=>{if(biome==='woods')trees(false);else if(biome==='gaol')cell(true);else windows(hub,boss,W)});
   layer(.5,()=>{if(biome==='woods')trees(true);else if(biome==='gaol')cell(false);else chapel(hub,boss,W)});
   layer(.77,()=>verge(biome))
  }
  for(const a of layers)target.drawImage(a.image,-round(camera*a.speed),0);
  c=target;
  if(biome==='gaol'){
   for(let j=0;j<36;j++){
    const x=round(rand(j)*W),level=(t*97+rand(j+2)*g)%g;
    r(x,level,1,5,'#91d2f237');
    if(level>g-14)r(x-4,g-3,9,1,'#96d6ff8a')
   }
  }else if(biome==='woods'){
   for(let i=0;i<9;i++){
    const x=rand(i)*W+sin(t*.5+i)*9,y=g-21-rand(i+3)*113+sin(t+i)*8;
    light(x,y,8,'#acff5f4e');r(x,y,1,1,'#efffb0')
   }
  }
  for(let j=0;j<20;j++){
   const y=g-12-rand(j)*62,x=((rand(j+17)*W+t*(2+j%4)-camera*.32)%(W+132)+W+132)%(W+132);
   r(x-132,y,45+rand(j+43)*87,1+j%3,p[7]+'0b')
  }
 }
 return {draw,themes};
})();
