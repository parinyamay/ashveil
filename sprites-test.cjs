const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const Sprites=require('./ashveil/dist/sprites.js');
const Combat=require('./ashveil/dist/core.js');
test('16 transparent sprite atlases have the declared layout and load before Art',()=>{
 const html=fs.readFileSync('ashveil/dist/index.html','utf8');
 assert.match(html,/src="sprites.js"[\s\S]*src="render.js"/);
 assert.equal(Object.keys(Sprites.sheets).length,16);
 for(const spec of Object.values(Sprites.sheets)){
  const png=fs.readFileSync('ashveil/dist/'+spec.file);
  assert.equal(png.toString('ascii',1,4),'PNG');
  assert.equal(png.readUInt32BE(16),spec.width*spec.count);
  assert.equal(png.readUInt32BE(20),spec.height*spec.rows.length);
  assert.equal(png[25],6);
 }
});
test('player motions are weapon specific, jumping and landing use distinct frames',()=>{
 const hero=Combat.newRun().player;
 for(const weapon of Object.keys(Combat.weapons)){
  for(const action of ['idle','run','attack','heavy','plunge','land','parry','riposte']){
   const frame=Sprites.frame({...hero,weapon,action,progress:.5},.4);
   assert.equal(frame.name,weapon+'-'+action);
  }
 }
 assert.equal(Sprites.frame({...hero,grounded:false,vy:170},0).name,'sword-jump');
 assert.equal(Sprites.frame({...hero,grounded:false,vy:-170},0).name,'sword-fall');
});
test('both boss phases retain distinct strikes and recovery',()=>{
 for(const [kind,moves] of [['boss','leap combo follow eruption slash lunge slam'],['keeper','swing slam delayed charge wave double repeat debris resonance']]){
  for(const enraged of [false,true])for(const move of moves.split(' '))for(const action of ['windup','attack']){
   const name=Sprites.frame({kind,enraged,move,action,progress:.8},0).name;
   assert.equal(name,(enraged?'II-':'')+move+'-'+action);
  }
 }
});
test('NPC loops advance and one-shot motions stop at their final frame',()=>{
 for(const kind of ['elara','mordren','nyra']){
  assert.notEqual(Sprites.frame({kind},0).index,Sprites.frame({kind},.5).index);
 }
 for(const kind of Object.keys(Sprites.sheets).filter(k=>!['elara','nyra','mordren'].includes(k))){
  const f=Sprites.frame({kind,action:'dead',progress:1,weapon:'sword'},0);
  assert.equal(f.index,Sprites.sheets[kind].count-1);
 }
});
test('runtime draws every character from a decoded atlas with the correct source and pivot',()=>{
 const vm=require('node:vm'),images=[];
 class Image{constructor(){this.naturalWidth=0;images.push(this)}}
 const runtime=vm.runInNewContext(fs.readFileSync('ashveil/dist/sprites.js','utf8')+'\nSprites',{Image});
 const calls=[],context={drawImage(...args){calls.push(args)}};
 for(const [kind,s] of Object.entries(runtime.sheets)){
  const unit={kind,action:'idle',grounded:true,weapon:'sword'};
  assert.equal(runtime.draw(context,unit,.4),false);
  const img=images.find(im=>im.src===s.file);img.naturalWidth=s.width*s.count;
  assert.equal(runtime.draw(context,unit,.4),true);
  const {index,row}=runtime.frame(unit,.4);
  assert.deepEqual(calls.pop(),[img,s.width*index,s.height*row,s.width,s.height,-s.x,-s.y,s.width,s.height]);
 }
 const render=fs.readFileSync('ashveil/dist/render.js','utf8');
 assert.match(render,/Sprites\.draw\(c,u,/);assert.match(render,/Sprites\.draw\(c,\{kind,action/);
});
test('no simulated combat pose falls through to the idle row',()=>{
 const names=new Set();
 for(const [kind,s] of Object.entries(Sprites.sheets)){
  for(const name of s.rows){
   const [first,second]=name.replace(/^II-/,'').split('-');
   const u={kind,weapon:first,move:first,action:second||first,enraged:name.startsWith('II-'),grounded:true,progress:.4};
   assert.equal(Sprites.frame(u,.18).name,name);
   names.add(kind+'/'+name);
  }
 }
 assert.ok(names.size>=200);
});
test('the three NPCs respond to a nearby player with separate animated loops',()=>{
 for(const kind of ['elara','mordren','nyra']){
  const u={kind,action:'greet'};
  assert.equal(Sprites.frame(u,0).name,'greet');
  assert.notEqual(Sprites.frame(u,0).index,Sprites.frame(u,.75).index);
 }
});
