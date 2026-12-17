/* MetisOps · Prisma — idioma, hora y clima local, y datos compartidos con Pulse y la app */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Datos: en producción se leen del propio sitio; en la vista previa, de www.metisops.cl (permite CORS)
const BASE = /(^|\.)metisops\.cl$|^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? "" : "https://www.metisops.cl";
const PREVIEW = BASE !== "";

const T = {
 es:{
  nav_pulse:"Pulse",nav_research:"Research",nav_quarterly:"Quarterly",nav_app:"App",
  kicker:"Inteligencia económica e industrial",
  h1:"Lo que mueve<br>la economía <em>real</em>.",
  lede:"Datos, investigación y análisis sobre minería, logística, energía y comercio. Desde Santiago, con mirada global.",
  cta_pulse:"Abrir Pulse",cta_research:"Leer Research",
  stamp_t:"Edición de hoy",stamp_s:"Actualizado",
  formats:"Tres formatos",formats_h:"Un medio,<br>tres ritmos.",
  f_pulse:"Pulse",f_pulse_d:"Diario",f_pulse_m:"Indicadores con fuente y fecha, cada día.",
  f_res:"Research",f_res_d:"Investigación",f_res_t:"Las nuevas geografías del poder industrial",f_res_m:"Manufactura avanzada en Asia y lo que significa para Chile.",
  f_q:"Quarterly",f_q_d:"Trimestral",f_q_t:"Edición 00",f_q_m:"48 páginas. Descarga libre.",
  cover:"Cobertura",cover_h:"Lo que seguimos.",
  b_mining:"Minería",b_log:"Logística",b_energy:"Energía",b_trade:"Comercio",b_capital:"Capital",b_tech:"Tecnología",
  quote:"Medir con rigor, explicar con claridad.",
  app_k:"MetisOps Mobile 0.5.0",app_h:"Pulse en tu bolsillo.",app_m:"Android · APK firmada · 3 idiomas · Pulse Live",app_b:"Descargar APK",
  ft_read:"Leer",ft_about:"MetisOps",ft_contact:"Contacto",ft_method:"Metodología y fuentes",
  ft_photo:"Fotografía: Gerald Ulloa · Santiago, cerro San Cristóbal",ft_rights:"Datos con fuente y fecha de corte. Sin recomendaciones de inversión.",
  wx_loc:"Usar mi ubicación",wx_here:"Tu ubicación",wx_city:"Santiago",wx_na:"Clima no disponible",
  clear:"Despejado",partly:"Parcialmente nublado",cloudy:"Nublado",rain:"Lluvia",storm:"Tormenta",fog:"Niebla",snow:"Nieve",unknown:"—",
  preview:"Vista previa · no publicada",
  // Pulse
  p_k:"Monitor diario",p_ok:"al día",p_late:"atrasados",p_ed:"Edición",
  t_all:"Todo",t_cl:"Chile",t_mk:"Mercados",t_cm:"Materias primas",
  late:"Atrasado",src:"Fuente",fx_h:"Monedas en pesos",news_h:"Titulares",rep_h:"Reportes",
  p_note:"Cada cifra muestra su fuente y su fecha. Una cifra se marca como atrasada cuando supera el plazo normal de publicación de su fuente.",
  dolar:"Dólar observado",euro:"Euro",uf:"UF",utm:"UTM",tpm:"Tasa política monetaria",ipc:"IPC mensual",imacec:"Imacec",tasa_desempleo:"Desempleo",
  ipsa:"S&P IPSA",sp500:"S&P 500",fx_btc:"Bitcoin",libra_cobre:"Cobre",brent:"Petróleo Brent",wti:"Petróleo WTI",oro:"Oro",litio:"Carbonato de litio",wci:"Flete contenedor 40'",
  r_daily:"Diario",r_weekly:"Semanal",r_monthly:"Mensual"
 },
 en:{
  nav_pulse:"Pulse",nav_research:"Research",nav_quarterly:"Quarterly",nav_app:"App",
  kicker:"Economic and industrial intelligence",
  h1:"What moves<br>the <em>real</em> economy.",
  lede:"Data, research and analysis on mining, logistics, energy and trade. From Santiago, with a global view.",
  cta_pulse:"Open Pulse",cta_research:"Read Research",
  stamp_t:"Today’s edition",stamp_s:"Updated",
  formats:"Three formats",formats_h:"One outlet,<br>three rhythms.",
  f_pulse:"Pulse",f_pulse_d:"Daily",f_pulse_m:"Indicators with source and date, every day.",
  f_res:"Research",f_res_d:"Investigation",f_res_t:"The new geographies of industrial power",f_res_m:"Advanced manufacturing in Asia and what it means for Chile.",
  f_q:"Quarterly",f_q_d:"Quarterly",f_q_t:"Issue 00",f_q_m:"48 pages. Free download.",
  cover:"Coverage",cover_h:"What we follow.",
  b_mining:"Mining",b_log:"Logistics",b_energy:"Energy",b_trade:"Trade",b_capital:"Capital",b_tech:"Technology",
  quote:"Measure with rigour, explain with clarity.",
  app_k:"MetisOps Mobile 0.5.0",app_h:"Pulse in your pocket.",app_m:"Android · signed APK · 3 languages · Pulse Live",app_b:"Download APK",
  ft_read:"Read",ft_about:"MetisOps",ft_contact:"Contact",ft_method:"Method and sources",
  ft_photo:"Photography: Gerald Ulloa · Santiago, San Cristóbal hill",ft_rights:"Data with source and cut-off date. No investment advice.",
  wx_loc:"Use my location",wx_here:"Your location",wx_city:"Santiago",wx_na:"Weather unavailable",
  clear:"Clear",partly:"Partly cloudy",cloudy:"Cloudy",rain:"Rain",storm:"Thunderstorm",fog:"Fog",snow:"Snow",unknown:"—",
  preview:"Preview · not published",
  p_k:"Daily monitor",p_ok:"up to date",p_late:"delayed",p_ed:"Edition",
  t_all:"All",t_cl:"Chile",t_mk:"Markets",t_cm:"Commodities",
  late:"Delayed",src:"Source",fx_h:"Currencies in pesos",news_h:"Headlines",rep_h:"Reports",
  p_note:"Every figure shows its source and date. A figure is flagged as delayed when it exceeds its source’s normal publication window.",
  dolar:"US dollar (observed)",euro:"Euro",uf:"UF",utm:"UTM",tpm:"Policy rate",ipc:"Monthly CPI",imacec:"Imacec",tasa_desempleo:"Unemployment",
  ipsa:"S&P IPSA",sp500:"S&P 500",fx_btc:"Bitcoin",libra_cobre:"Copper",brent:"Brent crude",wti:"WTI crude",oro:"Gold",litio:"Lithium carbonate",wci:"40ft container freight",
  r_daily:"Daily",r_weekly:"Weekly",r_monthly:"Monthly"
 },
 zh:{
  nav_pulse:"Pulse 日报",nav_research:"研究",nav_quarterly:"季刊",nav_app:"应用",
  kicker:"经济与产业情报",
  h1:"推动<em>实体</em><br>经济的力量。",
  lede:"关于矿业、物流、能源与贸易的数据、研究与分析。立足圣地亚哥，放眼全球。",
  cta_pulse:"打开 Pulse",cta_research:"阅读研究",
  stamp_t:"今日版",stamp_s:"更新于",
  formats:"三种形式",formats_h:"一个媒体，<br>三种节奏。",
  f_pulse:"Pulse",f_pulse_d:"每日",f_pulse_m:"每日更新的指标，注明来源与日期。",
  f_res:"研究",f_res_d:"深度调查",f_res_t:"产业力量的新版图",f_res_m:"亚洲先进制造业及其对智利的意义。",
  f_q:"季刊",f_q_d:"每季",f_q_t:"第 00 期",f_q_m:"48 页，免费下载。",
  cover:"报道领域",cover_h:"我们关注的领域。",
  b_mining:"矿业",b_log:"物流",b_energy:"能源",b_trade:"贸易",b_capital:"资本",b_tech:"科技",
  quote:"严谨衡量，清晰解读。",
  app_k:"MetisOps Mobile 0.5.0",app_h:"随身的 Pulse。",app_m:"安卓 · 已签名 APK · 三种语言 · Pulse Live",app_b:"下载 APK",
  ft_read:"阅读",ft_about:"MetisOps",ft_contact:"联系",ft_method:"方法与来源",
  ft_photo:"摄影：Gerald Ulloa · 圣地亚哥圣克里斯托瓦尔山",ft_rights:"数据均注明来源与截止日期。不构成投资建议。",
  wx_loc:"使用我的位置",wx_here:"你的位置",wx_city:"圣地亚哥",wx_na:"天气暂不可用",
  clear:"晴",partly:"多云间晴",cloudy:"多云",rain:"雨",storm:"雷暴",fog:"雾",snow:"雪",unknown:"—",
  preview:"预览 · 未发布",
  p_k:"每日监测",p_ok:"项为最新",p_late:"项延迟",p_ed:"版次",
  t_all:"全部",t_cl:"智利",t_mk:"市场",t_cm:"大宗商品",
  late:"延迟",src:"来源",fx_h:"兑智利比索汇率",news_h:"要闻",rep_h:"报告",
  p_note:"每个数字均注明来源与日期。超出来源正常发布周期的数据会标记为延迟。",
  dolar:"美元（官方观察汇率）",euro:"欧元",uf:"UF 发展单位",utm:"UTM 月度税务单位",tpm:"货币政策利率",ipc:"月度 CPI",imacec:"Imacec 经济活动指数",tasa_desempleo:"失业率",
  ipsa:"S&P IPSA",sp500:"标普 500",fx_btc:"比特币",libra_cobre:"铜",brent:"布伦特原油",wti:"WTI 原油",oro:"黄金",litio:"碳酸锂",wci:"40 英尺集装箱运费",
  r_daily:"日报",r_weekly:"周报",r_monthly:"月报"
 }
};
const LANGS = ["es","en","zh"];
function pickLang(){
  const q = new URLSearchParams(location.search).get("lang");
  if (LANGS.includes(q)) return q;
  try { const s = localStorage.getItem("mo-lang"); if (LANGS.includes(s)) return s; } catch(e) {}
  const n = (navigator.language || "es").slice(0,2).toLowerCase();
  return LANGS.includes(n) ? n : "es";
}
let lang = pickLang();
const t = k => (T[lang] && T[lang][k]) ?? T.es[k] ?? k;
const listeners = [];
function applyLang(){
  document.documentElement.lang = lang === "zh" ? "zh-Hans" : lang;
  $$("[data-t]").forEach(el => { el.innerHTML = t(el.dataset.t); });
  $$("[data-ta]").forEach(el => { const [a,k] = el.dataset.ta.split(":"); el.setAttribute(a, t(k)); });
  $$(".lang button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  listeners.forEach(f => f(lang));
}
function setLang(l){ lang = l; try { localStorage.setItem("mo-lang", l); } catch(e) {} applyLang(); }

// Números con formato local (zh usa separadores anglosajones)
const loc = () => lang === "es" ? "es-CL" : lang === "zh" ? "zh-CN" : "en-US";
const num = (v, d = 2) => v == null || !Number.isFinite(+v) ? "—" : (+v).toLocaleString(loc(), {minimumFractionDigits:d, maximumFractionDigits:d});
const date = s => { if (!s) return "—"; const d = new Date(s + "T12:00:00"); return d.toLocaleDateString(loc(), {day:"numeric", month:"short"}); };

async function getJSON(path){
  const r = await fetch(BASE + path + (path.includes("?") ? "&" : "?") + "v=" + Math.floor(Date.now()/300000), {cache:"no-store"});
  if (!r.ok) throw Error(path + " " + r.status);
  return r.json();
}

/* ——— Hora y clima ——— */
const ICON = {
  clear:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/>',
  partly:'<path d="M8 3v1M3 8h1M4.5 4.5l.7.7M12 8a4 4 0 0 0-7.5 2"/><path d="M7 19h10a4 4 0 0 0 .5-8A6 6 0 0 0 6.2 13 3 3 0 0 0 7 19Z"/>',
  cloudy:'<path d="M6 19h11a5 5 0 0 0 .5-10A7 7 0 0 0 4.3 12 3.5 3.5 0 0 0 6 19Z"/>',
  rain:'<path d="M6 15h11a5 5 0 0 0 .5-10A7 7 0 0 0 4.3 8 3.5 3.5 0 0 0 6 15Zm2 3-1 3m5-3-1 3m5-3-1 3"/>',
  storm:'<path d="M6 14h11a5 5 0 0 0 .5-10A7 7 0 0 0 4.3 7 3.5 3.5 0 0 0 6 14Zm7 1-3 4h3l-2 4"/>',
  fog:'<path d="M4 9h16M3 13h18M5 17h14"/>',
  snow:'<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>',
  unknown:'<circle cx="12" cy="12" r="8"/>'
};
const wxState = {kind:null, temp:null, place:null, tz:"America/Santiago", local:false};
function metKind(sym){
  if (!sym) return "unknown"; const s = sym.replace(/_(day|night|polartwilight)$/,"");
  if (/thunder/.test(s)) return "storm"; if (/snow|sleet/.test(s)) return "snow"; if (/rain/.test(s)) return "rain";
  if (s === "fog") return "fog"; if (s === "clearsky" || s === "fair") return s === "fair" ? "partly" : "clear";
  if (s === "partlycloudy") return "partly"; if (s === "cloudy") return "cloudy"; return "unknown";
}
async function wxSantiago(){
  // Observación oficial del aeropuerto de Santiago (SCEL), publicada por el sitio cada 30 minutos
  const r = await fetch("https://raw.githubusercontent.com/MetisOps-chile/metisops-chile.github.io/pulse-weather-data/weather/santiago.json", {cache:"no-store"});
  const o = await r.json(); const age = Date.now() - Date.parse(o.observed_at);
  if (o.station !== "SCEL" || !(age >= -6e5 && age <= 3*36e5) || !Number.isFinite(o.temp_c)) throw Error("stale");
  Object.assign(wxState, {kind:o.condition in ICON ? o.condition : "unknown", temp:o.temp_c, place:null, tz:"America/Santiago", local:false});
}
async function wxHere(lat, lon){
  // MET Norway (CC BY 4.0): coordenadas redondeadas a 2 decimales para no exponer la ubicación exacta
  const u = `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat.toFixed(2)}&lon=${lon.toFixed(2)}`;
  const j = await (await fetch(u)).json(); const ts = j.properties.timeseries[0];
  Object.assign(wxState, {kind:metKind(ts.data.next_1_hours?.summary?.symbol_code), temp:ts.data.instant.details.air_temperature,
    tz:Intl.DateTimeFormat().resolvedOptions().timeZone, local:true});
}
function renderWx(){
  const el = $("#wx"); if (!el) return;
  const time = new Intl.DateTimeFormat(loc(), {timeZone:wxState.tz, hour:"2-digit", minute:"2-digit", hourCycle:"h23"}).format(Date.now());
  const place = wxState.local ? t("wx_here") : t("wx_city");
  const k = wxState.kind || "unknown";
  el.innerHTML = `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>` +
    `<span class="place">${place}</span><span>${time}</span>` +
    (wxState.temp != null ? `<span>${Math.round(wxState.temp)}°</span><span class="muted wx-txt">${t(k)}</span>` : `<span class="muted wx-txt">${t("wx_na")}</span>`);
  el.title = wxState.local ? "" : t("wx_loc");
}
function initWx(){
  const el = $("#wx"); if (!el) return;
  let pos = null; try { pos = JSON.parse(localStorage.getItem("mo-loc") || "null"); } catch(e) {}
  const load = () => (pos ? wxHere(pos[0], pos[1]) : wxSantiago()).catch(() => {}).finally(renderWx);
  el.addEventListener("click", () => {
    if (wxState.local || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(p => {
      pos = [Math.round(p.coords.latitude*100)/100, Math.round(p.coords.longitude*100)/100];
      try { localStorage.setItem("mo-loc", JSON.stringify(pos)); } catch(e) {}
      load();
    }, () => {}, {maximumAge:9e5, timeout:10000, enableHighAccuracy:false});
  });
  renderWx(); load();
  setInterval(renderWx, 30000); setInterval(load, 15*60000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) load(); });
  listeners.push(renderWx);
}

function init(){
  $$(".lang button").forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang)));
  if (PREVIEW) {
    // En la vista previa, Pulse y la portada abren su versión nueva; lo demás va al sitio publicado
    const root = new URL("../../", document.currentScript?.src || $('script[src*="prisma.js"]').src).href;
    $$('a[href^="/"]').forEach(a => {
      const h = a.getAttribute("href");
      a.href = h === "/" ? root + "index.html" : h.startsWith("/pulse/") && !h.includes("reportes") ? root + "pulse/index.html" + h.slice(7) : "https://www.metisops.cl" + h;
    });
  }
  if (PREVIEW) { const f = document.createElement("div"); f.className = "preview-flag"; f.dataset.t = "preview"; document.body.append(f); }
  initWx(); applyLang();
}
window.Prisma = {t, num, date, getJSON, onLang:f => listeners.push(f), lang:() => lang, BASE};
document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
