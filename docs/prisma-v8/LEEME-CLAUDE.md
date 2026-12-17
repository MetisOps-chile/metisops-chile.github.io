# Transferencia exacta — MetisOps Prisma v8

**Fuente visual definitiva de esta revisión:** commit 5d9caf00d6777d4f75d3ec7f336bed0cfe0f2741 de la maqueta privada de ChatGPT. Previsualización: https://metisops-editorial-2027.solarmanatee2048.chatgpt.site

## Lo que contiene este ZIP
- dist/index.html: portada editorial aprobada, con experiencia interactiva, navegación e identidad visual completa.
- dist/pulse/index.html + pulse.js: experiencia Pulse.
- dist/app/index.html + app.js: referencia visual móvil, NO es una APK nativa.
- dist/assets/: todas las imágenes, logotipo, tipografías y utilidades compartidas.
- dist/pulse/snapshot.json: **captura histórica para la maqueta, NO datos vigentes ni una fuente de producción.**

## Tarea para Claude
1. No rediseñar, no reemplazar ilustraciones, no recrear el sitio desde una captura y no reinterpretar Prisma. Usar directamente el HTML, CSS, JS y assets de este paquete como fuente visual; preservar jerarquía, espaciado, tipografía, composición, interacciones y las versiones ES/EN/中文. Clima/hora van después del contenido principal y son discretos, sin banner.
2. Preparar una rama en MetisOps-chile/metisops-chile.github.io (main es producción). Integrar portada y Pulse con las rutas existentes. Revisar el repositorio antes de copiar; no borrar recursos, archivos de datos, histórico, informes, API, CNAME, robots, SEO, redirecciones, descargas ni workflows. No desplegar la carpeta dist tal cual.
3. Mantener la lógica de información actual: enlazar los componentes al pipeline real de MetisOps y validar fechas, fuentes, unidades, datos vencidos, variaciones e indicadores. No mostrar snapshot.json como cotización actual; no publicar rótulos de maqueta ni datos simulados. Conservar enlaces reales de descarga/QR, Quarterly, Research y navegación. Mantener la política de idioma y fallbacks de PDF con etiquetas sinceras.
4. Para Android, editar el WebView nativo del repositorio UltimoAvatara/Metisops-mobile-, rama base feature/pulse-dynamic-skyline, conservando NativePulse, PulseService, permisos y firma. Aplicar el patrón de la maqueta móvil a la interfaz nativa; preservar gráficos, descargas, clima, idioma y datos reales. Si se genera otro release, usar versionCode superior a 9 y nueva versión si 0.5.0 ya fue distribuida; verificar certificado oficial, no usar debug. No convertir la maqueta HTML en una APK distinta.
5. Entregar primero URL de staging y PR con comparación visual escritorio/móvil en ES/EN/中文. Ejecutar QA de gráficos, reportes, clima (hora del dispositivo, observaciones con fecha, sin inventar datos) y enlaces. Publicar en metisops.cl únicamente cuando Ger confirme que coincide visualmente y los flujos de producción están intactos.

**No alterar el diseño aprobado:** solo conectar la información y funciones de producción en los elementos existentes.
