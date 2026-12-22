'use strict';
safe('neck-film', () => {
const v = $('#neck-film');
if (!v || reduce || !('IntersectionObserver' in window)) return;
let loaded = false;
new IntersectionObserver((es) => {
if (!es[0].isIntersecting || loaded) return;
loaded = true;
v.preload = 'auto';
v.src = v.dataset.src;
}, { rootMargin: '120% 0px' }).observe(v);
new IntersectionObserver((es) => {
if (es[0].isIntersecting) {
if (!loaded) { loaded = true; v.src = v.dataset.src; }
const p = v.play();
if (p && p.catch) p.catch(() => {});
} else if (!v.paused) v.pause();
}).observe(v);
});
safe('dial', () => {
const cv = $('#w-dial'), day = $('.w-day'), sec = $('#when');
if (!cv || !day || !sec) return;
const draw = () => {
const S = Math.round(Math.min(380, sec.clientWidth * 0.92)), dpr = DPR();
cv.style.width = cv.style.height = S + 'px';
cv.width = cv.height = Math.round(S * dpr);
const x = cv.getContext('2d');
x.setTransform(dpr, 0, 0, dpr, S / 2 * dpr, S / 2 * dpr);
x.lineWidth = 0.6;
const ring = (R, A, m, K, alpha) => {
x.strokeStyle = `rgba(246, 214, 150, ${alpha})`;
for (let k = 0; k < K; k++) {
const off = (k / K) * (Math.PI * 2 / m);
x.beginPath();
for (let i = 0; i <= 720; i++) {
const th = (i / 720) * Math.PI * 2;
const r = R + A * Math.cos(m * (th + off));
i ? x.lineTo(r * Math.cos(th), r * Math.sin(th)) : x.moveTo(r * Math.cos(th), r * Math.sin(th));
}
x.stroke();
}
};
ring(S * 0.43, S * 0.03, 36, 5, 0.26);
ring(S * 0.35, S * 0.045, 24, 6, 0.2);
ring(S * 0.255, S * 0.03, 18, 4, 0.14);
x.strokeStyle = 'rgba(246, 214, 150, .32)';
for (const r of [0.475, 0.468, 0.3, 0.2]) { x.beginPath(); x.arc(0, 0, S * r, 0, Math.PI * 2); x.stroke(); }
x.fillStyle = 'rgba(250, 222, 160, .55)';
for (let i = 0; i < 60; i++) {
const a = (i / 60) * Math.PI * 2, r = S * 0.455, big = i % 5 === 0;
x.beginPath(); x.arc(r * Math.cos(a), r * Math.sin(a), big ? 1.6 : 0.8, 0, Math.PI * 2); x.fill();
}
x.setTransform(dpr, 0, 0, dpr, 0, 0);
x.globalCompositeOperation = 'destination-in';
const g = x.createRadialGradient(S / 2, S / 2, S * 0.12, S / 2, S / 2, S / 2);
g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(0.55, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,.25)');
x.fillStyle = g; x.fillRect(0, 0, S, S);
x.globalCompositeOperation = 'source-over';
const sr = sec.getBoundingClientRect(), dr = day.getBoundingClientRect();
cv.style.top = (dr.top - sr.top + dr.height * 0.5 - S / 2).toFixed(1) + 'px';
};
draw();
addEventListener('resize', draw);
document.fonts && document.fonts.ready.then(draw);
});
const WIN_PANES = [[0.0967, 0.0455, 0.4718, 0.2392], [0.5356, 0.0455, 0.9086, 0.2392], [0.0967, 0.2566, 0.4718, 0.4468], [0.5356, 0.2566, 0.9086, 0.4468], [0.0967, 0.4641, 0.4718, 0.6507], [0.5356, 0.4641, 0.9086, 0.6507]];
const WIN_FLAMES = [[0.2774, 0.6382, 1], [0.3581, 0.5861, 0.55]];
const WIN_LIGHTS = [704,420,97,290,426,97,325,440,97,564,474,97,589,475,97,800,480,97,791,492,97,810,495,97,758,507,97,548,511,97,218,413,96,826,414,96,777,416,96,271,437,96,627,439,96,631,478,96,439,514,96,555,522,96,786,568,96,404,429,96,682,429,96,604,439,96,360,440,96,632,444,96,466,468,96,214,506,96,822,520,96,735,522,96,786,544,96,565,403,96,662,419,96,202,419,96,625,434,96,316,444,96,376,465,96,761,490,96,647,499,96,628,502,96,798,408,95,807,489,95,831,496,95,631,510,95,566,513,95,207,526,95,774,568,95,186,419,95,773,424,95,288,446,95,299,446,95,193,395,95,202,426,95,798,429,95,436,444,95,611,445,95,848,486,95,308,529,95,831,470,94,664,483,94,560,499,94,219,512,94,261,437,94,648,440,94,681,440,94,564,443,94,275,445,94,610,471,94,193,402,93,621,469,93,701,470,93,574,503,93,662,504,93,672,508,93,321,532,93,734,426,93,389,428,93,589,440,93,549,445,93,738,469,93,735,512,93,864,514,93,769,515,93,540,523,93,540,440,93,442,465,93,204,495,93,224,518,93,388,408,92,808,408,92,586,414,92,655,470,92,173,477,92,769,495,92,797,540,92,184,389,92,226,424,92,672,429,92,768,433,92,660,439,92,731,480,92,592,509,92,828,535,92,446,392,91,397,443,91,464,444,91,819,471,91,770,487,91,377,512,91,451,513,91,602,518,91,305,522,91,814,547,91,332,412,91,244,428,91,647,428,91,406,466,91,736,485,91,781,498,91,767,506,91,170,508,91,191,520,91,796,566,91,428,512,90,692,426,90,660,428,90,377,442,90,797,486,90,799,556,90,816,574,90,382,414,89,227,429,89,389,437,89,748,511,89,613,439,89,673,471,89,835,528,89,808,538,89,144,383,89,226,392,89,220,419,89,610,427,89,450,436,89,583,465,89,681,480,89,259,509,89,836,544,89,574,572,89,198,389,88,786,420,88,456,440,88,456,465,88,432,465,88,841,495,88,788,512,88,214,388,88,599,434,88,246,435,88,540,471,88,223,527,88,844,412,87,681,465,87,864,468,87,322,409,87,204,411,87,364,419,87,228,441,87,716,499,87,722,514,87,673,520,87,693,502,87,836,510,87];
safe('window', () => {
const view = $('#wh-view'), cv = $('#wh-fx');
if (!view || !cv) return;
const c = cv.getContext('2d');
let w = 0, h = 0, dpr = 1, on = !('IntersectionObserver' in window);
const size = () => { w = view.clientWidth; h = view.clientHeight; dpr = DPR(); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); };
size();
addEventListener('resize', size);
if (!on) new IntersectionObserver((es) => { on = es[0].isIntersecting; }).observe(view);
const flake = (f, anywhere) => {
const z = Math.random();
f.x = Math.random(); f.y = anywhere ? Math.random() * 0.66 : -0.02 - Math.random() * 0.05;
f.z = z; f.r = 0.5 + z * z * 2.4; f.vy = 0.014 + z * 0.045; f.ph = Math.random() * 6.3; f.sw = 0.004 + Math.random() * 0.012;
return f;
};
const flakes = Array.from({ length: reduce ? 0 : 150 }, () => flake({}, true));
const lights = [];
for (let i = 0; i < WIN_LIGHTS.length; i += 3) lights.push({ x: WIN_LIGHTS[i] / 1000, y: WIN_LIGHTS[i + 1] / 1000, b: WIN_LIGHTS[i + 2] / 100, ph: Math.random() * 6.3, sp: 0.5 + Math.random() * 2.2 });
let star = null, nextStar = 2;
const flick = (t, k) => 0.8 + 0.2 * (Math.sin(t * 11.3 + k) * 0.5 + Math.sin(t * 6.7 + k * 2) * 0.3 + Math.sin(t * 23.1 + k * 3) * 0.2);
const paint = (t, dt) => {
c.setTransform(dpr, 0, 0, dpr, 0, 0);
c.clearRect(0, 0, w, h);
c.globalCompositeOperation = 'lighter';
for (const [fx, fy, s] of WIN_FLAMES) {
const a = flick(t, fx * 10) * s;
let g = c.createRadialGradient(fx * w, fy * h, 0, fx * w, fy * h, w * 0.3 * s);
g.addColorStop(0, `rgba(255, 176, 90, ${0.2 * a})`); g.addColorStop(1, 'rgba(255, 150, 60, 0)');
c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, 0, w, h);
const r = w * 0.022 * s * (0.9 + 0.2 * a);
c.globalAlpha = 0.55 * a;
c.drawImage(dotSprite, fx * w - r, fy * h - r * 1.3, r * 2, r * 2.4);
}
if (reduce) return;
for (const L of lights) {
const s = Math.sin(t * L.sp + L.ph);
if (s < 0.55) continue;
const a = Math.pow((s - 0.55) / 0.45, 2) * 0.7 * L.b;
const r = 2 + 4 * a;
c.globalAlpha = a;
c.drawImage(dotSprite, L.x * w - r, L.y * h - r, r * 2, r * 2);
}
c.save();
c.beginPath();
for (const p of WIN_PANES) c.rect(p[0] * w, p[1] * h, (p[2] - p[0]) * w, (p[3] - p[1]) * h);
c.clip();
nextStar -= dt;
if (!star && nextStar <= 0) { star = { x: 0.15 + Math.random() * 0.55, y: 0.05 + Math.random() * 0.1, t: 0, dir: Math.random() < 0.5 ? 1 : -1 }; nextStar = 7 + Math.random() * 7; }
if (star) {
star.t += dt;
const u = star.t / 0.9;
if (u >= 1) star = null;
else {
const x1 = (star.x + star.dir * 0.32 * u) * w, y1 = (star.y + 0.12 * u) * h;
const x0 = x1 - star.dir * 0.1 * w, y0 = y1 - 0.037 * h;
const g = c.createLinearGradient(x0, y0, x1, y1);
g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,248,230,.9)');
c.globalAlpha = Math.sin(Math.PI * u);
c.strokeStyle = g; c.lineWidth = 1.4; c.lineCap = 'round';
c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
}
}
c.globalCompositeOperation = 'source-over';
c.fillStyle = '#f2f6ff';
for (const f of flakes) {
f.y += f.vy * dt;
f.x += (Math.sin(t * 0.8 + f.ph) * f.sw + 0.005) * dt;
if (f.y > 0.665) flake(f, false);
if (f.x > 1.02) f.x -= 1.04;
c.globalAlpha = 0.3 + f.z * 0.55;
c.beginPath(); c.arc(f.x * w, f.y * h, f.r, 0, Math.PI * 2); c.fill();
}
c.restore();
};
onFrame((t, dt) => { if (on) paint(t, dt); });
});
safe('plan', () => {
const list = $('#p-list');
if (!list) return;
const items = $$('.p-item', list);
if (reduce) { list.style.setProperty('--pp', '1'); items.forEach((i) => i.classList.add('is-on')); return; }
const fxCv = $('#fx');
let raf = 0;
const upd = () => {
raf = 0;
const r = list.getBoundingClientRect(), line = innerHeight * 0.64;
list.style.setProperty('--pp', clamp((line - r.top - 10) / Math.max(1, r.height - 36)).toFixed(4));
for (const it of items) {
const ir = it.getBoundingClientRect(), on = ir.top + 12 <= line;
if (on && !it.classList.contains('is-on') && fx && fxCv && opened) {
const left = parseFloat(getComputedStyle(it, '::before').left) || 70, cr = fxCv.getBoundingClientRect();
fx.burst(ir.left - cr.left + left + 6.5, ir.top - cr.top + 12.5, 12, 0.7, 0.4);
}
it.classList.toggle('is-on', on);
}
};
addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
addEventListener('resize', upd);
upd();
});
const fStage = $('#f-stage');
const finFrame = (w, h) => {
const k = Math.max(w / PW, h / PH);
return { k, x: (w - PW * k) / 2, y: clamp(h * 0.3 - 560 * k, h - PH * k, h * 0.24) };
};
const finaleWorld = safe('finale-world', () => {
if (!fStage) return null;
const W = makeWorld({ stage: fStage, plate: $('#f-plate'), canvas: $('#ffx'), glassSrc: `${BASE}/assets/img/night-glass.webp`, frame: finFrame });
W.showTop = false;
W.rises = [1, 1, 1, 1];
W.lit = true;
return W;
});
const GOLD = [[255, 214, 140], [255, 232, 186], [255, 196, 106], [255, 244, 222]];
const fw = { parts: [], rockets: [], flashes: [], lift: [], glitter: [], next: 0 };
let finOn = false, finT0 = -1, finWordsT = 0;
const fwBurst = (x, y, scale = 1, kind = 'peony', far = false) => {
const n = Math.round((kind === 'willow' ? 80 : 110) * Math.sqrt(scale) * quality);
const v0 = (kind === 'willow' ? 640 : 900) * Math.sqrt(scale);
const col = GOLD[(Math.random() * GOLD.length) | 0];
for (let i = 0; i < n; i++) {
const a = (i / n) * Math.PI * 2 + Math.random() * 0.12, v = v0 * (i % 5 < 3 ? 0.84 + Math.random() * 0.22 : 0.3 + Math.random() * 0.45);
fw.parts.push({ x, y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: (kind === 'willow' ? 2.5 : 1.6) + Math.random() * 0.6, kind, col, crackle: Math.random() < 0.4, s: scale, far });
}
fw.flashes.push({ x, y, t: 0, s: scale, far });
};
const fwRocket = (x, y, scale, kind) => {
fw.rockets.push({ x0: x + (Math.random() - 0.5) * 160, y0: y + 700 + Math.random() * 200, x, y, t: 0, dur: 0.75 + Math.random() * 0.25, scale, kind });
};
const fwStep = (W, t, e, dt) => {
const c = W.ctx, k = W.f.k * W.dpr;
if (e > 1.9 && !fw.lifted) {
fw.lifted = true;
for (let i = 0; i < 18; i++) fw.lift.push({ x: 600 + Math.random() * 350, y: 1830 + Math.random() * 70, t: -i * 0.035, dur: 1.15 + Math.random() * 0.25 });
}
if (e > 6.2 && t >= fw.next) {
fw.next = t + 1.5 + Math.random() * 1.3;
fw.side = -(fw.side || 1);
if (Math.random() < 0.25) fwBurst(1190 + Math.random() * 280, 700 + Math.random() * 700, 0.24, 'peony', true);
else fwRocket(fw.side < 0 ? 210 + Math.random() * 320 : 1020 + Math.random() * 320, 660 + Math.random() * 700, 0.62 + Math.random() * 0.33, Math.random() < 0.3 ? 'willow' : 'peony');
}
c.save();
c.globalCompositeOperation = 'lighter';
c.lineCap = 'round';
for (let i = fw.lift.length - 1; i >= 0; i--) {
const m = fw.lift[i];
m.t += dt;
if (m.t < 0) continue;
const u = m.t / m.dur;
if (u >= 1) { fw.lift.splice(i, 1); if (!fw.lift.length) fwBurst(775, 360, 1.3, 'peony'); continue; }
const q = u * u * (3 - 2 * u);
const x = lerp(m.x, 775, q) + Math.sin(u * 9 + i) * 18 * (1 - u), y = lerp(m.y, 360, q * q);
const [X, Y] = W.P(x, y), r = Math.max(1.5, 9 * k);
c.globalAlpha = 0.9;
c.drawImage(dotSprite, X - r, Y - r, r * 2, r * 2);
}
for (let i = fw.rockets.length - 1; i >= 0; i--) {
const R = fw.rockets[i];
R.t += dt;
const u = R.t / R.dur;
if (u >= 1) { fw.rockets.splice(i, 1); fwBurst(R.x, R.y, R.scale, R.kind); continue; }
const q = 1 - Math.pow(1 - u, 2.2);
const [X, Y] = W.P(lerp(R.x0, R.x, q), lerp(R.y0, R.y, q)), [X0, Y0] = W.P(lerp(R.x0, R.x, Math.max(0, q - 0.08)), lerp(R.y0, R.y, Math.max(0, q - 0.08)));
c.globalAlpha = 0.7 * (1 - u * 0.4);
c.strokeStyle = 'rgba(255, 220, 160, 1)'; c.lineWidth = Math.max(1, 3 * k);
c.beginPath(); c.moveTo(X0, Y0); c.lineTo(X, Y); c.stroke();
const r = Math.max(1.4, 7 * k);
c.drawImage(dotSprite, X - r, Y - r, r * 2, r * 2);
}
for (let i = fw.flashes.length - 1; i >= 0; i--) {
const f = fw.flashes[i];
f.t += dt;
if (f.t > 0.45) { fw.flashes.splice(i, 1); continue; }
const [X, Y] = W.P(f.x, f.y), r = 420 * f.s * k * (0.6 + f.t);
c.globalAlpha = (1 - f.t / 0.45) * (f.far ? 0.25 : 0.42);
const g = c.createRadialGradient(X, Y, 0, X, Y, r);
g.addColorStop(0, 'rgba(255, 236, 190, .9)'); g.addColorStop(0.3, 'rgba(255, 190, 100, .25)'); g.addColorStop(1, 'rgba(255, 170, 70, 0)');
c.fillStyle = g; c.beginPath(); c.arc(X, Y, r, 0, Math.PI * 2); c.fill();
}
for (let i = fw.parts.length - 1; i >= 0; i--) {
const p = fw.parts[i];
p.t += dt;
if (p.t > p.life) { fw.parts.splice(i, 1); continue; }
const drag = Math.exp(-(p.kind === 'willow' ? 1.5 : 2.3) * dt);
p.px = p.x; p.py = p.y;
p.vx *= drag; p.vy = p.vy * drag + (p.kind === 'willow' ? 300 : 190) * p.s * dt;
p.x += p.vx * dt; p.y += p.vy * dt;
const u = p.t / p.life;
let a = Math.pow(1 - u, 1.3) * (p.far ? 0.55 : 1);
if (p.crackle && u > 0.55) a *= Math.random() < 0.5 ? 0.15 : 1.25;
const [X, Y] = W.P(p.x, p.y), [X0, Y0] = W.P(p.px - p.vx * 0.085, p.py - p.vy * 0.085);
c.globalAlpha = clamp(a);
c.strokeStyle = `rgb(${p.col[0]}, ${p.col[1]}, ${p.col[2]})`;
c.lineWidth = Math.max(1.1 * W.dpr, (p.kind === 'willow' ? 5 : 6.5) * Math.sqrt(p.s) * k);
c.beginPath(); c.moveTo(X0, Y0); c.lineTo(X, Y); c.stroke();
const r = Math.max(2 * W.dpr, 15 * Math.sqrt(p.s) * k);
c.globalAlpha = clamp(a * 0.75);
c.drawImage(dotSprite, X - r, Y - r, r * 2, r * 2);
if (u > 0.2 && fw.glitter.length < 700 && Math.random() < 0.14 * quality) fw.glitter.push({ x: p.x, y: p.y, t: 0, life: 0.5 + Math.random() * 0.8, s: p.s, far: p.far });
}
for (let i = fw.glitter.length - 1; i >= 0; i--) {
const g = fw.glitter[i];
g.t += dt;
if (g.t > g.life) { fw.glitter.splice(i, 1); continue; }
g.y += 40 * dt;
const [X, Y] = W.P(g.x, g.y), r = Math.max(1.2 * W.dpr, 8 * Math.sqrt(g.s) * k);
c.globalAlpha = (1 - g.t / g.life) * (Math.random() < 0.3 ? 1 : 0.35) * (g.far ? 0.5 : 0.9);
c.drawImage(dotSprite, X - r, Y - r, r * 2, r * 2);
}
c.restore();
};
const finGlow = (W, t, e) => {
const a = reduce ? 0.2 : clamp((e - 1.1) / 0.7) * (0.18 + 0.06 * Math.sin(t * 1.6)) + Math.max(0, 1 - Math.abs(e - 2.1) / 0.6) * 0.3;
if (a <= 0.01) return;
const c = W.ctx, [X, Y] = W.P(775, 1880), r = 360 * W.f.k * W.dpr;
const g = c.createRadialGradient(X, Y, 0, X, Y, r);
g.addColorStop(0, 'rgba(255, 214, 140, 1)'); g.addColorStop(0.35, 'rgba(255, 180, 90, .35)'); g.addColorStop(1, 'rgba(255, 160, 60, 0)');
c.save();
c.globalCompositeOperation = 'lighter';
c.globalAlpha = a;
c.fillStyle = g; c.beginPath(); c.arc(X, Y, r, 0, Math.PI * 2); c.fill();
c.restore();
};
const finStart = () => {
if (finT0 >= 0) return;
finT0 = performance.now() / 1000;
fw.next = finT0 + 6.4; fw.lifted = false;
fStage.classList.add('is-in');
clearTimeout(finWordsT);
finWordsT = setTimeout(() => fStage.classList.add('is-words'), reduce ? 0 : 4900);
};
if (fStage && finaleWorld) {
if ('IntersectionObserver' in window) {
new IntersectionObserver((es) => {
const e = es[0];
finOn = e.isIntersecting;
if (e.intersectionRatio >= 0.45 && opened) finStart();
}, { threshold: [0, 0.45] }).observe(fStage);
} else { finOn = true; finStart(); }
onFrame((t, dt) => {
if (!finOn) return;
const W = finaleWorld, e = finT0 < 0 ? 0 : t - finT0;
W.yearsAlpha = finT0 < 0 ? 0 : reduce ? 1 : clamp((e - 0.5) / 1.0);
W.clear();
if (!reduce) W.stream(dt);
if (finT0 >= 0) finGlow(W, t, e);
W.years(t);
if (!reduce && finT0 >= 0) { W.sparkle(dt); fwStep(W, t, e, dt); }
});
fStage.addEventListener('pointerdown', (ev) => {
if (reduce || finT0 < 0 || ev.target.closest('button, a')) return;
const W = finaleWorld, r = fStage.getBoundingClientRect();
const x = (ev.clientX - r.left - W.f.x) / W.f.k, y = (ev.clientY - r.top - W.f.y) / W.f.k;
fwRocket(clamp(x, 200, 1340), clamp(y, 160, 1300), 0.8, Math.random() < 0.3 ? 'willow' : 'peony');
});
}
let replaying = false, veil = null;
function replay() {
if (replaying) return;
replaying = true;
if (!veil) { veil = document.createElement('div'); veil.className = 'veil'; veil.setAttribute('aria-hidden', 'true'); document.body.append(veil); }
void veil.offsetWidth;
veil.classList.add('on');
setTimeout(() => {
rewindReading();
finT0 = -1;
clearTimeout(finWordsT);
fStage && fStage.classList.remove('is-in', 'is-words');
fw.parts.length = fw.rockets.length = fw.flashes.length = fw.lift.length = fw.glitter.length = 0;
stage.classList.remove('is-lit', 'is-awake', 'is-film');
if (hero) { hero.lit = false; hero.yearsAlpha = 0; hero.gather = []; hero.glints.length = 0; }
try { gateFilm && gateFilm.pause(); gateFilm.currentTime = 0; } catch (_) {}
scrollTo(0, 0);
requestAnimationFrame(() => veil.classList.remove('on'));
setTimeout(playGate, 450);
armAuto(FIRST + 450);
replaying = false;
}, reduce ? 0 : 700);
}
$('#again')?.addEventListener('click', replay);
