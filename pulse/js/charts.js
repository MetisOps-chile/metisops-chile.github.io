/* MetisOps Pulse · Gráfico de líneas en SVG, sin dependencias.
   lineChart(el, {series:[{label, color, s:[{d,v}], dash}], fmt, yLabel, lang}) dibuja ejes, grilla,
   líneas y un cursor con lectura de valores. exportPNG/exportSVG generan la imagen con logo y fuente. */
(function (global) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var MONTHS = {
    es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    zh: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
    pt: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
  };
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function t(d) { return Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)); }
  function nice(lo, hi, n) {
    if (lo === hi) { lo -= 1; hi += 1; }
    var span = hi - lo, step = Math.pow(10, Math.floor(Math.log10(span / n))), err = n / span * step;
    if (err <= 0.15) step *= 10; else if (err <= 0.35) step *= 5; else if (err <= 0.75) step *= 2;
    var a = Math.floor(lo / step) * step, b = Math.ceil(hi / step) * step, ticks = [];
    for (var v = a; v <= b + step / 2; v += step) ticks.push(+v.toFixed(10));
    return { lo: a, hi: b, ticks: ticks, step: step };
  }
  function dateTicks(t0, t1, lang) {
    var days = (t1 - t0) / 864e5, out = [], m = MONTHS[lang] || MONTHS.es;
    var d = new Date(t0); d.setUTCDate(1); d.setUTCHours(0, 0, 0, 0);
    var stepM = days > 1500 ? 12 : days > 700 ? 6 : days > 300 ? 3 : days > 100 ? 1 : 0;
    if (!stepM) {
      var stepD = days > 50 ? 14 : days > 20 ? 7 : days > 8 ? 2 : 1;
      var x = new Date(t0); x.setUTCHours(0, 0, 0, 0);
      while (x.getTime() <= t1) { if (x.getTime() >= t0) out.push({ t: x.getTime(), s: lang === 'zh' ? m[x.getUTCMonth()] + x.getUTCDate() + '日' : x.getUTCDate() + ' ' + m[x.getUTCMonth()] }); x.setUTCDate(x.getUTCDate() + stepD); }
      return out;
    }
    while (d.getTime() <= t1) {
      if (d.getTime() >= t0 && d.getUTCMonth() % stepM === 0) out.push({ t: d.getTime(), s: stepM >= 12 ? String(d.getUTCFullYear()) : m[d.getUTCMonth()] + (d.getUTCMonth() === 0 || stepM >= 3 ? ' ' + String(d.getUTCFullYear()).slice(2) : '') });
      d.setUTCMonth(d.getUTCMonth() + 1);
    }
    return out;
  }

  function lineChart(host, cfg) {
    host.innerHTML = '';
    var W = Math.max(320, host.clientWidth || 760), H = cfg.height || Math.round(Math.min(420, Math.max(260, W * 0.46)));
    var small = W < 560, M = { t: 16, r: small ? 12 : 20, b: 30, l: small ? 46 : 60 };
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', role: 'img', 'aria-label': cfg.aria || '', class: 'pc-svg' }, host);
    var all = []; cfg.series.forEach(function (s) { s.s.forEach(function (p) { all.push(p); }); });
    if (!all.length) { el('text', { x: W / 2, y: H / 2, 'text-anchor': 'middle', class: 'pc-empty' }, svg).textContent = cfg.empty || '—'; return null; }
    var t0 = Infinity, t1 = -Infinity, lo = Infinity, hi = -Infinity;
    all.forEach(function (p) { var x = t(p.d); if (x < t0) t0 = x; if (x > t1) t1 = x; if (p.v < lo) lo = p.v; if (p.v > hi) hi = p.v; });
    if (t0 === t1) { t0 -= 864e5; t1 += 864e5; }
    var pad = (hi - lo) * 0.06 || Math.abs(hi) * 0.02 || 1; var Y = nice(lo - pad, hi + pad, small ? 4 : 5);
    var iw = W - M.l - M.r, ih = H - M.t - M.b;
    function X(x) { return M.l + (x - t0) / (t1 - t0) * iw; }
    function YY(v) { return M.t + (1 - (v - Y.lo) / (Y.hi - Y.lo)) * ih; }
    var g = el('g', {}, svg);
    Y.ticks.forEach(function (v) {
      el('line', { x1: M.l, x2: W - M.r, y1: YY(v), y2: YY(v), class: 'pc-grid' + (v === 0 && cfg.zero ? ' pc-zero' : '') }, g);
      el('text', { x: M.l - 8, y: YY(v) + 4, 'text-anchor': 'end', class: 'pc-tick' }, g).textContent = cfg.fmt(v, true);
    });
    if (cfg.ref != null && cfg.ref >= Y.lo && cfg.ref <= Y.hi) el('line', { x1: M.l, x2: W - M.r, y1: YY(cfg.ref), y2: YY(cfg.ref), class: 'pc-ref' }, g);
    var dt = dateTicks(t0, t1, cfg.lang), every = Math.max(1, Math.ceil(dt.length / (small ? 4 : 8)));
    dt.forEach(function (k, i) { if (i % every) return; el('text', { x: X(k.t), y: H - 8, 'text-anchor': 'middle', class: 'pc-tick' }, g).textContent = k.s; el('line', { x1: X(k.t), x2: X(k.t), y1: M.t + ih, y2: M.t + ih + 4, class: 'pc-axis' }, g); });
    el('line', { x1: M.l, x2: W - M.r, y1: M.t + ih, y2: M.t + ih, class: 'pc-axis' }, g);
    cfg.series.forEach(function (s) {
      if (!s.s.length) return;
      var d = s.s.map(function (p, i) { return (i ? 'L' : 'M') + X(t(p.d)).toFixed(1) + ' ' + YY(p.v).toFixed(1); }).join('');
      el('path', { d: d, fill: 'none', stroke: s.color, 'stroke-width': s.width || 1.8, 'stroke-dasharray': s.dash || '', 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: s.opacity || 1 }, svg);
      if (s.s.length === 1) el('circle', { cx: X(t(s.s[0].d)), cy: YY(s.s[0].v), r: 3, fill: s.color }, svg);
    });
    // Cursor de lectura
    var cur = el('g', { class: 'pc-cur', style: 'display:none' }, svg);
    var vl = el('line', { y1: M.t, y2: M.t + ih, class: 'pc-cursor' }, cur);
    var dots = cfg.series.map(function (s) { return el('circle', { r: 3.5, fill: '#F5EFE4', stroke: s.color, 'stroke-width': 2 }, cur); });
    var tip = document.createElement('div'); tip.className = 'pc-tip'; tip.hidden = true; host.appendChild(tip);
    var hit = el('rect', { x: M.l, y: M.t, width: iw, height: ih, fill: 'transparent' }, svg);
    function nearest(s, tx) { var lo = 0, hi = s.length - 1; while (lo < hi) { var m = (lo + hi) >> 1; if (t(s[m].d) < tx) lo = m + 1; else hi = m; } var a = s[Math.max(0, lo - 1)], b = s[lo]; return !a ? b : Math.abs(t(a.d) - tx) < Math.abs(t(b.d) - tx) ? a : b; }
    function move(ev) {
      var r = svg.getBoundingClientRect(), sx = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left, x = sx / r.width * W;
      var tx = t0 + (x - M.l) / iw * (t1 - t0); if (x < M.l || x > W - M.r) return;
      var rows = [], ref = null;
      cfg.series.forEach(function (s, i) {
        if (!s.s.length || s.noTip) { dots[i].style.display = 'none'; return; }
        var p = nearest(s.s, tx); if (!ref) ref = p;
        dots[i].style.display = ''; dots[i].setAttribute('cx', X(t(p.d))); dots[i].setAttribute('cy', YY(p.v));
        rows.push('<div><i style="background:' + s.color + '"></i>' + s.label + ' <b>' + cfg.fmt(p.v) + '</b>' + (p.d !== ref.d ? ' <small>' + cfg.date(p.d) + '</small>' : '') + '</div>');
      });
      if (!ref) return;
      var xx = X(t(ref.d)); vl.setAttribute('x1', xx); vl.setAttribute('x2', xx); cur.style.display = '';
      tip.innerHTML = '<p>' + cfg.date(ref.d) + '</p>' + rows.join(''); tip.hidden = false;
      var tw = tip.offsetWidth, left = xx / W * r.width + 12; if (left + tw > r.width) left = xx / W * r.width - tw - 12;
      tip.style.left = Math.max(0, left) + 'px'; tip.style.top = '8px';
    }
    function leave() { cur.style.display = 'none'; tip.hidden = true; }
    hit.addEventListener('mousemove', move); hit.addEventListener('touchmove', move, { passive: true }); hit.addEventListener('touchstart', move, { passive: true });
    hit.addEventListener('mouseleave', leave); hit.addEventListener('touchend', function () { setTimeout(leave, 1600); });
    return { svg: svg, W: W, H: H };
  }

  // Exporta el gráfico como PNG con título, leyenda, logo oficial y fuente.
  function exportPNG(chart, meta, done) {
    var W = chart.W, H = chart.H, top = 74, bottom = 54, scale = 2;
    var css = '.pc-grid{stroke:#E2DACD;stroke-width:1}.pc-zero{stroke:#92918B}.pc-ref{stroke:#92918B;stroke-dasharray:3 3}.pc-axis{stroke:#222220;stroke-width:1}.pc-tick{font:11px Inter,Helvetica,Arial,sans-serif;fill:#6E6C66}';
    var inner = new XMLSerializer().serializeToString(chart.svg).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/<g class="pc-cur"[\s\S]*?<\/g>/, '');
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    var per = Math.max(1, Math.floor((W - 48) / 190)); top += Math.floor((meta.legend.length - 1) / per) * 16;
    var legend = meta.legend.map(function (l, i) { var lx = 24 + (i % per) * 190, ly = 54 + Math.floor(i / per) * 16; return '<rect x="' + lx + '" y="' + ly + '" width="14" height="2" fill="' + l.color + '"/><text x="' + (lx + 20) + '" y="' + (ly + 5) + '" style="font:12px Inter,Arial,sans-serif;fill:#222220">' + esc(l.label) + '</text>'; }).join('');
    var img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = function () {
      var c0 = document.createElement('canvas'); c0.width = img.width; c0.height = img.height; c0.getContext('2d').drawImage(img, 0, 0);
      var logo = c0.toDataURL('image/png');
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' + W + '" height="' + (H + top + bottom) + '"><style>' + css + '</style>' +
        '<rect width="100%" height="100%" fill="#F5EFE4"/>' +
        '<text x="24" y="32" style="font:600 18px Source Serif 4,Georgia,serif;fill:#222220">' + esc(meta.title) + '</text>' +
        '<text x="24" y="48" style="font:11px Inter,Arial,sans-serif;fill:#6E6C66">' + esc(meta.subtitle) + '</text>' + legend +
        '<g transform="translate(0,' + top + ')">' + inner + '</g>' +
        '<line x1="24" x2="' + (W - 24) + '" y1="' + (H + top + 10) + '" y2="' + (H + top + 10) + '" stroke="#BCB5A9"/>' +
        '<text x="24" y="' + (H + top + 30) + '" style="font:10.5px Inter,Arial,sans-serif;fill:#6E6C66">' + esc(meta.source) + '</text>' +
        '<image href="' + logo + '" x="' + (W - 150) + '" y="' + (H + top + 18) + '" width="25" height="22"/>' +
        '<text x="' + (W - 120) + '" y="' + (H + top + 34) + '" style="font:600 12px Source Serif 4,Georgia,serif;fill:#222220">MetisOps Pulse</text></svg>';
      var im2 = new Image();
      im2.onload = function () {
        var c = document.createElement('canvas'); c.width = W * scale; c.height = (H + top + bottom) * scale;
        var x = c.getContext('2d'); x.scale(scale, scale); x.drawImage(im2, 0, 0);
        c.toBlob(function (b) { done(b); }, 'image/png');
      };
      im2.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    };
    img.src = meta.logo;
  }

  global.PulseCharts = { lineChart: lineChart, exportPNG: exportPNG, MONTHS: MONTHS };
})(window);
