/* Pulse (web) · identidad Prisma */
(() => {
"use strict";
let hist = null, data = null, reps = null, group = "all";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pick = o => o ? (o[Prisma.lang()] || o.en || o.es || "") : "";
function cards(){
  const {t, num, date} = Prisma, {S, read, spark} = PulseSeries;
  const rows = S.filter(s => group === "all" || s.g === group).map(s => ({s, r:read(hist, s)})).filter(x => x.r);
  document.getElementById("grid").innerHTML = rows.map(({s, r}) => {
    const hero = s.hero && group === "all";
    const chg = r.chg == null ? "" : `<span class="chg ${r.chg >= 0 ? "up" : "dn"}" title="vs ${date(r.prev)}">${r.chg >= 0 ? "+" : "−"}${num(Math.abs(r.chg), s.lvl ? 2 : 1)}${s.lvl ? " pp" : "%"}</span>`;
    return `<article class="card${hero ? " hero-card" : ""}${r.late ? " late" : ""}">
      <div class="row"><span class="name">${esc(t(s.k))}</span>${chg}</div>
      <div class="val">${num(r.v, s.d)}<small>${s.u}</small></div>
      ${spark(r.pts, hero ? "#E4ED9C" : "#2923B5")}
      <div class="src"><span>${esc(r.src)}</span><span>${r.late ? `<span class="late-tag">${t("late")} · </span>` : ""}${date(r.date)}</span></div>
    </article>`;
  }).join("");
  const late = rows.filter(x => x.r.late).length, all = S.map(s => read(hist, s)).filter(Boolean);
  const ed = all.map(r => r.date).sort().pop();
  document.getElementById("status").innerHTML =
    `<span class="pill">${t("p_ed")} ${date(ed)}</span>` +
    `<span class="pill"><span class="dot"></span>${all.filter(r => !r.late).length} ${t("p_ok")}</span>` +
    (all.some(r => r.late) ? `<span class="pill"><span class="dot late"></span>${all.filter(r => r.late).length} ${t("p_late")}</span>` : "");
  void late;
}
function extras(){
  const {num, date, t} = Prisma;
  if (data){
    document.getElementById("fx").innerHTML = (data.fx || []).map(f =>
      `<tr><td><span class="code">${esc(f.codigo)}</span>${esc(pick(f.moneda))}</td><td>$ ${num(f.clp, f.clp > 1000 ? 0 : 2)}</td></tr>`).join("");
    document.getElementById("news").innerHTML = (data.news || []).slice(0, 5).map(n =>
      `<li><a href="${esc(n.url)}" rel="noopener" target="_blank">${esc(pick(n.titular))}</a><div class="meta">${esc(pick(n.tema))} · ${esc(n.fuente)} · ${date(n.fecha)}</div></li>`).join("");
  }
  if (reps){
    const kind = {daily:"r_daily", weekly:"r_weekly", monthly:"r_monthly"};
    const L = Prisma.lang() === "es" ? "es" : "en";
    document.getElementById("reports").innerHTML = (reps.ediciones || []).map(e => {
      const v = (e.idiomas && e.idiomas[L]) || e;
      return `<a href="${Prisma.BASE}/pulse/reportes/${esc(v.archivo)}" target="_blank" rel="noopener"><img src="${Prisma.BASE}/pulse/reportes/${esc(v.portada)}" alt="" loading="lazy"><b>${t(kind[e.tipo] || "r_daily")}</b> · ${date(e.fecha)}</a>`;
    }).join("");
  }
}
const render = () => { if (hist) cards(); extras(); };
async function load(){
  const g = p => Prisma.getJSON(p).catch(() => null);
  [hist, data, reps] = await Promise.all([g("/pulse/data/historial.json"), g("/data.json"), g("/pulse/reportes/index.json")]);
  render();
}
function start(){
  document.querySelectorAll("#tabs button").forEach(b => b.addEventListener("click", () => {
    group = b.dataset.g;
    document.querySelectorAll("#tabs button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    render();
  }));
  Prisma.onLang(render); load(); setInterval(load, 10*60000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) load(); });
}
document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
})();
