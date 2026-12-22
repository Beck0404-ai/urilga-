'use strict';
safe('wishes', () => {
const openDlg = (d) => { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); };
const closeDlg = (d) => { if (d.close) d.close(); else { d.removeAttribute('open'); d.dispatchEvent(new Event('close')); } };
const wallEl = $('#wishes-carousel'), stageEl = $('#wishes-stage');
const prevB = $('#wish-prev'), nextB = $('#wish-next'), dotsEl = $('#wishes-dots');
const dialog = $('#wish-dialog'), viewer = $('#wish-viewer');
if (!wallEl || !stageEl || !dialog || !viewer) return;
const API = document.body.dataset.api || BASE;
let wishes = [], curW = 0, timer = 0, onScreen = false, hover = false, swiped = false;
const esc = (s) => { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; };
const cardHTML = (w) => {
const src = w.has_photo ? `${API}/api/wish/${w.id}/photo` : (w._localPhoto || '');
return `<figure class="wish-card">${src ? `<img class="wish-card-img" src="${src}" alt="">` : ''}`
+ `<blockquote class="wish-card-msg"><span>${esc(w.message)}</span></blockquote>`
+ `<figcaption class="wish-card-name">${esc(w.name)}</figcaption>`
+ '<span class="wish-card-more" aria-hidden="true">Бүтэн унших ›</span></figure>';
};
const markLong = () => {
for (const m of stageEl.querySelectorAll('.wish-card-msg')) m.parentNode.classList.toggle('is-long', m.scrollHeight > m.clientHeight + 2);
};
const show = (i) => {
if (!wishes.length) return;
curW = ((i % wishes.length) + wishes.length) % wishes.length;
[...stageEl.children].forEach((s, k) => s.classList.toggle('is-active', k === curW));
if (wishes.length > 8) dotsEl.textContent = `${curW + 1} / ${wishes.length}`;
else [...dotsEl.children].forEach((d, k) => d.classList.toggle('is-active', k === curW));
};
const stop = () => { clearInterval(timer); timer = 0; };
const start = () => {
stop();
if (onScreen && !hover && !reduce && wishes.length > 1 && !dialog.hasAttribute('open') && !viewer.hasAttribute('open')) timer = setInterval(() => show(curW + 1), 6500);
};
const render = () => {
stop();
dotsEl.replaceChildren();
if (!wishes.length) {
stageEl.innerHTML = '<p class="wishes-empty">Хамгийн түрүүнд сэтгэлийн үгээ үлдээгээрэй</p>';
prevB.hidden = nextB.hidden = true;
return;
}
stageEl.innerHTML = wishes.map((w) => `<div class="wish-slide">${cardHTML(w)}</div>`).join('');
for (const img of stageEl.querySelectorAll('img')) img.addEventListener('load', markLong, { once: true });
prevB.hidden = nextB.hidden = wishes.length < 2;
if (wishes.length > 1 && wishes.length <= 8) {
for (let i = 0; i < wishes.length; i++) { const d = document.createElement('span'); d.className = 'wishes-dot'; dotsEl.append(d); }
}
show(0);
markLong();
start();
};
fetch(`${API}/api/wishes`)
.then((r) => r.json())
.then((d) => { wishes = Array.isArray(d.wishes) ? d.wishes : []; render(); })
.catch(() => { wishes = []; render(); });
if ('IntersectionObserver' in window) {
new IntersectionObserver((es) => { onScreen = es[0].isIntersecting; if (onScreen) { markLong(); start(); } else stop(); }, { threshold: 0.3 }).observe(wallEl);
}
prevB.addEventListener('click', (e) => { e.stopPropagation(); show(curW - 1); start(); });
nextB.addEventListener('click', (e) => { e.stopPropagation(); show(curW + 1); start(); });
wallEl.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = true; stop(); } });
wallEl.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { hover = false; start(); } });
addEventListener('resize', markLong);
let tx = 0, ty = 0;
stageEl.addEventListener('touchstart', (e) => { if (e.touches.length === 1) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; } }, { passive: true });
stageEl.addEventListener('touchend', (e) => {
const t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty;
if (wishes.length < 2 || Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
swiped = true;
setTimeout(() => { swiped = false; }, 400);
show(curW + (dx < 0 ? 1 : -1));
start();
}, { passive: true });
const vStage = $('#wish-viewer-stage'), vPrev = $('#wish-viewer-prev'), vNext = $('#wish-viewer-next'), vCount = $('#wish-viewer-count');
let vCur = 0;
const renderViewer = () => {
vCur = ((vCur % wishes.length) + wishes.length) % wishes.length;
vStage.innerHTML = cardHTML(wishes[vCur]);
vCount.textContent = `${vCur + 1} / ${wishes.length}`;
vPrev.hidden = vNext.hidden = wishes.length < 2;
};
vPrev.addEventListener('click', () => { vCur -= 1; renderViewer(); });
vNext.addEventListener('click', () => { vCur += 1; renderViewer(); });
$('#wish-viewer-close').addEventListener('click', () => closeDlg(viewer));
viewer.addEventListener('click', (e) => { if (e.target === viewer) closeDlg(viewer); });
viewer.addEventListener('keydown', (e) => {
if (e.key === 'ArrowLeft') { vCur -= 1; renderViewer(); } else if (e.key === 'ArrowRight') { vCur += 1; renderViewer(); }
});
let vx = 0, vy = 0;
vStage.addEventListener('touchstart', (e) => { if (e.touches.length === 1) { vx = e.touches[0].clientX; vy = e.touches[0].clientY; } }, { passive: true });
vStage.addEventListener('touchend', (e) => {
const t = e.changedTouches[0], dx = t.clientX - vx, dy = t.clientY - vy;
if (wishes.length < 2 || Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
vCur += dx < 0 ? 1 : -1;
renderViewer();
}, { passive: true });
viewer.addEventListener('close', () => { show(vCur); start(); });
const form = $('#wish-form');
const fileInput = $('#wish-file'), photoAdd = $('#wish-photo-add'), photoPrev = $('#wish-photo-prev'), photoImg = $('#wish-photo-img');
const sendB = $('#wish-send'), spinner = sendB.querySelector('.btn-spinner'), msg = $('#wish-msg');
const result = $('#wish-result'), mount = $('#wish-card-mount'), dlB = $('#wish-download'), shareB = $('#wish-share');
const T = {
need: 'Нэр болон сэтгэлийн үгээ бичнэ үү',
ok: 'Баярлалаа! Сэтгэлийн үг хүлээн авлаа',
tooMany: 'Хэт олон удаа илгээгдлээ. Дараа дахин оролдоно уу.',
err: 'Алдаа гарлаа. Дахин оролдоно уу.',
net: 'Сервертэй холбогдсонгүй. Дахин оролдоно уу.',
badPhoto: 'Зураг тохирохгүй байна. Өөр зураг сонгоно уу.',
photoBig: 'Зураг хэт том байна. Багасгаж үзнэ үү.',
};
let photoData = null, lastCanvas = null;
const say = (cls, text) => { msg.className = 'form-msg' + (cls ? ' ' + cls : ''); msg.textContent = text || ''; };
const openForm = () => { say(); stop(); openDlg(dialog); };
const openViewer = () => {
if (swiped) return;
if (!wishes.length) { openForm(); return; }
stop();
vCur = curW;
renderViewer();
openDlg(viewer);
};
stageEl.setAttribute('role', 'button');
stageEl.tabIndex = 0;
stageEl.setAttribute('aria-label', 'Сэтгэлийн үгийг бүтэн унших');
stageEl.addEventListener('click', openViewer);
stageEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openViewer(); } });
$('#wish-open').addEventListener('click', openForm);
$('#wish-close').addEventListener('click', () => closeDlg(dialog));
$('#wish-result-close').addEventListener('click', () => closeDlg(dialog));
dialog.addEventListener('click', (e) => { if (e.target === dialog) closeDlg(dialog); });
dialog.addEventListener('close', () => {
result.hidden = true;
form.hidden = false;
mount.replaceChildren();
lastCanvas = null;
say();
start();
});
const clearPhoto = () => { photoData = null; fileInput.value = ''; photoImg.removeAttribute('src'); photoPrev.hidden = true; photoAdd.hidden = false; };
photoAdd.addEventListener('click', () => fileInput.click());
$('#wish-photo-del').addEventListener('click', clearPhoto);
fileInput.addEventListener('change', () => {
const file = fileInput.files && fileInput.files[0];
if (!file) return;
const rd = new FileReader();
rd.onload = () => {
const img = new Image();
img.onload = () => {
const MAX = 1280;
let w = img.naturalWidth, h = img.naturalHeight;
if (!w || !h) { say('is-err', T.badPhoto); return; }
if (w > MAX || h > MAX) { const k = MAX / Math.max(w, h); w = Math.round(w * k); h = Math.round(h * k); }
const c = document.createElement('canvas');
c.width = w; c.height = h;
c.getContext('2d').drawImage(img, 0, 0, w, h);
let q = 0.82, data = c.toDataURL('image/jpeg', q);
while (data.length > 1000000 && q > 0.4) { q -= 0.12; data = c.toDataURL('image/jpeg', q); }
if (data.length > 1150000) { say('is-err', T.photoBig); return; }
photoData = data;
photoImg.src = data;
photoPrev.hidden = false;
photoAdd.hidden = true;
say();
};
img.onerror = () => say('is-err', T.badPhoto);
img.src = rd.result;
};
rd.onerror = () => say('is-err', T.badPhoto);
rd.readAsDataURL(file);
});
const ensureFonts = async () => {
try {
await Promise.all([
document.fonts.load('400 220px Prata', '2027 Шинэ жилийн Ө Ү'),
document.fonts.load('600 44px Literata', 'сэтгэлийн үг Ө Ү «»'),
document.fonts.load('600 30px Manrope', 'АЛТАН ЭЛС ГРУПП Ө Ү ♡ 2026.12.25 Blue Sky'),
document.fonts.load('700 28px Manrope', 'urilga.online'),
]);
} catch (_) {  }
};
const wrap = (ctx, text, maxW) => {
const out = [];
for (const para of String(text).split('\n')) {
let line = '';
for (const word of para.split(/\s+/)) {
const t2 = line ? `${line} ${word}` : word;
if (ctx.measureText(t2).width > maxW && line) { out.push(line); line = word; } else line = t2;
}
out.push(line);
}
return out;
};
const roundRect = (ctx, x, y, w, h, r) => {
ctx.beginPath();
ctx.moveTo(x + r, y);
ctx.arcTo(x + w, y, x + w, y + h, r);
ctx.arcTo(x + w, y + h, x, y + h, r);
ctx.arcTo(x, y + h, x, y, r);
ctx.arcTo(x, y, x + w, y, r);
ctx.closePath();
};
const DISP = 'Prata, Georgia, serif', TEXT = 'Literata, Georgia, serif', UI = 'Manrope, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
const foil = (ctx, x0, y0, x1, y1) => {
const g = ctx.createLinearGradient(x0, y0, x1, y1);
g.addColorStop(0, '#b98434'); g.addColorStop(0.24, '#f6dc98'); g.addColorStop(0.45, '#d9a64e'); g.addColorStop(0.56, '#fff1c8'); g.addColorStop(0.75, '#c48f3c'); g.addColorStop(1, '#f0d089');
return g;
};
const HG = new Path2D('M6 2.8h12M6 21.2h12M7.4 3c0 4.6 4.1 6.2 4.6 9-.5 2.8-4.6 4.4-4.6 9M16.6 3c0 4.6-4.1 6.2-4.6 9 .5 2.8 4.6 4.4 4.6 9');
const HG_TOP = new Path2D('M7.8 3.6h8.4c0 3.6-3.1 5.4-4.2 7.9-1.1-2.5-4.2-4.3-4.2-7.9z');
const HG_BOT = new Path2D('M7.8 20.4h8.4c0-3.6-3.1-5.4-4.2-7.9-1.1 2.5-4.2 4.3-4.2 7.9z');
const buildWishCard = async ({ name, message, photoDataUrl }) => {
await ensureFonts();
const [bg, photo] = await Promise.all([
loadImg(`${BASE}/assets/img/bokeh.webp`).catch(() => null),
photoDataUrl ? loadImg(photoDataUrl).catch(() => null) : null,
]);
const W = 1080, H = 1920, CX = W / 2;
const c = document.createElement('canvas');
c.width = W; c.height = H;
const ctx = c.getContext('2d');
const ls = (px) => { if ('letterSpacing' in ctx) ctx.letterSpacing = px + 'px'; };
ctx.fillStyle = '#140c06'; ctx.fillRect(0, 0, W, H);
if (bg) { const k = Math.max(W / bg.width, H / bg.height); ctx.drawImage(bg, CX - bg.width * k / 2, H / 2 - bg.height * k / 2, bg.width * k, bg.height * k); }
let g = ctx.createLinearGradient(0, 0, 0, H);
g.addColorStop(0, 'rgba(10,6,3,.66)'); g.addColorStop(0.5, 'rgba(10,6,3,.5)'); g.addColorStop(1, 'rgba(10,6,3,.8)');
ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
ctx.strokeStyle = 'rgba(232,190,110,.85)'; ctx.lineWidth = 3; ctx.strokeRect(34, 34, W - 68, H - 68);
ctx.strokeStyle = 'rgba(232,190,110,.4)'; ctx.lineWidth = 2; ctx.strokeRect(48, 48, W - 96, H - 96);
ctx.save();
ctx.translate(CX - 60, 78);
ctx.scale(5, 5);
ctx.save(); ctx.clip(HG_BOT); ctx.fillStyle = foil(ctx, 6, 14, 18, 21); ctx.beginPath(); ctx.moveTo(6, 21); ctx.lineTo(6, 19.2); ctx.quadraticCurveTo(12, 14.2, 18, 19.2); ctx.lineTo(18, 21); ctx.fill(); ctx.restore();
ctx.save(); ctx.clip(HG_TOP); ctx.fillStyle = foil(ctx, 6, 8, 18, 12); ctx.fillRect(6, 9.6, 12, 3); ctx.restore();
ctx.strokeStyle = 'rgba(255,226,160,.9)'; ctx.lineWidth = 0.22; ctx.beginPath(); ctx.moveTo(12, 12); ctx.lineTo(12, 16.4); ctx.stroke();
ctx.strokeStyle = foil(ctx, 4, 2, 20, 22); ctx.lineWidth = 1.05; ctx.lineCap = 'round'; ctx.stroke(HG);
ctx.restore();
ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
ctx.fillStyle = 'rgba(247,223,164,.92)'; ctx.font = `600 28px ${UI}`; ls(10);
ctx.fillText('АЛТАН ЭЛС ГРУПП', CX + 5, 270); ls(0);
ctx.font = `400 220px ${DISP}`;
ctx.fillStyle = foil(ctx, CX - 320, 300, CX + 320, 480);
ctx.fillText('2027', CX, 480);
ctx.fillStyle = '#f5e9d0'; ctx.font = `400 50px ${DISP}`;
ctx.fillText('Шинэ жилийн цэнгүүн', CX, 566);
ctx.fillStyle = 'rgba(245,233,208,.82)'; ctx.font = `600 28px ${UI}`; ls(2);
ctx.fillText('2026.12.25 · 17:00 · Blue Sky, 23 давхар', CX, 626); ls(0);
const BX = 100, BY = 690, BW = W - 2 * BX, BH = 720;
ctx.save();
ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 44; ctx.shadowOffsetY = 16;
g = ctx.createLinearGradient(0, BY, 0, BY + BH);
g.addColorStop(0, '#fbf2de'); g.addColorStop(0.7, '#efdcb2'); g.addColorStop(1, '#e6cd99');
ctx.fillStyle = g; roundRect(ctx, BX, BY, BW, BH, 22); ctx.fill();
ctx.restore();
ctx.strokeStyle = 'rgba(176,128,52,.75)'; ctx.lineWidth = 3; roundRect(ctx, BX + 16, BY + 16, BW - 32, BH - 32, 14); ctx.stroke();
ctx.strokeStyle = 'rgba(176,128,52,.35)'; ctx.lineWidth = 1.5; roundRect(ctx, BX + 26, BY + 26, BW - 52, BH - 52, 10); ctx.stroke();
const IW = BW - 140, top = BY + 70, bottom = BY + BH - 54;
ctx.font = `600 44px ${TEXT}`;
const maxLines = photo ? 4 : 7;
let lines = wrap(ctx, `«${message}»`, IW);
if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, '') + '…»'; }
const LH = 64, textH = lines.length * LH, nameH = 66, dateH = 36, gp = 30;
const photoH = photo ? Math.max(200, Math.min(bottom - top - textH - nameH - dateH - gp * 2, 300)) : 0;
const tot = (photo ? photoH + gp : 0) + textH + gp + nameH + dateH;
let y = top + Math.max(0, (bottom - top - tot) / 2);
if (photo) {
ctx.save(); roundRect(ctx, CX - IW / 2, y, IW, photoH, 12); ctx.clip();
const k = Math.max(IW / photo.width, photoH / photo.height);
ctx.drawImage(photo, CX - photo.width * k / 2, y + photoH / 2 - photo.height * k / 2, photo.width * k, photo.height * k);
ctx.restore(); y += photoH + gp;
}
ctx.fillStyle = '#4a2b0c';
for (const ln of lines) { ctx.fillText(ln, CX, y + 46); y += LH; }
y += gp;
g = ctx.createLinearGradient(CX - 120, 0, CX + 120, 0);
g.addColorStop(0, 'rgba(176,128,52,0)'); g.addColorStop(0.5, '#b08034'); g.addColorStop(1, 'rgba(176,128,52,0)');
ctx.fillStyle = g; ctx.fillRect(CX - 120, y, 240, 3);
let nfs = 32;
const NAME = String(name).toUpperCase();
ctx.font = `700 ${nfs}px ${UI}`;
while (ctx.measureText(NAME).width > IW && nfs > 20) { nfs -= 2; ctx.font = `700 ${nfs}px ${UI}`; }
ctx.fillStyle = '#8a5a1c'; ls(3); ctx.fillText(NAME, CX, y + 54); ls(0);
y += nameH;
const now = new Date(), p2 = (n) => String(n).padStart(2, '0');
ctx.fillStyle = '#9c8a70'; ctx.font = `500 26px ${UI}`;
ctx.fillText(`${now.getFullYear()}.${p2(now.getMonth() + 1)}.${p2(now.getDate())}`, CX, y + 28);
ctx.font = `400 54px ${DISP}`;
ctx.fillStyle = foil(ctx, CX - 300, 1480, CX + 300, 1540);
ctx.fillText('Шинэ оны мэнд хүргэе!', CX, 1530);
ctx.fillStyle = 'rgba(245,233,208,.9)'; ctx.font = `600 30px ${UI}`;
ctx.fillText('made with ♡ for «Зам, Тээврийн хөгжлийн төв» ТӨҮГ⁠-⁠ын хамт олон', CX, 1660);
const label = 'urilga.online', chip = 46;
ctx.font = `700 28px ${UI}`; ls(2);
const lw = ctx.measureText(label).width; ls(0);
const cw = chip + 8 + lw + 24, cx0 = CX - cw / 2, cy = 1696;
ctx.lineWidth = 2; ctx.strokeStyle = '#d7a752'; ctx.fillStyle = 'rgba(251,242,222,.95)';
roundRect(ctx, cx0, cy, cw, chip, chip / 2); ctx.fill(); ctx.stroke();
ctx.textAlign = 'left';
ctx.fillStyle = '#b04a2a'; ctx.font = '700 22px Georgia, serif';
ctx.fillText('♡', cx0 + chip / 2 - 6, cy + chip - 15);
ctx.fillStyle = '#7a5216'; ctx.font = `700 28px ${UI}`; ls(2);
ctx.fillText(label, cx0 + chip + 4, cy + chip - 15); ls(0);
ctx.textAlign = 'center';
return c;
};
const UA = navigator.userAgent || '';
const IN_APP = /FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram|Line\/|KAKAOTALK|Snapchat|TikTok|musical_ly|BytedanceWebview/i.test(UA);
const FILE = 'elsen-tsag-2027-setgeliin-ug.png', TITLE = 'Зам, Тээврийн хөгжлийн төв ТӨҮГ — Шинэ жилийн цэнгүүн 2027';
let saveDlg = null;
const showSaveView = (src) => {
if (!saveDlg) {
saveDlg = document.createElement('dialog');
saveDlg.className = 'save-view';
saveDlg.innerHTML = '<button type="button" class="sv-x" aria-label="Хаах"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'
+ '<img alt="Дурсгалын карт"><p class="sv-hint">Зураг дээр удаан дарж хадгална уу</p>';
saveDlg.querySelector('.sv-x').addEventListener('click', () => saveDlg.close());
saveDlg.addEventListener('click', (e) => { if (e.target === saveDlg) saveDlg.close(); });
document.body.appendChild(saveDlg);
}
saveDlg.querySelector('img').src = src;
if (saveDlg.showModal) { if (!saveDlg.open) saveDlg.showModal(); } else saveDlg.setAttribute('open', '');
};
const toBlob = (canvas) => new Promise((res) => canvas.toBlob(res, 'image/png'));
const saveCard = async (canvas) => {
const blob = await toBlob(canvas);
if (!blob) return;
if (!IN_APP) {
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url; a.download = FILE;
document.body.appendChild(a); a.click(); a.remove();
setTimeout(() => URL.revokeObjectURL(url), 4000);
return;
}
const f = new File([blob], FILE, { type: 'image/png' });
let ok = false;
try { ok = !!(navigator.canShare && navigator.canShare({ files: [f] })); } catch (_) { ok = false; }
if (ok) {
try { await navigator.share({ files: [f], title: TITLE }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
}
showSaveView(canvas.toDataURL('image/png'));
};
const canSharePng = !!(navigator.canShare && (() => {
try { return navigator.canShare({ files: [new File([new Blob([''])], 'a.png', { type: 'image/png' })] }); } catch (_) { return false; }
})());
const showResult = async (data) => {
let canvas;
try { canvas = await buildWishCard(data); } catch (_) { return false; }
lastCanvas = canvas;
mount.replaceChildren(canvas);
shareB.hidden = !canSharePng || IN_APP;
form.hidden = true;
result.hidden = false;
return true;
};
let sending = false;
form.addEventListener('submit', async (e) => {
e.preventDefault();
if (sending) return;
say();
const fd = new FormData(form);
const name = String(fd.get('name') || '').trim();
const message = String(fd.get('message') || '').trim();
if (!name || !message) { say('is-err', T.need); return; }
sending = true;
sendB.disabled = true;
spinner.hidden = false;
try {
const payload = { name, message };
if (photoData) payload.photo = photoData;
const r = await fetch(`${API}/api/wish`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
if (r.ok) {
const d = await r.json().catch(() => ({}));
const cardData = { name, message, photoDataUrl: photoData };
if (!d.pending) { wishes.unshift({ id: 0, name, message, has_photo: false, _localPhoto: photoData }); render(); }
form.reset();
clearPhoto();
if (!(await showResult(cardData))) { say('is-ok', T.ok); setTimeout(() => closeDlg(dialog), 1200); }
} else if (r.status === 429) say('is-err', T.tooMany);
else if (r.status === 400) say('is-err', T.badPhoto);
else say('is-err', T.err);
} catch (_) {
say('is-err', T.net);
} finally {
sending = false;
sendB.disabled = false;
spinner.hidden = true;
}
});
dlB.addEventListener('click', () => { if (lastCanvas) saveCard(lastCanvas); });
shareB.addEventListener('click', async () => {
if (!lastCanvas) return;
const blob = await toBlob(lastCanvas);
if (!blob) return;
try {
await navigator.share({ files: [new File([blob], FILE, { type: 'image/png' })], title: TITLE, text: 'Сэтгэлийн үг' });
} catch (_) {  }
});
});
