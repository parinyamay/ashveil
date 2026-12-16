// ASHVEIL • "Vespers under the black sun" — 6/8, D minor.
// Each row gives a bass, three string voices, and the tune as [eighth, note, length].
const Score = (() => {
  const verse = [
    [38,50,57,65, [[0,69,2.7],[3,67,.9],[4,65,1],[5,64,.9]]],
    [34,53,58,62, [[0,62,3.7],[4,57,1.8]]],
    [41,53,57,60, [[0,60,1.8],[2,62,.9],[3,65,2.8]]],
    [36,52,55,60, [[0,64,3],[3,60,1.5],[5,64,.85]]],
    [31,50,55,58, [[0,67,2.7],[3,65,.9],[4,64,.9],[5,62,.8]]],
    [34,50,53,58, [[0,65,3.8],[4,69,1.7]]],
    [33,52,57,62, [[0,70,1.8],[2,69,.9],[3,64,2.8]]],
    [33,49,55,64, [[0,61,4],[5,57,.9]]],
    [38,53,57,62, [[0,62,1.9],[2,65,.85],[3,69,2.6]]],
    [36,52,55,60, [[0,72,3.5],[4,70,.8],[5,67,.8]]],
    [34,50,53,58, [[0,69,2.6],[3,65,1.9],[5,62,.8]]],
    [29,48,53,57, [[0,60,4],[4,57,1.8]]],
    [31,50,55,58, [[0,58,1.8],[2,62,.9],[3,67,2.7]]],
    [39,51,55,58, [[0,70,2.7],[3,67,1.8],[5,63,.8]]],
    [33,49,52,57, [[0,64,1.8],[2,62,.8],[3,61,2.8]]],
    [38,50,53,57, [[0,62,4.7]]]
  ];
  const dawn = [
    [34,50,53,58,[[0,62,2.9],[3,65,2.8]]],
    [36,52,55,60,[[0,67,3],[3,72,1.8],[5,70,.9]]],
    [38,50,54,57,[[0,69,2],[2,66,1],[3,62,3]]],
    [38,50,57,62,[]]
  ];
  const ashes = [
    [38,50,53,57,[[0,65,2],[2,64,1],[3,62,2.8]]],
    [34,50,53,58,[[0,57,4]]],[33,49,52,57,[[0,55,2],[2,52,3]]],
    [38,50,57,62,[[0,50,4]]]
  ];
  // Chapter I • "The red thread". Each bar starts with a chord voicing,
  // then up to six eighths of melody. 0 sustains, -1 leaves a breath.
  // Elara's A–F–E–D returns at the shrine and after the bell falls silent.
  const d=[38,50,53,57], dm9=[38,53,57,64], bb=[34,50,53,58],
    c=[36,48,52,55], g=[31,50,55,58], a=[33,49,52,57], f=[41,48,53,57],
    eb=[39,51,55,58], sus=[33,50,52,57], open=[38,50,57,62],
    em=[40,52,55,62], am=[33,48,52,57], gm9=[31,53,58,69],
    dim=[37,49,55,58], major=[38,50,54,57];
  const chapter={
    bridge:[[open,50,57,62,65,64,62],[eb,63,58,0,67,65,63],[g,55,62,67,70,69,67],[a,64,61,57,0,61,64],
      [d,69,65,64,62,0,57],[bb,58,62,65,70,69,65],[dim,64,67,70,73,0,70],[sus,69,64,62,61,0,57]],
    intro:[[open,69,0,0,65,64,62],[bb,62,0,0,-1],[eb,63,0,0,67],[sus,64,0,0,62,61],
      [d,57,0,0,62],[g,58,0,0,55],[dim,52,0,0,55],[a,61,0,0,-1]],
    hub:[[dm9,69,0,65,64,0,62],[bb,62,0,0,-1,65],[f,60,0,0,65,0,69],[c,67,0,0,-1,64],
      [g,62,0,67,70],[bb,69,0,0,65,0,62],[sus,64,0,0,62],[open,62,0,0,-1]],
    ramparts:[[d,62,0,57,62,65,0],[c,67,0,0,64,0,60],[bb,65,0,62,58,0,62],[a,61,0,0,-1,57,61],
      [d,65,0,64,62,0,69],[f,72,0,0,69,0,65],[g,67,0,65,62,0,58],[a,57,0,61,64,0,61]],
    woods:[[g,-1,74,0,70,0,69],[eb,67,0,0,-1,63],[bb,-1,65,0,70,72,74],[gm9,69,0,0,-1],
      [em,71,0,67,0,64],[am,-1,69,0,72],[d,69,0,65,0,62],[open,-1,62,0,69,0,72]],
    gaol:[[am,57,0,0,-1],[bb,-1,0,58,57,0,53],[em,52,0,0,55],[dim,-1,0,55,0,58],
      [d,57,0,0,62],[eb,63,0,0,-1],[sus,62,0,0,57,0,52],[a,49,0,0,-1]],
    cloister:[[open,62,0,0,69],[dm9,65,0,64,62],[eb,63,0,0,67,0,70],[bb,69,0,0,65],
      [g,67,0,0,62],[dim,61,0,0,64,0,67],[sus,69,0,0,62],[a,61,0,0,-1]],
    keeper:[[d,62,0,0,57,62,63],[eb,67,0,63,0,62],[d,65,0,64,62,0,57],[dim,58,0,0,61],
      [g,67,0,0,70,69,67],[eb,70,0,67,63],[sus,64,0,62,57,0,62],[a,61,0,0,-1,57,61]],
    resonance:[[eb,75,0,74,70,67,0],[d,69,0,65,64,62,0],[dim,61,0,64,67,0,70],[d,69,0,0,62,65,69],
      [bb,74,0,70,69,0,65],[g,67,70,0,74,0,70],[dim,73,0,70,67,0,64],[a,61,64,67,69,0,73]],
    memory:[[bb,69,0,0,65,64,62],[f,60,0,0,65],[g,62,0,0,67,0,70],[c,72,0,0,-1],
      [bb,74,0,0,69],[sus,64,0,0,62],[major,66,0,0,69],[open,62,0,0,-1]]
  };
  const steps={home:.35,explore:.292,boss:.225,enraged:.195,pause:.41,victory:.34,death:.59,bridge:.295,
    intro:.43,hub:.50,ramparts:.39,woods:.43,gaol:.445,cloister:.41,keeper:.238,resonance:.19,memory:.397};
  // Escalate immediately. Hold a cleared phrase for four seconds before resolving.
  function mood(s){
    if(!s||!s.room)return 0;
    if(s.node.boss)return s.enemies[0]?.enraged?4:3;
    let n=0;
    for(const e of s.enemies){
      if(!e.hp||!e.alerted)continue;
      n=Math.max(n,e.elite?3:['windup','attack','stagger','hurt'].includes(e.action)||Math.abs(e.x-s.player.x)<95?2:1)
    }
    return n;
  }
  function create(ctx, destination, effects=destination) {
    function gain(dest, value) {
      const g = ctx.createGain();
      g.gain.value = value;
      g.connect(dest);
      return g;
    }
    const master = gain(destination, 0);
    const mix = gain(master, 1),airBus=gain(destination,0),pulse=gain(mix,0);
    let heat=0,pending=0,lastThreat=-10,airLevel=0,duckUntil=0;
    function duck(){duckUntil=ctx.currentTime+.32}
    function layers(t,rows){
      const beat=tick%6,bar=Math.floor(tick/6)%rows.length;
      if(!beat&&heat!==pending){
        // Resolve the last combat phrase over the incoming harmony.
        if(heat>=2&&!pending){
          const [,lo,mid,hi]=rows[bar][0];
          for(const [i,n] of [hi,mid,lo].entries())tone(t+i*.27,hz(n),pluck,.052,.016,.05,1.64,i*.32-.32)
        }
        heat=pending;pulse.gain.setTargetAtTime([0,.36,.77,1,1][heat],t,.44)
      }
      if(!heat)return;
      const chord=rows[bar][0];
      if(beat%3===0||heat>1&&beat===5){
        tone(t,110,bass,.125,.006,0,.42,.03,45,pulse);
        tone(t,hz(chord[0]),strings,.054,.038,.18,.54,-.32,0,pulse)
      }
      if(heat>1)tone(t,hz(chord[1+beat%3]),pluck,.048,.015,.03,.45,beat%2?.45:-.45,0,pulse);
      if(heat===3&&beat%3===0)tone(t,hz(chord[3]),reed,.058,.08,.3,.58,.35,0,pulse)
    }
    // A diffuse stereo hall with a short pre-delay and dark, decorrelated tails.
    const hall = ctx.createConvolver();
    const sr = ctx.sampleRate;
    const impulse = ctx.createBuffer(2, Math.floor(sr*2.7), sr);
    let seed = 1734;
    function noise() {
      seed = (Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/2147483648 - 1;
    }
    for (let c=0;c<2;c++) {
      const x = impulse.getChannelData(c);
      let prev = 0;
      for (let i=Math.floor(sr*.035);i<x.length;i++) {
        prev += .35 * (noise()-prev);
        x[i] = prev * (1-i/x.length)**4;
      }
    }
    hall.buffer = impulse;
    mix.connect(hall);
    hall.connect(gain(master,.36));
    const wave = harmonics => ctx.createPeriodicWave(new Float32Array(harmonics.length),new Float32Array(harmonics));
    const strings = wave([0,1,.48,.33,.23,.21,.08,.10,.04,.07,.03,.015]);
    const reed = wave([0,1,.24,.27,.06,.10,.03,.035]);
    const bass = wave([0,1,.47,.18,.08,.035]);
    const pluck = wave([0,1,.54,.38,.14,.05,.055]);
    let section, mode, level, next = 0, tick = 0, stopped = false;
    const hz = midi => 440*2**((midi-69)/12);
    function tone(t, freq, color, amp, attack, hold, release, pan=0, endFreq=0, bus=section) {
      const o = ctx.createOscillator(), p = ctx.createStereoPanner();
      p.pan.value = pan;
      p.connect(bus);
      if (color) o.setPeriodicWave(color);
      o.frequency.setValueAtTime(freq,t);
      if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq,t+.095);
      const env = gain(p,0);
      const a = t+attack, b = a+hold, end = b+release;
      env.gain.setValueAtTime(0,t);
      env.gain.linearRampToValueAtTime(amp,a);
      if (hold) env.gain.linearRampToValueAtTime(amp*.82,b);
      env.gain.exponentialRampToValueAtTime(.00001,end);
      o.connect(env);
      o.start(t);
      o.stop(end+.01);
    }
    function bell(t, note, amount, pan, bus=section) {
      const f=hz(note);
      for (const [mult,weight,len] of [[.5,.32,2.5],[1,1,4.3],[2.005,.32,3.4],[2.71,.18,1.9],[4.12,.08,1.3]]) {
        tone(t,f*mult,null,amount*weight,.006,0,len,pan,0,bus);
      }
    }
    function drum(t,amp,pitch) {
      tone(t,pitch*2.7,bass,amp,.004,0,1.1,0,pitch);
      tone(t,pitch*4.3,strings,amp*.37,.002,0,.42,-.14,pitch*1.56);
    }
    // One reusable filtered-noise sample. Short, bright grains sound like
    // embers, while overlapping slowed swells give wind and water.
    let air;
    function rustle(t,rate,amp,duration,pan,bus=airBus) {
      if(!air){
        air=ctx.createBuffer(1,Math.ceil(sr*1.6),sr);
        const data=air.getChannelData(0), k=1-Math.exp(-6600/sr);
        let x=0;
        for(let i=0;i<data.length;i++)data[i]=x+=k*(noise()-x);
      }
      const source=ctx.createBufferSource(), p=ctx.createStereoPanner();
      source.buffer=air;
      source.playbackRate.value=rate;
      p.pan.value=pan;
      p.connect(bus);
      const env=gain(p,0);
      env.gain.setValueAtTime(0,t);
      env.gain.linearRampToValueAtTime(amp,t+duration*(duration<.3?.04:.39));
      env.gain.exponentialRampToValueAtTime(.00001,t+duration);
      source.connect(env);
      source.start(t,.1*(1+noise()));
      source.stop(t+duration);
    }
    // Pass the game's effects gain as the third argument to create(). The
    // music slider then leaves interaction sounds audible at zero volume.
    function cue(name){
      if(stopped)return;
      const t=ctx.currentTime+.005;
      switch(name){
        case 'bell':
          bell(t,45,.21,-.09,effects);
          tone(t,165,bass,.23,.005,0,.83,0,42,effects);
          break;
        case 'fragment':
          [74,81,86].forEach((n,i)=>tone(t+i*.083,hz(n),null,.12-i*.025,.008,0,1.25,i*.32-.32,0,effects));
          break;
        case 'chest':
          rustle(t,1.4,.32,.14,-.14,effects);
          tone(t,205,pluck,.25,.004,0,.45,0,78,effects);
          bell(t+.13,69,.105,.19,effects);
          break;
        case 'travel':
          rustle(t,.52,.16,1.4,.2,effects);
          tone(t,73,bass,.19,.19,.1,.98,0,110,effects);
          tone(t+.2,220,reed,.095,.18,.06,1.1,-.2,0,effects);
      }
    }
    function playChapter(t,step,rows) {
      const bar=Math.floor(tick/6)%rows.length, beat=tick%6;
      const turn=Math.floor(tick/(6*rows.length))%4;
      const row=rows[bar], [low,lo,mid,hi]=row[0];
      const fast=mode==='resonance', fight=fast||mode==='keeper';
      const march=fight||mode==='ramparts'||mode==='bridge';
      const hushed=mode==='hub'||mode==='woods'||mode==='gaol';
      const side=bar%2?-.55:.55;
      if(!beat){
        tone(t,hz(low),bass,.079,.084,step*5.12,1.45);
        for(const [i,n] of [lo,mid,hi].entries()){
          const pan=[-.58,.26,.55][i], f=hz(n);
          tone(t+.015*i,f*.998,hushed?reed:strings,.034,.25,step*4.55,1.57,pan);
          tone(t+.022*i,f*1.003,hushed?null:reed,.017,.38,step*4.2,1.7,-pan);
        }
        if(mode==='intro'||mode==='cloister'||fight){
          if(bar%2===0)bell(t,low+(fight?12:24),fight?.067:.056,-.34);
        }
        if(mode==='woods'||mode==='gaol'||mode==='ramparts'||mode==='intro'){
          rustle(t,mode==='woods'?.47:.29,.063,step*8,side);
        }
      }
      const note=row[beat+1];
      // Leave a little more room for the environment on the third pass.
      if(note>0 && (turn!==2||march||bar%2===0)){
        let count=1;
        while(beat+count<6&&!row[beat+1+count])count++;
        const f=hz(note), sustain=step*count-.12;
        tone(t,f,hushed?null:reed,hushed?.043:.064,.067,sustain,.86,.13);
        tone(t+.015,f*1.002,hushed?reed:strings,.024,.084,sustain,.77,-.34);
        if(fight)tone(t,f/2,strings,.038,.022,sustain,.35,.32);
        if(mode==='memory'||mode==='cloister'&&count>=3)bell(t+.028,note+12,.023,side);
        if(turn%2&&count>2&&!fight)tone(t+step*1.5,f*2,pluck,.028,.015,0,1.7,-side);
      }
      const arp=turn%2?[hi,mid,lo,hi,lo+12,mid]:[lo,mid,hi,lo+12,hi,mid];
      if(march){
        if(!beat||beat===3&&(fight||bar%2)||fast&&beat===5)drum(t,beat?.085:.114,beat?73:52);
        tone(t,hz(low+(beat%3===2?12:0)),strings,fight?.063:.044,.022,step*.29,.32,-.24);
        if(fight||beat%3)tone(t+.013,hz(arp[beat]),pluck,.048,.013,.025,.96,beat%2?.39:-.46);
        if(fast)tone(t+.5*step,hz(arp[(beat+1)%6]),pluck,.039,.009,0,.55,.41);
      }else if(mode==='hub'||mode==='memory'||mode==='woods'){
        if(beat%3!==1)tone(t+.014,hz(arp[beat]),pluck,.053,.013,.03,1.62,beat%2?.29:-.49);
        if(mode==='hub'&&noise()>.1)rustle(t+step*.36,1.2+.6*noise(),.082,.082+.04*noise(),.46*noise());
      }else if(mode==='gaol'&&noise()>.52){
        const f=hz(arp[beat]+12);
        tone(t+.08,f*.69,null,.052,.006,0,.39,side,f);
        tone(t+.3,f,null,.014,.018,0,.64,-side);
      }else if(mode==='cloister'&&beat===3){
        tone(t,hz(hi+12),reed,.027,.25,.41,1.34,-side);
      }
    }
    function play(t,step) {
      const ending = mode==='victory'||mode==='death';
      const fight = mode==='boss'||mode==='enraged';
      const fast = mode==='enraged';
      const quiet = mode==='home'||mode==='pause'||ending;
      const rows = mode==='victory'?dawn:mode==='death'?ashes:verse;
      const bar = Math.floor(tick/6)%rows.length, beat = tick%6;
      const [low,a,b,c,melody] = rows[bar];
      const echo = Math.floor(tick/(rows.length*6))%2;
      if (!beat) {
        tone(t,hz(low),bass,.077,.081,5.1*step,1.2);
        for (const [i,n] of [a,b,c].entries()) {
          const pan = [-.57,.20,.55][i];
          tone(t+i*.013,hz(n)*.998,strings,.030,.21,4.8*step,1.6,pan);
          tone(t+i*.009,hz(n)*1.003,reed,.020,.31,4.5*step,1.7,-pan);
        }
        if (bar%4===0||ending||fight&&bar%2===0) bell(t,low+24,.058,-.26);
        if (fight || mode==='explore'&&bar%2===0) drum(t,.12,53);
      }
      for(const [at,n,dur] of melody) if (at===beat) {
        const length=dur*step;
        const vol = beat===0?.068:.059;
        const f=hz(n);
        tone(t,f,reed,vol,.044,Math.max(.025,length-.078),.69,.09);
        tone(t+.022,f*1.002,strings,.021,.064,Math.max(.025,length-.12),.63,-.23);
        if ((quiet||echo)&&dur>2.4) bell(t+.018,n+12,.022,.48);
        if (fight) tone(t,f/2,strings,.042,.03,length*.8,.45,.23);
      }
      if (!quiet) {
        const arp = echo?[a,c,b,a+12,c,b]:[a,b,c,b,a+12,b];
        const note = arp[beat];
        if (fight||beat!==0&&beat!==4) {
          tone(t+.009,hz(note),pluck,beat%3?.043:.054,.012,.024,1.04,beat%2?.42:-.48);
        }
        if (fight) {
          tone(t,hz(low+(beat%3===2?12:0)),strings,.068,.018,step*.34,.38,-.17);
          if (beat===3 || beat===5&&bar%2 || fast&&beat===2) drum(t,.093,beat===3?69:81);
          if (fast) tone(t+step*.5,hz(arp[(beat+1)%6]),pluck,.048,.009,.015,.61,.47);
        }
      } else if (beat===3&&!ending) {
        tone(t,hz(b),pluck,.047,.015,0,1.9,-.35);
      }
    }
    function update(scene, volume, options={}) {
      if (stopped) return;
      if(!Number.isFinite(steps[scene]))scene='home';
      const now = ctx.currentTime;
      const ambient=chapter[scene]?(options.ambient??volume):0;
      if(ambient!==airLevel){airBus.gain.setTargetAtTime(ambient,now,.14);airLevel=ambient}
      const desired=Math.min(3,Math.max(0,options.heat||0));
      if((volume||ambient)&&mode!==scene){heat=pending=0;lastThreat=-10;pulse.gain.setTargetAtTime(0,now,.28)}
      if(desired>=pending){pending=desired;lastThreat=now}
      else if(now-lastThreat>=4){pending=desired;lastThreat=now}
      const target = volume*(now<duckUntil?.42:1)*(scene==='pause'?.26:scene==='death'?.71:1);
      if (level!==target) {
        master.gain.setTargetAtTime(target,now,target===0?.009:now<duckUntil?.023:.14);
        level=target;
      }
      if (!target&&!ambient) {mode=null;return;}
      if (mode!==scene || next<now) {
        if (section) section.gain.setTargetAtTime(0,now,.4);
        section=gain(mix,0);
        section.gain.setTargetAtTime(1,now,.36);
        if (mode!==scene) tick=0;
        else tick=Math.ceil(tick/6)*6;
        mode=scene;
        next=now+.018;
      }
      while(next<now+.16) {
        const explore=['ramparts','bridge','cloister','woods','gaol'].includes(scene);
        if(explore)layers(next,chapter[scene]);
        const step=explore&&heat?[0,.343,.282,.248][Math.min(3,heat)]:
          steps[scene]*(explore&&options.trial?.94:1);
        if(!tick&&['keeper','resonance','boss','enraged'].includes(scene)){
          if(scene==='keeper'||scene==='resonance')bell(next,scene==='keeper'?38:45,.10,0);
          else drum(next,.18,scene==='boss'?46:64)
        }
        if(ambient&&tick%6===0)rustle(next,.38,.03,step*6,.16);
        if(chapter[scene])playChapter(next,step,chapter[scene]);
        else play(next,step);
        tick++;
        next+=step;
      }
    }
    function stop() {
      stopped=true;airBus.gain.setTargetAtTime(0,ctx.currentTime,.013);
      master.gain.setTargetAtTime(0,ctx.currentTime,.013);
    }
    return {update,stop,cue,duck,get intensity(){return heat}};
  }
  return {create,mood};
})();
if(typeof module!=='undefined')module.exports=Score;
