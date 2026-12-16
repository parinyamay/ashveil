// Integer raster primitives. Coordinates are relative to the soles, facing right.
const {round:R,abs:A,max,min,cos,sin}=Math;
const ink='140f1c',bone='fff1ce',gold='e5a650';
function brush(png,ox,oy){
 const colors=new Map();
 function dot(x,y,color){
  x=R(x)+ox;y=R(y)+oy;
  if(!color||x<0||x>=png.width||y<0||y>=png.height)return;
  let rgba=colors.get(color);
  if(!rgba){rgba=parseInt(color+'ff',16);colors.set(color,rgba)}
  png.data.writeUInt32BE(rgba,(y*png.width+x)*4);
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
module.exports={brush,ink,bone,gold,R,A,cos,sin};
