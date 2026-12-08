/* =====================================================================
   «Si va in scena»: modalità presentazione per il servizio, una slide alla volta.
   Sequenza: buvette → isole d'aperitivo (a servizio e a passaggio) → un tavolo per slide, nell'ordine deciso in
   «Organizza live» → torta → vermouth e specialty coffee → buffet di dolci → fine serata.
   Avanzamento salvato nell'evento (E.servizio.live): si può riprendere da un altro dispositivo.
   ===================================================================== */
const LIVE = { on: false, id: '', pos: 0, wake: null };
const lvEvent = () => getEvent(LIVE.id);
const lvState = E => { E.servizio = Object.assign({ steps: {}, order: [], tavoli: [], conf: {} }, E.servizio || {}); const L = (E.servizio.live = E.servizio.live || {}); L.done = L.done || {}; L.isole = L.isole || {}; return L; };
const lvTime = iso => new Date(iso).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
const lvList = a => (a || []).filter(Boolean);

/* ---- sequenza delle slide ---- */
function liveSlides(E) {
  const C0 = catalogFor(E), IDX = recipeIndexOf(C0), m = E.menu, out = [];
  const welcome = E.addons && E.addons.buv_ben && E.addons.buv_ben.on, apBuv = m.cocktail || m.succo || (m.extraBuvette || []).length;
  if (welcome || apBuv) out.push({ key: 'buvette', type: 'buvette', title: 'Buvette' });
  const isl = ids => ids.map(id => C0.isole.find(i => i.id === id)).filter(Boolean);
  if (isl([...m.show, ...m.passaggio]).length || m.esclusiva) out.push({ key: 'isole', type: 'isole', title: 'Isole d\'aperitivo' });
  svOrder(E).forEach((t, i) => out.push({ key: 't:' + t.id, type: 'tavolo', title: t.nome || 'Tavolo ' + t.num, t, n: i + 1 }));
  out.push({ key: 'torta', type: 'torta', title: 'Torta e brindisi' });
  out.push({ key: 'vermouth', type: 'vermouth', title: 'Vermouth e specialty coffee' });
  out.push({ key: 'dolci', type: 'dolci', title: 'Buffet di dolci' });
  return out;
}

/* ---- contenuto delle slide ---- */
function lvBuvette(E) {
  const C0 = catalogFor(E), m = E.menu, ad = (E.addons && E.addons.buv_ben) || {}, a = S.settings.addons.find(x => x.id === 'buv_ben'), v = a && ad.on ? addonVariant(a, ad) : null;
  const blocks = [];
  if (ad.on) blocks.push(['Buvette di benvenuto · cerimonia', lvList([v ? v.nome : 'Buvette di benvenuto', 'Analcolico al bergamotto', 'Acqua naturale e frizzante'])]);
  blocks.push(['Buvette d\'aperitivo', lvList([C0.buvette.bollicina, m.cocktail && 'Cocktail · ' + m.cocktail, m.succo && 'Succo di frutta · ' + m.succo, ...(C0.buvette.fissi || []), ...(m.extraBuvette || []).map(x => 'Extra · ' + x)])]);
  return `<div class="lv-cols">${blocks.map(([t, a2]) => `<div class="lv-card"><h4>${esc(t)}</h4>${a2.map(x => `<div class="lv-line">${esc(x)}</div>`).join('')}</div>`).join('')}</div>`;
}
function lvIsole(E, L) {
  const C0 = catalogFor(E), IDX = recipeIndexOf(C0), m = E.menu;
  const col = (title, ids) => `<div class="lv-card"><h4>${title}</h4>${ids.map(id => C0.isole.find(i => i.id === id)).filter(Boolean).map(i => `<label class="lv-isola ${L.isole[i.id] ? 'ok' : ''}"><input type="checkbox" data-act="lv-isola" data-id="${i.id}" ${L.isole[i.id] ? 'checked' : ''}><span class="bx"></span><div><b>${esc(i.nome)}</b><div class="lv-sub">${i.items.map(r => esc(r.name)).join(' · ')}</div></div></label>`).join('') || '<p class="lv-muted">Nessuna isola</p>'}</div>`;
  return `<div class="lv-cols">${col('Isole a servizio · show-cooking', m.show)}${col('Isole a passaggio', m.passaggio)}</div>${m.esclusiva && IDX[m.esclusiva] ? `<div class="lv-note">Ricetta in esclusiva: <b>${esc(IDX[m.esclusiva].name)}</b></div>` : ''}`;
}
function lvTavolo(E, t) {
  const k = svComanda(E, t), cs = svCourses(E).filter(c => c.key !== 'aperitivo' && c.key !== 'lounge'), conf = (E.servizio.conf || {});
  const kids = k.gs.filter(x => x.g.fascia === 'Bambino' || x.g.fascia === 'Neonato').length;
  const summary = k.arr.map(gr => `<span class="lv-chip ${gr.key === 'std' ? '' : 'alert'}"><b>${gr.list.length} ×</b> ${esc(gr.label)}</span>`).join('');
  const seat = x => { const f = SeatPlan.flagsOf(x.g), mods = x.g.mods || [], need = f.length || mods.length;
    return `<div class="lv-seat ${need ? 'need' : ''} ${conf[x.g.id] ? 'ok' : ''}"><span class="n">${x.i + 1}</span><div class="w"><b>${esc(svName(x.g))}</b><span class="lv-sub">${esc(x.g.fascia)}${x.g.seggiolone ? ' · 🪑 seggiolone' : ''}</span>
      ${f.length ? `<div class="fls">${SeatPlan.flagHtml(f)}</div>` : ''}${mods.map(md => `<div class="lv-mod">${esc(svCourseName(E, md.c))}: ${esc(md.t)}</div>`).join('')}</div></div>`; };
  const alts = k.arr.filter(gr => gr.key !== 'std').map(gr => `<div class="lv-alt"><b>${gr.list.length} × ${esc(gr.label)}</b> <span class="lv-sub">(${gr.list.map(x => 'posto ' + (x.i + 1)).join(', ')})</span>
    ${gr.mods && gr.mods.length ? `<div class="lv-sub"><b>Modifiche:</b> ${gr.mods.map(esc).join(' · ')}</div>` : ''}
    ${gr.alt.map(c => c.righe.filter(r => r.alts.length).map(r => `<div class="lv-sub"><b>${esc(c.corso)}</b> · ${esc(r.piatto)} → <b>${r.alts.map(esc).join(' / ')}</b></div>`).join('')).join('')}</div>`).join('');
  return `<div class="lv-meta"><span>${k.gs.length} persone</span><span>${kids} bambini</span><span>${t.forma === 'rett' ? 'rettangolare' : 'tondo'}</span></div>
    <div class="lv-summary">${summary || '<span class="lv-muted">Nessun commensale a questo tavolo</span>'}</div>
    <div class="lv-grid"><div class="lv-card"><h4>Menù</h4>${cs.map(c => `<div class="lv-course"><b>${esc(c.nome.replace(' (menù personalizzato)', ''))}</b>${c.piatti.map(p => `<div>${esc(p)}</div>`).join('')}</div>`).join('') || '<p class="lv-muted">Menù non compilato</p>'}</div>
      <div class="lv-card wide"><h4>Commensali</h4><div class="lv-seats">${k.gs.map(seat).join('') || ''}</div>${alts ? `<div class="lv-alts"><h4>Intolleranze · alternative</h4>${alts}</div>` : ''}</div></div>`;
}
function lvTorta(E) { const C0 = catalogFor(E), IDX = recipeIndexOf(C0), m = E.menu; return `<div class="lv-cols"><div class="lv-card"><h4>Torta</h4><div class="lv-line">${esc(C0.torta ? C0.torta.name : 'Torta da taglio')}</div>${C0.torta && C0.torta.desc ? `<div class="lv-sub">${esc(C0.torta.desc)}</div>` : ''}${m.dessert && IDX[m.dessert] ? `<h4 style="margin-top:18px">Dessert nuziale</h4><div class="lv-line">${esc(IDX[m.dessert].name)}</div><div class="lv-sub">${esc(IDX[m.dessert].desc || '')}</div>` : ''}</div>
  <div class="lv-card"><h4>Brindisi</h4><div class="lv-line">${esc(C0.brindisi || 'Spumante Brut e Moscato d’Asti')}</div><div class="lv-sub">Spumante Brut · Moscato d’Asti</div></div></div>`; }
function lvVermouth(E) {
  const C0 = catalogFor(E), L0 = C0.lounge || {}, m = E.menu, cf = Array.isArray(L0.caffe) ? L0.caffe : lvList([L0.caffe]), t = x => (Array.isArray(x) ? x.join(' · ') : x);
  return `<div class="lv-cols"><div class="lv-card"><h4>Vermouth corner</h4><div class="lv-line">${esc(t(L0.vermouth) || 'Vermouth bianco e rosso')}</div>${L0.amari ? `<h4 style="margin-top:18px">Amari</h4><div class="lv-line">${esc(t(L0.amari))}</div>` : ''}</div>
  <div class="lv-card"><h4>Specialty coffee</h4>${cf.map(x => `<div class="lv-line">${esc(x)}</div>`).join('')}${m.caffeAlt ? `<div class="lv-note">Alternativa richiesta: <b>${esc(m.caffeAlt)}</b></div>` : ''}</div></div>`;
}
function lvDolci(E) {
  const IDX = recipeIndexOf(catalogFor(E)), ids = E.menu.lounge || [];
  return `<div class="lv-card"><h4>Piccola pasticceria · lounge bar</h4><div class="lv-dolci">${ids.map(id => `<div class="lv-line">${esc((IDX[id] || {}).name || id)}</div>`).join('') || '<p class="lv-muted">Nessun dolce selezionato</p>'}</div></div>`;
}

/* ---- schermata ---- */
const LV_BTN = { buvette: 'Buvette pronta', isole: 'Tutte le isole pronte', tavolo: 'Servito', torta: 'Torta servita', vermouth: 'Servito', dolci: 'Buffet servito' };
function liveRender() {
  const root = document.getElementById('live-root'); if (!root || !LIVE.on) return;
  const E = lvEvent(); if (!E) { liveClose(); return; } const L = lvState(E), sl = liveSlides(E);
  LIVE.pos = Math.max(0, Math.min(LIVE.pos, sl.length));
  const dots = sl.map((s, i) => `<button class="lv-dot ${i === LIVE.pos ? 'cur' : ''} ${L.done[s.key] ? 'done' : ''}" data-act="lv-go" data-i="${i}" title="${esc(s.title)}">${s.type === 'tavolo' ? s.n : ''}</button>`).join('');
  if (LIVE.pos >= sl.length) {
    root.innerHTML = `<div class="lv-top"><b>LA STELLA</b><span>${esc(evName(E))}</span><button class="lv-x" data-act="lv-exit">Chiudi</button></div>
      <div class="lv-stage"><div class="lv-end"><h1>Serata conclusa</h1><p>Grazie a tutto il team.</p><div class="lv-times">${sl.filter(s => L.done[s.key]).map(s => `<div><span>${lvTime(L.done[s.key])}</span>${esc(s.title)}</div>`).join('')}</div></div></div>
      <div class="lv-bar"><button class="lv-ghost" data-act="lv-back">‹ Indietro</button><button class="lv-go" data-act="lv-exit">Chiudi</button></div>`; return;
  }
  const s = sl[LIVE.pos], done = L.done[s.key];
  const body = { buvette: () => lvBuvette(E), isole: () => lvIsole(E, L), tavolo: () => lvTavolo(E, s.t), torta: () => lvTorta(E), vermouth: () => lvVermouth(E), dolci: () => lvDolci(E) }[s.type]();
  const allIsole = s.type !== 'isole' || [...E.menu.show, ...E.menu.passaggio].every(id => L.isole[id]);
  const sub = s.type === 'tavolo' ? `${s.n}° tavolo su ${sl.filter(x => x.type === 'tavolo').length}` : `Slide ${LIVE.pos + 1} di ${sl.length}`;
  root.innerHTML = `<div class="lv-top"><b>LA STELLA</b><span>${esc(evName(E))}</span><div class="lv-dots">${dots}</div><button class="lv-x" data-act="lv-exit">Esci</button></div>
    <div class="lv-stage"><div class="lv-head"><div class="lv-kicker">${esc(sub)}</div><h1>${esc(s.title)}</h1>${done ? `<span class="lv-done">✓ ${esc(s.type === 'tavolo' ? 'servito' : 'confermato')} alle ${lvTime(done)} <button class="lv-undo" data-act="lv-undo">annulla</button></span>` : ''}</div>${body}</div>
    <div class="lv-bar"><button class="lv-ghost" data-act="lv-back" ${LIVE.pos === 0 ? 'disabled' : ''}>‹ Indietro</button>
      ${s.type === 'isole' && !allIsole ? '<button class="lv-ghost" data-act="lv-isole-all">Segna tutte pronte</button>' : ''}
      <button class="lv-go" data-act="lv-next" ${allIsole ? '' : 'disabled'}>✓ ${LV_BTN[s.type]}</button></div>`;
  const stage = root.querySelector('.lv-stage'); if (stage) stage.scrollTop = 0;
}
function liveStart(E) {
  const L = lvState(E), sl = liveSlides(E); LIVE.on = true; LIVE.id = E.id;
  const first = sl.findIndex(s => !L.done[s.key]); LIVE.pos = first < 0 ? 0 : first;
  if (!L.started) L.started = new Date().toISOString(); save();
  let root = document.getElementById('live-root'); if (!root) { root = document.createElement('div'); root.id = 'live-root'; document.body.appendChild(root); }
  document.body.classList.add('lv-on'); liveRender();
  try { const el = document.documentElement; if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); } catch {}
  try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(w => { LIVE.wake = w; }).catch(() => {}); } catch {}
}
function liveClose() {
  LIVE.on = false; document.body.classList.remove('lv-on'); const r = document.getElementById('live-root'); if (r) r.remove();
  try { if (document.fullscreenElement) document.exitFullscreen(); } catch {} try { if (LIVE.wake) LIVE.wake.release(); } catch {} LIVE.wake = null; rr();
}
const lvMark = key => { const E = lvEvent(), L = lvState(E); L.done[key] = new Date().toISOString(); save(); };
ACTIONS['live-start'] = () => { const E = curEvent(); if (!E) return; if (!E.tables.length) { toast('Crea prima i tavoli e la mappa (Evento → Tavoli e mappa)'); return; } liveStart(E); };
ACTIONS['lv-next'] = () => { const E = lvEvent(), sl = liveSlides(E), s = sl[LIVE.pos]; if (!s) return; lvMark(s.key); LIVE.pos++; liveRender(); };
ACTIONS['lv-back'] = () => { if (LIVE.pos > 0) { LIVE.pos--; liveRender(); } };
ACTIONS['lv-go'] = el => { LIVE.pos = +el.dataset.i; liveRender(); };
ACTIONS['lv-undo'] = () => { const E = lvEvent(), L = lvState(E), s = liveSlides(E)[LIVE.pos]; if (s) { delete L.done[s.key]; save(); liveRender(); } };
ACTIONS['lv-exit'] = () => { if (!confirm('Uscire da «Si va in scena»? L\'avanzamento resta salvato.')) return; liveClose(); };
ACTIONS['lv-isola'] = el => { const L = lvState(lvEvent()); el.checked ? (L.isole[el.dataset.id] = true) : delete L.isole[el.dataset.id]; save(); liveRender(); };
ACTIONS['lv-isole-all'] = () => { const E = lvEvent(), L = lvState(E); [...E.menu.show, ...E.menu.passaggio].forEach(id => { L.isole[id] = true; }); save(); liveRender(); };
document.addEventListener('change', e => { const t = e.target; if (t.dataset && t.dataset.act === 'lv-isola') ACTIONS['lv-isola'](t); });
document.addEventListener('keydown', e => {
  if (!LIVE.on || e.target.closest('input,textarea,select')) return;
  if (e.key === 'Enter' || e.key === 'ArrowRight') { const b = document.querySelector('#live-root .lv-go:not([disabled])'); if (b) { e.preventDefault(); b.click(); } }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); ACTIONS['lv-back'](); }
  else if (e.key === 'Escape') { e.preventDefault(); ACTIONS['lv-exit'](); }
});
/* aggiornamenti dei colleghi (stesso evento su un altro dispositivo): ridisegna senza cambiare slide */
function liveRefresh() { if (LIVE.on) liveRender(); }

/* ---------------------------------------------------------------- ORGANIZZA LIVE */
function liveOrgHtml(E) {
  const order = svOrder(E), L = lvState(E), sl = liveSlides(E), unseated = E.guests.filter(g => !seatOf(E, g.id)).length;
  const need = t => t.seats.map(id => id && E.guests.find(g => g.id === id)).filter(Boolean).filter(g => SeatPlan.flagsOf(g).length || (g.mods || []).length).length;
  const warn = [!E.tables.length && 'Non ci sono tavoli: crea la mappa in Evento → Tavoli e mappa.', unseated && `${unseated} invitati non hanno ancora un posto.`, !E.menu.dessert && 'Dessert nuziale non scelto.'].filter(Boolean);
  const hasServ = E.servizio && (E.servizio.tavoli || []).length;
  return `<h3>Organizza live</h3><p class="muted" style="margin-top:-6px">Decidi l'ordine in cui si servono i tavoli (lo detta la caposala). Poi premi «Si va in scena».</p>
    ${warn.length ? `<div class="alert" style="margin-bottom:12px">${warn.map(esc).join('<br>')}</div>` : ''}
    <div class="row" style="gap:8px;margin-bottom:10px"><input type="text" id="lo-ord" style="max-width:360px" placeholder="es. 1 3 7 2 4 …" value="${esc(order.map(t => t.num).join(' '))}"><button class="btn sm" data-act="lo-ord-set">Imposta ordine</button><span class="muted small">scrivi i numeri nell'ordine di servizio</span></div>
    <div class="lo-list">${order.map((t, i) => `<div class="lo-row"><span class="lo-n">${i + 1}</span><b>${esc(t.nome || 'Tavolo ' + t.num)}</b><span class="muted small">${t.seats.filter(Boolean).length} persone</span>${need(t) ? `<span class="pill bad">⚠ ${need(t)} con esigenze</span>` : ''}${L.done['t:' + t.id] ? '<span class="pill ok">servito</span>' : ''}<span class="right row" style="gap:2px"><button class="btn ghost sm" data-act="lo-move" data-t="${t.id}" data-d="-1" ${i ? '' : 'disabled'}>↑</button><button class="btn ghost sm" data-act="lo-move" data-t="${t.id}" data-d="1" ${i < order.length - 1 ? '' : 'disabled'}>↓</button></span></div>`).join('') || '<p class="muted">Nessun tavolo</p>'}</div>
    <h4 style="margin:18px 0 8px">Sequenza della serata</h4><div class="lo-seq">${sl.map((s, i) => `<span class="pill ${L.done[s.key] ? 'ok' : ''}">${i + 1} · ${esc(s.type === 'tavolo' ? s.title : s.title)}</span>`).join('')}</div>
    ${!hasServ ? '<p class="hint" style="margin-top:8px">Nessun ordine impostato: i tavoli vanno in ordine di numero.</p>' : ''}
    <div class="acts"><button class="btn danger sm" data-act="lo-reset" ${Object.keys(L.done).length ? '' : 'disabled'}>Azzera avanzamento</button><span class="grow"></span><button class="btn alt" data-act="modal-close">Chiudi</button><button class="btn" data-act="lo-go">🎭 Si va in scena</button></div>`;
}
ACTIONS['live-org'] = () => { const E = curEvent(); if (E) openModal(liveOrgHtml(E)); };
const loRedraw = () => { const E = curEvent(), m = document.querySelector('#modal-root .modal'); if (E && m) m.innerHTML = liveOrgHtml(E); };
ACTIONS['lo-ord-set'] = () => {
  const E = curEvent(), nums = ($('#lo-ord').value.match(/\d+/g) || []).map(Number), ids = [];
  nums.forEach(n => { const t = E.tables.find(x => x.num === n); if (t && !ids.includes(t.id)) ids.push(t.id); });
  (E.servizio = E.servizio || {}).tavoli = ids; save(); loRedraw(); toast('Ordine impostato: ' + ids.length + ' tavoli');
};
ACTIONS['lo-move'] = el => {
  const E = curEvent(), ids = svOrder(E).map(t => t.id), i = ids.indexOf(el.dataset.t), j = i + +el.dataset.d; if (j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]]; (E.servizio = E.servizio || {}).tavoli = ids; save(); loRedraw();
};
ACTIONS['lo-reset'] = () => { if (!confirm('Azzerare l\'avanzamento della serata (servito/pronto)?')) return; const L = lvState(curEvent()); L.done = {}; L.isole = {}; delete L.started; save(); loRedraw(); };
ACTIONS['lo-go'] = () => { closeModal(); ACTIONS['live-start'](); };
