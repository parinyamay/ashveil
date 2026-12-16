// Shared integer raster primitives for runtime poses and the offline atlas.
const PixelArt=(()=>{
// Integer raster primitives. Coordinates are relative to the soles, facing right.
const {round:R,abs:A,max,min,cos,sin}=Math;
const ink='140f1c',bone='fff1ce',gold='e5a650';
function brush(png,ox,oy){
 const colors=new Map(),view=new DataView(png.data.buffer,png.data.byteOffset,png.data.byteLength);
 function dot(x,y,color){
  x=R(x)+ox;y=R(y)+oy;
  if(!color||x<0||x>=png.width||y<0||y>=png.height)return;
  let rgba=colors.get(color);
  if(!rgba){rgba=parseInt(color+'ff',16);colors.set(color,rgba)}
  view.setUint32((y*png.width+x)*4,rgba);
 }
 function box(x,y,w,h,col){for(let j=0;j<R(h);j++)for(let i=0;i<R(w);i++)dot(x+i,y+j,col)}
 function line(x,y,X,Y,col,w=1){
  const n=max(1,Math.ceil(max(A(X-x),A(Y-y)))),r=Math.floor(w/2);
  for(let i=0;i<=n;i++)box(x-r+(X-x)*i/n,y-r+(Y-y)*i/n,w,w,col);
 }
 function poly(col,...p){
  const ys=p.filter((_,i)=>i%2);
  for(let y=Math.floor(min(...ys));y<=max(...ys);y++){
   const cuts=[];
   for(let i=0;i<p.length;i+=2){
    const j=(i+2)%p.length,a=p[i+1],b=p[j+1];
    if((a<=y&&b>y)||(a>y&&b<=y))cuts.push(p[i]+(y-a)/(b-a)*(p[j]-p[i]));
   }
   cuts.sort((a,b)=>a-b);
   for(let j=0;j<cuts.length;j+=2)for(let x=R(cuts[j]);x<=R(cuts[j+1]);x++)dot(x,y,col);
  }
  for(let i=0;i<p.length;i+=2)line(p[i],p[i+1],p[(i+2)%p.length],p[(i+3)%p.length],col);
 }
 function stamp(x,y,rows,palette,flip=false){
  const pal={X:ink,W:bone,G:gold,...palette};
  rows.forEach((r,j)=>[...r].forEach((k,i)=>{if(pal[k])dot(x+(flip?r.length-1-i:i),y+j,pal[k])}));
 }
 function ring(x,y,r,col){
  for(let i=0;i<r*8;i++)dot(x+r*cos(i*Math.PI/(4*r)),y+r*sin(i*Math.PI/(4*r)),col);
 }
 function local(x,y,angle=0){
  const pt=(a,b)=>[x+cos(angle)*a-sin(angle)*b,y+sin(angle)*a+cos(angle)*b];
  return {
   l:(a,b,d,e,col,w)=>line(...pt(a,b),...pt(d,e),col,w),
   p:(col,...v)=>{const out=[];for(let i=0;i<v.length;i+=2)out.push(...pt(v[i],v[i+1]));poly(col,...out)},
   d:(a,b,col)=>dot(...pt(a,b),col)
  };
 }
 return {dot,box,line,poly,stamp,ring,local};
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
return {weapon,brush,ink,bone,gold,R,A,cos,sin};
})();
if(typeof module!=='undefined')module.exports=PixelArt;
