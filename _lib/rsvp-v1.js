(function () {
var form = document.querySelector('form[data-rsvp="v1"]');
var card = document.querySelector('[data-rsvp-done]');
if (!form || !card) return;
var base = document.body.dataset.base || '/' + location.pathname.split('/')[1];
var KEY = 'rsvp-v1:' + base;
var el = function (n) { return form.elements[n]; };
var each = function (root, sel, fn) { Array.prototype.forEach.call(root.querySelectorAll(sel), fn); };
var vis = function (e, on) { e.hidden = !on; e.style.display = on ? '' : 'none'; };
var answer = function () { var r = form.querySelector('input[name="attendance"]:checked'); return r ? r.value : ''; };
var sync = function () { each(form, '[data-rsvp-counts]', function (e) { vis(e, answer() !== '' && answer() !== 'no'); }); };
var err = function (k) { each(form, '[data-rsvp-err]', function (e) { vis(e, e.getAttribute('data-rsvp-err') === k); }); };
var num = function (n, min) { var v = el(n) ? parseInt(el(n).value, 10) : NaN; return !isNaN(v) && v >= min ? v : null; };
var saved = null;
try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (_) {}
var show = function (r, fresh, updated) {
each(card, '[data-rsvp-out]', function (e) { var v = r[e.getAttribute('data-rsvp-out')]; e.textContent = v == null ? '' : String(v); });
each(card, '[data-rsvp-if]', function (e) { vis(e, e.getAttribute('data-rsvp-if') === (r.attendance === 'no' ? 'no' : 'yes')); });
each(card, '[data-rsvp-kids]', function (e) { vis(e, r.attendance !== 'no' && r.children > 0); });
each(card, '[data-rsvp-fresh]', function (e) { vis(e, fresh); });
each(card, '[data-rsvp-back]', function (e) { vis(e, !fresh); });
each(card, '[data-rsvp-updated]', function (e) { vis(e, updated); });
vis(form, false);
vis(card, true);
if (fresh) {
card.scrollIntoView({ block: 'center', behavior: 'smooth' });
if (card.focus) card.focus({ preventScroll: true });
}
};
if (saved && saved.phone) show(saved, false, false);
each(card, '[data-rsvp-edit]', function (b) {
b.addEventListener('click', function () {
var r = saved || {};
['name', 'phone', 'adults', 'children'].forEach(function (n) { if (el(n) && r[n] != null) el(n).value = r[n]; });
var radio = form.querySelector('input[name="attendance"][value="' + r.attendance + '"]');
if (radio) radio.checked = true;
sync();
err('');
vis(card, false);
vis(form, true);
form.scrollIntoView({ block: 'center', behavior: 'smooth' });
});
});
form.addEventListener('change', sync);
sync();
err('');
each(form, '[data-rsvp-counts] [data-step]', function (b) {
b.addEventListener('click', function () {
var i = b.parentNode.querySelector('input[type="number"]');
if (!i) return;
var min = parseInt(i.min || '0', 10), max = parseInt(i.max || '99', 10);
var v = (parseInt(i.value, 10) || 0) + parseInt(b.getAttribute('data-step'), 10);
i.value = String(Math.min(max, Math.max(min, v)));
});
});
var busy = false;
form.addEventListener('submit', function (ev) {
ev.preventDefault();
if (busy) return;
var name = (el('name').value || '').replace(/·/g, ' ').replace(/\s+/g, ' ').trim();
var phone = (el('phone').value || '').replace(/[^\d+\- ]/g, '').replace(/\s+/g, ' ').trim();
var a = answer();
var adults = num('adults', 1);
var children = el('children') && el('children').value !== '' ? num('children', 0) : 0;
if (!name) return err('name');
if (phone.replace(/\D/g, '').length < 8) return err('phone');
if (!a) return err('answer');
if (a !== 'no' && (adults == null || children == null)) return err('count');
var coming = a !== 'no';
var folded = name + ' · утас ' + phone + (coming ? ' · том ' + adults + (children > 0 ? ' · хүүхэд ' + children : '') : '');
var r = { name: name, phone: phone, attendance: a, adults: coming ? adults : null, children: coming ? children : null };
var btn = form.querySelector('[type="submit"]');
busy = true;
err('');
if (btn) btn.disabled = true;
form.setAttribute('aria-busy', 'true');
fetch(base + '/api/rsvp', {
method: 'POST',
headers: { 'content-type': 'application/json' },
body: JSON.stringify({ name: folded, attendance: a }),
})
.then(function (res) {
return res.json().catch(function () { return {}; }).then(function (j) {
if (!res.ok || !j.ok) return err(j.error === 'need_phone' ? 'phone' : 'net');
saved = r;
try { localStorage.setItem(KEY, JSON.stringify(r)); } catch (_) {}
show(r, true, !!j.updated);
});
})
.catch(function () { err('net'); })
.then(function () {
busy = false;
if (btn) btn.disabled = false;
form.removeAttribute('aria-busy');
});
});
})();
