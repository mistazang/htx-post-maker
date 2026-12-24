/* HTX post maker: every template is drawn on a canvas, so the saved PNG matches the preview exactly.
   Settings are kept in localStorage; photos and logos in IndexedDB. Nothing leaves the device. */
{
const $ = id => document.getElementById(id);
const cv = $('cv'), ctx = cv.getContext('2d'), out = $('out'), frame = $('frame');
const INK = '#0b0b0c', WHITE = '#ffffff';

/* ---------- colours ---------- */
const ACCENTS = [
  { c: '#c9a24a', n: 'Gold' }, { c: '#e4c77a', n: 'Light gold' }, { c: '#ffffff', n: 'White' },
  { c: '#bfc5cc', n: 'Silver' }, { c: '#d4213d', n: 'Red' }, { c: '#2f6fe4', n: 'Blue' }
];

/* ---------- templates ---------- */
const G0 = () => ({ dow: '', mon: '', day: '', opp: '', time: '', field: '' });
const TPL = [
  { id: 'gameday', name: 'Game day', fmt: true,
    photo: 'A cut-out photo looks best: in iPhone Photos, press and hold your player until she lifts out, tap Share, Save Image, then pick it here. A regular photo fills the left side.',
    fields: [
      { k: 'name', t: 'text', l: 'Player first name', ph: 'Player name' },
      { k: 'num', t: 'text', l: 'Jersey number', ph: '00', half: true },
      { k: 'top', t: 'text', l: 'Small gold line', ph: 'GA Winter Showcase' },
      { k: 'title', t: 'text', l: 'Event name', ph: 'Champions Cup' },
      { k: 'games', t: 'games' },
      { k: 'venue', t: 'text', l: 'Venue', ph: 'Venue · City' }
    ],
    opts: [
      { k: 'showBand', t: 'check', l: 'Gold band', d: true },
      { k: 'showNumber', t: 'check', l: 'Big jersey number (feed post)', d: true }
    ] },
  { id: 'result', name: 'Final score',
    photo: 'A team celebration photo fills the top of the post.',
    fields: [
      { k: 'us', t: 'text', l: 'Our name on the scoreboard', ph: 'HTX GA' },
      { k: 'opp', t: 'text', l: 'Opponent', ph: 'Opponent' },
      { k: 'h', t: 'text', l: 'Our score', ph: '0', half: true },
      { k: 'a', t: 'text', l: 'Their score', ph: '0', half: true },
      { k: 'event', t: 'text', l: 'Event line', ph: 'Event name' },
      { k: 'scorers', t: 'text', l: 'Goal scorers', ph: "Goals: Player 12' · Player 58'" },
      { k: 'next', t: 'text', l: 'Next game', ph: 'Next: Day, Time' }
    ],
    opts: [
      { k: 'outcome', t: 'select', l: 'Result badge', o: ['Win', 'Draw', 'Loss', 'None'], d: 'Win' },
      { k: 'showScorers', t: 'check', l: 'Scorers and next game line', d: true }
    ] },
  { id: 'birthday', name: 'Birthday',
    photo: 'A cut-out photo looks best: in iPhone Photos, press and hold your player until she lifts out, tap Share, Save Image, then pick it here. A regular photo goes in an arch frame.',
    fields: [
      { k: 'name', t: 'text', l: 'Player first name', ph: 'Player name' },
      { k: 'num', t: 'text', l: 'Jersey number', ph: '00', half: true }
    ],
    opts: [
      { k: 'belated', t: 'check', l: 'Belated birthday', d: false },
      { k: 'showConfetti', t: 'check', l: 'Confetti', d: true },
      { k: 'showGlow', t: 'check', l: 'Gold glow', d: true }
    ] },
  { id: 'spotlight', name: 'Player spotlight',
    photo: 'An action photo fills the left side.',
    fields: [
      { k: 'name', t: 'text', l: 'Player name', ph: 'Player name' },
      { k: 'num', t: 'text', l: 'Jersey number', ph: '00', half: true },
      { k: 'pos', t: 'text', l: 'Position', ph: 'Position', half: true },
      { k: 's1', t: 'text', l: 'Stat 1 number', ph: '0', half: true },
      { k: 's1l', t: 'text', l: 'Stat 1 label', ph: 'Goals this season', half: true },
      { k: 's2', t: 'text', l: 'Stat 2 number', ph: '0', half: true },
      { k: 's2l', t: 'text', l: 'Stat 2 label', ph: 'Assists this season', half: true },
      { k: 'acc', t: 'area', l: 'Accolade or milestone', ph: 'Player of the Match, a call-up or a milestone.' }
    ],
    opts: [
      { k: 'stats', t: 'select', l: 'Stats to show', o: ['0', '1', '2'], d: '2' },
      { k: 'showAccolade', t: 'check', l: 'Accolade line', d: true }
    ] },
  { id: 'coach', name: 'Coach message', light: true,
    photo: 'A head-and-shoulders photo of the coach goes in the circle.',
    fields: [
      { k: 'msg', t: 'area', l: 'Message', ph: "Coach's message goes here. Two or three sentences on the week, the effort, or what's next." },
      { k: 'coach', t: 'text', l: 'Coach name', ph: 'Coach Willie' },
      { k: 'role', t: 'text', l: 'Title', ph: 'Head Coach' }
    ],
    opts: [{ k: 'showPhoto', t: 'check', l: 'Coach photo', d: true }] },
  { id: 'announce', name: 'Announcement',
    photo: 'A photo fills the band in the middle.',
    fields: [
      { k: 'label', t: 'select', l: 'Label', o: ['Team news', 'Announcement', 'Tournament', 'Roster', 'Reminder'], d: 'Team news' },
      { k: 'head', t: 'text', l: 'Big headline', ph: 'Big news' },
      { k: 'sub', t: 'text', l: 'One-line headline', ph: 'One-line headline goes here.' },
      { k: 'det', t: 'area', l: 'Details', ph: 'When · Where · Details\nLink in bio for more' },
      { k: 'tag', t: 'text', l: 'Hashtag', ph: '#HTXGA' }
    ],
    opts: [{ k: 'showPhoto', t: 'check', l: 'Photo band', d: true }] },
  { id: 'reel', name: 'Reel cover', tall: true,
    photo: 'Use the best frame from the reel: it fills the whole cover.',
    fields: [
      { k: 'tag', t: 'text', l: 'Tag', ph: 'Winter Cup' },
      { k: 'title', t: 'text', l: 'Title', ph: 'Highlights' },
      { k: 'sub', t: 'text', l: 'Subtitle', ph: 'Every goal from the weekend' }
    ],
    opts: [
      { k: 'showTag', t: 'check', l: 'Tag', d: true },
      { k: 'showTeam', t: 'check', l: 'Team name', d: true }
    ] },
  { id: 'top10', name: 'Top 10 card', tall: true,
    fields: [
      { k: 'rank', t: 'text', l: 'Number', ph: '10', half: true },
      { k: 'kick', t: 'text', l: 'Small line', ph: 'Top 10 plays of the season' },
      { k: 'title', t: 'text', l: 'Play title', ph: 'Play title here' },
      { k: 'who', t: 'text', l: 'Player and opponent', ph: 'Player name #00 · vs Opponent' }
    ],
    opts: [{ k: 'showBand', t: 'check', l: 'Gold band', d: true }] },
  { id: 'goal', name: 'Goal overlay', tall: true, clear: true,
    fields: [
      { k: 'scorer', t: 'text', l: 'Scorer', ph: 'Player name #00' },
      { k: 'assist', t: 'text', l: 'Assist', ph: 'Player name' },
      { k: 'us', t: 'text', l: 'Our short name', ph: 'HTX', half: true },
      { k: 'h', t: 'text', l: 'Our score', ph: '1', half: true },
      { k: 'opp', t: 'text', l: 'Opponent short name', ph: 'OPP', half: true },
      { k: 'a', t: 'text', l: 'Their score', ph: '0', half: true },
      { k: 'min', t: 'text', l: 'Minute', ph: "12'", half: true }
    ],
    opts: [
      { k: 'showScore', t: 'check', l: 'Score box', d: true },
      { k: 'showAssist', t: 'check', l: 'Assist line', d: true }
    ] },
  { id: 'end', name: 'Reel end card', tall: true,
    fields: [
      { k: 'handle', t: 'text', l: 'Instagram handle', ph: '@yourteamhandle' },
      { k: 'next', t: 'text', l: 'Next game', ph: 'Next up: Opponent · Day, Time' }
    ],
    opts: [{ k: 'showNext', t: 'check', l: 'Next game line', d: true }] }
];
const byId = Object.fromEntries(TPL.map(t => [t.id, t]));

/* ---------- state ---------- */
const KEY = 'htxpost.v1';
const clone = o => JSON.parse(JSON.stringify(o));
function blank(t) {
  const d = {};
  for (const f of [...t.fields, ...(t.opts || [])]) d[f.k] = f.t === 'games' ? [G0(), G0(), G0()] : f.t === 'check' ? !!f.d : (f.d ?? '');
  return d;
}
const DEF = { tpl: 'gameday', fmt: 'post', accent: '#c9a24a', team: 'HTX GA 13/14', d: {}, adj: {} };
let S = clone(DEF);
try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.d) S = Object.assign(clone(DEF), s); } catch (e) {}
for (const t of TPL) S.d[t.id] = Object.assign(blank(t), S.d[t.id] || {});
if (!byId[S.tpl]) S.tpl = 'gameday';
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const cur = () => byId[S.tpl];
const V = () => S.d[S.tpl];
const adj = () => (S.adj[S.tpl] ||= { size: 100, px: 0, py: 0 });

/* ---------- images: defaults, saved uploads (IndexedDB) ---------- */
const IMG = {}, LOGO = { club: null, league: null, event: null }, HIDE = { club: false, league: false, event: false }, PH = {};
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const IDB = typeof indexedDB !== 'undefined' ? indexedDB : null;
function idbOpen() { return new Promise((ok, no) => { if (!IDB) return no(); const r = IDB.open('htxpost-images', 1); r.onupgradeneeded = () => r.result.createObjectStore('img'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); }
async function idbDo(mode, fn) { try { const db = await idbOpen(); return await new Promise((ok, no) => { const tx = db.transaction('img', mode); fn(tx.objectStore('img')); tx.oncomplete = () => ok(); tx.onerror = () => no(tx.error); }); } catch (e) {} }
const idbPut = (k, v) => idbDo('readwrite', st => st.put(v, k));
const idbDel = k => idbDo('readwrite', st => st.delete(k));
async function idbAll() { try { const db = await idbOpen(); return await new Promise((ok, no) => { const tx = db.transaction('img', 'readonly'), st = tx.objectStore('img'); const q = st.getAll(), ks = st.getAllKeys(); tx.oncomplete = () => { const o = {}; ks.result.forEach((k, i) => o[k] = q.result[i]); ok(o); }; tx.onerror = () => no(tx.error); }); } catch (e) { return {}; } }
const blobOf = c => new Promise(ok => c.toBlob(ok, 'image/png'));
const urlOf = b => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); });
const blobImg = async b => load(await urlOf(b));
function imgCanvas(im) { const c = document.createElement('canvas'); c.width = im.naturalWidth || im.width; c.height = im.naturalHeight || im.height; c.getContext('2d').drawImage(im, 0, 0); return c; }
const saveHide = () => { try { localStorage.setItem(KEY + '.hide', JSON.stringify(HIDE)); } catch (e) {} };
async function restore() {
  try { const h = JSON.parse(localStorage.getItem(KEY + '.hide') || 'null'); if (h) for (const k in HIDE) HIDE[k] = !!h[k]; } catch (e) {}
  const all = await idbAll();
  try {
    for (const k in LOGO) if (all['logo:' + k]) LOGO[k] = await blobImg(all['logo:' + k]);
    for (const t of TPL) { const p = all['photo:' + t.id]; if (p && p.blob) { const c = imgCanvas(await blobImg(p.blob)); PH[t.id] = Object.assign({ c }, analyse(c)); } }
  } catch (e) {}
}

/* ---------- text ---------- */
const F = { B: s => `900 ${s}px BS, Impact, sans-serif`, I: s => `700 ${s}px IN, Arial, sans-serif`, R: s => `500 ${s}px IN, Arial, sans-serif` };
function wid(t, f, s, tr = 0) { ctx.font = F[f](s); if (!tr) return ctx.measureText(t).width; let w = 0; for (const c of t) w += ctx.measureText(c).width + tr; return t ? w - tr : 0; }
let light = false;
const faint = () => light ? 'rgba(11,11,12,0.3)' : 'rgba(255,255,255,0.32)';
// one line of text; empty values show their placeholder faintly; shrinks to fit o.max
function T(t, x, y, o) {
  let str = (t || '').trim(), col = o.col;
  if (!str) { str = o.ph || ''; col = faint(); }
  if (o.up !== false) str = str.toUpperCase();
  let s = o.s; const trf = (o.tr || 0) / o.s;
  while (o.max && s > 8 && wid(str, o.f, s, trf * s) > o.max) s--;
  const tr = trf * s, w = wid(str, o.f, s, tr);
  let x0 = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
  ctx.font = F[o.f](s); ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  if (!tr) ctx.fillText(str, x0, y); else for (const c of str) { ctx.fillText(c, x0, y); x0 += ctx.measureText(c).width + tr; }
  return { w, s };
}
function split(str, f, s, maxW) {
  ctx.font = F[f](s); const L = [];
  for (const para of str.split('\n')) {
    let line = '';
    for (const w of para.split(/\s+/).filter(Boolean)) { const n = line ? line + ' ' + w : w; if (ctx.measureText(n).width > maxW && line) { L.push(line); line = w; } else line = n; }
    L.push(line);
  }
  return L;
}
// wrapped text block; returns its height
function W(t, x, y, o) {
  let str = (t || '').trim(), col = o.col;
  if (!str) { str = o.ph || ''; col = faint(); }
  if (o.up) str = str.toUpperCase();
  let s = o.s, L = split(str, o.f, s, o.maxW);
  while (s > 10 && (L.length > (o.lines || 99) || L.some(l => wid(l, o.f, s) > o.maxW))) { s -= 2; L = split(str, o.f, s, o.maxW); }
  ctx.font = F[o.f](s); ctx.fillStyle = col; ctx.textBaseline = 'alphabetic';
  L.forEach((l, i) => { const w = ctx.measureText(l).width; ctx.textAlign = 'left'; ctx.fillText(l, o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x, y + i * s * o.lh); });
  return L.length * s * o.lh;
}
const digits = n => (n || '').trim().replace(/^#+\s*/, '');

/* ---------- shapes ---------- */
function band(x, y, w, h, deg) { ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(deg * Math.PI / 180); ctx.fillStyle = S.accent; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.restore(); }
function fadeDown(y, h, to = INK) { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, hexA(to, 0)); g.addColorStop(0.55, hexA(to, 0.88)); g.addColorStop(1, hexA(to, 1)); ctx.fillStyle = g; ctx.fillRect(0, y, cv.width, h); }
function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
function chip(text, x, y, o) { // filled label box, x/y = top-left
  ctx.font = F[o.f || 'I'](o.s); const w = ctx.measureText(text).width + o.pad * 2, h = o.s + o.pad * 1.4;
  if (o.bg !== 'transparent') { ctx.fillStyle = o.bg; ctx.fillRect(x, y, w, h); }
  if (o.line) { ctx.strokeStyle = o.line; ctx.lineWidth = 3; ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3); }
  ctx.fillStyle = o.ink; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(text, x + o.pad, y + h / 2 + o.s * 0.06); ctx.textBaseline = 'alphabetic';
  return w;
}
function contain(im, x, y, w, h) { const s = Math.min(w / im.width, h / im.height); ctx.drawImage(im, x + (w - im.width * s) / 2, y + (h - im.height * s) / 2, im.width * s, im.height * s); }
const logo = k => HIDE[k] ? null : (LOGO[k] || IMG[k] || null);
// the club crest is drawn about a third larger than the league logo, which is centred beside it
const CLUB = 1.6;
function logos(x, y, s, gap = 18) {
  const club = logo('club'), league = logo('league'), cs = Math.round(s * CLUB); let cx = x;
  if (club) { contain(club, cx, y, cs, cs); cx += cs + gap; }
  if (league) { contain(league, cx, y + (club ? (cs - s) / 2 : 0), s, s); cx += s + gap; }
  return cx;
}
function eventBadge(right, y, maxW, maxH) { const im = logo('event'); if (!im) return; const s = Math.min(maxW / im.width, maxH / im.height); ctx.drawImage(im, right - im.width * s, y, im.width * s, im.height * s); }
function outlineNum(n, x, y, size, align, stroke) {
  const o = document.createElement('canvas'); o.width = cv.width; o.height = cv.height; const c = o.getContext('2d');
  c.font = F.B(size); c.textAlign = align; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.strokeStyle = stroke; c.lineWidth = 6; c.strokeText(n, x, y);
  c.globalCompositeOperation = 'destination-out'; c.fillText(n, x, y); ctx.drawImage(o, 0, 0);
}

/* ---------- photos ---------- */
function shapePath(c, shape, x, y, w, h) {
  c.beginPath();
  if (shape === 'circle') c.arc(x + w / 2, y + h / 2, Math.min(w, h) / 2, 0, Math.PI * 2);
  else if (shape === 'arch') c.roundRect(x, y, w, h, [w / 2, w / 2, 24, 24]);
  else c.rect(x, y, w, h);
}
function placeholder(P) {
  const [x, y, w, h] = P.box, cx = x + w / 2; ctx.save();
  shapePath(ctx, P.shape, x, y, w, h); ctx.fillStyle = light ? 'rgba(11,11,12,0.08)' : 'rgba(255,255,255,0.06)'; ctx.fill();
  ctx.setLineDash([14, 12]); ctx.lineWidth = 3; ctx.strokeStyle = light ? 'rgba(11,11,12,0.25)' : 'rgba(255,255,255,0.22)'; ctx.stroke(); ctx.setLineDash([]);
  const u = Math.min(w, h * 0.7); const hr = u * 0.12, hy = y + h * 0.36;
  ctx.fillStyle = light ? 'rgba(11,11,12,0.15)' : 'rgba(255,255,255,0.13)';
  ctx.beginPath(); ctx.arc(cx, hy, hr, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.roundRect(cx - u * 0.26, hy + hr * 1.3, u * 0.52, u * 0.3, [u * 0.22, u * 0.22, 12, 12]); ctx.fill();
  T('ADD A PHOTO', cx, hy + hr * 1.3 + u * 0.3 + 46, { f: 'I', s: Math.max(18, Math.min(26, w / 14)), col: faint(), align: 'center', tr: 3 });
  ctx.restore();
}
function drawPhoto(P) {
  const ph = PH[S.tpl]; if (!ph) { placeholder(P.ph ? Object.assign({}, P, { box: P.ph }) : P); return; }
  const a = adj(), k = a.size / 100;
  if (ph.cut && P.cut) {
    const [sx, sy, sw, sh] = ph.box; let s = P.cut.h / sh; if (P.cut.maxW && sw * s > P.cut.maxW) s = P.cut.maxW / sw; s *= k;
    const w = sw * s, h = sh * s, x = P.cut.cx - w / 2 + a.px, foot = P.cut.foot + a.py;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 20;
    ctx.drawImage(ph.c, sx, sy, sw, sh, x, foot - h, w, h); ctx.restore();
    return;
  }
  const [bx, by, bw, bh] = P.box; const o = document.createElement('canvas'); o.width = bw; o.height = bh; const c = o.getContext('2d');
  const im = ph.c; const s = Math.max(bw / im.width, bh / im.height) * k; const w = im.width * s, h = im.height * s;
  c.drawImage(im, (bw - w) / 2 + a.px, (bh - h) * 0.2 + a.py, w, h);
  c.globalCompositeOperation = 'destination-in';
  if (P.fadeR) { const g = c.createLinearGradient(0, 0, bw, 0); g.addColorStop(0, '#000'); g.addColorStop(0.62, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, bw, bh); }
  if (P.fadeB) { const g = c.createLinearGradient(0, 0, 0, bh); g.addColorStop(0, '#000'); g.addColorStop(P.fadeB, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, bw, bh); }
  shapePath(c, P.shape, 0, 0, bw, bh); c.fillStyle = '#000'; c.fill();
  ctx.drawImage(o, bx, by);
  if (P.ring) { ctx.save(); shapePath(ctx, P.shape, bx, by, bw, bh); ctx.lineWidth = P.ring; ctx.strokeStyle = S.accent; ctx.stroke(); ctx.restore(); }
}
function analyse(c) {
  const s = Math.min(1, 400 / Math.max(c.width, c.height)), w = Math.max(1, Math.round(c.width * s)), h = Math.max(1, Math.round(c.height * s));
  const t = document.createElement('canvas'); t.width = w; t.height = h; const x = t.getContext('2d'); x.drawImage(c, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data; let clear = 0, minX = w, minY = h, maxX = -1, maxY = -1;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const al = d[(j * w + i) * 4 + 3]; if (al < 200) clear++; if (al > 128) { if (i < minX) minX = i; if (i > maxX) maxX = i; if (j < minY) minY = j; if (j > maxY) maxY = j; } }
  const cut = clear / (w * h) > 0.03 && maxX >= 0;
  return cut ? { cut: true, box: [minX / s, minY / s, (maxX - minX + 1) / s, (maxY - minY + 1) / s] } : { cut: false };
}

/* ---------- drawers ---------- */
const D = {};
function teamLine(x, y, s, align = 'left') { T(S.team, x, y, { f: 'I', s, col: S.accent, align, ph: 'Team name', up: false }); }

D.gameday = (W0, H0) => {
  const v = V(), n = v.games.length, num = digits(v.num);
  if (S.fmt === 'post') {
    if (v.showBand) band(-260, 560, 900, 230, -14);
    if (v.showNumber && num) outlineNum(num, 1110, 520, 560, 'right', 'rgba(255,255,255,0.18)');
    drawPhoto({ box: [0, 0, n > 1 ? 540 : 620, 1350], fadeR: true, cut: n > 1 ? { cx: 255, foot: 1300, h: 1150, maxW: 470 } : { cx: 300, foot: 1300, h: 1150, maxW: 600 } });
    const lx = logos(56, 40, 104); teamLine(lx + 4, 40 + 104 * CLUB / 2 + 9, 26);
    eventBadge(1024, 44, 170, 150);
    const R = 1024, cw = 500;
    T([v.top, v.title].filter(s => s.trim()).join(' · '), R, 300, { f: 'I', s: 28, col: S.accent, align: 'right', max: cw, ph: 'GA Winter Showcase · Champions Cup', up: false });
    T('GAME', R, 480, { f: 'B', s: 190, col: WHITE, align: 'right' }); T('DAY', R, 636, { f: 'B', s: 190, col: WHITE, align: 'right' });
    if (n === 1) {
      const g = v.games[0];
      T('vs', R, 760, { f: 'I', s: 28, col: '#bdbdbd', align: 'right', up: false });
      T(g.opp, R, 870, { f: 'B', s: 120, col: WHITE, align: 'right', max: cw, ph: 'Opponent' });
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(R - cw, 905, cw, 2);
      T([g.dow, g.mon, g.day].filter(s => s.trim()).join(' '), R, 990, { f: 'B', s: 72, col: S.accent, align: 'right', max: cw, ph: 'Day Month 00' });
      T(g.time, R, 1060, { f: 'B', s: 72, col: S.accent, align: 'right', max: cw, ph: 'Time' });
      T([g.field, v.venue].filter(s => s.trim()).join(' · '), R, 1110, { f: 'R', s: 28, col: '#e6e6e6', align: 'right', max: cw, ph: 'Field · Venue', up: false });
    } else {
      const top = 700, rh = Math.min(150, 560 / n), k = rh / 150, L = R - cw;
      v.games.forEach((g, i) => {
        const y = top + i * rh; ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(L, y, cw, 2);
        T([g.dow, g.mon].filter(s => s.trim()).join(' · '), L, y + 40 * k, { f: 'I', s: 20 * k, col: S.accent, tr: 2, ph: 'Day · Mon', max: 100 * k });
        T(g.day, L - 2, y + rh - 22 * k, { f: 'B', s: 84 * k, col: WHITE, ph: '00' });
        T(g.opp.trim() ? 'vs ' + g.opp : '', L + 110 * k, y + rh * 0.56, { f: 'B', s: 54 * k, col: WHITE, max: cw - 110 * k, ph: 'vs Opponent' });
        T([g.time, g.field].filter(s => s.trim()).join(' · '), L + 110 * k, y + rh * 0.56 + 40 * k, { f: 'I', s: 21 * k, col: S.accent, max: cw - 110 * k, ph: 'Time · Field' });
      });
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(L, top + n * rh, cw, 2);
      T(v.venue, R, top + n * rh + 50, { f: 'I', s: 22, col: WHITE, align: 'right', max: cw, ph: 'Venue · City', up: false });
    }
  } else {
    if (v.showBand) band(-260, 600, 820, 200, -14);
    drawPhoto({ box: [0, 310, 560, 890], fadeR: true, fadeB: 0.85, cut: { cx: 290, foot: 1190, h: 860, maxW: 520 } });
    logos(56, 110, 112); eventBadge(1024, 110, 170, 170);
    const R = 1024, cw = 560;
    T(v.top, R, 370, { f: 'I', s: 28, col: S.accent, align: 'right', max: cw, ph: 'GA Winter Showcase', up: false });
    W(v.title, R, 470, { f: 'B', s: 110, lh: 0.86, col: WHITE, align: 'right', maxW: cw, lines: 2, ph: 'Champions Cup', up: true });
    T(v.name, R, 1010, { f: 'B', s: 150, col: WHITE, align: 'right', max: cw, ph: 'Player name' });
    T([num ? '#' + num : '', S.team].filter(Boolean).join(' · '), R, 1055, { f: 'I', s: 30, col: S.accent, align: 'right', max: cw, up: false, ph: '#00 · Team' });
    const tight = n >= 4, rh = tight ? 118 : 146, ns = tight ? 76 : 96, os = tight ? 60 : 72, L = 56, Rr = 1024, top = 1200;
    v.games.forEach((g, i) => {
      const y = top + i * rh; ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(L, y, Rr - L, 2);
      T([g.dow, g.mon].filter(s => s.trim()).join(' · '), L, y + 34, { f: 'I', s: 24, col: S.accent, ph: 'Day · Mon', up: false, max: 160 });
      T(g.day, L - 2, y + rh - 18, { f: 'B', s: ns, col: WHITE, ph: '00' });
      T(g.opp.trim() ? 'vs ' + g.opp : '', L + 174, y + rh * 0.55, { f: 'B', s: os, col: WHITE, max: Rr - L - 174, ph: 'vs Opponent' });
      T([g.time, g.field].filter(s => s.trim()).join(' · '), L + 174, y + rh * 0.55 + 40, { f: 'I', s: 28, col: S.accent, max: Rr - L - 174, ph: 'Time · Field', up: false });
    });
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(L, top + n * rh, Rr - L, 2);
    T(v.venue, L, top + n * rh + 48, { f: 'I', s: 26, col: '#cfcfcf', max: Rr - L, ph: 'Venue · City', up: false });
  }
};

D.result = () => {
  const v = V();
  drawPhoto({ box: [0, 0, 1080, 860], fadeB: 0.65, cut: { cx: 540, foot: 860, h: 800, maxW: 1000 } });
  fadeDown(560, 300);
  logos(56, 44, 104);
  const r = T('FULL TIME', 56, 830, { f: 'B', s: 150, col: WHITE });
  if (v.outcome !== 'None') {
    const look = { Win: [S.accent, INK, S.accent], Draw: [WHITE, INK, WHITE], Loss: ['transparent', WHITE, WHITE] }[v.outcome];
    chip(v.outcome.toUpperCase(), 56 + r.w + 24, 830 - 78, { f: 'B', s: 56, pad: 20, bg: look[0], ink: look[1], line: look[2] });
  }
  T(v.event, 56, 880, { f: 'I', s: 28, col: S.accent, max: 968, ph: 'Event name', up: false });
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(56, 930, 968, 2); ctx.fillRect(56, 1150, 968, 2);
  const score = `${v.h.trim() || '0'} – ${v.a.trim() || '0'}`;
  const sc = T(score, 540, 1105, { f: 'B', s: 180, col: (v.h.trim() || v.a.trim()) ? S.accent : faint(), align: 'center' });
  const side = (968 - sc.w) / 2 - 30;
  W(v.us, 56, 1030, { f: 'B', s: 72, lh: 0.95, col: WHITE, maxW: side, lines: 2, ph: 'HTX GA', up: true });
  W(v.opp, 1024, 1030, { f: 'B', s: 72, lh: 0.95, col: WHITE, maxW: side, lines: 2, ph: 'Opponent', up: true, align: 'right' });
  if (v.showScorers) {
    T(v.scorers, 56, 1230, { f: 'R', s: 28, col: '#e6e6e6', max: 560, ph: "Goals: Player 12' · Player 58'", up: false });
    T(v.next, 1024, 1230, { f: 'I', s: 28, col: S.accent, align: 'right', max: 380, ph: 'Next: Day, Time', up: false });
  }
};

D.birthday = () => {
  const v = V(), num = digits(v.num);
  if (v.showGlow) { const g = ctx.createRadialGradient(540, 600, 0, 540, 600, 450); g.addColorStop(0, hexA(S.accent, 0.38)); g.addColorStop(1, hexA(S.accent, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1350); }
  const bn = num || '00';
  ctx.font = F.B(840); ctx.textAlign = 'center'; ctx.fillStyle = num ? S.accent : hexA(S.accent, 0.35); ctx.fillText(bn, 540, 840);
  outlineNum(bn, 554, 854, 840, 'center', 'rgba(255,255,255,0.25)');
  if (v.showConfetti) for (const [x, y, w, c, r] of [[70, 300, 50, 1, 30], [150, 520, 36, 0, -25], [60, 760, 56, 1, 65], [960, 280, 52, 0, -35], [1000, 500, 40, 1, 20], [930, 740, 60, 0, 70], [250, 190, 34, 0, -50], [800, 180, 44, 1, 40], [110, 950, 40, 0, 10], [980, 930, 46, 1, -55]]) {
    ctx.save(); ctx.translate(x + w / 2, y + 6); ctx.rotate(r * Math.PI / 180); ctx.fillStyle = c ? S.accent : WHITE; ctx.beginPath(); ctx.roundRect(-w / 2, -6, w, 12, 2); ctx.fill(); ctx.restore();
  }
  drawPhoto({ box: [240, 190, 600, 720], shape: 'arch', cut: { cx: 540, foot: 1350, h: 1100, maxW: 900 } });
  fadeDown(830, 520);
  logos(56, 36, 96, 16); teamLine(1024, 98, 26, 'right');
  T(v.belated ? 'HAPPY BELATED' : 'HAPPY', 540, 1058, { f: 'B', s: 64, col: S.accent, align: 'center', tr: 6 });
  T('BIRTHDAY', 540, 1222, { f: 'B', s: 196, col: WHITE, align: 'center', max: 968 });
  // name · number line, centred as a whole
  const nm = (v.name.trim() || 'Player name').toUpperCase(), nb = '#' + (num || '00');
  const w1 = wid(nm, 'I', 34, 3), w2 = wid(nb, 'I', 34, 3), tot = w1 + 46 + w2, x0 = 540 - tot / 2;
  T(v.name, x0, 1288, { f: 'I', s: 34, col: WHITE, tr: 3, ph: 'Player name' });
  ctx.fillStyle = S.accent; ctx.beginPath(); ctx.arc(x0 + w1 + 23, 1276, 5, 0, 7); ctx.fill();
  T(num ? nb : '', x0 + w1 + 46, 1288, { f: 'I', s: 34, col: S.accent, tr: 3, ph: '#00' });
};

D.spotlight = () => {
  const v = V(), num = digits(v.num), X = 690, cw = 334;
  drawPhoto({ box: [0, 0, 620, 1350], cut: { cx: 310, foot: 1350, h: 1250, maxW: 600 } });
  ctx.fillStyle = S.accent; ctx.fillRect(600, 0, 40, 1350);
  logos(X, 44, 88, 14); teamLine(X, 44 + 88 * CLUB + 38, 24);
  T('Player spotlight', X, 290, { f: 'I', s: 30, col: S.accent, up: false });
  const nh = W(v.name, X, 410, { f: 'B', s: 112, lh: 0.86, col: WHITE, maxW: cw, lines: 2, ph: 'Player name', up: true });
  let y = 410 + nh - 20;
  T([num ? '#' + num : '', v.pos].filter(s => s.trim()).join(' · '), X, y + 40, { f: 'B', s: 56, col: S.accent, max: cw, ph: '#00 · Position' });
  y += 90;
  const stats = +v.stats;
  for (let i = 1; i <= 2; i++) {
    if (i > stats) break;
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(X, y, cw, 2);
    T(v['s' + i], X, y + 112, { f: 'B', s: 110, col: WHITE, ph: '0' });
    T(v['s' + i + 'l'], X, y + 150, { f: 'R', s: 26, col: '#cfcfcf', max: cw, ph: i === 1 ? 'Goals this season' : 'Assists this season', up: false });
    y += 175;
  }
  if (v.showAccolade) { ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(X, y, cw, 2); W(v.acc, X, y + 52, { f: 'I', s: 30, lh: 1.3, col: WHITE, maxW: cw, lines: Math.max(2, Math.floor((1300 - y) / 40)), ph: 'Player of the Match, a call-up or a milestone.' }); }
};

D.coach = () => {
  const v = V();
  ctx.fillStyle = '#f4f2ee'; ctx.fillRect(0, 0, 1080, 1350); ctx.fillStyle = INK; ctx.fillRect(0, 0, 1080, 300);
  const im = logo('club'); let tx = 56; if (im) { contain(im, 50, 30, 160, 160); tx = 236; }
  light = false; T('From the coach', tx, 118, { f: 'B', s: 64, col: WHITE }); teamLine(tx, 156, 26);
  light = true;
  if (v.showPhoto) drawPhoto({ box: [700, 150, 320, 320], shape: 'circle', ring: 10 });
  T('“', 50, 560, { f: 'B', s: 340, col: S.accent === '#ffffff' ? '#b38b32' : S.accent, up: false });
  W(v.msg, 80, 640, { f: 'I', s: 54, lh: 1.22, col: INK, maxW: 920, lines: 6, ph: "Coach's message goes here. Two or three sentences on the week, the effort, or what's next." });
  ctx.fillStyle = S.accent === '#ffffff' ? '#b38b32' : S.accent; ctx.fillRect(80, 1180, 80, 6);
  T(v.coach, 184, 1205, { f: 'B', s: 64, col: INK, max: 820, ph: 'Coach Willie' });
  T([v.role.trim() || '', S.team].filter(Boolean).join(' · '), 184, 1250, { f: 'R', s: 28, col: '#555', max: 820, up: false, ph: 'Head Coach · Team' });
};

D.announce = () => {
  const v = V();
  logos(56, 44, 100);
  const lab = (v.label || 'Team news'); ctx.font = F.I(26); const lw = ctx.measureText(lab).width + 44;
  chip(lab, 1024 - lw, 62, { f: 'I', s: 26, pad: 22, bg: S.accent, ink: INK });
  const hh = W(v.head, 56, 390, { f: 'B', s: 170, lh: 0.84, col: WHITE, maxW: 968, lines: 2, ph: 'Big news', up: true });
  W(v.sub, 56, 390 + hh + 10, { f: 'I', s: 40, lh: 1.25, col: WHITE, maxW: 900, lines: 2, ph: 'One-line headline goes here.' });
  if (v.showPhoto) drawPhoto({ box: [0, 760, 1080, 420], cut: { cx: 540, foot: 1180, h: 420, maxW: 1080 } });
  ctx.fillStyle = S.accent; ctx.fillRect(0, 1180, 1080, 170);
  const old = light; light = true;
  W(v.det, 56, 1252, { f: 'R', s: 28, lh: 1.35, col: INK, maxW: 640, lines: 2, ph: 'When · Where · Details\nLink in bio for more' });
  T(v.tag, 1024, 1285, { f: 'B', s: 56, col: INK, align: 'right', max: 320, ph: '#HTXGA', up: false });
  light = old;
};

D.reel = () => {
  const v = V();
  drawPhoto({ box: [0, 0, 1080, 1920], ph: [240, 300, 600, 640], cut: { cx: 540, foot: 1920, h: 1500, maxW: 1080 } });
  fadeDown(1000, 920);
  logos(56, 110, 112);
  let y = 1080;
  if (v.showTag) { const t = (v.tag.trim() || 'Winter Cup'); chip(t, 56, y, { f: 'I', s: 30, pad: 22, bg: v.tag.trim() ? S.accent : hexA(S.accent, 0.4), ink: INK }); y += 70; }
  T(v.title, 56, y + 170, { f: 'B', s: 196, col: WHITE, max: 968, ph: 'Highlights' });
  T(v.sub, 56, y + 240, { f: 'I', s: 40, col: WHITE, max: 968, ph: 'Every goal from the weekend', up: false });
  if (v.showTeam) T(S.team, 56, 1610, { f: 'B', s: 54, col: S.accent, max: 968, ph: 'Team name' });
};

D.top10 = () => {
  const v = V();
  if (v.showBand) band(-300, 820, 1700, 300, -14);
  logos(56, 110, 112);
  T(v.kick, 56, 360, { f: 'I', s: 40, col: S.accent, max: 968, ph: 'Top 10 plays of the season', up: false });
  T(v.rank, 30, 1000, { f: 'B', s: 760, col: v.rank.trim() ? WHITE : 'rgba(255,255,255,0.35)', ph: '10' });
  const h = W(v.title, 56, 1360, { f: 'B', s: 120, lh: 0.88, col: WHITE, maxW: 968, lines: 2, ph: 'Play title here', up: true });
  T(v.who, 56, 1360 + h + 20, { f: 'I', s: 40, col: S.accent, max: 968, ph: 'Player name #00 · vs Opponent', up: false });
};

D.goal = () => {
  const v = V();
  if (v.showScore) {
    let x = 56; const y = 240, h = 80;
    const im = logo('club'); ctx.font = F.B(52);
    const left = `${(v.us.trim() || 'HTX').toUpperCase()} ${v.h.trim() || '1'}`, mid = `${v.a.trim() || '0'} ${(v.opp.trim() || 'OPP').toUpperCase()}`, mn = v.min.trim() || "12'";
    const lw = ctx.measureText(left).width + (im ? 64 : 0) + 44;
    ctx.fillStyle = INK; ctx.fillRect(x, y, lw, h); if (im) contain(im, x + 18, y + 14, 52, 52);
    ctx.fillStyle = WHITE; ctx.textBaseline = 'middle'; ctx.fillText(left, x + (im ? 82 : 22), y + h / 2 + 3); x += lw;
    const mw = ctx.measureText(mid).width + 44; ctx.fillStyle = S.accent; ctx.fillRect(x, y, mw, h); ctx.fillStyle = INK; ctx.fillText(mid, x + 22, y + h / 2 + 3); x += mw;
    ctx.font = F.I(30); const nw = ctx.measureText(mn).width + 36; ctx.fillStyle = INK; ctx.fillRect(x, y, nw, h); ctx.fillStyle = WHITE; ctx.fillText(mn, x + 18, y + h / 2 + 2);
    ctx.textBaseline = 'alphabetic';
  }
  const y0 = 1330;
  ctx.font = F.B(180); const gw = ctx.measureText('GOAL').width + 60; ctx.fillStyle = S.accent; ctx.fillRect(56, y0, gw, 170);
  ctx.fillStyle = INK; ctx.fillText('GOAL', 86, y0 + 160);
  ctx.font = F.B(72); const sc = (v.scorer.trim() || 'Player name #00').toUpperCase(); const sw = ctx.measureText(sc).width + 60;
  ctx.fillStyle = INK; ctx.fillRect(56, y0 + 170, Math.min(968, sw), 102); T(v.scorer, 86, y0 + 248, { f: 'B', s: 72, col: WHITE, max: 908, ph: 'Player name #00' });
  if (v.showAssist) { ctx.font = F.I(30); const at = 'Assist: ' + (v.assist.trim() || 'Player name'); const aw = ctx.measureText(at).width + 60; ctx.fillStyle = INK; ctx.fillRect(56, y0 + 272, aw, 56); ctx.fillStyle = v.assist.trim() ? S.accent : faint(); ctx.fillText(at, 86, y0 + 312); }
};

D.end = () => {
  const v = V();
  const c = logo('club'), l = logo('league'), cs = 340, ls = 210, gap = 36, tw = (c ? cs : 0) + (l ? ls : 0) + (c && l ? gap : 0);
  let ex = 540 - tw / 2; if (c) { contain(c, ex, 520, cs, cs); ex += cs + gap; } if (l) contain(l, ex, 520 + (c ? (cs - ls) / 2 : 0), ls, ls);
  W(S.team, 540, 990, { f: 'B', s: 180, lh: 0.82, col: WHITE, maxW: 968, lines: 2, ph: 'Team name', up: true, align: 'center' });
  ctx.fillStyle = S.accent; ctx.fillRect(470, 1200, 140, 8);
  T('Follow the journey', 540, 1290, { f: 'I', s: 44, col: WHITE, align: 'center', up: false });
  T(v.handle, 540, 1390, { f: 'B', s: 72, col: S.accent, align: 'center', max: 968, ph: '@yourteamhandle', up: false });
  if (v.showNext) T(v.next, 540, 1460, { f: 'R', s: 32, col: '#cfcfcf', align: 'center', max: 968, ph: 'Next up: Opponent · Day, Time', up: false });
};

/* ---------- render ---------- */
function size() { const t = cur(); return t.fmt ? (S.fmt === 'story' ? [1080, 1920] : [1080, 1350]) : t.tall ? [1080, 1920] : [1080, 1350]; }
function draw() {
  const [w, h] = size(); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const t = cur(); light = !!t.light;
  ctx.clearRect(0, 0, w, h);
  if (!t.clear) { ctx.fillStyle = t.light ? '#f4f2ee' : INK; ctx.fillRect(0, 0, w, h); }
  D[t.id](w, h);
}
let raf = 0, timer = 0, url = '', lastBlob = null;
function schedule() { out.classList.remove('on'); if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); clearTimeout(timer); timer = setTimeout(exportImg, 350); }
function exportImg() {
  if (raf) { cancelAnimationFrame(raf); raf = 0; draw(); }
  cv.toBlob(b => { if (!b) return; const u = URL.createObjectURL(b); out.onload = () => { out.classList.add('on'); if (url) URL.revokeObjectURL(url); url = u; }; out.src = u; lastBlob = b; }, 'image/png');
}

/* ---------- form ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const msg = t => { $('msg').textContent = t; };
function fieldHtml(f) {
  const v = V()[f.k];
  if (f.t === 'text') return `<label>${esc(f.l)}<input type="text" id="f_${f.k}" data-k="${f.k}" placeholder="${esc(f.ph || '')}" value="${esc(v)}" autocomplete="off"></label>`;
  if (f.t === 'area') return `<label>${esc(f.l)}<textarea id="f_${f.k}" data-k="${f.k}" placeholder="${esc(f.ph || '')}">${esc(v)}</textarea></label>`;
  if (f.t === 'select') return `<label>${esc(f.l)}<select id="f_${f.k}" data-k="${f.k}">${f.o.map(o => `<option${o === v ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
  if (f.t === 'check') return `<label class="check"><input type="checkbox" id="f_${f.k}" data-k="${f.k}"${v ? ' checked' : ''}>${esc(f.l)}</label>`;
  if (f.t === 'games') return `<div id="games"></div><div class="btns"><button class="ghost" id="addGame" type="button">Add a game</button></div>`;
  return '';
}
function renderFields() {
  const t = cur(); $('tplTitle').textContent = t.name;
  const groups = []; let half = [];
  for (const f of t.fields) { if (f.half) { half.push(f); if (half.length === 2) { groups.push(`<div class="row">${half.map(fieldHtml).join('')}</div>`); half = []; } } else { if (half.length) { groups.push(`<div class="row">${half.map(fieldHtml).join('')}</div>`); half = []; } groups.push(fieldHtml(f)); } }
  if (half.length) groups.push(`<div class="row">${half.map(fieldHtml).join('')}</div>`);
  if (t.opts && t.opts.length) groups.push(`<div class="opts"><p class="sub">Options</p>${t.opts.map(fieldHtml).join('')}</div>`);
  $('fields').innerHTML = groups.join('');
  $('fields').querySelectorAll('[data-k]').forEach(el => {
    const ev = el.type === 'checkbox' || el.tagName === 'SELECT' ? 'onchange' : 'oninput';
    el[ev] = () => { V()[el.dataset.k] = el.type === 'checkbox' ? el.checked : el.value; store(); schedule(); };
  });
  if ($('games')) renderGames();
}
const GF = [['dow', 'Day', 'Mon'], ['mon', 'Month', 'Dec'], ['day', 'Date', '7']];
function renderGames() {
  const g = V().games;
  $('games').innerHTML = g.map((G, i) => `<div class="game"><h3>Game ${i + 1}</h3>
  <div class="r3">${GF.map(([k, l, h]) => `<label>${l}<input type="text" id="g${i}_${k}" data-g="${i}" data-f="${k}" placeholder="${h}" value="${esc(G[k] || '')}" autocomplete="off"></label>`).join('')}</div>
  <label>Opponent<input type="text" id="g${i}_opp" data-g="${i}" data-f="opp" placeholder="Opponent" value="${esc(G.opp || '')}" autocomplete="off"></label>
  <div class="row"><label>Time<input type="text" id="g${i}_time" data-g="${i}" data-f="time" placeholder="9:55 AM" value="${esc(G.time || '')}" autocomplete="off"></label>
  <label>Field<input type="text" id="g${i}_field" data-g="${i}" data-f="field" placeholder="Field 22" value="${esc(G.field || '')}" autocomplete="off"></label></div>
  ${g.length > 1 ? `<div class="btns"><button class="ghost" type="button" data-rm="${i}">Remove game ${i + 1}</button></div>` : ''}</div>`).join('');
  $('games').querySelectorAll('input[data-g]').forEach(el => el.oninput = () => { V().games[+el.dataset.g][el.dataset.f] = el.value; store(); schedule(); });
  $('games').querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { V().games.splice(+b.dataset.rm, 1); store(); renderGames(); schedule(); });
  $('addGame').hidden = g.length >= 4;
  $('addGame').onclick = () => { const gg = V().games; if (gg.length < 4) { gg.push(Object.assign(G0(), { mon: (gg[gg.length - 1] || {}).mon || '' })); store(); renderGames(); schedule(); } };
}
function renderPicker() {
  $('picker').innerHTML = TPL.map(t => `<button type="button" data-t="${t.id}" class="${t.id === S.tpl ? 'on' : ''}" aria-pressed="${t.id === S.tpl}">${esc(t.name)}</button>`).join('');
  $('picker').querySelectorAll('button').forEach(b => b.onclick = () => { S.tpl = b.dataset.t; store(); renderAll(); });
}
function renderPhoto() {
  const t = cur(); $('photoSec').hidden = !t.photo; if (!t.photo) return;
  $('photoNote').textContent = t.photo; const has = !!PH[S.tpl];
  $('adj').hidden = !has; $('clrPhoto').hidden = !has; $('addPhoto').textContent = has ? 'Change photo' : 'Add photo';
  const a = adj(); $('pSize').value = a.size; $('pX').value = a.px; $('pY').value = a.py;
}
function renderSw() {
  $('sw').innerHTML = ACCENTS.map(a => `<button type="button" data-c="${a.c}" class="${S.accent === a.c ? 'on' : ''}" aria-label="${a.n}" title="${a.n}" style="background:${a.c}"></button>`).join('');
  $('sw').querySelectorAll('button').forEach(b => b.onclick = () => { S.accent = b.dataset.c; $('accentPick').value = S.accent; store(); renderSw(); schedule(); });
  $('accentPick').value = S.accent;
}
const LN = { club: 'Club logo', league: 'League logo', event: 'Tournament badge (game day)' };
let logoKey = 'club';
function renderLogos() {
  $('logos').innerHTML = Object.keys(LN).map(k => {
    const im = LOGO[k] || IMG[k], src = HIDE[k] ? '' : (im || {}).src || '';
    return `<div class="logo"><div class="th" style="${src ? `background-image:url(${src})` : ''}">${src ? '' : (HIDE[k] ? 'Hidden' : 'None')}</div><span class="nm">${LN[k]}</span>
    <button class="ghost" type="button" data-lc="${k}">${im ? 'Change' : 'Add'}</button>
    ${im ? `<button class="ghost" type="button" data-lh="${k}">${HIDE[k] ? 'Show' : 'Hide'}</button>` : ''}
    ${LOGO[k] && IMG[k] ? `<button class="ghost" type="button" data-ld="${k}">Use default</button>` : LOGO[k] ? `<button class="ghost" type="button" data-ld="${k}">Remove</button>` : ''}</div>`;
  }).join('');
  $('logos').querySelectorAll('[data-lc]').forEach(b => b.onclick = () => { logoKey = b.dataset.lc; $('logoIn').click(); });
  $('logos').querySelectorAll('[data-lh]').forEach(b => b.onclick = () => { const k = b.dataset.lh; HIDE[k] = !HIDE[k]; saveHide(); renderLogos(); schedule(); });
  $('logos').querySelectorAll('[data-ld]').forEach(b => b.onclick = () => { const k = b.dataset.ld; LOGO[k] = null; idbDel('logo:' + k); renderLogos(); schedule(); });
}
function renderFmt() {
  const t = cur(); $('fmtSeg').hidden = !t.fmt;
  $('fPost').classList.toggle('on', S.fmt === 'post'); $('fStory').classList.toggle('on', S.fmt === 'story');
  const [, h] = size(); frame.classList.toggle('tall', h > 1350); frame.classList.toggle('clear', !!t.clear);
}
function renderAll() { renderPicker(); renderFields(); renderPhoto(); renderFmt(); schedule(); }

/* ---------- inputs ---------- */
async function readImg(file, max) {
  const u = URL.createObjectURL(file);
  try { const im = await load(u); const s = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)); const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c; }
  finally { URL.revokeObjectURL(u); }
}
const canvasImg = c => load(c.toDataURL('image/png'));
$('addPhoto').onclick = () => $('photoIn').click();
$('photoIn').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; msg('Reading photo…');
  try {
    const c = await readImg(f, 2000); PH[S.tpl] = Object.assign({ c }, analyse(c)); S.adj[S.tpl] = { size: 100, px: 0, py: 0 }; store();
    idbPut('photo:' + S.tpl, { blob: await blobOf(c) }); renderPhoto();
    msg(PH[S.tpl].cut ? 'Cut-out photo placed.' : 'Photo placed. Use the sliders to frame it.'); schedule();
  } catch (err) { msg('That photo could not be opened. Try a JPG or PNG.'); }
};
$('clrPhoto').onclick = () => { delete PH[S.tpl]; idbDel('photo:' + S.tpl); renderPhoto(); msg(''); schedule(); };
for (const [id, k] of [['pSize', 'size'], ['pX', 'px'], ['pY', 'py']]) $(id).oninput = () => { adj()[k] = +$(id).value; store(); schedule(); };
$('pReset').onclick = () => { S.adj[S.tpl] = { size: 100, px: 0, py: 0 }; store(); renderPhoto(); schedule(); };
$('logoIn').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { const c = await readImg(f, 800); LOGO[logoKey] = await canvasImg(c); HIDE[logoKey] = false; idbPut('logo:' + logoKey, await blobOf(c)); saveHide(); renderLogos(); schedule(); }
  catch (err) { msg('That logo could not be opened. Try a PNG or JPG.'); }
};
$('accentPick').oninput = () => { S.accent = $('accentPick').value; store(); renderSw(); schedule(); };
$('team').value = S.team; $('team').oninput = () => { S.team = $('team').value; store(); schedule(); };
$('fPost').onclick = () => { S.fmt = 'post'; store(); renderFmt(); schedule(); };
$('fStory').onclick = () => { S.fmt = 'story'; store(); renderFmt(); schedule(); };
$('resetTpl').onclick = () => { S.d[S.tpl] = blank(cur()); delete S.adj[S.tpl]; delete PH[S.tpl]; idbDel('photo:' + S.tpl); store(); renderAll(); msg('Template cleared.'); };
$('resetAll').onclick = async () => {
  const keepFmt = S.tpl; S = clone(DEF); S.tpl = keepFmt; for (const t of TPL) S.d[t.id] = blank(t);
  for (const k in PH) delete PH[k]; for (const k in LOGO) { LOGO[k] = null; HIDE[k] = false; }
  await idbDo('readwrite', st => st.clear()); saveHide(); store(); $('team').value = S.team; renderSw(); renderLogos(); renderAll(); msg('Everything cleared.');
};

/* ---------- save ---------- */
const fname = () => { const v = V(); const who = (v.name || v.coach || v.scorer || cur().name).trim().replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'post'; return `htx-${S.tpl}-${who}.png`.toLowerCase(); };
function freshBlob() {
  if (raf) { cancelAnimationFrame(raf); raf = 0; } clearTimeout(timer); draw();
  try { const d = cv.toDataURL('image/png'), bin = atob(d.slice(d.indexOf(',') + 1)), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); lastBlob = new Blob([a], { type: 'image/png' }); } catch (e) {}
  return lastBlob;
}
function download(blob) { const a = document.createElement('a'); const u = URL.createObjectURL(blob); a.href = u; a.download = fname(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); msg('Saved. If nothing downloaded, press and hold the picture to save it.'); }
$('save').onclick = () => {
  const blob = freshBlob(); if (!blob) { msg('One moment, the picture is still drawing.'); return; }
  const file = new File([blob], fname(), { type: 'image/png' });
  let can = false; try { can = !!(navigator.canShare && navigator.share && navigator.canShare({ files: [file] })); } catch (e) {}
  if (!can) { download(blob); return; }
  navigator.share({ files: [file] }).then(() => msg('')).catch(err => { if (err && err.name === 'AbortError') { msg(''); return; } download(blob); });
};

/* ---------- start ---------- */
renderSw(); renderAll();
Promise.all([
  document.fonts.load(F.B(50)), document.fonts.load(F.I(20)), document.fonts.load(F.R(20)), restore(),
  load('assets/htx-logo.png').then(i => { IMG.club = i; }).catch(() => {}),
  load('assets/ga-logo.png').then(i => { IMG.league = i; }).catch(() => {})
]).finally(() => { renderLogos(); renderPhoto(); schedule(); });
}
