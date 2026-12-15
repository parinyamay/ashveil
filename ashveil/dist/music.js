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
  function create(ctx, destination) {
    function gain(dest, value) {
      const g = ctx.createGain();
      g.gain.value = value;
      g.connect(dest);
      return g;
    }
    const master = gain(destination, 0);
    const mix = gain(master, 1);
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
    function tone(t, freq, color, amp, attack, hold, release, pan=0, endFreq=0) {
      const o = ctx.createOscillator(), p = ctx.createStereoPanner();
      p.pan.value = pan;
      p.connect(section);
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
    function bell(t, note, amount, pan) {
      const f=hz(note);
      for (const [mult,weight,len] of [[.5,.32,2.5],[1,1,4.3],[2.005,.32,3.4],[2.71,.18,1.9],[4.12,.08,1.3]]) {
        tone(t,f*mult,null,amount*weight,.006,0,len,pan);
      }
    }
    function drum(t,amp,pitch) {
      tone(t,pitch*2.7,bass,amp,.004,0,1.1,0,pitch);
      tone(t,pitch*4.3,strings,amp*.37,.002,0,.42,-.14,pitch*1.56);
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
    function update(scene, volume) {
      if (stopped) return;
      const now = ctx.currentTime;
      const target = volume*(scene==='pause'?.26:scene==='death'?.71:1);
      if (level!==target) {
        master.gain.setTargetAtTime(target,now,target===0?.009:.043);
        level=target;
      }
      if (!target) {mode=null;return;}
      if (mode!==scene || next<now) {
        if (section) section.gain.setTargetAtTime(0,now,.074);
        section=gain(mix,1);
        if (mode!==scene) tick=0;
        else tick=Math.ceil(tick/6)*6;
        mode=scene;
        next=now+.018;
      }
      const step={home:.35,explore:.292,boss:.225,enraged:.195,pause:.41,victory:.34,death:.43}[scene];
      while(next<now+.16) {
        play(next,step);
        tick++;
        next+=step;
      }
    }
    function stop() {
      stopped=true;
      master.gain.setTargetAtTime(0,ctx.currentTime,.013);
    }
    return {update,stop};
  }
  return {create};
})();
