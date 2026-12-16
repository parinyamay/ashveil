// Local foot pivots and animation names are shared by the painter and the game.
const Sprites=(()=>{
 const sheets={};
 const weapons=['sword','spear','hammer','twins'];
 const motions='idle run jump fall attack attack2 attack3 attack4 heavy heavy2 heavy3 parry riposte plunge land'.split(' ');
 function add(kind,file,rows,count,width,height,x,y){
  sheets[kind]={file,rows,count,width,height,x,y};
 }
 add('hero','kael.png',[...weapons.flatMap(w=>motions.map(a=>w+'-'+a)),'roll','hurt','heal','dead'],26,132,86,46,70);
 for(const [kind,file] of Object.entries({elara:'elara.png',mordren:'mordren.png',nyra:'nyra.png'}))
  add(kind,file,['idle','greet'],32,88,68,39,62);
 const foes={
  guard:['guard.png','slash'],hound:['hound.png','lunge'],brute:['brute.png','slam'],
  mage:['mage.png','cast'],archer:['archer.png','arrow'],knight:['knight.png','slash'],
  cultist:['cultist.png','poison'],warden:['warden.png','slam'],wraith:['wraith.png','slash'],
  acolyte:['acolyte.png','mend slash'],boss:['veyr.png','leap combo follow eruption slash lunge slam'],
  keeper:['keeper.png','swing slam delayed charge wave double repeat debris resonance']
 };
 for(const [kind,[file,names]] of Object.entries(foes)){
  const boss=kind==='keeper'||kind==='boss';
  const rows=['idle','run','hurt','stagger','dead',...names.split(' ').flatMap(m=>[m+'-windup',m+'-attack'])];
  if(boss)rows.push(...rows.map(s=>'II-'+s));
  add(kind,file,rows,boss?16:12,112,89,51,68);
 }
 // Frame 20 of 25 intervals matches the next clip's first pose. Reserve
 // the last five intervals for lowering the weapon if the chain stops.
 const link=.8;
 function lightPose(u){
  if(u.kind!=='hero')return u;
  if(u.action==='idle'&&u.grounded&&(u.combo||u.release)&&u.elapsed<=.30){
   const release=u.release?Math.max(0,(u.elapsed-.16)/.14):0;
   return {...u,action:u.comboKind||'attack',combo:u.combo||u.release,progress:link+(1-link)*release};
  }
  if((u.action==='attack' && u.combo<4 || u.action==='heavy' && u.combo<3) && u.progress)
   return {...u,progress:u.progress*link};
  return u;
 }
 function frame(u,time){
  u=lightPose(u);
  const s=sheets[u.kind],a=u.action||'idle',hero=u.kind==='hero';
  let name=a,q=u.progress||0;
  if(a==='greet'){
   q=(time/2.4)%1;
  }else if(hero&&(a==='idle'||a==='run')&&!u.grounded){
   name=u.vy>0?'jump':'fall';q=1-Math.min(1,Math.abs(u.vy)/300);if(name==='fall')q=1-q;
  }else if(a==='idle'||a==='run'){
   const period=s.rows.includes('greet')?3.2:a==='run'?(u.kind==='hound'?.36:.48):1.6;
   q=(time/period)%1;
  }
  if(hero&&(a==='attack'||a==='heavy')&&u.combo>1)name=a+u.combo;
  if(hero&&motions.includes(name))name=u.weapon+'-'+name;
  if(!hero&&(a==='attack'||a==='windup'))name=(u.kind==='knight'&&u.move==='lunge'?'slash':u.move)+'-'+a;
  if(u.enraged&&(u.kind==='boss'||u.kind==='keeper'))name='II-'+name;
  let row=s.rows.indexOf(name);
  if(row<0)row=0;
  const loop=(a==='idle'||a==='run'||a==='greet')&&!(hero&&!u.grounded);
  const index=Math.max(0,Math.min(s.count-1,loop?Math.floor(q*s.count):Math.round(q*(s.count-1))));
  return {name:s.rows[row],index,row};
 }
 const images={};
 if(typeof Image!=='undefined'){
  for(const [kind,s] of Object.entries(sheets)){
   const img=images[kind]=new Image();img.decoding='async';
   if(kind==='hero')img.fetchPriority='high';
   img.src=s.file;
  }
 }
 let flash;
 function loaded(kind){
  const img=images[kind];
  return !!(img?.naturalWidth&&img.complete!==false);
 }
 // Cache only the current working set, including palette and rim width.
 const rims=new Map();
 function outline(c,s,img,index,row,style){
  const {color,width,opacity}=style,key=[s.file,index,row,color,width].join('/');
  let mask=rims.get(key);
  if(!mask){
   mask=document.createElement('canvas');mask.width=s.width+4;mask.height=s.height+4;
   const ctx=mask.getContext('2d');
   for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1],[-1,1],[1,1],[1,-1],[-1,-1]]){
    ctx.drawImage(img,index*s.width,row*s.height,s.width,s.height,2+dx*width,2+dy*width,s.width,s.height)
   }
   ctx.globalCompositeOperation='source-in';
   const gradient=ctx.createLinearGradient(s.x,s.y-8,s.x+26,s.y-42);
   gradient.addColorStop(0,color);gradient.addColorStop(.72,color);gradient.addColorStop(1,'#fff1ce');
   ctx.fillStyle=gradient;ctx.fillRect(0,0,mask.width,mask.height);
   if(rims.size>=112)rims.delete(rims.keys().next().value);
   rims.set(key,mask)
  }
  c.save();c.globalAlpha*=opacity;c.drawImage(mask,-s.x-2,-s.y-2);c.restore()
 }
 function draw(c,u,time,rim){
  // Sample at game time instead of quantizing the long hammer swing to
  // the gallery's 26 poses. The sheet remains usable on its own.
  if(u.kind==='hero' && (u.action==='attack'||u.action==='heavy') && typeof Kael!=='undefined'){
   Kael.draw(c,u);
   return true;
  }
  const s=sheets[u.kind],img=images[u.kind];
  if(!loaded(u.kind))return false;
  const {index,row}=frame(u,time);
  if(rim)outline(c,s,img,index,row,rim);
  c.drawImage(img,index*s.width,row*s.height,s.width,s.height,-s.x,-s.y,s.width,s.height);
  // A small temporary canvas tints opaque pixels without whitening the background.
  if(u.flash>0){
   if(!flash){
    const temp=document.createElement('canvas');temp.width=150;temp.height=100;
    flash=temp.getContext('2d');
   }
   flash.clearRect(0,0,150,100);
   flash.drawImage(img,index*s.width,row*s.height,s.width,s.height,0,0,s.width,s.height);
   flash.globalCompositeOperation='source-in';flash.fillStyle='#ffefd7';
   flash.fillRect(0,0,s.width,s.height);flash.globalCompositeOperation='source-over';
   c.save();c.globalAlpha*=Math.min(.86,u.flash*7);c.drawImage(flash.canvas,-s.x,-s.y);c.restore();
  }
  return true;
 }
 return {sheets,frame,draw,loaded,link,lightPose};
})();
if(typeof module!=='undefined')module.exports=Sprites;
