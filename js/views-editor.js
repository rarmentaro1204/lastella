/* =====================================================================
   Scheda ricetta: editor guidato (niente più righe «Nome | q | u | %» da scrivere a mano).
   Lavora su una bozza e salva nel catalogo nel formato di sempre, così ricettari e preventivi non cambiano.
   ===================================================================== */
const RE = { path: '', arrPath: '', isNew: false, d: null, dirty: false };
const RE_UNITS = ['g', 'kg', 'ml', 'cl', 'l', 'pz', 'fette', 'mazzi'];
const RE_TAGS = ['vegano', 'vegetariano', 'senza glutine', 'senza lattosio', 'pesce', 'carne', 'piccante', 'stagionale'];
const reNeeds = () => [...(CAT.intolleranze || []).map(x => x.label), ...(CAT.allergie || []).map(x => 'Allergia ' + x.label.replace(/ \(.*\)/, '').toLowerCase()), ...(CAT.diete || []).map(x => x.label), 'Altro'];
const reScale = path => (/\.isole\./.test(path) ? 0.35 : /preEntree/.test(path) ? 0.5 : /\.entree|formaggi|dessert/.test(path) ? 0.8 : /lounge/.test(path) ? 0.3 : /menuBimbi/.test(path) ? 0.7 : 1);
const reNum = v => (v === '' || v == null ? '' : Number(String(v).replace(',', '.')));
const reFmt = x => (Math.round(x * 100) / 100).toLocaleString('it-IT');

/* bozza ↔ ricetta del catalogo */
function reDraft(r) {
  return {
    name: r.name || '', desc: r.desc || '', tags: [...(r.tags || [])],
    ing: (r.ing || []).map(l => { const i = parseIng(l); return { n: i.n, q: i.q, u: i.u || 'g', s: i.s || 0 }; }),
    proc: String(r.proc || '').split('\n').map(x => x.trim()).filter(Boolean),
    semi: [...(r.semi || [])], asm: [...(r.asm || [])],
    alts: (r.alts || []).map(a => { const s = String(a), k = s.indexOf(':'); return k > 0 ? { k: s.slice(0, k).trim(), t: s.slice(k + 1).trim() } : { k: 'Altro', t: s }; }),
  };
}
function reApply(r, d) {
  r.name = d.name.trim() || 'Senza nome'; r.desc = d.desc.trim(); r.tags = d.tags.filter(Boolean);
  r.ing = d.ing.filter(i => i.n.trim()).map(i => (i.q === '' || i.q == null || isNaN(i.q) ? i.n.trim() : `${i.n.trim()} | ${+i.q} | ${i.u || 'g'} | ${+i.s || 0}`));
  r.proc = d.proc.map(x => x.trim()).filter(Boolean).join('\n');
  r.semi = d.semi.map(x => x.trim()).filter(Boolean); r.asm = d.asm.map(x => x.trim()).filter(Boolean);
  r.alts = d.alts.filter(a => a.t.trim()).map(a => `${a.k}: ${a.t.trim()}`);
}

/* individua il percorso di una ricetta nel catalogo di un anno (per aprirla da ricettario e libreria) */
function recipePath(year, id) {
  const C = catalogByYear(year), b = `catalogs.${year}`, find = (arr, p) => { const i = (arr || []).findIndex(r => r && r.id === id); return i >= 0 ? `${p}.${i}` : ''; };
  for (let i = 0; i < C.isole.length; i++) { const x = find(C.isole[i].items, `${b}.isole.${i}.items`); if (x) return x; }
  for (let i = 0; i < C.primi.length; i++) { const x = find(C.primi[i].items, `${b}.primi.${i}.items`); if (x) return x; }
  for (const k of ['preEntree', 'entree', 'secondi', 'formaggi', 'dessert']) { const x = find(C[k], `${b}.${k}`); if (x) return x; }
  if (C.torta && C.torta.id === id) return `${b}.torta`;
  return find(C.lounge && C.lounge.dolci, `${b}.lounge.dolci`) || find(C.menuBimbi && C.menuBimbi.items, `${b}.menuBimbi.items`);
}

function reOpen(path, isNew = false) {
  const r = pget(S.settings, path); if (!r) { toast('Ricetta non trovata nel catalogo'); return; }
  Object.assign(RE, { path, isNew, d: reDraft(r), dirty: false, arrPath: path.replace(/\.\d+$/, '') });
  document.getElementById('modal-root').innerHTML = `<div class="modal-bg" id="re-bg"><div class="modal wide" id="re-modal" role="dialog" aria-label="Scheda ricetta">${reHtml()}</div></div>`;
  setTimeout(() => { const n = document.querySelector('.re-name'); if (n && isNew) { n.focus(); n.select(); } }, 30);
}
function reRender(focusSel) {
  const m = document.getElementById('re-modal'); if (!m) return;
  const body = m.querySelector('.re-body'), y = body ? body.scrollTop : 0;
  m.innerHTML = reHtml(); const b2 = m.querySelector('.re-body'); if (b2) b2.scrollTop = y;
  if (focusSel) { const el = m.querySelector(focusSel); if (el) el.focus(); }
}
const reGrossHtml = i => {
  const q = reNum(i.q), s = +i.s || 0; if (q === '' || isNaN(q)) return '<span class="muted">—</span>';
  return `${reFmt(q / (1 - s / 100))} ${esc(i.u || 'g')}<small>${s ? 'netto ' + reFmt(q) + ' + scarto ' + s + '%' : 'senza scarto'}</small>`;
};
function reListHtml(key, title, n, ph, hint) {
  const arr = RE.d[key];
  return `<div class="re-sec"><div class="re-st"><span class="n">${n}</span><h4>${title}</h4>${hint ? `<span class="hint">${hint}</span>` : ''}</div>
    <div class="re-list">${arr.map((x, i) => `<div class="re-li"><span class="k">${i + 1}</span><input type="text" data-re-li="${key}" data-i="${i}" value="${esc(x)}" placeholder="${ph}">
      <span class="ops"><button class="re-x" data-act="re-li-move" data-k="${key}" data-i="${i}" data-d="-1" title="Su" ${i ? '' : 'disabled'}>↑</button><button class="re-x" data-act="re-li-del" data-k="${key}" data-i="${i}" title="Rimuovi">✕</button></span></div>`).join('')}</div>
    <button class="re-add" data-act="re-li-add" data-k="${key}">＋ Aggiungi ${key === 'proc' ? 'una fase' : 'una voce'}</button></div>`;
}
function reHtml() {
  const d = RE.d, tags = [...new Set([...RE_TAGS, ...d.tags])], missing = d.ing.filter(i => i.n && (i.q === '' || i.q == null)).length;
  const needs = reNeeds();
  return `<div class="re-head"><div style="flex:1;min-width:0"><div class="re-k">${RE.isNew ? 'Nuova ricetta' : 'Scheda ricetta'} · catalogo ${esc(RE.path.split('.')[1] || '')}</div>
      <input type="text" class="re-name" data-re="name" value="${esc(d.name)}" placeholder="Nome del piatto">
      <input type="text" data-re="desc" value="${esc(d.desc)}" placeholder="Descrizione breve, come appare nel menù (facoltativa)" style="margin-top:6px">
      <div class="re-tags" style="margin-top:10px">${tags.map(t => `<button class="chip ${d.tags.includes(t) ? 'on' : ''}" data-act="re-tag" data-t="${esc(t)}">${esc(t)}</button>`).join('')}<button class="chip" data-act="re-tag-new">＋ etichetta</button></div></div>
    <button class="re-x" data-act="re-cancel" title="Chiudi" style="font-size:20px">✕</button></div>
  <div class="re-body">
    <div class="re-sec"><div class="re-st"><span class="n">1</span><h4>Ingredienti</h4><span class="hint">quantità <b>a persona</b>, al netto; lo scarto si aggiunge da solo</span>
      <span class="right row" style="gap:6px">${missing ? `<span class="pill warn">${missing} senza quantità</span>` : ''}<button class="btn sm alt" data-act="re-std" title="Propone quantità standard per gli ingredienti che non ne hanno">✦ Suggerisci quantità</button></span></div>
      ${d.ing.length ? `<div class="re-grid h"><span>Ingrediente</span><span>Netto a persona</span><span>Unità</span><span>Scarto %</span><span style="text-align:right">A persona compreso scarto</span><span></span></div>` : ''}
      ${d.ing.map((i, k) => `<div class="re-grid"><input type="text" data-re-ing="${k}" data-f="n" value="${esc(i.n)}" placeholder="es. Filetto di manzo"><input type="number" step="any" min="0" data-re-ing="${k}" data-f="q" value="${i.q === '' ? '' : i.q}" placeholder="—">
        <select data-re-ing="${k}" data-f="u">${[...new Set([...RE_UNITS, i.u || 'g'])].map(u => `<option ${u === (i.u || 'g') ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select>
        <input type="number" step="1" min="0" max="95" data-re-ing="${k}" data-f="s" value="${i.s || ''}" placeholder="0"><span class="re-gross" id="re-g-${k}">${reGrossHtml(i)}</span><button class="re-x" data-act="re-ing-del" data-i="${k}" title="Rimuovi">✕</button></div>`).join('')}
      <button class="re-add" data-act="re-ing-add">＋ Aggiungi ingrediente <span class="muted" style="font-weight:400">· Invio per aggiungerne un altro</span></button></div>
    ${reListHtml('proc', 'Lavorazioni', 2, 'es. Marinare la carne 2 ore', 'una fase per riga, nell\'ordine')}
    <div class="re-cols">${reListHtml('semi', 'Semilavorato', 3, 'es. Fondo bruno ridotto')}${reListHtml('asm', 'Impiattamento', 4, 'es. Piatto caldo, salsa a specchio')}
      <div class="re-sec"><div class="re-st"><span class="n">⚠</span><h4>Alternative</h4><span class="hint">per intolleranze e diete</span></div>
        ${d.alts.map((a, k) => `<div class="re-alt"><select data-re-alt="${k}" data-f="k">${[...new Set([...needs, a.k])].map(x => `<option ${x === a.k ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select><input type="text" data-re-alt="${k}" data-f="t" value="${esc(a.t)}" placeholder="cosa si serve al posto"><button class="re-x" data-act="re-alt-del" data-i="${k}">✕</button></div>`).join('')}
        <button class="re-add" data-act="re-alt-add">＋ Aggiungi alternativa</button></div></div>
  </div>
  <div class="re-foot">${RE.isNew ? '' : '<button class="btn danger sm" data-act="re-delete">Elimina ricetta</button>'}<span class="right muted small" id="re-state">${RE.dirty ? 'Modifiche non salvate' : ''}</span>
    <button class="btn alt" data-act="re-cancel">Annulla</button><button class="btn" data-act="re-save">Salva ricetta</button></div>`;
}
const reTouch = () => { RE.dirty = true; const s = document.getElementById('re-state'); if (s) s.textContent = 'Modifiche non salvate'; };
document.addEventListener('input', e => {
  const t = e.target; if (!RE.d || !t.closest || !t.closest('#re-modal')) return;
  if (t.dataset.re) RE.d[t.dataset.re] = t.value;
  else if (t.dataset.reIng !== undefined) { const i = RE.d.ing[+t.dataset.reIng], f = t.dataset.f; i[f] = f === 'q' || f === 's' ? reNum(t.value) : t.value; const g = document.getElementById('re-g-' + t.dataset.reIng); if (g) g.innerHTML = reGrossHtml(i); }
  else if (t.dataset.reLi) RE.d[t.dataset.reLi][+t.dataset.i] = t.value;
  else if (t.dataset.reAlt !== undefined) RE.d.alts[+t.dataset.reAlt][t.dataset.f] = t.value;
  else return;
  reTouch();
});
document.addEventListener('change', e => { const t = e.target; if (!RE.d || !t.closest || !t.closest('#re-modal')) return; if (t.tagName === 'SELECT') { if (t.dataset.reIng !== undefined) { RE.d.ing[+t.dataset.reIng].u = t.value; const g = document.getElementById('re-g-' + t.dataset.reIng); if (g) g.innerHTML = reGrossHtml(RE.d.ing[+t.dataset.reIng]); } else if (t.dataset.reAlt !== undefined) RE.d.alts[+t.dataset.reAlt].k = t.value; reTouch(); } });
document.addEventListener('keydown', e => {
  const t = e.target; if (!RE.d || !t.closest || !t.closest('#re-modal')) return;
  if (e.key === 'Escape') { e.preventDefault(); ACTIONS['re-cancel'](); return; }
  if (e.key !== 'Enter' || t.tagName !== 'INPUT') return;
  if (t.dataset.reIng !== undefined) { e.preventDefault(); const k = +t.dataset.reIng; RE.d.ing.splice(k + 1, 0, { n: '', q: '', u: 'g', s: 0 }); reTouch(); reRender(`[data-re-ing="${k + 1}"][data-f="n"]`); }
  else if (t.dataset.reLi) { e.preventDefault(); const k = +t.dataset.i, key = t.dataset.reLi; RE.d[key].splice(k + 1, 0, ''); reTouch(); reRender(`[data-re-li="${key}"][data-i="${k + 1}"]`); }
  else if (t.dataset.re === 'name') { e.preventDefault(); const n = document.querySelector('[data-re="desc"]'); if (n) n.focus(); }
});
ACTIONS['re-open'] = (el, ev) => { if (ev) ev.stopPropagation(); reOpen(el.dataset.path); };
ACTIONS['re-new'] = el => { const arr = pget(S.settings, el.dataset.path); if (!Array.isArray(arr)) return; const r = NEW.recipe(); r.name = ''; arr.push(r); reOpen(`${el.dataset.path}.${arr.length - 1}`, true); };
ACTIONS['re-open-id'] = (el, ev) => { if (ev) { ev.stopPropagation(); ev.preventDefault(); } const p = recipePath(+el.dataset.y, el.dataset.id.replace(/^(pv|cm|ex)-/, '')); if (!p) { toast('Questa voce non è una ricetta del catalogo'); return; } reOpen(p); };
ACTIONS['re-ing-add'] = () => { RE.d.ing.push({ n: '', q: '', u: 'g', s: 0 }); reTouch(); reRender(`[data-re-ing="${RE.d.ing.length - 1}"][data-f="n"]`); };
ACTIONS['re-ing-del'] = el => { RE.d.ing.splice(+el.dataset.i, 1); reTouch(); reRender(); };
ACTIONS['re-li-add'] = el => { const k = el.dataset.k; RE.d[k].push(''); reTouch(); reRender(`[data-re-li="${k}"][data-i="${RE.d[k].length - 1}"]`); };
ACTIONS['re-li-del'] = el => { RE.d[el.dataset.k].splice(+el.dataset.i, 1); reTouch(); reRender(); };
ACTIONS['re-li-move'] = el => { const a = RE.d[el.dataset.k], i = +el.dataset.i, j = i + +el.dataset.d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; reTouch(); reRender(); };
ACTIONS['re-alt-add'] = () => { RE.d.alts.push({ k: (CAT.intolleranze[0] || {}).label || 'Altro', t: '' }); reTouch(); reRender(`[data-re-alt="${RE.d.alts.length - 1}"][data-f="t"]`); };
ACTIONS['re-alt-del'] = el => { RE.d.alts.splice(+el.dataset.i, 1); reTouch(); reRender(); };
ACTIONS['re-tag'] = el => { const t = el.dataset.t, a = RE.d.tags, i = a.indexOf(t); i < 0 ? a.push(t) : a.splice(i, 1); reTouch(); reRender(); };
ACTIONS['re-tag-new'] = () => { const t = (prompt('Nuova etichetta (es. km zero):') || '').trim().toLowerCase(); if (!t) return; if (!RE.d.tags.includes(t)) RE.d.tags.push(t); reTouch(); reRender(); };
ACTIONS['re-std'] = () => {
  let n = 0; const sc = reScale(RE.path);
  RE.d.ing.forEach(i => { if (i.n && (i.q === '' || i.q == null)) { const x = stdQty(i.n, sc); if (x.q !== null) { Object.assign(i, { q: x.q, u: x.u, s: x.s }); n++; } } });
  reTouch(); reRender(); toast(n ? `Quantità proposte per ${n} ingredienti: valori indicativi, controllali` : 'Tutti gli ingredienti hanno già una quantità');
};
function reClose() { document.getElementById('modal-root').innerHTML = ''; RE.d = null; }
ACTIONS['re-cancel'] = () => {
  if (RE.dirty && !confirm('Chiudere senza salvare le modifiche?')) return;
  if (RE.isNew) { const arr = pget(S.settings, RE.arrPath), r = pget(S.settings, RE.path); const i = arr.indexOf(r); if (i >= 0) arr.splice(i, 1); }
  reClose(); rr();
};
ACTIONS['re-save'] = () => {
  if (!RE.d.name.trim()) { toast('Dai un nome al piatto'); const n = document.querySelector('.re-name'); if (n) n.focus(); return; }
  const r = pget(S.settings, RE.path); reApply(r, RE.d); save(); reClose(); rr(); toast('Ricetta salvata');
};
ACTIONS['re-delete'] = () => {
  if (!confirm('Eliminare questa ricetta dal catalogo? Gli eventi che l\'hanno scelta potrebbero perdere il riferimento.')) return;
  const arr = pget(S.settings, RE.arrPath), r = pget(S.settings, RE.path); if (Array.isArray(arr)) { const i = arr.indexOf(r); if (i >= 0) arr.splice(i, 1); }
  save(); reClose(); rr(); toast('Ricetta eliminata');
};

/* ---- elenco ricette del catalogo a schede ---- */
function recTile(path, r, o = {}) {
  const ing = (r.ing || []).map(parseIng), noq = ing.filter(i => i.q === '').length, fasi = String(r.proc || '').split('\n').filter(x => x.trim()).length;
  return `<div class="rtile" data-act="re-open" data-path="${path}" title="Apri la scheda ricetta"><div class="nm">${esc(r.name || 'Senza nome')}${tagHtml(r)}</div>${r.desc ? `<div class="ds">${esc(r.desc)}</div>` : ''}
    <div class="meta"><span class="${ing.length && !noq ? 'ok' : noq ? 'warn' : ''}">${ing.length} ingredienti${noq ? ` · ${noq} senza q.tà` : ''}</span><span>${fasi} fasi</span>${(r.alts || []).length ? `<span class="ok">${r.alts.length} alternative</span>` : ''}</div>
    ${o.noActions ? '' : `<div class="acts"><button class="btn ghost sm" data-act="cat-move" data-path="${o.base}" data-i="${o.i}" data-d="-1" title="Sposta prima">↑</button><button class="btn ghost sm" data-act="cat-move" data-path="${o.base}" data-i="${o.i}" data-d="1" title="Sposta dopo">↓</button><button class="btn ghost sm" data-act="cat-del" data-path="${o.base}" data-i="${o.i}" title="Elimina">🗑</button></div>`}</div>`;
}
