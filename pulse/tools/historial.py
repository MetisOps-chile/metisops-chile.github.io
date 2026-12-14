#!/usr/bin/env python3
"""Construye pulse/data/historial.json a partir del historial de commits de data.json.

Cada edición diaria de data.json queda guardada en git; este script la recorre en orden
y arma una serie por indicador (fecha del dato -> valor). Es determinístico: con el mismo
repositorio produce siempre el mismo archivo. No estima ni rellena valores faltantes.

Uso: python3 pulse/tools/historial.py   (desde la raíz del repositorio)
"""
import json, subprocess, sys, os

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
COM_KEYS = {'brent': 'Brent', 'wti': 'WTI', 'oro': 'Oro', 'litio': 'litio', 'wci': 'Drewry'}

def git(*a):
    return subprocess.run(['git', '-C', ROOT] + list(a), capture_output=True, text=True, check=True).stdout

def com_key(nombre):
    es = (nombre or {}).get('es', '')
    for k, frag in COM_KEYS.items():
        if frag.lower() in es.lower():
            return k
    return None

def main():
    shas = git('log', '--reverse', '--format=%H', '--', 'data.json').split()
    series = {}
    def put(k, fecha, valor, fuente=None):
        if not isinstance(valor, (int, float)) or not fecha:
            return
        s = series.setdefault(k, {})
        s[fecha[:10]] = {'v': valor, 'f': fuente} if fuente else {'v': valor}
    for sha in shas:
        try:
            d = json.loads(git('show', sha + ':data.json'))
        except Exception:
            continue
        upd = d.get('actualizado')
        for k, x in (d.get('fallback') or {}).items():
            if isinstance(x, dict):
                put(k, x.get('fecha_anterior'), x.get('anterior'))
                put(k, x.get('fecha'), x.get('valor'))
        for c in d.get('commodities') or []:
            k = com_key(c.get('nombre'))
            if k:
                put(k, c.get('fecha_anterior'), c.get('anterior'), c.get('fuente'))
                put(k, c.get('fecha'), c.get('valor'), c.get('fuente'))
        for f in d.get('fx') or []:
            if f.get('codigo'):
                put('fx_' + f['codigo'].lower(), f.get('fecha_anterior'), f.get('anterior'), f.get('fuente'))
                put('fx_' + f['codigo'].lower(), f.get('fecha') or upd, f.get('clp'), f.get('fuente'))
    out = {
        'nota': 'Series reconstruidas desde el historial de commits de data.json (una observación por fecha del dato). fx_* usa la fecha de actualización del archivo.',
        'series': {k: [[d, v['v']] + ([v['f']] if 'f' in v else []) for d, v in sorted(s.items())] for k, s in sorted(series.items())}
    }
    path = os.path.join(ROOT, 'pulse', 'data', 'historial.json')
    with open(path, 'w', encoding='utf-8') as fh:
        json.dump(out, fh, ensure_ascii=False, separators=(',', ':'))
    print(path, {k: len(v) for k, v in out['series'].items()})

if __name__ == '__main__':
    main()
