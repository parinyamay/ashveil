// Rebuild with Node 22 and pngjs 7. No raster libraries are used at runtime.
const {PNG}=require('pngjs');
const fs=require('node:fs'),path=require('node:path');
const {brush}=require('./pixels.cjs'),{armor,hound}=require('./figures.cjs'),{elara,mordren,robed}=require('./spirits.cjs');
const Kael=require('../../ashveil/dist/kael.js');
const {chains}=require('../../ashveil/dist/core.js');
const {link,sheets}=require('../../ashveil/dist/sprites.js');
const dest=path.resolve(__dirname,'../../ashveil/dist');
const plated=['hero','guard','knight','brute','warden','keeper','boss'];
function paint(k,s,row,i){
 const rage=row.startsWith('II-'),name=row.replace(/^II-/,'');
 const [m,a]=name.includes('-')?name.split('-'):[k==='hero'?'sword':'',name];
 const q=i/(s.count-(['run','idle','greet'].includes(a)?0:1)),t=q*Math.PI*2;
 const tile=new PNG({width:s.width,height:s.height});
 const b=brush(tile,s.x,s.y);
 const cut=/^(attack|heavy)([234]?)$/.exec(a);
 if(k==='hero' && (cut||a==='idle')){
  const kind=cut?cut[1]:a,n=cut?Number(cut[2])||1:0;
  const follow=cut&&n<chains[kind];
  const progress=follow?Math.min(1,q/link):q;
  const recovery=follow?Math.max(0,(q-link)/(1-link)):0;
  const {img,ox,oy}=Kael.pose(m,kind,n,progress,recovery,cut?0:Math.sin(t)*.9);
  for(let y=0;y<img.height;y++)for(let x=0;x<img.width;x++){
   const start=(y*img.width+x)*4;
   if(!img.data[start+3])continue;
   const xx=x-ox+s.x,yy=y-oy+s.y;
   if(xx<0||xx>=s.width||yy<0||yy>=s.height)throw Error('Cropped '+name);
   tile.data.set(img.data.subarray(start,start+4),(yy*s.width+xx)*4);
  }
  return tile;
 }
 if(k==='elara')elara(b,t,a==='greet');
 else if(k==='mordren')mordren(b,t,a==='greet');
 else if(plated.includes(k))armor(b,k,a,m,q,t,rage);
 else if(k==='hound')hound(b,a,q,t);
 else robed(b,k,a,m,q,t);
 // Turn a tucked pose around its centre, or bring the fallen figure to the floor.
 if(a!=='roll'&&a!=='dead')return tile;
 const out=new PNG({width:s.width,height:s.height});
 const roll=a==='roll',angle=q*(roll?Math.PI*2:1.42),co=Math.cos(angle),si=Math.sin(angle);
 const scale=roll?1-.35*Math.sin(q*Math.PI):1;
 const center=roll?-16:-8;
 const offset=roll?-16:-8-7*q;
 for(let y=0;y<s.height;y++)for(let x=0;x<s.width;x++){
  const X=x-s.x,Y=y-s.y-offset;
  const u=Math.round((X*co+Y*si)/scale+s.x),v=Math.round((Y*co-X*si)/scale+center+s.y);
  if(u>=0&&v>=0&&u<s.width&&v<s.height)out.data.writeUInt32BE(tile.data.readUInt32BE((v*s.width+u)*4),(y*s.width+x)*4)
 }
 return out;
}
function build(){
 let total=0;
 for(const [kind,s] of Object.entries(sheets)){
  const atlas=new PNG({width:s.width*s.count,height:s.height*s.rows.length});
  const edges=new Set();
  for(const [r,row] of s.rows.entries())for(let i=0;i<s.count;i++){
   const tile=paint(kind,s,row,i);
   let pixels=0;
   for(let y=0;y<s.height;y++)for(let x=0;x<s.width;x++)if(tile.data[(y*s.width+x)*4+3]){
    pixels++;
    if(!x||!y||x===s.width-1||y===s.height-1)edges.add(row+' '+(!x?'L':!y?'T':x===s.width-1?'R':'B'));
   }
   if(pixels<70)throw Error('Empty frame '+kind+' '+row+' '+i);
   tile.bitblt(atlas,0,0,s.width,s.height,i*s.width,r*s.height);total++;
  }
  const buf=PNG.sync.write(atlas,{deflateLevel:9,deflateStrategy:0,filterType:0});
  fs.writeFileSync(path.join(dest,s.file),buf);
  console.log(kind,atlas.width,atlas.height,Math.round(buf.length/1024)+' KiB',[...edges].join(','));
 }
 console.log(total,'frames');
}
if(require.main===module)build();
module.exports={paint};
