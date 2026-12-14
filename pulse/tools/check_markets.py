#!/usr/bin/env python3
"""Fail closed on missing, invalid, or stale market inputs. Does not fabricate or publish quotes."""
import argparse
import datetime as dt
import json
import math
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[2]
def read(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))
def number(x):
    return type(x) in (int, float) and math.isfinite(x) and x > 0

def audit(data, markets, today):
    issues = []
    def check(label, row, limit=4, future=0, source=False):
        if not isinstance(row, dict) or not number(row.get("valor")):
            issues.append(f"{label}: missing or invalid value")
            return
        try:
            date = dt.date.fromisoformat(row["fecha"])
        except (KeyError, TypeError, ValueError):
            issues.append(f"{label}: invalid date")
            return
        age = (today-date).days
        if age < -future or age > limit:
            issues.append(f"{label}: date {date}, age {age} days (limit {limit})")
        if source and not str(row.get("fuente") or "").strip():
            issues.append(f"{label}: missing source")
    f = data.get("fallback", {})
    for k in ("dolar", "euro", "uf", "libra_cobre"):
        check(k, f.get(k), 1 if k == "uf" else 4, int(k in ("dolar","euro")))
    for key, needle in (("brent","brent"),("wti","wti"),("oro","oro"),("litio","litio"),("wci","drewry")):
        row = next((x for x in data.get("commodities",[]) if needle in x.get("nombre",{}).get("es","").lower()), None)
        check(key,row,8 if key=="wci" else 4,source=True)
    btc = next((x for x in data.get("fx",[]) if x.get("codigo")=="BTC"),{})
    check("btc", {"valor":btc.get("clp"),"fecha":btc.get("fecha") or str(data.get("actualizado",""))[:10]},1)
    for key in ("ipsa","sp500"):
        row = next((x for x in markets.get("indices",[]) if x.get("id")==key),None)
        check(key,row,source=True)
        if not row: continue
        if not str(row.get("url") or "").startswith("https://"):
            issues.append(f"{key}: missing source URL")
        if key=="ipsa" and row.get("nombre",{}).get("es")!="MSCI IPSA":
            issues.append("ipsa: outdated name")
        h = sorted([p for p in row.get("historial",[]) if isinstance(p,dict) and isinstance(p.get("fecha"),str) and number(p.get("valor")) and p["fecha"]<str(row.get("fecha",""))],key=lambda p:p["fecha"])
        v, change = row.get("valor"), row.get("var_pct")
        if not h or type(change) not in (int,float) or not math.isfinite(change):
            issues.append(f"{key}: no comparable previous close")
        elif number(v) and abs((v/h[-1]["valor"]-1)*100-change)>0.03:
            issues.append(f"{key}: reported change conflicts with history")
    return issues

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--as-of", type=dt.date.fromisoformat)
    args=p.parse_args()
    today=args.as_of or dt.datetime.now(ZoneInfo("America/Santiago")).date()
    issues=audit(read("data.json"),read("pulse/data/mercados.json"),today)
    print(f"Pulse market validation: {today}")
    for issue in issues: print("ERROR:",issue)
    if issues: raise SystemExit(1)
    print("OK: all 12 indicators passed")
