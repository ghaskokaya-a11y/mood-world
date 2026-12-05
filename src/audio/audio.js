// Özgün, prosedürel ortam sesleri (Web Audio API). Hiçbir telifli ses/müzik dosyası yok.
// Kanallar: rain, wind, clock, purr, city, music, sfx — her biri ayrı açılıp kapatılabilir.
export const CHANNELS = ['rain', 'wind', 'clock', 'purr', 'city', 'music', 'sfx'];

export class AudioEngine {
  constructor() {
    this.ctx = null; this.started = false; this.master = 0.8;
    this.enabled = Object.fromEntries(CHANNELS.map((c) => [c, true]));
    this.levels = { rain: 0, wind: 0, clock: 0, purr: 0, city: 0, music: 0, sfx: 1 };
    this.gains = {};
  }

  /** iOS: yalnızca kullanıcı dokunuşu içinde çağrılmalı. */
  async start() {
    if (this.started) { await this.ctx.resume(); return; }
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    const c = this.ctx;
    this.out = c.createGain(); this.out.gain.value = this.master; this.out.connect(c.destination);
    for (const ch of CHANNELS) { const g = c.createGain(); g.gain.value = 0; g.connect(this.out); this.gains[ch] = g; }
    this.noise = this.makeNoise(4);
    this.brown = this.makeNoise(4, true);
    this.buildRain(); this.buildWind(); this.buildCity(); this.buildPurr();
    this.started = true;
    this.clockTimer = setInterval(() => this.tick(), 1000);
    this.musicTimer = setInterval(() => this.musicStep(), 2600);
    this.musicStep();
  }

  makeNoise(sec, brown = false) {
    const c = this.ctx, len = c.sampleRate * sec, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    return buf;
  }
  loop(buf) { const s = this.ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); return s; }

  buildRain() {
    const c = this.ctx, src = this.loop(this.noise);
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6500;
    const g = c.createGain(); g.gain.value = 0.35;
    src.connect(hp).connect(lp).connect(g).connect(this.gains.rain);
  }
  buildWind() {
    const c = this.ctx, src = this.loop(this.brown);
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 400; bp.Q.value = 0.8;
    const lfo = c.createOscillator(); lfo.frequency.value = 0.07;
    const lg = c.createGain(); lg.gain.value = 250; lfo.connect(lg).connect(bp.frequency); lfo.start();
    src.connect(bp).connect(this.gains.wind);
  }
  buildCity() {
    const c = this.ctx, src = this.loop(this.brown);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260;
    const g = c.createGain(); g.gain.value = 0.6;
    src.connect(lp).connect(g).connect(this.gains.city);
  }
  buildPurr() {
    const c = this.ctx, src = this.loop(this.brown);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 180;
    const am = c.createGain(); am.gain.value = 0;
    const lfo = c.createOscillator(); lfo.frequency.value = 24; // ~24 Hz mırıltı titreşimi
    const lg = c.createGain(); lg.gain.value = 0.9; lfo.connect(lg).connect(am.gain); lfo.start();
    // nefes al/ver döngüsü
    const br = c.createOscillator(); br.frequency.value = 0.45;
    const bg = c.createGain(); bg.gain.value = 0.5; const g2 = c.createGain(); g2.gain.value = 0.6;
    br.connect(bg).connect(g2.gain); br.start();
    src.connect(lp).connect(am).connect(g2).connect(this.gains.purr);
  }

  tick() {
    if (!this.started || this.levels.clock < 0.02 || !this.enabled.clock) return;
    const c = this.ctx, t = c.currentTime;
    const o = c.createOscillator(); o.type = 'square'; o.frequency.value = 2400;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3000;
    o.connect(f).connect(g).connect(this.gains.clock); o.start(t); o.stop(t + 0.05);
  }

  /** Yumuşak ambient müzik: pentatonik pad akorları + seyrek nota (özgün, üretken). */
  musicStep() {
    if (!this.started || this.levels.music < 0.02 || !this.enabled.music) return;
    const c = this.ctx, t = c.currentTime;
    const roots = [220, 196, 174.6, 196]; // A3 G3 F3 G3
    this.bar = ((this.bar ?? -1) + 1) % 16;
    const root = roots[Math.floor(this.bar / 4)];
    if (this.bar % 2 === 0) for (const r of [1, 1.5, 2, 2.5]) this.pad(root * r, t, 5.5, 0.05);
    const penta = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2];
    if (Math.random() < 0.6) this.bell(root * 2 * penta[Math.floor(Math.random() * penta.length)], t + Math.random() * 1.2, 0.08);
  }
  pad(freq, t, dur, vol) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
    o.type = 'triangle'; o.frequency.value = freq; o.detune.value = (Math.random() - 0.5) * 12;
    f.type = 'lowpass'; f.frequency.value = 1200;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 1.8); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(f).connect(g).connect(this.gains.music); o.start(t); o.stop(t + dur + 0.1);
  }
  bell(freq, t, vol, dest = this.gains.music) {
    const c = this.ctx;
    for (const [m, v] of [[1, 1], [2.76, 0.3], [5.4, 0.12]]) {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = freq * m;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
      o.connect(g).connect(dest); o.start(t); o.stop(t + 2.3);
    }
  }

  /** Kısa efekt sesleri: hediye teşekkürü, çay bardağı, oylama. */
  sfx(kind) {
    if (!this.started || !this.enabled.sfx) return;
    const t = this.ctx.currentTime, d = this.gains.sfx;
    if (kind === 'glass') { this.bell(1850, t, 0.18, d); this.bell(2470, t + 0.12, 0.12, d); }
    else if (kind === 'vote') { this.bell(660, t, 0.12, d); this.bell(880, t + 0.15, 0.1, d); }
    else { [523.3, 659.3, 784, 1046.5].forEach((f, i) => this.bell(f, t + i * 0.11, 0.12, d)); }
  }

  setMoodLevels(levels) { for (const ch of CHANNELS) if (ch !== 'sfx' && levels[ch] != null) this.levels[ch] = levels[ch]; this.apply(); }
  setEnabled(ch, on) { this.enabled[ch] = on; this.apply(); }
  setMaster(v) { this.master = v; if (this.out) this.out.gain.setTargetAtTime(v, this.ctx.currentTime, 0.2); }
  apply() {
    if (!this.started) return;
    const t = this.ctx.currentTime;
    for (const ch of CHANNELS) {
      const v = this.enabled[ch] ? (ch === 'sfx' ? 1 : this.levels[ch]) : 0;
      this.gains[ch].gain.setTargetAtTime(v, t, 1.2);
    }
  }
  async suspend() { if (this.ctx) await this.ctx.suspend(); }
}
