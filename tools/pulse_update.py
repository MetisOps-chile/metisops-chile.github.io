#!/usr/bin/env python3
"""Actualiza los datos de MetisOps Pulse (web y app Android leen los mismos archivos).

Archivos: data.json, pulse/data/mercados.json, pulse/data/historial.json y pulse/data/estado.json.

Fuentes públicas, sin clave:
  - mindicador.cl/api ........ dólar, euro, UF, UTM, IPC, TPM, Imacec, desempleo, cobre (BCCh, INE, SII, Cochilco)
  - FRED, API oficial (secreto FRED_API_KEY, gratuito) . S&P 500, Brent y WTI (EIA)
  - open.er-api.com .......... tipos de cambio del cuadro de monedas (atribución: "Rates By Exchange Rate API")
  - CoinGecko ................ Bitcoin en CLP (atribución: "Datos de CoinGecko")
Sin fuente automática verificable (se mantienen, con alerta de antigüedad): IPSA, oro, litio, flete WCI y noticias.

Reglas: nunca reemplaza un dato por uno más antiguo; descarta fechas futuras, valores no finitos y saltos
improbables respecto del último dato (posible error de la fuente); cada fuente falla por separado.
Escribe pulse/data/estado.json con la antigüedad de cada serie y marca las atrasadas.

Uso: python3 tools/pulse_update.py [--fixtures DIR]   (DIR: respuestas guardadas, para pruebas sin red)
"""
import csv, io, json, math, os, sys, time, urllib.request
from datetime import datetime, timedelta, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = 'MetisOps-Pulse-Updater/1.0 (+https://www.metisops.cl; contacto@metisops.cl)'
FIX = sys.argv[sys.argv.index('--fixtures') + 1] if '--fixtures' in sys.argv else None
NOW = datetime.now(timezone.utc)
from zoneinfo import ZoneInfo
CL = ZoneInfo('America/Santiago')
TODAY = (NOW.astimezone(CL)).date().isoformat()

URLS = {
    'mindicador': 'https://mindicador.cl/api',
    # Índices y commodities: API oficial de FRED si hay FRED_API_KEY (gratuita); si no, CSV diario de Stooq.
    # Stooq quedó solo como respaldo opcional (desde GitHub Actions no entrega datos sin clave).
    'sp500': 'fred:SP500|fredcsv:SP500', 'brent': 'fred:DCOILBRENTEU|fredcsv:DCOILBRENTEU', 'wti': 'fred:DCOILWTICO|fredcsv:DCOILWTICO',
    'erapi': 'https://open.er-api.com/v6/latest/USD',
    'coingecko': 'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=clp,usd&include_last_updated_at=true',
}
log, errors = [], []


def get(name, url=None):
    if FIX:
        path = os.path.join(FIX, name)
        if not os.path.exists(path):
            raise RuntimeError(f'{name}: sin respuesta de prueba')
        with open(path, encoding='utf-8') as f:
            return f.read()
    last = None
    for attempt in range(3):
        try:
            req = urllib.request.Request(url or URLS[name], headers={'User-Agent': UA, 'Accept': '*/*'})
            with urllib.request.urlopen(req, timeout=25) as r:
                return r.read(2_000_000).decode('utf-8')
        except Exception as e:  # red o HTTP: reintentar
            last = e
            time.sleep(3 * (attempt + 1))
    raise RuntimeError(f'{name}: {last}')


def load(path):
    with open(os.path.join(ROOT, path), encoding='utf-8') as f:
        return json.load(f)


def save(path, obj):
    with open(os.path.join(ROOT, path), 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)
        f.write('\n')


def finite(v):
    return isinstance(v, (int, float)) and math.isfinite(v)


def plausible(name, new, old, limit=0.25):
    """Rechaza saltos mayores a `limit` (25 %) respecto del último dato publicado."""
    if not finite(new) or new <= 0:
        return False
    if finite(old) and old > 0 and abs(new / old - 1) > limit:
        errors.append(f'{name}: salto improbable {old} → {new}; se mantiene el dato anterior')
        return False
    return True


def append(hist, key, date, value, source=None):
    s = hist['series'].setdefault(key, [])
    if s and s[-1][0] >= date:
        return False
    s.append([date, value, source] if source else [date, value])
    return True


def series_last(name):
    """Últimas dos observaciones diarias (fecha, cierre) de la primera fuente que responda."""
    tried = []
    for spec in URLS[name].split('|'):
        kind, code = spec.split(':', 1)
        try:
            if kind == 'fred':
                key = os.environ.get('FRED_API_KEY', '')
                if not key and not FIX:
                    tried.append('falta el secreto FRED_API_KEY (clave gratuita de fred.stlouisfed.org)')
                    continue
                start = (NOW - timedelta(days=21)).date().isoformat()
                j = json.loads(get(name + '.fred', f'https://api.stlouisfed.org/fred/series/observations?series_id={code}&api_key={key}&file_type=json&observation_start={start}'))
                obs = [(o['date'], float(o['value'])) for o in j.get('observations', []) if o.get('value') not in ('.', '', None)]
                src = {'SP500': 'S&P Dow Jones Indices vía FRED', 'DCOILBRENTEU': 'EIA vía FRED', 'DCOILWTICO': 'EIA vía FRED'}[code]
            elif kind == 'fredcsv':
                start = (NOW - timedelta(days=21)).date().isoformat()
                raw = get(name + '.fredcsv', f'https://fred.stlouisfed.org/graph/fredgraph.csv?id={code}&cosd={start}&coed={TODAY}')
                rows = csv.DictReader(io.StringIO(raw))
                if not rows.fieldnames or code not in rows.fieldnames:
                    raise ValueError('CSV de FRED sin la serie esperada')
                obs = []
                for row in rows:
                    try:
                        date = row.get('observation_date') or row.get('DATE')
                        if not date:
                            continue
                        datetime.fromisoformat(date)
                        obs.append((date, float(row[code])))
                    except (ValueError, TypeError, KeyError):
                        continue
                src = {'SP500': 'S&P Dow Jones Indices vía FRED', 'DCOILBRENTEU': 'EIA (spot) vía FRED', 'DCOILWTICO': 'EIA (spot) vía FRED'}[code]
            else:
                d1, d2 = (NOW - timedelta(days=21)).strftime('%Y%m%d'), NOW.strftime('%Y%m%d')
                text = get(name + '.stooq', f'https://stooq.com/q/d/l/?s={code}&d1={d1}&d2={d2}&i=d')
                obs = []
                for r in csv.reader(io.StringIO(text)):
                    if len(r) >= 5 and len(r[0]) == 10 and r[0][4] == '-':
                        try:
                            obs.append((r[0], float(r[4])))
                        except ValueError:
                            pass
                src = 'Stooq'
            obs = sorted({o[0]: o[1] for o in obs if o[0] <= TODAY and finite(o[1]) and o[1] > 0}.items())
            if len(obs) >= 2 and obs[-1][0] >= (NOW.astimezone(CL).date() - timedelta(days=10)).isoformat():
                return obs[-2:], src
            tried.append(f'{kind}: sin datos')
        except Exception as e:
            tried.append(f'{kind}: {e}')
    raise RuntimeError('; '.join(tried) or 'sin fuente configurada')


def fred_last(text):
    """Últimas dos observaciones de un CSV de FRED (omite encabezado y días sin dato ".")."""
    obs = []
    for r in csv.reader(io.StringIO(text)):
        if len(r) != 2:
            continue
        try:
            obs.append((r[0][:10], float(r[1])))
        except ValueError:
            pass
    return obs[-2:]


def main():
    data, mkt, hist = load('data.json'), load('pulse/data/mercados.json'), load('pulse/data/historial.json')
    changed = False

    # 1) mindicador.cl → fallback (+ historial)
    try:
        m = json.loads(get('mindicador'))
        for key in ('dolar', 'euro', 'uf', 'utm', 'ipc', 'tpm', 'libra_cobre', 'imacec', 'tasa_desempleo'):
            x = m.get(key)
            if not isinstance(x, dict):
                continue
            v, f = x.get('valor'), str(x.get('fecha', ''))[:10]
            old = data['fallback'].get(key, {})
            if not finite(v) or len(f) != 10 or f > TODAY or f <= str(old.get('fecha', '')):
                continue
            if key in ('dolar', 'euro', 'uf', 'libra_cobre', 'utm') and not plausible(key, v, old.get('valor')):
                continue
            data['fallback'][key] = {'valor': round(v, 4), 'fecha': f}
            append(hist, key, f, round(v, 4))
            log.append(f'{key}: {v} ({f})')
            changed = True
    except Exception as e:
        errors.append(f'mindicador.cl: {e}')

    # 2) S&P 500, IPSA, Brent, WTI y oro (cierres diarios)
    for idx in ('sp500',):  # IPSA: sin fuente pública verificable; queda con alerta
        try:
            obs, src = series_last(idx)
            d, v = obs[-1]
            row = next(i for i in mkt['indices'] if i['id'] == idx)
            if d > str(row.get('fecha') or '') and plausible(idx, v, row.get('valor'), 0.15):
                prev = obs[-2][1] if len(obs) == 2 else None
                url = 'https://fred.stlouisfed.org/series/SP500' if 'FRED' in src else f"https://stooq.com/q/?s={'^spx' if idx == 'sp500' else '^ipsa'}"
                row.update(valor=round(v, 2), fecha=d, var_pct=round((v / prev - 1) * 100, 2) if finite(prev) else None, fuente=src, url=url)
                for day, value in obs:
                    append(hist, idx, day, round(value, 2), src)
                log.append(f'{idx}: {v} ({d}, {src})')
                changed = True
        except Exception as e:
            errors.append(f'{idx.upper()}: {e}')
    for name, label in (('brent', 'Petróleo Brent'), ('wti', 'Petróleo WTI')):  # oro: carga editorial
        try:
            obs, src = series_last(name)
            d, v = obs[-1]
            c = next(x for x in data['commodities'] if x['nombre']['es'] == label)
            if d > str(c.get('fecha', '')) and plausible(name, v, c.get('valor')):
                c.update(valor=round(v, 2), fecha=d, fuente=src)
                for day, value in obs:
                    append(hist, name, day, round(value, 2), src)
                log.append(f'{name}: {v} ({d}, {src})')
                changed = True
        except Exception as e:
            errors.append(f'{name}: {e}')

    # 3) Cuadro de monedas (CLP por unidad) y Bitcoin
    try:
        er = json.loads(get('erapi'))
        rates, ts = er['rates'], int(er.get('time_last_update_unix', 0))
        d = datetime.fromtimestamp(ts, timezone.utc).astimezone(CL).date().isoformat()
        if er.get('result') != 'success' or d > TODAY or 'CLP' not in rates:
            raise RuntimeError('respuesta no válida')
        for row in data['fx']:
            code = row['codigo']
            if code == 'BTC' or code not in rates:
                continue
            v = round(rates['CLP'] / rates[code], 4 if rates['CLP'] / rates[code] < 10 else 2)
            last_fx = (hist['series'].get('fx_' + code.lower()) or [['']])[-1][0]
            if d >= last_fx and plausible('fx_' + code.lower(), v, row.get('clp')):
                row['clp'] = v
                append(hist, 'fx_' + code.lower(), d, v)
                changed = True
        log.append(f'tipos de cambio: {d}')
    except Exception as e:
        errors.append(f'open.er-api.com: {e}')
    try:
        cg = json.loads(get('coingecko'))['bitcoin']
        v, ts = cg['clp'], int(cg.get('last_updated_at', 0))
        d = datetime.fromtimestamp(ts, timezone.utc).astimezone(CL).date().isoformat()
        row = next(r for r in data['fx'] if r['codigo'] == 'BTC')
        if d <= TODAY and 0 <= NOW.timestamp() - ts < 6 * 3600 and plausible('btc', v, row.get('clp'), 0.4):
            row['clp'] = round(v)
            append(hist, 'fx_btc', d, round(v))
            log.append(f'btc: {round(v)} CLP ({d})')
            changed = True
    except Exception as e:
        errors.append(f'CoinGecko: {e}')

    if changed:
        data['actualizado'] = TODAY
        mkt['actualizado'] = TODAY
        save('data.json', data)
        save('pulse/data/mercados.json', mkt)
        save('pulse/data/historial.json', hist)

    # 4) Estado y alertas por antigüedad (días corridos; umbral según la frecuencia de cada fuente)
    def age(d):
        try:
            return (datetime.fromisoformat(TODAY) - datetime.fromisoformat(str(d)[:10])).days
        except ValueError:
            return None
    fb = data['fallback']
    com = {c['nombre']['es']: c for c in data['commodities']}
    sp = next(i for i in mkt['indices'] if i['id'] == 'sp500')
    ip = next(i for i in mkt['indices'] if i['id'] == 'ipsa')
    fx_date = (hist['series'].get('fx_eur') or [[None]])[-1][0]
    btc_date = (hist['series'].get('fx_btc') or [[None]])[-1][0]
    news_date = max((n.get('fecha', '') for n in data.get('news', [])), default=None)
    rows = [
        ('Dólar observado', fb['dolar']['fecha'], 4, 'mindicador.cl (BCCh)'), ('Euro', fb['euro']['fecha'], 4, 'mindicador.cl (BCCh)'),
        ('UF', fb['uf']['fecha'], 3, 'mindicador.cl'), ('Cobre', fb['libra_cobre']['fecha'], 5, 'mindicador.cl (Cochilco)'),
        ('S&P 500', sp.get('fecha'), 5, sp.get('fuente') or ''), ('IPSA', ip.get('fecha'), 5, ip.get('fuente') or 'sin fuente pública'),
        ('Petróleo Brent', com['Petróleo Brent']['fecha'], 5, com['Petróleo Brent'].get('fuente', '')), ('Petróleo WTI', com['Petróleo WTI']['fecha'], 5, com['Petróleo WTI'].get('fuente', '')),
        ('Bitcoin', btc_date, 2, 'CoinGecko'), ('Monedas', fx_date, 4, 'open.er-api.com'),
        ('Oro', com['Oro']['fecha'], 5, com['Oro'].get('fuente', '')), ('Litio', com['Carbonato de litio (por tonelada)']['fecha'], 7, 'carga editorial'),
        ('Flete WCI', com["Flete contenedor 40' (Drewry WCI)"]['fecha'], 10, 'carga editorial (Drewry, semanal)'),
        ('UTM', fb['utm']['fecha'], 40, 'mindicador.cl'), ('IPC', fb['ipc']['fecha'], 75, 'mindicador.cl (INE)'),
        ('TPM', fb['tpm']['fecha'], 120, 'mindicador.cl (BCCh)'), ('Imacec', fb['imacec']['fecha'], 80, 'mindicador.cl (BCCh)'),
        ('Desempleo', fb['tasa_desempleo']['fecha'], 80, 'mindicador.cl (INE)'), ('Editorial', news_date, 3, 'carga editorial'),
        ('Prensa mundial', max((n.get('fecha', '') for n in data.get('prensa_mundial', []) if not n.get('pendiente')), default=None), 3, 'selección editorial'),
    ]
    series = []
    for name, d, limit, src in rows:
        a = age(d) if d else None
        series.append({'serie': name, 'fecha': d, 'dias': a, 'umbral_dias': limit, 'fuente': src,
                       'estado': 'sin_dato' if a is None else 'fecha_futura' if a < 0 else 'atrasado' if a > limit else 'al_dia'})
    estado = {'generado': NOW.strftime('%Y-%m-%dT%H:%M:%SZ'), 'edicion': data['actualizado'],
              'atrasados': [s['serie'] for s in series if s['estado'] != 'al_dia'], 'errores': errors, 'cambios': log, 'series': series}
    old = load('pulse/data/estado.json') if os.path.exists(os.path.join(ROOT, 'pulse/data/estado.json')) else {}
    if changed or {k: v for k, v in old.items() if k != 'generado'} != {k: v for k, v in estado.items() if k != 'generado'}:
        save('pulse/data/estado.json', estado)
    print(json.dumps({'cambios': log, 'errores': errors, 'atrasados': estado['atrasados']}, ensure_ascii=False, indent=1))
    with open(os.environ.get('GITHUB_STEP_SUMMARY', os.devnull), 'a', encoding='utf-8') as f:
        f.write('## MetisOps Pulse · actualización de datos\n\n| Serie | Fecha | Días | Umbral | Estado | Fuente |\n|---|---|---|---|---|---|\n')
        for s in series:
            f.write(f"| {s['serie']} | {s['fecha']} | {s['dias']} | {s['umbral_dias']} | {s['estado']} | {s['fuente']} |\n")
        if errors:
            f.write('\n**Errores de fuentes:** ' + '; '.join(errors) + '\n')


if __name__ == '__main__':
    main()
