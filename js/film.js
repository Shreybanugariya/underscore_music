"use strict";
/* Underscore: the pictures on the scoring screen. Each scene is drawn from t (seconds), q (0..1 through the cue), en (energy 0..1). */
const FILM = {
  w: 1024, h: 440, clip: null,
  ridge(x, s, a) { return Math.sin(x * .006 + s) * a + Math.sin(x * .017 + s * 2.3) * a * .45 + Math.sin(x * .041 + s * 5) * a * .16; },
  sky(c, stops) { const g = c.createLinearGradient(0, 0, 0, this.h); stops.forEach(([p, col]) => g.addColorStop(p, col)); c.fillStyle = g; c.fillRect(0, 0, this.w, this.h); },
  hill(c, y, s, a, col, dx = 0) { c.fillStyle = col; c.beginPath(); c.moveTo(0, this.h); for (let x = 0; x <= this.w; x += 12) c.lineTo(x, y + this.ridge(x + dx, s, a)); c.lineTo(this.w, this.h); c.fill(); },
  mix(a, b, k) { k = Math.max(0, Math.min(1, k)); const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b); return "#" + A.map((x, i) => Math.round(x + (B[i] - x) * k).toString(16).padStart(2, "0")).join(""); },
  man(c, x, y, h, col, arm = 0) { c.fillStyle = col; c.strokeStyle = col; c.beginPath(); c.arc(x, y - h * .9, h * .1, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - h * .13, y - h * .76); c.lineTo(x + h * .13, y - h * .76); c.lineTo(x + h * .17, y - h * .3); c.lineTo(x + h * .1, y); c.lineTo(x + h * .02, y); c.lineTo(x, y - h * .3); c.lineTo(x - h * .03, y); c.lineTo(x - h * .11, y); c.lineTo(x - h * .17, y - h * .3); c.fill(); if (arm) { c.lineWidth = h * .05; c.beginPath(); c.moveTo(x + h * .1, y - h * .7); c.lineTo(x + h * .3, y - h * (.7 + arm * .35)); c.stroke(); } },
  draw(c, id, t, q, en, cue) {
    c.save(); (this[id] || this.rain).call(this, c, t, q, en, cue); c.restore();
  },
  rain(c, t, q, en) {
    const w = this.w, h = this.h, up = q * 120; this.sky(c, [[0, "#1c2a3c"], [.6, "#4c6076"], [1, "#6d7f8d"]]);
    c.globalAlpha = .5; for (let i = 0; i < 5; i++) { c.fillStyle = "#8b9cab"; c.beginPath(); c.ellipse(((i * 260 + t * 7) % (w + 500)) - 250, 70 + i % 3 * 34, 240, 26, 0, 0, 7); c.fill(); } c.globalAlpha = 1;
    this.hill(c, 190 + up * .15, 1, 40, "#435668"); this.hill(c, 240 + up * .3, 4, 38, "#314353", t * 2); this.hill(c, 300 + up * .55, 8, 30, "#20303d", t * 4);
    const hx = 610 - q * 60, hy = 352 + up * .75, s = 1.25 - q * .6; this.hill(c, 372 + up * .8, 11, 16, "#121d27", t * 5);
    c.fillStyle = "#0a1219"; c.fillRect(hx - 34 * s, hy - 40 * s, 68 * s, 44 * s); c.beginPath(); c.moveTo(hx - 46 * s, hy - 38 * s); c.lineTo(hx, hy - 78 * s); c.lineTo(hx + 46 * s, hy - 38 * s); c.fill(); c.fillRect(hx + 16 * s, hy - 76 * s, 9 * s, 28 * s);
    const lit = q < .56 ? .85 + Math.sin(t * 9) * .08 : Math.max(0, .85 - (q - .56) * 14);
    if (lit > .01) { const g = c.createRadialGradient(hx, hy - 20 * s, 2, hx, hy - 20 * s, 130 * s); g.addColorStop(0, `rgba(255,200,110,${lit * .6})`); g.addColorStop(1, "rgba(255,200,110,0)"); c.fillStyle = g; c.fillRect(hx - 160, hy - 180, 320, 320); c.fillStyle = `rgba(255,214,140,${lit})`; c.fillRect(hx - 9 * s, hy - 29 * s, 18 * s, 20 * s); c.fillStyle = "#0a1219"; c.fillRect(hx - 1, hy - 29 * s, 2, 20 * s); }
    c.strokeStyle = "rgba(205,222,236,.34)"; c.lineWidth = 1.3; c.beginPath(); for (let i = 0; i < 190; i++) { const x = (i * 137.5 + t * 60) % (w + 60) - 30, y = (i * 91.7 + t * (560 + i % 5 * 60)) % (h + 40) - 20; c.moveTo(x, y); c.lineTo(x - 5, y + 20 + i % 4 * 5); } c.stroke();
  },
  gates(c, t, q, en) {
    const w = this.w, h = this.h, op = Math.max(0, Math.min(1, (q - .28) / .4)); this.sky(c, [[0, this.mix("#33222e", "#7d4a3e", op)], [.62, this.mix("#7a4d45", "#f3a765", op)], [1, this.mix("#8d5f4f", "#ffd9a0", op)]]);
    this.hill(c, 285, 3, 26, this.mix("#5b3a3a", "#b5694c", op)); const gx = w * .6, gw = 150, gh = 270, gy = 345;
    c.fillStyle = "#2e1b20"; c.fillRect(gx - gw - 50, gy - gh - 40, gw * 2 + 100, gh + 40); c.beginPath(); c.moveTo(gx - gw - 76, gy - gh - 34); c.lineTo(gx, gy - gh - 96); c.lineTo(gx + gw + 76, gy - gh - 34); c.fill();
    c.fillStyle = "#4a2d2f"; for (const x of [-gw - 40, gw + 12]) { c.fillRect(gx + x, gy - gh - 28, 28, gh + 28); }
    const l = c.createLinearGradient(0, gy - gh, 0, gy); l.addColorStop(0, "#fff3cf"); l.addColorStop(1, "#ffc873"); c.fillStyle = l; c.fillRect(gx - gw, gy - gh, gw * 2, gh);
    const o = gw * (1 - op * .82); c.fillStyle = "#5e3a33"; c.fillRect(gx - gw, gy - gh, o, gh); c.fillRect(gx + gw - o, gy - gh, o, gh); c.fillStyle = "#3f2526"; for (let k = 0; k < 4; k++) { c.fillRect(gx - gw + o * .16, gy - gh + 18 + k * 64, o * .68, 44); c.fillRect(gx + gw - o + o * .16, gy - gh + 18 + k * 64, o * .68, 44); }
    if (op > .02) { c.globalAlpha = op * .36 * (.85 + Math.sin(t * 2) * .1); c.fillStyle = "#ffe9b8"; c.beginPath(); c.moveTo(gx - (gw - o), gy); c.lineTo(gx + (gw - o), gy); c.lineTo(gx + 330, h); c.lineTo(gx - 640, h); c.fill(); c.globalAlpha = 1; }
    this.hill(c, 372, 7, 8, this.mix("#3b2527", "#6d3c30", op)); const n = Math.floor(op * 34);
    for (let i = 0; i < n; i++) { const a = (op * 34 - i) / 34, r = Math.min(1, a * 1.7), side = (i * 73 % 100) / 50 - 1, x = gx + side * (30 + r * 340) - r * 60, y = gy + 4 + r * 62; if (x > 190) this.man(c, x, y + Math.sin(t * 5 + i) * 1.5, 40 + r * 46, i % 3 ? "#26151a" : "#341c1f", i % 4 === 0 ? en : 0); }
    this.man(c, 150, 426, 128, "#170c10", q > .86 ? 1 : 0); c.fillStyle = "rgba(255,226,170,.55)"; for (let i = 0; i < 46; i++) { const x = (i * 211 + t * (12 + i % 7 * 4)) % w, y = h - (i * 97 + t * (10 + i % 5 * 6)) % h; c.globalAlpha = .25 + op * .6; c.fillRect(x, y, 2.4, 2.4); } c.globalAlpha = 1;
  },
  sails(c, t, q, en) {
    const w = this.w, h = this.h, fl = en > .7 && Math.sin(t * 1.7) * Math.sin(t * 5.3) > .72; this.sky(c, fl ? [[0, "#7f97a8"], [1, "#d6e2e0"]] : [[0, "#0f2b36"], [.55, "#2f6570"], [1, "#9fb99d"]]);
    c.fillStyle = "#f2ecc9"; c.beginPath(); c.arc(790, 108, 44, 0, 7); c.fill(); c.fillStyle = "rgba(15,43,54,.55)"; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(((i * 230 - t * 22) % (w + 420) + w + 420) % (w + 420) - 210, 62 + i % 3 * 46, 190, 20 + i % 2 * 9, 0, 0, 7); c.fill(); }
    const sea = (y, a, col, sp, k) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 10) c.lineTo(x, y + Math.sin(x * k + t * sp) * a + Math.sin(x * k * 2.3 - t * sp * .7) * a * .4); c.lineTo(w, h); c.fill(); }, A = 6 + en * 15;
    const ship = (x, y, s, col, sail, fz) => { c.save(); c.translate(x, y + Math.sin(t * 1.3 + fz) * A * .8); c.rotate(Math.sin(t * 1.1 + fz) * .025 * (1 + en * 2)); c.scale(s, s); c.fillStyle = col; c.beginPath(); c.moveTo(-120, -26); c.lineTo(-108, 20); c.quadraticCurveTo(0, 42, 92, 18); c.lineTo(134, -30); c.lineTo(80, -18); c.lineTo(-80, -18); c.lineTo(-86, -40); c.lineTo(-122, -40); c.fill(); c.fillRect(-64, -168, 5, 152); c.fillRect(2, -200, 6, 184); c.fillRect(60, -154, 5, 138); c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(96, -26); c.lineTo(172, -58); c.moveTo(5, -196); c.lineTo(168, -56); c.moveTo(-62, -164); c.lineTo(-118, -38); c.stroke();
      c.fillStyle = sail; [[-62, -158, 40, 58], [-62, -94, 48, 62], [5, -190, 44, 62], [5, -122, 58, 88], [62, -146, 38, 52], [62, -88, 46, 58]].forEach(([a, b, ww, hh]) => { c.beginPath(); c.moveTo(a - ww / 2, b); c.lineTo(a + ww / 2, b); c.quadraticCurveTo(a + ww / 2 + 15, b + hh / 2, a + ww / 2 + 2, b + hh); c.lineTo(a - ww / 2, b + hh); c.quadraticCurveTo(a - ww / 2 + 13, b + hh / 2, a - ww / 2, b); c.fill(); }); c.fillStyle = "#c8323c"; c.beginPath(); c.moveTo(8, -200); c.lineTo(42 + Math.sin(t * 6) * 4, -192); c.lineTo(8, -182); c.fill(); c.restore(); };
    sea(286, 5, "#4b8580", .8, .012); ship(w * (.86 - q * .1), 296, .55, "#21424a", "#c8cfb4", 2); sea(312, A * .6, "#2f6a6d", 1.1, .01); ship(w * (.18 + q * .34), 350, 1.18, "#0b1b22", "#1a2a30", 0);
    if (q > .68 && q < .87) { const k = (t * 1.6) % 1; c.fillStyle = `rgba(255,190,90,${1 - k})`; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(w * (.18 + q * .34) + 20 + i * 34 + k * 40, 344, 8 + k * 26, 0, 7); c.fill(); } } sea(372, A, "#123d47", 1.5, .008); sea(414, A * 1.1, "#0a2730", 1.9, .007);
  },
  flight(c, t, q, en) {
    const w = this.w, h = this.h, z = Math.max(0, (q - .5) / .5); this.sky(c, [[0, this.mix("#6fa7cf", "#0b1636", z)], [.55, this.mix("#bcdcea", "#3a76b8", z)], [1, this.mix("#f4e6d2", "#ffd9b0", z)]]);
    if (z > .3) { c.fillStyle = "#fff"; for (let i = 0; i < 70; i++) { c.globalAlpha = (z - .3) * (.4 + .4 * Math.sin(t * 2 + i)); c.fillRect(i * 173 % w, i * 61 % 200, 2, 2); } c.globalAlpha = 1; }
    const sx = w * .72, sy = 330 - z * 90, g = c.createRadialGradient(sx, sy, 6, sx, sy, 300); g.addColorStop(0, "rgba(255,250,225,1)"); g.addColorStop(.12, "rgba(255,238,190,.75)"); g.addColorStop(1, "rgba(255,230,180,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const drop = q < .5 ? 0 : Math.min(1, (q - .5) * 5); if (drop < 1) { c.save(); c.translate(0, drop * 330); this.hill(c, 290, 2, 46, "#b9cfdc"); this.hill(c, 330, 6, 30, "#d9e7ee"); this.hill(c, 376, 9, 9, "#f6fbfd"); c.restore(); }
    if (z > .55) { c.fillStyle = "#1f5c9c"; c.beginPath(); c.ellipse(w / 2, h + 640 - (z - .55) * 330, 1100, 640, 0, 0, 7); c.fill(); c.strokeStyle = "rgba(170,220,255,.8)"; c.lineWidth = 5; c.stroke(); }
    const v = q < .5 ? 12 : 60 + en * 160; for (let i = 0; i < 11; i++) { const y = ((i * 97 + (q < .5 ? 0 : t * v * .5)) % (h + 160)) - 80, x = ((i * 233 - t * 9) % (w + 400) + w + 400) % (w + 400) - 200; c.globalAlpha = q < .5 ? .5 : Math.max(0, .85 - z * .75); c.fillStyle = "#fff"; [[0, 0, 95, 20], [-46, -12, 52, 22], [34, -16, 60, 26]].forEach(([a, b, r, s]) => { c.beginPath(); c.ellipse(x + a, (q < .5 ? 60 + i * 13 : y) + b, r, s, 0, 0, 7); c.fill(); }); } c.globalAlpha = 1;
    if (q < .5) { const j = q > .37 && q < .48 ? Math.sin((q - .37) / .11 * Math.PI) * 130 : 0; this.man(c, 330, 378 - j, 78, "#1d2a3a"); }
    else { const x = 380 + z * 120, y = 330 - Math.min(1, drop) * 100 - Math.sin(t * .8) * 10 - z * 30, L = 90 + en * 190; const tr = c.createLinearGradient(x, y, x - L, y + L * .9); tr.addColorStop(0, "rgba(255,255,255,.85)"); tr.addColorStop(1, "rgba(255,255,255,0)"); c.strokeStyle = tr; c.lineWidth = 9; c.beginPath(); c.moveTo(x, y); c.lineTo(x - L, y + L * .9); c.stroke(); c.save(); c.translate(x, y); c.rotate(.8); this.man(c, 0, 36, 74, "#16202f", 1.8); c.restore(); }
  },
  dawn(c, t, q, en) {
    const w = this.w, h = this.h, k = Math.min(1, q * 1.45); this.sky(c, [[0, this.mix("#26315c", "#6fb1dc", k)], [.6, this.mix("#8c5f86", "#ffd3a1", k)], [1, this.mix("#d98a7a", "#fff0cf", k)]]);
    const sx = w * .66, sy = 330 - k * 215, g = c.createRadialGradient(sx, sy, 8, sx, sy, 260); g.addColorStop(0, "rgba(255,247,214,1)"); g.addColorStop(.14, "rgba(255,226,150,.8)"); g.addColorStop(1, "rgba(255,214,140,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    this.hill(c, 250, 2, 40, this.mix("#6b5a88", "#9fb6cf", k)); this.hill(c, 300, 5, 32, this.mix("#4b4270", "#7b9a9c", k));
    const X = x => 392 - 262 * Math.exp(-(((x - 640) / 250) ** 2)) + Math.sin(x * .03) * 5; c.fillStyle = this.mix("#2a2647", "#3f6157", k); c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, X(x)); c.lineTo(w, h); c.fill(); c.strokeStyle = "rgba(255,236,196,.55)"; c.lineWidth = 3; c.setLineDash([9, 9]); c.beginPath(); for (let x = 70; x <= 640; x += 8) c.lineTo(x, X(x) + 9); c.stroke(); c.setLineDash([]);
    const px = 90 + 550 * Math.min(1, q / .66), top = q > .64; this.man(c, px, X(px) + 3 - (top ? 0 : Math.abs(Math.sin(t * 5)) * 3), 58, "#1b1630", top && q < .9 ? 1.6 : 0); c.strokeStyle = "rgba(30,24,50,.7)"; c.lineWidth = 2.5; for (let i = 0; i < 6; i++) { const bx = (i * 47 + t * 26 + 120) % (w + 80) - 40, by = 92 + i % 3 * 22 + Math.sin(t + i) * 5, f = Math.sin(t * 7 + i) * 5; c.beginPath(); c.moveTo(bx - 10, by - f); c.quadraticCurveTo(bx - 4, by - 3, bx, by); c.quadraticCurveTo(bx + 4, by - 3, bx + 10, by - f); c.stroke(); }
  },
  own(c) { const w = this.w, h = this.h, v = this.clip; c.fillStyle = "#000"; c.fillRect(0, 0, w, h); if (!v) return; const vw = v.videoWidth || v.naturalWidth, vh = v.videoHeight || v.naturalHeight; if (!vw) return; const s = Math.max(w / vw, h / vh) > 1.6 * Math.min(w / vw, h / vh) ? Math.min(w / vw, h / vh) : Math.max(w / vw, h / vh); try { c.drawImage(v, (w - vw * s) / 2, (h - vh * s) / 2, vw * s, vh * s); } catch (e) {} },
  caption(c, text) { c.font = "italic 500 38px 'Bodoni Moda', Georgia, serif"; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 6; c.strokeStyle = "rgba(0,0,0,.6)"; c.strokeText(text, this.w / 2, 50); c.fillStyle = "#fff6ea"; c.fillText(text, this.w / 2, 50); }
};
