"use strict";
/* Underscore: sampler, mixer, transport, export. Plain Web Audio, no library. */
const AU = {
  ctx: null, graph: null, buf: {}, loading: {}, playing: false, loop: null, pos: 0, cue: null, ev: [], hits: [], takes: [], solo: null,
  onend: null, onload: null,

  init() {
    if (this.ctx) { if (this.ctx.state === "suspended") this.ctx.resume(); return; }
    this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "interactive" });
    this.graph = this.makeGraph(this.ctx); this.ctx.resume();
  },
  makeGraph(ctx) {
    const g = { ctx, ch: {}, out: ctx.createGain(), wet: ctx.createGain(), voices: new Set() }, comp = ctx.createDynamicsCompressor(), lim = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 2.2; comp.attack.value = .02; comp.release.value = .3; comp.knee.value = 14;
    lim.threshold.value = -2.5; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .12; lim.knee.value = 0;
    const conv = ctx.createConvolver(); conv.buffer = this.hall(ctx); const pre = ctx.createDelay(.1); pre.delayTime.value = .022;
    g.out.gain.value = .62; const air = ctx.createBiquadFilter(); air.type = "highshelf"; air.frequency.value = 3200; air.gain.value = 3.5; g.wet.connect(pre); pre.connect(conv); conv.connect(g.out); g.out.connect(air); air.connect(comp); comp.connect(lim); lim.connect(ctx.destination);
    g.meter = ctx.createAnalyser(); g.meter.fftSize = 512; lim.connect(g.meter); return g;
  },
  hall(ctx) { // a generated concert hall: early reflections, then a tail that darkens as it fades
    const sr = ctx.sampleRate, n = Math.floor(sr * 3), b = ctx.createBuffer(2, n, sr); let s = 12345; const rnd = () => (s = (s * 16807) % 2147483647) / 1073741823.5 - 1;
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const t = i / sr, k = Math.min(.92, .25 + t * .32); y = y * k + rnd() * (1 - k); d[i] = y * Math.exp(-t * 2.3) * Math.min(1, t / .012) * (1 + t); }
      [.013, .021, .034, .047, .061].forEach((t, i) => { d[Math.floor((t + c * .004) * sr)] += (i % 2 ? -1 : 1) * .5 / (i + 1); }); }
    return b;
  },
  chan(g, id) {
    if (g.ch[id]) return g.ch[id]; const I = IB[id] || { pan: 0, g: 1 }, c = g.ctx, v = c.createGain(), pan = c.createStereoPanner ? c.createStereoPanner() : c.createGain(), send = c.createGain();
    if (pan.pan) pan.pan.value = I.pan; v.connect(pan); pan.connect(g.out); pan.connect(send); send.connect(g.wet);
    g.ch[id] = { v, send }; this.setChan(g, id, true); return g.ch[id];
  },
  setChan(g, id, now) {
    const c = g.ch[id]; if (!c) return; const I = IB[id], Q = g.cue || this.cue, P = Q && Q.parts[id], vol = id === "you" ? (Q ? Q.voice.vol : 1) * 1.1 : (P ? P.vol * (P.mute ? 0 : 1) : 1) * I.g, room = Q ? Q.room : .5;
    const on = this.solo && this.solo !== id && g === this.graph ? 0 : 1, far = !I ? 1 : ({ brass: 1.15, perc: 1.05, voices: 1.35, modern: .55 }[I.fam] || 1) * (I.bass ? .5 : 1);
    if (now) { c.v.gain.value = vol * on; c.send.gain.value = room * 1.5 * far; } else { const t = g.ctx.currentTime; c.v.gain.setTargetAtTime(vol * on, t, .03); c.send.gain.setTargetAtTime(room * 1.5 * far, t, .05); }
  },
  mix() { if (this.graph) for (const id in this.graph.ch) this.setChan(this.graph, id); },

  load(id) {
    const src = (IB[id] && IB[id].src) || id; if (this.buf[src]) return Promise.resolve(this.buf[src]); if (this.loading[src]) return this.loading[src];
    this.init();
    return this.loading[src] = fetch("snd/" + src + ".mp3").then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(a => new Promise((ok, no) => this.ctx.decodeAudioData(a, ok, no))).then(b => {
      const d = b.getChannelData(0), sr = b.sampleRate; let pk = 0, at = .1; for (let i = 0; i < sr * .25; i++) if (Math.abs(d[i]) > pk) { pk = Math.abs(d[i]); at = i / sr; } // marker click corrects MP3 padding
      const off = pk > .3 ? at - .1 : 0; this.buf[src] = { b, off }; delete this.loading[src]; this.onload && this.onload(); return this.buf[src];
    }).catch(e => { delete this.loading[src]; throw e; });
  },
  loadCue(cue) { return Promise.all(Object.keys(cue.parts).map(id => this.load(id).catch(() => null))); },

  /* play one note on a graph */
  note(g, id, midi, when, dur, v, v1, art, x = {}) {
    const src = IB[id].src || id, B = this.buf[src]; if (!B) return; const S = SAMPLES[src], c = g.ctx; let z, rate = 1;
    if (x.drum && src !== "timpani") { z = S.find(s => s.t === art) || S[0]; if (id === "drums" && !x.dbl) { this.note(g, id, midi, when + .011, dur, v * .6, v, art, { ...x, dbl: 1, cents: -90 }); this.note(g, id, midi, when + .021, dur, v * .45, v, art, { ...x, dbl: 1, cents: 130 }); } }
    else { let pool = S; if (src === "timpani") pool = S.filter(s => s.t === (art === "roll" ? "roll" : "hit")); else { const want = art === "t" ? "t" : null; const a = S.filter(s => want ? s.k === "t" : s.k !== "t"); if (a.length) pool = a; }
      let bd = 99; pool.forEach(s => { const d = Math.abs(midi - s.m) - (midi < s.m ? .1 : 0); if (d < bd) { bd = d; z = s; } }); rate = Math.pow(2, (midi - z.m) / 12); }
    if (x.cents) rate *= Math.pow(2, x.cents / 1200);
    if (x.peak) { when -= z.pk; if (when < c.currentTime) { x.skip = c.currentTime - when; when = c.currentTime; } }
    const n = c.createBufferSource(), a = c.createGain(), f = c.createBiquadFilter(), at0 = z.o + B.off + (x.skip || 0); n.buffer = B.b; n.playbackRate.value = rate;
    f.type = "lowpass"; f.Q.value = .3; const cut = q => Math.min(19000, (x.drum ? 3500 : 1500) + q * q * 14000 + Math.max(0, midi - 60) * 60); f.frequency.value = cut(v);
    const amp = q => .75 * Math.pow(q, 1.25) * (z.g || 1), long = z.k === "s", short = art === "t", fam = IB[id].fam;
    let end;
    if (long) {
      n.loop = true; n.loopStart = z.ls + z.o + B.off; n.loopEnd = z.le + z.o + B.off;
      const atk = short ? .012 : x.mel ? .05 : art === "roll" ? .05 : ({ strings: .22, voices: .28, modern: id === "synthbass" ? .01 : .3, brass: .09, winds: .08 }[fam] || .1), at = Math.min(atk, dur * .5), rel = short ? .09 : x.mel ? .28 : id === "pad" || id === "choir" ? .7 : .4;
      const A = amp(v) * (id === "synthbass" && short ? 1.1 : 1); a.gain.setValueAtTime(0.0001, when); a.gain.linearRampToValueAtTime(A, when + at);
      if (v1 !== v) { a.gain.linearRampToValueAtTime(Math.max(.0001, amp(v1)), when + dur); if (Math.abs(v1 - v) > .2) { f.frequency.setValueAtTime(cut(v), when); f.frequency.linearRampToValueAtTime(cut(v1), when + dur); } } else a.gain.setValueAtTime(A, when + Math.max(at, dur));
      a.gain.setTargetAtTime(0, when + dur, rel / 3); end = when + dur + rel * 1.6;
    } else {
      const full = z.d / rate, ring = x.drum || x.peak ? full : art === "t" ? Math.min(full, Math.max(.35, dur + .3)) : Math.min(full, dur + (x.ring ? 1.3 : .7));
      a.gain.setValueAtTime(amp(v), when); if (ring < full) a.gain.setTargetAtTime(0, when + Math.max(.05, ring - .4), .13); end = when + ring + .02;
    }
    n.connect(f); f.connect(a); a.connect(this.chan(g, id).v); n.start(when, at0); n.stop(end);
    if (g === this.graph) { const o = { n, a, end, id }; g.voices.add(o); n.onended = () => { g.voices.delete(o); a.disconnect(); f.disconnect(); }; if (!x.dbl) this.hits.push({ id, t: when, d: long && !short ? dur : .22, v: Math.max(v, v1 || 0) }); }
  },
  hush(fade = .08) { if (!this.graph) return; const t = this.ctx.currentTime; this.graph.voices.forEach(o => { try { o.a.gain.cancelScheduledValues(t); o.a.gain.setTargetAtTime(0, t, fade / 3); o.n.stop(t + fade * 2); } catch (e) {} }); this.takeNodes.forEach(n => { try { n.stop(); } catch (e) {} }); this.takeNodes = []; this.hits.length = 0; },

  aud: null,
  stopInst(id) { if (!this.graph) return; const t = this.ctx.currentTime; this.graph.voices.forEach(o => { if (o.id !== id) return; try { o.a.gain.cancelScheduledValues(t); o.a.gain.setTargetAtTime(0, t, .03); o.n.stop(t + .18); } catch (e) {} }); this.hits = this.hits.filter(h => h.id !== id); if (this.aud && this.aud.id === id) this.aud = null; },
  async clap(sec = 6) { // the hall applauds; never part of an export
    try { await this.load("applause"); } catch (e) { return; } const c = this.ctx, B = this.buf.applause, t = c.currentTime + .02; SAMPLES.applause.forEach((z, i) => { const n = c.createBufferSource(), a = c.createGain(), pn = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); if (pn.pan) pn.pan.value = (i - 1) * .8; n.buffer = B.b; n.loop = true; n.loopStart = z.o + z.ls + B.off; n.loopEnd = z.o + z.le + B.off; n.playbackRate.value = .94 + i * .07;
      a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.5, t + .9 + i * .3); a.gain.setValueAtTime(.5, t + sec - 2.6); a.gain.linearRampToValueAtTime(0, t + sec); n.connect(a); a.connect(pn); pn.connect(this.graph.out); n.start(t, z.o + B.off); n.stop(t + sec + .1); const o = { n, a, id: "hall" }; this.graph.voices.add(o); n.onended = () => this.graph.voices.delete(o); }); },
  takeNodes: [],
  setCue(cue, dirty = true) {
    const old = this.cue && this.playing ? this.now() : this.pos; this.cue = cue; if (dirty) this.ev = compose(cue);
    if (this.playing) { this.pos = old; const s = stepSec(cue); if (s !== this.ss) { this.ss = s; this.t0 = this.ctx.currentTime - (this.pos * s); this.cursor = this.pos + .12 / s; } }
    this.mix();
  },
  len() { return cueSteps(this.cue); },
  now() { return this.playing ? (this.ctx.currentTime - this.t0) / this.ss : this.pos; },
  async play(from) {
    this.init(); await this.loadCue(this.cue); if (from !== undefined) this.pos = from; if (this.playing) clearInterval(this.tm); this.hush(); this.aud = null;
    if (this.loop && (this.pos < this.loop[0] || this.pos >= this.loop[1] - .5)) this.pos = this.loop[0]; if (this.pos >= this.len() - 1) this.pos = 0;
    this.ss = stepSec(this.cue); this.t0 = this.ctx.currentTime + .12 - this.pos * this.ss; this.cursor = this.pos; this.playing = true; this.startTakes(this.pos);
    // notes already sounding at this point
    this.ev.forEach(e => { if (e.t < this.pos && e.t + e.len > this.pos + 2 && !e.drum) this.fire({ ...e, t: this.pos, len: e.t + e.len - this.pos }); });
    this.tm = setInterval(() => this.tick(), 30); this.tick();
  },
  fire(e) { const w = this.t0 + e.t * this.ss, j = (Math.random() - .5) * .014; this.note(this.graph, e.inst, e.midi, Math.max(this.ctx.currentTime, w + j), e.len * this.ss, e.v * (.95 + Math.random() * .08), e.v1, e.art, e); },
  startTakes(at) { if (this.solo && this.solo !== "you") return; this.takes.forEach(k => { if (k.mute || !k.buffer) return; const st = k.step - at, n = this.ctx.createBufferSource(), a = this.ctx.createGain(); a.gain.value = k.vol; n.buffer = k.buffer; n.connect(a); a.connect(this.chan(this.graph, "you").v);
      const w = this.t0 + k.step * this.ss - (k.lag || 0); if (st * this.ss + k.buffer.duration < 0) return; if (w >= this.ctx.currentTime) n.start(w); else n.start(this.ctx.currentTime, this.ctx.currentTime - w); this.takeNodes.push(n); this.hits.push({ id: "you", t: Math.max(w, this.ctx.currentTime), d: k.buffer.duration, v: .8 }); }); },
  tick() {
    if (!this.playing) return; const L = this.len(), fwd = this.now() + .28 / this.ss, stop = this.loop ? this.loop[1] : 1e9, to = Math.min(fwd, stop);
    if (to > this.cursor) { for (const e of this.ev) { const w = e.peak ? e.t - 5 / this.ss : e.t; if (w >= this.cursor && w < to && !(this.loop && e.t >= stop && !e.peak)) this.fire(e.peak ? { ...e } : e); if (e.t - 5 / this.ss > to) break; } this.cursor = to; }
    if (this.loop && fwd >= stop) { const span = this.loop[1] - this.loop[0]; this.t0 += span * this.ss; this.cursor = this.loop[0]; this.takeNodes.forEach(n => { try { n.stop(this.t0 + this.loop[0] * this.ss); } catch (e) {} }); this.takeNodes = []; this.startTakes(this.loop[0]); }
    if (!this.loop && this.now() > L + spb(this.cue) * 2) { this.stop(true); this.pos = 0; this.onend && this.onend(); }
  },
  stop(soft) { this.pos = Math.max(0, this.now()); this.playing = false; clearInterval(this.tm); if (!soft) this.hush(.25); if (this.loop) this.pos = Math.max(this.loop[0], Math.min(this.loop[1], this.pos)); },
  seek(s) { this.pos = s; if (this.playing) this.play(s); },

  /* hear one section do its job on its own, in the current chapter */
  async audition(id, role, ci = 0) {
    this.init(); await this.load(id); if (!this.playing) this.hush(.05); else this.stopInst(id); const I = IB[id], c = JSON.parse(JSON.stringify(this.cue)); c.parts = { [id]: { role: role || I.role, vol: 1, lv: c.chapters.map((_, i) => i === ci ? 3 : 0) } };
    const sp = spb(c), s = stepSec(c), a = ci * sp * 4, long = role === "hold" && I.drum, evs = compose(c).filter(e => e.t >= a && (e.t < a + sp * (long ? 4 : 2) || (e.peak && e.t === a + sp * 4))), t = this.ctx.currentTime + .06, first = long ? a + sp * 2 : a;
    this.aud = { id, role: role || I.role, end: t + sp * 2.1 * s };
    evs.forEach(e => { const w = t + (e.t - first) * s; if (w >= t - .01) this.note(this.graph, id, e.midi, w, Math.min(e.len, sp * 2) * s, e.v, e.v1, e.art, e); });
  },
  async pluck(id, midi, v = .75, dur = .6) { this.init(); await this.load(id); this.note(this.graph, id, midi, this.ctx.currentTime, dur, v, v, "s", { mel: 1 }); },

  /* offline bounce -> AudioBuffer */
  async render(cue, onp) {
    await this.loadCue(cue); const sec = cueSteps(cue) * stepSec(cue) + 5, sr = 44100, C = window.OfflineAudioContext || window.webkitOfflineAudioContext, ctx = new C(2, Math.ceil(sec * sr), sr), g = this.makeGraph(ctx); g.cue = cue;
    const s = stepSec(cue); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const evs = compose(cue).map(e => [Math.max(0, .1 + (e.peak ? e.t * s : e.t * s + (rnd() - .5) * .014)), e, .95 + rnd() * .08]), put = ([w, e, k]) => { if (!e.peak || w > 6) this.note(g, e.inst, e.midi, w, e.len * s, e.v * k, e.v1, e.art, { ...e }); };
    if (ctx.suspend) { // hand the players their notes a few bars at a time: far faster than all at once
      const W = 3, at = ([w, e]) => Math.max(0, Math.floor((w - (e.peak ? 5.5 : .3)) / W)), B = {}; evs.forEach(q => (B[at(q)] = B[at(q)] || []).push(q)); (B[0] || []).forEach(put);
      for (const k in B) if (+k) ctx.suspend(k * W).then(() => { B[k].forEach(put); onp && onp(k * W / sec); ctx.resume(); });
    } else evs.forEach(put);
    this.takes.forEach(k => { if (k.mute || !k.buffer) return; const n = ctx.createBufferSource(), a = ctx.createGain(); a.gain.value = k.vol; n.buffer = k.buffer; n.connect(a); a.connect(this.chan(g, "you").v); const w = .1 + k.step * s - (k.lag || 0); w >= 0 ? n.start(w) : n.start(0, -w); });
    return ctx.startRendering();
  },
  async mp3(buf, onp) {
    const enc = new lamejs.Mp3Encoder(2, buf.sampleRate, 192), L = buf.getChannelData(0), R = buf.getChannelData(1), N = 1152 * 40, out = [], cv = (f, i) => { const o = new Int16Array(Math.min(N, f.length - i)); for (let k = 0; k < o.length; k++) o[k] = Math.max(-1, Math.min(1, f[i + k])) * 32767; return o; };
    for (let i = 0; i < L.length; i += N) { const b = enc.encodeBuffer(cv(L, i), cv(R, i)); if (b.length) out.push(b); onp && onp(i / L.length); await new Promise(r => setTimeout(r)); }
    const e = enc.flush(); if (e.length) out.push(e); return new Blob(out, { type: "audio/mpeg" });
  },
  midi(cue) { // one track per section, for GarageBand, Logic, MuseScore and friends
    const TPS = 120, vl = n => { const b = [n & 127]; while (n >>= 7) b.unshift((n & 127) | 128); return b; }, str = s => [...s].map(c => c.charCodeAt(0) & 127), u32 = n => [n >>> 24, n >> 16 & 255, n >> 8 & 255, n & 255];
    const trk = d => [...str("MTrk"), ...u32(d.length + 4), ...d, 0, 255, 47, 0], us = Math.round((cue.meter === 6 ? 60 / cue.bpm * 2 / 3 : 60 / cue.bpm) * 1e6);
    const GM = { violins: 48, violas: 48, cellos: 48, basses: 43, soloviolin: 40, solocello: 42, flute: 73, oboe: 68, clarinet: 71, bassclarinet: 71, bassoon: 70, horns: 60, trumpets: 56, trombones: 57, tuba: 58, piano: 0, harp: 46, glock: 9, marimba: 12, timpani: 47, choir: 52, soprano: 53, pad: 89, synthbass: 38, ebass: 33, steel: 25 }, DR = { hit: 36, soft: 36, hit2: 38, tap: 38, crash: 49, swell: 49, low: 41, stick: 43, mid: 45, high: 48 };
    const t = [trk([0, 255, 81, 3, us >> 16 & 255, us >> 8 & 255, us & 255, 0, 255, 88, 4, cue.meter, cue.meter === 6 ? 3 : 2, 24, 8])], ev = compose(cue); let ch = 0;
    Object.keys(cue.parts).forEach(id => { const E = ev.filter(e => e.inst === id); if (!E.length) return; const pd = IB[id].drum && id !== "timpani", c = pd ? 9 : (ch === 9 ? ++ch : ch), m = []; if (!pd) ch = (ch + 1) % 16;
      E.forEach(e => { const n = pd ? (id === "snare" ? 38 : DR[e.art] || 36) : Math.round(e.midi), a = Math.round(e.t * TPS), z = Math.round((e.t + e.len) * TPS); m.push([a, 1, 144 | c, n, Math.max(1, Math.min(127, Math.round(e.v * 115)))], [Math.max(a + 20, z), 0, 128 | c, n, 0]); }); m.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
      const nm = str(IB[id].name), d = [0, 255, 3, nm.length, ...nm]; if (!pd) d.push(0, 192 | c, GM[id] || 0); let last = 0; m.forEach(x => { d.push(...vl(x[0] - last), x[2], x[3], x[4]); last = x[0]; }); t.push(trk(d)); });
    return new Uint8Array([...str("MThd"), 0, 0, 0, 6, 0, 1, 0, t.length, 1, 224, ...t.flat()]);
  }
};

/* store-only zip, because browsers happily save .zip and music apps happily open what is inside */
function zip(files) {
  const T = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n; }), crc = d => { let c = -1; for (const b of d) c = T[(c ^ b) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const u = (n, b) => Array.from({ length: b }, (_, i) => (n / 2 ** (8 * i)) & 255), out = [], cd = []; let off = 0;
  files.forEach(([name, d]) => { const n = new TextEncoder().encode(name), h = [...u(20, 2), ...u(0, 2), ...u(0, 2), ...u(0, 2), ...u(0x5B96, 2), ...u(crc(d), 4), ...u(d.length, 4), ...u(d.length, 4), ...u(n.length, 2), ...u(0, 2)]; out.push(new Uint8Array([80, 75, 3, 4, ...h, ...n]), d); cd.push(...[80, 75, 1, 2, 20, 0, ...h, ...u(0, 2), ...u(0, 2), ...u(0, 2), ...u(0, 4), ...u(off, 4), ...n]); off += 30 + n.length + d.length; });
  return new Blob([...out, new Uint8Array([...cd, 80, 75, 5, 6, 0, 0, 0, 0, ...u(files.length, 2), ...u(files.length, 2), ...u(cd.length, 4), ...u(off, 4), 0, 0])]);
}

/* humming -> tune: find the pitch every 20 ms, find the key the person drifted into, move it into ours */
function humToTune(buffer, cue) {
  const d = buffer.getChannelData(0), sr = buffer.sampleRate, n = cells(cue.meter), W = 2048, tr = []; let mx = 0; for (let i = 0; i < d.length; i += 7) mx = Math.max(mx, Math.abs(d[i]));
  if (mx < .01) return null; const slot = d.length / n;
  const pitch = i => { let e = 0; for (let k = 0; k < W; k++) e += d[i + k] ** 2; if (Math.sqrt(e / W) < mx * .06) return 0; const lo = Math.floor(sr / 900), hi = Math.floor(sr / 75); let best = 0, bl = 0; const r = new Float32Array(hi + 2);
    for (let l = lo; l <= hi; l++) { let s = 0, q = 0; for (let k = 0; k < W; k += 2) { s += d[i + k] * (d[i + k + l] || 0); q += (d[i + k + l] || 0) ** 2; } r[l] = s / Math.sqrt(e / 2 * q + 1e-9); if (r[l] > best) { best = r[l]; bl = l; } }
    if (best < .6) return 0; for (let l = lo + 1; l < bl; l++) if (r[l] > best * .9 && r[l] >= r[l - 1] && r[l] >= r[l + 1]) { bl = l; break; } return 69 + 12 * Math.log2(sr / bl / 440); };
  for (let c = 0; c < n; c++) { const v = []; for (let k = .15; k < 1; k += .14) { const i = Math.floor((c + k) * slot); if (i + W + 700 < d.length) { const p = pitch(i); if (p) v.push(p); } } v.sort((a, b) => a - b); tr.push(v.length > 1 ? v[v.length >> 1] : 0); }
  const ok = tr.filter(Boolean); if (ok.length < 4) return null; const scale = FEELS[cue.chapters[0].feel].scale; let bs = 0, bc = 1e9;
  for (let s = 0; s < 12; s += .5) { let cost = 0; ok.forEach((p, i) => { const x = ((p + s) % 12 + 12) % 12; cost += Math.min(...scale.map(z => Math.min(Math.abs(z - x), 12 - Math.abs(z - x)))) ** 2; if (i === ok.length - 1) cost += Math.min(x, 12 - x) < .6 ? 0 : [4, 3, 7].some(z => Math.abs(z - x) < .6) ? .5 : 1; }); if (cost < bc - .01) { bc = cost; bs = s; } }
  const deg = p => { const x = p + bs; let b = 0, bd = 99; for (let q = -70; q < 100; q++) { const m = 12 * Math.floor(q / 7) + scale[((q % 7) + 7) % 7], e = Math.abs(m - x); if (e < bd) { bd = e; b = q; } } return b; };
  let ds = [], last = null; tr.forEach(p => { if (p) last = deg(p); ds.push(last); }); const f = ds.find(x => x !== null); ds = ds.map(x => x === null ? f : x);
  const av = ds.reduce((a, b) => a + b, 0) / n, sh = Math.round((3.5 - av) / 7) * 7; ds = ds.map(x => Math.max(-4, Math.min(11, x + sh)));
  for (let i = 1; i < n - 1; i++) if (ds[i] !== ds[i - 1] && ds[i] !== ds[i + 1] && Math.abs(ds[i - 1] - ds[i + 1]) < 2) ds[i] = ds[i - 1]; // smooth slides
  return { c: ds, on: ds.map((x, i) => !i || x !== ds[i - 1] || (tr[i] && !tr[i - 1]) ? 1 : 0) };
}
