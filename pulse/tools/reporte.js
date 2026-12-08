#!/usr/bin/env node
/* Genera un reporte PDF de MetisOps Pulse a partir de los datos del repositorio.
   Uso (desde la raíz del repositorio, con un servidor estático en http://localhost:8765):
     python3 -m http.server 8765 &
     node pulse/tools/reporte.js PD-20261207
   Entradas: data.json, pulse/data/historial.json, pulse/data/mercados.json y
   pulse/reportes/textos/<código>.json (textos editoriales verificados).
   Salidas: pulse/reportes/<año>/<código>.pdf, la instantánea <código>.json con los datos usados
   y la entrada correspondiente en pulse/reportes/index.json.
   Todos los cálculos son determinísticos; los textos vienen del archivo de textos. */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const rd = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const code = process.argv[2];
if (!code) { console.error('Indique el código, por ejemplo PD-20261207'); process.exit(1); }
const X = rd('pulse/reportes/textos/' + code + '.json');
const data = rd('data.json'), H = rd('pulse/data/historial.json').series, M = rd('pulse/data/mercados.json');

const MESC = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const fd = d => d ? (+d.slice(8, 10)) + ' ' + MESC[+d.slice(5, 7) - 1] : '—';
const nf = (n, d) => new Intl.NumberFormat('es-CL', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
const ser = (k, tok) => (H[k] || []).filter(p => !tok || String(p[2] || '').includes(tok)).map(p => ({ d: p[0], v: p[1], f: p[2] }));
const at = (s, d) => { let r = null; for (const p of s) if (p.d <= d) r = p; return r; };
const pct = (a, b) => (a && b && a.v ? (b.v / a.v - 1) * 100 : null);
function prevBusiness(d) { const t = new Date(d + 'T12:00:00Z'); do { t.setUTCDate(t.getUTCDate() - 1); } while ([0, 6].includes(t.getUTCDay())); return t.toISOString().slice(0, 10); }
const COM = { brent: 0, wti: 1, oro: 2, litio: 3, wci: 4 };
const SAME = { litio: 'GFEX' };

function comRow(k, nombre, unidad, dec) {
  const c = data.commodities[COM[k]], s = ser(k, SAME[k]);
  const i = s.findIndex(p => p.d === c.fecha), prev = i > 0 ? s[i - 1] : null;
  return { nombre, unidad, valor: c.valor, valor_txt: 'US$ ' + nf(c.valor, dec), fecha: c.fecha, fuente: c.fuente,
    var: prev ? pct(prev, { v: c.valor }) : null, desde: prev && prev.d < prevBusiness(c.fecha) ? prev.d : null };
}
function liveRow(k, nombre, unidad, dec, pre, override) {
  const f = override || data.fallback[k], s = ser(k);
  const prev = override ? { d: override.fecha_anterior, v: override.anterior } : (() => { const i = s.findIndex(p => p.d === f.fecha); return i > 0 ? s[i - 1] : null; })();
  return { nombre, unidad, valor: f.valor, valor_txt: pre + nf(f.valor, dec), fecha: f.fecha, fuente: override ? override.fuente : 'Banco Central de Chile',
    var: prev ? pct(prev, { v: f.valor }) : null, desde: prev && prev.d < prevBusiness(f.fecha) ? prev.d : null };
}
function chile() {
  const F = data.fallback, mo = d => { const m = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']; return m[+d.slice(5, 7) - 1] + ' ' + d.slice(0, 4); };
  const dd = d => +d.slice(8, 10) + ' ' + mo(d);
  const dol = X.dolar_observado || F.dolar;
  return [
    { nombre: 'Dólar observado', fuente: 'Banco Central de Chile', valor_txt: '$' + nf(dol.valor, 2), ref: dd(dol.fecha) },
    { nombre: 'Euro', fuente: 'Banco Central de Chile', valor_txt: '$' + nf(F.euro.valor, 2), ref: dd(F.euro.fecha) },
    { nombre: 'Unidad de Fomento', fuente: 'Banco Central de Chile · SII', valor_txt: '$' + nf(F.uf.valor, 2), ref: dd(F.uf.fecha) },
    { nombre: 'UTM', fuente: 'SII', valor_txt: '$' + nf(F.utm.valor, 0), ref: mo(F.utm.fecha) },
    { nombre: 'IPC, var. mensual', fuente: 'INE', valor_txt: nf(F.ipc.valor, 1) + '%', ref: mo(F.ipc.fecha) },
    { nombre: 'TPM', fuente: 'Banco Central de Chile', valor_txt: nf(F.tpm.valor, 2) + '%', ref: 'desde ' + dd(F.tpm.fecha) },
    { nombre: 'Imacec, var. anual', fuente: 'Banco Central de Chile', valor_txt: nf(F.imacec.valor, 1) + '%', ref: mo(F.imacec.fecha) },
    { nombre: 'Desempleo', fuente: 'INE', valor_txt: nf(F.tasa_desempleo.valor, 1) + '%', ref: 'trim. a ' + mo(F.tasa_desempleo.fecha) }
  ];
}
function newsFromHistory(from, to, max) {
  const shas = execFileSync('git', ['-C', ROOT, 'log', '--format=%H', '--', 'data.json']).toString().trim().split('\n');
  const seen = new Map();
  for (const sha of shas) {
    let d; try { d = JSON.parse(execFileSync('git', ['-C', ROOT, 'show', sha + ':data.json']).toString()); } catch (e) { continue; }
    for (const n of d.news || []) if (!seen.has(n.url) && n.fecha >= from && n.fecha <= to) seen.set(n.url, n);
  }
  return [...seen.values()].sort((a, b) => (a.fecha < b.fecha ? 1 : -1)).slice(0, max);
}
const simpleNews = n => ({ fecha: n.fecha, fuente: n.fuente, url: n.url, tema: n.tema.es, titular: n.titular.es, resumen: n.resumen.es });

const R = { codigo: code, tipo: X.tipo, fecha: X.fecha, corte: X.corte, textos: X, series: {}, series_def: {} };
if (X.tipo === 'daily') {
  const sp = M.indices.find(i => i.id === 'sp500'), ip = M.indices.find(i => i.id === 'ipsa');
  R.monitor = [
    liveRow('dolar', 'USD/CLP', 'pesos por US$ (observado)', 2, '$', X.dolar_observado),
    liveRow('libra_cobre', 'Cobre', 'US$ por libra', 2, 'US$ '),
    comRow('brent', 'Petróleo Brent', 'US$ por barril', 2), comRow('wti', 'Petróleo WTI', 'US$ por barril', 2),
    { nombre: 'S&P IPSA', unidad: 'puntos', valor: ip && ip.valor, fuente: 'fuente pendiente', fecha: ip && ip.fecha },
    { nombre: 'S&P 500', unidad: 'puntos', valor: sp.valor, valor_txt: nf(sp.valor, 2), var: sp.var_pct, fecha: sp.fecha, fuente: sp.fuente },
    comRow('oro', 'Oro', 'US$ por onza', 2), comRow('litio', 'Carbonato de litio', 'US$ por tonelada (GFEX)', 0),
    comRow('wci', 'Flete contenedor 40\'', 'US$ por FEU (Drewry WCI)', 0),
    liveRow('uf', 'Unidad de Fomento', 'pesos', 2, '$')
  ];
  R.chile = chile();
  R.series = { dolar: ser('dolar'), libra_cobre: ser('libra_cobre'), brent: ser('brent') };
  R.series_def = { dolar: 'observado o cierre según fuente diaria' };
  R.news = (data.news || []).map(simpleNews);
  // Cifras grandes de la segunda página: seis indicadores del monitor con su variación y referencia.
  R.cifras = ['USD/CLP', 'Cobre', 'Petróleo Brent', 'S&P 500', 'Oro', 'Flete contenedor 40\''].map(n => R.monitor.find(m => m.nombre === n)).filter(Boolean)
    .map(m => ({ l: m.nombre, v: m.valor_txt, c: m.var, n: m.unidad + ' · ' + fd(m.fecha) + (m.desde ? ' · vs. ' + fd(m.desde) : '') }));
  R.fx = (data.fx || []).map(f => ({ codigo: f.codigo, nombre: f.moneda.es, clp: f.clp }));
}
if (X.tipo === 'weekly') {
  const row = (k, nombre, unidad, dec, pre, tok, fuente) => {
    const s = ser(k, tok), a = at(s, X.base), b = at(s, X.hasta);
    return { nombre, unidad, a_txt: pre + nf(a.v, dec), a_d: a.d, b_txt: pre + nf(b.v, dec), b_d: b.d, var: pct(a, b), fuente: fuente || b.f || '' };
  };
  const D = X.dolar_observado;
  R.semana = [
    { nombre: 'Dólar observado', unidad: 'pesos por US$', a_txt: '$' + nf(D.inicio, 2), a_d: D.fecha_inicio, b_txt: '$' + nf(D.fin, 2), b_d: D.fecha_fin, var: (D.fin / D.inicio - 1) * 100, fuente: D.fuente_inicio + '; ' + D.fuente_fin },
    row('libra_cobre', 'Cobre', 'US$ por libra', 2, 'US$ ', null, 'Banco Central de Chile (LME)'),
    row('brent', 'Petróleo Brent', 'US$ por barril', 2, 'US$ '),
    row('wti', 'Petróleo WTI', 'US$ por barril', 2, 'US$ '),
    row('oro', 'Oro', 'US$ por onza', 2, 'US$ '),
    row('litio', 'Carbonato de litio', 'US$ por tonelada', 0, 'US$ ', 'GFEX'),
    row('wci', 'Flete contenedor 40\' (WCI)', 'US$ por FEU', 0, 'US$ '),
    row('uf', 'Unidad de Fomento', 'pesos', 2, '$', null, 'Banco Central de Chile · SII')
  ];
  const upto = s => s.filter(p => p.d <= X.hasta);
  R.minis = [
    { nombre: 'Dólar', unidad: 'pesos por US$', color: '#222220', dec: 0, s: upto(ser('dolar')) },
    { nombre: 'Cobre', unidad: 'US$ por libra', color: '#A04832', dec: 2, s: upto(ser('libra_cobre')) },
    { nombre: 'Petróleo Brent', unidad: 'US$ por barril', color: '#45433F', dec: 0, s: upto(ser('brent')) },
    { nombre: 'Flete contenedor 40\'', unidad: 'US$ por FEU', color: '#92918B', dec: 0, s: upto(ser('wci')) }
  ];
  const next = new Date(X.hasta + 'T12:00:00Z'); next.setUTCDate(next.getUTCDate() + 1);
  R.news = newsFromHistory(X.desde, next.toISOString().slice(0, 10), 8).map(simpleNews);
  // Pregunta de la semana vigente de MetisOps (data.json → semana), con su publicación de origen.
  const pub = (data.publicaciones || [])[0] || {};
  R.pregunta = { texto: data.semana.pregunta.es, tema: data.semana.tema, fecha: pub.fecha || data.semana.desde, url: data.semana.post_url || pub.url || '' };
}
if (X.tipo === 'monthly') {
  const inM = s => s.filter(p => p.d.slice(0, 7) === X.mes);
  R.series = { libra_cobre: inM(ser('libra_cobre')), dolar: inM(ser('dolar')) };
  const span = (k, nombre, dec, pre, unidad, tok) => { const s = inM(ser(k, tok)); const a = s[0], z = s[s.length - 1];
    return { l: nombre, v: pre + nf(z.v, dec), c: pct(a, z), n: unidad + ' · ' + fd(a.d) + ' → ' + fd(z.d) }; };
  const F = data.fallback;
  R.cifras = [
    span('libra_cobre', 'Cobre', 2, 'US$ ', 'US$ por libra'),
    span('wci', 'Flete contenedor 40\'', 0, 'US$ ', 'US$ por FEU (Drewry)'),
    span('brent', 'Petróleo Brent', 2, 'US$ ', 'US$ por barril'),
    { l: 'IPC de octubre', v: nf(F.ipc.valor, 1) + '%', n: 'variación mensual · INE' },
    { l: 'Imacec de octubre', v: nf(F.imacec.valor, 1) + '%', n: 'variación anual · Banco Central de Chile' },
    { l: 'Desempleo', v: nf(F.tasa_desempleo.valor, 1) + '%', n: 'trimestre agosto-octubre · INE' }
  ];
}

(async () => {
  const { chromium } = require('playwright');
  const year = X.fecha.slice(0, 4), dir = path.join(ROOT, 'pulse', 'reportes', year);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, code + '.json'), JSON.stringify(R, null, 1));
  // La diagramación se mide con el mismo ancho útil de la hoja A4 (210 − 2 × 16 mm = 178 mm ≈ 673 px).
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 673, height: 1000 } });
  await p.emulateMedia({ media: 'print' });
  p.on('console', m => { if (process.env.DEBUG) console.log('  ', m.text()); });
  await p.addInitScript(r => { window.R = r; }, R);
  await p.goto('http://localhost:8765/pulse/reportes/plantilla.html');
  await p.waitForFunction('window.READY === true');
  await p.evaluate(() => document.fonts.ready);
  const errs = await p.evaluate(() => window.LAYOUT_ERR || []);
  if (errs.length) { console.error('Diagramación rechazada:\n - ' + errs.join('\n - ')); await b.close(); process.exit(2); }
  const name = { daily: 'Pulse Daily', weekly: 'Pulse Weekly', monthly: 'Pulse Monthly' }[X.tipo];
  await p.pdf({ path: path.join(dir, code + '.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: '<div style="width:100%;margin:0 16mm;display:flex;justify-content:space-between;font:7px Arial,sans-serif;color:#6E6C66;border-top:0.5px solid #BCB5A9;padding-top:4px"><span>MetisOps ' + name + ' · ' + code + '</span><span>www.metisops.cl</span><span>Página <span class="pageNumber"></span> de <span class="totalPages"></span></span></div>' });
  await b.close();
  // Miniatura de la portada real (primera página) para el módulo Economic Reports.
  execFileSync('pdftoppm', ['-png', '-r', '60', '-f', '1', '-l', '1', '-singlefile', path.join(dir, code + '.pdf'), path.join(dir, code)]);
  const idxPath = path.join(ROOT, 'pulse', 'reportes', 'index.json'), idx = JSON.parse(fs.readFileSync(idxPath, 'utf8'));
  const rel = year + '/' + code + '.pdf';
  const entry = { codigo: code, tipo: X.tipo, edicion: X.edicion || null, fecha: X.fecha, corte: X.corte.slice(0, 10), archivo: rel, portada: year + '/' + code + '.png', datos: year + '/' + code + '.json',
    desde: X.desde || null, hasta: X.hasta || null, mes: X.mes || null };
  if (X.prototipo) { idx.prototipos = idx.prototipos || {}; idx.prototipos[X.tipo] = entry; }
  else {
    idx.ediciones = (idx.ediciones || []).filter(e => e.codigo !== code);
    idx.ediciones.push(entry);
    idx.ediciones.sort((a, c) => (a.corte < c.corte ? 1 : -1));
  }
  fs.writeFileSync(idxPath, JSON.stringify(idx, null, 2) + '\n');
  console.log('OK', rel);
})();
