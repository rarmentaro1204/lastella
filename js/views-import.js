/* =====================================================================
   Aggiornamento del catalogo dal menù degustazione 2027 (area sposi La Stella).
   I piatti già presenti vengono riconosciuti per nome e descrizione e AGGIORNATI (si tengono id,
   ingredienti, lavorazioni, alternative: gli eventi che li hanno scelti non perdono nulla);
   quelli nuovi si aggiungono, quelli che non ci sono più si tolgono. Prima di applicare si vede l'anteprima.
   ===================================================================== */
const imD = (name, desc = '') => ({ name, desc });
const MENU2027 = {
  isole: [
    { nome: 'Streeturin Grill', tipo: 'show', items: [imD('Mini ribs', 'Mini costine cotte a bassa temperatura, laccate con salsa bbq e miele'), imD('Arrosticini', 'Arrosticini di pollo profumati al rosmarino'), imD('Raclettina', 'Patata novella alla piastra con Raclette fondente e pepe nero'), imD('Drink · Mini Crodino con Porto')] },
    { nome: 'Streeturin Burger', tipo: 'show', items: [imD('Cheeseburger', 'Mini hamburger alla piastra, toma, insalata dell\'orto, cipolla caramellata'), imD('Parmigiana burger', 'Mini burger vegetariano alla parmigiana di melanzane e basilico'), imD('Caesarino', 'Mini burger con Caesar salad, aneto, cuore di lattuga'), imD('Drink · Mini birra Weiss Franziskaner')] },
    { nome: 'Streeturin Tacos', tipo: 'show', items: [imD('Taco vegetariano', 'Mini taco croccante con insalatina coleslaw'), imD('Taco al salmone', 'Mini taco con tartare di salmone e maionese orientale'), imD('Mini burrito', 'Mini burrito ripieno al chili con carne e scamorza'), imD('Drink · Mini Margarita')] },
    { nome: 'Percorso enogastronomico', tipo: 'show', items: [imD('5 formaggi'), imD('2 salumi'), imD('2 oli'), imD('Pane di campagna'), imD('Grissini'), imD('Confetture'), imD('Drink · 3 etichette di vino')] },
    { nome: 'Langa Sottosopra', tipo: 'show', items: [imD('Tagliolino al tartufo', 'Mini tagliolino fritto con crema al Parmigiano e tartufo'), imD('Caponet 2.0', 'Croccante alla verza, crudo di salsiccia di vitello, fondente al Blu di Langa'), imD('Burro e acciughe', 'Crostino con burro montato alle nocciole, acciuga del Cantabrico'), imD('Drink · Nebbiolo Sour')] },
    { nome: 'Italia Verace', tipo: 'show', items: [imD('La carbonara', 'Reinterpretazione moderna con mezze maniche soffiate, carbocrema e guanciale'), imD('Le polpette', 'Polpetta con sugo della nonna, ciuffo di ricotta salata e basilico'), imD('Cicchetto veneziano', 'Con baccalà mantecato'), imD('Drink · Spritzino')] },
    { nome: 'Crudité di pesce', tipo: 'show', items: [imD('Salmerino', 'Marinato e affumicato, gel al passito di malvasia moscata, maionese alla salvia, riduzione al crescione e levistico'), imD('Tonno', 'Tartare di tonno, lime, gel di Limonaria'), imD('Gambero in purezza', 'Sale Maldon, olio IGP Sicilia'), imD('Drink · Alchemy drink in provetta')] },
    { nome: 'Territori d\'altrove', tipo: 'show', items: [imD('Merenda a Central Park', 'Morbido pan brioche in piastra, pastrami e senape'), imD('Il polpo viziato', 'Polpo rosticciato con olio alla menta, babaganush, curcuma'), imD('Hummus', 'Alla barbabietola, olio al chinotto di Savona, noci'), imD('Drink · Tè freddo al karkadè')] },
    { nome: 'Street Turin Crispy Lab', tipo: 'passaggio', items: [imD('Lo gnocco', 'Fritto, con prosciutto crudo'), imD('Gli arancini', 'Fritti, con ragù e mozzarella'), imD('Le alici', 'Fritte, con crema al «cacio e pepe» e zucchine in scapece')] },
    { nome: 'La Piola itinerante', tipo: 'passaggio', items: [imD('«Resina e Artemisia»', 'Mini sorbetto alle erbe alpine e Genepì dealcolizzato'), imD('La pala romana', 'Con mortadella, pistacchi e mozzarella'), imD('Fish & chips', 'In Piemonte')] },
    { nome: 'Radici', tipo: 'passaggio', items: [imD('L\'involtino', 'In stile thai, ripieno di coda di vitello e verdure'), imD('Cestino di sfoglia', 'Con funghi porcini e fonduta d\'alpeggio al rosmarino'), imD('La giardiniera', 'Antipasto piemontese di verdure croccanti in agrodolce')] },
    { nome: 'Ospitalità italiana', tipo: 'passaggio', items: [imD('Macaron', 'Al mirtillo salato, con spumino di brie e speck d\'anatra'), imD('Seadas salata', 'Reinterpretazione piemontese'), imD('Bignè', 'Ripieno di gorgonzola e noci, con glassa alla barbabietola')] },
  ],
  preEntree: [imD('Sorbetto al limone, nocciola cristallizzata, Hendrick\'s gin, pepe jamaicano'), imD('Sorbetto all\'estratto di zenzero e miele, tuile di Parmigiano'), imD('Tre Melisse: sorbetto, foglia, infuso')],
  entree: [imD('La Parmigiana', 'Parmigiana di melanzane destrutturata'), imD('Battuta di Fassone', 'Salsa Benedict e pan brioche'), imD('Tataki di salmone', 'In crosta di mandorle, marinato e affumicato, stracciatella ed erbette'),
    imD('Polpo', 'Rosticciato, crema di patate viola, salsa allo zafferano e prezzemolo'), imD('Bon Bon', 'Vitello tonnato secondo la ricetta tradizionale'), imD('Insalata di radici', 'Yuzu candito, cialda di semi, granita alla barbabietola')],
  primi: [
    { gruppo: 'I risotti', items: [imD('Risotto di Langa', 'Carnaroli riserva con robiolina di Langa, nocciole e frutti rossi'), imD('Risotto di primavera', 'Carnaroli riserva con crema di erbette, brodo di camomilla, mantecato al gel di agrumi, fiori')] },
    { gruppo: 'I plin', items: [imD('I Plin', 'Ravioli del plin ripieni di carne saltati nel sugo d\'arrosto, crudo di salsiccia di vitello, chips dell\'orto')] },
    { gruppo: 'Gli gnocchi', items: [imD('Gnocco verde mare', 'Gnocchetti di patate, sauté di mare e rucola'), imD('Le Ravioles', 'Gnocco della Val Varaita, crema al Parmigiano e burro nocciola')] },
    { gruppo: 'Le paste', items: [imD('Mezzi paccheri', 'Crema al «cacio e pepe», essenza e crudo di gamberi'), imD('Fusilloni', 'Crema di cicorie, croccante alle alici e limone'), imD('Pasta mischiata', 'Amatriciana di mare, guanciale')] },
  ],
  secondi: [imD('Lingotto di maialino da latte', 'Salsa alla birra, cuore di lattuga brasato all\'aceto di arancia rossa'), imD('Guanciotto confit', 'Parmentier, essenza ai porri'), imD('Filetto di bovino', 'Patata sfogliata, riduzione al vermouth'),
    imD('Millefoglie vegetale', 'Vellutata al rafano, borlotti, fondo di verdure'), imD('Merluzzo in crosta', 'Guazzetto di mare, olive'), imD('Ombrina alla piastra', 'Pescata nel Mediterraneo, purè di patate, fumetto alla barbabietola, chips')],
  dessert: [imD('Sogno il cornetto', 'Mousse al latte tostato, marmellata di albicocca, cremoso al caffè, biscuit alle mandorle'), imD('Fragole, panna & champagne', 'Mousse al cioccolato Ruby, inserto alle fragole, gelée di Champagne'),
    imD('Bavarese al cioccolato fondente', 'Caramello salato, marquise al cacao'), imD('Crostata al limone', 'Con lemon curd e meringa svizzera brunita')],
  lounge: [imD('Mignon al cocco', 'Con chutney di mango piccante'), imD('Macaron al tiramisù'), imD('Mini krapfen', 'Con crema pasticcera'), imD('Brownie al cioccolato e frutti rossi'), imD('Frutta di stagione')],
  caffe: ['Specialty coffee + orzo, decaffeinato, ginseng', 'Caffè tradizionale + orzo, decaffeinato, ginseng'],
  vini: { bianchi: ['‘Sibilla’ Langhe Arneis, Cantina Molino', '‘El Bertu’ vino bianco da uve Timorasso, L’Autin', 'Chardonnay ‘Crevoglio’ DOC, Borgo Maragliano', 'Chardonnay Brut Metodo Martinotti 8 mesi, Borgo Maragliano'],
    rossi: ['Langhe Nebbiolo DOC, Cantina Sordo', '‘Superiore’ Barbera d’Alba Superiore, Cantina Molino', '‘Ai Cruss’ Barbera d’Asti, Cantina Brema', '‘Le Querce’ Dolcetto d’Alba, Cantina Molino'] },
  consigliati: [{ nome: 'Menù Mediterraneo', entree: 'La Parmigiana', primo: 'Gnocco verde mare', secondo: 'Lingotto di maialino da latte' }, { nome: 'Menù Tradizioni', entree: 'Battuta di Fassone', primo: 'Risotto di Langa', secondo: 'Guanciotto confit' }],
};

/* ---- riconoscimento: stesso piatto se il nome coincide o se nome e descrizione si somigliano ---- */
const IM_STOP = new Set('con del della delle dei degli alla alle allo agli per una uno nel nella nei sul sui all dal dai che mini drink'.split(' '));
const imTok = s => new Set(norm(s).split(' ').filter(w => w.length >= 3 && !IM_STOP.has(w)).map(w => w.slice(0, 6)));
const imSim = (a, b) => { const A = imTok(a), B = imTok(b); if (!A.size || !B.size) return 0; let n = 0; A.forEach(x => { if (B.has(x)) n++; }); return n / Math.min(A.size, B.size); };
function imScore(nw, old) {
  const oldTitle = String(old.name || '').split(',')[0], tA = imTok(nw.name), tB = imTok(oldTitle);
  const sub = tA.size && [...tA].every(x => tB.has(x)) ? 1 : 0;
  return sub + imSim(nw.name + ' ' + nw.desc, (old.name || '') + ' ' + (old.desc || ''));
}
/* abbina la lista nuova a quella vecchia (miglior punteggio, ognuno una volta sola) */
function imMatch(newList, oldList) {
  const pairs = []; newList.forEach((n, i) => oldList.forEach((o, j) => { const s = imScore(n, o); if (s >= 0.5) pairs.push([s, i, j]); }));
  pairs.sort((a, b) => b[0] - a[0]); const byNew = {}, usedOld = new Set();
  pairs.forEach(([, i, j]) => { if (byNew[i] === undefined && !usedOld.has(j)) { byNew[i] = j; usedOld.add(j); } });
  return { byNew, removed: oldList.filter((_, j) => !usedOld.has(j)) };
}
function imNewRecipe(n, pre) {
  const r = NEW.recipe(); r.id = pre + uid(); r.name = n.name; r.desc = n.desc; if (/vegetarian/i.test(n.name + n.desc)) r.tags = ['vegetariano']; return r;
}
function imSection(oldList, newList, pre, rep, label) {
  const { byNew, removed } = imMatch(newList, oldList || []);
  const out = newList.map((n, i) => { if (byNew[i] !== undefined) { const r = clone(oldList[byNew[i]]); const ch = r.name !== n.name || (r.desc || '') !== n.desc; r.name = n.name; r.desc = n.desc; if (ch) rep.upd.push(`${label}: ${n.name}`); else rep.same++; return r; } rep.add.push(`${label}: ${n.name}`); return imNewRecipe(n, pre); });
  removed.forEach(r => rep.del.push({ label: `${label}: ${r.name}`, id: r.id }));
  return out;
}
/* costruisce il nuovo catalogo e il resoconto delle modifiche, senza toccare quello attuale */
function imPlan(C0) {
  const C = clone(C0), rep = { upd: [], add: [], del: [], isoleDel: [], same: 0 }, M = MENU2027;
  // isole: stessa isola se il nome coincide
  const oldIs = C0.isole;
  C.isole = M.isole.map(ni => {
    const o = oldIs.find(x => norm(x.nome) === norm(ni.nome) || (norm(x.nome).replace(/ /g, '') === norm(ni.nome).replace(/ /g, '')));
    if (!o) rep.add.push(`Isola: ${ni.nome}`);
    return { id: o ? o.id : 'is-' + uid(), tipo: ni.tipo, nome: ni.nome, sub: o ? o.sub : '', items: imSection(o ? o.items : [], ni.items, 'ap-', rep, ni.nome) };
  });
  oldIs.filter(o => !C.isole.some(x => x.id === o.id)).forEach(o => rep.isoleDel.push({ label: o.nome, id: o.id }));
  C.preEntree = imSection(C0.preEntree, M.preEntree, 'pe-', rep, 'Pre-entrée');
  C.entree = imSection(C0.entree, M.entree, 'en-', rep, 'Entrée');
  const oldPrimi = C0.primi.flatMap(g => g.items), allNewPrimi = M.primi.flatMap(g => g.items), primi = imSection(oldPrimi, allNewPrimi, 'pr-', rep, 'Primi');
  let k = 0; C.primi = M.primi.map(g => ({ gruppo: g.gruppo, items: g.items.map(() => primi[k++]) }));
  C.secondi = imSection(C0.secondi, M.secondi, 'se-', rep, 'Secondi');
  C.dessert = imSection(C0.dessert, M.dessert, 'de-', rep, 'Dessert nuziale');
  C.lounge = { ...C.lounge, dolci: imSection(C0.lounge.dolci, M.lounge, 'lo-', rep, 'Lounge') , caffe: M.caffe.slice() };
  C.vini = { ...C.vini, bianchi: M.vini.bianchi.slice(), rossi: M.vini.rossi.slice() };
  const find = (arr, name) => (arr.find(r => norm(r.name) === norm(name)) || {}).id || '';
  C.menuConsigliati = M.consigliati.map(m => { const o = (C0.menuConsigliati || []).find(x => norm(x.nome) === norm(m.nome)); return { id: o ? o.id : 'mc-' + uid(), nome: m.nome, entree: find(C.entree, m.entree), primo: find(C.primi.flatMap(g => g.items), m.primo), secondo: find(C.secondi, m.secondo) }; });
  // eventi che usano piatti o isole che verranno tolti
  const gone = new Set([...rep.del.map(x => x.id), ...rep.isoleDel.map(x => x.id)]), year = +Object.keys(S.settings.catalogs).find(y => S.settings.catalogs[y] === C0);
  rep.eventi = S.events.filter(E => catalogYear(E) === year && E.stato !== 'Annullato' && [...E.menu.show, ...E.menu.passaggio, ...E.menu.pre, ...E.menu.entree, ...E.menu.primi, ...E.menu.secondi, ...E.menu.lounge, E.menu.dessert, E.menu.esclusiva].some(id => gone.has(id))).map(evName);
  return { C, rep };
}
/* servizi aggiuntivi dal listino «Altri servizi» */
function imAddons(rep) {
  const A = S.settings.addons, get = id => A.find(a => a.id === id), note = t => rep.addons.push(t);
  rep.addons = [];
  const c = get('cocktail'); if (c) { c.quota = true; c.nome = 'Cocktail bar · formula illimitata open bar'; c.varianti = [{ id: (c.varianti && c.varianti[0] || {}).id || 'cb3', nome: '3 ore', prezzo: 0 }, { id: (c.varianti && c.varianti[1] || {}).id || 'cb4', nome: '4 ore', prezzo: 0 }]; note('Cocktail bar 3h / 4h: quotazione dedicata'); }
  const t = get('tisane'); if (t) { t.prezzo = 3; note('Angolo tisane: € 3 a persona'); }
  const cf = get('confettata'); if (cf) { (cf.varianti || []).forEach(v => { v.prezzo = 7; }); cf.prezzo = 7; note('Confettata & candies: € 7 a persona'); }
  const sl = get('salato'); if (sl && sl.varianti && sl.varianti[0]) { sl.varianti[0].prezzo = 5; note('Corner salato in box: da € 5 a persona'); }
  const sg = get('sigar'); if (sg) { sg.forfait = true; delete sg.quota; delete sg.perOra; sg.prezzo = 600; sg.nome = 'Sigar corner'; note('Sigar corner: € 600 forfait'); }
  if (!get('extra2dolci')) { A.push({ id: 'extra2dolci', nome: 'Extra 2 dolci a discrezione dello chef', cat: 'Dolci', desc: 'Due dolci in più, scelti dalla cucina', prezzo: 6 }); note('Nuovo: Extra 2 dolci a discrezione dello chef · € 6 a persona'); }
  ['gelati', 'pizza'].forEach(id => { const a = get(id); if (a) a.quota = true; }); note('Carretto dei gelati e Live pizza: quotazione dedicata');
}
ACTIONS['im-preview'] = () => {
  const years = Object.keys(S.settings.catalogs).map(Number).sort(), y = years.includes(2027) ? 2027 : years[years.length - 1];
  imShow(y);
};
function imShow(y) {
  const { rep } = imPlan(catalogByYear(y)), li = a => a.map(x => `<li>${esc(x.label || x)}</li>`).join('');
  openModal(`<h3>Aggiorna il menù dalla degustazione</h3><p class="muted" style="margin-top:-6px">Piatti, isole, dolci, vini e servizi presi dall'area sposi. I piatti riconosciuti mantengono ingredienti, lavorazioni e alternative.</p>
    <div class="row" style="margin:10px 0"><span class="lbl2">Catalogo</span><select id="im-y" style="width:auto">${Object.keys(S.settings.catalogs).map(yy => `<option ${+yy === y ? 'selected' : ''}>${yy}</option>`).join('')}</select>
      <span class="pill ok">${rep.upd.length + rep.same} riconosciuti</span><span class="pill">${rep.add.length} nuovi</span><span class="pill bad">${rep.del.length + rep.isoleDel.length} tolti</span></div>
    ${rep.eventi.length ? `<div class="alert bad">Attenzione: ${rep.eventi.length} eventi del ${y} hanno scelto piatti o isole che verranno tolti (${esc(rep.eventi.slice(0, 6).join(', '))}${rep.eventi.length > 6 ? '…' : ''}). In quegli eventi la scelta andrà rifatta.</div>` : ''}
    <div class="grid g3" style="margin-top:10px;font-size:13px"><div><h4>Nuovi (${rep.add.length})</h4><ul style="padding-left:18px;max-height:260px;overflow:auto">${li(rep.add)}</ul></div>
      <div><h4>Aggiornati (${rep.upd.length})</h4><ul style="padding-left:18px;max-height:260px;overflow:auto">${li(rep.upd)}</ul></div>
      <div><h4>Tolti (${rep.del.length + rep.isoleDel.length})</h4><ul style="padding-left:18px;max-height:260px;overflow:auto">${li(rep.isoleDel.map(x => ({ label: 'Isola: ' + x.label })))}${li(rep.del)}</ul></div></div>
    <p class="hint">Si aggiornano anche: vini bianchi e rossi, caffè, menù consigliati (Mediterraneo, Tradizioni) e i prezzi dei servizi aggiuntivi (tisane € 3, confettata € 7, sigar corner € 600 forfait, nuovo «Extra 2 dolci» € 6, cocktail bar su quotazione). Gli eventi che hanno già questi servizi mantengono il prezzo calcolato finora.</p>
    <div class="acts"><button class="btn alt" data-act="modal-close">Annulla</button><button class="btn" data-act="im-apply" data-y="${y}">Applica al catalogo ${y}</button></div>`);
}
document.addEventListener('change', e => { if (e.target.id === 'im-y') imShow(+e.target.value); });
ACTIONS['im-apply'] = el => {
  const y = +el.dataset.y, { C, rep } = imPlan(catalogByYear(y));
  // i preventivi già fatti non cambiano: chi aveva questi servizi tiene il prezzo calcolato finora
  let frozen = 0;
  S.events.forEach(E => ['cocktail', 'sigar', 'tisane', 'confettata', 'salato'].forEach(id => {
    const a = S.settings.addons.find(x => x.id === id), sx = E.addons && E.addons[id]; if (!a || !sx || !sx.on || (sx.prezzo !== undefined && sx.prezzo !== '' && sx.prezzo !== null)) return;
    const v = addonVariant(a, sx), unit = v ? Number(v.prezzo) : Number(a.prezzo) || 0; if (!unit) return;
    sx.prezzo = id === 'cocktail' || id === 'sigar' ? Math.round(addonQty(E, a, sx) * unit * 100) / 100 : unit; frozen++;
  }));
  S.settings.catalogs[y] = C; imAddons(rep); save(); closeModal(); rr();
  toast(`Catalogo ${y} aggiornato: ${rep.add.length} nuovi, ${rep.upd.length + rep.same} riconosciuti, ${rep.del.length + rep.isoleDel.length} tolti${frozen ? ` · prezzi mantenuti in ${frozen} servizi già scelti` : ''}`);
};
