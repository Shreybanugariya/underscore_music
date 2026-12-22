"use strict";
/* Underscore: the composing brain.
   A cue is plain data. compose(cue) turns it into timed notes.
   Users pick feelings, jobs and strengths; this file does the harmony. */

const FAMS = {
  strings: { name: "Strings", color: "#ff9b54" },
  winds: { name: "Woodwinds", color: "#a5dca0" },
  brass: { name: "Brass", color: "#ffd35c" },
  perc: { name: "Percussion", color: "#ff7280" },
  keys: { name: "Keys and harp", color: "#cdb9ff" },
  voices: { name: "Voices", color: "#ffb8d6" },
  modern: { name: "Modern", color: "#7fd1ff" }
};

/* role = the job a section does. No theory words needed. */
const ROLES = {
  hold:   { name: "Carpet", say: "Holds long chords under everything" },
  sing:   { name: "Singer", say: "Carries your tune" },
  echo:   { name: "Answer", say: "A second melody that replies to the tune" },
  pulse:  { name: "Engine", say: "Short repeating notes that push forward" },
  hit:    { name: "Punch", say: "Short, heavy accents on the big beats" },
  ripple: { name: "Ripple", say: "Runs up and down the chord like water" }
};
const DRUM_ROLES = {
  hit:   { name: "Strike", say: "Lands on the most important beats" },
  pulse: { name: "March", say: "Keeps a steady rhythm going" },
  hold:  { name: "Thunder", say: "Rolls and swells into the next chapter" }
};

/* c = where chords sit, m = where a melody sits, n = notes held at once, e = how much energy before it joins by default */
const INST = [
  { id: "violins", name: "Violins", fam: "strings", c: 74, m: 79, lo: 55, hi: 93, n: 2, role: "sing", e: .3, pan: -.45, g: 1, say: "The heart of film music. High and long means tears; fast and short means a chase." },
  { id: "violas", name: "Violas", fam: "strings", c: 62, m: 67, lo: 48, hi: 82, n: 2, role: "hold", e: .15, pan: -.12, g: .95, say: "The warm middle. You notice it most when it is missing." },
  { id: "cellos", name: "Cellos", fam: "strings", c: 50, m: 58, lo: 36, hi: 72, n: 2, role: "hold", e: 0, pan: .3, g: 1.05, say: "Closest to a human voice. Beautiful alone, powerful as an engine." },
  { id: "basses", name: "Contrabasses", fam: "strings", c: 36, m: 43, lo: 28, hi: 55, n: 1, role: "hold", e: .1, pan: .5, g: 1.15, bass: 1, say: "The floor of the orchestra. Makes everything above it feel bigger." },
  { id: "soloviolin", name: "Solo violin", fam: "strings", c: 76, m: 79, lo: 55, hi: 97, n: 1, role: "sing", e: 0, pan: -.25, g: .8, say: "One person, exposed. Use it for loneliness or memory." },
  { id: "solocello", name: "Solo cello", fam: "strings", c: 55, m: 60, lo: 38, hi: 76, n: 1, role: "sing", e: 0, pan: .2, g: .95, say: "Quiet dignity. A favourite for loss and for beginnings." },
  { id: "flute", name: "Flutes", fam: "winds", c: 79, m: 84, lo: 60, hi: 96, n: 1, role: "echo", e: .15, pan: -.18, g: .6, say: "Air and light. Birds, childhood, open sky." },
  { id: "oboe", name: "Oboes", fam: "winds", c: 74, m: 76, lo: 58, hi: 89, n: 1, role: "sing", e: 0, pan: -.05, g: .55, say: "Aching and a little nasal. One line can break a heart." },
  { id: "clarinet", name: "Clarinets", fam: "winds", c: 67, m: 70, lo: 50, hi: 86, n: 2, role: "hold", e: .1, pan: .08, g: .55, say: "Smooth and round. Blends into anything." },
  { id: "bassclarinet", src: "clarinet", name: "Bass clarinet", fam: "winds", c: 46, m: 50, lo: 38, hi: 62, n: 1, role: "hold", e: 0, pan: .2, g: .65, say: "Dark wood and secrets. Great under a suspicious scene." },
  { id: "bassoon", name: "Bassoons", fam: "winds", c: 50, m: 55, lo: 34, hi: 69, n: 1, role: "pulse", e: .2, pan: .3, g: .6, say: "Grumpy when short, noble when long." },
  { id: "horns", name: "French horns", fam: "brass", c: 57, m: 64, lo: 36, hi: 78, n: 3, role: "sing", e: .25, pan: -.35, g: .9, say: "The hero instrument. If someone stands up again, horns say so." },
  { id: "trumpets", name: "Trumpets", fam: "brass", c: 69, m: 72, lo: 53, hi: 85, n: 3, role: "hit", e: .65, pan: -.05, g: .62, say: "Bright and commanding. Save them for the arrival." },
  { id: "trombones", name: "Trombones", fam: "brass", c: 52, m: 55, lo: 34, hi: 67, n: 3, role: "hold", e: .55, pan: .22, g: .8, say: "Weight and power. Loud, they feel like a wall." },
  { id: "tuba", name: "Tuba", fam: "brass", c: 38, m: 43, lo: 28, hi: 56, n: 1, role: "hold", e: .6, pan: .35, g: .85, bass: 1, say: "The floor of the brass. Doubles the bass with muscle." },
  { id: "piano", name: "Piano", fam: "keys", c: 62, m: 76, lo: 28, hi: 101, n: 4, role: "ripple", e: 0, pan: -.4, g: .85, say: "Intimate. A few notes are often enough to open a scene." },
  { id: "harp", name: "Harp", fam: "keys", c: 66, m: 78, lo: 28, hi: 98, n: 3, role: "ripple", e: 0, pan: -.5, g: .8, say: "Magic, water, and doors opening." },
  { id: "glock", name: "Glockenspiel", fam: "perc", c: 88, m: 91, lo: 77, hi: 105, n: 1, role: "echo", e: .3, pan: -.4, g: .32, say: "Tiny metal bars. Snow, stars, wonder." },
  { id: "marimba", name: "Marimba", fam: "perc", c: 62, m: 72, lo: 41, hi: 96, n: 2, role: "pulse", e: .2, pan: -.5, g: .7, say: "Warm wooden bars. A soft clock ticking." },
  { id: "timpani", name: "Timpani", fam: "perc", drum: 1, role: "hit", e: .4, pan: .05, g: .95, say: "Tuned drums. They follow your chords, so they always fit." },
  { id: "bassdrum", name: "Bass drum", fam: "perc", drum: 1, role: "hit", e: .5, pan: .1, g: 1, say: "You feel it more than you hear it." },
  { id: "snare", name: "Snare drum", fam: "perc", drum: 1, role: "pulse", e: .6, pan: 0, g: .5, say: "Soldiers, discipline, urgency." },
  { id: "cymbals", name: "Crash cymbals", fam: "perc", drum: 1, role: "hit", e: .75, pan: .15, g: .55, say: "The exclamation mark. Too many and nobody listens." },
  { id: "drums", name: "Drum orchestra", fam: "perc", drum: 1, role: "pulse", e: .5, pan: -.1, g: .95, say: "A wall of drummers playing together. Huge and physical." },
  { id: "choir", name: "Mixed choir", fam: "voices", c: 64, m: 69, lo: 41, hi: 82, n: 4, role: "hold", e: .5, pan: 0, g: .8, say: "Adds fate and scale. Soft is sacred, loud is the end of the world." },
  { id: "soprano", name: "Solo soprano", fam: "voices", c: 74, m: 76, lo: 60, hi: 87, n: 1, role: "sing", e: 0, pan: .12, g: .85, say: "A wordless voice floating above. Grief, memory, flight." },
  { id: "pad", name: "Synth pad", fam: "modern", c: 58, m: 67, lo: 36, hi: 79, n: 3, role: "hold", e: 0, pan: 0, g: .5, say: "A slow glowing fog behind the orchestra." },
  { id: "synthbass", name: "Synth bass", fam: "modern", c: 32, m: 36, lo: 24, hi: 48, n: 1, role: "pulse", e: .4, pan: 0, g: .7, bass: 1, say: "Blend it under the basses for modern punch." },
  { id: "ebass", name: "Electric bass", fam: "modern", c: 36, m: 41, lo: 28, hi: 52, n: 1, role: "pulse", e: .3, pan: .1, g: .8, bass: 1, say: "Anchors a building rhythm without getting in the way." },
  { id: "steel", name: "Pedal steel guitars", fam: "modern", c: 66, m: 71, lo: 48, hi: 81, n: 2, role: "hold", e: .15, pan: .45, g: .62, say: "Sliding, shimmering metal. Horizon and distance." }
];
const IB = Object.fromEntries(INST.map(i => [i.id, i]));
const rolesOf = i => i.drum ? DRUM_ROLES : ROLES;

const M = [0, 4, 7], m_ = [0, 3, 7];
const FEELS = {
  grief:   { name: "Grief", color: "#6f83b8", scale: [0,2,3,5,7,8,10], prog: [[0,m_],[8,M],[5,m_],[7,M]], alt: [[0,m_],[10,M],[8,M],[7,M]], say: "Falls and does not resolve" },
  longing: { name: "Longing", color: "#a58bd0", scale: [0,2,3,5,7,8,10], prog: [[8,M],[10,M],[0,m_],[3,M]], alt: [[8,M],[3,M],[10,M],[0,m_]], say: "Reaches for something gone" },
  calm:    { name: "Calm", color: "#8fc3b5", scale: [0,2,4,5,7,9,11], prog: [[0,M],[4,m_],[5,M],[0,M]], alt: [[5,M],[0,M],[2,m_],[0,M]], say: "Safe, at home" },
  hope:    { name: "Hope", color: "#f0c987", scale: [0,2,4,5,7,9,11], prog: [[0,M],[7,M],[9,m_],[5,M]], alt: [[9,m_],[5,M],[0,M],[7,M]], say: "Opens upward" },
  wonder:  { name: "Wonder", color: "#86d3e6", scale: [0,2,4,6,7,9,11], prog: [[0,M],[2,M],[9,m_],[2,M]], alt: [[0,M],[2,M],[11,m_],[0,M]], say: "Floating, unreal" },
  courage: { name: "Courage", color: "#ff9d5c", scale: [0,2,3,5,7,9,10], prog: [[0,m_],[3,M],[10,M],[5,M]], alt: [[0,m_],[10,M],[5,M],[0,m_]], say: "Dark, but moving forward" },
  danger:  { name: "Danger", color: "#e0525e", scale: [0,1,3,5,7,8,10], prog: [[0,m_],[1,M],[0,m_],[10,m_]], alt: [[0,m_],[8,M],[1,M],[0,m_]], say: "Something is behind you" },
  triumph: { name: "Triumph", color: "#ffdd6b", scale: [0,2,4,5,7,9,11], prog: [[0,M],[8,M],[10,M],[0,M]], alt: [[5,M],[8,M],[10,M],[0,M]], say: "The door bursts open" }
};
const KEYS = ["C","C#","D","E flat","E","F","F#","G","A flat","A","B flat","B"];

/* ---- tunes: c = height per half beat over four bars, on = 1 where a note starts ---- */
const cells = meter => meter === 6 ? 24 : 32;
const spb = cue => cue.meter === 6 ? 12 : 16;
const parseTune = s => { const c = [], on = []; s.split(/[\s|]+/).filter(Boolean).forEach(x => { const [d, l] = x.split(":").map(Number); for (let i = 0; i < l; i++) { c.push(d); on.push(i ? 0 : 1); } }); return { c, on }; };
const TUNES = [
  { name: "Rain on the window", meter: 4, s: "4:3 3:1 2:4 | 5:2 4:2 2:4 | 3:3 2:1 1:2 2:2 | 0:8" },
  { name: "They came back", meter: 4, s: "0:6 4:2 | 5:6 4:2 | 2:2 3:2 4:2 7:2 | 8:6 7:2" },
  { name: "First light", meter: 4, s: "4:4 7:4 | 6:4 4:4 | 5:4 8:4 | 7:8" },
  { name: "Long way home", meter: 4, s: "2:2 3:2 4:4 | 2:2 1:2 0:4 | 1:2 2:2 5:3 4:1 | 4:8" },
  { name: "Falling star", meter: 4, s: "9:4 8:2 7:2 | 6:6 4:2 | 7:4 5:2 4:2 | 2:8" },
  { name: "Black sails", meter: 6, s: "4:1 3:1 2:1 4:2 7:1 | 6:2 5:1 4:3 | 5:1 4:1 3:1 5:2 8:1 | 7:5 4:1" },
  { name: "Storm jig", meter: 6, s: "7:2 4:1 5:2 4:1 | 3:1 4:1 5:1 4:3 | 2:2 4:1 3:2 1:1 | 0:6" },
  { name: "Lantern waltz", meter: 6, s: "2:3 4:3 | 7:6 | 5:3 4:3 | 2:6" }
].map(t => ({ ...t, ...parseTune(t.s) }));
const RHYTHMS = {
  breath: { name: "Breathing", 4: [4,4,8,4,4,8], 6: [3,3,6,3,3,6] },
  story:  { name: "Storytelling", 4: [3,1,4,2,2,4,3,1,2,2,8], 6: [2,1,3,2,1,3,1,1,1,2,1,6] },
  hero:   { name: "Heroic", 4: [6,2,6,2,2,2,2,2,8], 6: [4,2,4,2,2,1,2,1,6] },
  march:  { name: "Marching", 4: [2,1,1,2,2,2,2,4,2,1,1,2,2,6,2], 6: [1,1,1,2,1,2,1,2,1,1,1,1,1,1,1,5,1] },
  run:    { name: "Running", 4: [1,1,1,1,2,2,1,1,1,1,4,1,1,1,1,2,2,8], 6: [1,1,1,1,1,1,2,1,3,1,1,1,1,1,1,6] }
};
const onsets = (r, meter) => { const on = []; RHYTHMS[r][meter].forEach(l => { for (let i = 0; i < l; i++) on.push(i ? 0 : 1); }); return on; };
function fitTune(t, meter) {
  const n = cells(meter); if (t.c.length === n) return { c: [...t.c], on: [...t.on] };
  const a = t.c.length / 4, b = n / 4, c = [], on = [];
  for (let i = 0; i < n; i++) { const j = Math.floor(i / b) * a + Math.floor((i % b) * a / b); c.push(t.c[j]); }
  for (let i = 0; i < n; i++) on.push(i % b === 0 || c[i] !== c[i - 1] ? 1 : 0);
  return { c, on };
}
function tuneNotes(t) { // [{i, len, d}] in cells
  const out = []; let open = false; t.c.forEach((d, i) => { if (d === null || d === undefined) { open = false; return; } if (t.on[i] || !open) { out.push({ i, len: 1, d }); open = true; } else out[out.length - 1].len++; }); return out; // null = silence
}
const emptyTune = meter => ({ c: Array(cells(meter)).fill(null), on: Array(cells(meter)).fill(0) });
function randomTune(meter, rnd = Math.random) {
  const rs = Object.keys(RHYTHMS), on = onsets(rs[Math.floor(rnd() * 4)], meter), c = [];
  const shape = [[2,5,7,4],[0,4,5,2],[7,5,4,0],[4,2,5,7],[2,4,3,0]][Math.floor(rnd() * 5)]; let d = shape[0];
  const b = cells(meter) / 4;
  for (let i = 0; i < b * 4; i++) { const goal = shape[Math.floor(i / b)]; if (on[i]) { d += Math.sign(goal - d) * (rnd() < .3 ? 2 : 1) + (rnd() < .35 ? (rnd() < .5 ? -1 : 1) : 0); d = Math.max(-2, Math.min(9, d)); } c.push(d); }
  return { c, on };
}

/* ---- harmony ---- */
function chordAt(cue, ci, bar) {
  const ch = cue.chapters[ci], f = FEELS[ch.feel]; let seen = 0;
  for (let i = 0; i < ci; i++) if (cue.chapters[i].feel === ch.feel) seen++;
  const [r, q] = (seen % 2 ? f.alt : f.prog)[bar % 4], ton = (cue.key + (ch.lift || 0) + 120) % 12, pcs = q.map(x => (r + x) % 12);
  const scale = f.scale.map(s => s);
  pcs.forEach(p => { if (!scale.includes(p)) { let bi = 0, bd = 99; scale.forEach((s, i) => { const d = Math.abs(s - p); if (d < bd && !pcs.includes(s)) { bd = d; bi = i; } }); if (bd <= 1) scale[bi] = p; } });
  return { root: (r + ton) % 12, pcs: pcs.map(p => (p + ton) % 12), ton, scale };
}
function near(pc, c) { let x = Math.round((c - pc) / 12) * 12 + pc; return x; }
function voicing(ch, inst, n, center) {
  if (inst.bass) { let r = near(ch.root, center); while (r < inst.lo) r += 12; while (r > inst.hi) r -= 12; return [r]; }
  const c = []; for (let p = inst.lo; p <= inst.hi; p++) if (ch.pcs.includes(p % 12) && !(p < 50 && p % 12 === ch.pcs[1])) c.push(p);
  let best = c.slice(0, n), bd = 1e9;
  for (let i = 0; i + n <= c.length; i++) { const w = c.slice(i, i + n), d = Math.abs(w.reduce((a, b) => a + b, 0) / n - center); if (d < bd) { bd = d; best = w; } }
  return best;
}
const degPitch = (ch, d) => 60 + ch.ton + ch.scale[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
function snap(ch, p) { for (const k of [0, -1, 1, -2, 2]) if (ch.pcs.includes(((p + k) % 12 + 12) % 12)) return p + k; return p; }

const roleAt = (P, ci) => (P.rl && P.rl[ci]) || P.role; // a section may change jobs in some chapters
const rolesUsed = P => [...new Set(P.lv.map((l, i) => l ? roleAt(P, i) : null).filter(Boolean))];
const LV = [0, .5, .76, 1];
function compose(cue) {
  const B = spb(cue), six = cue.meter === 6, chLen = B * 4, half = B / 2, ev = [], N = cue.chapters.length;
  const push = (inst, t, len, midi, v, art, v1, x) => ev.push({ inst, t, len, midi, v, v1: v1 === undefined ? v : v1, art, ...x });
  for (const id in cue.parts) {
    const I = IB[id], P = cue.parts[id]; if (!I) continue; let oct = null;
    for (let ci = 0; ci < N; ci++) {
      const L = P.lv[ci] || 0; if (!L) continue; const next = ci + 1 < N ? P.lv[ci + 1] || 0 : L, base = ci * chLen, v = LV[L];
      const dyn = s => next > L && s >= chLen - B ? v + (LV[next] - v) * (s - chLen + B) / B : v; // grow into a louder chapter
      const role = roleAt(P, ci);
      if (I.drum) { drumPart(id, role, L, ci, base, dyn, next); continue; }
      const last = ci === N - 1;
      if (role === "sing") {
        const t = cue.tunes[cue.chapters[ci].tune || 0], notes = tuneNotes(t); if (!notes.length) continue;
        if (oct === null) { const ch0 = chordAt(cue, ci, 0), av = notes.reduce((a, n) => a + degPitch(ch0, n.d) * n.len, 0) / notes.reduce((a, n) => a + n.len, 0); oct = Math.round((I.m - av) / 12) * 12; }
        notes.forEach((n, k) => {
          const s = n.i * 2, bar = Math.floor(s / B), ch = chordAt(cue, ci, bar); let p = degPitch(ch, n.d);
          if (n.len >= 2 && s % half === 0) p = snap(ch, p); p += oct; while (p > I.hi) p -= 12; while (p < I.lo) p += 12;
          const breathe = k + 1 < notes.length && n.len >= 4 ? .92 : 1.02;
          push(id, base + s, n.len * 2 * breathe, p, dyn(s) * (s % B === 0 ? 1 : .9), "s", dyn(s + n.len * 2) * .95, { mel: 1 });
        });
      } else for (let b = 0; b < 4; b++) {
        const ch = chordAt(cue, ci, b), bt = b * B, t0 = base + bt, vv = dyn(bt);
        if (role === "hold") {
          voicing(ch, I, I.n, I.c).forEach((p, i) => push(id, t0, B * 1.03, p, vv * (i ? .88 : 1), "s", dyn(bt + B - .01)));
        } else if (role === "echo") {
          const lift = [0, 3, 5, 2][b], a = snap(ch, near(ch.pcs[(b + 1) % 3], I.c + lift)), z = near(ch.pcs[(b + 2) % 3], I.c + lift - 2);
          push(id, t0 + half / 2 * (six ? 1.3334 : 1), half * .95, a, vv * .85, "s"); push(id, t0 + half * 1.5 + (six ? 1 : 0), half * .5, z, vv * .75, "s");
        } else if (role === "hit") {
          const at = six ? [[0], [0, 6], [0, 6, 10]][L - 1] : [[0], [0, 10], [0, 6, 12]][L - 1];
          if (L === 1 && b % 2) continue;
          at.forEach((s, i) => voicing(ch, I, I.n, I.c).forEach(p => push(id, t0 + s, 2, p, dyn(bt + s) * (i ? .8 : 1), "t")));
        } else if (role === "ripple") {
          const st = L > 1 && !six ? 2 : 2, w = voicing(ch, I, Math.min(6, 5 + (L > 1)), I.c + 3), seq = [...w, ...w.slice(1, -1).reverse()];
          if (b === 0 || L > 1) { const lo = near(ch.root, I.c - 22); if (lo >= I.lo) push(id, t0, B, lo, vv * .8, "s"); }
          for (let s = 0, k = 0; s < B; s += st, k++) push(id, t0 + s, 4, seq[k % seq.length], dyn(bt + s) * (s % half ? .62 : .82), "s", undefined, { ring: 1 });
        } else if (role === "pulse") {
          const w = I.bass || I.c < 53 ? null : voicing(ch, I, 3, I.c), r = near(ch.root, I.c); let lo = r; while (lo < I.lo) lo += 12; while (lo > I.hi) lo -= 12;
          const grid = six ? (L === 1 ? [0, 4, 6, 10] : L === 2 ? [0, 2, 4, 6, 8, 10] : [0, 2, 4, 5, 6, 8, 10, 11]) : L === 1 ? [0, 4, 8, 12] : L === 2 || I.bass || I.c < 53 ? [0, 2, 4, 6, 8, 10, 12, 14] : [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15];
          grid.forEach((s, k) => {
            const strong = six ? s % 6 === 0 : s % (L === 3 ? 6 : 8) === 0 || s === 0;
            let p = w ? w[[0, 2, 1, 2, 1, 2][k % 6]] : lo;
            if (!w && !I.bass) { const f = lo + 7; if ((six ? s % 6 === 4 : s === 12 || s === 14) && f <= I.hi) p = f; }
            push(id, t0 + s, 1.6, p, dyn(bt + s) * (strong ? 1 : .62), "t");
          });
        }
      }
      if (last && !I.drum) { // a real ending: land on home
        const ch = chordAt(cue, 0, 0), T = (cue.key + (cue.chapters[ci].lift || 0)) % 12, f = FEELS[cue.chapters[ci].feel], maj = f.scale.includes(4);
        const home = { root: T, pcs: [T, (T + (maj ? 4 : 3)) % 12, (T + 7) % 12] }, end = N * chLen;
        voicing(home, I, role === "sing" || role === "echo" ? 1 : I.n, role === "sing" ? I.m : I.c).forEach(p => push(id, end, B * 1.4, p, v * .9, role === "hit" || role === "pulse" ? "t" : "s", role === "hit" || role === "pulse" ? v * .9 : .12));
      }
    }
  }
  function drumPart(id, role, L, ci, base, dyn, next) {
    const H = (t, tag, v, x) => push(id, t, 2, 60, v, tag, v, { drum: 1, ...x }), end = base + chLen, N1 = ci === N - 1;
    const pitch = b => { let p = near(chordAt(cue, ci, b % 4).root, 47); while (p > 55) p -= 12; while (p < 40) p += 12; return p; };
    if (N1) id === "timpani" ? push(id, end, 4, pitch(3), dyn(0), "hit", dyn(0), { drum: 1 }) : id !== "snare" && H(end, id === "cymbals" ? "crash" : id === "drums" ? "low" : "hit", dyn(0));
    const T = (t, b, v) => push(id, t, 4, pitch(b), v, "hit", v, { drum: 1 });
    if (id === "timpani") {
      if (role === "hold") push(id, base + 2 * B, 2 * B, pitch(3), dyn(0) * .25, "roll", dyn(chLen - 1), { drum: 1 });
      for (let b = 0; b < 4; b++) { const t = base + b * B; if (role === "hold") { if (!b) T(t, b, dyn(0)); continue; }
        const g = role === "hit" ? (L === 1 ? (b % 2 ? [] : [0]) : L === 2 ? [0] : [0, B - half / 2]) : six ? (L < 3 ? [0, 6] : [0, 4, 6, 10]) : (L < 3 ? [0, 8] : [0, 6, 8, 14]);
        g.forEach((s, i) => T(t + s, s >= B - 4 && role === "pulse" ? b : b, dyn(b * B + s) * (i ? .72 : 1))); }
    } else if (id === "bassdrum") {
      if (role === "hold") { push(id, end, 2, 60, dyn(chLen - 1), "roll", 0, { drum: 1, peak: 1 }); H(base, "hit", dyn(0)); return; }
      for (let b = 0; b < 4; b++) { const t = base + b * B, g = role === "hit" ? (L === 1 ? (b ? [] : [0]) : L === 2 ? (b % 2 ? [] : [0]) : [0]) : [0, half]; g.forEach((s, i) => H(t + s, L === 1 ? "soft" : "hit", dyn(b * B) * (i ? .7 : 1))); }
    } else if (id === "snare") {
      if (role === "hold") { push(id, base + 3 * B, B, 60, dyn(0) * .2, "roll", dyn(chLen - 1), { drum: 1 }); return; }
      for (let b = 0; b < 4; b++) { const t = base + b * B;
        if (role === "hit") { (six ? [6] : [4, 12]).forEach(s => H(t + s, "hit", dyn(b * B))); continue; }
        (six ? [0, 2, 3, 4, 6, 8, 10, 11] : L < 2 ? [0, 4, 6, 8, 12, 14] : [0, 3, 4, 6, 7, 8, 11, 12, 13, 14, 15]).forEach(s => { const st = s % (six ? 6 : 4) === 0; H(t + s, st ? "hit2" : "tap", dyn(b * B + s) * (st ? .85 : .5)); }); }
    } else if (id === "cymbals") {
      if (role === "hold") { push(id, end, 2, 60, Math.max(dyn(chLen - 1), LV[next]), "swell", 0, { drum: 1, peak: 1 }); return; }
      if (role === "pulse") { for (let b = 0; b < 4; b++) H(base + b * B, "hit", dyn(b * B) * .6); return; }
      H(base, "crash", dyn(0)); if (L === 3) H(base + 2 * B, "crash", dyn(0) * .75);
    } else if (id === "drums") {
      if (role === "hit") { for (let b = 0; b < 4; b++) if (L > 1 || b % 2 === 0) { H(base + b * B, "low", dyn(b * B)); if (L === 3) H(base + b * B + half, "stick", dyn(b * B) * .8); } return; }
      if (role === "hold") { for (let s = 0; s < 2 * B; s += 1) H(base + 2 * B + s, s % 4 ? "high" : "mid", dyn(chLen - 1) * (.15 + .75 * s / (2 * B))); H(base, "low", dyn(0)); return; }
      const G = six ? { low: [0, 6], stick: L > 1 ? [4, 10] : [], mid: L > 1 ? [2, 8, 11] : [3], high: L > 2 ? [1, 3, 5, 7, 9] : [] }
        : { low: L > 1 ? [0, 6, 8] : [0, 8], stick: L > 1 ? [4, 12] : [], mid: L > 1 ? [3, 10, 14] : [6, 14], high: L > 2 ? [1, 2, 5, 7, 9, 11, 13, 15] : [] };
      for (let b = 0; b < 4; b++) { for (const k in G) G[k].forEach(s => H(base + b * B + s, k, dyn(b * B + s) * (k === "low" ? 1 : k === "high" ? .45 : .75))); if (b === 3 && L > 1) for (let s = B - 4; s < B; s++) H(base + b * B + s, s % 2 ? "mid" : "stick", dyn(b * B + s) * .8); }
    }
  }
  return ev.sort((a, b) => a.t - b.t);
}
const cueSteps = cue => cue.chapters.length * spb(cue) * 4;
const stepSec = cue => cue.meter === 6 ? 60 / cue.bpm / 6 : 60 / cue.bpm / 4;

/* energy 0..1 from the emotional arc -> strength for one section */
function levelFor(I, en) { if (en < .04 || en < I.e - .02) return 0; const x = (en - I.e * .6); return x > .55 || en > .88 ? 3 : x > .28 ? 2 : 1; }
function defaultPart(cue, id) { const I = IB[id]; const lv = cue.arc.map(e => levelFor(I, e)); if (!lv.some(Boolean)) lv[cue.arc.indexOf(Math.max(...cue.arc))] = 2; return { role: I.role, vol: 1, lv }; }

/* ---- ready made scenes. All music here is original; each borrows only an approach to orchestration. ---- */
const p = (role, lv, vol = 1) => ({ role, vol, lv: [...lv].map(Number) });
const RECIPES = [
  { id: "gates", film: "gates", title: "The gates open", tag: "Everyone was gone. Then they came back.", like: "The slow-burn build of \u201cPortals\u201d",
    bpm: 80, meter: 4, key: 2, room: .5, tunes: [1, 3],
    chapters: [["He stands alone","longing",0,0],["A sound behind him","longing",0,0],["The first light","hope",0,0],["One by one","courage",0,0],["The gates open","hope",0,0],["All of them","triumph",0,0],["Together","triumph",0,2],["Silence before the charge","wonder",1,2]],
    arc: [.1,.22,.38,.55,.72,.92,1,.3],
    parts: { horns: p("sing","12223331"), trumpets: p("sing","00001330",.85), trombones: p("hold","00012331"), tuba: p("hold","00001231"),
      violins: p("pulse","00122330"), violas: p("pulse","00122330"), cellos: p("hold","01122332"), basses: p("hold","01122331"), choir: p("hold","00001232"),
      timpani: p("hold","00122330"), bassdrum: p("hit","00012331"), snare: p("pulse","00001230"), cymbals: p("hit","00001330"), harp: p("ripple","01112001") },
    steps: [
      { t: "Start with one voice", add: ["horns"], ch: 0, why: "French horns alone sound like one person deciding not to give up. Because nothing else plays, the audience leans in." },
      { t: "Open up the brass", add: ["trombones","tuba","trumpets"], ch: 4, why: "Trombones and tuba enter chapters later, then trumpets on top. Same tune, more people singing it: that is what makes it feel like an arrival." },
      { t: "Let the strings bring the emotion", add: ["violins","violas","cellos","basses"], ch: 3, why: "Cellos and basses hold the floor. Violins and violas run as an engine, so the scene keeps moving even while the tune is slow." },
      { t: "Add the choir", add: ["choir"], ch: 5, why: "Wordless voices say this is bigger than one battle. Keep them out until the gates open." },
      { t: "Bring in the drums", add: ["timpani","bassdrum","snare","cymbals"], ch: 5, why: "Timpani roll you into every new chapter. The snare marches only near the top, and the cymbals mark each arrival." },
      { t: "Finish with the harp", add: ["harp"], ch: 1, why: "Quiet ripples in the early chapters hint at magic before we see it. You feel it more than hear it." }
    ] },
  { id: "sails", film: "sails", title: "Black sails", tag: "Two ships, one storm, no plan.", like: "The galloping drive of \u201cHe\u2019s a Pirate\u201d",
    bpm: 104, meter: 6, key: 2, room: .3, tunes: [5, 6],
    chapters: [["Sails on the horizon","courage",0,0],["The chase begins","courage",0,0],["Crossing swords","danger",1,0],["Up the rigging","courage",0,0],["The powder room","danger",1,0],["Full broadside","triumph",0,2],["Away with the wind","courage",0,2]],
    arc: [.35,.6,.75,.82,.5,1,.95],
    parts: { cellos: p("pulse","2323233"), basses: p("pulse","1222233"), violins: p("sing","0323233"), violas: p("sing","0222133"),
      horns: p("sing","0022033"), trumpets: p("hit","0123033"), trombones: p("hit","0123233"), tuba: p("hit","0122233"),
      timpani: p("pulse","1223233"), snare: p("pulse","0122133"), bassdrum: p("pulse","0123233"), cymbals: p("hit","0112033"), synthbass: p("pulse","0222233",.9) },
    steps: [
      { t: "Start the engine", add: ["cellos","basses"], ch: 1, why: "Counting in six (ONE two three FOUR two three) feels like a gallop or a rolling sea. Low strings play it short and fast." },
      { t: "Put the tune on top", add: ["violins","violas"], ch: 1, why: "Violins and violas play the same melody together. Unison is bold: no harmony, just swagger." },
      { t: "Punch with the brass", add: ["horns","trumpets","trombones","tuba"], ch: 3, why: "Trumpets, trombones and tuba only punch the big beats, like sword hits. Horns double the tune when it needs muscle." },
      { t: "Give it a marching deck", add: ["timpani","snare","bassdrum","cymbals"], ch: 5, why: "Each drum has one simple pattern. Layered, they become relentless." },
      { t: "Secretly modern low end", add: ["synthbass"], ch: 5, why: "A synth bass under the contrabasses adds punch without anyone noticing it is there." }
    ] },
  { id: "flight", film: "flight", title: "First flight", tag: "He runs, he falls, and then he does not.", like: "The slow lift-off of \u201cFlight\u201d from Man of Steel",
    bpm: 88, meter: 4, key: 7, room: .55, tunes: [2, 3],
    chapters: [["Standing on the ice","calm",0,0],["What am I?","longing",1,0],["One step","hope",0,0],["He falls","longing",1,0],["The ground lets go","hope",0,0],["Through the clouds","wonder",0,0],["Above the world","triumph",0,2],["The curve of the earth","hope",0,2]],
    arc: [.08,.2,.4,.45,.7,.85,1,.6],
    parts: { piano: p("sing","22111001"), solocello: p("sing","02120002"), soloviolin: p("echo","01210012"),
      violins: p("sing","00012232"), violas: p("pulse","00122331"), cellos: p("pulse","00122331"), basses: p("hold","00122332"),
      horns: p("sing","00001132"), steel: p("hold","11222232"), drums: p("pulse","00112331"), synthbass: p("pulse","00012232",.85), ebass: p("pulse","00011221"), pad: p("hold","12222233"), soprano: p("echo","00000233",1.1) },
    steps: [
      { t: "A few piano notes", add: ["piano"], ch: 0, why: "Simple and unsure. One hand, lots of space. The hero does not know what he is yet." },
      { t: "Two soloists answer", add: ["solocello","soloviolin"], ch: 1, why: "A single cello is a single human. The violin replies above it, like a thought." },
      { t: "Metal in the air", add: ["steel","pad"], ch: 2, why: "Pedal steel guitars slide into each note, so the harmony shimmers instead of sitting still. The synth pad is the horizon." },
      { t: "The orchestra gathers", add: ["violins","violas","cellos","basses","horns"], ch: 4, why: "Violas and cellos become the engine. Violins inherit the piano\u2019s tune: same notes, now with wings." },
      { t: "Replace timpani with a drum orchestra", add: ["drums"], ch: 5, why: "Many drummers hitting almost together is messier and more physical than one timpanist. That is the speed." },
      { t: "Anchor it", add: ["synthbass","ebass"], ch: 5, why: "As everything else climbs, the low end must stay heavy or the climb feels weightless." },
      { t: "One voice above the clouds", add: ["soprano"], ch: 6, why: "No words, only at the top. It turns power into awe." }
    ] },
  { id: "rain", film: "rain", title: "Rain over the valley", tag: "The drone rises. The light in the window goes out.", like: "The lone-voice sorrow of \u201cLily\u2019s Theme\u201d",
    bpm: 60, meter: 4, key: 9, room: .7, tunes: [0, 4],
    chapters: [["Rain over the valley","grief",0,0],["One lit window","grief",0,0],["What she remembers","longing",1,0],["The light goes out","grief",0,0],["The camera keeps rising","longing",0,0],["Only rain","grief",0,0]],
    arc: [.12,.25,.45,.62,.4,.1],
    parts: { soprano: p("sing","220121"), cellos: p("hold","112321"), basses: p("hold","012321"), violas: p("hold","012220"), violins: p("sing","002320"),
      oboe: p("sing","002010"), harp: p("ripple","011100"), choir: p("hold","001221"), horns: p("hold","000210"), timpani: p("hold","000200") },
    steps: [
      { t: "One voice, no comfort", add: ["soprano"], ch: 0, why: "A woman\u2019s voice without words. No chords yet, so we cannot tell where home is. That is grief." },
      { t: "Put the ground under her", add: ["cellos","basses"], ch: 1, why: "Low strings move one slow step at a time. Every chord leans downwards." },
      { t: "Let memory in", add: ["oboe","harp"], ch: 2, why: "The mood shifts from grief to longing for a moment. Oboe takes the tune, the harp ripples like something remembered." },
      { t: "The strings break", add: ["violins","violas","choir"], ch: 3, why: "The loudest chapter is where the light goes out. Everything before it was holding back so this could hurt." },
      { t: "A shadow underneath", add: ["horns","timpani"], ch: 3, why: "Soft low horns and a distant roll add weather. Then take everything away and leave the rain." }
    ] }
];
function makeCue(r, full = true) {
  return { title: r.title, recipe: r.id, film: r.film, bpm: r.bpm, meter: r.meter, key: r.key, room: r.room,
    chapters: r.chapters.map(([name, feel, tune, lift]) => ({ name, feel, tune, lift })), arc: [...r.arc],
    tunes: r.tunes.map(i => ({ ...fitTune(TUNES[i], r.meter), name: TUNES[i].name })), parts: full ? JSON.parse(JSON.stringify(r.parts)) : {}, voice: { vol: 1 } };
}
function blankCue() { return { ...makeCue(RECIPES[3], false), title: "Untitled scene", recipe: null, bpm: 72, key: 0, chapters: [["Opening","calm"],["Something changes","longing"],["It builds","courage"],["The moment","triumph"],["Afterwards","hope"]].map(([name, feel]) => ({ name, feel, tune: 0, lift: 0 })), arc: [.15,.35,.65,1,.3], tunes: [3, 0].map(i => ({ ...fitTune(TUNES[i], 4), name: TUNES[i].name })) }; }

/* a gentle second opinion: rules any film composer would mutter */
function coach(cue) {
  const P = cue.parts, on = Object.keys(P).filter(k => P[k].lv.some(Boolean)), has = f => on.some(f), out = [];
  if (!on.length) return [{ say: "The stage is empty. Tap any instrument to bring it in, or start with one lonely voice.", add: "solocello" }];
  if (cue.tunes.every(t => !tuneNotes(t).length)) out.push({ say: "Your tune is still empty. Open the Tune tab and draw, play or hum one." });
  if (!has(k => rolesUsed(P[k]).includes("sing"))) out.push({ say: "Nobody is carrying the tune yet.", add: P.violins ? "horns" : "violins", role: "sing" });
  if (on.length > 1 && !has(k => IB[k].bass || k === "cellos")) out.push({ say: "Nothing is holding the floor, so it may sound thin.", add: "basses" });
  if (on.length > 2 && !has(k => rolesUsed(P[k]).some(r => r === "hold" || r === "hit") && !IB[k].drum && !IB[k].bass)) out.push({ say: "There is no harmony underneath. A carpet would warm it up.", add: P.violas ? "cellos" : "violas", role: "hold" });
  const load = cue.chapters.map((_, i) => on.reduce((a, k) => a + (P[k].lv[i] || 0), 0)), mx = Math.max(...load);
  if (on.length > 5 && load[0] > mx * .7) out.push({ say: "You open close to full power, so the climax has nowhere to go. Try muting some sections in the first chapter." });
  if (on.length > 4 && !has(k => IB[k].drum)) out.push({ say: "Want more impact at the peak? Timpani can roll into it.", add: "timpani", role: "hold" });
  if (on.length > 5 && load.every(l => l > mx * .5)) out.push({ say: "It stays loud throughout. One nearly empty chapter just before the peak makes the peak feel twice as big." });
  if (cue.chapters.length > 3 && new Set(cue.chapters.map(c => c.feel)).size === 1) out.push({ say: "Every chapter has the same feeling. Change one and the same tune will tell a different story." });
  return out;
}
if (typeof module !== "undefined") module.exports = { INST, IB, RECIPES, makeCue, blankCue, compose, cueSteps, stepSec, coach, defaultPart, chordAt, spb, randomTune };
