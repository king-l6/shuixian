// Procedural sound. No sample files.
export function createAudio() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const master = ctx.createGain();
  master.gain.value = 0.0;
  master.connect(ctx.destination);

  const under = ctx.createBiquadFilter();
  under.type = "lowpass";
  under.frequency.value = 18000;
  under.Q.value = 0.7;
  under.connect(master);

  function noiseBuffer(seconds = 2) {
    const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    }
    return buf;
  }

  const seaBuf = noiseBuffer(3);

  function loopNoise(filterFreq, gainValue, type = "lowpass") {
    const src = ctx.createBufferSource();
    src.buffer = seaBuf;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = filterFreq;
    const g = ctx.createGain();
    g.gain.value = gainValue;
    src.connect(f);
    f.connect(g);
    g.connect(under);
    src.start();
    return { src, f, g };
  }

  const sea = loopNoise(420, 0.0);
  const rain = loopNoise(1800, 0.0, "bandpass");
  rain.f.Q.value = 0.6;
  const wind = loopNoise(240, 0.0);

  let heartTimer = 0;

  function blip(freq, dur, gain, type = "sine") {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g);
    g.connect(under);
    o.start();
    o.stop(ctx.currentTime + dur + 0.02);
  }

  function thud(gain = 0.08) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(90, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.12);
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.14);
    o.connect(g);
    g.connect(under);
    o.start();
    o.stop(ctx.currentTime + 0.16);
  }

  return {
    ctx,
    async start() {
      if (ctx.state !== "running") await ctx.resume();
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 1.2);
      sea.g.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 1.5);
      rain.g.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 2);
      wind.g.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 2);
    },
    setUnderwater(amount) {
      const a = Math.max(0, Math.min(1, amount));
      under.frequency.setTargetAtTime(18000 - a * 16800, ctx.currentTime, 0.08);
      sea.f.frequency.setTargetAtTime(420 - a * 260, ctx.currentTime, 0.1);
      sea.g.gain.setTargetAtTime(0.22 + a * 0.12, ctx.currentTime, 0.1);
      rain.g.gain.setTargetAtTime(0.05 * (1 - a), ctx.currentTime, 0.1);
    },
    setTide(speed) {
      sea.g.gain.setTargetAtTime(0.16 + Math.min(0.2, Math.abs(speed) * 0.4), ctx.currentTime, 0.2);
    },
    foot(wet) {
      thud(wet ? 0.05 : 0.035);
      if (wet) blip(180 + Math.random() * 40, 0.05, 0.015, "triangle");
    },
    splash() {
      blip(140, 0.18, 0.06, "sawtooth");
      thud(0.1);
    },
    radio() {
      blip(880, 0.06, 0.04, "square");
      setTimeout(() => blip(660, 0.08, 0.03, "square"), 90);
    },
    heartbeat(dt, intensity) {
      if (intensity <= 0.05) return;
      heartTimer -= dt;
      if (heartTimer <= 0) {
        heartTimer = 0.85 - intensity * 0.4;
        thud(0.04 + intensity * 0.08);
        setTimeout(() => thud(0.03 + intensity * 0.05), 140);
      }
    },
    sting() {
      blip(70, 0.6, 0.08, "sawtooth");
      blip(46, 0.9, 0.06, "sine");
    },
    success() {
      blip(392, 0.25, 0.04);
      setTimeout(() => blip(523, 0.4, 0.04), 180);
    },
  };
}
