'use strict';
const PW = 1536, PH = 2731;
const NECK = [775, 1489];
const TOP_SURF = [[436, 1130], [560, 1123], [768, 1118], [976, 1123], [1100, 1130]];
const PILE = [[436, 1990], [470, 1960], [530, 1922], [600, 1886], [680, 1851], [775, 1814], [870, 1850], [950, 1888], [1010, 1922], [1075, 1960], [1100, 1990]];
const GLASS = { x: 440, y: 880, w: 660, h: 1260 };
const pileY = (x) => {
for (let i = 1; i < PILE.length; i++) {
if (x <= PILE[i][0]) { const [x0, y0] = PILE[i - 1], [x1, y1] = PILE[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); }
}
return PILE[PILE.length - 1][1];
};
const DPR = () => Math.min(2, window.devicePixelRatio || 1);
const frameOf = (w, h, zoom = 1, zx = 775, zy = 1500) => {
const k0 = Math.max(w / PW, h / PH);
const x0 = (w - PW * k0) / 2;
const y0 = clamp(Math.min(0, h * 0.97 - 2230 * k0), h - PH * k0, 0);
const k = k0 * zoom;
return { k, x: x0 + zx * k0 - zx * k, y: y0 + zy * k0 - zy * k };
};
const placePlate = (el, f) => {
el.style.width = PW + 'px';
el.style.height = PH + 'px';
el.style.transformOrigin = '0 0';
el.style.transform = `translate(${f.x.toFixed(2)}px, ${f.y.toFixed(2)}px) scale(${f.k.toFixed(5)})`;
};
const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
const tickers = [];
const onFrame = (f) => tickers.push(f);
let lastT = performance.now(), slow = 0, quality = 1;
const loop = (now) => {
const dt = Math.min(0.05, (now - lastT) / 1000);
lastT = now;
slow = slow * 0.95 + (dt > 0.024 ? 1 : 0) * 0.05;
if (slow > 0.5 && quality > 0.5) { quality = 0.5; slow = 0; }
if (!document.hidden) for (const f of tickers) f(now / 1000, dt);
requestAnimationFrame(loop);
};
requestAnimationFrame(loop);
let scrollVel = 0, prevScroll = scrollY;
onFrame((t, dt) => { const v = (scrollY - prevScroll) / Math.max(dt, 0.001); prevScroll = scrollY; scrollVel = scrollVel * 0.8 + v * 0.2; });
let glitterImg = null;
const FONT_PX = 182;
const makeDigits = (s) => {
const out = {};
const fpx = FONT_PX * s;
for (const ch of '20267') {
if (out[ch]) continue;
const m = document.createElement('canvas').getContext('2d');
m.font = `400 ${fpx}px Prata, 'Times New Roman', serif`;
const mt = m.measureText(ch);
const asc = Math.ceil(mt.actualBoundingBoxAscent || fpx * 0.72), desc = Math.ceil(mt.actualBoundingBoxDescent || fpx * 0.02);
const pad = Math.ceil(24 * s + 6);
const c = document.createElement('canvas');
c.width = Math.ceil(mt.width + pad * 2); c.height = Math.ceil(asc + desc + pad * 2);
const x = c.getContext('2d');
x.font = m.font; x.textBaseline = 'alphabetic';
const bx = pad, by = pad + asc;
x.shadowColor = 'rgba(255, 186, 84, .6)'; x.shadowBlur = 18 * s + 4; x.fillStyle = '#b8802e';
x.fillText(ch, bx, by);
x.shadowBlur = 0; x.shadowColor = 'transparent';
if (glitterImg) {
const pat = x.createPattern(glitterImg, 'repeat');
if (pat && pat.setTransform) pat.setTransform(new DOMMatrix().scale(Math.max(0.28, 0.62 * s * 2)));
x.fillStyle = pat || '#e0b25c';
} else x.fillStyle = '#e0b25c';
x.fillText(ch, bx, by);
x.globalCompositeOperation = 'source-atop';
const g = x.createLinearGradient(0, pad, 0, by + desc);
g.addColorStop(0, 'rgba(255, 248, 225, .5)'); g.addColorStop(0.42, 'rgba(255, 236, 190, 0)'); g.addColorStop(1, 'rgba(70, 30, 0, .5)');
x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
x.globalCompositeOperation = 'source-over';
x.lineWidth = Math.max(1, 1.5 * s * 2); x.strokeStyle = 'rgba(255, 242, 205, .55)';
x.strokeText(ch, bx, by);
const pts = [];
try {
const d = x.getImageData(0, 0, c.width, c.height).data;
for (let n = 0; n < 4000 && pts.length < 170; n++) {
const px = (Math.random() * c.width) | 0, py = (Math.random() * c.height) | 0;
if (d[(py * c.width + px) * 4 + 3] > 200) pts.push([(px - bx) / s, (py - by) / s]);
}
} catch (_) {}
out[ch] = { c, adv: mt.width / s, pad, bx, by, s, pts };
}
return out;
};
const layYear = (txt, cx, sprites, baseFor) => {
const ws = [...txt].map((ch) => sprites[ch].adv * 0.96);
const total = ws.reduce((a, b) => a + b, 0);
let x = cx - total / 2;
return [...txt].map((ch, i) => { const g = { ch, x, cx: x + ws[i] / 2, base: baseFor(x + ws[i] / 2) }; x += ws[i]; return g; });
};
const glintSprite = (() => {
const c = document.createElement('canvas'); c.width = c.height = 64;
const x = c.getContext('2d');
const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
g.addColorStop(0, 'rgba(255,250,230,1)'); g.addColorStop(0.18, 'rgba(255,226,160,.85)'); g.addColorStop(0.5, 'rgba(255,190,90,.18)'); g.addColorStop(1, 'rgba(255,170,60,0)');
x.fillStyle = g; x.fillRect(0, 0, 64, 64);
x.globalCompositeOperation = 'lighter';
x.fillStyle = 'rgba(255,246,220,.9)';
x.beginPath(); x.moveTo(32, 2); x.lineTo(34, 30); x.lineTo(62, 32); x.lineTo(34, 34); x.lineTo(32, 62); x.lineTo(30, 34); x.lineTo(2, 32); x.lineTo(30, 30); x.closePath(); x.fill();
return c;
})();
const dotSprite = (() => {
const c = document.createElement('canvas'); c.width = c.height = 32;
const x = c.getContext('2d');
const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
g.addColorStop(0, 'rgba(255,246,215,1)'); g.addColorStop(0.3, 'rgba(255,214,140,.7)'); g.addColorStop(1, 'rgba(255,170,70,0)');
x.fillStyle = g; x.fillRect(0, 0, 32, 32);
return c;
})();
const makeWorld = ({ stage, plate, canvas, glassSrc, frame = frameOf }) => {
const ctx = canvas.getContext('2d');
const layer = document.createElement('canvas');
const lctx = layer.getContext('2d');
let glass = null;
loadImg(glassSrc).then((i) => { glass = i; }, () => {});
const W = {
f: { k: 1, x: 0, y: 0 }, w: 0, h: 0, dpr: 1, sprites: null, spriteS: 0,
top: null, bot: null, zoom: 1, zoomAt: [775, 1500],
lit: false, assembleAt: 0, yearsAlpha: 0, sinks: [0, 0, 0, 0], rises: [0, 0, 0, 0], flow: 0, glow: 0,
showTop: true, showBot: true, streamOn: true,
grains: [], sparks: [], glints: [], gather: [], visible: true,
};
const resize = () => {
const r = stage.getBoundingClientRect();
W.w = r.width; W.h = r.height; W.dpr = DPR();
canvas.width = Math.round(W.w * W.dpr); canvas.height = Math.round(W.h * W.dpr);
layer.width = canvas.width; layer.height = canvas.height;
W.place();
};
W.place = () => {
W.f = frame(W.w, W.h, W.zoom, W.zoomAt[0], W.zoomAt[1]);
placePlate(plate, W.f);
const s = W.f.k * W.dpr;
if (glitterImg && (!W.sprites || Math.abs(s - W.spriteS) / s > 0.12)) {
W.spriteS = s;
W.sprites = makeDigits(s);
W.top = layYear('2026', 770, W.sprites, () => 1137);
W.bot = layYear('2027', 775, W.sprites, (x) => pileY(x) + 24);
}
};
W.resize = resize;
W.ctx = ctx;
const P = (x, y) => [(x * W.f.k + W.f.x) * W.dpr, (y * W.f.k + W.f.y) * W.dpr];
W.P = P;
const surfPath = (c, pts, topY) => {
c.beginPath();
let [x, y] = P(pts[0][0], topY); c.moveTo(x, y);
[x, y] = P(pts[pts.length - 1][0], topY); c.lineTo(x, y);
for (let i = pts.length - 1; i >= 0; i--) { [x, y] = P(pts[i][0], pts[i][1]); c.lineTo(x, y); }
c.closePath();
};
const drawFigure = (c, g, dy, rot, alpha) => {
const sp = W.sprites[g.ch];
const s = W.f.k * W.dpr;
const [X, Y] = P(g.x, g.base + dy);
const k = s / sp.s;
c.save();
c.globalAlpha = alpha;
c.translate(X + sp.adv * s * 0.5, Y);
if (rot) c.rotate(rot);
c.drawImage(sp.c, -sp.adv * s * 0.5 - sp.bx * k, -sp.by * k, sp.c.width * k, sp.c.height * k);
c.restore();
};
W.years = (t) => {
if (!W.sprites || W.yearsAlpha <= 0.001) return;
const c = lctx;
c.setTransform(1, 0, 0, 1, 0, 0);
c.clearRect(0, 0, layer.width, layer.height);
if (W.showTop) {
c.save(); surfPath(c, TOP_SURF, 860); c.clip();
W.top.forEach((g, i) => { if (W.sinks[i] < 176) drawFigure(c, g, W.sinks[i], (i % 2 ? 1 : -1) * W.sinks[i] * 0.00028, W.yearsAlpha); });
c.restore();
}
if (W.showBot) {
c.save(); surfPath(c, PILE, 1490); c.clip();
W.bot.forEach((g, i) => { const r = W.rises[i]; if (r > 0.001) drawFigure(c, g, (1 - r) * 176, (i % 2 ? -1 : 1) * (1 - r) * 0.06, W.yearsAlpha); });
c.restore();
}
if (glass) {
c.save();
c.globalCompositeOperation = 'source-atop';
c.globalAlpha = 0.85;
const [gx, gy] = P(GLASS.x, GLASS.y);
c.drawImage(glass, gx, gy, GLASS.w * W.f.k * W.dpr, GLASS.h * W.f.k * W.dpr);
c.restore();
}
ctx.drawImage(layer, 0, 0);
if (Math.random() < 0.5 * quality) {
const set = (W.showBot && W.rises[1] > 0.6) ? W.bot : (W.showTop ? W.top : null);
if (set) {
const i = (Math.random() * 4) | 0, g = set[i], sp = W.sprites[g.ch];
const pt = sp.pts[(Math.random() * sp.pts.length) | 0];
if (pt) {
const dy = set === W.top ? W.sinks[i] : (1 - W.rises[i]) * 176;
const py = g.base + dy + pt[1];
const lim = set === W.top ? 1118 : pileY(g.x + pt[0]);
if (py < lim - 4) W.glints.push({ x: g.x + pt[0], y: py, t: 0, life: 0.5 + Math.random() * 0.6, s: 9 + Math.random() * 12 });
}
}
}
};
W.stream = (dt) => {
const rate = (W.lit ? 38 + 150 * W.flow : 14) * quality;
let n = rate * dt + Math.random();
while (n-- >= 1) W.grains.push({ x: NECK[0] + (Math.random() - 0.5) * 4.2, y: NECK[1] + Math.random() * 10, vy: 240 + Math.random() * 140, b: 0.55 + Math.random() * 0.45 });
const c = ctx, k = W.f.k * W.dpr;
c.save();
c.globalCompositeOperation = 'lighter';
c.lineCap = 'round';
c.lineWidth = Math.max(1, 2.6 * k);
for (let i = W.grains.length - 1; i >= 0; i--) {
const g = W.grains[i];
g.vy += 2300 * dt; g.y += g.vy * dt;
const floor = pileY(g.x) - 3;
if (g.y >= floor) {
if (Math.random() < 0.35 * quality) W.sparks.push({ x: g.x, y: floor, vx: (Math.random() - 0.5) * 160, vy: -90 - Math.random() * 120, t: 0, life: 0.35 + Math.random() * 0.3 });
W.grains.splice(i, 1);
continue;
}
const len = Math.min(26, g.vy * 0.011);
const [x1, y1] = P(g.x, g.y - len), [x2, y2] = P(g.x, g.y);
c.strokeStyle = `rgba(255, ${210 + (g.b * 40) | 0}, ${130 + (g.b * 70) | 0}, ${(W.lit ? 0.55 : 0.3) * g.b})`;
c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
for (let i = W.sparks.length - 1; i >= 0; i--) {
const s = W.sparks[i];
s.t += dt; if (s.t > s.life) { W.sparks.splice(i, 1); continue; }
s.vy += 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
const [x, y] = P(s.x, s.y), a = 1 - s.t / s.life, r = Math.max(1.2, 5 * k);
c.globalAlpha = a * (W.lit ? 0.9 : 0.4);
c.drawImage(dotSprite, x - r, y - r, r * 2, r * 2);
}
c.restore();
};
W.sparkle = (dt) => {
if (W.lit && Math.random() < 3.2 * dt * quality) {
const top = Math.random() < 0.5;
const x = top ? 540 + Math.random() * 460 : 560 + Math.random() * 430;
const y = top ? 1100 + Math.random() * 50 : pileY(x) + 6 + Math.random() * 70;
W.glints.push({ x, y, t: 0, life: 0.6 + Math.random() * 0.7, s: 8 + Math.random() * 12 });
}
const c = ctx, k = W.f.k * W.dpr;
c.save();
c.globalCompositeOperation = 'lighter';
for (let i = W.glints.length - 1; i >= 0; i--) {
const g = W.glints[i];
g.t += dt; if (g.t > g.life) { W.glints.splice(i, 1); continue; }
const a = Math.sin(Math.PI * g.t / g.life), r = g.s * k * (0.7 + 0.5 * a);
const [x, y] = P(g.x, g.y);
c.globalAlpha = a;
c.drawImage(glintSprite, x - r, y - r, r * 2, r * 2);
}
c.restore();
};
W.startGather = (now) => {
W.gather = [];
if (!W.sprites) return;
W.top.forEach((g, i) => {
for (const pt of W.sprites[g.ch].pts) {
W.gather.push({
sx: 540 + Math.random() * 460, sy: 1112 + Math.random() * 30,
tx: g.x + W.sprites[g.ch].adv * 0.48 + pt[0] - W.sprites[g.ch].adv * 0.48, ty: g.base + pt[1],
d: Math.random() * 0.55 + i * 0.08, dur: 0.9 + Math.random() * 0.5, arc: 60 + Math.random() * 120,
});
}
});
W.gatherAt = now;
};
W.gatherDraw = (now) => {
if (!W.gather.length) return;
const e = now - W.gatherAt;
const c = ctx, k = W.f.k * W.dpr, r = Math.max(1.4, 6 * k);
c.save();
c.globalCompositeOperation = 'lighter';
let alive = 0;
for (const p of W.gather) {
const u = clamp((e - p.d) / p.dur);
if (u >= 1 && e > 2.6) continue;
alive++;
const q = easeOut(u);
const x = lerp(p.sx, p.tx, q), y = lerp(p.sy, p.ty, q) - Math.sin(Math.PI * q) * p.arc;
const [X, Y] = P(x, y);
c.globalAlpha = (u <= 0 ? 0.25 : 1) * (1 - clamp((e - 1.9) / 0.8));
c.drawImage(dotSprite, X - r, Y - r, r * 2, r * 2);
}
c.restore();
if (!alive) W.gather = [];
};
W.clear = () => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); };
addEventListener('resize', resize);
resize();
return W;
};
const stage = $('#stage'), heroSec = $('#hero');
const hero = safe('hero-world', () => makeWorld({ stage, plate: $('#plate'), canvas: $('#hfx'), glassSrc: `${BASE}/assets/img/hero-glass.webp` }));
const heroLine = $('#h-line'), heroHint = $('#h-hint'), gateBtn = $('#gate-btn'), gateFilm = $('#gate-film');
let heroOn = true;
const placeRing = () => {
if (!hero || !gateBtn) return;
const f = hero.f;
gateBtn.style.setProperty('--nx', (775 * f.k + f.x).toFixed(1) + 'px');
gateBtn.style.setProperty('--ny', (1489 * f.k + f.y).toFixed(1) + 'px');
};
placeRing();
addEventListener('resize', placeRing);
const readyFonts = (document.fonts ? document.fonts.load('400 100px Prata', '2027') : Promise.resolve()).catch(() => {});
Promise.all([loadImg(`${BASE}/assets/img/glitter.webp`).then((i) => { glitterImg = i; }, () => {}), readyFonts]).then(() => {
if (hero) { hero.sprites = null; hero.place(); }
if (typeof finaleWorld !== 'undefined' && finaleWorld) { finaleWorld.sprites = null; finaleWorld.place(); }
});
if ('IntersectionObserver' in window) new IntersectionObserver((es) => { heroOn = es[0].isIntersecting; }).observe(heroSec);
const heroProgress = () => {
const r = heroSec.getBoundingClientRect();
return clamp(-r.top / Math.max(1, r.height - innerHeight));
};
onFrame((t, dt) => {
if (!hero || !heroOn) return;
const rp = heroProgress(), p = reduce ? (rp > 0.45 ? 1 : 0) : rp;
for (let i = 0; i < 4; i++) {
hero.sinks[i] = 178 * ease(clamp((p - 0.1 - i * 0.05) / 0.38));
hero.rises[i] = ease(clamp((p - 0.34 - i * 0.05) / 0.4));
}
const pour = Math.abs(scrollVel) / Math.max(1, heroSec.offsetHeight - innerHeight);
hero.flow = clamp(hero.flow * 0.92 + (p > 0.08 && p < 0.86 ? clamp(pour * 3.5) : 0) * 0.08 * 2);
const z = 1 + 0.075 * ease(clamp(p / 0.92));
if (Math.abs(z - hero.zoom) > 0.0004) { hero.zoom = z; hero.zoomAt = [775, 1640]; hero.place(); placeRing(); }
if (hero.lit) {
const since = t - hero.litT;
hero.yearsAlpha = reduce ? 1 : clamp((since - 2.0) / 0.7);
}
if (heroLine) heroLine.style.opacity = (clamp((rp - 0.5) / 0.1) * (1 - clamp((rp - 0.86) / 0.08))).toFixed(3);
if (heroHint) heroHint.style.opacity = hero.lit ? (clamp((t - hero.litT - 2.2) / 1) * (1 - clamp(rp / 0.05))).toFixed(3) : '0';
hero.clear();
if (!reduce) hero.stream(dt);
hero.years(t);
hero.gatherDraw(t);
if (!reduce) hero.sparkle(dt);
});
safe('stars', () => {
const els = $$('.star');
const st = els.map((el, i) => ({ el, th: (Math.random() - 0.5) * 0.08, om: 0, L: [1.1, 1.5, 0.9][i] || 1, ph: Math.random() * 6 }));
if (reduce) return;
onFrame((t, dt) => {
if (!heroOn) return;
for (const s of st) {
const wind = 0.05 * Math.sin(t * 0.8 + s.ph) + 0.03 * Math.sin(t * 1.9 + s.ph * 2);
const kick = clamp(scrollVel / 2400, -1, 1) * 0.9;
s.om += (-(9.8 / s.L) * Math.sin(s.th) * 0.5 - 1.1 * s.om + (wind + kick) * 1.6) * dt;
s.th = clamp(s.th + s.om * dt, -0.5, 0.5);
s.el.style.transform = `rotate(${s.th.toFixed(4)}rad)`;
}
});
});
let pressed = false;
const lightUp = (still) => {
if (!hero || hero.lit) return;
hero.lit = true;
hero.litT = performance.now() / 1000;
stage.classList.add('is-lit');
setTimeout(() => stage.classList.add('is-awake'), still ? 250 : 450);
if (!reduce) setTimeout(() => hero.startGather(performance.now() / 1000), 700);
};
const openPage = () => {
html.classList.remove('is-gated');
opened = true;
if (musicBtn) musicBtn.hidden = false;
armAuto();
};
const playGate = () => {
if (reduce || !gateFilm) { setTimeout(() => lightUp(true), 200); return; }
let done = false;
const finish = (still) => { if (done) return; done = true; lightUp(still); };
try { gateFilm.currentTime = 0; } catch (_) {}
let p;
try { p = gateFilm.play(); } catch (_) { p = null; }
if (p && p.catch) p.catch(() => finish(true));
const onT = () => {
if (gateFilm.currentTime > 0.04) stage.classList.add('is-film');
const end = Number.isFinite(gateFilm.duration) ? gateFilm.duration : 5;
if (gateFilm.currentTime >= end - 0.3) { gateFilm.removeEventListener('timeupdate', onT); finish(false); }
};
gateFilm.addEventListener('timeupdate', onT);
gateFilm.addEventListener('ended', () => finish(false), { once: true });
setTimeout(() => { if (!(gateFilm.currentTime > 0.15)) finish(true); }, 1600);
setTimeout(() => finish(false), 6400);
};
const press = () => {
if (pressed) return;
pressed = true;
stage.classList.add('is-pressed');
music?.start();
unlockNarration();
chime();
setTimeout(openPage, 60);
playGate();
};
gateBtn?.addEventListener('click', press);
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, 0);
let actx = null;
const chime = () => {
if (reduce) return;
try {
const AC = window.AudioContext || window.webkitAudioContext;
if (!AC) return;
actx = actx || new AC();
const now = actx.currentTime;
const out = actx.createGain(); out.gain.value = 0.16; out.connect(actx.destination);
[1318.5, 1975.5, 2637].forEach((f, i) => {
const o = actx.createOscillator(), g = actx.createGain();
o.type = 'sine'; o.frequency.value = f;
g.gain.setValueAtTime(0, now + i * 0.07);
g.gain.linearRampToValueAtTime(0.5 / (i + 1), now + i * 0.07 + 0.01);
g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 1.6);
o.connect(g); g.connect(out); o.start(now + i * 0.07); o.stop(now + i * 0.07 + 1.7);
});
} catch (_) {}
};
const fx = safe('fx', () => {
const canvas = $('#fx');
if (!canvas) return null;
const c = canvas.getContext('2d');
let w = 0, h = 0, dpr = 1;
const size = () => { const r = canvas.getBoundingClientRect(); w = r.width; h = r.height; dpr = DPR(); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); };
size();
addEventListener('resize', size);
const motes = Array.from({ length: 22 }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.6, vx: (Math.random() - 0.5) * 6, vy: -4 - Math.random() * 8, ph: Math.random() * 7 }));
const parts = [];
const burst = (x, y, n, spread = 1, up = 1) => {
for (let i = 0; i < n * quality; i++) {
const a = Math.random() * Math.PI * 2, v = (30 + Math.random() * 90) * spread;
parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40 * up, t: 0, life: 0.6 + Math.random() * 0.6, r: 1 + Math.random() * 2.2 });
}
};
let pDirty = false;
onFrame((t, dt) => {
if (!opened) return;
c.setTransform(dpr, 0, 0, dpr, 0, 0);
c.clearRect(0, 0, w, h);
c.globalCompositeOperation = 'lighter';
if (!reduce) {
for (const m of motes) {
m.x += (m.vx + Math.sin(t * 0.6 + m.ph) * 4) * dt / w;
m.y += m.vy * dt / h;
if (m.y < -0.05) { m.y = 1.05; m.x = Math.random(); }
if (m.x < -0.05) m.x = 1.05; else if (m.x > 1.05) m.x = -0.05;
const a = 0.18 + 0.22 * (0.5 + 0.5 * Math.sin(t * 2.2 + m.ph));
const r = m.r * 2.4;
c.globalAlpha = a;
c.drawImage(dotSprite, m.x * w - r, m.y * h - r, r * 2, r * 2);
}
}
for (let i = parts.length - 1; i >= 0; i--) {
const p = parts[i];
p.t += dt; if (p.t > p.life) { parts.splice(i, 1); continue; }
p.vy += 160 * dt; p.vx *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt;
const a = 1 - p.t / p.life, r = p.r * 2.2;
c.globalAlpha = a;
c.drawImage(dotSprite, p.x - r, p.y - r, r * 2, r * 2);
}
c.globalAlpha = 1;
pDirty = parts.length > 0;
});
onWordSaid = (el) => {
if (reduce) return;
const r = el.getBoundingClientRect(), cr = canvas.getBoundingClientRect();
for (let i = 0; i < 7 * quality; i++) {
parts.push({ x: r.left - cr.left + Math.random() * r.width, y: r.top - cr.top + r.height * (0.3 + Math.random() * 0.6), vx: 20 + Math.random() * 60, vy: -30 - Math.random() * 40, t: 0, life: 0.7 + Math.random() * 0.5, r: 0.7 + Math.random() * 1.2 });
}
};
addEventListener('pointerdown', (e) => {
if (!opened || reduce || e.pointerType === 'mouse' && e.button !== 0) return;
const cr = canvas.getBoundingClientRect();
burst(e.clientX - cr.left, e.clientY - cr.top, 9, 0.8);
}, { passive: true });
return { burst, parts, get dirty() { return pDirty; } };
});
