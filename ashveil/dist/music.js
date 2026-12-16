// ASHVEIL • "Vespers under the black sun" — main theme in 6/8, D minor.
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
  // Each score has its own metre, eighth-note duration and bass progression.
  // Positive numbers start a note, zero sustains it, -1 breathes.
  const areas={
    hub:{step:.49,roots:[38,34,41,36,31,34,33,38],line:[
      [69,0,65,64,0,62],[62,0,0,-1,65,69],[72,0,69,0,67,65],[64,0,0,60,0,-1],
      [62,0,67,0,70,69],[65,0,62,0,60,58],[61,0,64,69,0,67],[65,64,62,0,0,-1]]},
    ramparts:{step:.333,roots:[38,38,34,36,38,41,31,33],line:[
      [50,0,50,53,57,0,-1,57],[60,57,53,0,50,0,-1,-1],[58,0,53,0,50,53,58,0],[55,0,52,48,0,-1,48,49],
      [50,0,57,57,62,0,65,62],[60,57,53,0,57,0,-1,53],[55,0,58,55,50,0,-1,50],[52,0,49,0,45,0,48,49]]},
    woods:{step:.378,roots:[43,39,46,41,43,48,39,41],line:[
      [86,0,82,81,0,79],[-1,75,79,82,0,-1],[77,0,82,0,84,86],[81,0,0,-1,-1,77],
      [79,82,86,0,89,86],[84,0,-1,79,75,0],[82,0,79,0,77,75],[77,0,81,0,84,0]]},
    gaol:{step:.401,roots:[33,34,33,28,29,26,34,28],line:[
      [45,0,0,-1,46,45,0,-1,40,0],[41,0,0,0,-1,46,0,0,-1,-1],
      [45,0,-1,52,0,51,0,46,45,0],[40,0,0,0,-1,-1,47,0,46,0],
      [41,0,0,48,0,0,-1,45,0,41],[38,0,45,0,0,41,40,0,-1,-1],
      [46,0,-1,53,0,52,0,46,0,41],[40,0,0,-1,41,40,0,0,-1,-1]]},
    cloister:{step:.522,roots:[36,43,32,39,41,36,31,36],line:[
      [72,0,0,0,67,0,68,0],[70,0,0,0,67,0,-1,-1],[68,0,72,0,75,0,74,72],[70,0,0,0,0,0,-1,67],
      [65,0,68,0,72,0,77,0],[75,0,0,74,72,0,67,0],[71,0,74,0,79,0,77,74],[72,0,0,0,0,0,-1,-1]]},
    bridge:{step:.213,roots:[40,41,40,38,36,35,41,35],line:[
      [64,67,71,76,0,71,67],[65,69,72,77,76,72,69],[64,67,71,79,0,76,71],[74,69,65,62,0,65,69],
      [72,76,79,84,0,79,76],[71,75,78,83,0,78,75],[77,76,72,69,65,69,72],[75,71,66,63,0,66,71]]}
  };
  const chapter={
    intro:[[open,69,0,0,65,64,62],[bb,62,0,0,-1],[eb,63,0,0,67],[sus,64,0,0,62,61],
      [d,57,0,0,62],[g,58,0,0,55],[dim,52,0,0,55],[a,61,0,0,-1]],
    keeper:[[d,62,0,0,57,62,63],[eb,67,0,63,0,62],[d,65,0,64,62,0,57],[dim,58,0,0,61],
      [g,67,0,0,70,69,67],[eb,70,0,67,63],[sus,64,0,62,57,0,62],[a,61,0,0,-1,57,61]],
    resonance:[[eb,75,0,74,70,67,0],[d,69,0,65,64,62,0],[dim,61,0,64,67,0,70],[d,69,0,0,62,65,69],
      [bb,74,0,70,69,0,65],[g,67,70,0,74,0,70],[dim,73,0,70,67,0,64],[a,61,64,67,69,0,73]],
    memory:[[bb,69,0,0,65,64,62],[f,60,0,0,65],[g,62,0,0,67,0,70],[c,72,0,0,-1],
      [bb,74,0,0,69],[sus,64,0,0,62],[major,66,0,0,69],[open,62,0,0,-1]]
  };
  const steps={home:.35,explore:.292,boss:.225,enraged:.195,pause:.41,victory:.34,death:.59,
    intro:.43,keeper:.238,resonance:.19,memory:.397};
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
    const mix = gain(master, 1),airBus=gain(destination,0);
    let heat=0,pending=0,lastThreat=-10,airLevel=0,duckUntil=0;
    function duck(){duckUntil=ctx.currentTime+.32}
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
    const horn=wave([0,1,.85,.61,.39,.32,.16,.09,.04]);
    const pipe=wave([0,1,.05,.11,.012,.02]);
    const organ=wave([0,1,.69,.12,.51,.04,.08,0,.15]);
    const choir=wave([0,1,.18,.05,.21,.58,.32,.04,.01,.12,.06]);
    const gut=wave([0,1,.12,.75,.17,.43,.11,.21,.03,.09]);
    const iron=wave([0,1,.07,.024,.6,.03,0,.43,.09,0,.26]);
    let room=0;
    function atmosphere(t){
      if(heat===pending)return;
      if(heat>=2&&!pending)tone(t,440,pipe,.032,.03,.32,1.5,.2);
      heat=pending;
    }
    function playArea(t,opts){
      const {line,step:base,roots}=areas[mode],size=line[0].length;
      const i=tick%size,bar=Math.floor(tick/size);
      if(!i){atmosphere(t);room=opts.room||0}
      const phrase=bar%line.length,turn=Math.floor(bar/line.length)%4;
      const row=line[phrase],root=roots[phrase],side=bar%2?-.48:.48;
      // In the second strain answer the lead with a lower fifth or a high octave.
      const raw=row[i],note=raw>0&&turn===2&&phrase%2===1?raw+(mode==='woods'||mode==='bridge'?-12:12):raw;
      const quiet=['treasure','rest','shrine','secret'].includes(opts.type);
      const step=base*[1,.94,.86,.79][heat]*(opts.trial?.94:1);
      const force=heat/3,accent=turn===1||turn===3||(room>0&&room%2===0);
      let length=1;
      while(i+length<size&&row[i+length]===0)length++;
      const sustain=step*length;
      const strike=(pitch,wave,level,release,pan=0,delay=0)=>
        tone(t+delay,hz(pitch),wave,level,.006,.018,release,pan);
      if(quiet){
        // Sanctuary and treasure rooms turn the local theme into a music box.
        if(!i)tone(t,hz(root),pipe,.072,.18,step*size*.7,1.05,-.18);
        if(note>0){
          strike(note,pluck,.112,1.81,side);
          tone(t+.011,hz(note)*2.009,null,.024,.009,0,1.13,-side)
        }
        if(i%2===1)strike(root+(i===1?19:12),pipe,.05,1.39,-side)
      }else if(mode==='hub'){
        // Felt keys over a walking left hand. No sustained string pad.
        if(note>0){
          strike(note,pluck,.158,2.55,.13);
          tone(t+.003,hz(note)*2.003,null,.042,.004,0,.62,.14);
        }
        if(!i)strike(root,bass,.14,3.3,-.23);
        if(i===2||i===4)strike(root+(i===2?7:12),pipe,.075,1.6,-.34);
        if(turn%2&&i===3)strike(root+19,pluck,.03,1.6,.33);
        if(!i||i===4)rustle(t+.17,1.4,.09,.11,.52*noise());
      }else if(mode==='ramparts'){
        // Four-square low brass calls, bowed ostinato and a marching snare.
        if(note>0)tone(t,hz(note),horn,.086,.046,sustain*.61,.26,-.22);
        if(i%2===0||heat>1)tone(t,hz(root+(i%4===2?7:0)),strings,.097,.024,.095,.21,.29);
        if(!i||i===4||i===7&&accent)drum(t,.19+force*.045,i?65:49);
        if(i===2||i===6||i===7&&heat>1){
          rustle(t,1.66,.32,.153,.23,section);
          if(heat===3||accent)rustle(t+.092,1.84,.19,.086,.27,section)
        }
        if(heat&&note>0&&i%2===0)strike(note+12,reed,.022+.021*force,.37,.4);
      }else if(mode==='woods'){
        // High breathy woodwind. A distant second flute answers over harp.
        if(note>0){
          tone(t,hz(note)*.983,pipe,.084,.061,sustain*.58,.33,side,hz(note));
          tone(t+step*1.45,hz(note)*1.002,null,.025,.09,.07,.77,-side);
          rustle(t,.82,.046,.25,side)
        }
        if(i%2===0||heat>1)strike(root+[0,7,12,19,7,12][i],pluck,.078,1.12,-side);
        if(!i)rustle(t,.24,.12,step*6,side);
        if(heat&&(!i||i===3||heat===3&&i===5))drum(t,.055+.07*force,92);
        if(accent&&i===4)strike(root+31,pipe,.035,.75,.48);
      }else if(mode==='gaol'){
        // Five slow beats grouped 3+2, bowed sub bass, chain and water.
        if(note>0)tone(t,hz(note),gut,.085,.14,sustain*.66,.52,-.13);
        if(!i||i===6)tone(t,hz(root)*1.06,bass,.155,.055,.34,.98,0,hz(root));
        if(i===3||i===8||heat>=2&&i%2===0){
          strike(root+30,iron,.054,.58,side);
          tone(t+.053,hz(root+30)*1.419,null,.027,.003,0,.79,-side);
          rustle(t,1.87,.146,.12,side,section)
        }
        if(i===1||i===7)tone(t+.06,hz(root+38),null,.055,.004,0,.41,-side,hz(root+43),airBus);
        if(!i||heat&&i%2===0)drum(t,.115+.035*force,39);
        if(accent&&!i)tone(t,hz(root+19),pipe,.042,.46,.9,1.51,.33);
      }else if(mode==='cloister'){
        // Processional organ chords and staggered choral entries.
        if(!i){
          const third=[3,3,4,4,3,3,4,3][phrase];
          for(const [j,n] of [root,root+12+third,root+19].entries())
            tone(t+j*.026,hz(n),organ,j?.041:.067,.18,step*6.9,.72,(j-1)*.35);
          if(phrase%2===0)bell(t,root+24,.061,-.45)
        }
        if(note>0){
          tone(t,hz(note-12),choir,.052,.16,sustain*.7,.55,-.23);
          tone(t+.04,hz(note)*1.003,pipe,.052,.19,sustain*.69,.58,.34)
        }
        if(heat&&i%2===0)strike(root+(i%4?19:12),organ,.032+.035*force,.74,.2);
        if(heat>=2&&i%(heat===3?2:4)===0)drum(t,.114,52);
      }else{
        // Seven eighths grouped 3+2+2, hammered strings and syncopated toms.
        const down=i===0||i===3||i===5;
        if(note>0){
          strike(note,gut,.081,.49,side);
          strike(note-12,pluck,.07,.32,-side,.014)
        }
        if(down){
          drum(t,.167+.04*force,[49,0,0,85,0,63][i]);
          tone(t,hz(root+(i===3?7:0)),horn,.098,.023,.121,.19,-.12)
        }
        if(!down||heat){
          rustle(t,1.31,.148,.086,.38,section);
          if(heat>1||accent)strike(root+19,iron,.03,.15,-.36,step*.51)
        }
      }
      if(opts.type==='elite'&&mode!=='hub'&&i%3===0){
        tone(t,hz(root+7),horn,.065,.06,.17,.41,-side);
        drum(t+.065,.077,74)
      }
      if(opts.type==='traversal'&&i%2)strike(root+(i%4===1?24:31),pipe,.051,.73,side);
      // Room entrances get a brief local response; the phrase keeps running.
      if(opts.room&&opts.room!==lastRoom&&tick>0){

        const voice={hub:pluck,ramparts:horn,woods:pipe,gaol:iron,cloister:organ,bridge:gut}[mode];
        for(const [j,n] of [0,7,12].entries())strike(root+12+n,voice,.047,.67,side,j*step*.48);
      }
      lastRoom=opts.room;
      return step
    }
    let lastRoom;
    function playChapter(t,step,rows) {
      const bar=Math.floor(tick/6)%rows.length, beat=tick%6;
      const turn=Math.floor(tick/(6*rows.length))%4;
      const row=rows[bar], [low,lo,mid,hi]=row[0];
      const fast=mode==='resonance', fight=fast||mode==='keeper';
      const march=fight;
      const hushed=mode==='memory';
      const side=bar%2?-.55:.55;
      if(!beat){
        tone(t,hz(low),bass,.079,.084,step*5.12,1.45);
        for(const [i,n] of [lo,mid,hi].entries()){
          const pan=[-.58,.26,.55][i], f=hz(n);
          tone(t+.015*i,f*.998,hushed?reed:strings,.034,.25,step*4.55,1.57,pan);
          tone(t+.022*i,f*1.003,hushed?null:reed,.017,.38,step*4.2,1.7,-pan);
        }
        if(mode==='intro'||fight){
          if(bar%2===0)bell(t,low+(fight?12:24),fight?.067:.056,-.34);
        }
        if(mode==='intro'){
          rustle(t,.29,.063,step*8,side);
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
        if(mode==='memory')bell(t+.028,note+12,.023,side);
        if(turn%2&&count>2&&!fight)tone(t+step*1.5,f*2,pluck,.028,.015,0,1.7,-side);
      }
      const arp=turn%2?[hi,mid,lo,hi,lo+12,mid]:[lo,mid,hi,lo+12,hi,mid];
      if(march){
        if(!beat||beat===3&&(fight||bar%2)||fast&&beat===5)drum(t,beat?.085:.114,beat?73:52);
        tone(t,hz(low+(beat%3===2?12:0)),strings,fight?.063:.044,.022,step*.29,.32,-.24);
        if(fight||beat%3)tone(t+.013,hz(arp[beat]),pluck,.048,.013,.025,.96,beat%2?.39:-.46);
        if(fast)tone(t+.5*step,hz(arp[(beat+1)%6]),pluck,.039,.009,0,.55,.41);
      }else if(mode==='memory'&&beat%3!==1){
        tone(t+.014,hz(arp[beat]),pluck,.053,.013,.03,1.62,beat%2?.29:-.49);
      }
    }
    // Veyr • a descending royal fanfare, then a faster broken answer.
    function crown(t,step){
      const rage=mode==='enraged',beat=tick%8,bar=Math.floor(tick/8)%8;
      const root=[36,32,33,28,29,26,31,31][bar];
      const third=[3,4,3,3,4,3,4,4][bar];
      const notes=[root+24,root+19,root+12+third,root+12];
      if(!beat){
        for(const [j,n] of notes.entries())tone(t+.025*j,hz(n),choir,.037,.17,step*6,.86,.35-j*.21);
      }
      if(beat%2===0||rage){
        const n=notes[(beat>>1)^(rage&&beat%2?1:0)];
        tone(t,hz(n),horn,.09,.034,step*(rage?.46:1.34),.31,-.26);
      }
      tone(t,hz(root+(beat%4===3?7:0)),strings,.091,.013,step*.42,.18,.28);
      if(beat%4===0||rage&&beat%2===0)drum(t,.16,beat?68:46);
      if(rage||beat%2)tone(t+step*.49,hz(notes[(beat+bar)%4]+12),gut,.041,.007,.055,.31,.38)
    }
    function play(t,step) {
      const ending = mode==='victory'||mode==='death';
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
        if (bar%4===0||ending) bell(t,low+24,.058,-.26);
        if (mode==='explore'&&bar%2===0) drum(t,.12,53);
      }
      for(const [at,n,dur] of melody) if (at===beat) {
        const length=dur*step;
        const vol = beat===0?.068:.059;
        const f=hz(n);
        tone(t,f,reed,vol,.044,Math.max(.025,length-.078),.69,.09);
        tone(t+.022,f*1.002,strings,.021,.064,Math.max(.025,length-.12),.63,-.23);
        if ((quiet||echo)&&dur>2.4) bell(t+.018,n+12,.022,.48);
      }
      if (!quiet) {
        const arp = echo?[a,c,b,a+12,c,b]:[a,b,c,b,a+12,b];
        const note = arp[beat];
        if (beat!==0&&beat!==4) {
          tone(t+.009,hz(note),pluck,beat%3?.043:.054,.012,.024,1.04,beat%2?.42:-.48);
        }
      } else if (beat===3&&!ending) {
        tone(t,hz(b),pluck,.047,.015,0,1.9,-.35);
      }
    }
    function update(scene, volume, options={}) {
      if (stopped) return;
      if(!Object.hasOwn(areas,scene)&&!Number.isFinite(steps[scene]))scene='home';
      const now = ctx.currentTime;
      const ambient=(chapter[scene]||areas[scene])?(options.ambient??volume):0;
      if(ambient!==airLevel){airBus.gain.setTargetAtTime(ambient,now,.14);airLevel=ambient}
      const desired=Math.min(3,Math.max(0,options.heat||0));
      if((volume||ambient)&&mode!==scene){heat=pending=0;lastThreat=-10;lastRoom=null}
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
        if(mode!==scene)tick=0;
        else {
          const beats=areas[scene]?.line[0].length||(['boss','enraged'].includes(scene)?8:6);
          tick=Math.ceil(tick/beats)*beats;
        }
        mode=scene;
        next=now+.018;
      }
      while(next<now+.16) {
        if(areas[scene]){
          const interval=playArea(next,options);
          tick++;next+=interval;continue
        }
        const step=steps[scene];
        if(!tick&&['keeper','resonance'].includes(scene))bell(next,scene==='keeper'?38:45,.10,0);
        if(ambient&&tick%6===0)rustle(next,.38,.03,step*6,.16);
        if(scene==='boss'||scene==='enraged')crown(next,step);
        else if(chapter[scene])playChapter(next,step,chapter[scene]);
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
