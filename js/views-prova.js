/* =====================================================================
   Menù · Prova menù (assaggio per i clienti) e Menù personalizzato (aziende)
   ===================================================================== */

/* ---------------------------------------------------------------- PROVA MENÙ */
const PROVA = [['antipasti', 'Antipasti', 4], ['entree', 'Entrée', 2], ['primi', 'Primi', 2], ['secondi', 'Secondi', 2]];
function provaPick(E, key, title, lim) {
  const p = E.prova, sel = p[key], path = 'prova.' + key;
  const opt = r => OPT(sel.includes(r.id), `data-tog="${path}" data-v="${r.id}" data-lim="${lim}" data-rep`, r.name, r.desc, { tags: tagHtml(r), sq: 1 });
  const groups = key === 'antipasti' ? C.isole.map(i => ({ gruppo: i.nome, items: i.items })) : key === 'primi' ? C.primi : [{ gruppo: '', items: key === 'entree' ? C.entree : C.secondi }];
  return `<div class="card"><div class="chead"><h3>${title}</h3><span class="right">${counter(sel.length, lim)}</span></div><div class="pick">${groups.map(g => (g.gruppo ? `<div class="lbl2" style="margin-top:8px">${esc(g.gruppo)}</div>` : '') + g.items.map(opt).join('')).join('')}</div></div>`;
}
function viewProva(E) {
  const p = E.prova, wines = [...C.vini.bianchi, ...C.vini.rossi, ...Object.values(C.vini.extra || {}).flat()];
  return `<div class="secthead"><div><h2>Prova menù</h2><p>La degustazione per i clienti: al posto del menù completo si scelgono <b>4 antipasti, 2 entrée, 2 primi, 2 secondi</b> e i vini da far assaggiare. Le ricette finiscono nel ricettario con le porzioni della prova.</p></div>
    <div class="row right noprint"><button class="btn alt" data-act="prova-print">🖨 Stampa scheda</button></div></div>
  <div class="card"><div class="fields"><div class="field"><label>Data della prova</label><input type="date" data-b="prova.data" value="${esc(p.data)}"></div><div class="field"><label>Ora</label><input type="time" data-b="prova.ora" value="${esc(p.ora)}"></div>
    <div class="field"><label>Persone alla prova</label><input type="number" min="1" data-b="prova.persone" data-r value="${p.persone}"></div></div></div><div class="sp"></div>
  ${PROVA.map(([k, t, l]) => provaPick(E, k, t, l) + '<div class="sp"></div>').join('')}
  <div class="card"><div class="chead"><h3>Vini in assaggio</h3><span class="right muted small">quanti vuoi · ${p.vini.length} scelti</span></div><div class="pick">${wines.map(v => OPT(p.vini.includes(v), `data-tog="prova.vini" data-v="${esc(v)}"`, v, '', { sq: 1 })).join('')}</div></div>
  <div class="sp"></div><div class="card"><div class="field"><label>Note sulla prova</label><textarea data-b="prova.note">${esc(p.note)}</textarea></div></div>`;
}
ACTIONS['prova-print'] = () => {
  const E = curEvent(), p = E.prova, C2 = catalogFor(E), IDX = recipeIndexOf(C2), nm = id => (IDX[id] || {}).name || id;
  const w = window.open('', '_blank'); if (!w) { toast('Consenti i popup per stampare'); return; }
  const blk = (t, a) => a.length ? `<h3>${t}</h3><ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  w.document.write(`<!doctype html><meta charset="utf-8"><title>Prova menù</title><style>body{font-family:Georgia,serif;margin:32px;color:#222}h1{font-weight:400;letter-spacing:.2em;text-align:center}h2{text-align:center;font-weight:400}h3{margin:18px 0 4px;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#a8907a}li{margin:3px 0}.m{text-align:center;color:#666}</style>
    <h1>LA STELLA</h1><h2>Prova menù · ${esc(evName(E))}</h2><p class="m">${p.data ? esc(fmtDate(p.data)) : ''}${p.ora ? ' · ore ' + esc(p.ora) : ''}${p.persone ? ' · ' + p.persone + ' persone' : ''}</p>
    ${blk('Antipasti', p.antipasti.map(nm))}${blk('Entrée', p.entree.map(nm))}${blk('Primi', p.primi.map(nm))}${blk('Secondi', p.secondi.map(nm))}${blk('Vini', p.vini)}${p.note ? `<h3>Note</h3><p>${esc(p.note)}</p>` : ''}<script>onload=()=>print()<\/script>`);
  w.document.close();
};

/* ---------------------------------------------------------------- MENÙ PERSONALIZZATO (aziende) · costruttore */
/* modello = { nome, prezzo, sezioni: [{ nome, items: [idRicetta] }] } — stesso formato nell'evento (E.custom) e nella libreria (settings.customMenus) */
const CMB = { act: {}, q: '', sec: '', lib: 0 };
const CM_PRESETS = ['Antipasto', 'Entrée', 'Primo', 'Secondo', 'Formaggi', 'Dolce', 'Caffè e piccola pasticceria'];
const cmCtx = ctx => (ctx === 'e' ? curEvent().custom : S.settings.customMenus[+ctx.slice(2)]);
const cmCat = ctx => (ctx === 'e' ? catalogFor(curEvent()) : catalogByYear(ROUTE.year || new Date().getFullYear()));
const cmAttr = (ctx, path) => (ctx === 'e' ? `data-b="custom.${path}"` : `data-s data-b="customMenus.${ctx.slice(2)}.${path}"`);
const cmId = ctx => 'mb-' + ctx.replace(':', '_');
const cmActive = (ctx, M) => Math.max(0, Math.min(CMB.act[ctx] ?? 0, (M.sezioni || []).length - 1));
function cmPickList(C0, ctx, M) {
  const IDX = recipeIndexOf(C0), act = cmActive(ctx, M), cur = ((M.sezioni || [])[act] || {}).items || [], q = norm(CMB.q);
  const used = new Map(); (M.sezioni || []).forEach((sz, i) => (sz.items || []).forEach(id => used.set(id, i)));
  const groups = rlibGroups(C0).filter(([n]) => !CMB.sec || n.split(' · ')[0] === CMB.sec)
    .map(([n, arr]) => [n, arr.filter(r => !q || norm(r.name + ' ' + (r.desc || '') + ' ' + n).includes(q))]).filter(([, a]) => a.length);
  return groups.map(([n, arr]) => `<div class="mb-grp">${esc(n)}</div>${arr.map(r => { const on = cur.includes(r.id), elsewhere = !on && used.has(r.id);
    return `<div class="mb-rec"><div class="nm">${esc(r.name)}${tagHtml(r)}<small>${elsewhere ? `già in «${esc(M.sezioni[used.get(r.id)].nome || 'portata ' + (used.get(r.id) + 1))}» · ` : ''}${esc(r.desc || '')}</small></div><button class="mb-add ${on ? 'in' : ''}" data-act="cm-pick" data-ctx="${ctx}" data-id="${esc(r.id)}" title="${on ? 'Togli dalla portata' : 'Aggiungi alla portata'}">${on ? '✓' : '+'}</button></div>`; }).join('')}`).join('')
    || `<div class="mb-hint">Nessuna ricetta trovata${CMB.q ? ` per «${esc(CMB.q)}»` : ''}.</div>`;
}
function cmBuilder(C0, ctx, M) {
  const IDX = recipeIndexOf(C0), lib = ctx !== 'e', secs = M.sezioni || [], act = cmActive(ctx, M), nP = secs.reduce((a, s) => a + (s.items || []).length, 0);
  const tops = [...new Set(rlibGroups(C0).map(([n]) => n.split(' · ')[0]))];
  const course = (sz, si) => `<div class="mb-course ${si === act ? 'on' : ''}" data-act="cm-act" data-ctx="${ctx}" data-si="${si}">
    <div class="ch"><span class="num">${si + 1}</span><input type="text" ${cmAttr(ctx, `sezioni.${si}.nome`)} value="${esc(sz.nome)}" placeholder="Nome della portata"><span class="pill">${(sz.items || []).length}</span>
      <button class="re-x" data-act="cm-sec-move" data-ctx="${ctx}" data-si="${si}" data-d="-1" title="Sposta su" ${si ? '' : 'disabled'}>↑</button><button class="re-x" data-act="cm-sec-move" data-ctx="${ctx}" data-si="${si}" data-d="1" title="Sposta giù" ${si < secs.length - 1 ? '' : 'disabled'}>↓</button><button class="re-x" data-act="cm-sec-del" data-ctx="${ctx}" data-si="${si}" title="Elimina portata">✕</button></div>
    <div class="dishes">${(sz.items || []).map((id, ri) => { const r = IDX[id]; return `<div class="mb-dish"><div class="nm">${esc(r ? r.name : id)}${r ? tagHtml(r) : ''}<small>${r ? esc(r.desc || '') : 'ricetta non più in catalogo'}</small></div><button class="re-x" data-act="cm-rec-move" data-ctx="${ctx}" data-si="${si}" data-ri="${ri}" data-d="-1" title="Prima" ${ri ? '' : 'disabled'}>↑</button><button class="re-x" data-act="cm-rec-del" data-ctx="${ctx}" data-si="${si}" data-ri="${ri}" title="Togli">✕</button></div>`; }).join('')
      || `<div class="mb-hint">${si === act ? '→ Scegli i piatti dall\'elenco qui a fianco' : 'Clicca qui per riempire questa portata'}</div>`}</div></div>`;
  return `<div class="mb" id="${cmId(ctx)}">
    <div class="mb-pane"><div class="hd"><input type="text" class="mb-title" ${cmAttr(ctx, lib ? 'nome' : 'titolo')} value="${esc((lib ? M.nome : M.titolo) || '')}" placeholder="Nome del menù (es. Cena aziendale)">
      <div class="mb-sum"><span class="pill">${secs.length} portate</span><span class="pill">${nP} piatti</span><label class="mb-price">€ a persona <input type="number" step="0.5" min="0" ${cmAttr(ctx, 'prezzo')} ${lib ? '' : 'data-r'} value="${M.prezzo === undefined ? '' : M.prezzo}" placeholder="0"></label></div></div>
      <div class="bd">${secs.map(course).join('') || '<div class="empty" style="padding:24px">Il menù è vuoto: aggiungi la prima portata qui sotto.</div>'}
        <div class="lbl2" style="margin:14px 0 6px">Aggiungi una portata</div><div class="mb-presets">${CM_PRESETS.map(n => `<button class="chip" data-act="cm-sec-add" data-ctx="${ctx}" data-nome="${n}">＋ ${n}</button>`).join('')}<button class="chip" data-act="cm-sec-add" data-ctx="${ctx}" data-nome="">＋ Altra</button></div></div></div>
    <div class="mb-pane mb-picker"><div class="hd"><div class="lbl2">Aggiungi piatti a</div><div style="font-weight:700;font-size:16px;margin:2px 0 10px" id="${cmId(ctx)}-lbl">${secs.length ? esc(secs[act].nome || 'Portata ' + (act + 1)) : '— crea prima una portata'}</div>
      <div class="mb-search"><input type="search" data-mbq="${ctx}" value="${esc(CMB.q)}" placeholder="Cerca un piatto o un ingrediente…"></div>
      <div class="chips" style="margin-top:10px"><button class="chip ${CMB.sec ? '' : 'on'}" data-act="cm-filter" data-ctx="${ctx}" data-v="">Tutte</button>${tops.map(t => `<button class="chip ${CMB.sec === t ? 'on' : ''}" data-act="cm-filter" data-ctx="${ctx}" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>
      <div class="bd" id="${cmId(ctx)}-list">${cmPickList(C0, ctx, M)}</div></div></div>`;
}
/* ridisegna solo il costruttore, conservando lo scorrimento dell'elenco ricette */
function cmRedraw(ctx) {
  const el = document.getElementById(cmId(ctx)); if (!el) { rr(); return; }
  const list = document.getElementById(cmId(ctx) + '-list'), y = list ? list.scrollTop : 0;
  el.outerHTML = cmBuilder(cmCat(ctx), ctx, cmCtx(ctx));
  const l2 = document.getElementById(cmId(ctx) + '-list'); if (l2) l2.scrollTop = y;
  if (ctx === 'e' && typeof refreshHeader === 'function') refreshHeader();
}
const cmChanged = ctx => { save(); cmRedraw(ctx); };
document.addEventListener('input', e => {
  const t = e.target; if (!t.dataset || t.dataset.mbq === undefined) return;
  CMB.q = t.value; const ctx = t.dataset.mbq, l = document.getElementById(cmId(ctx) + '-list'); if (l) l.innerHTML = cmPickList(cmCat(ctx), ctx, cmCtx(ctx));
});
function viewCustom(E) {
  const cu = E.custom, lib = S.settings.customMenus || [];
  return `<div class="secthead"><div><h2>Menù personalizzato</h2><p>Per aziende e richieste fuori standard: crea le portate, poi scegli i piatti dal catalogo con un clic. Le ricette vanno nel ricettario e il prezzo a persona entra nel preventivo.</p></div></div>
  <div class="card"><div class="row" style="gap:26px"><label class="switch"><input type="checkbox" data-b="custom.attivo" data-r ${cu.attivo ? 'checked' : ''}> Usa un menù personalizzato per questo evento</label>
    ${cu.attivo ? `<label class="switch"><input type="checkbox" data-b="custom.sostituisce" data-r ${cu.sostituisce ? 'checked' : ''}> Al posto della proposta Diamante <span class="muted small" style="font-weight:400">(prezzo solo a persona)</span></label>` : ''}</div>
    ${cu.attivo ? `<div class="row" style="margin-top:16px;gap:8px"><span class="lbl2">Parti da un modello</span>${lib.map((m, i) => `<button class="chip" data-act="cm-load" data-i="${i}">${esc(m.nome || 'Senza nome')}</button>`).join('') || '<span class="muted small">nessun modello ancora (Catalogo → Menù aziende)</span>'}<button class="btn sm alt right" data-act="cm-save-lib">Salva come modello</button></div>` : ''}</div>
  ${cu.attivo ? `<div class="sp"></div>${cmBuilder(C, 'e', cu)}<div class="sp"></div><div class="card"><div class="field"><label>Note sul menù</label><textarea data-b="custom.note" placeholder="es. servizio al piatto, pausa caffè alle 16">${esc(cu.note || '')}</textarea></div></div>` : ''}`;
}
/* libreria dei modelli (Catalogo → Menù aziende) */
function cmLibrary(C0) {
  const lib = S.settings.customMenus || [], i = Math.min(CMB.lib, lib.length - 1), M = lib[i];
  const card = (m, k) => { const n = (m.sezioni || []).reduce((a, s) => a + (s.items || []).length, 0); return `<div class="mb-libc ${k === i ? 'on' : ''}" data-act="cm-lib-sel" data-i="${k}"><b>${esc(m.nome || 'Senza nome')}</b><span>${(m.sezioni || []).length} portate · ${n} piatti${m.prezzo ? ' · € ' + m.prezzo + ' a persona' : ''}</span></div>`; };
  return `<div class="secthead" style="margin-bottom:12px"><div><h3>Menù per aziende</h3><p>Modelli pronti da usare negli eventi (Menù → Menù personalizzato → «Parti da un modello»).</p></div></div>
    <div class="mb-lib">${lib.map(card).join('')}<div class="mb-libc" data-act="cm-lib-add" style="border-style:dashed;text-align:center"><b style="color:var(--sand);font-size:22px">＋</b><span>Nuovo menù</span></div></div>
    ${M ? `<div class="row" style="margin-bottom:10px"><span class="lbl2">Stai modificando</span><b>${esc(M.nome || 'Senza nome')}</b><span class="right row" style="gap:6px"><button class="btn sm alt" data-act="cm-lib-dup" data-i="${i}">Duplica</button><button class="btn sm danger" data-act="cm-lib-del" data-i="${i}">Elimina</button></span></div>${cmBuilder(C0, 'l:' + i, M)}` : '<div class="empty">Nessun modello: crea il primo con «＋ Nuovo menù».</div>'}`;
}
ACTIONS['cm-act'] = (el, ev) => {
  const ctx = el.dataset.ctx, si = +el.dataset.si; if (CMB.act[ctx] === si) return; CMB.act[ctx] = si;
  if (ev && ev.target.closest('input')) { document.querySelectorAll(`#${cmId(ctx)} .mb-course`).forEach((c, k) => c.classList.toggle('on', k === si)); const M = cmCtx(ctx), l = document.getElementById(cmId(ctx) + '-list'), lb = document.getElementById(cmId(ctx) + '-lbl'); if (l) l.innerHTML = cmPickList(cmCat(ctx), ctx, M); if (lb) lb.textContent = M.sezioni[si].nome || 'Portata ' + (si + 1); return; }
  cmRedraw(ctx);
};
ACTIONS['cm-filter'] = el => { CMB.sec = el.dataset.v; cmRedraw(el.dataset.ctx); };
ACTIONS['cm-sec-add'] = el => { const ctx = el.dataset.ctx, M = cmCtx(ctx); (M.sezioni = M.sezioni || []).push({ nome: el.dataset.nome || '', items: [] }); CMB.act[ctx] = M.sezioni.length - 1; cmChanged(ctx); if (!el.dataset.nome) setTimeout(() => { const i = document.querySelector(`#${cmId(ctx)} .mb-course.on input`); if (i) i.focus(); }, 0); };
ACTIONS['cm-sec-del'] = (el, ev) => { ev.stopPropagation(); const M = cmCtx(el.dataset.ctx), sz = M.sezioni[+el.dataset.si]; if ((sz.items || []).length && !confirm(`Eliminare la portata «${sz.nome || 'senza nome'}» con i suoi ${sz.items.length} piatti?`)) return; M.sezioni.splice(+el.dataset.si, 1); cmChanged(el.dataset.ctx); };
ACTIONS['cm-sec-move'] = (el, ev) => { ev.stopPropagation(); const ctx = el.dataset.ctx, a = cmCtx(ctx).sezioni, i = +el.dataset.si, j = i + +el.dataset.d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; CMB.act[ctx] = j; cmChanged(ctx); };
ACTIONS['cm-pick'] = el => {
  const ctx = el.dataset.ctx, M = cmCtx(ctx); M.sezioni = M.sezioni || [];
  if (!M.sezioni.length) { M.sezioni.push({ nome: 'Portata 1', items: [] }); CMB.act[ctx] = 0; }
  const sz = M.sezioni[cmActive(ctx, M)], i = sz.items.indexOf(el.dataset.id); i < 0 ? sz.items.push(el.dataset.id) : sz.items.splice(i, 1); cmChanged(ctx);
};
ACTIONS['cm-rec-del'] = (el, ev) => { ev.stopPropagation(); cmCtx(el.dataset.ctx).sezioni[+el.dataset.si].items.splice(+el.dataset.ri, 1); cmChanged(el.dataset.ctx); };
ACTIONS['cm-rec-move'] = (el, ev) => { ev.stopPropagation(); const a = cmCtx(el.dataset.ctx).sezioni[+el.dataset.si].items, i = +el.dataset.ri, j = i + +el.dataset.d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; cmChanged(el.dataset.ctx); };
ACTIONS['cm-load'] = el => {
  const E = curEvent(), m = S.settings.customMenus[+el.dataset.i]; if ((E.custom.sezioni || []).length && !confirm(`Sostituire il menù attuale con «${m.nome}»?`)) return;
  Object.assign(E.custom, { titolo: m.nome || '', prezzo: m.prezzo === undefined ? '' : m.prezzo, sezioni: clone(m.sezioni || []) }); CMB.act.e = 0; save(); rr(); toast('Modello caricato: puoi modificarlo liberamente');
};
ACTIONS['cm-save-lib'] = () => {
  const E = curEvent(), cu = E.custom, nome = prompt('Nome del modello (es. Cena aziendale classica):', cu.titolo || ''); if (!nome) return;
  (S.settings.customMenus = S.settings.customMenus || []).push({ id: uid(), nome, prezzo: cu.prezzo, sezioni: clone(cu.sezioni || []) }); save(); toast('Salvato nei modelli (Catalogo → Menù aziende)'); rr();
};
ACTIONS['cm-lib-sel'] = el => { CMB.lib = +el.dataset.i; rr(); };
ACTIONS['cm-lib-add'] = () => { const lib = (S.settings.customMenus = S.settings.customMenus || []); lib.push({ id: uid(), nome: 'Nuovo menù aziende', prezzo: '', sezioni: ['Antipasto', 'Primo', 'Secondo', 'Dolce'].map(nome => ({ nome, items: [] })) }); CMB.lib = lib.length - 1; CMB.act['l:' + CMB.lib] = 0; save(); rr(); setTimeout(() => { const t = document.querySelector('.mb-title'); if (t) { t.focus(); t.select(); } }, 0); };
ACTIONS['cm-lib-dup'] = el => { const lib = S.settings.customMenus, m = clone(lib[+el.dataset.i]); m.id = uid(); m.nome = (m.nome || 'Menù') + ' (copia)'; lib.push(m); CMB.lib = lib.length - 1; save(); rr(); };
ACTIONS['cm-lib-del'] = el => { const lib = S.settings.customMenus, m = lib[+el.dataset.i]; if (!confirm(`Eliminare il modello «${m.nome}»? Gli eventi che l'hanno già usato non cambiano.`)) return; lib.splice(+el.dataset.i, 1); CMB.lib = 0; save(); rr(); };

/* ---------------------------------------------------------------- PROVE MENÙ · calendario e riepilogo di tutte le degustazioni */
const PV = { y: new Date().getFullYear(), m: new Date().getMonth(), day: '' };
const pvHas = E => E.stato !== 'Annullato' && E.prova && (E.prova.data || ['antipasti', 'entree', 'primi', 'secondi', 'vini'].some(k => (E.prova[k] || []).length));
function pvNames(E) {
  const C0 = catalogFor(E), IDX = recipeIndexOf(C0), p = E.prova, nm = id => (IDX[id] || {}).name || id;
  const isl = id => { const i = C0.isole.find(x => x.items.some(r => r.id === id)); return i ? ` <span class="muted">(${esc(i.nome)})</span>` : ''; };
  return [['Antipasti', p.antipasti.map(id => esc(nm(id)) + isl(id))], ['Entrée', p.entree.map(id => esc(nm(id)))], ['Primi', p.primi.map(id => esc(nm(id)))], ['Secondi', p.secondi.map(id => esc(nm(id)))], ['Vini', p.vini.map(esc)]];
}
function viewProve() {
  const list = S.events.filter(pvHas).sort((a, b) => (a.prova.data || '9999').localeCompare(b.prova.data || '9999') || (a.prova.ora || '').localeCompare(b.prova.ora || ''));
  const byDay = {}; list.forEach(E => { if (E.prova.data) (byDay[E.prova.data] = byDay[E.prova.data] || []).push(E); });
  const first = new Date(PV.y, PV.m, 1), lead = (first.getDay() + 6) % 7, dim = new Date(PV.y, PV.m + 1, 0).getDate(), pad = n => String(n).padStart(2, '0');
  const cells = []; for (let i = 0; i < lead; i++) cells.push('<div class="pvd off"></div>');
  for (let d = 1; d <= dim; d++) { const iso = `${PV.y}-${pad(PV.m + 1)}-${pad(d)}`, n = (byDay[iso] || []).length; cells.push(`<div class="pvd ${n ? 'has' : ''} ${PV.day === iso ? 'sel' : ''} ${iso === isoOf(new Date()) ? 'today' : ''}" data-act="pv-day" data-d="${iso}"><b>${d}</b>${n ? `<span class="pill ok">${n}</span>` : ''}${(byDay[iso] || []).slice(0, 2).map(E => `<div class="small">${esc(E.prova.ora || '')} ${esc(evName(E).split(' & ')[0])}</div>`).join('')}</div>`); }
  const shown = PV.day ? list.filter(E => E.prova.data === PV.day) : list;
  const months = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'];
  return `<div class="secthead"><div><h1>Prove menù</h1><p>Il calendario di tutte le degustazioni con le scelte fatte dai clienti. Clicca un giorno per filtrare l'elenco.</p></div></div>
  <div class="card"><div class="row" style="margin-bottom:8px"><button class="btn sm alt" data-act="pv-nav" data-d="-1">‹</button><h3 style="min-width:160px;text-align:center">${months[PV.m]} ${PV.y}</h3><button class="btn sm alt" data-act="pv-nav" data-d="1">›</button><button class="btn sm alt" data-act="pv-nav" data-d="0">Oggi</button>${PV.day ? '<button class="btn sm right" data-act="pv-day" data-d="">Mostra tutte</button>' : ''}</div>
    <div class="pvg">${['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'].map(x => `<div class="pvh">${x}</div>`).join('')}${cells.join('')}</div></div>
  <div class="sp"></div><h3 style="margin-bottom:8px">${PV.day ? 'Prove del ' + esc(fmtDate(PV.day)) : 'Tutte le prove'} <span class="muted small">(${shown.length})</span></h3>
  ${shown.map(E => { const p = E.prova; return `<div class="card" style="margin-bottom:12px"><div class="row"><h4 style="flex:1">${esc(evName(E))} <span class="muted small">· evento ${esc(E.q.data ? new Date(E.q.data + 'T12:00:00').toLocaleDateString('it-IT') : '—')}</span></h4>
      <span class="pill ${p.data ? 'ok' : 'warn'}">${p.data ? esc(new Date(p.data + 'T12:00:00').toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' })) + (p.ora ? ' · ' + esc(p.ora) : '') : 'data da fissare'}</span><span class="pill">${p.persone || 2} persone</span><a class="btn sm alt" href="#/${'e/' + E.id + '/menu/prova'}">Apri</a></div>
      <div class="grid g4" style="margin-top:8px">${pvNames(E).map(([t, a]) => `<div><div class="lbl2">${t} (${a.length})</div>${a.length ? a.map(x => `<div class="small" style="margin:2px 0">${x}</div>`).join('') : '<span class="muted small">—</span>'}</div>`).join('')}</div>${p.note ? `<p class="small muted" style="margin-top:6px">${esc(p.note)}</p>` : ''}</div>`; }).join('') || '<div class="empty">Nessuna prova menù ancora: si compilano da Menù → Prova menù, o dal portale cliente.</div>'}`;
}
ACTIONS['pv-nav'] = el => { const d = +el.dataset.d; if (!d) { PV.y = new Date().getFullYear(); PV.m = new Date().getMonth(); } else { PV.m += d; if (PV.m < 0) { PV.m = 11; PV.y--; } else if (PV.m > 11) { PV.m = 0; PV.y++; } } rr(); };
ACTIONS['pv-day'] = el => { PV.day = PV.day === el.dataset.d ? '' : el.dataset.d; rr(); };
