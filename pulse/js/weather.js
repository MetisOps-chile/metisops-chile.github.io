(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  if (!$("mo-clock")) return;
  const tz = "America/Santiago";
  const fmt = new Intl.DateTimeFormat("es-CL",{timeZone:tz,hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
  const labels = {
    es:{clear:"Despejado",partly:"Parcialmente nublado",cloudy:"Nublado",rain:"Lluvia",storm:"Tormenta",fog:"Niebla",snow:"Nieve",unknown:"Condición no informada",unavailable:"Tiempo no disponible",stale:"Sin dato reciente",at:"Obs."},
    en:{clear:"Clear",partly:"Partly cloudy",cloudy:"Cloudy",rain:"Rain",storm:"Thunderstorm",fog:"Fog",snow:"Snow",unknown:"Condition not reported",unavailable:"Weather unavailable",stale:"No recent data",at:"Obs."},
    pt:{clear:"Céu limpo",partly:"Parcialmente nublado",cloudy:"Nublado",rain:"Chuva",storm:"Tempestade",fog:"Nevoeiro",snow:"Neve",unknown:"Condição não informada",unavailable:"Tempo indisponível",stale:"Sem dados recentes",at:"Obs."}
  };
  const icons={clear:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',cloudy:'<path d="M6 18h12a4 4 0 0 0 0-8h-1a6 6 0 0 0-11-2 5 5 0 0 0 0 10Z"/>',partly:'<circle cx="7" cy="7" r="3"/><path d="M7 1v2M1 7h2M3 3l1 1M7 18h12a4 4 0 0 0 0-8h-1a5 5 0 0 0-9-1 4.5 4.5 0 0 0-2 9Z"/>',rain:'<path d="M5 14h13a4 4 0 0 0 0-8 6 6 0 0 0-11-1A4.5 4.5 0 0 0 5 14Zm3 3-1 4m6-4-1 4m6-4-1 4"/>',storm:'<path d="M5 13h13a4 4 0 0 0 0-8 6 6 0 0 0-11-1A4.5 4.5 0 0 0 5 13Zm8 2-3 4h3l-2 4"/>',fog:'<path d="M5 12h14a4 4 0 0 0-3-7 5 5 0 0 0-9 0 4 4 0 0 0-2 7ZM3 16h18M5 20h14"/>',snow:'<path d="M12 3v18M4 7l16 10M4 17 20 7M9 5l3 3 3-3M9 19l3-3 3 3"/>',unknown:'<circle cx="12" cy="12" r="9"/><path d="M10 9a2 2 0 1 1 4 0c0 2-2 2-2 4m0 3h.01"/>'};
  let obs=null;
  function render(){
    const now=Date.now(), L=labels[document.documentElement.lang.slice(0,2)]||labels.es;
    $("mo-clock").textContent=fmt.format(now);
    const t=obs?Date.parse(obs.observed_at):NaN;
    const valid=obs && obs.station==="SCEL" && Number.isFinite(obs.temp_c) && obs.temp_c>=-40 && obs.temp_c<=60 && Number.isFinite(t) && t<=now && now-t<=2*3600000;
    const k=valid&&Object.hasOwn(icons,obs.condition)?obs.condition:"unknown";
    $("mo-temp").textContent=valid?Math.round(obs.temp_c)+"°C":"—";
    $("mo-condition").textContent=valid?L[k]:(obs?L.stale:L.unavailable);
    $("mo-obs").textContent=valid?" · "+L.at+" "+fmt.format(t):"";
    $("mo-weather-icon").innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>';
  }
  async function load(){
    try{
      const res=await fetch("https://raw.githubusercontent.com/MetisOps-chile/metisops-chile.github.io/pulse-weather-data/weather/santiago.json",{cache:"no-store",signal:AbortSignal.timeout(8000)});
      if(!res.ok)throw Error("weather");
      const data=await res.json(); obs=data&&data.station==="SCEL"?data:null;
    }catch(e){/* previously loaded observation is still subject to freshness check */}
    render();
  }
  render();load();setInterval(render,30000);setInterval(load,15*60*1000);
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();