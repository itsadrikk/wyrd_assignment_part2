const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '$' + n.toLocaleString('en-US');
const day = d => new Date(d + 'T00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const when = iso => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

let role = 'admin', seg = 'home', tabState = {};
try { role = localStorage.getItem('role') || role; } catch (e) {}
const can = m => ROLES[role].modules.includes(m);
const cl = id => CLIENTS.find(c => c.id === id);
const cname = id => cl(id)?.name ?? '';

// Design system components. Every screen is built from these.
const C = {
  tag: (t, tone = '') => `<span class="tag${tone ? ' tag--' + tone : ''}">${esc(t)}</span>`,
  wait: w => w === 'us' ? C.tag('Waiting on us', 'warning') : C.tag('Waiting on client', 'info'),
  btn: (label, href, variant = 'secondary') => `<a class="btn btn--${variant} btn--sm" href="${href}">${esc(label)}</a>`,
  row: (title, meta, tags, href) => `<div class="row"><div><strong>${esc(title)}</strong></div><div class="muted">${esc(meta)}</div><div class="tags">${tags}</div><div>${href ? C.btn('Open', href) : ''}</div></div>`,
  card: (title, body) => `<section class="card"><h2>${title}</h2>${body}</section>`,
  tabs: items => `<div class="tabs" role="tablist">${items.map(([k, l]) => `<button class="tab" role="tab" data-tab="${k}" aria-selected="${(tabState[seg] || 'all') === k}">${esc(l)}</button>`).join('')}</div>`,
  empty: (t, d) => `<div class="empty"><strong>${esc(t)}</strong><p>${esc(d)}</p></div>`,
  alert: (tone, html) => `<div class="alert alert--${tone}" role="status">${html}</div>`,
  list: (rows, t, d) => rows.length ? `<div class="card">${rows.join('')}</div>` : C.empty(t, d)
};

// Everything open across the app, limited to the modules this role can see.
function items() {
  const out = [];
  const add = (m, c, title, next, w, link, due) => { if (can(m)) out.push({ m, c, title, next, w, link, due }); };
  PROJECTS.forEach(p => add('projects', p.client, p.name, p.next, p.waitingOn, '#/clients/' + p.client, p.due));
  INVOICES.forEach(i => add('finance', i.client, `${i.id} · ${money(i.amount)}`, i.note || 'Payment due', i.waitingOn, '#/clients/' + i.client, i.due));
  HIRING.forEach(h => add('hiring', h.client, h.title, h.next, h.waitingOn, '#/clients/' + h.client));
  DEALS.forEach(d => add('sales', d.client, d.name, d.next, d.waitingOn, '#/clients/' + d.client, d.close));
  CLIENTS.forEach(c => {
    const last = MESSAGES.filter(m => m.client === c.id).at(-1);
    if (last && last.from === 'client') add('clients', c.id, `Reply to ${last.who}`, last.text.slice(0, 90) + '…', 'us', '#/clients/' + c.id);
  });
  return out;
}

const rowFor = i => C.row(i.title, `${cname(i.c)} · ${i.next}${i.due ? ' · due ' + day(i.due) : ''}`, C.tag(MODULES[i.m].label) + C.wait(i.w), i.link);

function renderNav() {
  const links = [['home', 'Home', 'var(--c-muted)'], ...Object.entries(MODULES).filter(([k]) => can(k)).map(([k, m]) => [k, m.label, m.color])];
  $('#nav').innerHTML = '<div class="brand">Lumen Hub</div>' +
    links.map(([k, l, c]) => `<a class="nav-link" href="#/${k}"${seg === k ? ' aria-current="page"' : ''}><span class="dot" style="background:${c}"></span>${l}</a>`).join('') +
    `<div class="nav-foot"><a class="nav-link" href="#/design-system"${seg === 'design-system' ? ' aria-current="page"' : ''}>Design system</a></div>`;
}

function route() {
  const [s = 'home', arg] = (location.hash.slice(2) || 'home').split('/');
  seg = PAGES[s] ? s : 'home';
  let html;
  if (MODULES[seg] && !can(seg)) {
    html = C.alert('info', `${MODULES[seg].label} isn't part of the ${ROLES[role].label} role. Switch roles to see it.`) +
      C.empty('No access', `The ${ROLES[role].label} role includes ${ROLES[role].modules.map(m => MODULES[m].label).join(' and ')}.`);
  } else {
    html = seg === 'clients' && arg ? clientPage(arg) : PAGES[seg]();
  }
  renderNav();
  const parts = [['#/home', 'Home']];
  if (seg !== 'home') parts.push([`#/${seg}`, MODULES[seg]?.label ?? 'Design system']);
  if (arg && cl(arg)) parts.push([`#/clients/${arg}`, cl(arg).name]);
  $('#crumbs').innerHTML = parts.map(([h, l], i) => `${i ? ' / ' : ''}<a href="${h}">${esc(l)}</a>`).join('');
  $('#view').innerHTML = html;
}

// Theme: light or dark, remembered in the browser. Defaults to the system setting.
let theme = 'light';
try { theme = localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); } catch (e) {}
function applyTheme(t) {
  theme = t;
  document.documentElement.dataset.theme = t;
  document.querySelectorAll('[data-theme-set]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.themeSet === t)));
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-theme-set]');
  if (!b) return;
  try { localStorage.setItem('theme', b.dataset.themeSet); } catch (err) {}
  applyTheme(b.dataset.themeSet);
});
applyTheme(theme);
