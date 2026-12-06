/* ===== Kukuu keepsake — behaviour ===== */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const B = document.body, bq = $('bq'), env = $('env'), ovl = $('ovl'), ta = $('ta'), toastEl = $('toast');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a);
let run = 0, note = String(window.KUKUU_LETTER || ''), editing = false, opening = false, auto, tt;

/* --- bouquet: every flower is generated from the SPEC list below --- */
const heads = {
  sun() {
    let o = '';
    [[27, 9, '#e59a00'], [23, 8.5, '#f6b700'], [18, 8, '#ffd43b']].forEach(([ry, rx, c], l) => {
      for (let k = 0; k < 24; k++)
        o += `<g transform="rotate(${(k * 15 + l * 5.5).toFixed(1)})"><ellipse class="pt" style="--i:${k + l * 6}" cy="${-(20 + ry * .8).toFixed(1)}" rx="${rx}" ry="${ry}" fill="${c}"/></g>`;
    });
    o += '<circle r="21" fill="url(#gC)" stroke="#5a3210" stroke-width="1.5"/>';
    for (let k = 1; k < 56; k++) {
      const r = 2.55 * Math.sqrt(k), a = k * 2.39996;
      o += `<circle cx="${(r * Math.cos(a)).toFixed(1)}" cy="${(r * Math.sin(a)).toFixed(1)}" r="1.5" fill="${k % 3 ? '#c48a3a' : '#24120a'}" opacity=".75"/>`;
    }
    return o;
  },
  tul: () => '<path d="M-14 2C-22-24-10-52 0-66C10-52 22-24 14 2Z" fill="#e0506b"/><path d="M-26-2C-32-34-22-56-12-64C-8-44-6-20 4 6C-12 12-24 8-26-2Z" fill="url(#gT)"/><path d="M26-2C32-34 22-56 12-64C8-44 6-20-4 6C12 12 24 8 26-2Z" fill="url(#gT)" opacity=".94"/><path d="M-17-40Q-18-22-12-8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".4"/>',
  rose() {
    let o = '<circle r="32" fill="#6a0a21"/>';
    for (let k = 0; k < 6; k++) o += `<g transform="rotate(${k * 60})"><ellipse cy="-18" rx="16" ry="14" fill="url(#gR)" stroke="#5a0818"/><path d="M-9-28q9-5 18 0" fill="none" stroke="#f4909f" stroke-width="1.6" stroke-linecap="round" opacity=".55"/></g>`;
    for (let k = 0; k < 5; k++) o += `<ellipse cy="-10" rx="11.5" ry="10.5" transform="rotate(${k * 72 + 20})" fill="url(#gR2)" stroke="#5a0818" stroke-width=".8"/>`;
    return o + '<circle r="7.5" fill="#d42a50" stroke="#5a0818"/><path d="M0 0c4-1 5 4 1 5-6 1-8-6-2-9 8-3 13 5 8 11" fill="none" stroke="#5a0818" stroke-width="1.2"/>';
  },
  bb: () => [[-9, -4], [0, -12], [9, -3], [-4, 5], [6, 6], [0, -2], [-13, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#fffaf5" stroke="#f0d8dc" stroke-width=".6"/>`).join(''),
  leaf: () => '<use href="#lf" transform="scale(1.6) rotate(20)"/><use href="#lf" transform="scale(-1.6 1.6) rotate(20)"/>'
};
/* [type, x, y, scale] = where each flower head ends up in the finished bouquet */
const SPEC = [
  ['leaf', 38, 330], ['leaf', 442, 320], ['leaf', 150, 120], ['leaf', 325, 100],
  ['bb', 55, 235], ['bb', 425, 245], ['bb', 120, 365], ['bb', 360, 360],
  ['sun', 130, 205, .82], ['sun', 315, 195, .8], ['sun', 215, 135, .85],
  ['tul', 192, 296, 1.15], ['tul', 350, 292, 1.15], ['tul', 278, 276, 1.2],
  ['rose', 85, 292, 1], ['rose', 222, 205, 1.05], ['rose', 402, 302, 1],
  ['rose', 150, 335, 1.05], ['rose', 300, 330, 1.05], ['rose', 232, 322, 1.1]
];
let fl = '';
SPEC.forEach(([t, x, y, s = 1], i) => {
  const dx = x - 240, dy = 500 - y, L = Math.hypot(dx, dy), b = Math.atan2(dx, dy) * 180 / Math.PI;
  const a = Math.max(-66, Math.min(66, b * 1.8 + (Math.abs(b) < 8 ? (i % 2 ? 12 : -12) : 0)));   // wider fan while blooming
  const bend = i % 2 ? 8 : -8, deco = t === 'leaf' || t === 'bb';
  fl += `<g class="fl" style="--a:${a.toFixed(1)}deg;--b:${b.toFixed(1)}deg;--d:${(i * .1).toFixed(2)}s">`
      + `<path class="stem" pathLength="1" d="M240 500Q${240 + bend} ${500 - L / 2} 240 ${500 - L}" fill="none" stroke="#5f8553" stroke-width="${deco ? 3 : 5}" stroke-linecap="round"/>`;
  if (!deco) [[.35, 1], [.55, -1]].forEach(([f, sg]) => {
    const k = .7 + L / 420;
    fl += `<g transform="translate(240 ${(500 - L * f).toFixed(0)}) scale(${-sg * k} ${k})"><use class="leaf" href="#lf"/></g>`;
  });
  const at = t === 'sun' ? ' class="sunf" role="button" tabindex="0" aria-label="Sunflower: tap for a tiny secret" style="cursor:pointer"' : '';
  fl += `<g class="head"><g${at} transform="translate(240 ${500 - L}) scale(${s})">${heads[t]()}</g></g></g>`;
});
$('flowers').innerHTML = fl;

/* --- ambient petals and fireflies --- */
function petal(once) {
  const p = document.createElement('span');
  p.className = 'pet' + (once ? ' once' : '');
  p.style.cssText = `left:${rnd(0, 100)}%;--dx:${rnd(-120, 120)}px;animation-duration:${once ? rnd(5, 8) : rnd(14, 26)}s;animation-delay:${once ? rnd(0, 1.5) : rnd(-20, 0)}s;transform:scale(${rnd(.6, 1.1)})`;
  $('fx').append(p);
  if (once) p.addEventListener('animationend', () => p.remove());
}
for (let i = 0; i < 9; i++) petal(false);
for (let i = 0; i < 14; i++) {
  const f = document.createElement('span');
  f.className = 'lit';
  f.style.cssText = `left:${rnd(5, 95)}%;top:${rnd(15, 85)}%;animation-delay:${rnd(0, 4)}s;animation-duration:${rnd(3, 6)}s`;
  $('fx').append(f);
}

/* --- toast (no alert popups) --- */
function toast(m) {
  toastEl.textContent = m; toastEl.classList.add('on');
  clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 3500);
}

/* --- animation timeline: state classes on #bq, token guards against stale runs --- */
const STAGES = ['bloom', 'gather', 'wrap', 'rib'];
function reset() {
  closeLetter(true);
  bq.classList.add('quick');
  bq.classList.remove(...STAGES);
  env.classList.remove('open');
  void bq.offsetWidth;                      // commit the reset before transitions return
  bq.classList.remove('quick');
}
async function play() {
  const id = ++run; clearTimeout(auto);
  reset(); B.dataset.phase = 'anim';
  if (reduce) return finish();
  const step = async (cls, ms) => { bq.classList.add(cls); await sleep(ms); return id === run; };
  if (!await step('bloom', 5000)) return;
  if (!await step('gather', 2200)) return;
  if (!await step('wrap', 1700)) return;
  if (!await step('rib', 400)) return;
  for (let i = 0; i < 10; i++) petal(true);  // a few petals drift as the bouquet settles
  await sleep(1600);
  if (id === run) B.dataset.phase = 'letter';
}
function finish() {                          // jump straight to the final composition
  run++; clearTimeout(auto); closeLetter(true);
  bq.classList.add('quick', ...STAGES);
  B.dataset.phase = 'letter';
  requestAnimationFrame(() => requestAnimationFrame(() => bq.classList.remove('quick')));
}
$('start').addEventListener('click', play);
$('skip').addEventListener('click', finish);
$('replay').addEventListener('click', play);
auto = setTimeout(() => { if (B.dataset.phase === 'intro') play(); }, 7000);

/* --- the letter --- */
function render() {
  const b = $('body'); b.textContent = '';
  const txt = note.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim();
  if (!txt) {
    const p = document.createElement('p'); p.className = 'empty';
    p.textContent = 'Kukuu’s letter can’t be found. Please keep letter.js in the same folder as index.html.';
    b.append(p); return;
  }
  const paras = txt.split(/\n\s*\n/).map(s => s.split('\n'));
  if (!/^\s*(to|dear|my|hi+|hey+|hello)\b/i.test(paras[0][0])) paras.unshift(['To my Kukuu,']);  // no duplicate greeting
  let n = 0;
  paras.forEach(lines => {
    const d = document.createElement('div'); d.className = 'para';
    lines.forEach(t => {                      // one line at a time, text only, never HTML
      const s = document.createElement('span'); s.className = 'ln';
      s.textContent = t.trim() || ' '; s.style.setProperty('--i', n++); d.append(s);
    });
    b.append(d);
  });
}
async function openLetter() {
  if (opening || !ovl.hidden) return;
  opening = true; env.classList.add('open');
  await sleep(reduce ? 0 : 1100);
  render(); ovl.hidden = false; $('close').focus(); opening = false;
}
function closeLetter(silent) {
  if (ovl.hidden) return;
  setEdit(false); ovl.hidden = true;
  if (!silent) env.focus();
}
env.addEventListener('click', openLetter);
env.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLetter(); } });
$('close').addEventListener('click', () => closeLetter());
ovl.addEventListener('click', e => { if (e.target === ovl) closeLetter(); });
addEventListener('keydown', e => { if (e.key === 'Escape') closeLetter(); });

/* --- edit / save the note --- */
function setEdit(on) {
  editing = on;
  if (on) ta.value = note; else if (!ta.hidden) { note = ta.value; render(); }
  ta.hidden = $('saveRow').hidden = !on; $('body').hidden = on;
  $('edit').textContent = on ? 'Done' : 'Edit note';
  if (on) ta.focus();
}
$('edit').addEventListener('click', () => setEdit(!editing));
$('save').addEventListener('click', async () => {
  const text = (editing ? ta.value : note).replace(/\r?\n/g, '\r\n');
  if (window.showSaveFilePicker) {
    try {
      const fh = await showSaveFilePicker({ suggestedName: 'LETTER_FOR_KUKUU.txt', types: [{ description: 'Text file', accept: { 'text/plain': ['.txt'] } }] });
      const w = await fh.createWritable(); await w.write(text); await w.close();
      return toast('Saved to the file you chose.');
    } catch (err) { if (err && err.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  a.download = 'LETTER_FOR_KUKUU.txt'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast('A copy was downloaded. Replace your original file with it.');
});

/* --- small touches --- */
const secret = () => toast('You make ordinary days bloom ♡');
document.querySelectorAll('.sunf').forEach(s => {
  s.addEventListener('click', secret);
  s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); secret(); } });
});
if (!reduce && matchMedia('(hover:hover) and (pointer:fine)').matches) {
  addEventListener('pointermove', e => {
    bq.style.setProperty('--ry', ((e.clientX / innerWidth - .5) * 6).toFixed(2) + 'deg');
    bq.style.setProperty('--rx', ((.5 - e.clientY / innerHeight) * 4).toFixed(2) + 'deg');
  }, { passive: true });
}
})();
