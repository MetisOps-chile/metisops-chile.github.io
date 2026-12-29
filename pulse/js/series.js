/* MetisOps Pulse · Capa de datos: catálogo de indicadores, captura, caché y cálculos determinísticos.
   Fuente de series: API pública mindicador.cl (recopila Banco Central de Chile, INE y SII).
   Los cálculos (variaciones, base 100, volatilidad, medias móviles) son puros y reproducibles. */
(function (global) {
  'use strict';

  var API = 'https://mindicador.cl/api/';

  // kind: 'level' (variación en %) o 'rate' (variación en puntos porcentuales).
  // freq: frecuencia de publicación de la fuente original.
  var CATALOG = [
    { id: 'dolar', kind: 'level', freq: 'daily', unit: 'CLP', dec: 2, src: 'Banco Central de Chile',
      name: { es: 'Dólar observado', en: 'Observed dollar', pt: 'Dólar observado' }, u: { es: '$ por US$', en: 'CLP per US$', pt: 'CLP por US$' } },
    { id: 'euro', kind: 'level', freq: 'daily', unit: 'CLP', dec: 2, src: 'Banco Central de Chile',
      name: { es: 'Euro', en: 'Euro', pt: 'Euro' }, u: { es: '$ por €', en: 'CLP per €', pt: 'CLP por €' } },
    { id: 'uf', kind: 'level', freq: 'daily', unit: 'CLP', dec: 2, src: 'Banco Central de Chile · SII',
      name: { es: 'Unidad de Fomento', en: 'Unidad de Fomento (UF)', pt: 'Unidad de Fomento (UF)' }, u: { es: '$ por UF', en: 'CLP per UF', pt: 'CLP por UF' } },
    { id: 'utm', kind: 'level', freq: 'monthly', unit: 'CLP', dec: 0, src: 'SII',
      name: { es: 'UTM', en: 'UTM (tax unit)', pt: 'UTM (unidade tributária)' }, u: { es: '$ por UTM', en: 'CLP per UTM', pt: 'CLP por UTM' } },
    { id: 'libra_cobre', kind: 'level', freq: 'daily', unit: 'USD', dec: 2, src: 'Banco Central de Chile (LME)',
      name: { es: 'Cobre', en: 'Copper', pt: 'Cobre' }, u: { es: 'US$ por libra', en: 'US$ per lb', pt: 'US$ por libra' } },
    { id: 'ipc', kind: 'rate', freq: 'monthly', unit: '%', dec: 1, src: 'INE',
      name: { es: 'IPC, variación mensual', en: 'CPI, monthly change', pt: 'IPC, variação mensal' }, u: { es: '%', en: '%', pt: '%' } },
    { id: 'tpm', kind: 'rate', freq: 'event', unit: '%', dec: 2, src: 'Banco Central de Chile',
      name: { es: 'Tasa de Política Monetaria', en: 'Monetary policy rate', pt: 'Taxa de política monetária' }, u: { es: '% anual', en: '% a year', pt: '% ao ano' } },
    { id: 'imacec', kind: 'rate', freq: 'monthly', unit: '%', dec: 1, src: 'Banco Central de Chile',
      name: { es: 'Imacec, variación anual', en: 'Imacec, year-on-year', pt: 'Imacec, variação anual' }, u: { es: '%', en: '%', pt: '%' } },
    { id: 'tasa_desempleo', kind: 'rate', freq: 'monthly', unit: '%', dec: 1, src: 'INE',
      name: { es: 'Desempleo', en: 'Unemployment', pt: 'Desemprego' }, u: { es: '% fuerza de trabajo', en: '% of labour force', pt: '% da força de trabalho' } }
  ];
  // Series propias de MetisOps Pulse, reconstruidas desde el historial diario de data.json.
  var HIST = [
    { id: 'brent', kind: 'level', freq: 'daily', unit: 'USD', dec: 2, src: 'ICE (según fuente diaria)', hist: true,
      name: { es: 'Petróleo Brent', en: 'Brent crude', pt: 'Petróleo Brent' }, u: { es: 'US$ por barril', en: 'US$ per barrel', pt: 'US$ por barril' } },
    { id: 'wti', kind: 'level', freq: 'daily', unit: 'USD', dec: 2, src: 'NYMEX (según fuente diaria)', hist: true,
      name: { es: 'Petróleo WTI', en: 'WTI crude', pt: 'Petróleo WTI' }, u: { es: 'US$ por barril', en: 'US$ per barrel', pt: 'US$ por barril' } },
    { id: 'oro', kind: 'level', freq: 'daily', unit: 'USD', dec: 2, src: 'Kitco y otras (según fuente diaria)', hist: true,
      name: { es: 'Oro', en: 'Gold', pt: 'Ouro' }, u: { es: 'US$ por onza', en: 'US$ per ounce', pt: 'US$ por onça' } },
    { id: 'litio', kind: 'level', freq: 'daily', unit: 'USD', dec: 0, src: 'GFEX vía metalcharts.org', hist: true, same: 'GFEX',
      name: { es: 'Carbonato de litio', en: 'Lithium carbonate', pt: 'Carbonato de lítio' }, u: { es: 'US$ por tonelada', en: 'US$ per tonne', pt: 'US$ por tonelada' } },
    { id: 'wci', kind: 'level', freq: 'weekly', unit: 'USD', dec: 0, src: 'Drewry WCI', hist: true,
      name: { es: 'Flete contenedor 40\'', en: '40ft container freight', pt: 'Frete contêiner 40\'' }, u: { es: 'US$ por FEU', en: 'US$ per FEU', pt: 'US$ por FEU' } }
  ];
  var BY = {}; CATALOG.concat(HIST).forEach(function (c) { BY[c.id] = c; });
  var histP = null;
  function histAll() {
    if (!histP) histP = fetchJSON('data/historial.json?d=' + today(), 8000).then(function (j) { return (j && j.series) || {}; }, function () { histP = null; return {}; });
    return histP;
  }
  // Serie propia: si el indicador exige una misma fuente (ej. GFEX), solo se conservan esos puntos.
  function histSeries(id) {
    return histAll().then(function (all) {
      var c = BY[id], raw = all[id] || [];
      var s = raw.filter(function (p) { return !c.same || String(p[2] || '').indexOf(c.same) >= 0; }).map(function (p) { return { d: p[0], v: p[1], f: p[2] }; });
      return { id: id, s: s, missing: [] };
    });
  }

  function today() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago', year:'numeric', month:'2-digit', day:'2-digit' }).format(new Date()); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k)); sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }

  function fetchJSON(url, ms) {
    var ctrl = global.AbortController ? new AbortController() : null;
    var t = setTimeout(function () { if (ctrl) ctrl.abort(); }, ms || 9000);
    return fetch(url, ctrl ? { signal: ctrl.signal, cache:'no-store' } : {cache:'no-store'}).then(function (r) {
      clearTimeout(t); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json();
    }, function (e) { clearTimeout(t); throw e; });
  }

  // Una serie anual: [{d:'AAAA-MM-DD', v:número}] en orden ascendente. Caché por sesión;
  // el año en curso se vuelve a pedir cada día, los años cerrados no cambian.
  var inflight = {};
  function year(id, y) {
    var cur = +today().slice(0,4), key = 'pulse:v2:' + id + ':' + y;
    var hit = store(key);
    if (hit && (y < cur || hit.day === today())) return Promise.resolve(hit.s);
    if (inflight[key]) return inflight[key];
    inflight[key] = fetchJSON(API + id + '/' + y).then(function (j) {
      var s = (j && j.serie || []).filter(function (p) { return p && typeof p.valor === 'number' && p.fecha; })
        .map(function (p) { return { d: String(p.fecha).slice(0, 10), v: p.valor }; })
        .sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; });
      store(key, { day: today(), s: s });
      delete inflight[key];
      return s;
    }, function (e) { delete inflight[key]; throw e; });
    return inflight[key];
  }

  // Serie desde el año y0 hasta hoy. Los años que fallen se omiten y se informan.
  function range(id, y0) {
    if (BY[id] && BY[id].hist) return histSeries(id);
    var cur = +today().slice(0,4), ys = [];
    for (var y = y0; y <= cur; y++) ys.push(y);
    return Promise.all(ys.map(function (y) {
      return year(id, y).then(function (s) { return { ok: true, s: s }; }, function () { return { ok: false, y: y }; });
    })).then(function (rs) {
      var out = [], miss = [];
      rs.forEach(function (r) { if (r.ok) out = out.concat(r.s); else miss.push(r.y); });
      // Elimina fechas repetidas conservando la última aparición.
      var seen = {}, dedup = [];
      for (var i = out.length - 1; i >= 0; i--) if (!seen[out[i].d]) { seen[out[i].d] = 1; dedup.push(out[i]); }
      dedup.reverse();
      // Sin respuesta de la fuente: se usa el registro diario propio (data.json), marcado como respaldo.
      if (!dedup.length) return histAll().then(function (all) {
        var own = (all[id] || []).filter(function(p){return p[0] <= today() && +p[0].slice(0,4)>=y0;}).map(function (p) { return { d: p[0], v: p[1] }; });
        return { id: id, s: own, missing: miss, own: own.length > 0 };
      });
      return histAll().then(function (all) {
        // Incorporate the canonical published records even if the live API returns only an older partial year.
        var map = {};
        dedup.filter(function(p) { return p.d <= today(); }).forEach(function(p) { map[p.d] = p; });
        (all[id] || []).filter(function(p) { return p[0] <= today() && +p[0].slice(0,4) >= y0; }).forEach(function(p) {
          map[p[0]] = { d:p[0], v:p[1], f:p[2] };
        });
        var merged = Object.keys(map).sort().map(function(d) { return map[d]; });
        return { id:id, s:merged, missing:miss, own:miss.length > 0 };
      });
    });
  }

  // ---- Cálculos puros ----
  function addDays(d, n) { var t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }
  function addMonths(d, n) { var t = new Date(d + 'T12:00:00Z'), day = t.getUTCDate(); t.setUTCDate(1); t.setUTCMonth(t.getUTCMonth() + n); var last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate(); t.setUTCDate(Math.min(day, last)); return t.toISOString().slice(0, 10); }
  // Último punto con fecha <= d.
  function atOrBefore(s, d) { var lo = 0, hi = s.length - 1, r = -1; while (lo <= hi) { var m = (lo + hi) >> 1; if (s[m].d <= d) { r = m; lo = m + 1; } else hi = m - 1; } return r < 0 ? null : s[r]; }
  function change(kind, a, b) {
    if (!a || !b) return null;
    if (kind === 'rate') return { v: b.v - a.v, u: 'pp', from: a };
    if (a.v === 0) return null;
    return { v: (b.v / a.v - 1) * 100, u: '%', from: a };
  }
  // Variaciones: respecto de la observación anterior, 7 días, 1 mes y 1 año antes del último dato.
  function variations(id, s) {
    var c = BY[id], n = s.length; if (!n) return null;
    var last = s[n - 1];
    var prev = n > 1 ? s[n - 2] : null;
    var r = { last: last, prev: change(c.kind, prev, last) };
    if (c.freq === 'daily' || c.freq === 'weekly') r.week = change(c.kind, atOrBefore(s, addDays(last.d, -7)), last);
    r.month = change(c.kind, atOrBefore(s, addMonths(last.d, -1)), last);
    r.year = change(c.kind, atOrBefore(s, addMonths(last.d, -12)), last);
    // Si el punto de comparación es el mismo dato (sin historia suficiente), se descarta.
    ['week', 'month', 'year'].forEach(function (k) { if (r[k] && r[k].from.d === last.d) r[k] = null; });
    return r;
  }
  function clip(s, from, to) { return s.filter(function (p) { return p.d >= from && p.d <= to; }); }
  function base100(s) { if (!s.length || !s[0].v) return []; var b = s[0].v; return s.map(function (p) { return { d: p.d, v: p.v / b * 100 }; }); }
  function cumulative(kind, s) { if (!s.length) return []; var b = s[0].v; return s.map(function (p) { return { d: p.d, v: kind === 'rate' ? p.v - b : (p.v / b - 1) * 100 }; }); }
  function sma(s, w) { var out = [], sum = 0; for (var i = 0; i < s.length; i++) { sum += s[i].v; if (i >= w) sum -= s[i - w].v; if (i >= w - 1) out.push({ d: s[i].d, v: sum / w }); } return out; }
  function stats(id, s) {
    var c = BY[id]; if (!s.length) return null;
    var mx = s[0], mn = s[0];
    s.forEach(function (p) { if (p.v > mx.v) mx = p; if (p.v < mn.v) mn = p; });
    var vol = null;
    // Volatilidad histórica anualizada: desviación estándar de retornos logarítmicos diarios × √252.
    if (c.freq === 'daily' && c.kind === 'level' && c.id !== 'uf' && s.length > 20) {
      var r = []; for (var i = 1; i < s.length; i++) if (s[i - 1].v > 0 && s[i].v > 0) r.push(Math.log(s[i].v / s[i - 1].v));
      var m = r.reduce(function (a, b) { return a + b; }, 0) / r.length;
      var sd = Math.sqrt(r.reduce(function (a, b) { return a + (b - m) * (b - m); }, 0) / (r.length - 1));
      vol = sd * Math.sqrt(252) * 100;
    }
    return { first: s[0], last: s[s.length - 1], max: mx, min: mn, chg: change(c.kind, s[0], s[s.length - 1]), vol: vol, n: s.length };
  }

  global.PulseData = {
    CATALOG: CATALOG, HIST: HIST, BY: BY, histAll: histAll, histSeries: histSeries, range: range, year: year, fetchJSON: fetchJSON,
    variations: variations, clip: clip, base100: base100, cumulative: cumulative, sma: sma, stats: stats,
    addDays: addDays, addMonths: addMonths, atOrBefore: atOrBefore, today: today
  };
})(window);
