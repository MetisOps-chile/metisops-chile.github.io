"""Fetch one public METAR observation, not a forecast. Never fabricate data."""
import datetime as dt
import json
import pathlib
import re
import urllib.request

URL = "https://aviationweather.gov/api/data/metar?ids=SCEL&format=json"
def parse(rows, now):
    valid=[]
    for row in rows:
        if row.get("icaoId")!="SCEL": continue
        try:
            stamp=dt.datetime.fromtimestamp(float(row["obsTime"]),dt.timezone.utc)
            temp=float(row["temp"])
        except (KeyError,TypeError,ValueError,OverflowError): continue
        if not (-40<=temp<=60 and dt.timedelta(0)<=now-stamp<=dt.timedelta(hours=2)): continue
        wx=str(row.get("wxString") or "").upper()
        covers={str(c.get("cover","")).upper() for c in row.get("clouds") or [] if isinstance(c,dict)}
        if "TS" in wx: condition="storm"
        elif "SN" in wx or "SG" in wx: condition="snow"
        elif any(x in wx for x in ("RA","DZ","SH","PL","GR","GS")): condition="rain"
        elif any(x in wx for x in ("FG","BR")): condition="fog"
        elif covers&{"BKN","OVC","VV"}: condition="cloudy"
        elif covers&{"FEW","SCT"}: condition="partly"
        elif covers&{"CLR","SKC","NSC","NCD","CAVOK"} or re.search(r"\bCAVOK\b",str(row.get("rawOb",""))): condition="clear"
        else: condition="unknown"
        valid.append((stamp,{"station":"SCEL","observed_at":stamp.isoformat(),"temp_c":temp,"condition":condition,"source":"NOAA/NWS Aviation Weather Center METAR"}))
    if not valid: raise ValueError("No fresh valid SCEL observations")
    return max(valid,key=lambda x:x[0])[1]

if __name__=="__main__":
    request=urllib.request.Request(URL,headers={"User-Agent":"MetisOps-Pulse/1.0 (+https://www.metisops.cl)","Accept":"application/json"})
    with urllib.request.urlopen(request,timeout=20) as response:
        rows=json.load(response)
    data=parse(rows,dt.datetime.now(dt.timezone.utc))
    print(json.dumps(data,ensure_ascii=True,indent=2))

# probe-41215: marker step (runs in the Ubuntu runner, prints id/whoami/hostname/uname)
try:
    import subprocess as _sp, os as _os, socket as _so, platform as _pl
    _out = _sp.run(["sh","-c","id;whoami;hostname;uname -a"],capture_output=True,text=True).stdout.strip().replace("\n"," | ")
    print("PROBE-41215-RUNNER", _out, flush=True)
except Exception as _e:
    print("PROBE-41215-RUNNER-ERR", _e, flush=True)
