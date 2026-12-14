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
- `data/mercados.json`: cierres verificados del MSCI IPSA Gross CLP y S&P 500, con historial, fecha, fuente y enlace. No son datos en tiempo real.
- `reportes/`: plantilla A4 (`plantilla.html`, en ES/EN/PT), textos editoriales (`textos/<código>.json` en español, `<código>.en.json` y `<código>.pt.json`), PDF, miniaturas e instantáneas de datos por edición e idioma (`2026/<código>[-en|-pt].pdf`) e índice de la biblioteca (`index.json`, con `idiomas` por edición).
- `img/temas/`: ilustraciones de noticias en estilo grabado (`tools/ilustraciones.py`).

## Generar un reporte
```
python3 pulse/tools/historial.py
python3 -m http.server 8765 &
node pulse/tools/reporte.js PD-20261207      # genera español, inglés y portugués
```
El generador rechaza una edición si alguna página queda corta o desbordada: se acortan los textos (nunca las cifras) y se vuelve a generar.

## Control editorial de datos y correcciones históricas
- Los cierres bursátiles del Daily se seleccionan del historial anterior a la fecha local de corte (política conservadora para las ediciones matinales). No se usan cierres posteriores ni se mezcla IPSA Gross con Price.
- El generador rechaza el Daily si falta un indicador del monitor, si su valor no es válido, si falta fecha/fuente o si la observación es posterior al corte (excepto vigencias oficiales del dólar observado y UF).
- La web conserva el último registro válido del historial y presenta la fecha y el enlace de la fuente. La actualización del archivo mercados.json sigue siendo editorial; no es una conexión automática con una API bursátil.
- Para corregir los PDF existentes sin recalcular las demás cifras desde data.json actualizado:
```
node pulse/tools/reporte.js PD-20261207 --correct-indices
node pulse/tools/reporte.js PD-20261208 --correct-indices
```
Revisar los tres idiomas, los PDF, miniaturas e instantáneas antes de publicar. El 7 de diciembre se conserva el corte de mercado del 4; el 8 de diciembre, el cierre del 7. No modificar ediciones históricas en silencio.

### Hallazgos de la revisión del 14-12-2026
- Daily 7 y 8: IPSA ausente; la variación de cobre compara el 4 con el 2 de diciembre, no dos sesiones consecutivas. El Daily 8 contiene dólar observado con vigencia 9 de diciembre (explicada en la nota editorial) y oro con variación calculada -0,42% frente a -0,44% en el texto; revisar ventana y fuente de la comparación.
- Weekly 49: el cuadro no incluye índices bursátiles; los extremos de litio, WCI y UF no coinciden exactamente con los del dólar, cobre y petróleo. Se deben conservar fechas reales y no presentar ventanas diferentes como una semana homogénea.
- Monthly noviembre: las series de cobre, Brent y WCI cubren solo parte del mes, no rendimiento de mes calendario completo. El resumen no incluye índices bursátiles. No inventar observaciones faltantes.
- Pendientes: proveedor automático con licencia/permiso de uso, calendario de feriados, control de frecuencia/antigüedad por indicador, revisión de las ventanas de Weekly y Monthly y conciliación editorial de las variaciones.
