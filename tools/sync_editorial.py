"""Sync explicitly published web feature into Android/Pulse news, without editing market data."""
import datetime as dt
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
LANGS = ('es', 'en', 'zh')

def synchronize(root: pathlib.Path) -> bool:
    # prisma-featured.js is a JSON object with an explicit dated header.
    source = (root / 'prisma-featured.js').read_text(encoding='utf-8')
    match = re.fullmatch(
        r'\s*/\* MetisOps featured publication · (\d{4}-\d{2}-\d{2}) \*/\s*window\.METIS_FEATURED\s*=\s*(\{.*\})\s*;\s*', source, re.S
    )
    if not match:
        raise ValueError('Portada editorial sin fecha explícita o sin JSON válido.')
    date, raw = match.groups()
    day = dt.date.fromisoformat(date)
    if day > dt.date.today():
        raise ValueError('Fecha de publicación futura.')
    feature = json.loads(raw)
    article = feature['article']
    if not re.fullmatch(r'/insights/[a-z0-9-]+\.html', article) or not (root / article.lstrip('/')).is_file():
        raise ValueError('El artículo de portada no existe como página del sitio.')
    def field(key):
        result = {lang: feature['copy'][lang][key] for lang in LANGS}
        if any(not isinstance(v,str) or not v.strip() for v in result.values()):
            raise ValueError(f'Traducción editorial vacía: {key}')
        return result
    entry = dict(fecha=date, fuente='MetisOps Insights', url='https://www.metisops.cl'+article,
                 tema=field('tech'), titular=field('insight1'), resumen=field('heroDesc'))
    target = root / 'data.json'
    data = json.loads(target.read_text(encoding='utf-8'))
    news = data.get('news')
    if not isinstance(news,list) or any(not isinstance(x,dict) for x in news):
        raise ValueError('Formato news no reconocido.')
    # Never treat a rollback to an older feature as a new daily article.
    if any(x.get('fuente') == entry['fuente'] and str(x.get('fecha','')) > date for x in news):
        print('La portada es anterior a la última publicación en news; no se altera el feed.')
        return False
    updated = [entry] + [n for n in news if n.get('url') != entry['url']]
    if updated == news:
        print('Feed editorial ya actualizado.')
        return False
    # Replace only the news array; retain all other values and exact formatting.
    raw_data = target.read_text(encoding='utf-8')
    marker = re.search(r'^ "news":\s*', raw_data, re.M)
    if marker is None or raw_data[marker.end():marker.end()+1] != '[':
        raise ValueError('No se encontró news en la raíz de data.json.')
    parsed, end = json.JSONDecoder().raw_decode(raw_data[marker.end():])
    if parsed != news:
        raise ValueError('Ubicación de news ambigua.')
    replacement = json.dumps(updated, ensure_ascii=False, indent=1)
    replacement = replacement.replace('\n','\n ')
    candidate = raw_data[:marker.end()] + replacement + raw_data[marker.end()+end:]
    data['news'] = updated
    if json.loads(candidate) != data:
        raise ValueError('No se puede conservar data.json exactamente fuera de news.')
    target.write_text(candidate, encoding='utf-8')
    print('Feed editorial publicado:', date, article)
    return True

if __name__ == '__main__':
    synchronize(ROOT)
