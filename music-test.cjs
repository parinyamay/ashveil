'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const Score = require('./ashveil/dist/music.js');

// Use a virtual clock. Track the requested voices and routing, without a sound device.
function studio(){
  const voices=[], targets=[];
  function param(){
    function set(value,time){
      assert.ok(Number.isFinite(value) && Number.isFinite(time) && time>=0,'valid audio automation');
      this.value=value;
    }
    return {setValueAtTime:set,linearRampToValueAtTime:set,exponentialRampToValueAtTime:set,
      setTargetAtTime(value,time,decay){targets.push({value,time,decay})}};
  }
  function node(){return {connect(out){this.out=out}}}
  function voice(){
    return {...node(),frequency:param(),playbackRate:param(),setPeriodicWave(){},
      start(t){this.startTime=t;voices.push(this)},stop(t){this.endTime=t}};
  }
  const ctx={
    currentTime:0, sampleRate:12000, destination:node(),
    createGain:()=>({...node(),gain:param()}),
    createStereoPanner:()=>({...node(),pan:param()}),
    createConvolver:node,createPeriodicWave:()=>({}),
    createBuffer:(n,size)=>({getChannelData:()=>new Float32Array(size)}),
    createOscillator:voice,createBufferSource:voice
  };
  const effects=node(), score=Score.create(ctx,ctx.destination,effects);
  function play(mode,seconds,volume=1) {
    const offset=voices.length;
    for(let i=0;i<seconds*60;i++){
      score.update(mode,volume);
      ctx.currentTime+=1/60;
    }
    return voices.slice(offset);
  }
  return {ctx,score,play,voices,targets,effects};
}
const classic=['home','explore','boss','enraged','pause','victory','death'];
const story=['intro','hub','ramparts','woods','gaol','cloister','keeper','resonance','memory'];
for(const modes of [classic,story])test(modes===classic?'Classic score loops':'Story cues have distinct tunes and continue across loop boundaries',()=>{
  const tunes=new Set();
  for(const mode of modes){
    const {play}=studio(), notes=play(mode,48);
    assert.ok(notes.some(note=>note.startTime>46),mode+' score stopped scheduling');
    assert.ok(notes.every(n=>n.endTime>n.startTime && n.endTime-n.startTime<8),mode+' finite releases');
    const melody=notes.filter(n=>!n.buffer).slice(0,100).map(n=>Math.round(n.frequency.value));
    if(modes===story)assert.ok(!tunes.has(melody.join()),mode+' duplicated another tune');
    tunes.add(melody.join());
  }
});
test('Muting, scene changes, dropped frames and stopping preserve a bounded lookahead',()=>{
  const {play,voices,ctx,targets,score}=studio();
  play('intro',1);
  assert.equal(play('hub',2,0).length,0);
  assert.equal(targets.at(-1).value,0);
  assert.ok(play('woods',1).length);
  ctx.currentTime+=15;
  const recovered=play('woods',1/60);
  assert.ok(recovered.length && recovered.length<40);
  assert.ok(recovered.every(n=>n.startTime>=ctx.currentTime-1/60));
  assert.ok(play('keeper',1).length);
  assert.ok(play('resonance',1).length);
  const count=voices.length;
  score.stop();
  play('gaol',1);
  assert.equal(targets.at(-1).value,0);
  assert.equal(voices.length,count);
});
test('Unknown rooms use the home theme and leave the next scene playable',()=>{
  const {play}=studio();
  const pitches=notes=>notes.map(n=>n.frequency.value);
  assert.deepEqual(pitches(play('unknown',2)),pitches(studio().play('home',2)));
  assert.ok(play('gaol',2).length);
});
test('Chapter cues use the effects bus independently of music volume and respect stop',()=>{
  const {play,score,voices,effects}=studio();
  play('hub',1,0);
  for(const effect of ['bell','chest','fragment','travel']){
    const count=voices.length;
    score.cue(effect);
    assert.ok(voices.length>count,effect+' is audible with music disabled');
    for(let node of voices.slice(count)){
      while(node.out)node=node.out;
      assert.equal(node,effects,'routed to the game sound control');
    }
  }
  const count=voices.length;
  score.cue('unknown');
  score.stop();
  score.cue('bell');
  assert.equal(voices.length,count);
});
test('adaptive pulse changes on a bar and holds through short breaks',()=>{
 const {score,ctx}=studio();
 function run(heat,seconds){
  for(let n=0;n<seconds*60;n++){score.update('bridge',.75,{heat,ambient:.5});ctx.currentTime+=1/60}
  return score.intensity;
 }
 assert.equal(run(1,1),1);assert.equal(run(2,2),2);assert.equal(run(3,2),3);
 score.duck();assert.equal(run(0,3),3);assert.equal(run(0,4),0);
});
test('threat changes with alert, combat, elite and boss state',()=>{
 const e={hp:10,x:181},s={room:2,enemies:[e],node:{},player:{x:10}};
 assert.equal(Score.mood(s),0);e.alerted=true;assert.equal(Score.mood(s),1);
 e.action='windup';assert.equal(Score.mood(s),2);e.elite=true;assert.equal(Score.mood(s),3);
 e.hp=0;assert.equal(Score.mood(s),0);
 s.node.boss='keeper';e.enraged=true;assert.equal(Score.mood(s),4)
});
test('area rhythms and sound palettes remain distinct in full combat',()=>{
 const rhythms=new Set(),leads=new Set();
 for(const mode of ['hub','ramparts','woods','gaol','cloister','bridge','keeper','boss','enraged','resonance']){
  const {score,ctx,voices}=studio();
  for(let i=0;i<720;i++){score.update(mode,.75,{heat:2,room:1});ctx.currentTime+=1/60}
  const notes=voices.filter(v=>!v.buffer);
  rhythms.add([...new Set(notes.slice(0,40).map(v=>Math.round(100*v.startTime)))].join());
  leads.add(notes.slice(0,16).map(v=>Math.round(v.frequency.value)).join());
  assert(notes.every(v=>v.endTime>v.startTime&&v.endTime-v.startTime<8));
 }
 assert.equal(rhythms.size,10);assert.equal(leads.size,10)
});
test('rooms within ramparts switch arrangement even when the biome stays the same',()=>{
 const arrangements=new Set();
 for(const type of ['combat','elite','traversal','treasure']){
  const {score,ctx,voices}=studio();
  for(let i=0;i<240;i++){score.update('ramparts',1,{type,room:2});ctx.currentTime+=1/60}
  arrangements.add(voices.map(v=>Math.round(v.frequency.value)).join());
 }
 assert.equal(arrangements.size,4)
});
