const PAGES = {
  home: homePage, projects: projectsPage, clients: clientsPage, finance: financePage,
  hiring: hiringPage, sales: salesPage, 'design-system': designPage
};

function homePage() {
  const all = items();
  const us = all.filter(i => i.w === 'us'), them = all.filter(i => i.w === 'client');
  const card = (t, arr) => C.card(`${t} <span class="muted">(${arr.length})</span>`, arr.length ? arr.map(rowFor).join('') : '<p class="muted">Nothing here.</p>');
  const call = can('clients') ? C.alert('info', `Next call: ${esc(cname(NEXT_CALL.client))} with ${esc(NEXT_CALL.with)} in ${NEXT_CALL.minutes} minutes. <a href="#/clients/${NEXT_CALL.client}">Open the brief</a>`) : '';
  return `<h1>Today</h1>
    <p class="muted">Tuesday, December 22 · ${us.length} waiting on us · ${them.length} waiting on clients</p>
    <div class="stack">${call}${card('Waiting on us', us)}${card('Waiting on clients', them)}</div>`;
}

function projectsPage() {
  const f = tabState.projects || 'all';
  const rows = PROJECTS.filter(p => f === 'all' || p.waitingOn === f)
    .map(p => C.row(p.name, `${cname(p.client)} · ${p.next} · due ${day(p.due)}`, C.tag(p.status) + C.wait(p.waitingOn), '#/clients/' + p.client));
  return `<h1>Projects</h1><p class="muted">Active client work</p>
    ${C.tabs([['all', 'All'], ['us', 'Waiting on us'], ['client', 'Waiting on client']])}
    ${C.list(rows, 'Nothing here', 'No projects match this filter.')}`;
}

function clientsPage() {
  const all = items();
  const rows = CLIENTS.map(c => C.row(c.name, `${c.industry} · ${c.lead} · ${c.contact.name}`, C.tag(`${all.filter(i => i.c === c.id).length} open`), '#/clients/' + c.id));
  return `<h1>Clients</h1><p class="muted">Open a client for the call brief.</p>${C.list(rows, 'No clients yet', 'Clients you work with will appear here.')}`;
}

function financePage() {
  const outstanding = INVOICES.filter(i => i.status !== 'Paid').reduce((s, i) => s + i.amount, 0);
  const rows = INVOICES.map(i => C.row(`${i.id} · ${money(i.amount)}`, `${cname(i.client)} · ${i.note || 'due ' + day(i.due)}`,
    C.tag(i.status, i.status === 'Overdue' ? 'danger' : '') + C.wait(i.waitingOn), '#/clients/' + i.client));
  return `<h1>Finance</h1><p class="muted">Invoices across clients</p>
    <div class="stack"><div class="card kv"><span>Outstanding</span><strong>${money(outstanding)}</strong></div>
    ${C.list(rows, 'No invoices', 'Nothing is open right now.')}</div>`;
}

function hiringPage() {
  const rows = HIRING.map(h => C.row(h.title, `${cname(h.client)} · ${h.candidates} candidates · ${h.next}`, C.tag(h.stage, 'info') + C.wait(h.waitingOn), '#/clients/' + h.client));
  return `<h1>Hiring</h1><p class="muted">Roles we are filling for clients</p>${C.list(rows, 'No open roles', 'Nothing is being hired for right now.')}`;
}

function salesPage() {
  const rows = DEALS.map(d => C.row(d.name, `${cname(d.client)} · ${money(d.value)} · close ${day(d.close)} · ${d.next}`, C.tag(d.stage, 'info') + C.wait(d.waitingOn), '#/clients/' + d.client));
  return `<h1>Sales</h1><p class="muted">Open deals</p>${C.list(rows, 'No open deals', 'The pipeline is empty.')}`;
}

// The call brief: one page that pulls from every module this role can see.
function clientPage(id) {
  const c = cl(id);
  if (!c) return C.empty('Client not found', 'Check the link or pick a client from the list.');
  const mine = items().filter(i => i.c === id);
  const us = mine.filter(i => i.w === 'us'), them = mine.filter(i => i.w === 'client');
  const msgs = MESSAGES.filter(m => m.client === id);
  const last = [...msgs].reverse().find(m => m.from === 'client');
  const unanswered = msgs.at(-1)?.from === 'client';
  const overdue = INVOICES.filter(i => i.client === id && i.status === 'Overdue' && can('finance'));
  const outstanding = INVOICES.filter(i => i.client === id && i.status !== 'Paid').reduce((s, i) => s + i.amount, 0);
  const mod = (k, t, rows) => can(k) ? C.card(t, rows.length ? rows.join('') : '<p class="muted">Nothing open.</p>') : '';
  const list = arr => arr.length ? arr.map(rowFor).join('') : '<p class="muted">Nothing.</p>';

  return `<div class="between"><div><h1>${esc(c.name)}</h1><p class="muted">${esc(c.industry)} · Account lead ${esc(c.lead)}</p></div>
      ${NEXT_CALL.client === id ? C.tag(`Call in ${NEXT_CALL.minutes} min`, 'warning') : ''}</div>
    <div class="stack">
      ${last ? `<section class="card card--quote"><div class="muted">Last thing ${esc(c.contact.name)} said · ${when(last.at)}</div>
        <p class="quote">“${esc(last.text)}”</p>
        <div class="between">${unanswered ? C.tag('Waiting on us', 'warning') : C.tag('Replied', 'success')}
        <a class="btn btn--primary btn--sm" href="mailto:${esc(c.contact.email)}">Reply to ${esc(c.contact.name)}</a></div></section>` : ''}
      <div class="cols">${C.card('Waiting on us', list(us))}${C.card(`Waiting on ${esc(c.name)}`, list(them))}</div>
      ${overdue.map(i => C.alert('warning', `${esc(i.id)} is ${Math.floor((DEMO_NOW - new Date(i.due + 'T00:00')) / 864e5)} days overdue · ${money(i.amount)}`)).join('')}
      <div class="grid">
        ${mod('projects', 'Projects', PROJECTS.filter(p => p.client === id).map(p => C.row(p.name, `${p.next} · due ${day(p.due)}`, C.tag(p.status))))}
        ${mod('finance', 'Finance', [`<div class="kv"><span>Outstanding</span><strong>${money(outstanding)}</strong></div>`,
          ...INVOICES.filter(i => i.client === id).map(i => C.row(i.id, money(i.amount), C.tag(i.status, i.status === 'Overdue' ? 'danger' : ''))) ])}
        ${mod('hiring', 'Hiring', HIRING.filter(h => h.client === id).map(h => C.row(h.title, `${h.candidates} candidates · ${h.next}`, C.tag(h.stage, 'info'))))}
        ${mod('sales', 'Sales', DEALS.filter(d => d.client === id).map(d => C.row(d.name, `${money(d.value)} · close ${day(d.close)}`, C.tag(d.stage, 'info'))))}
      </div>
    </div>`;
}

// The design system page: every token and component, shown live.
function designPage() {
  const colors = [['Background', '--c-bg'], ['Surface', '--c-surface'], ['Border', '--c-border'], ['Text', '--c-text'], ['Muted', '--c-muted'], ['Primary', '--c-primary'], ['Success', '--c-success'], ['Warning', '--c-warning'], ['Danger', '--c-danger'], ['Projects', '--c-projects'], ['Clients', '--c-clients'], ['Finance', '--c-finance'], ['Hiring', '--c-hiring'], ['Sales', '--c-sales']];
  const type = [['Display 32', 'var(--t-2xl)'], ['Heading 24', 'var(--t-xl)'], ['Subheading 20', 'var(--t-lg)'], ['Body 16', 'var(--t-base)'], ['Small 14', 'var(--t-sm)'], ['Caption 12', 'var(--t-xs)']];
  return `<h1>Design system</h1><p class="muted">Every screen uses these tokens and components. Change a token and the whole app follows.</p>
  <div class="stack">
    ${C.card('Colour', `<div class="swatches">${colors.map(([n, v]) => `<div class="swatch"><i style="background:var(${v})"></i><span><strong>${n}</strong><br><code>${v}</code></span></div>`).join('')}</div>`)}
    ${C.card('Type scale', type.map(([n, v]) => `<div style="font-size:${v}">${n} <span class="muted">${v}</span></div>`).join(''))}
    ${C.card('Spacing (4px base)', [1, 2, 3, 4, 6, 8, 12].map(n => `<div class="space"><span style="width:var(--s-${n})"></span>--s-${n}</div>`).join(''))}
    ${C.card('Components', `
      <h3>Button</h3><p><button class="btn btn--primary">Primary</button> <button class="btn btn--secondary">Secondary</button> <button class="btn btn--ghost">Ghost</button> <button class="btn btn--danger">Danger</button></p>
      <h3>Input</h3><div class="field"><label for="ds-in">Client name</label><input class="input" id="ds-in" value="Harbor Health"></div>
      <h3>Table row</h3>${C.row('Homepage redesign', 'Harbor Health · due Jan 8', C.tag('Review') + C.wait('us'), '#/projects')}
      <h3>Status tag</h3><div class="tags">${C.tag('Neutral')}${C.tag('Info', 'info')}${C.tag('Success', 'success')}${C.tag('Warning', 'warning')}${C.tag('Overdue', 'danger')}</div>
      <h3>Card</h3><div class="card"><strong>Card title</strong><p class="muted">Card body text.</p></div>
      <h3>Tabs</h3>${C.tabs([['all', 'All'], ['us', 'Waiting on us']])}
      <h3>Empty state</h3>${C.empty('Nothing here', 'Shown when a list has no items.')}
      <h3>Alert</h3>${C.alert('info', 'Info message')} ${C.alert('success', 'Success message')} ${C.alert('warning', 'Warning message')} ${C.alert('danger', 'Danger message')}`)}
  </div>`;
}

// Start the app
$('#role').innerHTML = Object.entries(ROLES).map(([k, r]) => `<option value="${k}"${k === role ? ' selected' : ''}>${r.label}</option>`).join('');
$('#role').onchange = e => { role = e.target.value; try { localStorage.setItem('role', role); } catch (err) {} route(); };
document.addEventListener('click', e => { const t = e.target.closest('[data-tab]'); if (t) { tabState[seg] = t.dataset.tab; route(); } });
addEventListener('hashchange', route);
route();
