# MetisOps Pulse · Economic Intelligence (prototipo)

Ruta: `www.metisops.cl/pulse/`. Página estática, sin dependencias externas en tiempo de ejecución
(salvo la API pública mindicador.cl para indicadores de Chile). Marcada `noindex` y sin enlaces
desde el sitio mientras sea prototipo.

## Archivos
- `index.html`, `pulse.css`: portada editorial (banner, monitor de mercados, portada, indicadores, Analytics, impacto, reportes).
- `js/globe.js`: globo en WebGL con estética de grabado; rotación oeste-este, 60 s por vuelta; pausa, `prefers-reduced-motion` y alternativa en Canvas 2D.
- `js/series.js`: catálogo de indicadores, captura con caché, variaciones, base 100, medias móviles y volatilidad (cálculos determinísticos).
- `js/charts.js`: gráficos SVG propios y exportación PNG con logo y fuente.
- `js/app.js`: textos ES/EN/PT y armado de la página.
- `fonts/`: Source Serif 4 e Inter autoalojadas (SIL OFL 1.1).
- `data/tierra-*.png`: textura del globo (Natural Earth, dominio público; ver `tools/textura-globo.html`).
- `data/historial.json`: series propias reconstruidas desde el historial de commits de `data.json` (`tools/historial.py`).
- `data/mercados.json`: índices bursátiles (IPSA pendiente de fuente).
- `reportes/`: plantilla A4 (`plantilla.html`), textos editoriales (`textos/`), PDF e instantáneas de datos por edición (`2026/`) e índice de la biblioteca (`index.json`).

## Generar un reporte
```
python3 pulse/tools/historial.py
python3 -m http.server 8765 &
node pulse/tools/reporte.js PD-20261207
```
