# Integración Prisma v8 (rama feature/prisma-v8)

Fuente visual: paquete «MetisOps-Prisma-v8-Entrega-Claude» (commit 5d9caf0 de la maqueta). Se usaron sus archivos tal cual; solo se conectó producción.

## Archivos
- `index.html` ← `dist/index.html` · `assets/*` ← `dist/assets/*`
- `pulse/index.html`, `pulse/pulse.js` ← `dist/pulse/`
- `pulse/completo.html` ← Pulse anterior (monitor completo: analytics, commodities, impacto, macro, mundo, biblioteca). Sus anclas reciben los enlaces «↗» del nuevo Pulse.
- `sitio-anterior.html` ← portada anterior, sin indexar, como respaldo.
- `dist/app/` y `dist/pulse/snapshot.json` NO se publican.

## Cambios de conexión (sin tocar diseño)
- Portada: SEO real (sin noindex), fecha del día dinámica, idioma compartido (`metis-language`), enlaces de app a `/descargar/`, contacto Advisory por correo, artículos de Research enlazan `/research/` y `/research/advanced-manufacturing-asia.html`, se quitó el rótulo «Vista conceptual».
- Pulse: lee `/pulse/data/historial.json`, `/pulse/data/mercados.json`, `/pulse/reportes/index.json`, `/data.json` y `/pulse/data/estado.json` (los mismos de la app). Rótulos de maqueta reemplazados por la edición y hora reales; marca «atrasado» según la frecuencia de cada fuente; PDF por idioma con aviso cuando no existe la edición china; titulares sin traducción fija (en chino se muestra el original en inglés, rotulado).
