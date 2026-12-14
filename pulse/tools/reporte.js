#!/usr/bin/env node
/* Genera un reporte PDF de MetisOps Pulse en español, inglés y portugués a partir de los datos del repositorio.
   Uso (desde la raíz del repositorio, con un servidor estático en http://localhost:8765):
     python3 -m http.server 8765 &
     node pulse/tools/reporte.js PD-20261207          (los tres idiomas)
     node pulse/tools/reporte.js PD-20261207 en       (solo un idioma)
   Entradas: data.json, pulse/data/historial.json, pulse/data/mercados.json y los textos editoriales
   pulse/reportes/textos/<código>.json (español), <código>.en.json (inglés) y <código>.pt.json (portugués).
   Las tres versiones usan las mismas cifras; solo cambia el idioma.
   Salidas por idioma: pulse/reportes/<año>/<código>[-en|-pt].pdf, su miniatura .png y la instantánea .json
   con los datos usados; y la entrada de la edición en pulse/reportes/index.json.
   Todos los cálculos son determinísticos; los textos vienen de los archivos de textos. */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const rd = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const code = process.argv[2], args = process.argv.slice(3), only = args.find(a => !a.startsWith('--'));
const correctIndices = args.includes('--correct-indices');
if (!code) { console.error('Indique el código, por ejemplo PD-20261207'); process.exit(1); }
const LANGS = only ? [only] : ['es', 'en', 'pt'];
const data = rd('data.json'), H = rd('pulse/data/historial.json').series, M = rd('pulse/data/mercados.json');
const textFile = L => 'pulse/reportes/textos/' + code + (L === 'es' ? '' : '.' + L) + '.json';
for (const L of LANGS) if (!fs.existsSync(path.join(ROOT, textFile(L)))) { console.error('Falta el archivo de textos ' + textFile(L)); process.exit(1); }

// Etiquetas de las tablas en cada idioma.
const G = {
  es: { mon: ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'], loc: 'es-CL',
    usdo: 'pesos por US$ (observado)', lb: 'US$ por libra', bbl: 'US$ por barril', oz: 'US$ por onza', t: 'US$ por tonelada', tg: 'US$ por tonelada (GFEX)', feu: 'US$ por FEU (Drewry WCI)', feu2: 'US$ por FEU', pts: 'puntos', pesos: 'pesos', usd: 'pesos por US$',
    cu: 'Cobre', brent: 'Petróleo Brent', wti: 'Petróleo WTI', gold: 'Oro', li: 'Carbonato de litio', wci: 'Flete contenedor 40\'', wci2: 'Flete contenedor 40\' (WCI)', uf: 'Unidad de Fomento', dolo: 'Dólar observado', dol: 'Dólar', euro: 'Euro',
    ipc: 'IPC, var. mensual', tpm: 'TPM', imacec: 'Imacec, var. anual', unemp: 'Desempleo', since: 'desde', trim: 'trim. a', pend: 'fuente pendiente', bcch: 'Banco Central de Chile',
    def: 'observado o cierre según fuente diaria', ipcOf: 'IPC de {m}', imOf: 'Imacec de {m}', mvar: 'variación mensual · INE', yvar: 'variación anual · Banco Central de Chile', q3: 'trimestre agosto-octubre · INE', vs: 'vs.',
    months: ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'], page: 'Página {p} de {t}' },
  en: { mon: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], loc: 'en-US',
    usdo: 'CLP per US$ (observed)', lb: 'US$ per lb', bbl: 'US$ per barrel', oz: 'US$ per ounce', t: 'US$ per tonne', tg: 'US$ per tonne (GFEX)', feu: 'US$ per FEU (Drewry WCI)', feu2: 'US$ per FEU', pts: 'points', pesos: 'pesos', usd: 'CLP per US$',
    cu: 'Copper', brent: 'Brent crude', wti: 'WTI crude', gold: 'Gold', li: 'Lithium carbonate', wci: '40ft container freight', wci2: '40ft container freight (WCI)', uf: 'Unidad de Fomento (UF)', dolo: 'Observed dollar', dol: 'Dollar', euro: 'Euro',
    ipc: 'CPI, monthly change', tpm: 'Policy rate', imacec: 'Imacec, y/y', unemp: 'Unemployment', since: 'since', trim: 'quarter to', pend: 'source pending', bcch: 'Central Bank of Chile',
    def: 'observed rate or close per daily source', ipcOf: '{m} CPI', imOf: '{m} Imacec', mvar: 'monthly change · INE', yvar: 'year-on-year · Central Bank of Chile', q3: 'August-October quarter · INE', vs: 'vs.',
    months: ['January','February','March','April','May','June','July','August','September','October','November','December'], page: 'Page {p} of {t}' },
  pt: { mon: ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'], loc: 'pt-BR',
    usdo: 'pesos por US$ (observado)', lb: 'US$ por libra', bbl: 'US$ por barril', oz: 'US$ por onça', t: 'US$ por tonelada', tg: 'US$ por tonelada (GFEX)', feu: 'US$ por FEU (Drewry WCI)', feu2: 'US$ por FEU', pts: 'pontos', pesos: 'pesos', usd: 'pesos por US$',
    cu: 'Cobre', brent: 'Petróleo Brent', wti: 'Petróleo WTI', gold: 'Ouro', li: 'Carbonato de lítio', wci: 'Frete contêiner 40\'', wci2: 'Frete contêiner 40\' (WCI)', uf: 'Unidad de Fomento (UF)', dolo: 'Dólar observado', dol: 'Dólar', euro: 'Euro',
    ipc: 'IPC, var. mensal', tpm: 'Taxa básica', imacec: 'Imacec, var. anual', unemp: 'Desemprego', since: 'desde', trim: 'trim. até', pend: 'fonte pendente', bcch: 'Banco Central do Chile',
    def: 'observado ou fechamento conforme a fonte diária', ipcOf: 'IPC de {m}', imOf: 'Imacec de {m}', mvar: 'variação mensal · INE', yvar: 'variação anual · Banco Central do Chile', q3: 'trimestre agosto-outubro · INE', vs: 'vs.',
    months: ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'], page: 'Página {p} de {t}' }
};

const ser = (k, tok) => (H[k] || []).filter(p => !tok || String(p[2] || '').includes(tok)).map(p => ({ d: p[0], v: p[1], f: p[2] }));
const at = (s, d) => { let r = null; for (const p of s) if (p.d <= d) r = p; return r; };
const pct = (a, b) => (a && b && a.v ? (b.v / a.v - 1) * 100 : null);
function prevBusiness(d) { const t = new Date(d + 'T12:00:00Z'); do { t.setUTCDate(t.getUTCDate() - 1); } while ([0, 6].includes(t.getUTCDay())); return t.toISOString().slice(0, 10); }
const COM = { brent: 0, wti: 1, oro: 2, litio: 3, wci: 4 };
const SAME = { litio: 'GFEX' };
function newsFromHistory(from, to, max) {
  const shas = execFileSync('git', ['-C', ROOT, 'log', '--format=%H', '--', 'data.json']).toString().trim().split('\n');
  const seen = new Map();
  for (const sha of shas) {
    let d; try { d = JSON.parse(execFileSync('git', ['-C', ROOT, 'show', sha + ':data.json']).toString()); } catch (e) { continue; }
    for (const n of d.news || []) if (!seen.has(n.url) && n.fecha >= from && n.fecha <= to) seen.set(n.url, n);
  }
  return [...seen.values()].sort((a, b) => (a.fecha < b.fecha ? 1 : -1)).slice(0, max);
}

// Daily editions use completed sessions strictly before the local cutoff date.
function indexAt(id, cutoff) {
  const m = M.indices.find(i => i.id === id);
  const candidates = m ? [...(m.historial || []), m] : [];
  const valid = candidates.filter(p => typeof p.valor === 'number' && Number.isFinite(p.valor) && p.valor > 0 &&
    /^\d{4}-\d{2}-\d{2}$/.test(p.fecha || '') && p.fecha < cutoff.slice(0, 10) && p.fuente && /^https:\/\//.test(p.url || '') &&
    typeof p.var_pct === 'number' && Number.isFinite(p.var_pct));
  valid.sort((a,b) => b.fecha.localeCompare(a.fecha));
  if (!valid.length) throw new Error('Sin cierre verificable de ' + id + ' al corte ' + cutoff);
  const selected = valid[0];
  // Conservative freshness guard; long exchange holidays require reviewed data.
  const age = (Date.parse(cutoff.slice(0,10)) - Date.parse(selected.fecha)) / 86400000;
  if (!Number.isFinite(age) || age > 4) throw new Error('Cierre desactualizado de ' + id + ': ' + selected.fecha + ' al corte ' + cutoff);
  return selected;
}
function indexRow(id, cutoff, L) {
  const p = indexAt(id, cutoff), g = G[L];
  return { nombre: id === 'ipsa' ? 'MSCI IPSA' : 'S&P 500', unidad: g.pts, valor: p.valor,
    valor_txt: new Intl.NumberFormat(g.loc, {minimumFractionDigits:2,maximumFractionDigits:2}).format(p.valor),
    var: p.var_pct, fecha: p.fecha, fuente: p.fuente, url: p.url };
}
function validateMonitor(R) {
  for (const m of R.monitor || []) {
    if (typeof m.valor !== 'number' || !Number.isFinite(m.valor) || m.valor <= 0 || !m.fecha || !m.fuente ||
        (m.var != null && !Number.isFinite(m.var))) throw new Error('Monitor inválido: ' + m.nombre);
    // Observed FX and UF can be officially published before their effective dates.
    if (!['USD/CLP','Unidad de Fomento','Unidad de Fomento (UF)'].includes(m.nombre) &&
        m.fecha > R.corte.slice(0,10)) throw new Error('Dato posterior al corte: ' + m.nombre);
  }
}
function build(L) {
  const g = G[L], X = rd(textFile(L));
  const nf = (n, d) => new Intl.NumberFormat(g.loc, { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
  const fd = d => d ? (L === 'en' ? g.mon[+d.slice(5, 7) - 1] + ' ' + (+d.slice(8, 10)) : (+d.slice(8, 10)) + ' ' + g.mon[+d.slice(5, 7) - 1]) : '—';
  const mo = d => g.mon[+d.slice(5, 7) - 1] + ' ' + d.slice(0, 4);
  const dd = d => fd(d) + ' ' + d.slice(0, 4);
  const pick = o => (o && (o[L] || o.es)) || '';
  const simpleNews = n => ({ fecha: n.fecha, fuente: n.fuente, url: n.url, tema: pick(n.tema), titular: pick(n.titular), resumen: pick(n.resumen) });
  function comRow(k, nombre, unidad, dec) {
    const c = data.commodities[COM[k]], s = ser(k, SAME[k]);
    const i = s.findIndex(p => p.d === c.fecha), prev = i > 0 ? s[i - 1] : null;
    return { nombre, unidad, valor: c.valor, valor_txt: 'US$ ' + nf(c.valor, dec), fecha: c.fecha, fuente: c.fuente,
      var: prev ? pct(prev, { v: c.valor }) : null, desde: prev && prev.d < prevBusiness(c.fecha) ? prev.d : null };
  }
  function liveRow(k, nombre, unidad, dec, pre, override) {
    const f = override || data.fallback[k], s = ser(k);
    const prev = override ? { d: override.fecha_anterior, v: override.anterior } : (() => { const i = s.findIndex(p => p.d === f.fecha); return i > 0 ? s[i - 1] : null; })();
    return { nombre, unidad, valor: f.valor, valor_txt: pre + nf(f.valor, dec), fecha: f.fecha, fuente: override ? override.fuente : g.bcch,
      var: prev ? pct(prev, { v: f.valor }) : null, desde: prev && prev.d < prevBusiness(f.fecha) ? prev.d : null };
  }
  const R = { codigo: code, lang: L, tipo: X.tipo, fecha: X.fecha, corte: X.corte, textos: X, series: {}, series_def: {} };
  if (X.tipo === 'daily') {
    const F = data.fallback, dol = X.dolar_observado || F.dolar;
    R.monitor = [
      liveRow('dolar', 'USD/CLP', g.usdo, 2, '$', X.dolar_observado),
      liveRow('libra_cobre', g.cu, g.lb, 2, 'US$ '),
      comRow('brent', g.brent, g.bbl, 2), comRow('wti', g.wti, g.bbl, 2),
      indexRow('ipsa', X.corte, L), indexRow('sp500', X.corte, L),
      comRow('oro', g.gold, g.oz, 2), comRow('litio', g.li, g.tg, 0),
      comRow('wci', g.wci, g.feu, 0),
      liveRow('uf', g.uf, g.pesos, 2, '$')
    ];
    R.chile = [
      { nombre: g.dolo, valor_txt: '$' + nf(dol.valor, 2), ref: dd(dol.fecha) },
      { nombre: g.euro, valor_txt: '$' + nf(F.euro.valor, 2), ref: dd(F.euro.fecha) },
      { nombre: g.uf, valor_txt: '$' + nf(F.uf.valor, 2), ref: dd(F.uf.fecha) },
      { nombre: 'UTM', valor_txt: '$' + nf(F.utm.valor, 0), ref: mo(F.utm.fecha) },
      { nombre: g.ipc, valor_txt: nf(F.ipc.valor, 1) + '%', ref: mo(F.ipc.fecha) },
      { nombre: g.tpm, valor_txt: nf(F.tpm.valor, 2) + '%', ref: g.since + ' ' + dd(F.tpm.fecha) },
      { nombre: g.imacec, valor_txt: nf(F.imacec.valor, 1) + '%', ref: mo(F.imacec.fecha) },
      { nombre: g.unemp, valor_txt: nf(F.tasa_desempleo.valor, 1) + '%', ref: g.trim + ' ' + mo(F.tasa_desempleo.fecha) }
    ];
    R.series = { dolar: ser('dolar'), libra_cobre: ser('libra_cobre'), brent: ser('brent') };
    R.series_def = { dolar: g.def };
    R.news = (data.news || []).map(simpleNews);
    // Cifras grandes de la segunda página: seis indicadores del monitor con su variación y referencia.
    R.cifras = ['USD/CLP', g.cu, g.brent, 'S&P 500', g.gold, g.wci].map(n => R.monitor.find(m => m.nombre === n)).filter(Boolean)
      .map(m => ({ l: m.nombre, v: m.valor_txt, c: m.var, n: m.unidad + ' · ' + fd(m.fecha) + (m.desde ? ' · ' + g.vs + ' ' + fd(m.desde) : '') }));
    R.fx = (data.fx || []).map(f => ({ codigo: f.codigo, nombre: pick(f.moneda), clp: f.clp }));
  }
  if (X.tipo === 'weekly') {
    const row = (k, nombre, unidad, dec, pre, tok, fuente) => {
      const s = ser(k, tok), a = at(s, X.base), b = at(s, X.hasta);
      return { nombre, unidad, a_txt: pre + nf(a.v, dec), a_d: a.d, b_txt: pre + nf(b.v, dec), b_d: b.d, var: pct(a, b), fuente: fuente || b.f || '' };
    };
    const D = X.dolar_observado;
    R.semana = [
      { nombre: g.dolo, unidad: g.usd, a_txt: '$' + nf(D.inicio, 2), a_d: D.fecha_inicio, b_txt: '$' + nf(D.fin, 2), b_d: D.fecha_fin, var: (D.fin / D.inicio - 1) * 100, fuente: D.fuente_inicio + '; ' + D.fuente_fin },
      row('libra_cobre', g.cu, g.lb, 2, 'US$ ', null, g.bcch + ' (LME)'),
      row('brent', g.brent, g.bbl, 2, 'US$ '),
      row('wti', g.wti, g.bbl, 2, 'US$ '),
      row('oro', g.gold, g.oz, 2, 'US$ '),
      row('litio', g.li, g.t, 0, 'US$ ', 'GFEX'),
      row('wci', g.wci2, g.feu2, 0, 'US$ '),
      row('uf', g.uf, g.pesos, 2, '$', null, g.bcch + ' · SII')
    ];
    const upto = s => s.filter(p => p.d <= X.hasta);
    R.minis = [
      { nombre: g.dol, unidad: g.usd, color: '#222220', dec: 0, s: upto(ser('dolar')) },
      { nombre: g.cu, unidad: g.lb, color: '#A04832', dec: 2, s: upto(ser('libra_cobre')) },
      { nombre: g.brent, unidad: g.bbl, color: '#45433F', dec: 0, s: upto(ser('brent')) },
      { nombre: g.wci, unidad: g.feu2, color: '#92918B', dec: 0, s: upto(ser('wci')) }
    ];
    const next = new Date(X.hasta + 'T12:00:00Z'); next.setUTCDate(next.getUTCDate() + 1);
    R.news = newsFromHistory(X.desde, next.toISOString().slice(0, 10), 8).map(simpleNews);
    // Pregunta de la semana vigente de MetisOps (data.json → semana), con su publicación de origen.
    const pub = (data.publicaciones || [])[0] || {};
    R.pregunta = { texto: pick(data.semana.pregunta), tema: X.tema_semana || data.semana.tema, fecha: pub.fecha || data.semana.desde, url: data.semana.post_url || pub.url || '' };
  }
  if (X.tipo === 'monthly') {
    const inM = s => s.filter(p => p.d.slice(0, 7) === X.mes);
    R.series = { libra_cobre: inM(ser('libra_cobre')), dolar: inM(ser('dolar')) };
    const span = (k, nombre, dec, pre, unidad, tok) => { const s = inM(ser(k, tok)); const a = s[0], z = s[s.length - 1];
      return { l: nombre, v: pre + nf(z.v, dec), c: pct(a, z), n: unidad + ' · ' + fd(a.d) + ' → ' + fd(z.d) }; };
    const F = data.fallback, mname = d => g.months[+d.slice(5, 7) - 1];
    R.cifras = [
      span('libra_cobre', g.cu, 2, 'US$ ', g.lb),
      span('wci', g.wci, 0, 'US$ ', g.feu2 + ' (Drewry)'),
      span('brent', g.brent, 2, 'US$ ', g.bbl),
      { l: g.ipcOf.replace('{m}', mname(F.ipc.fecha)), v: nf(F.ipc.valor, 1) + '%', n: g.mvar },
      { l: g.imOf.replace('{m}', mname(F.imacec.fecha)), v: nf(F.imacec.valor, 1) + '%', n: g.yvar },
      { l: g.unemp, v: nf(F.tasa_desempleo.valor, 1) + '%', n: g.q3 }
    ];
  }
  if (X.tipo === 'daily') validateMonitor(R);
  return { R, X, g };
}

(async () => {
  const { chromium } = require('playwright');
  const b = await chromium.launch();
  const out = {};
  let X0 = null;
  for (const L of LANGS) {
    // Historical corrections must not recompute unrelated data from today's data.json.
    let R, X, g;
    if (correctIndices) {
      X = rd(textFile(L)); g = G[L];
      if (X.tipo !== 'daily') throw new Error('--correct-indices solo admite Daily');
      const base = code + (L === 'es' ? '' : '-' + L);
      R = rd('pulse/reportes/' + X.fecha.slice(0,4) + '/' + base + '.json');
      if (R.codigo !== code || R.corte !== X.corte || !Array.isArray(R.monitor)) throw new Error('Instantánea histórica no coincide');
      R.monitor = R.monitor.map(m => /^(S&P IPSA|MSCI IPSA)$/.test(m.nombre) ? indexRow('ipsa', R.corte, L) : m.nombre === 'S&P 500' ? indexRow('sp500', R.corte, L) : m);
      const sp = R.monitor.find(m => m.nombre === 'S&P 500');
      if (!R.monitor.some(m => m.nombre === 'MSCI IPSA') || !sp) throw new Error('Faltan índices en la instantánea');
      const fdate = d => L === 'en' ? g.mon[+d.slice(5,7)-1] + ' ' + (+d.slice(8,10)) : (+d.slice(8,10)) + ' ' + g.mon[+d.slice(5,7)-1];
      R.cifras = (R.cifras || []).map(m => m.l === 'S&P 500' ? {...m, v:sp.valor_txt,c:sp.var,n:sp.unidad+' · '+fdate(sp.fecha)} : m);
      R.correccion = {fecha:'2026-12-14',motivo:'Corrección de índices bursátiles con cierre al corte original'};
      validateMonitor(R);
    } else ({R,X,g} = build(L));
    if (!X0 || L === 'es') X0 = X;
    const year = X.fecha.slice(0, 4), dir = path.join(ROOT, 'pulse', 'reportes', year), base = code + (L === 'es' ? '' : '-' + L);
    fs.mkdirSync(dir, { recursive: true });
    // Do not replace the historical snapshot until layout validation succeeds.
    // La diagramación se mide con el mismo ancho útil de la hoja A4 (210 − 2 × 16 mm = 178 mm ≈ 673 px).
    const p = await b.newPage({ viewport: { width: 673, height: 1000 } });
    await p.emulateMedia({ media: 'print' });
    p.on('console', m => { if (process.env.DEBUG) console.log('  ', m.text()); });
    await p.addInitScript(r => { window.R = r; }, R);
    await p.goto('http://localhost:8765/pulse/reportes/plantilla.html');
    await p.waitForFunction('window.READY === true');
    await p.evaluate(() => document.fonts.ready);
    const errs = await p.evaluate(() => window.LAYOUT_ERR || []);
    if (errs.length) { console.error('Diagramación rechazada (' + L + '):\n - ' + errs.join('\n - ')); await b.close(); process.exit(2); }
    const name = { daily: 'Pulse Daily', weekly: 'Pulse Weekly', monthly: 'Pulse Monthly' }[X.tipo];
    const pg = g.page.replace('{p}', '<span class="pageNumber"></span>').replace('{t}', '<span class="totalPages"></span>');
    await p.pdf({ path: path.join(dir, base + '.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: '<div style="width:100%;margin:0 16mm;display:flex;justify-content:space-between;font:7px Arial,sans-serif;color:#6E6C66;border-top:0.5px solid #BCB5A9;padding-top:4px"><span>MetisOps ' + name + ' · ' + code + '</span><span>www.metisops.cl</span><span>' + pg + '</span></div>' });
    fs.writeFileSync(path.join(dir, base + '.json'), JSON.stringify(R, null, 1));
    await p.close();
    // Miniatura de la portada real (primera página) para el módulo Economic Reports.
    execFileSync('pdftoppm', ['-png', '-r', '60', '-f', '1', '-l', '1', '-singlefile', path.join(dir, base + '.pdf'), path.join(dir, base)]);
    out[L] = { archivo: year + '/' + base + '.pdf', portada: year + '/' + base + '.png', datos: year + '/' + base + '.json' };
    console.log('OK', out[L].archivo);
  }
  await b.close();
  const X = X0, year = X.fecha.slice(0, 4);
  const idxPath = path.join(ROOT, 'pulse', 'reportes', 'index.json'), idx = JSON.parse(fs.readFileSync(idxPath, 'utf8'));
  const prevEntry = (idx.ediciones || []).find(e => e.codigo === code) || (idx.prototipos || {})[X.tipo] || {};
  const idiomas = Object.assign({}, prevEntry.idiomas || {}, out);
  const es = idiomas.es || { archivo: year + '/' + code + '.pdf', portada: year + '/' + code + '.png', datos: year + '/' + code + '.json' };
  const entry = { codigo: code, tipo: X.tipo, edicion: X.edicion || null, fecha: X.fecha, corte: X.corte.slice(0, 10), archivo: es.archivo, portada: es.portada, datos: es.datos,
    idiomas, desde: X.desde || null, hasta: X.hasta || null, mes: X.mes || null };
  if (X.prototipo) { idx.prototipos = idx.prototipos || {}; idx.prototipos[X.tipo] = entry; }
  else {
    idx.ediciones = (idx.ediciones || []).filter(e => e.codigo !== code);
    idx.ediciones.push(entry);
    idx.ediciones.sort((a, c) => (a.corte < c.corte ? 1 : a.corte > c.corte ? -1 : (a.codigo < c.codigo ? 1 : -1)));
  }
  fs.writeFileSync(idxPath, JSON.stringify(idx, null, 2) + '\n');
})();
