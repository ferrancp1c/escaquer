'use strict';
/* Escaquer — diari de pelis, sèries i llibres. Funciona sense connexió i es sincronitza amb Google Sheets. */

// ---------- Constants ----------
const KEY_ITEMS = 'escaquer.items';
const KEY_CFG = 'escaquer.config';
const MESOS = ['gener','febrer','març','abril','maig','juny','juliol','agost','setembre','octubre','novembre','desembre'];
const MESOS_C = ['gen','feb','març','abr','maig','juny','jul','ag','set','oct','nov','des'];
const TIPUS = { peli: 'Peli', serie: 'Sèrie', llibre: 'Llibre' };
const TIPUS_PL = { peli: 'Pelis', serie: 'Sèries', llibre: 'Llibres' };
const ON = {
  peli: ['Cine', 'Netflix', 'HBO Max', 'Disney+', 'Filmin', 'Prime Video', 'Movistar+'],
  serie: ['Netflix', 'HBO Max', 'Disney+', 'Prime Video', 'Movistar+', 'Filmin'],
};
const PERSONA = { peli: 'Director/a', serie: 'Creador/a', llibre: 'Escriptor/a' };
const STAR = 'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z';

const IC = {
  plus: (c = 'currentColor', w = 24) => `<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`,
  close: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  back: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  prev: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  check: (c = 'currentColor', w = 20) => `<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`,
  pen: (w = 20) => `<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/></svg>`,
  bin: (w = 20) => `<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>`,
  search: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  gear: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
};

// ---------- Estat ----------
let items = load(KEY_ITEMS, []);
let cfg = Object.assign({ url: '', key: '', user: '', since: 0, lastSync: 0, syncError: '' }, load(KEY_CFG, {}));
const now0 = new Date();
const S = {
  tab: 'diari', filter: 'tot', q: '',
  resum: { mode: 'any', year: now0.getFullYear(), month: now0.getMonth() },
  layer: null,   // {kind:'detail'|'form'|'psheet'|'pform'|'confirm'|'settings', ...}
  stack: [],
  syncing: false,
};

function load(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } }
function save() {
  try { localStorage.setItem(KEY_ITEMS, JSON.stringify(items)); localStorage.setItem(KEY_CFG, JSON.stringify(cfg)); }
  catch (e) { toast('No s\'ha pogut guardar al mòbil'); }
}

// ---------- Utilitats ----------
const $ = (sel, el = document) => el.querySelector(sel);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const pad = n => String(n).padStart(2, '0');
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const parseISO = s => { const [y, m, d] = (s || '').split('-').map(Number); return { y, m: m - 1, d }; };
const de = mes => (/^[aeiouàèéíòóú]/i.test(mes) ? "d'" : 'de ') + mes;
function shortDate(s) { const { y, m, d } = parseISO(s); if (!y) return ''; return `${d} ${MESOS_C[m]}${y !== new Date().getFullYear() ? ' ' + y : ''}`; }
function longDate(s) { const { y, m, d } = parseISO(s); if (!y) return ''; return `${d} ${de(MESOS[m])} ${y}`; }
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const fmtRating = r => (Math.round(r * 10) / 10).toLocaleString('ca-ES', { minimumFractionDigits: r % 1 ? 1 : 0, maximumFractionDigits: 1 });
const live = () => items.filter(i => !i.deleted);
const mine = i => !cfg.user || (i.owner || '') === cfg.user;
const owners = () => [...new Set(items.filter(i => !i.deleted && i.owner).map(i => i.owner))].sort((a, b) => a.localeCompare(b));
const diari = () => live().filter(i => i.list === 'diari' && mine(i));
const pendents = () => live().filter(i => i.list === 'pendent' && mine(i));
const byId = id => items.find(i => i.id === id);
const agree = (t, fem, masc) => (t === 'llibre' ? masc : fem);
const seasonsText = s => {
  if (!s || !s.length) return '';
  const a = [...s].sort((x, y) => x - y);
  const runs = []; let st = a[0], pr = a[0];
  for (let i = 1; i <= a.length; i++) {
    if (a[i] === pr + 1) { pr = a[i]; continue; }
    runs.push(st === pr ? `T${st}` : `T${st}–T${pr}`); st = pr = a[i];
  }
  return runs.join(', ');
};
const displayTitle = i => i.type === 'serie' && i.seasons && i.seasons.length ? `${i.title} · ${seasonsText(i.seasons)}` : i.title;

function stars(r, size = 20, opts = {}) {
  const fill = opts.fill || 'var(--roig-viu)';
  const stroke = opts.stroke || 'var(--roig)';
  let out = '';
  for (let i = 1; i <= 5; i++) {
    const full = r >= i, half = !full && r >= i - 0.5;
    out += `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" style="display:block">` +
      `<path d="${STAR}" fill="${full ? fill : 'transparent'}"/>` +
      (half ? `<path d="${STAR}" fill="${fill}" clip-path="url(#half)"/>` : '') +
      `<path d="${STAR}" fill="none" stroke="${opts.outline || stroke}" stroke-width="${opts.sw || 1.8}" stroke-linejoin="round"/></svg>`;
  }
  const label = r ? `${fmtRating(r)} de 5 estrelles` : 'Sense puntuar';
  return `<span role="img" aria-label="${label}" style="display:flex;gap:${opts.gap ?? 2}px">${out}</span>`;
}

let toastT;
function toast(msg) {
  clearTimeout(toastT);
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg;
  toastT = setTimeout(() => t.remove(), 2200);
}

// ---------- Canvis de dades ----------
function upsert(it) {
  if (!it.deleted && it.owner === undefined) it.owner = cfg.user || '';
  it.updatedAt = Date.now(); it._dirty = true;
  const i = items.findIndex(x => x.id === it.id);
  if (i >= 0) items[i] = it; else items.push(it);
  save(); scheduleSync();
}
function remove(id) {
  const it = byId(id); if (!it) return;
  upsert({ id: it.id, list: it.list, owner: it.owner || '', deleted: true });
}

// ---------- Render principal ----------
function render() {
  const app = $('#app');
  const dot = cfg.url ? `<span class="sync-dot" style="background:${cfg.syncError ? 'var(--roig-viu)' : (dirtyCount() ? 'var(--mostassa)' : '#3E9B5C')}"></span>` : '';
  let html = `<div class="scroll" id="scroll"><div class="band"><button class="gear${cfg.user ? ' with-user' : ''}" data-a="settings" aria-label="Configuració${cfg.user ? ' · usuari ' + esc(cfg.user) : ''}">${cfg.user ? `<span class="who">${esc(cfg.user)}</span>` : ''}${IC.gear}${dot}</button></div>`;
  if (S.tab === 'diari') html += viewDiari();
  else if (S.tab === 'pendents') html += viewPendents();
  else html += viewResum();
  html += `</div>`;
  if (S.tab !== 'resum' && (S.tab === 'diari' ? diari().length : pendents().length))
    html += `<button class="fab" data-a="${S.tab === 'diari' ? 'new-entry' : 'new-pend'}" aria-label="Afegir">${IC.plus('var(--bordeus)')}</button>`;
  html += `<nav class="tabs">` + ['resum', 'diari', 'pendents'].map(t =>
    `<button data-a="tab" data-v="${t}" class="${S.tab === t ? 'on' : ''}" ${S.tab === t ? 'aria-current="page"' : ''}>${cap(t)}</button>`).join('') + `</nav>`;
  app.innerHTML = html;
}

function filtersHTML() {
  return `<label class="search">${IC.search}<input id="q" type="search" placeholder="Busca…" value="${esc(S.q)}" autocomplete="off" enterkeyhint="search"></label>
  <div class="filters" role="group" aria-label="Filtra per tipus">` +
    [['tot', 'Tot'], ['peli', 'Pelis'], ['serie', 'Sèries'], ['llibre', 'Llibres']].map(([k, l]) =>
      `<button class="f-${k} ${S.filter === k ? 'on' : ''}" aria-pressed="${S.filter === k}" data-a="filter" data-v="${k}">${l}</button>`).join('') + `</div>`;
}
function matches(i) {
  if (S.filter !== 'tot' && i.type !== S.filter) return false;
  if (!S.q.trim()) return true;
  const q = S.q.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const hay = [i.title, i.person, i.comment, i.where, i.withWho, seasonsText(i.seasons)].join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return hay.includes(q);
}

// --- Diari
function viewDiari() {
  const all = diari();
  const n = new Date();
  const thisMonth = all.filter(i => { const d = parseISO(i.date); return d.y === n.getFullYear() && d.m === n.getMonth(); }).length;
  let h = `<div class="head"><h1>Hola! Què toca?</h1><div class="row"><span class="pill">${cap(MESOS[n.getMonth()])}</span>` +
    `<span>${all.length ? `${thisMonth} ${thisMonth === 1 ? 'vista' : 'vistes'} · ${pendents().length} pendents` : 'Encara res per ací'}</span></div></div>`;
  if (!all.length) return h + emptyHTML('stack', 'Encara no has apuntat res', 'Quan acabes una peli, una sèrie o un llibre, apunta-ho ací i dona-li estrelles.', 'Afegir la primera', 'new-entry');
  return h + filtersHTML() + `<div class="list" id="list">${listDiari()}</div>`;
}
function listDiari() {
  const rows = diari().filter(matches).sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.updatedAt - a.updatedAt);
  if (!rows.length) return `<p class="note" style="text-align:center;padding:24px 0">No hi ha res que coincidisca.</p>`;
  return rows.map(i => swipeRow(i, `
      <span class="strip c-${i.type}"></span>
      <span class="main"><span class="t" style="display:block">${esc(displayTitle(i))}</span><span class="stars" style="display:block">${stars(i.rating || 0, 20)}</span></span>
      <span class="date">${shortDate(i.date)}</span>`)).join('');
}
function swipeRow(i, inner) {
  return `<div class="swipe" data-id="${i.id}">
    <button class="act edit" data-a="edit" data-id="${i.id}" tabindex="-1">${IC.pen()}Editar</button>
    <button class="act del" data-a="ask-del" data-id="${i.id}" tabindex="-1">${IC.bin()}Eliminar</button>
    <button class="card box" data-a="open" data-id="${i.id}">${inner}</button>
  </div>`;
}

// --- Pendents
function viewPendents() {
  const all = pendents();
  let oldest = '';
  if (all.length) { const o = all.map(i => i.addedAt).sort()[0]; const d = parseISO(o); if (d.y) oldest = `La més antiga: ${MESOS[d.m]}${d.y !== new Date().getFullYear() ? ' ' + d.y : ''}`; }
  let h = `<div class="head"><h1>Per a després</h1><div class="row"><span class="pill">${all.length} esperant</span><span>${oldest}</span></div></div>`;
  if (!all.length) return h + emptyHTML('book', 'No tens res pendent', 'Apunta ací les pelis, sèries i llibres que vulgues vore o llegir més endavant.', 'Afegir un pendent', 'new-pend');
  return h + filtersHTML() + `<div class="list" id="list">${listPend()}</div>`;
}
function listPend() {
  const rows = pendents().filter(matches).sort((a, b) => (b.addedAt || '').localeCompare(a.addedAt || '') || b.updatedAt - a.updatedAt);
  if (!rows.length) return `<p class="note" style="text-align:center;padding:24px 0">No hi ha res que coincidisca.</p>`;
  return rows.map(i => `<div class="swipe" data-id="${i.id}">
    <button class="act edit" data-a="edit" data-id="${i.id}" tabindex="-1">${IC.pen()}Editar</button>
    <button class="act del" data-a="ask-del" data-id="${i.id}" tabindex="-1">${IC.bin()}Eliminar</button>
    <div class="card box" style="padding:10px 10px 10px 12px">
      <span class="strip c-${i.type}"></span>
      <button class="main" data-a="open" data-id="${i.id}" style="background:none;border:0;padding:0;text-align:left;color:inherit">
        <span class="t" style="display:block">${esc(i.title)}</span>
        <span class="sub" style="display:block">${agree(i.type, 'Afegida', 'Afegit')} el ${shortDate(i.addedAt)}</span>
      </button>
      <button class="check" data-a="seen" data-id="${i.id}" aria-label="Marcar ${esc(i.title)} com a ${agree(i.type, 'vista', 'llegit')}">${IC.check('var(--bordeus)')}</button>
    </div></div>`).join('');
}

function emptyHTML(kind, t, s, btn, act) {
  const ill = kind === 'stack'
    ? `<div aria-hidden="true" style="position:relative;width:200px;height:150px">
        <div style="position:absolute;left:10px;top:28px;width:170px;height:64px;border-radius:14px;background:var(--llibre);border:2.5px solid var(--bordeus);transform:rotate(-8deg)"></div>
        <div style="position:absolute;left:24px;top:46px;width:170px;height:64px;border-radius:14px;background:var(--serie);border:2.5px solid var(--bordeus);transform:rotate(5deg)"></div>
        <div style="position:absolute;left:14px;top:70px;width:170px;height:64px;border-radius:14px;background:var(--peli);border:2.5px solid var(--bordeus);box-shadow:4px 4px 0 var(--bordeus);display:flex;align-items:center;justify-content:center">${stars(0, 26, { gap: 4 })}</div></div>`
    : `<svg aria-hidden="true" width="120" height="150" viewBox="0 0 120 150"><path d="M22 10h76a8 8 0 0 1 8 8v122l-46-28-46 28V18a8 8 0 0 1 8-8z" fill="var(--serie)" stroke="var(--bordeus)" stroke-width="4" stroke-linejoin="round"/><path d="M60 42v40M40 62h40" stroke="var(--bordeus)" stroke-width="5" stroke-linecap="round"/></svg>`;
  return `<div class="empty">${ill}<div class="t">${t}</div><div class="s">${s}</div><button class="big-btn" data-a="${act}">${IC.plus('var(--crema)', 20)}${btn}</button></div>`;
}

// --- Resum
function viewResum() {
  const R = S.resum;
  const all = diari();
  const inPeriod = all.filter(i => { const d = parseISO(i.date); return d.y === R.year && (R.mode === 'any' || d.m === R.month); });
  const rated = inPeriod.filter(i => i.rating > 0);
  const mean = rated.length ? fmtRating(rated.reduce((a, i) => a + i.rating, 0) / rated.length) : null;
  const title = R.mode === 'any' ? `${R.year}` : `${cap(MESOS[R.month])} <small>${R.year}</small>`;
  let h = `<div class="head" style="padding:14px 14px 14px 18px"><div class="title-row"><h1>${title}</h1>
      <button class="round" data-a="period" data-v="-1" aria-label="${R.mode === 'any' ? 'Any' : 'Mes'} anterior">${IC.prev}</button>
      <button class="round" data-a="period" data-v="1" aria-label="${R.mode === 'any' ? 'Any' : 'Mes'} següent">${IC.next}</button></div>
    <div class="row"><button class="pill ${R.mode === 'any' ? 'on' : ''}" data-a="rmode" data-v="any" aria-pressed="${R.mode === 'any'}">Any</button><button class="pill ${R.mode === 'mes' ? 'on' : ''}" data-a="rmode" data-v="mes" aria-pressed="${R.mode === 'mes'}">Mes</button>
    <span>Nota mitjana <b style="color:${mean ? 'var(--roig)' : 'inherit'}">${mean ? '★ ' + mean : '—'}</b></span></div></div>`;
  const cnt = t => inPeriod.filter(i => i.type === t).length;
  h += `<div style="padding:16px 22px 0;display:flex;flex-direction:column;gap:14px">
    <div class="tiles">${['peli', 'serie', 'llibre'].map(t => `<div class="tile c-${t}"><b>${cnt(t)}</b><span>${TIPUS_PL[t]}</span></div>`).join('')}</div>`;
  if (!inPeriod.length) {
    h += `<div class="dashed"><svg aria-hidden="true" width="64" height="48" viewBox="0 0 64 48" fill="none" stroke="var(--bordeus)" stroke-width="3" stroke-linecap="round"><path d="M6 10h18M6 24h34M6 38h26"/><path d="M44 24h14M36 38h22M28 10h30" stroke-dasharray="3 5"/></svg>
      <div class="t">${all.length ? 'Res en aquest període' : 'Encara no hi ha números'}</div>
      <div class="s">${all.length ? 'Prova amb un altre ' + (R.mode === 'any' ? 'any' : 'mes') + ' amb les fletxes.' : "Quan apuntes el que veus i llegeixes, ací eixiran els mesos, la nota mitjana i el teu top de l'any."}</div></div></div>`;
    return h;
  }
  if (R.mode === 'any') {
    const per = MESOS_C.map((_, m) => ['peli', 'serie', 'llibre'].map(t => inPeriod.filter(i => i.type === t && parseISO(i.date).m === m).length));
    const max = Math.max(...per.map(a => a[0] + a[1] + a[2]), 1);
    const unit = Math.min(22, 220 / max);
    h += `<div class="box" style="padding:12px 14px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><span class="sec-t">Per mesos</span>
      <span class="legend"><span><i class="c-peli"></i>Pelis</span><span><i class="c-serie"></i>Sèries</span><span><i class="c-llibre"></i>Llibres</span></span></div>
      <div class="bars">${per.map((a, m) => {
        const tot = a[0] + a[1] + a[2];
        const segs = ['peli', 'serie', 'llibre'].map((t, k) => a[k] ? `<div class="c-${t}" style="width:${a[k] * unit}px"></div>` : '').join('');
        return `<div class="bar-row"><span class="m">${cap(MESOS_C[m])}</span>${tot ? `<div class="bar">${segs}</div>` : ''}<span class="n">${tot || ''}</span></div>`;
      }).join('')}</div></div>`;
  } else {
    const first = new Date(R.year, R.month, 1); const off = (first.getDay() + 6) % 7;
    const days = new Date(R.year, R.month + 1, 0).getDate();
    const t = new Date();
    let cells = '';
    for (let k = 0; k < off; k++) cells += `<div class="d"></div>`;
    for (let d = 1; d <= days; d++) {
      const es = inPeriod.filter(i => parseISO(i.date).d === d);
      const isT = t.getFullYear() === R.year && t.getMonth() === R.month && t.getDate() === d;
      const cls = es.length ? `has c-${es[0].type}` : (isT ? 'today' : '');
      const lab = es.length ? ` aria-label="${d}: ${es.map(e => esc(e.title)).join(', ')}"` : '';
      cells += `<div class="d"><span class="${cls}${isT && es.length ? ' today' : ''}"${lab}>${d}</span></div>`;
    }
    h += `<div class="box" style="padding:12px 14px 14px"><div class="sec-t">Dia a dia</div>
      <div class="cal wd" aria-hidden="true"><span>Dl</span><span>Dt</span><span>Dc</span><span>Dj</span><span>Dv</span><span>Ds</span><span>Dg</span></div>
      <div class="cal">${cells}</div></div>`;
  }
  const top = [...inPeriod].filter(i => i.rating > 0).sort((a, b) => b.rating - a.rating || (b.date || '').localeCompare(a.date || '')).slice(0, 3);
  if (top.length) {
    h += `<div><div class="sec-t" style="margin-bottom:8px">${R.mode === 'any' ? "Top de l'any" : 'Millor del mes'}</div><div style="display:flex;flex-direction:column;gap:8px">` +
      top.map((i, k) => `<button class="top-row box" data-a="open" data-id="${i.id}"><span class="p">${k + 1}</span><span class="strip c-${i.type}" style="height:30px;width:8px"></span><span class="t">${esc(displayTitle(i))}</span>${stars(i.rating, 15, { gap: 1 })}</button>`).join('') + `</div></div>`;
  }
  return h + `</div>`;
}

// ---------- Capes (detall, formularis, fulls, diàlegs) ----------
function open(layer) { if (S.layer) S.stack.push(S.layer); S.layer = layer; renderLayer(); }
function closeLayer() { S.layer = S.stack.pop() || null; renderLayer(); }
function closeAll() { S.stack = []; S.layer = null; renderLayer(); }

function renderLayer() {
  const L = S.layer, el = $('#layer');
  if (!L) { el.innerHTML = ''; return; }
  // les capes de sota segueixen visibles si la de dalt és un full o diàleg
  let html = '';
  const base = [...S.stack, L];
  base.forEach((l, idx) => { html += layerHTML(l, idx === base.length - 1); });
  el.innerHTML = html;
  const f = el.querySelector('[data-autofocus]'); if (f && L.kind !== 'detail') setTimeout(() => f.focus({ preventScroll: true }), 50);
}
function layerHTML(L, isTop) {
  switch (L.kind) {
    case 'detail': return detailHTML(L);
    case 'form': return formHTML(L, isTop);
    case 'psheet': return psheetHTML(L);
    case 'pform': return pformHTML(L);
    case 'confirm': return confirmHTML(L);
    case 'settings': return settingsHTML(L);
  }
  return '';
}

function detailHTML(L) {
  const i = byId(L.id); if (!i || i.deleted) return '';
  const boxes = [];
  if (i.type === 'serie' && i.seasons && i.seasons.length) boxes.push(['Temporades', seasonsText(i.seasons)]);
  if (i.where) boxes.push([i.type === 'llibre' ? 'Format' : 'On', i.where]);
  if (i.withWho && i.type !== 'llibre') boxes.push(['Amb qui', i.withWho]);
  if (i.person) boxes.push([PERSONA[i.type], i.person]);
  const verb = i.type === 'llibre' ? 'Llegit' : 'Vista';
  return `<div class="screen" role="dialog" aria-modal="true" aria-label="${esc(i.title)}">
    <div class="scroll" style="padding-bottom:30px">
    <div class="band"><button class="round back" data-a="close" aria-label="Tornar">${IC.back}</button>
      <div class="tools"><button class="ed" data-a="edit" data-id="${i.id}">Editar</button><button class="round red" data-a="ask-del" data-id="${i.id}" aria-label="Eliminar">${IC.bin()}</button></div></div>
    <div class="det-head" style="box-shadow:5px 5px 0 var(--${i.type})">
      <span class="tag c-${i.type}">${TIPUS[i.type]}</span>
      <h1>${esc(i.title)}</h1>
      <div style="margin-top:8px">${i.rating ? stars(i.rating, 34, { gap: 3 }) : '<span class="note">Sense puntuar</span>'}</div>
      <div class="when">${verb} el ${longDate(i.date)}</div>
    </div>
    <div class="det-body">
      ${i.comment ? `<div class="box comment"><div class="sec-t" style="font-size:16px">Comentari</div><div class="v">${esc(i.comment)}</div></div>` : ''}
      ${boxes.length ? `<div class="two">${boxes.map(([k, v]) => `<div class="box info"><div class="k">${k}</div><div class="v">${esc(v)}</div></div>`).join('')}</div>` : ''}
    </div></div></div>`;
}

// --- Formulari d'entrada al diari
function newEntryLayer(base) {
  const d = Object.assign({ type: 'peli', title: '', rating: 0, seasons: [], person: '', date: todayISO(), where: '', withWho: '', comment: '' }, base || {});
  return { kind: 'form', mode: base && base.id ? 'edit' : 'new', d, maxSeason: Math.max(4, ...(d.seasons || []).map(n => n + 1)), err: '' };
}
function formHTML(L) {
  const d = L.d, t = d.type;
  const isEdit = L.mode === 'edit';
  const opts = ON[t] ? [...ON[t]] : [];
  if (d.where && !opts.includes(d.where)) opts.push(d.where);
  let h = `<div class="screen" role="dialog" aria-modal="true" aria-labelledby="ft">
    <div class="band short"></div>
    <div class="form" id="form">
      <div class="form-h"><h2 id="ft">${isEdit ? 'Editar entrada' : 'Nova entrada'}</h2><button class="round" style="background:transparent" data-a="close" aria-label="Tancar">${IC.close}</button></div>
      <div class="types" role="radiogroup" aria-label="Tipus">${Object.keys(TIPUS).map(k => `<button role="radio" aria-checked="${t === k}" class="c-${k} ${t === k ? 'on' : ''}" data-a="ftype" data-v="${k}">${TIPUS[k]}</button>`).join('')}</div>
      <label class="title-fld c-${t}"><span class="lbl">Títol</span><input data-f="title" value="${esc(d.title)}" placeholder="Com es diu?" autocomplete="off" ${L.mode === 'new' && !d.title ? 'data-autofocus' : ''}></label>
      <div class="box" style="padding:10px 16px 12px">
        <div class="rate-h"><span class="lbl">Puntuació</span><b>${d.rating ? fmtRating(d.rating) + ' de 5' : 'Sense puntuar'}</b></div>
        <div class="rate" id="rate">${[1, 2, 3, 4, 5].map(n => `<button data-a="rate" data-v="${n}" aria-label="${n} ${n === 1 ? 'estrela' : 'estrelles'}">${starOne(d.rating, n)}</button>`).join('')}</div>
      </div>`;
  if (t === 'serie') {
    let b = '';
    for (let n = 1; n <= L.maxSeason; n++) { const on = d.seasons.includes(n); b += `<button class="${on ? 'on' : ''}" aria-pressed="${on}" data-a="season" data-v="${n}">T${n}</button>`; }
    h += `<div class="box" style="padding:10px 14px 14px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><span class="lbl">Temporades</span><span style="font-size:12px;color:var(--suau)">Pots marcar-ne més d'una</span></div>
      <div class="seasons">${b}<button class="add" data-a="season-add" aria-label="Afegir temporada">+</button></div></div>`;
  }
  if (t === 'llibre') h += fld(PERSONA.llibre, 'person', d.person, "Qui l'ha escrit?");
  h += `<label class="box fld"><span class="lbl">${t === 'llibre' ? 'Acabat el' : 'Quan'}</span><input type="date" data-f="date" value="${esc(d.date)}" max="2100-12-31"></label>`;
  if (t !== 'llibre') {
    h += `<div class="box" style="padding:10px 14px 14px"><div class="lbl">On</div><div class="chips">${opts.map(o => `<button class="${d.where === o ? 'on' : ''}" aria-pressed="${d.where === o}" data-a="where" data-v="${esc(o)}">${esc(o)}</button>`).join('')}<button data-a="where-add">+ Altre</button></div></div>`;
    h += fld('Amb qui', 'withWho', d.withWho, '');
    h += fld(PERSONA[t], 'person', d.person, t === 'peli' ? "Qui l'ha dirigida?" : "Qui l'ha creada?");
  }
  h += `<label class="box fld"><span class="lbl">Comentari</span><textarea data-f="comment" placeholder="Què t'ha paregut?">${esc(d.comment)}</textarea></label>
    </div>
    <div class="form-foot">${L.err ? `<div class="err" role="alert">${esc(L.err)}</div>` : ''}
      <button class="big-btn" data-a="save-entry">${isEdit ? 'Guardar canvis' : 'Guardar al diari'}</button>
      ${isEdit ? `<button class="line-btn red" data-a="ask-del" data-id="${d.id}">${IC.bin(18)}Eliminar del diari</button>` : ''}
    </div></div>`;
  return h;
}
function fld(label, f, v, ph) { return `<label class="box fld"><span class="lbl">${label}</span><input data-f="${f}" value="${esc(v)}" placeholder="${esc(ph)}" autocomplete="off"></label>`; }
function starOne(r, n) {
  const full = r >= n, half = !full && r >= n - 0.5;
  return `<svg aria-hidden="true" width="46" height="46" viewBox="0 0 24 24"><path d="${STAR}" fill="${full ? 'var(--roig-viu)' : 'var(--crema)'}"/>${half ? `<path d="${STAR}" fill="var(--roig-viu)" clip-path="url(#half)"/>` : ''}<path d="${STAR}" fill="none" stroke="var(--bordeus)" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
}

// --- Fulls de pendents
function psheetHTML(L) {
  const i = byId(L.id); if (!i || i.deleted) return '';
  return `<div class="dim" data-a="close"></div><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="pst">
    <div class="grab" aria-hidden="true"></div>
    <div class="sheet-h"><span class="tag c-${i.type}" style="font-size:15px">${TIPUS[i.type]}</span><button class="round" style="background:transparent" data-a="close" aria-label="Tancar">${IC.close}</button></div>
    <div class="c-${i.type}" style="border-radius:16px;box-shadow:0 2px 0 var(--bordeus),0 0 0 2px var(--bordeus);padding:16px 18px">
      <div id="pst" style="font:900 italic 30px/1.1 var(--serif);overflow-wrap:anywhere">${esc(i.title)}</div>
      <div style="font:700 14px var(--mono);margin-top:8px">${agree(i.type, 'Afegida', 'Afegit')} el ${longDate(i.addedAt)}</div></div>
    <button class="big-btn" style="width:100%;margin-top:4px" data-a="seen" data-id="${i.id}">${IC.check('var(--crema)', 22)}${i.type === 'llibre' ? "Ja l'he llegit" : "Ja l'he vist"}</button>
    <div class="two" style="margin-top:6px"><button class="line-btn" data-a="edit" data-id="${i.id}">${IC.pen(18)}Editar</button><button class="line-btn red" data-a="ask-del" data-id="${i.id}">${IC.bin(18)}Eliminar</button></div>
  </div>`;
}
function pformHTML(L) {
  const d = L.d, isEdit = !!d.id;
  return `<div class="dim" data-a="close"></div><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="pft">
    <div class="grab" aria-hidden="true"></div>
    <div class="sheet-h"><h2 id="pft">${isEdit ? 'Editar pendent' : 'Nou pendent'}</h2><button class="round" style="background:transparent" data-a="close" aria-label="Tancar">${IC.close}</button></div>
    <div class="types" role="radiogroup" aria-label="Tipus">${Object.keys(TIPUS).map(k => `<button role="radio" aria-checked="${d.type === k}" class="c-${k} ${d.type === k ? 'on' : ''}" data-a="ptype" data-v="${k}">${TIPUS[k]}</button>`).join('')}</div>
    <label class="title-fld c-${d.type}"><span class="lbl">Títol</span><input data-f="title" value="${esc(d.title)}" placeholder="Com es diu?" autocomplete="off" ${!isEdit ? 'data-autofocus' : ''}></label>
    ${L.err ? `<div class="err" role="alert">${esc(L.err)}</div>` : ''}
    <button class="big-btn" style="width:100%;margin-top:6px" data-a="save-pend">${isEdit ? 'Guardar canvis' : 'Afegir a pendents'}</button>
    ${isEdit ? `<button class="line-btn red" style="width:100%" data-a="ask-del" data-id="${d.id}">${IC.bin(18)}Eliminar dels pendents</button>` : ''}
  </div>`;
}
function confirmHTML(L) {
  const i = byId(L.id); if (!i) return '';
  const where = i.list === 'diari' ? 'del diari' : 'de pendents';
  const what = i.list === 'diari' ? 'amb la puntuació i el comentari' : '';
  return `<div class="dim"></div><div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="cft" aria-describedby="cfs">
    <div class="ic">${IC.bin(26)}</div>
    <div class="t" id="cft">Eliminar «${esc(i.title)}»?</div>
    <div class="s" id="cfs">S'esborrarà ${where}${what ? ' ' + what : ''}. No es pot desfer.</div>
    <div class="two"><button class="no" data-a="close" data-autofocus>Cancel·la</button><button class="yes" data-a="del" data-id="${i.id}">Sí, elimina</button></div></div>`;
}
function settingsHTML() {
  const last = cfg.lastSync ? new Date(cfg.lastSync).toLocaleString('ca-ES', { dateStyle: 'short', timeStyle: 'short' }) : 'mai';
  const dc = dirtyCount();
  return `<div class="dim" data-a="close"></div><div class="sheet cfg" role="dialog" aria-modal="true" aria-labelledby="sft">
    <div class="grab" aria-hidden="true"></div>
    <div class="sheet-h"><h2 id="sft">Configuració</h2><button class="round" style="background:transparent" data-a="close" aria-label="Tancar">${IC.close}</button></div>
    <div class="box" style="padding:10px 14px 14px">
      <span class="lbl">Usuari</span>
      ${owners().length ? `<div class="chips">${owners().map(o => `<button class="${o === cfg.user ? 'on' : ''}" aria-pressed="${o === cfg.user}" data-a="set-user" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>` : ''}
      <input data-c="user" value="${esc(cfg.user)}" placeholder="El teu nom" autocomplete="off" style="width:100%;border:0;outline:none;background:transparent;padding:0;margin-top:10px;font:800 italic 18px var(--serif);color:var(--bordeus)">
      <div class="note" style="margin-top:6px">Cada usuari veu només les seues entrades. Tots compartiu la mateixa còpia del Google Sheets i la mateixa clau.</div>
    </div>
    <div class="note">Les dades es guarden en aquest mòbil i, quan hi ha connexió, es copien al teu Google Sheets.</div>
    <label class="box fld"><span class="lbl">Adreça de l'Apps Script</span><input data-c="url" value="${esc(cfg.url)}" placeholder="https://script.google.com/macros/s/…/exec" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
    <label class="box fld"><span class="lbl">Clau</span><input data-c="key" value="${esc(cfg.key)}" placeholder="La mateixa que al script" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
    <div class="note" role="status">Última sincronització: ${last}${dc ? ` · ${dc} ${dc === 1 ? 'canvi' : 'canvis'} per pujar` : ''}${cfg.syncError ? `<br><b style="color:var(--roig)">${esc(cfg.syncError)}</b>` : ''}</div>
    <button class="big-btn" style="width:100%" data-a="sync-now">${S.syncing ? 'Sincronitzant…' : 'Guardar i sincronitzar'}</button>
    <div class="two"><button class="line-btn" data-a="export">Exportar còpia</button><button class="line-btn" data-a="import">Importar còpia</button></div>
    <input type="file" id="imp" accept="application/json,.json" class="hide">
  </div>`;
}

// ---------- Accions ----------
const A = {
  tab(v) { S.tab = v; S.q = ''; S.filter = 'tot'; render(); $('#scroll').scrollTop = 0; },
  filter(v) { S.filter = v; render(); },
  settings() { open({ kind: 'settings' }); },
  'new-entry'() { open(newEntryLayer()); },
  'new-pend'() { open({ kind: 'pform', d: { type: S.filter !== 'tot' ? S.filter : 'peli', title: '' }, err: '' }); },
  open(_, id) { const i = byId(id); if (!i) return; open(i.list === 'diari' ? { kind: 'detail', id } : { kind: 'psheet', id }); },
  close() { closeLayer(); },
  edit(_, id) {
    closeSwipes();
    const i = byId(id); if (!i) return;
    if (i.list === 'diari') open(newEntryLayer(JSON.parse(JSON.stringify(i))));
    else open({ kind: 'pform', d: { id: i.id, type: i.type, title: i.title }, err: '' });
  },
  'ask-del'(_, id) { closeSwipes(); open({ kind: 'confirm', id }); },
  del(_, id) {
    const i = byId(id); const t = i ? i.title : '';
    remove(id); closeAll(); render(); toast(`«${t}» eliminat`);
  },
  seen(_, id) {
    const i = byId(id); if (!i) return;
    const L = newEntryLayer({ type: i.type, title: i.title });
    L.fromPending = id; L.d.addedAt = i.addedAt;
    open(L);
  },
  ftype(v) { readForm(); S.layer.d.type = v; renderLayer(); },
  ptype(v) { readForm(); S.layer.d.type = v; renderLayer(); },
  rate(v, _, ev, btn) {
    readForm();
    const n = Number(v); const r = btn.getBoundingClientRect();
    const x = ev.clientX ? ev.clientX - r.left : r.width;
    let val = x < r.width / 2 ? n - 0.5 : n;
    if (S.layer.d.rating === val) val = 0;
    S.layer.d.rating = val; renderLayer();
  },
  season(v) { readForm(); const n = Number(v), s = S.layer.d.seasons; const k = s.indexOf(n); if (k >= 0) s.splice(k, 1); else s.push(n); renderLayer(); },
  'season-add'() { readForm(); S.layer.maxSeason++; renderLayer(); },
  where(v) { readForm(); S.layer.d.where = S.layer.d.where === v ? '' : v; renderLayer(); },
  'where-add'() { readForm(); const v = (prompt('On l\'has vista?') || '').trim(); if (v) { S.layer.d.where = v; } renderLayer(); },
  'save-entry'() {
    readForm(); const L = S.layer, d = L.d;
    if (!d.title.trim()) { L.err = 'Falta el títol.'; renderLayer(); return; }
    if (!d.date) d.date = todayISO();
    const it = {
      id: d.id || uid(), list: 'diari', type: d.type, title: d.title.trim(), rating: d.rating || 0, date: d.date,
      seasons: d.type === 'serie' ? [...d.seasons].sort((a, b) => a - b) : [],
      person: (d.person || '').trim(), where: d.type === 'llibre' ? '' : (d.where || ''), withWho: d.type === 'llibre' ? '' : (d.withWho || '').trim(),
      comment: (d.comment || '').trim(), addedAt: d.addedAt || '', createdAt: d.createdAt || Date.now(),
    };
    if (L.fromPending) { const p = byId(L.fromPending); if (p) { it.id = p.id; it.addedAt = p.addedAt; it.createdAt = p.createdAt || it.createdAt; } }
    upsert(it);
    const wasEdit = L.mode === 'edit';
    if (L.fromPending) { closeAll(); S.tab = 'diari'; render(); toast('Passat al diari'); return; }
    if (wasEdit) { closeLayer(); render(); renderLayer(); toast('Canvis guardats'); return; }
    closeAll(); S.tab = 'diari'; render(); toast('Guardat al diari');
  },
  'save-pend'() {
    readForm(); const L = S.layer, d = L.d;
    if (!d.title.trim()) { L.err = 'Falta el títol.'; renderLayer(); return; }
    if (d.id) { const p = byId(d.id); upsert(Object.assign({}, p, { type: d.type, title: d.title.trim() })); closeAll(); render(); toast('Canvis guardats'); return; }
    upsert({ id: uid(), list: 'pendent', type: d.type, title: d.title.trim(), addedAt: todayISO(), createdAt: Date.now() });
    closeAll(); S.tab = 'pendents'; render(); toast('Afegit a pendents');
  },
  rmode(v) { S.resum.mode = v; render(); },
  period(v) {
    const R = S.resum, k = Number(v);
    if (R.mode === 'any') R.year += k;
    else { R.month += k; if (R.month < 0) { R.month = 11; R.year--; } if (R.month > 11) { R.month = 0; R.year++; } }
    render();
  },
  'set-user'(v) { readCfg(); applyUser(v); renderLayer(); toast(`Ara ets ${v}`); },
  'sync-now'() {
    readCfg(); applyUser(cfg.user); save();
    if (!cfg.url) { toast('Posa l\'adreça de l\'Apps Script'); return; }
    sync(true);
  },
  export() {
    const blob = new Blob([JSON.stringify({ app: 'escaquer', exportedAt: new Date().toISOString(), items: live() }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `escaquer-${todayISO()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },
  import() { $('#imp').click(); },
};

function readForm() {
  const L = S.layer; if (!L || !L.d) return;
  document.querySelectorAll('#layer [data-f]').forEach(el => { L.d[el.dataset.f] = el.value; });
  L.err = '';
}
function applyUser(u) {
  cfg.user = (u || '').trim();
  // les entrades antigues sense usuari passen a ser de l'usuari actual
  if (cfg.user) items.filter(i => !i.owner && !i.deleted).forEach(i => { i.owner = cfg.user; i.updatedAt = Date.now(); i._dirty = true; });
  save(); render(); scheduleSync();
}
function readCfg() { document.querySelectorAll('#layer [data-c]').forEach(el => { cfg[el.dataset.c] = el.value.trim(); }); }

document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]'); if (!b) return;
  if (swipeJustEnded) return;
  const sw = b.closest('.swipe');
  if (b.dataset.a === 'open' && sw && (sw.classList.contains('open-l') || sw.classList.contains('open-r'))) { closeSwipes(); return; }
  if (b.dataset.a !== 'edit' && b.dataset.a !== 'ask-del') closeSwipes();
  const f = A[b.dataset.a]; if (f) { ev.preventDefault(); f(b.dataset.v, b.dataset.id, ev, b); }
});
document.addEventListener('input', ev => {
  if (ev.target.id === 'q') { S.q = ev.target.value; const l = $('#list'); if (l) l.innerHTML = S.tab === 'diari' ? listDiari() : listPend(); }
});
document.addEventListener('change', ev => {
  if (ev.target.id !== 'imp') return;
  const file = ev.target.files[0]; if (!file) return;
  file.text().then(txt => {
    const data = JSON.parse(txt); const arr = Array.isArray(data) ? data : data.items;
    if (!Array.isArray(arr)) throw new Error();
    let n = 0;
    arr.forEach(x => { if (x && x.id && x.title && !byId(x.id)) { upsert(Object.assign({}, x)); n++; } });
    closeAll(); render(); toast(`${n} importades`);
  }).catch(() => toast('Aquest fitxer no és una còpia vàlida'));
});
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && S.layer) closeLayer();
  if (ev.key === 'Enter' && ev.target.matches && ev.target.matches('#layer input[data-f="title"]') && S.layer && S.layer.kind === 'pform') A['save-pend']();
});

// ---------- Lliscar (dreta = editar, esquerra = eliminar) ----------
let drag = null, swipeJustEnded = false;
const OPEN_X = 84;
function closeSwipes(except) {
  document.querySelectorAll('.swipe.open-l,.swipe.open-r').forEach(s => {
    if (s === except) return; s.classList.remove('open-l', 'open-r'); s.querySelector('.card').style.transform = '';
  });
}
document.addEventListener('pointerdown', ev => {
  const sw = ev.target.closest('.swipe'); if (!sw || ev.target.closest('.act')) { if (!sw) closeSwipes(); return; }
  const start = sw.classList.contains('open-r') ? OPEN_X : sw.classList.contains('open-l') ? -OPEN_X : 0;
  drag = { sw, x0: ev.clientX, y0: ev.clientY, start, dx: start, moved: false, locked: null, id: ev.pointerId };
});
document.addEventListener('pointermove', ev => {
  if (!drag || ev.pointerId !== drag.id) return;
  const dx = ev.clientX - drag.x0, dy = ev.clientY - drag.y0;
  if (!drag.locked) { if (Math.abs(dx) > 8 || Math.abs(dy) > 8) drag.locked = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; else return; }
  if (drag.locked !== 'x') { drag = null; return; }
  drag.moved = true; closeSwipes(drag.sw);
  let x = Math.max(-110, Math.min(110, drag.start + dx));
  drag.dx = x;
  const s = drag.sw; s.classList.add('dragging'); s.classList.toggle('drag-r', x > 0); s.classList.toggle('drag-l', x < 0);
  s.querySelector('.card').style.transform = `translateX(${x}px)`;
});
function endDrag() {
  if (!drag) return;
  const { sw, dx, moved } = drag; drag = null;
  sw.classList.remove('dragging', 'drag-r', 'drag-l');
  if (!moved) return;
  swipeJustEnded = true; setTimeout(() => swipeJustEnded = false, 60);
  const card = sw.querySelector('.card');
  sw.classList.remove('open-l', 'open-r');
  if (dx > 50) { sw.classList.add('open-r'); card.style.transform = `translateX(${OPEN_X}px)`; }
  else if (dx < -50) { sw.classList.add('open-l'); card.style.transform = `translateX(${-OPEN_X}px)`; }
  else card.style.transform = '';
  sw.querySelectorAll('.act').forEach(a => a.tabIndex = -1);
  const vis = sw.querySelector(dx > 50 ? '.act.edit' : dx < -50 ? '.act.del' : null);
  if (vis) vis.tabIndex = 0;
}
document.addEventListener('pointerup', endDrag);
document.addEventListener('pointercancel', endDrag);

// ---------- Sincronització amb Google Sheets ----------
function dirtyCount() { return items.filter(i => i._dirty).length; }
let syncT;
function scheduleSync() { clearTimeout(syncT); syncT = setTimeout(() => sync(false), 1500); }
async function sync(manual) {
  if (!cfg.url || S.syncing) { if (manual && S.syncing) toast('Ja s\'està sincronitzant'); return; }
  if (!navigator.onLine) { if (manual) toast('Sense connexió: ho pujaré quan en tingues'); return; }
  S.syncing = true; if (S.layer && S.layer.kind === 'settings') renderLayer();
  const changes = items.filter(i => i._dirty).map(({ _dirty, ...rest }) => rest);
  const sentAt = new Map(changes.map(c => [c.id, c.updatedAt]));
  try {
    const res = await fetch(cfg.url, {
      method: 'POST', redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ key: cfg.key, since: cfg.since || 0, changes }),
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'Error del servidor');
    // els canvis enviats ja estan pujats (si no s'han tornat a modificar mentrestant)
    items.forEach(i => { if (i._dirty && sentAt.get(i.id) === i.updatedAt) delete i._dirty; });
    // fusionar el que ve del Drive: guanya el canvi més recent
    (data.items || []).forEach(r => {
      const l = byId(r.id);
      if (!l) items.push(r);
      else if (!l._dirty && (r.updatedAt || 0) > (l.updatedAt || 0)) Object.assign(l, r);
      else if (l._dirty && (r.updatedAt || 0) > (l.updatedAt || 0)) { const k = items.indexOf(l); items[k] = r; }
    });
    cfg.since = data.now; cfg.lastSync = Date.now(); cfg.syncError = '';
    save();
    if (manual) toast('Sincronitzat');
  } catch (e) {
    cfg.syncError = manual || !cfg.lastSync ? 'No s\'ha pogut sincronitzar. Revisa l\'adreça i la clau.' : cfg.syncError;
    save();
    if (manual) toast('No s\'ha pogut sincronitzar');
  } finally {
    S.syncing = false;
    const ae = document.activeElement;
    if (!(ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA'))) { render(); renderLayer(); }
  }
}
window.addEventListener('online', () => sync(false));
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(false); });

// ---------- Inici ----------
// Enllaç de configuració: #config=<base64 de {"url","key"}>
(function readConfigLink() {
  const m = location.hash.match(/^#config=(.+)$/); if (!m) return;
  try {
    const c = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1])))));
    if (c.url) { cfg.url = c.url; cfg.key = c.key || ''; if (c.user) cfg.user = c.user; cfg.since = 0; cfg.syncError = ''; save(); setTimeout(() => toast('Sincronització configurada'), 300); }
  } catch (e) {}
  history.replaceState(null, '', location.pathname + location.search);
})();
render();
sync(false);
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
