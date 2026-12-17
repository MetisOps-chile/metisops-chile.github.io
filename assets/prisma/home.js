/* Portada: banda de indicadores, resumen de Pulse y sello de edición */
(() => {
"use strict";
const TAPE = ["dolar","euro","uf","libra_cobre","ipsa","sp500","brent","oro","fx_btc"];
const MINI = ["dolar","libra_cobre","ipsa","brent"];
let hist = null, estado = null;
function render(){
  if (!hist) return;
  const {t, num, date} = Prisma, {S, read} = PulseSeries;
  const by = Object.fromEntries(S.map(s => [s.k, s]));
  const fmtChg = r => r.chg == null ? "" : `<span class="${r.chg >= 0 ? "up" : "dn"}">${r.chg >= 0 ? "▲" : "▼"} ${num(Math.abs(r.chg),1)}%</span>`;
  document.getElementById("tape").innerHTML = TAPE.map(k => {
    const s = by[k], r = read(hist, s); if (!r) return "";
    return `<span class="tick${r.late ? " old" : ""}"><b>${t(k)}</b>${num(r.v, s.d)}${fmtChg(r)}</span>`;
  }).join("");
  document.getElementById("pulse-mini").innerHTML = MINI.map(k => {
    const s = by[k], r = read(hist, s); if (!r) return "";
    return `<dt>${t(k)}</dt><dd>${num(r.v, s.d)}</dd>`;
  }).join("");
  const all = S.map(s => read(hist, s)).filter(Boolean);
  document.getElementById("ed-date").textContent = date((estado && estado.edicion) || all.map(r => r.date).sort().pop());
  document.getElementById("ed-state").textContent = `${all.filter(r => !r.late).length}/${all.length} ${t("p_ok")}`;
}
async function load(){
  try { [hist, estado] = await Promise.all([Prisma.getJSON("/pulse/data/historial.json"), Prisma.getJSON("/pulse/data/estado.json").catch(() => null)]); } catch(e) {}
  render();
}
const start = () => { Prisma.onLang(render); load(); setInterval(load, 10*60000); };
document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
})();
