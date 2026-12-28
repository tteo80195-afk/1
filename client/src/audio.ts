/** Garsumai išlyginti pagal e2e/garsai.mjs: nukovimo ženklas garsiausias, niekas jo neužgožia. */
const LEVEL: Record<string, number> = { kill: 2.3, roar: 0.4, boom: 0.7, beat: 0.8, crash: 0.95, 'imp:bear': 1.15, 'atk:bear': 1.3, hit: 1.4, head: 1.4, step: 1.6, slither: 1.3, hop: 1.3, crack: 1.5 };
/** Visi garsai sintezuojami naršyklėje – jokių garso failų. */
export class Audio {
  ctx: AudioContext | null = null; master!: GainNode; sfx!: GainNode; mus!: GainNode; amb!: GainNode; private nb!: AudioBuffer; vol = { master: 0.8, sfx: 0.9, music: 0.4 }; private lis = { x: 0, y: 0, z: 0, yaw: 0 }; private last = new Map<string, number>(); private off = false; private musT = 0; private musOn = false; count = 0;
  /** off – neprijungtas matavimo kontekstas (e2e/garsai.mjs). */
  init(off?: OfflineAudioContext) {
    if (this.ctx) { void this.ctx.resume(); return; } const c = (this.ctx = (off ?? new AudioContext()) as AudioContext); this.off = !!off; this.master = c.createGain(); const cp = c.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 5; const lim = c.createWaveShaper(), cur = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 1, a = Math.abs(x); cur[i] = Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.27 * Math.tanh((a - 0.6) / 0.27)); } lim.curve = cur; /* pikas niekada neviršija −1 dB */ this.master.connect(cp).connect(lim).connect(c.destination); this.sfx = c.createGain(); this.mus = c.createGain(); this.amb = c.createGain(); this.sfx.connect(this.master); this.mus.connect(this.master); this.amb.connect(this.sfx); this.amb.gain.value = 0.5;
    this.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = this.nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.apply();
  }
  apply() { if (!this.ctx) return; this.master.gain.value = this.vol.master; this.sfx.gain.value = this.vol.sfx; this.mus.gain.value = this.vol.music * 0.5; }
  listen(x: number, y: number, z: number, yaw: number) { this.lis = { x, y, z, yaw }; }
  private out(at?: { x: number; y: number; z: number } | null, vol = 1): AudioNode | null {
    const c = this.ctx!; const g = c.createGain(); let v = vol; if (at) { const dx = at.x - this.lis.x, dz = at.z - this.lis.z, d = Math.hypot(dx, dz, at.y - this.lis.y); v *= 1 / (1 + Math.pow(d / 9, 1.7)); if (v < 0.012) return null; const p = c.createStereoPanner(), s = d < 0.5 ? 0 : Math.sin(Math.atan2(dz, dx) - this.lis.yaw) * Math.min(1, d / 4); p.pan.value = s * 0.85; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 16000 / (1 + d * 0.12); g.connect(f).connect(p).connect(this.sfx); } else g.connect(this.sfx); g.gain.value = v; return g;
  }
  private noise(o: AudioNode, t: number, dur: number, f0: number, f1: number, q: number, v: number, type: BiquadFilterType = 'bandpass', att = 0.004) { const c = this.ctx!, s = c.createBufferSource(); s.buffer = this.nb; s.loop = true; const f = c.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(Math.max(30, f0), t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); s.connect(f).connect(g).connect(o); s.start(t, Math.random()); s.stop(t + dur + 0.02); }
  private tone(o: AudioNode, t: number, dur: number, f0: number, f1: number, v: number, type: OscillatorType = 'sine', att = 0.005, vib = 0) { const c = this.ctx!, s = c.createOscillator(); s.type = type; s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); if (vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = vib; lg.gain.value = f0 * 0.12; l.connect(lg).connect(s.frequency); l.start(t); l.stop(t + dur); } s.connect(g).connect(o); s.start(t); s.stop(t + dur + 0.02); }
  play(n: string, at?: { x: number; y: number; z: number } | null, vol = 1) {
    if (!this.ctx || (this.ctx.state !== 'running' && !this.off)) return; const now = this.ctx.currentTime; const lk = n + (at ? '' : '!'); if (now - (this.last.get(lk) ?? -1) < 0.028) return; const o = this.out(at, vol * (LEVEL[n] ?? (n.startsWith('atk:') ? 1.7 : n.startsWith('imp:') ? 1.4 : 1))); if (!o) return; this.last.set(lk, now); this.count++; const t = now, r = 0.92 + Math.random() * 0.16;
    switch (n) {
      case 'heave:lion': this.noise(o, t, 0.12, 300 * r, 1100, 0.8, 0.35); this.tone(o, t, 0.14, 95 * r, 150, 0.3, 'sawtooth'); break;
      case 'heave:anaconda': this.noise(o, t, 0.13, 2400, 4600, 1.4, 0.4); break;
      case 'heave:rhino': this.noise(o, t, 0.2, 260 * r, 900, 0.9, 0.7); this.tone(o, t, 0.2, 75 * r, 120, 0.5, 'sawtooth'); break;
      case 'heave:bear': this.tone(o, t, 0.28, 70 * r, 135, 0.75, 'sawtooth', 0.03, 22); this.noise(o, t, 0.26, 180, 700, 0.9, 0.6); break;
      case 'atk:lion': this.noise(o, t, 0.16, 1400 * r, 500, 0.9, 0.7); this.tone(o, t, 0.18, 170 * r, 80, 0.35, 'sawtooth'); break;
      case 'atk:bear': this.noise(o, t, 0.26, 230 * r, 70, 0.8, 1, 'lowpass'); this.tone(o, t, 0.3, 105 * r, 46, 0.75, 'triangle'); break;
      case 'atk:rhino': this.noise(o, t, 0.2, 500 * r, 150, 0.8, 0.8); this.tone(o, t, 0.2, 130 * r, 60, 0.5, 'triangle'); break;
      case 'atk:mole': this.noise(o, t, 0.09, 2100 * r, 900, 1.4, 0.55); break;
      case 'atk:anaconda': this.noise(o, t, 0.16, 3200 * r, 900, 1.2, 0.55); this.tone(o, t + 0.05, 0.08, 220, 90, 0.4, 'square'); break;
      case 'atk:cobra': this.noise(o, t, 0.17, 5600 * r, 3300, 2.2, 0.7); break;
      case 'atk:eagle': this.noise(o, t, 0.08, 4200 * r, 1700, 3, 0.6); this.tone(o, t, 0.05, 1500 * r, 700, 0.14, 'triangle'); break;
      case 'atk:porcupine': for (let i = 0; i < 4; i++) this.noise(o, t + i * 0.013, 0.07, 3000 * r, 1200, 4, 0.5); this.tone(o, t, 0.12, 260 * r, 90, 0.4, 'triangle'); break;
      case 'atk:chameleon': this.tone(o, t, 0.1, 280 * r, 1100, 0.3, 'triangle'); this.noise(o, t + 0.07, 0.06, 1800, 700, 2, 0.6); break;
      case 'atk:frog': this.tone(o, t, 0.2, 210 * r, 300 * r, 0.42, 'sine', 0.01); this.tone(o, t + 0.13, 0.07, 620, 260, 0.2); break;
      // pataikymo „parašas“ pagal puolusį gyvūną; bendras smūgio svoris skamba kartu
      case 'imp:lion': this.noise(o, t, 0.1, 2400 * r, 700, 1.6, 0.5); this.noise(o, t + 0.035, 0.08, 1900 * r, 600, 1.6, 0.4); break;
      case 'imp:cobra': this.noise(o, t, 0.12, 5200 * r, 2400, 2, 0.4); this.tone(o, t + 0.03, 0.09, 620 * r, 240, 0.22); break;
      case 'imp:anaconda': this.noise(o, t, 0.16, 700 * r, 180, 1, 0.7); this.tone(o, t, 0.16, 190 * r, 70, 0.4, 'square'); break;
      case 'imp:bear': this.tone(o, t, 0.24, 96 * r, 44, 0.9); this.noise(o, t, 0.16, 520 * r, 140, 0.7, 0.7, 'lowpass'); break;
      case 'imp:eagle': this.noise(o, t, 0.07, 3800 * r, 1500, 2.6, 0.5); break;
      case 'imp:porcupine': for (let i = 0; i < 3; i++) this.tone(o, t + i * 0.018, 0.05, (1500 + i * 260) * r, 700, 0.2, 'triangle'); break;
      case 'imp:rhino': this.tone(o, t, 0.18, 150 * r, 58, 0.8, 'triangle'); this.noise(o, t, 0.07, 2000 * r, 500, 1.4, 0.6); break;
      case 'imp:chameleon': this.noise(o, t, 0.09, 1200 * r, 320, 1, 0.55); this.tone(o, t, 0.08, 420 * r, 150, 0.35); break;
      case 'imp:frog': this.tone(o, t, 0.11, 520 * r, 180, 0.45); this.noise(o, t + 0.02, 0.08, 900, 300, 1, 0.4); break;
      case 'imp:mole': this.noise(o, t, 0.06, 2600 * r, 1000, 1.8, 0.5); this.noise(o, t + 0.045, 0.06, 2200 * r, 800, 1.8, 0.45); break;
      case 'hit': this.noise(o, t, 0.07, 1800 * r, 600, 1.2, 0.8); this.tone(o, t, 0.08, 320 * r, 150, 0.45, 'triangle'); break;
      case 'hitM': this.noise(o, t, 0.08, 1500 * r, 450, 1.1, 0.8); this.tone(o, t, 0.14, 140 * r, 90, 0.8, 'triangle', 0.003); break;
      case 'hitH': this.noise(o, t, 0.09, 1200 * r, 260, 0.9, 1, 'bandpass', 0.002); this.tone(o, t, 0.2, 130 * r, 62, 1, 'sine', 0.003); this.noise(o, t + 0.03, 0.25, 420, 110, 0.6, 0.45, 'lowpass'); break;
      case 'head': this.tone(o, t, 0.16, 1250, 1240, 0.4, 'triangle'); this.tone(o, t, 0.2, 1880, 1870, 0.2); this.noise(o, t, 0.06, 2600, 900, 1.2, 0.8); break;
      case 'hurt': this.noise(o, t, 0.13, 480 * r, 140, 0.9, 1); this.tone(o, t, 0.12, 120, 60, 0.6, 'triangle'); break;
      case 'kill': this.tone(o, t, 0.13, 520, 520, 0.34, 'triangle'); this.tone(o, t + 0.09, 0.26, 784, 784, 0.36, 'triangle'); this.noise(o, t, 0.18, 900, 200, 0.8, 0.5); break;
      case 'death': this.noise(o, t, 0.5, 900, 120, 0.7, 0.7); this.tone(o, t, 0.5, 240, 60, 0.3, 'triangle'); break;
      case 'step': this.noise(o, t, 0.07, 420 * r, 170, 0.9, 0.3); break;
      case 'stepBig': this.noise(o, t, 0.13, 220 * r, 70, 0.9, 0.7, 'lowpass'); break;
      case 'slither': this.noise(o, t, 0.2, 2600 * r, 1700, 1.4, 0.1, 'bandpass', 0.07); break;
      case 'splash': this.noise(o, t, 0.2, 1400 * r, 500, 0.7, 0.4); break;
      case 'hop': this.noise(o, t, 0.16, 900 * r, 2600, 1.1, 0.5); this.noise(o, t + 0.12, 0.08, 400, 140, 0.8, 0.35, 'lowpass'); break;
      case 'brace': this.noise(o, t, 0.16, 260 * r, 80, 0.7, 0.9, 'lowpass'); this.tone(o, t, 0.2, 90 * r, 55, 0.7, 'triangle'); break;
      case 'jump': this.noise(o, t, 0.12, 600 * r, 1300, 1, 0.24); break; case 'land': this.noise(o, t, 0.12, 330, 90, 0.8, 0.6); break;
      case 'flap': this.noise(o, t, 0.16, 520 * r, 240, 0.9, 0.42, 'bandpass', 0.03); break;
      case 'roar': this.tone(o, t, 1.1, 120, 58, 0.7, 'sawtooth', 0.08, 26); this.noise(o, t, 1.0, 620, 210, 0.6, 0.9, 'bandpass', 0.07); this.tone(o, t, 1, 61, 40, 0.5, 'square', 0.1, 19); break;
      case 'hiss': this.noise(o, t, 0.7, 6200, 3600, 1.4, 0.55, 'bandpass', 0.06); break;
      case 'screech': this.tone(o, t, 0.6, 2300, 1300, 0.34, 'sawtooth', 0.02, 31); this.noise(o, t, 0.4, 3400, 2000, 3, 0.25); break;
      case 'croak': for (let i = 0; i < 3; i++) this.tone(o, t + i * 0.13, 0.12, 150 + i * 16, 210, 0.5, 'sawtooth', 0.01, 62); break;
      case 'dash': this.noise(o, t, 0.32, 420, 2100, 0.8, 0.5, 'bandpass', 0.05); break;
      case 'dig': for (let i = 0; i < 5; i++) this.noise(o, t + i * 0.06, 0.09, 420 * r, 150, 0.8, 0.6); break;
      case 'boom': this.tone(o, t, 0.6, 110, 32, 1, 'sine'); this.noise(o, t, 0.5, 520, 70, 0.6, 0.9, 'lowpass'); break;
      case 'break': for (let i = 0; i < 6; i++) this.noise(o, t + i * 0.035 * Math.random() * 2, 0.12, 1500 * Math.random() + 300, 160, 1.6, 0.8); this.tone(o, t, 0.3, 140, 45, 0.7, 'triangle'); break;
      case 'crack': this.noise(o, t, 0.09, 1100 * r, 350, 1.6, 0.6); break;
      case 'ice': for (let i = 0; i < 6; i++) this.tone(o, t + i * 0.035, 0.24, 1700 + Math.random() * 1900, 900, 0.13, 'triangle'); this.noise(o, t, 0.4, 5200, 2300, 1.5, 0.35); break;
      case 'splat': this.noise(o, t, 0.2, 820, 190, 0.8, 0.8); this.tone(o, t, 0.13, 260, 80, 0.4); break;
      case 'crash': this.tone(o, t, 0.35, 90, 34, 1); this.noise(o, t, 0.3, 900, 120, 0.7, 1, 'lowpass'); for (let i = 0; i < 4; i++) this.noise(o, t + 0.05 + i * 0.05, 0.05, 1600 * r, 600, 2, 0.35); break;
      case 'thud': this.tone(o, t, 0.1, 180 * r, 90, 0.6, 'triangle'); this.noise(o, t, 0.06, 500, 200, 1, 0.5); break;
      case 'beat': for (const [d, v] of [[0, 1], [0.19, 0.7]]) this.tone(o, t + d, 0.16, 82, 46, v, 'sine', 0.01); break;
      case 'appear': [294, 440, 587, 880].forEach((f, i) => this.tone(o, t + i * 0.07, 0.8, f, f, 0.16, 'triangle')); break;
      case 'pick': [440, 660].forEach((f, i) => this.tone(o, t + i * 0.08, 0.25, f, f, 0.24, 'triangle')); break; case 'pickBad': [330, 247].forEach((f, i) => this.tone(o, t + i * 0.1, 0.28, f, f, 0.24, 'triangle')); break;
      case 'placedBad': [392, 311, 233].forEach((f, i) => this.tone(o, t + i * 0.12, 0.5, f, f, 0.22, 'sawtooth')); break;
      case 'over': [220, 220, 330].forEach((f, i) => this.tone(o, t + i * 0.16, 0.3, f, f, 0.26, 'square')); break;
      case 'magic': [523, 659, 784].forEach((f, i) => this.tone(o, t + i * 0.055, 0.32, f, f, 0.17, 'triangle')); break;
      case 'heal': [659, 880, 1175].forEach((f, i) => this.tone(o, t + i * 0.07, 0.35, f, f, 0.14)); break;
      case 'ult': this.tone(o, t, 0.9, 98, 392, 0.4, 'sawtooth', 0.1); [392, 494, 587, 784].forEach((f, i) => this.tone(o, t + 0.25 + i * 0.07, 0.6, f, f, 0.18, 'triangle')); this.noise(o, t, 0.8, 300, 4200, 0.7, 0.35, 'bandpass', 0.3); break;
      case 'ultReady': [587, 880].forEach((f, i) => this.tone(o, t + i * 0.12, 0.5, f, f, 0.2, 'triangle')); break;
      case 'buy': this.tone(o, t, 0.08, 880, 880, 0.2, 'triangle'); this.tone(o, t + 0.05, 0.14, 1320, 1320, 0.18, 'triangle'); break;
      case 'deny': this.tone(o, t, 0.13, 190, 150, 0.3, 'square'); break; case 'click': this.tone(o, t, 0.045, 720, 520, 0.18, 'triangle'); break; case 'hover': this.tone(o, t, 0.03, 980, 900, 0.05); break;
      case 'tick': this.tone(o, t, 0.06, 1046, 1046, 0.22, 'square'); break; case 'eggTick': this.tone(o, t, 0.13, 640, 560, 0.4); this.tone(o, t, 0.13, 1280, 1120, 0.15); break;
      case 'live': [330, 440, 660].forEach((f, i) => this.tone(o, t + i * 0.1, 0.4, f, f, 0.24, 'triangle')); break;
      case 'win': [523, 659, 784, 1046].forEach((f, i) => { this.tone(o, t + i * 0.12, 0.7, f, f, 0.22, 'triangle'); this.tone(o, t + i * 0.12, 0.7, f / 2, f / 2, 0.18, 'sawtooth'); }); break;
      case 'lose': [440, 392, 330, 262].forEach((f, i) => this.tone(o, t + i * 0.17, 0.7, f, f * 0.98, 0.24, 'triangle')); break;
      case 'placed': [392, 587, 784].forEach((f, i) => this.tone(o, t + i * 0.1, 0.5, f, f, 0.26, 'sawtooth')); break; case 'mark': this.tone(o, t, 0.1, 1175, 1175, 0.2); this.tone(o, t + 0.09, 0.16, 1568, 1568, 0.18); break;
      case 'blind': this.tone(o, t, 1.4, 3100, 2900, 0.13); this.noise(o, t, 0.16, 5200, 1500, 0.8, 0.5); break;
    }
  }
  castSound(ab: string) { return ({ roar: 'roar', hunt: 'ult', hood: 'hiss', rain: 'ult', pool: 'atk:cobra', lunge: 'hiss', sweep: 'dash', coil: 'hiss', shed: 'slither', knot: 'ult', icewall: 'ice', smash: 'dash', breath: 'ice', blizzard: 'ult', gust: 'dash', dive: 'screech', keen: 'screech', storm: 'ult', trap: 'atk:porcupine', roll: 'dash', snipe: 'atk:eagle', needles: 'ult', stomp: 'boom', charge: 'dash', hide: 'magic', stampede: 'ult', burst: 'dash', hook: 'atk:chameleon', veil: 'magic', rainbow: 'ult', fog: 'dash', pond: 'heal', mud: 'dash', chorus: 'croak', mound: 'dig', burrow: 'dig', sense: 'magic', quake: 'boom', mane: 'magic', pounce: 'dash' } as Record<string, string>)[ab] ?? 'magic'; }
  /** Rami kankliška muzika meniu fone. */
  music(on: boolean) { this.musOn = on; if (on && this.ctx && this.musT < this.ctx.currentTime) this.musT = this.ctx.currentTime + 0.1; }
  private step = 0;
  update() {
    if (!this.ctx || !this.musOn || this.ctx.state !== 'running') return; const sc = [0, 3, 5, 7, 10, 12, 15, 17], pat = [0, 4, 2, 5, 3, 6, 4, 2, 1, 4, 3, 7, 5, 3, 2, 4], ch = [0, -4, -7, -2];
    while (this.musT < this.ctx.currentTime + 0.3) { const s = this.step++, bar = Math.floor(s / 16) % 4, f = (n: number) => 220 * Math.pow(2, (n + ch[bar]) / 12); if (s % 16 === 0) { this.tone(this.mus, this.musT, 3.4, f(-12), f(-12), 0.32, 'triangle', 0.5); this.tone(this.mus, this.musT, 3.4, f(-5), f(-5), 0.13, 'sine', 0.8); } if (Math.random() < 0.78) this.tone(this.mus, this.musT, 1.1, f(sc[pat[s % 16]]), f(sc[pat[s % 16]]), 0.2, 'triangle', 0.004); if (s % 4 === 2 && Math.random() < 0.4) this.tone(this.mus, this.musT, 0.9, f(sc[pat[(s + 5) % 16]] + 12), f(sc[pat[(s + 5) % 16]] + 12), 0.07); this.musT += 0.235; }
  }
}
