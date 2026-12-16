// Cloth, bone and smoke are drawn in local coordinates. Y=0 is the foot pivot.
const {ink,bone,gold,R,A,cos,sin}=require('./pixels.cjs');
const TAU=2*Math.PI;
const ease=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)};
const colors={
 elara:'2d344d 45677e 6798ae 9dcbd6 dffaff fffaea',
 nyra:'20192f 38213f 583054 805076 bc8194 ffc57c',
 mage:'241730 421f45 632555 923f7b cf77b0 f7c2ff',
 archer:'231825 43252b 693c33 9c6250 c18c71 f2c198',
 acolyte:'261626 47172c 762331 a83a40 e36b42 ffd077',
 cultist:'231e21 3c332a 60522e 827437 bdbc55 ffe88d',
 wraith:'10202e 133946 24525a 477a7c 78b8ae c4ffff'
};
function spark(b,x,y,col,r=2){
 b.line(x-r+1,y,x+r-1,y,col);b.line(x,y-r,x,y+r,col);b.dot(x,y,bone)
}
function gem(b,x,y,r,c,light){
 b.poly(ink,x-r-1,y,x,y-r-3,x+r+1,y,x,y+r+3);
 b.poly(c,x-r,y,x,y-r-2,x+r,y,x,y+r+2);
 b.poly(light,x-r,y,x,y-r-2,x,y+2);b.line(x,y-r-1,x+1,y,bone);
}
function cloth(b,p,x,y,w,h,t,rag=false,wind=0){
 const wave=R(2*sin(t));
 b.poly(ink,x-w*.5,y,x+w*.5,y,x+w+2,y+h-3,x-2,y+h,x-w-4-wind,y+h+wave);
 for(let i=-w;i<=w;i++){
  const f=i/w,shade=sin(i*.87+t*.4)+sin(i*.42);
  const hem=R(h+sin(f*5+t)*1.3-(rag?A(sin(i*.86))*4.5:0));
  const xx=x+i-wind*(1-f)*.5+wave*(f-1)*.5;
  b.line(x+i*.45,y,xx,y+hem,p[shade>.7?3:shade>-.4?2:1],2);
  if(i%4===0)b.line(x+i*.52,y+h*.2,xx,y+hem-3,p[shade>.4?4:0]);
  if(rag&&i%3===0)b.line(xx,y+hem-3,xx-2,y+hem+2,p[2]);
 }
}
function elara(b,t,greet){
 const p=colors.elara.split(' '),x=R(sin(t)*1.4),y=R(-4+sin(t)*2),wave=R(2*cos(t));
 // Loose silver locks and a separate wind-blown scarf.
 for(let j=0;j<6;j++)for(let i=0;i<27;i++){
  const X=x-2-j-R(i*.46)+R(3*sin(t+j*.92+i*.19)),Y=y-42+i+j;
  b.box(X,Y,3,2,j%2?'9e98ac':'d8cfcc');b.dot(X,Y,'fff6df')
 }
 for(let i=0;i<28;i++){
  const Y=y-33+i*.24+sin(t*2-i*.29)*2;
  b.box(x+4+i,Y,1,4,'7e1c38');b.dot(x+4+i,Y,'ff5949');
  if(i>22)b.dot(x+4+i,Y+5,'bd283b');
 }
 b.line(x,y-11,x+2,y,'a48784',3);b.line(x+1,y-9,x+2,y-1,'f9d9bb');
 cloth(b,p,x,y-29,11,24,t,true,4);
 for(let j=0;j<4;j++){
  b.line(x-3+j*2,y-26,x-9+j*5+wave,y-8+j%2*3,j%2?p[3]:p[4],2);
 }
 b.poly(p[4],x-6,y-33,x+7,y-34,x+3,y-22,x-3,y-22);
 b.line(x-5,y-23,x+4,y-24,gold,2);b.line(x+3,y-23,x+5,y-12,gold);
 b.stamp(x-7,y-45,['....aaaaaa....','..abWWWWWWb...','.abWWWWWWWcc..','.bWWdbccdedda.','aWWdcffcffffa.','bWbcffXffffXa.','bWbefffffffca.','bWbcefffffeca.','bWbccefffedca.','bWbcaccccecca.','bWbc..cddc.ca.','bWc...ceec..c.'],{a:'5b4c69',b:'c6bbc4',c:'aa8180',d:'f7c8a4',e:'ebaa93',f:'ffe0bb'});
 for(let i=-1;i<=1;i++)b.line(x+i*3,y-44,x+i*4,y-48+A(i),gold,2);
 b.line(x-4,y-44,x+4,y-44,bone);b.dot(x,y-47,bone);
 b.line(x-7,y-34,x+6,y-32,'751535',4);b.line(x-7,y-35,x+6,y-33,'d33341',2);
 b.ring(x+3,y-32,2,gold);
 const dy=R(sin(t+.5)*2)+(greet?-4:4);
 if(greet){
  b.ring(x+15,y-36,3+R(sin(t)),'8eeafa');spark(b,x+15,y-36,bone,2);
  b.dot(x+12,y-41+sin(t)*3,'ffe1a3');
 }
 b.poly(p[2],x-6,y-32,x+9,y-27+dy,x+6,y-19+dy,x-9,y-24);
 b.line(x-6,y-32,x+8,y-27+dy,p[4],2);
 b.line(x+7,y-25+dy,x+13,y-27+dy,'f9d4bb',3);b.line(x+12,y-27+dy,x+14,y-29+dy,bone);
 for(let j=0;j<8;j++){
  const a=t+TAU*j/8;b.dot(19*cos(a),-22+18*sin(a*2),p[4]);
  if(j%3===0)spark(b,20*cos(a),-22+18*sin(a*2),p[3],1+R(A(cos(a))*1.4));
 }
}
function mordren(b,t,greet){
 const y=R(sin(t)),skin='ad5739',brass='dc9950';
 const swing=greet?.2+.15*sin(t):ease((sin(t-1.2)+.8)/1.8),drop=ease((swing-.69)/.31);
 for(let s of [-1,1]){
  const x=s*7;b.line(0,-17,x,-4,ink,10);b.line(0,-17,x,-4,'583430',8);
  b.box(x-5,-6,12,6,ink);b.box(x-4,-5,10,4,'6f412c');b.line(x-3,-5,x+4,-5,brass);
 }
 b.poly(ink,-13,y-30,-6,y-36,8,y-35,16,y-28,10,y-9,-12,y-9);
 b.box(-12,y-30,26,14,'d6ac7c');b.box(-13,y-25,26,9,'a07154');
 b.poly('80342b',-8,y-32,8,y-31,11,y-9,3,y-7,-10,y-10);
 for(const x of [-8,6]){b.line(x,y-33,x+1,y-11,'4c2c27',3);b.dot(x+1,y-27,brass);b.dot(x+1,y-25,bone)}
 for(let i=0;i<4;i++){
  b.dot(-5+i*3,y-27,gold);b.dot(-5+i*3,y-26,'69352a');
  b.line(7+i,y-18,8+i,y-10,i%2?'622c24':'a24e2c');
 }
 b.line(-7,y-30,6,y-30,'cb7640');b.line(-8,y-11,6,y-9,'a14e31');
 b.box(-12,y-19,23,4,'36202a');b.box(-2,y-19,6,4,brass);b.box(-1,y-18,4,2,ink);
 b.box(-14,y-16,8,10,ink);b.box(-13,y-15,6,8,'935035');b.line(-14,y-13,-8,y-13,brass);
 b.stamp(-6,y-46,['....XXXXXX....','..XXddddddXX..','.XceeeeddddcX.','XcddddccccccX.','XbbbbbbbbbbbbX','XcccddddccddcX','XcdccWWWcWWccX','XccdcXXddcXXcX','.XccddceeedccX','.XbWbbddddWbX.','.XbbWWWWWbbWX.','..XWWbbbbWWWX.','..XbWWWWWWbbX.','...XbbWWWbbX..','....XbbWWbX...','.....XbbbX....','.......XX.....'],{b:'a68f8a',c:'8c4938',d:'c87a4d',e:'f1a270'});
 b.line(11,y-27,15,-16,skin,6);b.box(11,-19,8,7,'48262a');b.line(11,-18,17,-18,brass);
 b.box(17,-5,20,5,'502c2b');b.box(19,-10,14,6,'45384a');
 b.poly(ink,12,-16,40,-16,33,-10,19,-10);b.line(15,-15,38,-15,'938a99',2);b.line(22,-16,33,-16,'ff7727',2);
 const hx=R(-6+drop*18+swing*4),hy=R(y-27-7*swing+drop*14);
 b.line(-11,y-26,-15,y-20,ink,8);b.line(-11,y-26,-15,y-20,skin,6);
 b.line(-15,y-20,hx,hy,ink,7);b.line(-15,y-20,hx,hy,'794131',5);
 const w=b.local(hx,hy,-1.92+swing*.4+drop*1.53);
 w.l(-7,0,14,0,ink,4);w.l(-7,0,14,0,brass,2);
 w.p(ink,9,-7,17,-7,17,5,9,5);w.p('655467',10,-6,16,-6,16,4,10,4);w.l(10,-5,15,-5,'c9b39a');w.l(11,3,15,3,'ff9852');
 b.box(hx-3,hy-2,6,5,'492425');b.line(hx-2,hy-2,hx+2,hy-2,brass);
 if(greet){
  const Y=-31+3*sin(t);
  b.line(11,y-26,16,-22,ink,7);b.line(11,y-26,16,-22,skin,5);
  b.line(16,-22,19,Y,'4b2928',6);b.line(16,-22,19,Y,'8f482b',4);
  b.box(16,Y-4,7,7,ink);b.box(17,Y-4,5,5,'bf754f');b.line(16,Y+1,22,Y+1,brass)
 }
 if(drop>.9)for(let j=0;j<6;j++)spark(b,26+8*sin(t*5+j*4),-17-A(12*cos(t*5+j)),j%2?'ff6616':gold,1);
}
function hood(b,p,x,y,k,open){
 const ac=k==='acolyte',mage=k==='mage',nyra=k==='nyra',w=k==='wraith';
 const top=mage?-14:ac?-13:-9,tip=x+(mage?-5:ac?0:w?6:1);
 b.poly(ink,x-10,y+8,x-8,y-4,tip,y+top,x+7,y-4,x+9,y+5,x+5,y+10,x-4,y+9);
 b.poly(p[2],x-9,y+7,x-7,y-4,tip,y+top+1,x+6,y-4,x+7,y+4,x,y+7);
 b.poly(p[3],x-8,y,x-5,y-5,tip,y+top+1,x+6,y-4,x+3,y-4);
 b.poly(ink,x-4,y+4,x+3,y-4,x+7,y,x+6,y+7,x+1,y+8);
 const edge=nyra||ac?gold:p[4];
 b.line(x-5,y+5,x+3,y-4,edge);b.line(x+3,y-4,x+7,y,edge);
 b.line(x-7,y+1,tip,y+top+1,p[4]);
 if(ac){b.line(tip,y+top+1,x+6,y-5,gold);b.line(x-6,y-3,tip,y+top+1,gold)}
 if(nyra){
  b.poly('9b5745',x-3,y+4,x+3,y-3,x+6,y,x+5,y+6,x+1,y+7);
  b.line(x,y+5,x+5,y+5,'e2a580');b.dot(x+2,y+2,ink);b.dot(x+5,y+2,ink);
  b.line(x,y+7,x+5,y+6,bone,2);
 }else{
  const eye=w?'8bffff':mage?'ff9cff':'ff8a44';
  b.box(x+1,y+2,open?3:2,open?2:1,eye);b.dot(x+6,y+1,eye);
 }
}
function robed(b,k,a,m,q,t){
 const nyra=k==='nyra',w=k==='wraith',arch=k==='archer',cult=k==='cultist',ac=k==='acolyte';
 const p=colors[k].split(' '),run=a==='run',wind=a==='windup',strike=a==='attack',dead=a==='dead',stun=a==='stagger';
 const cast=wind?ease(q/.72):strike?1-ease(q):0,hit=wind?ease((q-.78)/.22):strike?1-ease(q/.7):0;
 const x=R((run?3:0)+(cult?4:0)+hit*5-(a==='hurt'?4*sin(q*Math.PI):0)+(stun?4:0));
 const y=R(sin(t)*(w?3:1)+(dead?5*q:stun?4:cult?5:0)+(run?A(sin(t))*2:0));
 if(!w)for(let j of [-1,1]){
  const X=R(j*(5+(run?sin(t)*6:0))),Y=R(run?Math.min(0,j*cos(t)*5):0);
  b.line(2*j,-15,X,Y-2,ink,5);b.line(2*j,-15,X,Y-2,arch||cult?'927264':p[1],3);
  b.box(X-2,Y-4,7,4,ink);b.line(X-1,Y-3,X+3,Y-3,p[3],2);
 }
 if(w){
  for(let j=0;j<8;j++)for(let i=0;i<32;i++){
   const f=i/31,u=x-8+j+R(sin(t*2-f*8+j*.5)*4)-R(f*(14+4*sin(t)));
   b.box(u,y-33+i,1+(i<20?3:1),2,p[(j+R(f*5))%5]);
  }
 }else cloth(b,p,x,y-27,nyra?13:11,arch||cult?14:ac?23:25,t,!nyra,run?7:3);
 b.poly(p[1],x-8,y-29,x+5,y-32,x+8,y-21,x+2,y-14,x-9,y-18);
 b.poly(p[3],x-1,y-28,x+5,y-29,x+6,y-19,x+1,y-14);
 if(!w){
  b.line(x-7,y-19,x+6,y-20,'392131',3);b.box(x,y-21,4,3,gold);b.dot(x+1,y-20,ink);
  if(!arch&&!cult){
   b.line(x+3,y-19,6,y-4,nyra?'c1939d':p[4],4);b.line(x+5,y-19,8,y-4,gold);
   b.line(x-6,y-31,x+1,y-23,gold);b.line(x+1,y-23,x+7,y-31,gold);b.ring(x+1,y-23,2,gold);
  }
 }
 if(cult||arch){
  for(let i=0;i<5;i++)b.line(x-9+i*3,y-17,x-15+i*3,y-7-sin(i)*3,i%2?p[3]:p[1],2);
  b.box(x-12,y-18,7,7,ink);b.box(x-11,y-17,5,5,'79452a');b.dot(x-9,y-15,gold)
 }
 if(ac){
  b.poly(p[2],x-4,y-19,x+3,y-20,x+8,y-5,x-3,y-8);
  b.line(x-4,y-19,x-4,y-7,gold);b.line(x-3,y-7,x+7,y-5,gold);
  b.ring(x+1,y-13,3,gold);b.dot(x+1,y-17,gold);
 }
 if(arch){
  for(let i=0;i<4;i++){
   const X=x-10-i*3;b.line(X,y-42+i*2,x-7,y-17,'976041');b.line(X-1,y-43+i*2,X+1,y-39+i*2,'e1be87')
  }
  b.line(x-13,y-30,x-8,y-15,ink,7);b.line(x-13,y-30,x-8,y-15,'784037',5);b.line(x-15,y-29,x-10,y-30,gold)
 }
 hood(b,p,x+(arch||cult||w?3:0),y-36+(stun?2:0),k,wind);
 b.line(x-8,y-28,x+1,y-25,p[1],3);b.line(x-8,y-29,x+1,y-26,p[4]);
 const hand=(X,Y,J,K,col)=>{
  b.line(X,Y,J,K,ink,5);b.line(X,Y,J,K,col,3);b.line(X,Y-1,J,K-1,p[4]);
  b.box(J-1,K-1,4,3,'c79270');b.dot(J+2,K-1,bone)
 };
 if(arch){
  const draw=cast*(1-hit),X=R(x+12+5*cast),Y=R(y-16-9*cast),n=R(X-4-14*draw);
  hand(x+4,y-24,X,Y,p[2]);hand(x-6,y-24,n,Y,p[3]);
  for(let d of [-1,1]){
   b.line(X,Y,X-2,Y+d*10,ink,3);b.line(X-2,Y+d*10,X-7,Y+d*16,ink,3);
   b.line(X,Y,X-2,Y+d*10,gold);b.line(X-2,Y+d*10,X-7,Y+d*16,gold);b.line(X-7,Y+d*16,n,Y,'dec0a2');
  }
  if(!strike){b.line(n,Y,X+7,Y,bone);b.poly(gold,X+5,Y-2,X+10,Y,X+5,Y+2)}
 }else if(cult){
  for(let i=0;i<6;i++){const u=x-9-3*cos(i*2),v=y-26+sin(i*2)*4;b.box(u-2,v-2,5,5,'6b6027');b.box(u-1,v-1,3,3,'c8b83c');b.dot(u,v-1,bone)}
  const X=R(x+12+hit*5),Y=R(y-19-14*cast+11*hit);
  hand(x-6,y-24,X,Y,p[3]);b.box(X,Y,3,5,'8aac45');
  b.poly(ink,X-1,Y+2,X+4,Y+2,X+7,Y+9,X+3,Y+12,X-3,Y+10,X-4,Y+7);
  b.box(X-2,Y+6,8,4,'b6d633');b.line(X-1,Y+6,X+4,Y+6,'f1ff6c');b.dot(X-2,Y+7,bone);
  if(wind)for(let i=0;i<5;i++)b.dot(X+6*sin(i*6+t),Y+5-(i*3+t)%15,'dfff5f');
 }else if(w){
  const X=x+11+11*hit,Y=y-23-10*cast+13*hit;
  hand(x-6,y-25,X,Y,p[3]);
  b.line(x+4,y-26,x+15,y-25-7*cast,p[4],2);b.line(x+15,y-25-7*cast,x+18,y-22-7*cast,p[5]);
  const blade=b.local(X,Y,-2.25*cast+2.43*hit+.41);
  blade.l(-6,0,7,0,'a9ae9e',3);
  blade.p('267777',3,-5,11,-3,16,3,17,10,14,15,13,6,9,2,3,1);
  blade.l(4,-4,12,-1,'bbffff',2);blade.l(12,-1,16,6,'8efffc',2);blade.l(16,6,14,14,'d9fff3');
 }else if(ac){
  const X=x+12+6*hit,Y=y-20-14*cast+(m==='slash'?17*hit:0);
  hand(x+3,y-26,X,Y,p[3]);hand(x-6,y-22,x-11,y-16+sin(t)*2,p[2]);
  const bell=b.local(X,Y,cast*1.1+sin(t)*.15);
  bell.l(0,0,0,5,gold,2);bell.p(ink,-3,2,3,2,6,10,-6,10);
  bell.p('bc7736',-2,3,2,3,4,9,-4,9);bell.l(-5,9,5,9,gold,2);bell.l(2,4,3,8,bone);bell.d(0,11,gold);
  if(wind&&m==='mend')for(let i=0;i<3;i++)b.ring(X,Y,7+i*3+R(q*4),i?'ffb74c':'fffca6');
 }else{
  const X=nyra?x-13:x+13+hit*6,Y=R(y-40-5*cast+3*hit);
  b.line(X,-1,X,Y,ink,4);b.line(X,-1,X,Y,gold,2);b.line(X-1,-4,X-1,Y,'8b5034');
  b.ring(X,Y,7,'ab733e');b.ring(X,Y,6,gold);gem(b,X,Y,3,'8c40c1','ed91ff');
  spark(b,X+3*cos(t),Y+4*sin(t),'f7c8ff',nyra?2:3);
  hand(x+(nyra?-5:4),y-24,X,y-21-4*cast,p[2]);
  if(nyra){
   b.poly(ink,x,y-24,x+10,y-28,x+13,y-14,x+2,y-12);
   b.poly('7b4635',x+1,y-23,x+9,y-26,x+11,y-15,x+3,y-13);
   b.line(x+2,y-23,x+9,y-26,gold);b.line(x+4,y-14,x+11,y-16,gold);
   if(a==='greet'){
    const left=x-1+R(cos(t)*3);
    b.poly(ink,left,y-24,x+7,y-22,x+16,y-25,x+15,y-17,x+7,y-14,left,y-16);
    b.poly('d3ad76',left+1,y-23,x+7,y-21,x+14,y-24,x+14,y-18,x+7,y-15,left+1,y-17);
    b.line(x+7,y-21,x+7,y-15,'8c572d');
    b.poly(bone,x+7,y-17,x+7,y-22,x+7+cos(t)*6,y-26,x+8+cos(t)*5,y-20);
    spark(b,x+7,y-29+sin(t)*2,'e9bafa',2)
   }
   hand(x+10,y-21,x+5,y-17,p[3]);
  }else{
   hand(x-7,y-26,x+6+9*hit,y-16-6*cast,p[3]);
   if(wind)for(let i=0;i<5;i++)spark(b,X+10*cos(t+i*4),Y+11*sin(t+i*4),'d26aff',2)
  }
 }
}
module.exports={elara,mordren,robed};
