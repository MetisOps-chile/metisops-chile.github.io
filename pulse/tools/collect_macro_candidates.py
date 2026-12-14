#!/usr/bin/env python3
"""Stage cross-checked observations, never publish or change an edition."""
import datetime as dt
import json
import math
import urllib.request
from zoneinfo import ZoneInfo

PRIMARY = "https://mindicador.cl/api/"
CHECK = "https://indicadores.cl/api/v1/"
KEYS = {"dolar":"dolar", "euro":"euro", "uf":"uf", "libra_cobre":"cobre"}
def load(url):
    req=urllib.request.Request(url,headers={"Accept":"application/json","User-Agent":"MetisOps-Pulse/1.0"})
    with urllib.request.urlopen(req,timeout=20) as res:
        body=res.read(4_000_001)
        if len(body)>4_000_000: raise ValueError("Response too large")
        return json.loads(body)
def point(row, date_key):
    day=dt.date.fromisoformat(row[date_key][:10])
    value=row["valor"]
    if type(value) not in (int,float) or not math.isfinite(value) or value<=0: raise ValueError("Invalid value")
    return day,value
def collect(today):
    candidates, errors={},{}
    for key, other in KEYS.items():
        try:
            a=load(PRIMARY+key)
            b=load(CHECK+other+".json")
            first=dict(point(row,"fecha") for row in a["serie"])
            second=dict(point(row,"fecha") for row in b["serie"])
            days=sorted((d for d in first.keys() & second.keys() if d<=today),reverse=True)
            if not days: raise ValueError("No common observation date")
            date=days[0]
            if (today-date).days > (1 if key=="uf" else 4): raise ValueError("Common observation is stale")
            if abs(first[date]-second[date])>0.011: raise ValueError("Providers disagree")
            # Do not round or choose a different date to conceal a disagreement.
            candidates[key]={"valor":first[date],"fecha":date.isoformat(),"fuente":"BCCh/SII via mindicador.cl; contrastado con indicadores.cl","url":PRIMARY+key,"contraste":CHECK+other+".json","fuente_original":b.get("fuente")}
        except Exception as e:
            errors[key]=str(e)
    return {"as_of":today.isoformat(),"status":"review_required","candidates":candidates,"errors":errors}
if __name__=="__main__":
    result=collect(dt.datetime.now(ZoneInfo("America/Santiago")).date())
    print(json.dumps(result,ensure_ascii=False,indent=2))
    if result["errors"]: raise SystemExit(1)
