// MOOD WORLD ses motoru — tamamen özgün, prosedürel (sentez). Hiçbir kayıt, örnek (sample)
// veya telifli müzik kullanılmaz; üretilen her ses bu koddan doğar → ticari yayında kullanım
// hakkı projeye aittir.
//
// Aynı motor iki şekilde çalışır:
//  • Canlı: tarayıcıda AudioContext, 250 ms'de bir ileriye dönük zamanlayıcı.
//  • Çevrimdışı: OfflineAudioContext (tarayıcı ya da Node'da node-web-audio-api) — tanıtım
//    videolarının sesi uygulamanın bu motoru ile birebir render edilir.
//
// Kanallar ayrı ayrı açılıp kapatılabilir ve seviyesi ayarlanabilir. Ana çıkışta yumuşak bir
// sıkıştırıcı/sınırlayıcı vardır: ani yüksek ses oluşmaz.

export const CHANNELS = ['rain', 'wind', 'ocean', 'fire', 'night', 'city', 'clock', 'purr', 'music', 'piano', 'lofi', 'water', 'birds', 'sfx'];
export const CHANNEL_NAMES = {
  rain: 'Yağmur', wind: 'Rüzgâr', ocean: 'Okyanus', fire: 'Şömine', night: 'Gece (cırcır)', city: 'Şehir',
  clock: 'Saat', purr: 'Mırıltı', music: 'Pad / ambient', piano: 'Piyano', lofi: 'Lo-fi ritim', water: 'Su (dere)', birds: 'Kuş (gündüz)', sfx: 'Efektler',
};

const BPM = 72, BEAT = 60 / BPM, EIGHTH = BEAT / 2, BAR = BEAT * 4;
// Lo-fi akor yürüyüşü (Hz): Fmaj7 – Em7 – Dm7 – Cmaj7
const CHORDS = [
  [174.61, 220.0, 261.63, 329.63],
  [164.81, 196.0, 246.94, 293.66],
  [146.83, 174.61, 220.0, 261.63],
  [130.81, 164.81, 196.0, 246.94],
];
const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25]; // C majör pentatonik+

function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export class AudioEngine {
  constructor({ seed = 2026 } = {}) {
    this.seed = seed; this.rand = rng(seed);
    this.ctx = null; this.started = false; this.master = 0.8;
    this.enabled = Object.fromEntries(CHANNELS.map((c) => [c, true]));
    this.volume = Object.fromEntries(CHANNELS.map((c) => [c, 1]));   // kullanıcı ayarı
    this.levels = Object.fromEntries(CHANNELS.map((c) => [c, c === 'sfx' ? 1 : 0])); // mod seviyesi
    this.gains = {}; this.timeline = null; this.key = 1; // mod tonu (yarım ses kaydırma oranı)
  }

  /* ---------------- Kurulum ---------------- */
  /** Canlı mod — iOS: yalnızca kullanıcı dokunuşu içinde çağrılmalı. */
  async start() {
    if (this.started) { await this.ctx.resume(); return; }
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return;
    this.build(new AC());
    this.started = true;
    this.cursor = this.ctx.currentTime + 0.1; this.initCursors(this.cursor);
    this.timer = setInterval(() => this.schedule(this.ctx.currentTime + 1.2), 250);
    this.schedule(this.ctx.currentTime + 1.2);
  }

  build(ctx) {
    this.ctx = ctx;
    const c = ctx;
    this.comp = c.createDynamicsCompressor();
    this.comp.threshold.value = -20; this.comp.knee.value = 12; this.comp.ratio.value = 4;
    this.comp.attack.value = 0.01; this.comp.release.value = 0.4;
    this.out = c.createGain(); this.out.gain.value = this.master;
    this.out.connect(this.comp).connect(c.destination);
    for (const ch of CHANNELS) { const g = c.createGain(); g.gain.value = 0; g.connect(this.out); this.gains[ch] = g; }
    this.noise = this.makeNoise(6); this.brown = this.makeNoise(6, 'brown'); this.pink = this.makeNoise(6, 'pink');
    this.buildRain(); this.buildWind(); this.buildOcean(); this.buildFireBed(); this.buildCity(); this.buildPurr(); this.buildVinyl(); this.buildWater();
    this.apply(0);
  }

  initCursors(t) { this.nextTick = Math.ceil(t); this.next8 = t; this.idx8 = 0; this.nextPop = t; this.nextChirp = t; this.nextDrop = t; this.nextBird = t + 1; }

  makeNoise(sec, kind = 'white') {
    const c = this.ctx, len = Math.floor(c.sampleRate * sec), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    const r = rng(this.seed + len + kind.length);
    let last = 0, b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = r() * 2 - 1;
      if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      else if (kind === 'pink') { b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0527; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2; }
      else d[i] = w;
    }
    return buf;
  }
  loop(buf, rate = 1) { const s = this.ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate; s.start(); return s; }
  lfo(freq, depth, target) { const o = this.ctx.createOscillator(); o.frequency.value = freq; const g = this.ctx.createGain(); g.gain.value = depth; o.connect(g).connect(target); o.start(); return o; }

  /* ---------------- Sürekli ortam katmanları ---------------- */
  buildRain() {
    // iki katman: ince damla hışırtısı + alçak gövde, yavaş yoğunluk dalgalanması
    const c = this.ctx;
    const a = this.loop(this.noise);
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1200;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000;
    const ga = c.createGain(); ga.gain.value = 0.22;
    a.connect(hp).connect(lp).connect(ga).connect(this.gains.rain);
    const b = this.loop(this.pink, 0.9);
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 500; bp.Q.value = 0.6;
    const gb = c.createGain(); gb.gain.value = 0.5;
    this.lfo(0.05, 0.12, gb.gain);
    b.connect(bp).connect(gb).connect(this.gains.rain);
  }
  buildWind() {
    const c = this.ctx, src = this.loop(this.brown);
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 380; bp.Q.value = 0.9;
    this.lfo(0.06, 220, bp.frequency);
    const g = c.createGain(); g.gain.value = 0.32; this.lfo(0.11, 0.1, g.gain); // rüzgâr hep arka planda (müzik önde)
    src.connect(bp).connect(g).connect(this.gains.wind);
  }
  buildOcean() {
    // dalgalar: ~9 sn periyotla kabarıp çekilen filtrelenmiş gürültü
    const c = this.ctx, src = this.loop(this.pink, 0.8);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
    this.lfo(0.11, 500, lp.frequency);
    const g = c.createGain(); g.gain.value = 0.45; this.lfo(0.11, 0.4, g.gain);
    src.connect(lp).connect(g).connect(this.gains.ocean);
  }
  buildFireBed() {
    const c = this.ctx, src = this.loop(this.brown, 0.7);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300;
    const g = c.createGain(); g.gain.value = 0.6;
    src.connect(lp).connect(g).connect(this.gains.fire);
  }
  buildCity() {
    const c = this.ctx, src = this.loop(this.brown, 0.5);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220;
    const g = c.createGain(); g.gain.value = 0.55;
    src.connect(lp).connect(g).connect(this.gains.city);
  }
  buildPurr() {
    const c = this.ctx, src = this.loop(this.brown);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 170;
    const am = c.createGain(); am.gain.value = 0.3; this.lfo(24, 0.3, am.gain);       // ~24 Hz mırıltı titreşimi
    const br = c.createGain(); br.gain.value = 0.55; this.lfo(0.45, 0.35, br.gain);    // nefes ritmi
    src.connect(lp).connect(am).connect(br).connect(this.gains.purr);
  }
  buildWater() {
    // dere / bambu oluk suyu: iki bantta hızlı titreşen gürültü (damlalar schedule'da)
    const c = this.ctx, src = this.loop(this.pink, 1.3);
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 0.9;
    this.lfo(0.7, 300, bp.frequency); this.lfo(1.9, 160, bp.frequency);
    const g = c.createGain(); g.gain.value = 0.55; this.lfo(0.37, 0.15, g.gain);
    src.connect(bp).connect(g).connect(this.gains.water);
    const lo = this.loop(this.brown, 1.1), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500;
    const g2 = c.createGain(); g2.gain.value = 0.35; lo.connect(lp).connect(g2).connect(this.gains.water);
  }
  buildVinyl() {
    // lo-fi plak hışırtısı (ritim kanalına bağlı)
    const c = this.ctx, src = this.loop(this.noise, 0.5);
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3000; bp.Q.value = 0.7;
    const g = c.createGain(); g.gain.value = 0.025;
    src.connect(bp).connect(g).connect(this.gains.lofi);
  }

  /* ---------------- Zamanlanan olaylar ---------------- */
  levelAt(ch, t) {
    if (!this.timeline) return this.enabled[ch] ? this.levels[ch] : 0;
    let v = 0, prev = 0;
    for (const e of this.timeline) { if (e.t > t) break; prev = v; v = e.levels[ch] ?? v; }
    return Math.max(v, prev); // geçiş sırasında da çal
  }

  /** `until` saniyesine kadar olan notaları/olayları zamanla. */
  schedule(until) {
    if (!this.ctx) return;
    while (this.nextTick < until) { if (this.levelAt('clock', this.nextTick) > 0.01) this.tick(this.nextTick); this.nextTick += 1; }
    while (this.next8 < until) { this.step8(this.idx8, this.next8); this.idx8++; this.next8 += EIGHTH; }
    while (this.nextPop < until) { if (this.levelAt('fire', this.nextPop) > 0.01) this.crackle(this.nextPop); this.nextPop += 0.08 + this.rand() * 0.35; }
    while (this.nextDrop < until) { if (this.levelAt('water', this.nextDrop) > 0.01) this.drop(this.nextDrop); this.nextDrop += 0.12 + this.rand() * 0.5; }
    while (this.nextBird < until) { if (this.levelAt('birds', this.nextBird) > 0.01) this.bird(this.nextBird); this.nextBird += 2.5 + this.rand() * 5; }
    while (this.nextChirp < until) { if (this.levelAt('night', this.nextChirp) > 0.01) this.chirp(this.nextChirp); this.nextChirp += 0.9 + this.rand() * 0.6; }
  }

  /** Modun tonu: _key yarım ses (ör. -2). Aynı akor yürüyüşü her modda farklı renkte duyulur. */
  keyAt(t) {
    if (!this.timeline) return this.key;
    let k = 0; for (const e of this.timeline) { if (e.t > t) break; if (e.levels._key != null) k = e.levels._key; }
    return Math.pow(2, k / 12);
  }

  step8(i, t) {
    const kk = this.keyAt(t);
    const bar = Math.floor(i / 8), pos = i % 8, chord = CHORDS[bar % 4].map((f) => f * kk);
    const swing = pos % 2 ? EIGHTH * 0.12 : 0, tt = t + swing;
    // pad akor (bar başında)
    if (pos === 0 && this.levelAt('music', t) > 0.01) for (const f of chord) this.pad(f, t, BAR + 0.6, 0.045);
    // lo-fi ritim: kick 1 & 3(+), snare 2 & 4, hi-hat sekizlik
    if (this.levelAt('lofi', t) > 0.01) {
      if (pos === 0 || pos === 4 || (pos === 5 && bar % 2)) this.kick(tt);
      if (pos === 2 || pos === 6) this.snare(tt);
      this.hat(tt, pos % 2 ? 0.05 : 0.08);
      if (pos === 0) this.bass(chord[0] / 2, t, BAR * 0.9);
    }
    // piyano: akor arpeji + seyrek melodi
    if (this.levelAt('piano', t) > 0.01) {
      if (pos === 0) this.piano(chord[0], tt, 0.16);
      if (pos === 2 || pos === 5) this.piano(chord[1 + (pos === 5 ? 2 : 1)] * (pos === 5 ? 1 : 1), tt, 0.1);
      if (this.rand() < 0.28) this.piano(SCALE[Math.floor(this.rand() * SCALE.length)] * kk * (this.rand() < 0.3 ? 2 : 1), tt + 0.02, 0.08);
    }
  }

  pad(freq, t, dur, vol) {
    const c = this.ctx, o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
    o.type = 'triangle'; o.frequency.value = freq; o2.type = 'sine'; o2.frequency.value = freq * 2.003;
    f.type = 'lowpass'; f.frequency.value = 1100;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 1.4); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(f); o2.connect(f); f.connect(g).connect(this.gains.music);
    o.start(t); o2.start(t); o.stop(t + dur + 0.1); o2.stop(t + dur + 0.1);
  }
  piano(freq, t, vol) {
    const c = this.ctx, g = c.createGain(), f = c.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 2600; f.connect(g); g.connect(this.gains.piano);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
    for (const [m, v] of [[1, 1], [2, 0.42], [3, 0.18], [4.02, 0.08]]) {
      const o = c.createOscillator(), og = c.createGain();
      o.type = 'sine'; o.frequency.value = freq * m; o.detune.value = (this.rand() - 0.5) * 6; og.gain.value = v;
      o.connect(og).connect(f); o.start(t); o.stop(t + 2.7);
    }
  }
  kick(t) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    o.connect(g).connect(this.gains.lofi); o.start(t); o.stop(t + 0.4);
  }
  snare(t) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.8;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    s.connect(f).connect(g).connect(this.gains.lofi); s.start(t, this.rand() * 4); s.stop(t + 0.25);
  }
  hat(t, vol) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = 'highpass'; f.frequency.value = 7000;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    s.connect(f).connect(g).connect(this.gains.lofi); s.start(t, this.rand() * 4); s.stop(t + 0.06);
  }
  bass(freq, t, dur) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
    o.type = 'triangle'; o.frequency.value = freq; f.type = 'lowpass'; f.frequency.value = 400;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f).connect(g).connect(this.gains.lofi); o.start(t); o.stop(t + dur + 0.05);
  }
  tick(t) {
    const c = this.ctx, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = 'square'; o.frequency.value = 2200; f.type = 'bandpass'; f.frequency.value = 2600;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    o.connect(f).connect(g).connect(this.gains.clock); o.start(t); o.stop(t + 0.05);
  }
  crackle(t) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = 'bandpass'; f.frequency.value = 1500 + this.rand() * 3000; f.Q.value = 2;
    const v = 0.05 + this.rand() * 0.12, d = 0.01 + this.rand() * 0.04;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f).connect(g).connect(this.gains.fire); s.start(t, this.rand() * 5); s.stop(t + d + 0.02);
  }
  chirp(t) {
    const c = this.ctx;
    for (let k = 0; k < 3; k++) {
      const tt = t + k * 0.07, o = c.createOscillator(), g = c.createGain();
      o.frequency.value = 4300 + this.rand() * 200;
      g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(0.03, tt + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.045);
      o.connect(g).connect(this.gains.night); o.start(tt); o.stop(tt + 0.06);
    }
  }
  drop(t) {
    // su damlası: hızla yükselen kısa sinüs
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), f0 = 600 + this.rand() * 900;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 2.2, t + 0.06);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.025 + this.rand() * 0.02, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    o.connect(g).connect(this.gains.water); o.start(t); o.stop(t + 0.1);
  }
  bird(t) {
    // yumuşak gündüz kuşu: 2–4 notalı, aşağı-yukarı kayan cıvıltı
    const c = this.ctx, n = 2 + Math.floor(this.rand() * 3), base = 2600 + this.rand() * 900;
    for (let k = 0; k < n; k++) {
      const tt = t + k * (0.11 + this.rand() * 0.05), o = c.createOscillator(), g = c.createGain();
      o.frequency.setValueAtTime(base * (1 + (k % 2) * 0.18), tt); o.frequency.exponentialRampToValueAtTime(base * (k % 2 ? 0.9 : 1.35), tt + 0.08);
      g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(0.022, tt + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.1);
      o.connect(g).connect(this.gains.birds); o.start(tt); o.stop(tt + 0.12);
    }
  }
  bell(freq, t, vol, dest) {
    const c = this.ctx;
    for (const [m, v] of [[1, 1], [2.76, 0.3], [5.4, 0.1]]) {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = freq * m;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 2);
      o.connect(g).connect(dest); o.start(t); o.stop(t + 2.1);
    }
  }

  /** Kısa, yumuşak efektler: hediye teşekkürü, beğeni, takip, çay bardağı, oylama. */
  sfx(kind, at) {
    if (!this.ctx || !this.enabled.sfx) return;
    const t = at ?? this.ctx.currentTime, d = this.gains.sfx;
    if (kind === 'glass') { this.bell(1850, t, 0.08, d); this.bell(2470, t + 0.12, 0.05, d); }
    else if (kind === 'vote') { this.bell(660, t, 0.06, d); this.bell(880, t + 0.15, 0.05, d); }
    else if (kind === 'like') { this.bell(1046.5, t, 0.035, d); }
    else if (kind === 'follow') { this.bell(784, t, 0.05, d); this.bell(1174.7, t + 0.14, 0.04, d); }
    else { [523.3, 659.3, 784, 1046.5].forEach((f, i) => this.bell(f, t + i * 0.11, 0.05, d)); }
  }

  /* ---------------- Seviye kontrolü ---------------- */
  setMoodLevels(levels, at) {
    for (const ch of CHANNELS) if (ch !== 'sfx' && levels[ch] != null) this.levels[ch] = levels[ch];
    this.key = Math.pow(2, (levels._key || 0) / 12); // ton bir sonraki akorda değişir (ani kayma yok)
    this.apply(at);
  }
  setEnabled(ch, on) { this.enabled[ch] = on; this.apply(); }
  setVolume(ch, v) { this.volume[ch] = v; this.apply(); }
  setMaster(v) { this.master = v; if (this.out) this.out.gain.setTargetAtTime(v, this.ctx.currentTime, 0.3); }
  /** Yumuşak geçiş: zaman sabiti 1.5 sn (≈ 5 sn'de tam geçiş). */
  apply(at) {
    if (!this.ctx) return;
    const t = at ?? this.ctx.currentTime;
    for (const ch of CHANNELS) {
      const v = this.enabled[ch] ? this.levels[ch] * this.volume[ch] : 0;
      this.gains[ch].gain.setTargetAtTime(v, t, 1.5);
    }
  }
  async suspend() { if (this.ctx) await this.ctx.suspend(); }

  /* ---------------- Çevrimdışı render (videolar) ---------------- */
  /**
   * @param {BaseAudioContext} offlineCtx  OfflineAudioContext
   * @param {{t:number, levels:object}[]} timeline  mod seviyeleri zaman çizelgesi
   * @param {{t:number, kind:string}[]} sfx  efekt olayları
   */
  async renderOffline(offlineCtx, duration, timeline, sfx = []) {
    this.timeline = [...timeline].sort((a, b) => a.t - b.t);
    this.build(offlineCtx);
    this.initCursors(0);
    for (const e of this.timeline) this.setMoodLevels(e.levels, e.t);
    for (const e of sfx) this.sfx(e.kind, e.t);
    this.out.gain.setValueAtTime(0, 0); this.out.gain.linearRampToValueAtTime(this.master, 1.5);
    this.out.gain.setValueAtTime(this.master, Math.max(1.5, duration - 2)); this.out.gain.linearRampToValueAtTime(0, duration);
    this.schedule(duration);
    return offlineCtx.startRendering();
  }
}
