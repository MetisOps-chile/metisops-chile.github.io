# MetisOps · rediseño Prisma (web y Pulse) — rama `feature/prisma-web`

Vista previa, no publicada. Se publica solo con aprobación (merge a `main`).

- `index.html` — portada editorial (ES/EN/中文), hora y clima, banda de indicadores, Pulse/Research/Quarterly, descarga de la APK.
- `pulse/index.html` — Pulse con tarjetas por indicador, fuente, fecha, alerta de atraso, minigráfico, monedas, titulares y reportes.
- `assets/prisma/` — CSS, JS, fotografías (Gerald Ulloa) y tipografías OFL alojadas aquí: Space Grotesk e Instrument Serif.

Datos: los mismos de la app y del flujo automático (`pulse/data/historial.json`, `estado.json`, `data.json`, `pulse/reportes/index.json`). Fuera de metisops.cl (vista previa) se leen desde https://www.metisops.cl.
Clima: Santiago por defecto con la observación SCEL; con permiso del usuario, MET Norway (CC BY 4.0) con coordenadas redondeadas a 2 decimales.
