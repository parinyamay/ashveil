// Offline validation for artists. The runtime and Node game tests need no pngjs.
const {PNG}=require('pngjs');
const fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const {sheets,link}=require('../../ashveil/dist/sprites.js');
let rows=0,frames=0;
const errors=[];
for(const [kind,s] of Object.entries(sheets)){
 const png=PNG.sync.read(fs.readFileSync(path.join(__dirname,'../../ashveil/dist',s.file)));
 const hashes=new Map();
 let carry=null;
 for(const [j,name] of s.rows.entries()){
  rows++;
  const rgba=png.data.subarray(j*s.height*png.width*4,(j+1)*s.height*png.width*4);
  const hash=createHash('sha256').update(rgba).digest('hex');
  if(hashes.has(hash))errors.push(kind+' duplicate '+name+' and '+hashes.get(hash));
  hashes.set(hash,name);
  const unique=new Set();
  for(let i=0;i<s.count;i++){
   frames++;
   let touched=false,opaque=0;
   const pixels=createHash('sha256');
   for(let y=0;y<s.height;y++){
    const start=(y*png.width+i*s.width)*4;
    pixels.update(rgba.subarray(start,start+4*s.width));
    for(let x=0;x<s.width;x++)if(rgba[start+x*4+3]){
     opaque++;
     if(x===0||x===s.width-1||y===0||y===s.height-1)touched=true;
    }
   }
   if(touched||opaque<70)errors.push([kind,name,i,'touches boundary or empty'].join(' '));
   const signature=pixels.digest('hex');
   unique.add(signature);
   if(kind==='hero'&&/-(attack|heavy)/.test(name)){
    if(i===0&&carry!==null&&carry!==signature)errors.push(name+' starts in a different pose');
    if(i===link*(s.count-1))carry=/-(attack4|heavy3)$/.test(name)?null:signature;
   }
  }
  if(unique.size<4)errors.push(kind+' '+name+' has fewer than four distinct poses');
 }
}
if(errors.length){console.error(errors.join('\n'));process.exitCode=1}
else console.log(Object.keys(sheets).length+' sheets, '+rows+' distinct tracks, '+frames+' frames with transparent margins.');
