'use strict';
const html = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const BASE = document.body.dataset.base || '';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const safe = (name, fn) => { try { return fn(); } catch (e) { console.warn(name + ' failed', e); return null; } };
const isGated = () => html.classList.contains('is-gated');
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let opened = false;
let reading = false;
let readingPace = () => null;
let unlockNarration = () => {};
let onWordSaid = () => {};
let rewindReading = () => {};
const audio = $('#bg-music');
const musicBtn = $('#music-btn');
const music = safe('music', () => {
if (!audio) return null;
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (_) {}
let wanted = false, bedHeld = false, hiddenPause = false, armed = false;
const sync = () => {
if (!musicBtn) return;
const on = wanted && (!audio.paused || bedHeld);
musicBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
musicBtn.setAttribute('aria-label', on ? 'Хөгжмийг зогсоох' : 'Хөгжим тоглуулах');
};
audio.addEventListener('playing', sync);
audio.addEventListener('play', sync);
audio.addEventListener('pause', sync);
const note = (v) => { try { navigator.sendBeacon(`${BASE}/api/e?n=audio&v=${v}`); } catch (_) {} };
const arm = () => {
if (armed) return;
armed = true;
const go = (e) => {
if (e.target && e.target.closest && e.target.closest('#music-btn')) return;
armed = false;
['pointerdown', 'touchend', 'keydown'].forEach((ty) => removeEventListener(ty, go, true));
if (wanted && audio.paused && !bedHeld) play(false);
};
['pointerdown', 'touchend', 'keydown'].forEach((ty) => addEventListener(ty, go, true));
};
const play = (mayArm) => {
let p;
try { p = audio.play(); } catch (_) { p = null; }
if (p && typeof p.then === 'function') {
p.then(sync, (err) => {
note(`bed-refused-${(err && err.name) || 'x'}-p${audio.paused ? 1 : 0}`);
sync();
if (audio.paused && mayArm) arm();
});
}
};
const intentHooks = [];
musicBtn?.addEventListener('click', () => {
if (musicBtn.getAttribute('aria-pressed') === 'true') {
wanted = false; bedHeld = false; audio.pause();
} else {
wanted = true;
if (!bedHeld) play(false);
}
sync();
intentHooks.forEach((f) => f(wanted));
});
document.addEventListener('visibilitychange', () => {
if (document.hidden) {
if (!audio.paused) { hiddenPause = true; audio.pause(); }
} else if (hiddenPause) {
hiddenPause = false;
if (wanted && !bedHeld) play(true);
}
});
const MUSIC_FULL = 1, MUSIC_DUCK = 0.3;
const canDuck = !isIOS && (() => {
const v = audio.volume;
audio.volume = 0.5;
const ok = Math.abs(audio.volume - 0.5) < 0.02;
audio.volume = v;
return ok;
})();
let duckTimer = 0;
const ramp = (to) => {
clearInterval(duckTimer);
const from = audio.volume;
let i = 0;
duckTimer = setInterval(() => {
i += 1;
audio.volume = clamp(from + (to - from) * (i / 14));
if (i >= 14) clearInterval(duckTimer);
}, 40);
};
const quiet = () => { bedHeld = true; if (canDuck) ramp(MUSIC_DUCK); else if (!audio.paused) audio.pause(); sync(); };
const loud = () => {
bedHeld = false;
if (canDuck) ramp(MUSIC_FULL); else { try { audio.volume = MUSIC_FULL; } catch (_) {} }
if (audio.paused && wanted) { if (document.hidden) hiddenPause = true; else play(true); }
sync();
};
audio.addEventListener('error', () => note(`bed-error-mp3-${audio.error ? audio.error.code : 0}`));
return {
start() { note(`bed-press-mp3${navigator.audioSession ? '-as' : ''}`); wanted = true; play(true); },
wanted: () => wanted,
paused: () => audio.paused,
held: () => bedHeld,
ducked: () => canDuck && audio.volume < MUSIC_FULL - 0.01,
claim() { bedHeld = true; },
quiet, loud, note,
onIntent(f) { intentHooks.push(f); },
};
});
safe('narration', () => {
const card = $('#letter-card');
if (!card || !card.dataset.narration || !music) return;
const onBed = isIOS;
const take = onBed ? card.dataset.narration : card.dataset.narrationDry || card.dataset.narration;
const bedFrom = Number(card.dataset.bedFrom);
const narration = onBed ? audio : new Audio();
let loaded = false, unlocked = false, wantedN = false, done = false;
let voiceOnBed = false, swapping = false, back = null, fetched = null;
const lend = () => {
if (!onBed || voiceOnBed) return;
back = { src: audio.currentSrc || audio.src, t: audio.currentTime || 0, loop: audio.loop };
voiceOnBed = true;
swapping = true;
if (!audio.paused) audio.pause();
audio.loop = false;
audio.src = take;
};
const giveBack = () => {
if (!voiceOnBed) return;
const heard = audio.currentTime || 0;
voiceOnBed = false;
swapping = true;
const { src, t, loop } = back;
audio.loop = loop;
audio.src = src;
audio.addEventListener('loadedmetadata', () => {
if (audio.currentSrc !== src) return;
const d = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
const at = Number.isFinite(bedFrom) ? bedFrom + heard : t + heard;
try { audio.currentTime = d ? at % d : at; } catch (_) {}
}, { once: true });
};
if (onBed) audio.addEventListener('playing', () => { swapping = false; });
const load = () => {
if (loaded) return;
loaded = true;
if (onBed) {
try { fetched = fetch(take).then((r) => r.arrayBuffer()); fetched.catch(() => {}); } catch (_) {}
return;
}
narration.preload = 'auto';
narration.src = take;
try { narration.load(); } catch (_) {}
};
unlockNarration = () => {
if (unlocked) return;
unlocked = true;
load();
if (onBed) return;
narration.muted = true;
const rewind = () => {
if (!wantedN) { narration.pause(); narration.currentTime = 0; }
narration.muted = false;
};
const p = narration.play();
if (p && p.then) p.then(() => rewind(), rewind); else rewind();
};
const times = (card.dataset.times || '').split(',').map(Number).filter((n) => !Number.isNaN(n));
const kws = [], heads = [];
if (times.length && !reduce) {
for (const el of $$('[data-karaoke]', card)) {
const cuts = (el.dataset.cuts || '').split(',').filter(Boolean).map(Number);
const from = kws.length;
const frag = document.createDocumentFragment();
for (const tok of (el.textContent || '').split(/(\s+)/)) {
if (!tok) continue;
if (/^\s+$/.test(tok)) { frag.append(tok); continue; }
const w = document.createElement('span');
w.className = 'kw';
w.textContent = tok;
if (kws.length === from || cuts.includes(kws.length - from)) heads.push(kws.length);
frag.append(w);
kws.push(w);
}
el.textContent = '';
el.append(frag);
}
}
readingPace = () => {
if (!reading || narration.paused) return null;
const end = Number.isFinite(narration.duration) ? narration.duration : (times[times.length - 1] || 0) + 1;
const left = end - narration.currentTime;
if (!(left > 0)) return null;
return Math.max(12, (card.getBoundingClientRect().bottom - innerHeight * 0.6) / Math.max(0.5, left));
};
const synced = kws.length > 0 && kws.length === times.length;
if (kws.length && !synced) console.warn(`narration: ${kws.length} words vs ${times.length} timings`);
let painting = false, lastIdx = -1;
const paint = () => {
if (!painting) return;
const t = narration.currentTime;
let i = lastIdx;
while (i + 1 < times.length && times[i + 1] <= t) i++;
while (i >= 0 && times[i] > t) i--;
if (i !== lastIdx) {
if (lastIdx >= 0) kws[lastIdx].classList.remove('is-now');
for (let k = Math.max(0, lastIdx); k <= i; k++) kws[k].classList.add('is-said');
for (let k = i + 1; k < kws.length; k++) kws[k].classList.remove('is-said');
if (i >= 0) { kws[i].classList.add('is-now'); if (i > lastIdx) onWordSaid(kws[i]); }
lastIdx = i;
}
requestAnimationFrame(paint);
};
const startPaint = () => {
if (!synced || painting) return;
painting = true;
card.classList.add('is-karaoke');
requestAnimationFrame(paint);
};
const stopPaint = () => {
if (!painting) return;
painting = false;
card.classList.remove('is-karaoke');
kws.forEach((w) => w.classList.remove('is-said', 'is-now'));
lastIdx = -1;
};
const stopNarration = (why) => {
if (reading && why) music.note(`voice-${why}-${Math.floor(narration.currentTime)}`);
wantedN = false;
reading = false;
if (onBed) {
if (voiceOnBed) { if (!audio.paused) { swapping = true; audio.pause(); } giveBack(); }
} else if (!narration.paused) {
narration.pause();
if (synced && lastIdx >= 0) {
let h = 0;
for (const k of heads) if (k <= lastIdx) h = k;
narration.currentTime = times[h];
}
}
stopPaint();
if (music.held() || music.ducked()) music.loud();
};
let dog = 0;
const watchClock = () => {
clearInterval(dog);
let clock = narration.currentTime, moved = performance.now(), limit = 6e3;
dog = setInterval(() => {
if (!reading) { clearInterval(dog); return; }
if (narration.currentTime !== clock) { clock = narration.currentTime; moved = performance.now(); limit = 3e3; }
else if (performance.now() - moved > limit) { clearInterval(dog); stopNarration('stall'); resumeWhenFed(); }
}, 500);
};
let rearms = 0;
const resumeWhenFed = () => {
if (onBed) {
if (fetched && rearms++ < 1) fetched.then(() => { if (inZone && !done && !reading) { music.note('voice-resume-b'); wantedN = true; startNarration(); } }, () => {});
return;
}
const again = () => {
narration.removeEventListener('canplaythrough', again);
if (inZone && !done && !reading) { music.note(`voice-resume-${Math.floor(narration.currentTime)}`); wantedN = true; startNarration(); }
};
narration.addEventListener('canplaythrough', again);
};
let spoke = false;
const started = () => {
if (!spoke) { spoke = true; music.note(onBed ? 'voice-start-b' : 'voice-start'); }
if (!onBed) music.quiet();
startPaint();
};
const startNarration = () => {
if (done || reading) return;
if (isGated() || !music.wanted()) return;
if (music.paused() && !music.held()) return;
load();
reading = true;
music.claim();
lend();
if (onBed) { try { narration.currentTime = 0; } catch (_) {} }
watchClock();
const p = narration.play();
if (p && p.then) p.then(started, () => {
if (!narration.paused && wantedN) { started(); return; }
music.note('voice-refused');
reading = false; wantedN = false;
giveBack();
music.loud();
});
else started();
};
const hi = $('.salutation', card), sign = $('.letter-sign-name', card);
let inZone = false;
const checkZone = () => {
if (isGated()) return;
const h = innerHeight, a = hi.getBoundingClientRect(), b = sign.getBoundingClientRect(), c = card.getBoundingClientRect();
if (!inZone) {
const up = b.bottom - a.top > h * 0.9 ? a.top <= h * 0.15 && b.bottom > 0 : a.top >= 0 && b.bottom <= h * 0.94 && (c.top + c.bottom) / 2 <= h * 0.55;
if (up) { inZone = true; wantedN = true; startNarration(); }
} else if (c.bottom < h * 0.3 || c.top > h * 0.7) {
inZone = false;
stopNarration('zone');
}
};
narration.addEventListener('ended', () => {
if (onBed && !voiceOnBed) return;
music.note('voice-end');
done = true; wantedN = false; reading = false;
stopPaint(); giveBack(); music.loud();
});
narration.addEventListener('error', () => {
if (!loaded || (onBed && !voiceOnBed)) return;
music.note('voice-err');
done = true; reading = false;
stopPaint(); giveBack(); music.loud();
});
narration.addEventListener('pause', () => {
if (swapping || (onBed && !voiceOnBed)) return;
if (!wantedN || narration.ended) return;
music.note(`voice-pause-${Math.floor(narration.currentTime)}`);
reading = false;
stopPaint(); giveBack(); music.loud();
});
let zoneRaf = 0;
const onMove = () => { if (!zoneRaf) zoneRaf = requestAnimationFrame(() => { zoneRaf = 0; checkZone(); }); };
addEventListener('scroll', onMove, { passive: true });
addEventListener('resize', onMove);
music.onIntent((w) => { if (!w) stopNarration('intent'); else if (inZone) { wantedN = true; startNarration(); } });
document.addEventListener('visibilitychange', () => {
if (document.hidden) stopNarration('hide');
else if (inZone && !done) { wantedN = true; startNarration(); }
});
rewindReading = () => {
stopNarration('');
done = false; inZone = false;
if (!onBed) { try { narration.currentTime = 0; } catch (_) {} }
};
});
safe('letter-fit', () => {
const table = $('#l-table'), card = $('#letter-card');
if (!table || !card) return;
const fit = () => {
card.style.fontSize = '';
table.style.height = '';
let fs = parseFloat(getComputedStyle(card).fontSize) || 15;
while (card.scrollHeight > card.clientHeight + 1 && fs > 12.5) { fs -= 0.25; card.style.fontSize = fs + 'px'; }
const have = card.clientHeight, need = card.scrollHeight;
if (need > have + 1) table.style.height = Math.ceil(table.offsetHeight * (need + 12) / have) + 'px';
};
fit();
addEventListener('resize', fit);
if (document.fonts) { document.fonts.ready.then(fit); document.fonts.addEventListener('loadingdone', fit); }
});
safe('reveal', () => {
const els = $$('.rv');
if (reduce || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
const io = new IntersectionObserver((es) => {
for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
els.forEach((e) => io.observe(e));
});
safe('countdown', () => {
const at = Date.parse(document.body.dataset.dateIso || '');
const cells = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
if (!Number.isFinite(at) || !cells.s) return;
const done = $('#cd-done'), grid = $('.w-cells');
const pad = (n) => String(n).padStart(2, '0');
const set = (k, v) => {
const el = cells[k];
if (el.textContent === v) return;
el.textContent = v;
if (!reduce && k === 's') { el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
};
const tick = () => {
const left = Math.max(0, at - Date.now());
if (left <= 0) { grid.hidden = true; done.hidden = false; return false; }
const s = Math.floor(left / 1000);
set('d', String(Math.floor(s / 86400)));
set('h', pad(Math.floor(s / 3600) % 24));
set('m', pad(Math.floor(s / 60) % 60));
set('s', pad(s % 60));
return true;
};
if (tick()) { const iv = setInterval(() => { if (!tick()) clearInterval(iv); }, 1000); }
});
const autoBtn = $('#auto-btn'), autoTip = $('#auto-tip');
const SPEED = 74, REST = 2800, FIRST = 9000;
let autoWanted = false, autoRun = false, autoOver = false, autoPos = 0, autoT = 0, autoRaf = 0, restTimer = 0, tipTimer = 0;
const autoLimit = () => document.documentElement.scrollHeight - innerHeight;
const busy = () => !!$('dialog[open]')
|| (/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '') && !/^(radio|checkbox)$/.test((document.activeElement || {}).type || ''));
const tip = (text) => {
if (!autoBtn || !autoTip) return;
autoTip.textContent = text;
autoBtn.classList.add('tip-on');
clearTimeout(tipTimer);
tipTimer = setTimeout(() => autoBtn.classList.remove('tip-on'), 2600);
};
const syncAuto = () => {
if (!autoBtn) return;
autoBtn.hidden = false;
autoBtn.classList.toggle('is-flipped', autoOver);
autoBtn.setAttribute('aria-pressed', String(autoWanted && !autoOver));
autoBtn.setAttribute('aria-label', autoOver ? 'Эхнээс нь үзэх' : autoWanted ? 'Түр зогсоох' : 'Автоматаар үзэх');
};
const endAuto = () => { autoOver = true; autoRun = false; autoWanted = false; cancelAnimationFrame(autoRaf); clearTimeout(restTimer); syncAuto(); };
const autoStep = (now) => {
if (!autoRun) return;
const dt = Math.min(0.05, (now - autoT) / 1000);
autoT = now;
if (!document.hidden && !busy()) {
if (scrollY >= autoLimit() - 0.5) { endAuto(); return; }
if (Math.abs(scrollY - autoPos) > 2) autoPos = scrollY;
const pace = readingPace();
autoPos += (pace == null ? SPEED : Math.min(SPEED, pace)) * dt;
window.scrollTo(0, autoPos);
} else autoPos = scrollY;
autoRaf = requestAnimationFrame(autoStep);
};
const autoGo = () => {
if (autoOver || autoRun || !autoWanted) return;
if (scrollY >= autoLimit() - 0.5) { endAuto(); return; }
autoRun = true; autoPos = scrollY; autoT = performance.now();
autoRaf = requestAnimationFrame(autoStep);
};
const autoHold = (e) => {
if (autoOver || !autoWanted) return;
if (e && e.target && e.target.closest && e.target.closest('#auto-btn')) return;
if (e && e.type === 'keydown' && !['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].includes(e.key)) return;
autoRun = false; cancelAnimationFrame(autoRaf); clearTimeout(restTimer);
restTimer = setTimeout(autoGo, REST);
};
let autoArmed = false;
function armAuto(first = FIRST) {
if (reduce) { autoOver = true; syncAuto(); return; }
autoOver = false; autoWanted = true; syncAuto();
if (!autoArmed) {
autoArmed = true;
for (const t of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(t, autoHold, { passive: true });
}
clearTimeout(restTimer);
restTimer = setTimeout(autoGo, first);
}
autoBtn?.addEventListener('click', () => {
if (autoOver) { if (typeof replay === 'function') replay(); return; }
autoWanted = !autoWanted;
clearTimeout(restTimer);
if (autoWanted) { autoGo(); tip('Автоматаар үзэж байна'); } else { autoRun = false; cancelAnimationFrame(autoRaf); tip('Түр зогслоо'); }
syncAuto();
});
addEventListener('scroll', () => {
if (!opened) return;
if (!autoOver && scrollY >= autoLimit() - 0.5) endAuto();
if (autoBtn) autoBtn.style.setProperty('--p', clamp(scrollY / Math.max(1, autoLimit())).toFixed(3));
}, { passive: true });

;document.documentElement.dataset.fiber='df5fb527';
