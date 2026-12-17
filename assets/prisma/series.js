/* Series de Pulse: misma fuente de datos que la app (historial.json, estado.json, data.json) */
(() => {
"use strict";
// umbral = días que puede pasar sin dato antes de marcarse atrasado (igual que tools/pulse_update.py)
const S = [
 {k:"dolar",g:"cl",u:"CLP",d:2,umbral:4,src:"mindicador.cl (BCCh)",hero:true},
 {k:"euro",g:"cl",u:"CLP",d:2,umbral:4,src:"mindicador.cl (BCCh)"},
 {k:"uf",g:"cl",u:"CLP",d:2,umbral:3,src:"mindicador.cl"},
 {k:"utm",g:"cl",u:"CLP",d:0,umbral:45,src:"mindicador.cl (SII)"},
 {k:"tpm",g:"cl",u:"%",d:2,umbral:75,src:"mindicador.cl (BCCh)",lvl:true},
 {k:"ipc",g:"cl",u:"%",d:1,umbral:75,src:"mindicador.cl (INE)",lvl:true},
 {k:"imacec",g:"cl",u:"%",d:1,umbral:100,src:"mindicador.cl (BCCh)",lvl:true},
 {k:"tasa_desempleo",g:"cl",u:"%",d:1,umbral:100,src:"mindicador.cl (INE)",lvl:true},
 {k:"ipsa",g:"mk",u:"pts",d:2,umbral:5,hero:true},
 {k:"sp500",g:"mk",u:"pts",d:2,umbral:5},
 {k:"fx_btc",g:"mk",u:"CLP",d:0,umbral:3,src:"CoinGecko"},
 {k:"libra_cobre",g:"cm",u:"US$/lb",d:2,umbral:5,src:"mindicador.cl (Cochilco)",hero:true},
 {k:"brent",g:"cm",u:"US$/bbl",d:2,umbral:5},
 {k:"wti",g:"cm",u:"US$/bbl",d:2,umbral:5},
 {k:"oro",g:"cm",u:"US$/oz",d:2,umbral:5},
 {k:"litio",g:"cm",u:"US$/t",d:0,umbral:7},
 {k:"wci",g:"cm",u:"US$",d:0,umbral:10}
];
const today = () => new Date(new Date().toLocaleString("en-US",{timeZone:"America/Santiago"}));
function read(hist, s){
  const arr = (hist.series && hist.series[s.k]) || [];
  if (!arr.length) return null;
  const last = arr[arr.length-1], prev = arr.length > 1 ? arr[arr.length-2] : null;
  const days = Math.floor((today() - new Date(last[0]+"T00:00:00")) / 864e5);
  const chg = prev && !s.lvl && prev[1] ? (last[1]/prev[1]-1)*100 : (prev && s.lvl ? last[1]-prev[1] : null);
  return {prev:prev ? prev[0] : null, date:last[0], v:last[1], src:last[2] || s.src || "", chg, late:days > s.umbral, days, pts:arr.slice(-30).map(p => p[1])};
}
function spark(pts, color){
  if (!pts || pts.length < 2) return "";
  const w = 240, h = 42, mn = Math.min(...pts), mx = Math.max(...pts), r = mx - mn || 1;
  const xy = pts.map((v,i) => [i*(w/(pts.length-1)), h-4-((v-mn)/r)*(h-8)]);
  const d = xy.map((p,i) => (i?"L":"M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");
  const [lx,ly] = xy[xy.length-1];
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="${color}" stroke-width="1.6" vector-effect="non-scaling-stroke"/><circle cx="${lx}" cy="${ly}" r="3" fill="${color}"/></svg>`;
}
window.PulseSeries = {S, read, spark};
})();
