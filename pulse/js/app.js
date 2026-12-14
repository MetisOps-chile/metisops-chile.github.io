/* MetisOps Pulse · Aplicación de la portada: edición, monitor de mercados, portada editorial,
   indicadores, materias primas y divisas, Pulse Analytics, impacto en los negocios y reportes.
   Datos: ../data.json (actualización diaria), data/historial.json (series propias),
   data/mercados.json (índices bursátiles) y la API pública mindicador.cl. */
(function () {
  'use strict';
  var D = window.PulseData, C = window.PulseCharts;
  var LOCALE = { es: 'es-CL', en: 'en-US', pt: 'pt-BR' };
  var COLORS = ['#A04832', '#222220', '#92918B', '#6E7F8C'];
  var LAUNCH = '2026-12-07';

  var T = {
    es: {
      'proto': 'Prototipo', 'vs': 'vs.', 'w.upd': 'Selección del {d}.', 'side.world': 'En la prensa del mundo', 'u.dl2': 'Último Pulse Daily ↓', 'u.lib': 'Biblioteca de reportes', 'u.world': 'Prensa mundial', 'er.sub': 'Inteligencia económica para la toma de decisiones.', 'er.lib': 'Biblioteca de ediciones →', 'er.pub': 'Publicado', 'er.proto': 'Edición preliminar', 'er.prev': 'Vista previa', 'er.dlproto': 'Descargar edición preliminar', 'er.week': 'Semana {n} · {a} al {b} de {y}', 'w.eye': 'Prensa internacional', 'w.h': 'El mundo en catorce diarios', 'w.lead': 'Cada día, una noticia económica de un diario de referencia de cada país: lo que leen los mercados en Washington, Londres, Madrid, Moscú, Berlín, Tokio, Pekín, Teherán, Riad, Roma, El Cairo, Johannesburgo, São Paulo y Santiago.', 'w.note': 'Se indica el medio de cada nota y si es de propiedad estatal o tiene una línea editorial conocida. Resúmenes de MetisOps Pulse; la noticia completa está en el enlace de cada titular.', 'w.state': 'medio estatal', 'illu': 'Ilustración: MetisOps Pulse', 'u.rep': 'Reportes', 'u.cons': 'Consultoría', 'u.dl': 'Descargar Pulse Daily', 'ed.num': 'Edición N.º {n}',
      'hero.msg': 'Mercados, economía y tendencias que impactan la industria.', 'hero.cap': 'Santiago de Chile', 'hero.pause': 'Pausar', 'hero.play': 'Girar',
      'hero.globe': 'Planeta Tierra en estilo de grabado, centrado en América, con gráficos del cobre y del dólar.',
      'ov.usd': 'Dólar, promedio mensual', 'ov.cu': 'Cobre: velas semanales y tendencia, 12 meses', 'ov.src': 'Fuente: Banco Central de Chile', 'ov.cu2': 'Cobre: velas diarias y tendencia, desde nov. 2026', 'ov.usd2': 'Dólar diario', 'ov.src2': 'Registro MetisOps Pulse (BCCh)', 'side.chart2': 'Dólar y cobre desde noviembre', 'feat.note2': 'Base 100 = primer dato común. Registro diario de MetisOps Pulse (Banco Central de Chile; dólar observado o cierre según la fuente diaria).',
      'sec.all': 'Portada', 'sec.mercados': 'Mercados', 'sec.macro': 'Macroeconomía', 'sec.commodities': 'Commodities', 'sec.industria': 'Industria', 'sec.logistica': 'Logística', 'sec.global': 'Economía Global',
      'mon.h': 'Monitor de mercados', 'mon.series': 'Serie', 'mon.na': 'Fuente pendiente', 'mon.prev': 'vs. anterior',
      'side.ind': 'Indicadores de Chile', 'side.all': 'Ver detalle →', 'side.chart': 'Dólar y cobre, 12 meses',
      'feat.note': 'Base 100 = primer dato del período. Fuente: Banco Central de Chile, vía mindicador.cl.',
      'lead.imp': 'Impacto en los negocios', 'lead.none': 'No hay noticias de esta sección en los últimos siete días.',
      'r3.an': 'Análisis recientes', 'r3.rep': 'Reportes', 'r3.imp': 'Impacto en los negocios', 'r3.li': 'MetisOps en LinkedIn',
      'macro.eye': 'Macroeconomía · Chile', 'macro.h': 'Indicadores económicos',
      'macro.lead': 'Último valor publicado por la fuente oficial, con su fecha de referencia y sus variaciones. Nada se estima ni se completa: si un dato no se pudo actualizar, se muestra su última fecha disponible.',
      'macro.method': 'Variaciones respecto de la observación anterior y de 7 días, 1 mes y 1 año antes del último dato. En niveles (dólar, euro, UF, UTM, cobre) se expresan en %; en tasas (IPC, TPM, Imacec, desempleo), en puntos porcentuales (pp). Datos del Banco Central de Chile, el INE y el SII, obtenidos a través de la API pública mindicador.cl.',
      'st.live': 'En línea con la fuente · {t}', 'st.fb': 'Sin conexión con la fuente: valores de respaldo del {d}', 'st.load': 'Consultando la fuente…',
      'v.prev': 'Anterior', 'v.prevm': 'Mes ant.', 'v.week': '7 días', 'v.month': '1 mes', 'v.year': '1 año',
      'f.daily': 'diaria', 'f.weekly': 'semanal (jueves)', 'f.monthly': 'mensual', 'f.event': 'según reunión de política monetaria', 'f.src': 'Fuente', 'f.freq': 'Frecuencia',
      'com.eye': 'Commodities · divisas', 'com.h': 'Materias primas, fletes y divisas', 'com.t': 'Materias primas y fletes', 'fx.h': 'Divisas',
      'com.note': 'Variación respecto de la observación anterior registrada por MetisOps Pulse con la misma fuente. Sin dato comparable se muestra «—».',
      't.item': 'Indicador', 't.value': 'Valor (US$)', 't.date': 'Fecha', 't.cur': 'Moneda', 't.clp': 'Pesos chilenos', 't.chg': 'Var.',
      'fx.note': 'Fecha de cada observación junto a la moneda. Divisas sin fecha propia: {d}. Bitcoin: registro histórico BTC/CLP de CoinGecko cuando se indica.',
      'an.h': 'Series históricas', 'an.lead': 'Seleccione hasta cuatro indicadores y un período. Las series con unidades distintas se comparan en base 100; las tasas se miden en puntos porcentuales.',
      'an.ind': 'Indicadores', 'an.per': 'Período', 'an.view': 'Vista', 'an.ma': 'Media móvil', 'an.from': 'Desde', 'an.to': 'Hasta',
      'an.csv': 'Descargar datos (CSV)', 'an.png': 'Descargar gráfico (PNG)', 'an.since': 'desde nov. 2026',
      'an.caveat': 'Que dos series se muevan juntas no demuestra que una cause a la otra. La volatilidad histórica es la desviación estándar de los retornos logarítmicos diarios, anualizada con 252 días hábiles.',
      'p.1w': '1S', 'p.1m': '1M', 'p.3m': '3M', 'p.6m': '6M', 'p.1y': '1A', 'p.5y': '5A', 'p.cu': 'Rango',
      'm.value': 'Valor', 'm.b100': 'Base 100', 'm.cum': 'Var. acum.',
      'an.loading': 'Cargando series…', 'an.err': 'No se pudo obtener la serie desde la fuente. Revise su conexión e intente de nuevo.', 'an.missing': 'Sin datos para: {y}.', 'an.own': 'Sin conexión con la fuente: {y} se muestra(n) con el registro diario de MetisOps Pulse desde noviembre de 2026.',
      'an.n.b100': 'Base 100 = primer dato del período de cada serie.', 'an.n.cum': 'Variación acumulada desde el primer dato del período.',
      'an.n.mix': 'Niveles y tasas no se pueden normalizar en una misma escala: se muestran en paneles separados.',
      'an.n.max': 'Máximo cuatro indicadores a la vez.', 'an.n.ma': 'Media móvil de {n} observaciones.', 'an.n.pngmix': 'Para descargar la imagen, elija indicadores comparables en un solo gráfico.',
      'an.n.hist': 'Brent, WTI, oro, litio y flete: series propias de MetisOps Pulse desde noviembre de 2026.',
      'an.sub': '{a} a {b} · {n} observaciones', 'st.ind': 'Indicador', 'st.first': 'Inicio', 'st.last': 'Último', 'st.chg': 'Variación', 'st.max': 'Máximo', 'st.min': 'Mínimo', 'st.vol': 'Volatilidad anual.',
      'png.src': 'Fuente: {s}. Elaboración: MetisOps Pulse.',
      'imp.eye': 'Impacto en los negocios', 'imp.h': 'De la cifra a la decisión', 'imp.lead': 'Cómo se transmite cada variable a los costos, contratos e inversiones de una empresa. Describe mecanismos, no pronósticos: la magnitud depende de la estructura de cada organización.',
      'imp.now': 'Último dato', 'imp.mech': 'Mecanismo', 'imp.check': 'Qué revisar',
      'rep.eye': 'Reportes descargables', 'rep.h': 'Biblioteca Pulse', 'rep.lead': 'Reportes en PDF con fecha de corte. Cada edición conserva los datos con que fue publicada, aunque después las fuentes revisen sus cifras. Acceso libre, sin registro.',
      'rep.lib': 'Ediciones publicadas', 'rep.code': 'Edición', 'rep.type': 'Publicación', 'rep.cut': 'Fecha de corte', 'rep.dl': 'Descargar PDF', 'rep.soon': 'En preparación', 'rep.avail': 'Disponible', 'rep.proto': 'Edición preliminar',
      'rep.last': 'Edición {c} · corte {d}', 'rep.none': 'Aún no hay ediciones publicadas.',
      'rep.c.daily': 'El panorama económico del día.', 'rep.c.weekly': 'La semana económica en perspectiva.', 'rep.c.monthly': 'Tendencias, escenarios y perspectivas.', 'rep.c.insights': 'Inteligencia estratégica y análisis en profundidad.',
      'rep.daily': 'Resumen ejecutivo, monitor de mercados, indicadores, noticias e implicancias. Dos páginas.',
      'rep.weekly': 'Balance de la semana: dólar, cobre, petróleo y fletes, con gráficos comparativos, noticias y agenda.',
      'rep.monthly': 'Panorama macroeconómico, inflación y tasas, comercio exterior, minería, logística y energía, con escenarios.',
      'rep.insights': 'Estudios especiales: Corredor Bioceánico, competitividad logística, mercado del cobre, costos de energía.',
      'cons.p': 'Pulse muestra lo que ocurre. MetisOps Consulting ayuda a decidir qué hacer con ello: contratos, costos logísticos, inversiones y operaciones.', 'cons.cta': 'Conversar con MetisOps →',
      'foot.src': 'Fuentes: Banco Central de Chile, INE y SII (vía mindicador.cl); materias primas, divisas, mercados y noticias según la fuente indicada en cada dato. Información general; no constituye recomendación de inversión.',
      'days': ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], 'long': '{w} {d} de {m} de {y}',
      'mlong': ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
    },
    en: {
      'proto': 'Prototype', 'vs': 'vs.', 'w.upd': 'Selection of {d}.', 'side.world': 'In the world press', 'u.dl2': 'Latest Pulse Daily ↓', 'u.lib': 'Report library', 'u.world': 'World press', 'er.sub': 'Economic intelligence for decision-making.', 'er.lib': 'Edition library →', 'er.pub': 'Published', 'er.proto': 'Preliminary edition', 'er.prev': 'Preview', 'er.dlproto': 'Download preliminary edition', 'er.week': 'Week {n} · {a} to {b}, {y}', 'w.eye': 'International press', 'w.h': 'The world in fourteen newspapers', 'w.lead': 'Every day, one economic story from a leading newspaper in each country: what markets are reading in Washington, London, Madrid, Moscow, Berlin, Tokyo, Beijing, Tehran, Riyadh, Rome, Cairo, Johannesburg, São Paulo and Santiago.', 'w.note': 'Each item names its outlet and flags state ownership or a known editorial line. Summaries by MetisOps Pulse; the full story is behind each headline link.', 'w.state': 'state-owned', 'illu': 'Illustration: MetisOps Pulse', 'u.rep': 'Reports', 'u.cons': 'Consulting', 'u.dl': 'Download Pulse Daily', 'ed.num': 'Edition No. {n}',
      'hero.msg': 'Markets, the economy and the trends that shape industry.', 'hero.cap': 'Santiago, Chile', 'hero.pause': 'Pause', 'hero.play': 'Rotate',
      'hero.globe': 'Planet Earth in engraving style, centred on the Americas, with copper and dollar charts.',
      'ov.usd': 'Dollar, monthly average', 'ov.cu': 'Copper: weekly candles and trend, 12 months', 'ov.src': 'Source: Central Bank of Chile', 'ov.cu2': 'Copper: daily candles and trend, since Nov 2026', 'ov.usd2': 'Daily dollar', 'ov.src2': 'MetisOps Pulse record (Central Bank of Chile)', 'side.chart2': 'Dollar and copper since November', 'feat.note2': 'Base 100 = first common value. MetisOps Pulse daily record (Central Bank of Chile; observed dollar or close per daily source).',
      'sec.all': 'Front page', 'sec.mercados': 'Markets', 'sec.macro': 'Macroeconomics', 'sec.commodities': 'Commodities', 'sec.industria': 'Industry', 'sec.logistica': 'Logistics', 'sec.global': 'Global Economy',
      'mon.h': 'Market monitor', 'mon.series': 'Series', 'mon.na': 'Source pending', 'mon.prev': 'vs. previous',
      'side.ind': 'Chile indicators', 'side.all': 'Details →', 'side.chart': 'Dollar and copper, 12 months',
      'feat.note': 'Base 100 = first value in the period. Source: Central Bank of Chile, via mindicador.cl.',
      'lead.imp': 'Business impact', 'lead.none': 'No news in this section in the last seven days.',
      'r3.an': 'Recent analysis', 'r3.rep': 'Reports', 'r3.imp': 'Business impact', 'r3.li': 'MetisOps on LinkedIn',
      'macro.eye': 'Macroeconomics · Chile', 'macro.h': 'Economic indicators',
      'macro.lead': 'Latest value published by the official source, with its reference date and changes. Nothing is estimated or filled in: if a figure could not be updated, its last available date is shown.',
      'macro.method': 'Changes versus the previous observation and 7 days, 1 month and 1 year before the latest figure. Levels (dollar, euro, UF, UTM, copper) are in %; rates (CPI, policy rate, Imacec, unemployment) in percentage points (pp). Data from the Central Bank of Chile, INE and SII, via the public mindicador.cl API.',
      'st.live': 'Live from source · {t}', 'st.fb': 'Source unavailable: backup values from {d}', 'st.load': 'Querying source…',
      'v.prev': 'Previous', 'v.prevm': 'Prev. month', 'v.week': '7 days', 'v.month': '1 month', 'v.year': '1 year',
      'f.daily': 'daily', 'f.weekly': 'weekly (Thursday)', 'f.monthly': 'monthly', 'f.event': 'per monetary policy meeting', 'f.src': 'Source', 'f.freq': 'Frequency',
      'com.eye': 'Commodities · currencies', 'com.h': 'Commodities, freight and currencies', 'com.t': 'Commodities and freight', 'fx.h': 'Currencies',
      'com.note': 'Change versus the previous observation recorded by MetisOps Pulse from the same source. “—” where no comparable figure exists.',
      't.item': 'Indicator', 't.value': 'Value (US$)', 't.date': 'Date', 't.cur': 'Currency', 't.clp': 'Chilean pesos', 't.chg': 'Chg.',
      'fx.note': 'Observation date shown per currency. FX without its own date: {d}. Bitcoin: historical BTC/CLP from CoinGecko when indicated.',
      'an.h': 'Historical series', 'an.lead': 'Select up to four indicators and a period. Series in different units are compared on a base-100 scale; rates are measured in percentage points.',
      'an.ind': 'Indicators', 'an.per': 'Period', 'an.view': 'View', 'an.ma': 'Moving average', 'an.from': 'From', 'an.to': 'To',
      'an.csv': 'Download data (CSV)', 'an.png': 'Download chart (PNG)', 'an.since': 'since Nov 2026',
      'an.caveat': 'Two series moving together does not prove that one causes the other. Historical volatility is the standard deviation of daily log returns, annualised over 252 trading days.',
      'p.1w': '1W', 'p.1m': '1M', 'p.3m': '3M', 'p.6m': '6M', 'p.1y': '1Y', 'p.5y': '5Y', 'p.cu': 'Range',
      'm.value': 'Value', 'm.b100': 'Base 100', 'm.cum': 'Cum. chg.',
      'an.loading': 'Loading series…', 'an.err': 'The series could not be retrieved from the source. Check your connection and try again.', 'an.missing': 'No data for: {y}.', 'an.own': 'Source unavailable: {y} shown from the MetisOps Pulse daily record since November 2026.',
      'an.n.b100': 'Base 100 = each series’ first value in the period.', 'an.n.cum': 'Cumulative change since the first value in the period.',
      'an.n.mix': 'Levels and rates cannot share one normalised scale: they are shown in separate panels.',
      'an.n.max': 'Up to four indicators at a time.', 'an.n.ma': '{n}-observation moving average.', 'an.n.pngmix': 'To download the image, choose indicators that fit in a single chart.',
      'an.n.hist': 'Brent, WTI, gold, lithium and freight: MetisOps Pulse’s own series since November 2026.',
      'an.sub': '{a} to {b} · {n} observations', 'st.ind': 'Indicator', 'st.first': 'Start', 'st.last': 'Latest', 'st.chg': 'Change', 'st.max': 'High', 'st.min': 'Low', 'st.vol': 'Annualised volatility',
      'png.src': 'Source: {s}. Chart: MetisOps Pulse.',
      'imp.eye': 'Business impact', 'imp.h': 'From the figure to the decision', 'imp.lead': 'How each variable feeds into a company’s costs, contracts and investments. It describes mechanisms, not forecasts: the size of the effect depends on each organisation.',
      'imp.now': 'Latest figure', 'imp.mech': 'Mechanism', 'imp.check': 'What to review',
      'rep.eye': 'Downloadable reports', 'rep.h': 'Pulse library', 'rep.lead': 'PDF reports with a data cut-off date. Each edition keeps the data it was published with, even if sources later revise their figures. Free access, no sign-up.',
      'rep.lib': 'Published editions', 'rep.code': 'Edition', 'rep.type': 'Publication', 'rep.cut': 'Cut-off date', 'rep.dl': 'Download PDF', 'rep.soon': 'In preparation', 'rep.avail': 'Available', 'rep.proto': 'Preliminary edition',
      'rep.last': 'Edition {c} · cut-off {d}', 'rep.none': 'No editions published yet.',
      'rep.c.daily': 'The day’s economic picture.', 'rep.c.weekly': 'The economic week in perspective.', 'rep.c.monthly': 'Trends, scenarios and outlook.', 'rep.c.insights': 'Strategic intelligence and in-depth analysis.',
      'rep.daily': 'Executive summary, market monitor, indicators, news and implications. Two pages.',
      'rep.weekly': 'The week in review: dollar, copper, oil and freight, with comparative charts and calendar.',
      'rep.monthly': 'Macro overview, inflation and rates, foreign trade, mining, logistics and energy, with scenarios.',
      'rep.insights': 'Special studies: Bioceanic Corridor, logistics competitiveness, the copper market, energy costs.',
      'cons.p': 'Pulse shows what is happening. MetisOps Consulting helps decide what to do about it: contracts, logistics costs, investments and operations.', 'cons.cta': 'Talk to MetisOps →',
      'foot.src': 'Sources: Central Bank of Chile, INE and SII (via mindicador.cl); commodities, currencies, markets and news as credited for each item. General information; not investment advice.',
      'days': ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], 'long': '{w}, {m} {d}, {y}',
      'mlong': ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    },
    pt: {
      'proto': 'Protótipo', 'vs': 'vs.', 'w.upd': 'Seleção de {d}.', 'side.world': 'Na imprensa mundial', 'u.dl2': 'Último Pulse Daily ↓', 'u.lib': 'Biblioteca de relatórios', 'u.world': 'Imprensa mundial', 'er.sub': 'Inteligência econômica para a tomada de decisões.', 'er.lib': 'Biblioteca de edições →', 'er.pub': 'Publicado', 'er.proto': 'Edição preliminar', 'er.prev': 'Visualizar', 'er.dlproto': 'Baixar edição preliminar', 'er.week': 'Semana {n} · {a} a {b} de {y}', 'w.eye': 'Imprensa internacional', 'w.h': 'O mundo em catorze jornais', 'w.lead': 'Todos os dias, uma notícia econômica de um jornal de referência de cada país: o que os mercados leem em Washington, Londres, Madri, Moscou, Berlim, Tóquio, Pequim, Teerã, Riad, Roma, Cairo, Joanesburgo, São Paulo e Santiago.', 'w.note': 'Indica-se o veículo de cada nota e se é estatal ou tem linha editorial conhecida. Resumos do MetisOps Pulse; a notícia completa está no link de cada manchete.', 'w.state': 'veículo estatal', 'illu': 'Ilustração: MetisOps Pulse', 'u.rep': 'Relatórios', 'u.cons': 'Consultoria', 'u.dl': 'Baixar Pulse Daily', 'ed.num': 'Edição n.º {n}',
      'hero.msg': 'Mercados, economia e tendências que impactam a indústria.', 'hero.cap': 'Santiago do Chile', 'hero.pause': 'Pausar', 'hero.play': 'Girar',
      'hero.globe': 'Planeta Terra em estilo de gravura, centrado nas Américas, com gráficos do cobre e do dólar.',
      'ov.usd': 'Dólar, média mensal', 'ov.cu': 'Cobre: velas semanais e tendência, 12 meses', 'ov.src': 'Fonte: Banco Central do Chile', 'ov.cu2': 'Cobre: velas diárias e tendência, desde nov. 2026', 'ov.usd2': 'Dólar diário', 'ov.src2': 'Registro MetisOps Pulse (BCCh)', 'side.chart2': 'Dólar e cobre desde novembro', 'feat.note2': 'Base 100 = primeiro dado comum. Registro diário do MetisOps Pulse (Banco Central do Chile; dólar observado ou fechamento conforme a fonte diária).',
      'sec.all': 'Capa', 'sec.mercados': 'Mercados', 'sec.macro': 'Macroeconomia', 'sec.commodities': 'Commodities', 'sec.industria': 'Indústria', 'sec.logistica': 'Logística', 'sec.global': 'Economia Global',
      'mon.h': 'Monitor de mercados', 'mon.series': 'Série', 'mon.na': 'Fonte pendente', 'mon.prev': 'vs. anterior',
      'side.ind': 'Indicadores do Chile', 'side.all': 'Ver detalhe →', 'side.chart': 'Dólar e cobre, 12 meses',
      'feat.note': 'Base 100 = primeiro dado do período. Fonte: Banco Central do Chile, via mindicador.cl.',
      'lead.imp': 'Impacto nos negócios', 'lead.none': 'Não há notícias desta seção nos últimos sete dias.',
      'r3.an': 'Análises recentes', 'r3.rep': 'Relatórios', 'r3.imp': 'Impacto nos negócios', 'r3.li': 'MetisOps no LinkedIn',
      'macro.eye': 'Macroeconomia · Chile', 'macro.h': 'Indicadores econômicos',
      'macro.lead': 'Último valor publicado pela fonte oficial, com sua data de referência e suas variações. Nada é estimado nem preenchido: se um dado não pôde ser atualizado, mostra-se a última data disponível.',
      'macro.method': 'Variações em relação à observação anterior e a 7 dias, 1 mês e 1 ano antes do último dado. Níveis (dólar, euro, UF, UTM, cobre) em %; taxas (IPC, taxa básica, Imacec, desemprego) em pontos percentuais (pp). Dados do Banco Central do Chile, do INE e do SII, pela API pública mindicador.cl.',
      'st.live': 'Conectado à fonte · {t}', 'st.fb': 'Fonte indisponível: valores de reserva de {d}', 'st.load': 'Consultando a fonte…',
      'v.prev': 'Anterior', 'v.prevm': 'Mês ant.', 'v.week': '7 dias', 'v.month': '1 mês', 'v.year': '1 ano',
      'f.daily': 'diária', 'f.weekly': 'semanal (quinta-feira)', 'f.monthly': 'mensal', 'f.event': 'conforme reunião de política monetária', 'f.src': 'Fonte', 'f.freq': 'Frequência',
      'com.eye': 'Commodities · moedas', 'com.h': 'Matérias-primas, fretes e moedas', 'com.t': 'Matérias-primas e fretes', 'fx.h': 'Moedas',
      'com.note': 'Variação em relação à observação anterior registrada pelo MetisOps Pulse com a mesma fonte. Sem dado comparável, mostra-se «—».',
      't.item': 'Indicador', 't.value': 'Valor (US$)', 't.date': 'Data', 't.cur': 'Moeda', 't.clp': 'Pesos chilenos', 't.chg': 'Var.',
      'fx.note': 'Bitcoin: preço em US$ multiplicado pelo dólar do dia. Dados de {d}. Variação em relação ao registro anterior do MetisOps Pulse.',
      'an.h': 'Séries históricas', 'an.lead': 'Selecione até quatro indicadores e um período. Séries com unidades diferentes são comparadas em base 100; as taxas são medidas em pontos percentuais.',
      'an.ind': 'Indicadores', 'an.per': 'Período', 'an.view': 'Visualização', 'an.ma': 'Média móvel', 'an.from': 'De', 'an.to': 'Até',
      'an.csv': 'Baixar dados (CSV)', 'an.png': 'Baixar gráfico (PNG)', 'an.since': 'desde nov. 2026',
      'an.caveat': 'Duas séries que se movem juntas não provam que uma cause a outra. A volatilidade histórica é o desvio-padrão dos retornos logarítmicos diários, anualizado com 252 dias úteis.',
      'p.1w': '1S', 'p.1m': '1M', 'p.3m': '3M', 'p.6m': '6M', 'p.1y': '1A', 'p.5y': '5A', 'p.cu': 'Período',
      'm.value': 'Valor', 'm.b100': 'Base 100', 'm.cum': 'Var. acum.',
      'an.loading': 'Carregando séries…', 'an.err': 'Não foi possível obter a série da fonte. Verifique sua conexão e tente novamente.', 'an.missing': 'Sem dados para: {y}.', 'an.own': 'Fonte indisponível: {y} exibido(s) com o registro diário do MetisOps Pulse desde novembro de 2026.',
      'an.n.b100': 'Base 100 = primeiro dado do período de cada série.', 'an.n.cum': 'Variação acumulada desde o primeiro dado do período.',
      'an.n.mix': 'Níveis e taxas não podem ser normalizados na mesma escala: são exibidos em painéis separados.',
      'an.n.max': 'No máximo quatro indicadores por vez.', 'an.n.ma': 'Média móvel de {n} observações.', 'an.n.pngmix': 'Para baixar a imagem, escolha indicadores comparáveis em um único gráfico.',
      'an.n.hist': 'Brent, WTI, ouro, lítio e frete: séries próprias do MetisOps Pulse desde novembro de 2026.',
      'an.sub': '{a} a {b} · {n} observações', 'st.ind': 'Indicador', 'st.first': 'Início', 'st.last': 'Último', 'st.chg': 'Variação', 'st.max': 'Máximo', 'st.min': 'Mínimo', 'st.vol': 'Volatilidade anual.',
      'png.src': 'Fonte: {s}. Elaboração: MetisOps Pulse.',
      'imp.eye': 'Impacto nos negócios', 'imp.h': 'Do número à decisão', 'imp.lead': 'Como cada variável se transmite aos custos, contratos e investimentos de uma empresa. Descreve mecanismos, não previsões: a magnitude depende da estrutura de cada organização.',
      'imp.now': 'Último dado', 'imp.mech': 'Mecanismo', 'imp.check': 'O que revisar',
      'rep.eye': 'Relatórios para baixar', 'rep.h': 'Biblioteca Pulse', 'rep.lead': 'Relatórios em PDF com data de corte. Cada edição conserva os dados com que foi publicada, mesmo que as fontes revisem seus números depois. Acesso livre, sem cadastro.',
      'rep.lib': 'Edições publicadas', 'rep.code': 'Edição', 'rep.type': 'Publicação', 'rep.cut': 'Data de corte', 'rep.dl': 'Baixar PDF', 'rep.soon': 'Em preparação', 'rep.avail': 'Disponível', 'rep.proto': 'Edição preliminar',
      'rep.last': 'Edição {c} · corte {d}', 'rep.none': 'Ainda não há edições publicadas.',
      'rep.c.daily': 'O panorama econômico do dia.', 'rep.c.weekly': 'A semana econômica em perspectiva.', 'rep.c.monthly': 'Tendências, cenários e perspectivas.', 'rep.c.insights': 'Inteligência estratégica e análise em profundidade.',
      'rep.daily': 'Resumo executivo, monitor de mercados, indicadores, notícias e implicações. Duas páginas.',
      'rep.weekly': 'Balanço da semana: dólar, cobre, petróleo e fretes, com gráficos comparativos e agenda.',
      'rep.monthly': 'Panorama macroeconômico, inflação e juros, comércio exterior, mineração, logística e energia, com cenários.',
      'rep.insights': 'Estudos especiais: Corredor Bioceânico, competitividade logística, mercado do cobre, custos de energia.',
      'cons.p': 'O Pulse mostra o que acontece. A MetisOps Consulting ajuda a decidir o que fazer: contratos, custos logísticos, investimentos e operações.', 'cons.cta': 'Conversar com a MetisOps →',
      'foot.src': 'Fontes: Banco Central do Chile, INE e SII (via mindicador.cl); matérias-primas, moedas, mercados e notícias conforme a fonte indicada em cada dado. Informação geral; não constitui recomendação de investimento.',
      'days': ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'], 'long': '{w}, {d} de {m} de {y}',
      'mlong': ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
    }
  };

  // Secciones editoriales: clasificación de noticias por su tema (palabras clave en español).
  var SECTIONS = [
    ['mercados', /dólar|bolsa|ipsa|acciones|mercado|empleo ee|tasas|bonos|cripto|bitcoin|oro/i],
    ['macro', /econom|ipc|inflaci|imacec|pib|desempleo|empleo|fiscal|presupuesto|banco central|tpm/i],
    ['commodities', /petróleo|cobre|oro|litio|plata|gas|hierro|commodit|combustible/i],
    ['industria', /miner|industri|energ|planta|inversi|proyecto|manufactur/i],
    ['logistica', /puerto|flete|logíst|transporte|contenedor|naviera|aduana|combustible|camion/i],
    ['global', /ee\.?\s?uu|china|global|geopol|brasil|europa|comercio|fed|ocde|fmi/i]
  ];

  var IMPACT = [
    { k: 'dolar', ind: 'dolar',
      es: { t: 'Dólar', tag: 'Tipo de cambio', m: 'Insumos importados, repuestos, equipos y combustibles se pagan o se indexan en dólares. Un peso más débil eleva su costo en pesos, con un rezago que depende de inventarios y contratos; un peso más fuerte mejora los ingresos de quien importa y reduce los de quien exporta.', c: ['Exposición neta: ingresos versus costos en dólares.', 'Tipo de cambio supuesto en el presupuesto y en el CAPEX.', 'Cláusulas de moneda y de reajuste en contratos de suministro.'] },
      en: { t: 'Dollar', tag: 'Exchange rate', m: 'Imported inputs, spare parts, equipment and fuel are paid for or indexed in dollars. A weaker peso raises their cost in pesos, with a lag that depends on inventories and contracts; a stronger peso helps importers and squeezes exporters’ peso revenue.', c: ['Net exposure: dollar revenue versus dollar costs.', 'Exchange rate assumed in the budget and in capex.', 'Currency and adjustment clauses in supply contracts.'] },
      pt: { t: 'Dólar', tag: 'Câmbio', m: 'Insumos importados, peças, equipamentos e combustíveis são pagos ou indexados em dólares. Um peso mais fraco eleva seu custo em pesos, com defasagem que depende de estoques e contratos; um peso mais forte favorece quem importa e reduz a receita de quem exporta.', c: ['Exposição líquida: receitas versus custos em dólares.', 'Câmbio assumido no orçamento e no capex.', 'Cláusulas de moeda e de reajuste nos contratos de fornecimento.'] } },
    { k: 'oil', com: 0,
      es: { t: 'Petróleo', tag: 'Energía y fletes', m: 'El crudo internacional se traslada a los precios de paridad del diésel y las gasolinas en Chile; el MEPCO suaviza las variaciones semanales pero no las elimina. De ahí pasa a los costos de transporte, a los polinomios de reajuste de fletes y a la energía de procesos térmicos.', c: ['Peso del combustible en la estructura de costos del transporte.', 'Índice, mes base y rezago del polinomio de reajuste.', 'Si el reajuste baja con la misma rapidez con que sube.'] },
      en: { t: 'Oil', tag: 'Energy and freight', m: 'International crude feeds into Chile’s import-parity prices for diesel and gasoline; the MEPCO stabilisation mechanism smooths weekly moves but does not remove them. From there it reaches transport costs, freight price-adjustment formulas and the energy used in thermal processes.', c: ['Weight of fuel in the transport cost structure.', 'Index, base month and lag of the adjustment formula.', 'Whether the rate falls as quickly as it rises.'] },
      pt: { t: 'Petróleo', tag: 'Energia e fretes', m: 'O petróleo internacional chega aos preços de paridade do diesel e da gasolina no Chile; o MEPCO suaviza as variações semanais, mas não as elimina. Daí passa aos custos de transporte, às fórmulas de reajuste de fretes e à energia de processos térmicos.', c: ['Peso do combustível na estrutura de custos do transporte.', 'Índice, mês-base e defasagem da fórmula de reajuste.', 'Se o reajuste cai com a mesma rapidez com que sobe.'] } },
    { k: 'cobre', ind: 'libra_cobre',
      es: { t: 'Cobre', tag: 'Minería', m: 'El precio del cobre incide en el valor de las exportaciones, en los ingresos fiscales y en las decisiones de inversión y de gasto operacional de la minería. A través de ellas llega a la demanda de servicios, mantención, transporte y suministros de toda la cadena proveedora.', c: ['Dependencia de clientes mineros y concentración de ingresos.', 'Cartera de proyectos y programas de mantención de los clientes.', 'Plazos de pago y condiciones en contratos con la minería.'] },
      en: { t: 'Copper', tag: 'Mining', m: 'The copper price drives export value, fiscal revenue and mining companies’ investment and operating spending decisions. Through them it reaches demand for services, maintenance, transport and supplies across the supplier chain.', c: ['Reliance on mining customers and revenue concentration.', 'Customers’ project pipeline and maintenance programmes.', 'Payment terms and conditions in mining contracts.'] },
      pt: { t: 'Cobre', tag: 'Mineração', m: 'O preço do cobre influencia o valor das exportações, a arrecadação fiscal e as decisões de investimento e de gasto operacional da mineração. Por meio delas chega à demanda por serviços, manutenção, transporte e suprimentos de toda a cadeia fornecedora.', c: ['Dependência de clientes da mineração e concentração de receitas.', 'Carteira de projetos e programas de manutenção dos clientes.', 'Prazos de pagamento e condições em contratos com a mineração.'] } },
    { k: 'ipc', ind: 'ipc',
      es: { t: 'Inflación', tag: 'IPC y UF', m: 'La UF se reajusta cada día según el IPC del mes anterior, así que los contratos en UF siguen a la inflación con un rezago de uno a dos meses. Los costos laborales, arriendos y servicios suelen reajustarse por IPC; los contratos en pesos sin cláusula de reajuste pierden valor real.', c: ['Indexación de ingresos frente a la de costos: que no queden desalineadas.', 'Contratos en pesos nominales sin reajuste.', 'Supuesto de inflación del presupuesto operacional.'] },
      en: { t: 'Inflation', tag: 'CPI and UF', m: 'The UF is adjusted daily by the previous month’s CPI, so UF contracts track inflation with a one-to-two-month lag. Labour costs, rents and services are often CPI-indexed; peso contracts without an adjustment clause lose real value.', c: ['Indexation of revenue versus costs: keep them aligned.', 'Nominal-peso contracts with no adjustment clause.', 'Inflation assumed in the operating budget.'] },
      pt: { t: 'Inflação', tag: 'IPC e UF', m: 'A UF é reajustada diariamente pelo IPC do mês anterior, de modo que os contratos em UF acompanham a inflação com defasagem de um a dois meses. Custos trabalhistas, aluguéis e serviços costumam ser reajustados pelo IPC; contratos em pesos sem cláusula de reajuste perdem valor real.', c: ['Indexação das receitas frente à dos custos: que não fiquem desalinhadas.', 'Contratos em pesos nominais sem reajuste.', 'Premissa de inflação do orçamento operacional.'] } },
    { k: 'tpm', ind: 'tpm',
      es: { t: 'Tasas de interés', tag: 'TPM', m: 'La tasa de política monetaria orienta el costo del crédito en pesos. Tasas más altas encarecen el financiamiento y el capital de trabajo y elevan la tasa de descuento con que se evalúan los proyectos, lo que reduce su valor presente; tasas más bajas tienen el efecto inverso.', c: ['Deuda a tasa variable y fechas de renovación.', 'Tasa de descuento usada en las evaluaciones de inversión.', 'Plazos de cobro y de pago: costo financiero del capital de trabajo.'] },
      en: { t: 'Interest rates', tag: 'Policy rate', m: 'The monetary policy rate anchors the cost of peso credit. Higher rates make financing and working capital more expensive and raise the discount rate used to evaluate projects, lowering their present value; lower rates do the opposite.', c: ['Floating-rate debt and refinancing dates.', 'Discount rate used in investment appraisals.', 'Collection and payment terms: the financing cost of working capital.'] },
      pt: { t: 'Juros', tag: 'Taxa básica', m: 'A taxa de política monetária orienta o custo do crédito em pesos. Juros mais altos encarecem o financiamento e o capital de giro e elevam a taxa de desconto usada para avaliar projetos, reduzindo seu valor presente; juros mais baixos têm o efeito inverso.', c: ['Dívida a taxa variável e datas de renovação.', 'Taxa de desconto usada nas avaliações de investimento.', 'Prazos de recebimento e pagamento: custo financeiro do capital de giro.'] } }
  ];


  // ---------------- Utilidades ----------------
  var lang = 'es';
  function tr(k, v) { var s = (T[lang] && T[lang][k]) || T.es[k] || k; if (v && typeof s === 'string') for (var x in v) s = s.split('{' + x + '}').join(v[x]); return s; }
  function nf(n, dec) { return new Intl.NumberFormat(LOCALE[lang], { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(n); }
  function months() { return C.MONTHS[lang]; }
  function fdate(d, monthly) {
    if (!d) return '—'; var y = d.slice(0, 4), m = +d.slice(5, 7) - 1, dd = +d.slice(8, 10);
    if (monthly) return months()[m] + ' ' + y;
    return lang === 'en' ? months()[m] + ' ' + dd + ', ' + y : dd + ' ' + months()[m] + ' ' + y;
  }
  function fshort(d) { if (!d) return '—'; var m = +d.slice(5, 7) - 1, dd = +d.slice(8, 10); return lang === 'en' ? months()[m] + ' ' + dd : dd + ' ' + months()[m]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pick(o) { return o ? (o[lang] || o.es || '') : ''; }
  function $(id) { return document.getElementById(id); }
  function santiagoToday() {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch (e) { return D.today(); }
  }
  function fmtVal(c, v) {
    if (c.unit === 'CLP') return '$' + nf(v, c.dec);
    if (c.unit === 'USD') return 'US$ ' + nf(v, c.dec);
    return nf(v, c.dec) + '%';
  }
  function chgHTML(ch, dec) {
    if (!ch || !isFinite(ch.v)) return '<span class="flat">—</span>';
    var v = ch.v, d = dec != null ? dec : (ch.u === 'pp' ? 2 : (Math.abs(v) < 10 ? 2 : 1));
    var r = +v.toFixed(d), cls = r > 0 ? 'up' : r < 0 ? 'dn' : 'flat';
    return '<span class="' + cls + '">' + (r > 0 ? '+' : r < 0 ? '−' : '') + nf(Math.abs(r), d) + (ch.u === 'pp' ? ' pp' : '%') + '</span>' + (ch.since ? ' <span class="flat" style="font-weight:400">' + tr('vs') + ' ' + fshort(ch.since) + '</span>' : '');
  }
  function prevBusiness(d) { var t = new Date(d + 'T12:00:00Z'); do { t.setUTCDate(t.getUTCDate() - 1); } while (t.getUTCDay() === 0 || t.getUTCDay() === 6); return t.toISOString().slice(0, 10); }
  // Variación porcentual; si la observación anterior no es del día hábil previo, se indica su fecha.
  function pct(a, b) { if (!(a && b && a.v)) return null; var r = { v: (b.v / a.v - 1) * 100, u: '%' }; if (a.d && b.d && a.d < prevBusiness(b.d)) r.since = a.d; return r; }
  function download(name, blob) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  // ---------------- Estado ----------------
  var data = null, mercados = null, hjson = {}, reports = null;
  var hist = {};           // series de mindicador (2 años) por indicador
  var live = false, loadingKpis = true, section = 'all';

  // ---------------- Idioma y edición ----------------
  function setLang(l, save) {
    lang = T[l] ? l : 'es';
    document.documentElement.lang = { es: 'es-CL', en: 'en', pt: 'pt-BR' }[lang];
    document.querySelectorAll('[data-i18n]').forEach(function (e) { e.textContent = tr(e.getAttribute('data-i18n')); });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (e) { e.setAttribute('aria-label', tr(e.getAttribute('data-i18n-aria'))); });
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lang === lang ? 'true' : 'false'); });
    if (save) try { localStorage.setItem('metisops-lang', lang); } catch (e) {}
    renderAll();
  }
  function initLang() {
    var q = /[?&]lang=(es|en|pt)\b/.exec(location.search), l = q && q[1];
    if (!l) try { l = localStorage.getItem('metisops-lang'); } catch (e) {}
    if (!l) { var n = (navigator.language || 'es').slice(0, 2); l = n === 'pt' ? 'pt' : n === 'en' ? 'en' : 'es'; }
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.addEventListener('click', function () { setLang(b.dataset.lang, true); }); });
    lang = T[l] ? l : 'es';
  }
  function renderEdition() {
    var d = santiagoToday(), dt = new Date(d + 'T12:00:00Z');
    var s = tr('long', { w: tr('days')[dt.getUTCDay()], d: dt.getUTCDate(), m: tr('mlong')[dt.getUTCMonth()], y: dt.getUTCFullYear() });
    $('ed-date').textContent = s.charAt(0).toUpperCase() + s.slice(1);
    var n = Math.round((Date.parse(d) - Date.parse(LAUNCH)) / 864e5) + 1;
    $('ed-num').textContent = n >= 1 ? tr('ed.num', { n: n }) : '';
  }

  // ---------------- Navegación de secciones ----------------
  function newsSection(n) {
    var t = (n.tema && n.tema.es || '') + ' ' + (n.titular && n.titular.es || '');
    return SECTIONS.filter(function (s) { return s[1].test(t); }).map(function (s) { return s[0]; });
  }
  function renderSections() {
    $('sections').innerHTML = ['all'].concat(SECTIONS.map(function (s) { return s[0]; })).map(function (k) {
      return '<li><button type="button" data-s="' + k + '" aria-pressed="' + (section === k) + '">' + tr('sec.' + k) + '</button></li>';
    }).join('');
  }
  function initSecnav() {
    var nav = $('secnav');
    $('sections').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      section = b.dataset.s; renderSections(); renderFront();
      var top = $('portada').getBoundingClientRect().top + window.scrollY - nav.offsetHeight + 1;
      window.scrollTo({ top: top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
    var mast = document.querySelector('.mast');
    function upd() { nav.classList.toggle('stuck', mast.getBoundingClientRect().bottom < 0); }
    window.addEventListener('scroll', upd, { passive: true }); upd();
  }

  // ---------------- Fuentes de datos auxiliares ----------------
  function fallbackPoint(id) { var f = data && data.fallback && data.fallback[id]; return f && typeof f.valor === 'number' ? { d: f.fecha, v: f.valor } : null; }
  function lastOf(id) { var s = hist[id]; return s && s.length ? s[s.length - 1] : fallbackPoint(id); }
  function prevOf(id) { var s = hist[id]; return s && s.length > 1 ? s[s.length - 2] : null; }
  // Últimas dos observaciones de una serie propia con la misma fuente cuando el indicador lo exige.
  function histPair(k, sameTok) {
    var s = (hjson[k] || []).filter(function (p) { return !sameTok || String(p[2] || '').indexOf(sameTok) >= 0; });
    if (s.length < 2) return null;
    return [{ d: s[s.length - 2][0], v: s[s.length - 2][1] }, { d: s[s.length - 1][0], v: s[s.length - 1][1] }];
  }
  var COM_IDS = ['brent', 'wti', 'oro', 'litio', 'wci'];
  // Serie para gráficos: la de la fuente en vivo si está disponible; si no, el registro propio de MetisOps Pulse.
  function chartSeries(id, from) {
    var s = hist[id];
    if (s && s.length > 20) return { s: D.clip(s, from, D.today()), own: false };
    return { s: (hjson[id] || []).map(function (p) { return { d: p[0], v: p[1] }; }), own: true };
  }

  // ---------------- Monitor de mercados ----------------
  function renderMonitor() {
    var box = $('monitor'); if (!box) return;
    var com = (data && data.commodities) || [], idx = {};
    ((mercados && mercados.indices) || []).forEach(function (m) { idx[m.id] = m; });
    function comItem(i, id, label) {
      var c = com[i]; if (!c) return null;
      var pr = histPair(id, D.BY[id].same), ch = pr && pr[1].d === c.fecha ? pct(pr[0], pr[1]) : null;
      return { id: id, label: label, val: 'US$ ' + nf(c.valor, c.valor >= 1000 ? 0 : 2), unit: pick(D.BY[id].u), ch: ch, d: c.fecha, series: true };
    }
    function liveItem(id, label, unit) {
      var c = D.BY[id], l = lastOf(id), p = prevOf(id);
      return { id: id, label: label, val: l ? fmtVal(c, l.v) : '—', unit: unit || pick(c.u), ch: p && l ? pct(p, l) : null, d: l && l.d, series: true };
    }
    function idxItem(k, label) {
      var m = idx[k];
      if (!m) return { label: label, na: true };
      var valid = [m].concat(m.historial || []).filter(function(p) {
        return typeof p.valor === 'number' && Number.isFinite(p.valor) && p.valor > 0 && /^\d{4}-\d{2}-\d{2}$/.test(p.fecha || '') &&
          p.fecha <= D.today() && p.fuente && /^https:\/\//.test(p.url || '');
      }).sort(function(a,b){return b.fecha.localeCompare(a.fecha);});
      if (!valid.length) return { label: label, na: true };
      m = valid[0];
      return { label: label, val: nf(m.valor, 2), unit: lang === 'en' ? 'points' : 'puntos', ch: Number.isFinite(m.var_pct) ? { v: m.var_pct, u: '%' } : null, d: m.fecha, src: m.fuente, url: m.url };
    }
    var items = [
      liveItem('dolar', 'USD/CLP', lang === 'en' ? 'CLP per US$' : 'pesos por US$'),
      liveItem('libra_cobre', pick(D.BY.libra_cobre.name)),
      comItem(0, 'brent', 'Brent'), comItem(1, 'wti', 'WTI'),
      idxItem('ipsa', 'MSCI IPSA'), idxItem('sp500', 'S&P 500'),
      comItem(2, 'oro', pick(D.BY.oro.name)), comItem(3, 'litio', lang === 'en' ? 'Lithium' : lang === 'pt' ? 'Lítio' : 'Litio'),
      liveItem('uf', 'UF', lang === 'en' ? 'CLP' : 'pesos')
    ];
    box.innerHTML = items.map(function (it) {
      if (!it) return '<div class="mon na"><h3>—</h3></div>';
      if (it.na) return '<div class="mon na"><h3>' + esc(it.label) + '</h3><p class="v" style="margin:5px 0 0">' + tr('mon.na') + '</p></div>';
      return '<div class="mon"><h3>' + esc(it.label) + '</h3><p class="v" style="margin-bottom:0">' + it.val + '</p><p class="c" style="margin:1px 0 0">' + chgHTML(it.ch) + '</p>' +
        '<p class="m" style="margin-bottom:0">' + esc(it.unit) + ' · ' + fshort(it.d) + (it.series ? ' · <a href="#analytics" data-series="' + it.id + '">' + tr('mon.series') + '</a>' : '') + (it.url ? ' · <a href="' + esc(it.url) + '" title="' + esc(it.src) + '" target="_blank" rel="noopener noreferrer">' + tr('f.src') + '</a>' : '') + '</p></div>';
    }).join('');
  }

  // ---------------- Portada ----------------
  function impactFor(n) {
    var t = (n.tema && n.tema.es || '') + ' ' + (n.titular && n.titular.es || ''), k = null;
    if (/petróleo|combustible|bencina|diésel/i.test(t)) k = 'oil';
    else if (/dólar|cambio/i.test(t)) k = 'dolar';
    else if (/cobre|miner/i.test(t)) k = 'cobre';
    else if (/ipc|inflaci/i.test(t)) k = 'ipc';
    else if (/tasa|tpm|banco central/i.test(t)) k = 'tpm';
    var it = IMPACT.filter(function (x) { return x.k === k; })[0];
    if (!it) return '';
    var m = (it[lang] || it.es).m, cut = m.indexOf('. '), first = cut > 0 ? m.slice(0, cut + 1) : m;
    return '<div class="lead-imp"><p class="label">' + tr('lead.imp') + '</p><p>' + esc(first) + ' <a href="#impacto">→</a></p></div>';
  }
  // Ilustración editorial (grabado propio de MetisOps) según el tema de la noticia.
  var ILLU = [[/petr[oó]leo|crudo|opep|brent/i, 'petroleo'], [/combustible|bencina|di[eé]sel|gasolina/i, 'combustibles'], [/cobre/i, 'cobre'], [/litio/i, 'litio'],
    [/^oro|\boro\b/i, 'oro'], [/puerto|flete|naviera|contenedor|log[ií]stic|transporte|mar[ií]tim/i, 'puertos'], [/miner|codelco|faena/i, 'mineria'],
    [/d[oó]lar|divisa|cambio|peso/i, 'dolar'], [/bitcoin|cripto/i, 'cripto'], [/bolsa|acciones|mercado|ipsa|wall street|s&p/i, 'mercados'],
    [/empleo|desempleo|trabajo|salari/i, 'empleo'], [/energ[ií]a|electric|luz|gas\b/i, 'energia'], [/tecnolog|inteligencia artificial|nvidia|chip/i, 'tecnologia'],
    [/econom|pib|imacec|ipc|inflaci|ocde|fiscal|presupuesto|banco central|tasa/i, 'economia']];
  function illu(n) { var t = (n.tema && n.tema.es || '') + ' ' + (n.titular && n.titular.es || ''); for (var i = 0; i < ILLU.length; i++) if (ILLU[i][0].test(t)) return 'img/temas/' + ILLU[i][1] + '.svg'; return 'img/temas/global.svg'; }
  function renderFront() {
    if (!data) return;
    var news = (data.news || []).filter(function (n) { return section === 'all' || newsSection(n).indexOf(section) >= 0; });
    var L = news[0];
    $('lead').innerHTML = L ? '<figure class="lead-img"><img src="' + illu(L) + '" alt="" width="480" height="300"><figcaption>' + tr('illu') + '</figcaption></figure><p class="kick">' + esc(pick(L.tema)) + '<span>' + fdate(L.fecha) + '</span></p>' +
      '<h2 class="lead-h"><a href="' + esc(/^https:\/\//.test(L.url) ? L.url : '#') + '" target="_blank" rel="noopener noreferrer">' + esc(pick(L.titular)) + '</a></h2>' +
      '<p class="lead-p">' + esc(pick(L.resumen)) + '</p><p class="byline">' + esc(L.fuente) + ' ↗</p>' + impactFor(L)
      : '<p class="empty">' + tr('lead.none') + '</p>';
    $('heads').innerHTML = news.slice(1).map(function (n) {
      return '<article class="hd"><img class="hd-img" src="' + illu(n) + '" alt="" width="480" height="300" loading="lazy"><p class="kick" style="margin:0">' + esc(pick(n.tema)) + '<span>' + fshort(n.fecha) + '</span></p>' +
        '<h3 class="sec-h"><a href="' + esc(/^https:\/\//.test(n.url) ? n.url : '#') + '" target="_blank" rel="noopener noreferrer">' + esc(pick(n.titular)) + '</a></h3>' +
        '<p>' + esc(pick(n.resumen)) + '</p><p class="byline">' + esc(n.fuente) + ' ↗</p></article>';
    }).join('');
    // Análisis recientes: publicaciones de MetisOps en LinkedIn registradas en data.json.
    var pubs = (data.publicaciones || []).slice(0, 4);
    $('analisis').innerHTML = pubs.map(function (p) {
      var u = /^https:\/\/(www\.linkedin\.com|lnkd\.in)\//.test(p.url) ? p.url : 'https://www.linkedin.com/company/metisops';
      return '<div class="an-item"><a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(pick(p.texto)) + '</a><p>' + fdate(p.fecha) + ' · ' + tr('r3.li') + '</p></div>';
    }).join('');
    $('imp-mini').innerHTML = IMPACT.map(function (it) { var x = it[lang] || it.es; return '<div class="an-item"><a href="#impacto">' + esc(x.t) + '</a><p>' + esc(x.tag) + '</p></div>'; }).join('');
  }
  function renderSideKpis() {
    var ids = ['dolar', 'euro', 'uf', 'libra_cobre', 'ipc', 'tpm', 'imacec', 'tasa_desempleo'];
    $('side-kpis').innerHTML = ids.map(function (id) {
      var c = D.BY[id], l = lastOf(id), s = hist[id], v = s && s.length ? D.variations(id, s) : null, monthly = c.freq === 'monthly';
      return '<tr><td>' + esc(pick(c.name)) + '<small>' + (l ? fdate(l.d, monthly) : '—') + '</small></td><td><span class="n">' + (l ? fmtVal(c, l.v) : '—') + '</span><small>' + chgHTML(v && v.prev) + '</small></td></tr>';
    }).join('');
  }
  var featChart = null;
  function renderFeatured() {
    var host = $('feat-chart'); if (!host) return;
    var to = D.today(), from = D.addMonths(to, -12), ss = [];
    var own = false, raw = [['dolar', COLORS[1]], ['libra_cobre', COLORS[0]]].map(function (x) { var r = chartSeries(x[0], from); if (r.own) own = true; return [x, r.s]; });
    var st = raw.reduce(function (m, r) { return r[1].length && r[1][0].d > m ? r[1][0].d : m; }, from);
    raw.forEach(function (r) {
      var s = D.base100(D.clip(r[1], st, to)), x = r[0];
      if (s.length > 2) ss.push({ label: x[0] === 'dolar' ? 'USD/CLP' : pick(D.BY.libra_cobre.name), color: x[1], s: s });
    });
    $('feat-h').textContent = tr(own ? 'side.chart2' : 'side.chart');
    if (!ss.length) { host.innerHTML = '<p class="empty">' + (loadingKpis ? tr('an.loading') : tr('an.err')) + '</p>'; $('feat-legend').innerHTML = ''; $('feat-note').textContent = ''; return; }
    featChart = C.lineChart(host, { series: ss, lang: lang, height: 220, ref: 100, fmt: function (v) { return nf(v, 0); }, date: function (d) { return fdate(d); } });
    $('feat-legend').innerHTML = ss.map(function (s) { return '<span><i style="background:' + s.color + '"></i>' + esc(s.label) + '</span>'; }).join('');
    $('feat-note').textContent = tr(own ? 'feat.note2' : 'feat.note');
  }
  // Gráficos discretos sobre el globo (como en el banner aprobado), siempre con datos reales:
  // velas del cobre (semanales con 12 meses de serie; diarias con el registro propio), su tendencia en terracota
  // (media móvil) y barras con el dólar promedio por mes (o por día con el registro propio).
  function renderOverlay() {
    var box = $('overlay'); if (!box) return;
    var to = D.today(), from = D.addMonths(to, -12);
    var A1 = chartSeries('dolar', from), B1 = chartSeries('libra_cobre', from), own = A1.own || B1.own;
    var cu = B1.s, us = A1.s;
    if (cu.length < 5 || us.length < 5) { box.innerHTML = ''; $('ov-leg').innerHTML = ''; $('ov-leg-m').innerHTML = ''; return; }
    var candles = [], bars = [];
    if (!own) {
      var wk = {}; cu.forEach(function (p) { var t = new Date(p.d + 'T12:00:00Z'), k = D.addDays(p.d, -((t.getUTCDay() + 6) % 7)); (wk[k] = wk[k] || []).push(p.v); });
      Object.keys(wk).sort().forEach(function (k) { var a = wk[k]; candles.push({ o: a[0], c: a[a.length - 1], h: Math.max.apply(null, a), l: Math.min.apply(null, a) }); });
      var mo = {}; us.forEach(function (p) { var k = p.d.slice(0, 7); (mo[k] = mo[k] || []).push(p.v); });
      Object.keys(mo).sort().forEach(function (k) { var a = mo[k]; bars.push(a.reduce(function (x, y) { return x + y; }, 0) / a.length); });
    } else {
      for (var i = 1; i < cu.length; i++) candles.push({ o: cu[i - 1].v, c: cu[i].v, h: Math.max(cu[i - 1].v, cu[i].v), l: Math.min(cu[i - 1].v, cu[i].v) });
      bars = us.map(function (p) { return p.v; });
    }
    var n = candles.length, W = 600, H = 220, x0 = 10, x1 = W - 6, cw = (x1 - x0) / n;
    var lo = Infinity, hi = -Infinity; candles.forEach(function (k) { lo = Math.min(lo, k.l); hi = Math.max(hi, k.h); });
    function Y(v) { return 14 + (1 - (v - lo) / (hi - lo || 1)) * 120; }
    var w = Math.min(7, Math.max(1.5, cw * .5)), g = '';
    for (var gx = 1; gx < 4; gx++) g += '<line x1="' + (W * gx / 4).toFixed(1) + '" x2="' + (W * gx / 4).toFixed(1) + '" y1="0" y2="' + H + '" stroke="#92918B" stroke-width=".6" stroke-dasharray="1.5 3"/>';
    for (var gy = 1; gy < 4; gy++) g += '<line x1="0" x2="' + W + '" y1="' + (H * gy / 4).toFixed(1) + '" y2="' + (H * gy / 4).toFixed(1) + '" stroke="#92918B" stroke-width=".6" stroke-dasharray="1.5 3"/>';
    var bl = Math.min.apply(null, bars), bh = Math.max.apply(null, bars), bw = (x1 - x0) / bars.length;
    var bs = bars.map(function (v, i) { var h = 6 + (v - bl) / (bh - bl || 1) * 52, bww = Math.min(9, Math.max(1, bw * .64)); return '<rect x="' + (x0 + (i + .5) * bw - bww / 2).toFixed(1) + '" y="' + (H - h).toFixed(1) + '" width="' + bww.toFixed(1) + '" height="' + h.toFixed(1) + '" fill="#BCB5A9" opacity=".55"/>'; }).join('');
    var cs = candles.map(function (k, i) {
      var cx = x0 + (i + .5) * cw, top = Y(Math.max(k.o, k.c)), bot = Y(Math.min(k.o, k.c));
      return '<line x1="' + cx.toFixed(1) + '" x2="' + cx.toFixed(1) + '" y1="' + Y(k.h).toFixed(1) + '" y2="' + Y(k.l).toFixed(1) + '" stroke="#6E6C66" stroke-width=".9"/>' +
        '<rect x="' + (cx - w / 2).toFixed(1) + '" y="' + top.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + Math.max(1, bot - top).toFixed(1) + '" fill="' + (k.c >= k.o ? '#F5EFE4' : '#92918B') + '" stroke="#6E6C66" stroke-width=".8"/>';
    }).join('');
    var mw = own ? 3 : 8, tl = [];
    for (var j = 0; j < n; j++) { var sl = candles.slice(Math.max(0, j - mw + 1), j + 1); tl.push((x0 + (j + .5) * cw).toFixed(1) + ',' + Y(sl.reduce(function (a, k) { return a + k.c; }, 0) / sl.length).toFixed(1)); }
    box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">' + g + bs + cs +
      '<polyline points="' + tl.join(' ') + '" fill="none" stroke="#A04832" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>';
    var leg = '<span><i style="height:2px;background:#A04832"></i>' + tr(own ? 'ov.cu2' : 'ov.cu') + '</span>' +
      '<span><i style="height:7px;background:#BCB5A9"></i>' + tr(own ? 'ov.usd2' : 'ov.usd') + '</span><span>' + tr(own ? 'ov.src2' : 'ov.src') + '</span>';
    $('ov-leg').innerHTML = leg; $('ov-leg-m').innerHTML = leg;
  }

  // ---------------- Indicadores de Chile ----------------
  function renderKpis() {
    var box = $('kpis'); if (!box) return;
    box.innerHTML = D.CATALOG.map(function (c) {
      var s = hist[c.id], v = s && s.length ? D.variations(c.id, s) : null, last = v ? v.last : fallbackPoint(c.id), monthly = c.freq === 'monthly';
      var rows = [[monthly ? 'v.prevm' : 'v.prev', v && v.prev]];
      if (c.freq === 'daily') rows.push(['v.week', v && v.week]);
      if (!monthly) rows.push(['v.month', v && v.month]);
      rows.push(['v.year', v && v.year]);
      return '<article class="kpi' + (last ? '' : ' loading') + '"><h3>' + esc(pick(c.name)) + '</h3><p class="v">' + (last ? fmtVal(c, last.v) : '…') + '</p>' +
        '<p class="u">' + esc(pick(c.u)) + ' · ' + (last ? fdate(last.d, monthly) : '—') + '</p>' +
        '<dl>' + rows.map(function (r) { return '<div><dt>' + tr(r[0]) + '</dt><dd>' + chgHTML(r[1]) + '</dd></div>'; }).join('') + '</dl>' +
        '<p class="f">' + tr('f.src') + ': ' + esc(c.src) + ' · ' + tr('f.freq') + ': ' + tr('f.' + c.freq) + '</p></article>';
    }).join('');
    var st = $('status'), stt = $('status-text');
    st.setAttribute('data-live', live ? '1' : '0');
    stt.textContent = live ? tr('st.live', { t: new Date().toLocaleTimeString(LOCALE[lang], { hour: '2-digit', minute: '2-digit' }) }) : loadingKpis ? tr('st.load') : tr('st.fb', { d: data ? fdate(data.actualizado) : '—' });
  }
  function loadKpis() {
    var y = new Date().getFullYear() - 1, done = 0;
    D.CATALOG.forEach(function (c) {
      D.range(c.id, y).then(function (r) { if (r.s.length) { hist[c.id] = r.s; live = true; } }).catch(function () {}).then(function () {
        done++; if (done === D.CATALOG.length) loadingKpis = false;
        renderKpis(); renderMonitor(); renderSideKpis(); renderImpact();
        if (done === D.CATALOG.length || (hist.dolar && hist.libra_cobre)) { renderFeatured(); renderOverlay(); }
      });
    });
  }

  // ---------------- Materias primas y divisas ----------------
  function renderTables() {
    if (!data) return;
    $('tb-com').innerHTML = (data.commodities || []).map(function (c, i) {
      var id = COM_IDS[i], pr = id ? histPair(id, D.BY[id].same) : null, ch = pr && pr[1].d === c.fecha ? pct(pr[0], pr[1]) : null;
      return '<tr><td>' + esc(pick(c.nombre)) + '<small>' + esc(c.fuente) + '</small></td><td class="r">' + nf(c.valor, c.valor >= 1000 ? 0 : 2) + '</td><td class="r">' + chgHTML(ch) + '</td><td class="r">' + fdate(c.fecha) + '</td></tr>';
    }).join('');
    $('tb-fx').innerHTML = (data.fx || []).map(function (f) {
      var pr = histPair('fx_' + f.codigo.toLowerCase()), ch = pr && pr[1].v === f.clp && pr[0].v !== pr[1].v ? pct(pr[0], pr[1]) : null;
      return '<tr><td>' + esc(pick(f.moneda)) + ' <small style="display:inline">' + esc(f.codigo) + '</small><small>' + esc(fdate(f.fecha || data.actualizado)) + (f.fuente ? ' · ' + esc(f.fuente) : '') + '</small></td><td class="r"> + nf(f.clp, f.clp >= 100000 ? 0 : 2) + '</td><td class="r">' + chgHTML(ch) + '</td></tr>';
    }).join('');
    $('fx-note').textContent = tr('fx.note', { d: fdate(data.actualizado) });
  }

  // ---------------- Impacto en los negocios ----------------
  function renderImpact() {
    var box = $('impact'); if (!box) return;
    box.innerHTML = IMPACT.map(function (it) {
      var x = it[lang] || it.es, now = '';
      if (it.ind) { var c = D.BY[it.ind], l = lastOf(it.ind); if (l) now = esc(pick(c.name)) + ': ' + fmtVal(c, l.v) + ' · ' + fdate(l.d, c.freq === 'monthly'); }
      else if (it.com != null && data && data.commodities && data.commodities[0]) { var b = data.commodities[0], w = data.commodities[1]; now = 'Brent US$ ' + nf(b.valor, 2) + (w ? ' · WTI US$ ' + nf(w.valor, 2) : '') + ' · ' + fdate(b.fecha); }
      return '<article class="imp" id="imp-' + it.k + '"><p class="tag" style="margin:0 0 6px">' + esc(x.tag) + '</p><h3>' + esc(x.t) + '</h3><dl>' +
        (now ? '<dt>' + tr('imp.now') + '</dt><dd class="num">' + now + '</dd>' : '') +
        '<dt>' + tr('imp.mech') + '</dt><dd>' + esc(x.m) + '</dd><dt>' + tr('imp.check') + '</dt><dd><ul>' + x.c.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></dd></dl></article>';
    }).join('');
  }

  // ---------------- Reportes ----------------
  // Módulo Economic Reports (bajo el banner) y biblioteca histórica. Se arma desde reportes/index.json,
  // así que cada edición nueva aparece sola, siempre la más reciente por publicación.
  function editionLabel(r) {
    if (!r) return '';
    if (r.tipo === 'daily') { var d = r.fecha || r.corte, t = new Date(d + 'T12:00:00Z'); return tr('long', { w: tr('days')[t.getUTCDay()], d: t.getUTCDate(), m: tr('mlong')[t.getUTCMonth()], y: t.getUTCFullYear() }).replace(/^./, function (c) { return c.toUpperCase(); }); }
    if (r.tipo === 'weekly') { var wk = /-(\d+)$/.exec(r.codigo); return tr('er.week', { n: wk ? +wk[1] : '', a: fshort(r.desde), b: fshort(r.hasta), y: (r.hasta || r.corte).slice(0, 4) }); }
    if (r.tipo === 'monthly' && r.mes) { var m = tr('mlong')[+r.mes.slice(5, 7) - 1]; return m.charAt(0).toUpperCase() + m.slice(1) + ' ' + r.mes.slice(0, 4); }
    return fdate(r.corte);
  }
  // Archivo de la edición en el idioma elegido arriba (con respaldo en español).
  function rfile(e, key) { var x = e && e.idiomas && e.idiomas[lang]; return x && x[key] ? x[key] : e[key]; }
  function reportDownloadMark() {
    return '<svg class="mo-pdf-icon" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3.5h11l6 6V27a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 27V5A1.5 1.5 0 0 1 8 3.5Z"/><path d="M19 3.5v6h6M15.5 12v10m-4-4 4 4 4-4M10 25h11"/></svg>';
  }
  function renderReports() {
    var list = (reports && reports.ediciones) || [], latest = {}, protos = (reports && reports.prototipos) || {};
    list.forEach(function (r) { if (!latest[r.tipo] || r.corte > latest[r.tipo].corte || (r.corte === latest[r.tipo].corte && r.codigo > latest[r.tipo].codigo)) latest[r.tipo] = r; });
    var grid = $('er-grid');
    if (grid) grid.innerHTML = [['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly']].map(function (k) {
      var r = latest[k[0]], p = !r && protos[k[0]], e = r || p || null;
      var st = r ? '<span class="er-st pub">' + tr('er.pub') + '</span>' : p ? '<span class="er-st proto">' + tr('er.proto') + '</span>' : '<span class="er-st soon">' + tr('rep.soon') + '</span>';
      var href = e ? 'reportes/' + esc(rfile(e, 'archivo')) : '';
      var cover = e && e.portada ? '<a class="er-cover" href="' + href + '" target="_blank" rel="noopener" aria-label="' + tr('er.prev') + ' Pulse ' + k[1] + '"><img src="reportes/' + esc(rfile(e, 'portada')) + '" alt="" loading="lazy" width="124" height="175"></a>'
        : '<div class="er-cover empty"><span>Pulse<br><i>' + k[1] + '</i></span></div>';
      return '<article class="er-item er-' + k[0] + '">' + cover + '<div class="er-txt">' + st +
        '<h3>Pulse <i>' + k[1] + '</i></h3><p class="er-claim">' + tr('rep.c.' + k[0]) + '</p>' +
        (e ? '<p class="er-date">' + esc(editionLabel(e)) + ' · ' + esc(e.codigo) + '</p>' : '') +
        '<p class="er-desc">' + tr('rep.' + k[0]) + '</p>' +
        (e ? '<div class="er-act"><a class="mo-report-download" href="' + href + '" download>' + reportDownloadMark() + '<span><b>' + (r ? tr('rep.dl') : tr('er.dlproto')) + '</b><small>PDF · PULSE ' + k[1].toUpperCase() + '</small></span></a><a class="er-prev" href="' + href + '" target="_blank" rel="noopener">' + tr('er.prev') + ' ↗</a></div>' : '') +
        '</div></article>';
    }).join('');
    var rows = list.slice().sort(function (a, b) { return a.corte < b.corte ? 1 : a.corte > b.corte ? -1 : (a.codigo < b.codigo ? 1 : -1); });
    Object.keys(protos).forEach(function (k) { rows.push(Object.assign({ proto: true }, protos[k])); });
    $('library').innerHTML = rows.length ? rows.map(function (r) {
      return '<tr><td>' + esc(r.codigo) + (r.proto ? ' <small style="display:inline;color:var(--terra)">' + tr('er.proto') + '</small>' : '') + '</td><td>Pulse ' + esc(r.tipo.charAt(0).toUpperCase() + r.tipo.slice(1)) + '<small>' + esc(editionLabel(r)) + '</small></td><td>' + fdate(r.corte) + '</td><td class="r"><a href="reportes/' + esc(rfile(r, 'archivo')) + '" target="_blank" rel="noopener">' + tr('er.prev') + '</a> · <a href="reportes/' + esc(rfile(r, 'archivo')) + '" class="mo-library-download" download>' + reportDownloadMark() + ' PDF</a></td></tr>';
    }).join('') : '<tr><td colspan="4">' + tr('rep.none') + '</td></tr>';
    $('reports').innerHTML = '<article class="rep-c"><span class="st">' + tr('rep.soon') + '</span><h3><span>Pulse</span>Insights</h3><p class="claim">' + tr('rep.c.insights') + '</p><p>' + tr('rep.insights') + '</p></article>';
    var d = latest.daily;
    $('rep-mini').innerHTML = '<h3>Pulse Daily</h3><p>' + tr('rep.c.daily') + (d ? ' ' + esc(editionLabel(d)) + '.' : '') + '</p>' +
      (d ? '<a class="btn" href="reportes/' + esc(rfile(d, 'archivo')) + '" download>' + reportDownloadMark() + '<span>' + tr('rep.dl') + ' · PDF</span></a>' : '<a class="btn" href="#biblioteca">' + tr('u.rep') + ' →</a>');
    ['sec-dl', 'u-dl'].forEach(function (id) { var a = $(id); if (a && d) { a.setAttribute('href', 'reportes/' + rfile(d, 'archivo')); a.setAttribute('download', ''); } });
  }

  // ---------------- Prensa del mundo ----------------
  function renderWorld() {
    var box = $('world'); if (!box) return;
    var list = (data && data.prensa_mundial) || [];
    if (!list.length) { $('mundo').hidden = true; return; }
    $('mundo').hidden = false;
    $('w-date').textContent = tr('w.upd', { d: fdate(data.actualizado) });
    var side = $('side-world');
    if (side) side.innerHTML = list.filter(function (n) { return !n.pendiente; }).slice(0, 6).map(function (n) { return '<div class="an-item"><p style="margin:0 0 3px" class="wn-c"><b>' + esc(pick(n.pais)) + '</b><span>' + esc(n.medio.split(' (')[0]) + '</span></p><a href="' + esc(/^https:\/\//.test(n.url) ? n.url : '#') + '" target="_blank" rel="noopener noreferrer">' + esc(pick(n.titular)) + '</a></div>'; }).join('');
    box.innerHTML = list.filter(function (n) { return !n.pendiente; }).map(function (n) {
      var u = /^https:\/\//.test(n.url) ? n.url : '#';
      return '<article class="wn"><p class="wn-c"><b>' + esc(pick(n.pais)) + '</b><span>' + esc(n.medio) + (n.estatal ? ' · ' + tr('w.state') : '') + '</span></p>' +
        '<h3><a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(pick(n.titular)) + '</a></h3><p>' + esc(pick(n.resumen)) + '</p><p class="wn-d">' + fshort(n.fecha) + '</p></article>';
    }).join('');
  }


  // ---------------- Pulse Analytics ----------------
  var PERIODS = [['1w', 7], ['1m', 1], ['3m', 3], ['6m', 6], ['1y', 12], ['5y', 60], ['cu', 0]];
  var A = { sel: ['dolar', 'libra_cobre'], per: '1y', mode: 'auto', ma: false, from: null, to: null, data: {}, req: 0, charts: [], missing: [] };
  var ALL = D.CATALOG.concat(D.HIST);

  function anRange() {
    var to = D.today(), from;
    if (A.per === 'cu') { from = A.from || D.addMonths(to, -12); to = A.to || to; if (from > to) { var t = from; from = to; to = t; } }
    else if (A.per === '1w') from = D.addDays(to, -7);
    else from = D.addMonths(to, -PERIODS.filter(function (p) { return p[0] === A.per; })[0][1]);
    return [from, to];
  }
  function kinds() { var k = {}; A.sel.forEach(function (id) { k[D.BY[id].kind] = 1; }); return Object.keys(k); }
  function units() { var u = {}; A.sel.forEach(function (id) { u[D.BY[id].unit + '|' + pick(D.BY[id].u)] = 1; }); return Object.keys(u); }
  function effMode() {
    var ks = kinds(), same = units().length === 1;
    if (ks.length > 1) return 'multi';
    if (A.mode === 'value' && same) return 'value';
    if (A.mode === 'b100' && ks[0] === 'level') return 'b100';
    if (A.mode === 'cum') return 'cum';
    return same ? 'value' : (ks[0] === 'level' ? 'b100' : 'value');
  }
  function buildControls() {
    $('an-ind').innerHTML = ALL.map(function (c) {
      var i = A.sel.indexOf(c.id), on = i >= 0;
      return '<button type="button" class="chip" data-id="' + c.id + '" aria-pressed="' + on + '"' + (!on && A.sel.length >= 4 ? ' disabled' : '') + '><i style="background:' + (on ? COLORS[i] : '') + '"></i>' + esc(pick(c.name)) + (c.hist ? '<small>' + tr('an.since') + '</small>' : '') + '</button>';
    }).join('');
    $('an-per').innerHTML = PERIODS.map(function (p) { return '<button type="button" data-p="' + p[0] + '" aria-pressed="' + (A.per === p[0]) + '">' + tr('p.' + p[0]) + '</button>'; }).join('');
    $('an-custom').hidden = A.per !== 'cu';
    var em = effMode(), ks = kinds(), multi = em === 'multi';
    $('an-mode').innerHTML = [['value', 'm.value', multi || units().length > 1], ['b100', 'm.b100', multi || ks[0] !== 'level'], ['cum', 'm.cum', multi]].map(function (m) {
      return '<button type="button" data-m="' + m[0] + '" aria-pressed="' + (em === m[0]) + '"' + (m[2] ? ' disabled' : '') + '>' + tr(m[1]) + '</button>';
    }).join('');
    $('an-ma').checked = A.ma;
  }
  function selectSeries(id) { A.sel = [id]; A.mode = 'auto'; if (D.BY[id].hist) A.per = '3m'; runAnalytics(); }
  function wireControls() {
    $('an-ind').addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b || b.disabled) return;
      var id = b.dataset.id, i = A.sel.indexOf(id);
      if (i >= 0) { if (A.sel.length > 1) A.sel.splice(i, 1); } else if (A.sel.length < 4) A.sel.push(id);
      A.mode = 'auto'; runAnalytics();
    });
    $('an-per').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; A.per = b.dataset.p; if (A.per === 'cu' && !A.from) { var r = anRange(); A.from = r[0]; A.to = r[1]; $('an-from').value = A.from; $('an-to').value = A.to; } runAnalytics(); });
    $('an-mode').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; A.mode = b.dataset.m; runAnalytics(); });
    $('an-ma').addEventListener('change', function () { A.ma = this.checked; runAnalytics(); });
    ['an-from', 'an-to'].forEach(function (id) { $(id).addEventListener('change', function () { A.from = $('an-from').value || null; A.to = $('an-to').value || null; runAnalytics(); }); });
    $('an-csv').addEventListener('click', exportCSV);
    $('an-png').addEventListener('click', exportPNG);
    document.addEventListener('click', function (e) { var a = e.target.closest('[data-series]'); if (a) selectSeries(a.getAttribute('data-series')); });
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { drawAnalytics(); renderFeatured(); }, 200); });
  }
  function runAnalytics() {
    buildControls();
    var r = anRange(), y0 = Math.max(+r[0].slice(0, 4), new Date().getFullYear() - 25), req = ++A.req;
    $('an-note').className = 'an-note'; $('an-note').textContent = tr('an.loading');
    Promise.all(A.sel.map(function (id) { return D.range(id, y0).catch(function () { return { id: id, s: [], missing: ['*'] }; }); })).then(function (rs) {
      if (req !== A.req) return;
      A.data = {}; A.missing = [];
      A.own = [];
      rs.forEach(function (x) { A.data[x.id] = x.s; if (x.own) A.own.push(pick(D.BY[x.id].name)); else if (x.missing && x.missing.length) A.missing.push(pick(D.BY[x.id].name)); });
      drawAnalytics();
    });
  }
  function maWindow(id) { var f = D.BY[id].freq; return f === 'daily' ? 20 : f === 'weekly' ? 4 : 3; }
  function view() {
    var r = anRange(), em = effMode();
    return { r: r, em: em, list: A.sel.map(function (id, i) {
      var c = D.BY[id], full = A.data[id] || [], s = D.clip(full, r[0], r[1]);
      var tf = em === 'b100' ? D.base100 : em === 'cum' ? function (x) { return D.cumulative(c.kind, x); } : function (x) { return x; };
      var e = { id: id, c: c, color: COLORS[i], raw: s, s: tf(s) };
      if (A.ma) {
        var w = maWindow(id), idx = full.findIndex(function (p) { return p.d >= r[0]; }), pre = idx > 0 ? full.slice(Math.max(0, idx - w + 1), idx) : [];
        var m = D.sma(pre.concat(s), w).filter(function (p) { return p.d >= r[0]; });
        if (em === 'b100' && s.length) m = m.map(function (p) { return { d: p.d, v: p.v / s[0].v * 100 }; });
        if (em === 'cum' && s.length) m = m.map(function (p) { return { d: p.d, v: c.kind === 'rate' ? p.v - s[0].v : (p.v / s[0].v - 1) * 100 }; });
        e.ma = m; e.maw = w;
      }
      return e;
    }) };
  }
  function fmtFor(em, list) {
    if (em === 'b100') return function (v) { return nf(v, Math.abs(v) >= 1000 ? 0 : 1); };
    if (em === 'cum') { var pp = list[0] && list[0].c.kind === 'rate'; return function (v, axis) { return (v > 0 && !axis ? '+' : '') + nf(v, axis ? (Math.abs(v) < 10 ? 1 : 0) : 2) + (pp ? ' pp' : '%'); }; }
    var c = list[0].c; return function (v, axis) { return axis ? (c.unit === '%' ? nf(v, Math.abs(v) < 10 ? 1 : 0) + '%' : nf(v, Math.abs(v) >= 10 ? 0 : 2)) : fmtVal(c, v); };
  }
  function drawAnalytics() {
    if (!A.data || !Object.keys(A.data).length) return;
    var V = view(), em = V.em, list = V.list, host = $('an-charts'), notes = [];
    var n = list.reduce(function (a, x) { return a + x.raw.length; }, 0);
    $('an-title').textContent = list.map(function (x) { return pick(x.c.name); }).join(' · ');
    $('an-sub').textContent = tr('an.sub', { a: fdate(V.r[0]), b: fdate(V.r[1]), n: nf(n, 0) }) + (list.length === 1 && em === 'value' ? ' · ' + pick(list[0].c.u) : '');
    host.innerHTML = ''; A.charts = [];
    var base = { lang: lang, date: function (d) { return fdate(d); }, empty: tr('an.err') };
    function series(x) { var a = [{ label: pick(x.c.name), color: x.color, s: x.s, width: x.color === COLORS[0] ? 2 : 1.6 }]; if (x.ma && x.ma.length) a.push({ label: 'MM' + x.maw, color: x.color, s: x.ma, dash: '5 4', width: 1.2, opacity: .8, noTip: true }); return a; }
    if (em === 'multi') {
      list.forEach(function (x) {
        var box = document.createElement('div'); box.className = 'chart'; box.innerHTML = '<p class="ttl">' + esc(pick(x.c.name)) + ' · ' + esc(pick(x.c.u)) + '</p>'; host.appendChild(box);
        var inner = document.createElement('div'); inner.style.position = 'relative'; box.appendChild(inner);
        A.charts.push(C.lineChart(inner, Object.assign({}, base, { series: series(x), fmt: fmtFor('value', [x]), height: 200, zero: x.c.kind === 'rate' })));
      });
      notes.push(tr('an.n.mix'));
    } else {
      var box = document.createElement('div'); box.className = 'chart'; host.appendChild(box);
      var ss = []; list.forEach(function (x) { ss = ss.concat(series(x)); });
      A.charts.push(C.lineChart(box, Object.assign({}, base, { series: ss, fmt: fmtFor(em, list), ref: em === 'b100' ? 100 : em === 'cum' ? 0 : null, zero: em === 'cum' || list[0].c.kind === 'rate' })));
      if (em === 'b100') notes.push(tr('an.n.b100'));
      if (em === 'cum') notes.push(tr('an.n.cum'));
    }
    if (A.ma) notes.push(list.map(function (x) { return tr('an.n.ma', { n: x.maw }); }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(' '));
    if (list.some(function (x) { return x.c.hist; })) notes.push(tr('an.n.hist'));
    if (A.sel.length >= 4) notes.push(tr('an.n.max'));
    if (A.missing.length) notes.push(tr('an.missing', { y: A.missing.join(', ') }));
    if (A.own && A.own.length) notes.push(tr('an.own', { y: A.own.join(', ') }));
    if (!n) notes.unshift(tr('an.err'));
    var note = $('an-note'); note.textContent = notes.join(' '); note.className = 'an-note' + (!n || A.missing.length ? ' warn' : '');
    $('an-legend').innerHTML = em === 'multi' ? '' : list.map(function (x) { return '<span><i style="background:' + x.color + '"></i>' + esc(pick(x.c.name)) + '</span>' + (x.ma ? '<span class="ma"><i style="border-color:' + x.color + '"></i>MM' + x.maw + '</span>' : ''); }).join('');
    $('an-png').disabled = em === 'multi' || !n; $('an-png').title = em === 'multi' ? tr('an.n.pngmix') : '';
    $('an-csv').disabled = !n;
    $('an-stats').innerHTML = list.map(function (x) {
      var st = D.stats(x.id, x.raw), c = x.c, mo = c.freq === 'monthly';
      if (!st) return '<tr><td>' + esc(pick(c.name)) + '</td><td class="r" colspan="6">—</td></tr>';
      return '<tr><td><i style="display:inline-block;width:12px;height:2px;background:' + x.color + ';vertical-align:middle;margin-right:8px"></i>' + esc(pick(c.name)) + '</td>' +
        '<td class="r">' + fmtVal(c, st.first.v) + '<small>' + fdate(st.first.d, mo) + '</small></td><td class="r">' + fmtVal(c, st.last.v) + '<small>' + fdate(st.last.d, mo) + '</small></td>' +
        '<td class="r">' + chgHTML(st.chg) + '</td><td class="r">' + fmtVal(c, st.max.v) + '<small>' + fdate(st.max.d, mo) + '</small></td><td class="r">' + fmtVal(c, st.min.v) + '<small>' + fdate(st.min.d, mo) + '</small></td>' +
        '<td class="r">' + (st.vol != null && !c.hist ? nf(st.vol, 1) + '%' : '—') + '</td></tr>';
    }).join('');
  }
  function srcList(list) { return list.map(function (x) { return x.c.hist ? x.c.src + ' (registro MetisOps Pulse)' : x.c.src + ', vía mindicador.cl'; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join('; '); }
  function exportCSV() {
    var V = view(), dates = {}, cols = V.list;
    cols.forEach(function (x) { x.raw.forEach(function (p) { dates[p.d] = 1; }); });
    var ds = Object.keys(dates).sort(), maps = cols.map(function (x) { var m = {}; x.raw.forEach(function (p) { m[p.d] = p.v; }); return m; });
    var lines = [['fecha'].concat(cols.map(function (x) { return x.id + ' (' + pick(x.c.u) + ')'; })).join(';')].concat(ds.map(function (d) { return [d].concat(maps.map(function (m) { return m[d] != null ? String(m[d]).replace('.', ',') : ''; })).join(';'); }));
    lines.push('', '# Fuente: ' + srcList(cols), '# Elaboración: MetisOps Pulse · www.metisops.cl · descargado ' + D.today());
    download('metisops-pulse_' + A.sel.join('-') + '_' + V.r[0] + '_' + V.r[1] + '.csv', new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  }
  function exportPNG() {
    var ch = A.charts[0]; if (!ch) return;
    var V = view(), mode = { b100: ' · ' + tr('m.b100'), cum: ' · ' + tr('m.cum') }[V.em] || '';
    C.exportPNG(ch, { title: $('an-title').textContent + mode, subtitle: $('an-sub').textContent, legend: V.list.map(function (x) { return { label: pick(x.c.name), color: x.color }; }), source: tr('png.src', { s: srcList(V.list) }), logo: '../logo-mark-96.png' },
      function (b) { download('metisops-pulse_' + A.sel.join('-') + '_' + V.r[0] + '_' + V.r[1] + '.png', b); });
  }

  // ---------------- Globo ----------------
  function initGlobe() {
    var cv = $('globe'), btn = $('globe-btn'); if (!cv || !window.PulseGlobe) return;
    var small = Math.min(screen.width, screen.height) < 700;
    var g = new window.PulseGlobe(cv, {
      src: 'data/tierra-' + (small ? '2048' : '4096') + '.png', bg: '#F5EFE4',
      onstate: function (paused, still) {
        if (still) { btn.style.display = 'none'; return; }
        btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
        var sp = btn.querySelector('span'); sp.setAttribute('data-i18n', paused ? 'hero.play' : 'hero.pause'); sp.textContent = tr(paused ? 'hero.play' : 'hero.pause');
        btn.querySelector('svg').innerHTML = paused ? '<path d="M2 1 L9 5 L2 9 Z" fill="currentColor"/>' : '<rect x="1" y="1" width="3" height="8" fill="currentColor"/><rect x="6" y="1" width="3" height="8" fill="currentColor"/>';
      }
    });
    btn.addEventListener('click', function () { g.toggle(); });
  }

  function renderAll() {
    renderEdition(); renderSections(); renderMonitor(); renderFront(); renderSideKpis(); renderFeatured(); renderOverlay();
    renderKpis(); renderTables(); renderImpact(); renderReports(); renderWorld();
    if (A.data && Object.keys(A.data).length) { buildControls(); drawAnalytics(); }
  }

  // ---------------- Inicio ----------------
  initLang(); initSecnav(); initGlobe(); wireControls();
  setLang(lang, false);
  var q = '?d=' + D.today();
  D.fetchJSON('../data.json' + q, 8000).then(function (j) { data = j; }).catch(function () {}).then(function () {
    return D.histAll().then(function (h) { hjson = h || {}; });
  }).then(function () { renderAll(); });
  D.fetchJSON('data/mercados.json' + q, 8000).then(function (j) { mercados = j; renderMonitor(); }).catch(function () {});
  D.fetchJSON('reportes/index.json' + q, 8000).then(function (j) { reports = j; renderReports(); }).catch(function () { renderReports(); });
  loadKpis();
  runAnalytics();
})();
 + nf(f.clp, f.clp >= 100000 ? 0 : 2) + '</td><td class="r">' + chgHTML(ch) + '</td></tr>';
    }).join('');
    $('fx-note').textContent = tr('fx.note', { d: fdate(data.actualizado) });
  }

  // ---------------- Impacto en los negocios ----------------
  function renderImpact() {
    var box = $('impact'); if (!box) return;
    box.innerHTML = IMPACT.map(function (it) {
      var x = it[lang] || it.es, now = '';
      if (it.ind) { var c = D.BY[it.ind], l = lastOf(it.ind); if (l) now = esc(pick(c.name)) + ': ' + fmtVal(c, l.v) + ' · ' + fdate(l.d, c.freq === 'monthly'); }
      else if (it.com != null && data && data.commodities && data.commodities[0]) { var b = data.commodities[0], w = data.commodities[1]; now = 'Brent US$ ' + nf(b.valor, 2) + (w ? ' · WTI US$ ' + nf(w.valor, 2) : '') + ' · ' + fdate(b.fecha); }
      return '<article class="imp" id="imp-' + it.k + '"><p class="tag" style="margin:0 0 6px">' + esc(x.tag) + '</p><h3>' + esc(x.t) + '</h3><dl>' +
        (now ? '<dt>' + tr('imp.now') + '</dt><dd class="num">' + now + '</dd>' : '') +
        '<dt>' + tr('imp.mech') + '</dt><dd>' + esc(x.m) + '</dd><dt>' + tr('imp.check') + '</dt><dd><ul>' + x.c.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></dd></dl></article>';
    }).join('');
  }

  // ---------------- Reportes ----------------
  // Módulo Economic Reports (bajo el banner) y biblioteca histórica. Se arma desde reportes/index.json,
  // así que cada edición nueva aparece sola, siempre la más reciente por publicación.
  function editionLabel(r) {
    if (!r) return '';
    if (r.tipo === 'daily') { var d = r.fecha || r.corte, t = new Date(d + 'T12:00:00Z'); return tr('long', { w: tr('days')[t.getUTCDay()], d: t.getUTCDate(), m: tr('mlong')[t.getUTCMonth()], y: t.getUTCFullYear() }).replace(/^./, function (c) { return c.toUpperCase(); }); }
    if (r.tipo === 'weekly') { var wk = /-(\d+)$/.exec(r.codigo); return tr('er.week', { n: wk ? +wk[1] : '', a: fshort(r.desde), b: fshort(r.hasta), y: (r.hasta || r.corte).slice(0, 4) }); }
    if (r.tipo === 'monthly' && r.mes) { var m = tr('mlong')[+r.mes.slice(5, 7) - 1]; return m.charAt(0).toUpperCase() + m.slice(1) + ' ' + r.mes.slice(0, 4); }
    return fdate(r.corte);
  }
  // Archivo de la edición en el idioma elegido arriba (con respaldo en español).
  function rfile(e, key) { var x = e && e.idiomas && e.idiomas[lang]; return x && x[key] ? x[key] : e[key]; }
  function reportDownloadMark() {
    return '<svg class="mo-pdf-icon" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3.5h11l6 6V27a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 27V5A1.5 1.5 0 0 1 8 3.5Z"/><path d="M19 3.5v6h6M15.5 12v10m-4-4 4 4 4-4M10 25h11"/></svg>';
  }
  function renderReports() {
    var list = (reports && reports.ediciones) || [], latest = {}, protos = (reports && reports.prototipos) || {};
    list.forEach(function (r) { if (!latest[r.tipo] || r.corte > latest[r.tipo].corte || (r.corte === latest[r.tipo].corte && r.codigo > latest[r.tipo].codigo)) latest[r.tipo] = r; });
    var grid = $('er-grid');
    if (grid) grid.innerHTML = [['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly']].map(function (k) {
      var r = latest[k[0]], p = !r && protos[k[0]], e = r || p || null;
      var st = r ? '<span class="er-st pub">' + tr('er.pub') + '</span>' : p ? '<span class="er-st proto">' + tr('er.proto') + '</span>' : '<span class="er-st soon">' + tr('rep.soon') + '</span>';
      var href = e ? 'reportes/' + esc(rfile(e, 'archivo')) : '';
      var cover = e && e.portada ? '<a class="er-cover" href="' + href + '" target="_blank" rel="noopener" aria-label="' + tr('er.prev') + ' Pulse ' + k[1] + '"><img src="reportes/' + esc(rfile(e, 'portada')) + '" alt="" loading="lazy" width="124" height="175"></a>'
        : '<div class="er-cover empty"><span>Pulse<br><i>' + k[1] + '</i></span></div>';
      return '<article class="er-item er-' + k[0] + '">' + cover + '<div class="er-txt">' + st +
        '<h3>Pulse <i>' + k[1] + '</i></h3><p class="er-claim">' + tr('rep.c.' + k[0]) + '</p>' +
        (e ? '<p class="er-date">' + esc(editionLabel(e)) + ' · ' + esc(e.codigo) + '</p>' : '') +
        '<p class="er-desc">' + tr('rep.' + k[0]) + '</p>' +
        (e ? '<div class="er-act"><a class="mo-report-download" href="' + href + '" download>' + reportDownloadMark() + '<span><b>' + (r ? tr('rep.dl') : tr('er.dlproto')) + '</b><small>PDF · PULSE ' + k[1].toUpperCase() + '</small></span></a><a class="er-prev" href="' + href + '" target="_blank" rel="noopener">' + tr('er.prev') + ' ↗</a></div>' : '') +
        '</div></article>';
    }).join('');
    var rows = list.slice().sort(function (a, b) { return a.corte < b.corte ? 1 : a.corte > b.corte ? -1 : (a.codigo < b.codigo ? 1 : -1); });
    Object.keys(protos).forEach(function (k) { rows.push(Object.assign({ proto: true }, protos[k])); });
    $('library').innerHTML = rows.length ? rows.map(function (r) {
      return '<tr><td>' + esc(r.codigo) + (r.proto ? ' <small style="display:inline;color:var(--terra)">' + tr('er.proto') + '</small>' : '') + '</td><td>Pulse ' + esc(r.tipo.charAt(0).toUpperCase() + r.tipo.slice(1)) + '<small>' + esc(editionLabel(r)) + '</small></td><td>' + fdate(r.corte) + '</td><td class="r"><a href="reportes/' + esc(rfile(r, 'archivo')) + '" target="_blank" rel="noopener">' + tr('er.prev') + '</a> · <a href="reportes/' + esc(rfile(r, 'archivo')) + '" class="mo-library-download" download>' + reportDownloadMark() + ' PDF</a></td></tr>';
    }).join('') : '<tr><td colspan="4">' + tr('rep.none') + '</td></tr>';
    $('reports').innerHTML = '<article class="rep-c"><span class="st">' + tr('rep.soon') + '</span><h3><span>Pulse</span>Insights</h3><p class="claim">' + tr('rep.c.insights') + '</p><p>' + tr('rep.insights') + '</p></article>';
    var d = latest.daily;
    $('rep-mini').innerHTML = '<h3>Pulse Daily</h3><p>' + tr('rep.c.daily') + (d ? ' ' + esc(editionLabel(d)) + '.' : '') + '</p>' +
      (d ? '<a class="btn" href="reportes/' + esc(rfile(d, 'archivo')) + '" download>' + reportDownloadMark() + '<span>' + tr('rep.dl') + ' · PDF</span></a>' : '<a class="btn" href="#biblioteca">' + tr('u.rep') + ' →</a>');
    ['sec-dl', 'u-dl'].forEach(function (id) { var a = $(id); if (a && d) { a.setAttribute('href', 'reportes/' + rfile(d, 'archivo')); a.setAttribute('download', ''); } });
  }

  // ---------------- Prensa del mundo ----------------
  function renderWorld() {
    var box = $('world'); if (!box) return;
    var list = (data && data.prensa_mundial) || [];
    if (!list.length) { $('mundo').hidden = true; return; }
    $('mundo').hidden = false;
    $('w-date').textContent = tr('w.upd', { d: fdate(data.actualizado) });
    var side = $('side-world');
    if (side) side.innerHTML = list.filter(function (n) { return !n.pendiente; }).slice(0, 6).map(function (n) { return '<div class="an-item"><p style="margin:0 0 3px" class="wn-c"><b>' + esc(pick(n.pais)) + '</b><span>' + esc(n.medio.split(' (')[0]) + '</span></p><a href="' + esc(/^https:\/\//.test(n.url) ? n.url : '#') + '" target="_blank" rel="noopener noreferrer">' + esc(pick(n.titular)) + '</a></div>'; }).join('');
    box.innerHTML = list.filter(function (n) { return !n.pendiente; }).map(function (n) {
      var u = /^https:\/\//.test(n.url) ? n.url : '#';
      return '<article class="wn"><p class="wn-c"><b>' + esc(pick(n.pais)) + '</b><span>' + esc(n.medio) + (n.estatal ? ' · ' + tr('w.state') : '') + '</span></p>' +
        '<h3><a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(pick(n.titular)) + '</a></h3><p>' + esc(pick(n.resumen)) + '</p><p class="wn-d">' + fshort(n.fecha) + '</p></article>';
    }).join('');
  }


  // ---------------- Pulse Analytics ----------------
  var PERIODS = [['1w', 7], ['1m', 1], ['3m', 3], ['6m', 6], ['1y', 12], ['5y', 60], ['cu', 0]];
  var A = { sel: ['dolar', 'libra_cobre'], per: '1y', mode: 'auto', ma: false, from: null, to: null, data: {}, req: 0, charts: [], missing: [] };
  var ALL = D.CATALOG.concat(D.HIST);

  function anRange() {
    var to = D.today(), from;
    if (A.per === 'cu') { from = A.from || D.addMonths(to, -12); to = A.to || to; if (from > to) { var t = from; from = to; to = t; } }
    else if (A.per === '1w') from = D.addDays(to, -7);
    else from = D.addMonths(to, -PERIODS.filter(function (p) { return p[0] === A.per; })[0][1]);
    return [from, to];
  }
  function kinds() { var k = {}; A.sel.forEach(function (id) { k[D.BY[id].kind] = 1; }); return Object.keys(k); }
  function units() { var u = {}; A.sel.forEach(function (id) { u[D.BY[id].unit + '|' + pick(D.BY[id].u)] = 1; }); return Object.keys(u); }
  function effMode() {
    var ks = kinds(), same = units().length === 1;
    if (ks.length > 1) return 'multi';
    if (A.mode === 'value' && same) return 'value';
    if (A.mode === 'b100' && ks[0] === 'level') return 'b100';
    if (A.mode === 'cum') return 'cum';
    return same ? 'value' : (ks[0] === 'level' ? 'b100' : 'value');
  }
  function buildControls() {
    $('an-ind').innerHTML = ALL.map(function (c) {
      var i = A.sel.indexOf(c.id), on = i >= 0;
      return '<button type="button" class="chip" data-id="' + c.id + '" aria-pressed="' + on + '"' + (!on && A.sel.length >= 4 ? ' disabled' : '') + '><i style="background:' + (on ? COLORS[i] : '') + '"></i>' + esc(pick(c.name)) + (c.hist ? '<small>' + tr('an.since') + '</small>' : '') + '</button>';
    }).join('');
    $('an-per').innerHTML = PERIODS.map(function (p) { return '<button type="button" data-p="' + p[0] + '" aria-pressed="' + (A.per === p[0]) + '">' + tr('p.' + p[0]) + '</button>'; }).join('');
    $('an-custom').hidden = A.per !== 'cu';
    var em = effMode(), ks = kinds(), multi = em === 'multi';
    $('an-mode').innerHTML = [['value', 'm.value', multi || units().length > 1], ['b100', 'm.b100', multi || ks[0] !== 'level'], ['cum', 'm.cum', multi]].map(function (m) {
      return '<button type="button" data-m="' + m[0] + '" aria-pressed="' + (em === m[0]) + '"' + (m[2] ? ' disabled' : '') + '>' + tr(m[1]) + '</button>';
    }).join('');
    $('an-ma').checked = A.ma;
  }
  function selectSeries(id) { A.sel = [id]; A.mode = 'auto'; if (D.BY[id].hist) A.per = '3m'; runAnalytics(); }
  function wireControls() {
    $('an-ind').addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b || b.disabled) return;
      var id = b.dataset.id, i = A.sel.indexOf(id);
      if (i >= 0) { if (A.sel.length > 1) A.sel.splice(i, 1); } else if (A.sel.length < 4) A.sel.push(id);
      A.mode = 'auto'; runAnalytics();
    });
    $('an-per').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; A.per = b.dataset.p; if (A.per === 'cu' && !A.from) { var r = anRange(); A.from = r[0]; A.to = r[1]; $('an-from').value = A.from; $('an-to').value = A.to; } runAnalytics(); });
    $('an-mode').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; A.mode = b.dataset.m; runAnalytics(); });
    $('an-ma').addEventListener('change', function () { A.ma = this.checked; runAnalytics(); });
    ['an-from', 'an-to'].forEach(function (id) { $(id).addEventListener('change', function () { A.from = $('an-from').value || null; A.to = $('an-to').value || null; runAnalytics(); }); });
    $('an-csv').addEventListener('click', exportCSV);
    $('an-png').addEventListener('click', exportPNG);
    document.addEventListener('click', function (e) { var a = e.target.closest('[data-series]'); if (a) selectSeries(a.getAttribute('data-series')); });
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { drawAnalytics(); renderFeatured(); }, 200); });
  }
  function runAnalytics() {
    buildControls();
    var r = anRange(), y0 = Math.max(+r[0].slice(0, 4), new Date().getFullYear() - 25), req = ++A.req;
    $('an-note').className = 'an-note'; $('an-note').textContent = tr('an.loading');
    Promise.all(A.sel.map(function (id) { return D.range(id, y0).catch(function () { return { id: id, s: [], missing: ['*'] }; }); })).then(function (rs) {
      if (req !== A.req) return;
      A.data = {}; A.missing = [];
      A.own = [];
      rs.forEach(function (x) { A.data[x.id] = x.s; if (x.own) A.own.push(pick(D.BY[x.id].name)); else if (x.missing && x.missing.length) A.missing.push(pick(D.BY[x.id].name)); });
      drawAnalytics();
    });
  }
  function maWindow(id) { var f = D.BY[id].freq; return f === 'daily' ? 20 : f === 'weekly' ? 4 : 3; }
  function view() {
    var r = anRange(), em = effMode();
    return { r: r, em: em, list: A.sel.map(function (id, i) {
      var c = D.BY[id], full = A.data[id] || [], s = D.clip(full, r[0], r[1]);
      var tf = em === 'b100' ? D.base100 : em === 'cum' ? function (x) { return D.cumulative(c.kind, x); } : function (x) { return x; };
      var e = { id: id, c: c, color: COLORS[i], raw: s, s: tf(s) };
      if (A.ma) {
        var w = maWindow(id), idx = full.findIndex(function (p) { return p.d >= r[0]; }), pre = idx > 0 ? full.slice(Math.max(0, idx - w + 1), idx) : [];
        var m = D.sma(pre.concat(s), w).filter(function (p) { return p.d >= r[0]; });
        if (em === 'b100' && s.length) m = m.map(function (p) { return { d: p.d, v: p.v / s[0].v * 100 }; });
        if (em === 'cum' && s.length) m = m.map(function (p) { return { d: p.d, v: c.kind === 'rate' ? p.v - s[0].v : (p.v / s[0].v - 1) * 100 }; });
        e.ma = m; e.maw = w;
      }
      return e;
    }) };
  }
  function fmtFor(em, list) {
    if (em === 'b100') return function (v) { return nf(v, Math.abs(v) >= 1000 ? 0 : 1); };
    if (em === 'cum') { var pp = list[0] && list[0].c.kind === 'rate'; return function (v, axis) { return (v > 0 && !axis ? '+' : '') + nf(v, axis ? (Math.abs(v) < 10 ? 1 : 0) : 2) + (pp ? ' pp' : '%'); }; }
    var c = list[0].c; return function (v, axis) { return axis ? (c.unit === '%' ? nf(v, Math.abs(v) < 10 ? 1 : 0) + '%' : nf(v, Math.abs(v) >= 10 ? 0 : 2)) : fmtVal(c, v); };
  }
  function drawAnalytics() {
    if (!A.data || !Object.keys(A.data).length) return;
    var V = view(), em = V.em, list = V.list, host = $('an-charts'), notes = [];
    var n = list.reduce(function (a, x) { return a + x.raw.length; }, 0);
    $('an-title').textContent = list.map(function (x) { return pick(x.c.name); }).join(' · ');
    $('an-sub').textContent = tr('an.sub', { a: fdate(V.r[0]), b: fdate(V.r[1]), n: nf(n, 0) }) + (list.length === 1 && em === 'value' ? ' · ' + pick(list[0].c.u) : '');
    host.innerHTML = ''; A.charts = [];
    var base = { lang: lang, date: function (d) { return fdate(d); }, empty: tr('an.err') };
    function series(x) { var a = [{ label: pick(x.c.name), color: x.color, s: x.s, width: x.color === COLORS[0] ? 2 : 1.6 }]; if (x.ma && x.ma.length) a.push({ label: 'MM' + x.maw, color: x.color, s: x.ma, dash: '5 4', width: 1.2, opacity: .8, noTip: true }); return a; }
    if (em === 'multi') {
      list.forEach(function (x) {
        var box = document.createElement('div'); box.className = 'chart'; box.innerHTML = '<p class="ttl">' + esc(pick(x.c.name)) + ' · ' + esc(pick(x.c.u)) + '</p>'; host.appendChild(box);
        var inner = document.createElement('div'); inner.style.position = 'relative'; box.appendChild(inner);
        A.charts.push(C.lineChart(inner, Object.assign({}, base, { series: series(x), fmt: fmtFor('value', [x]), height: 200, zero: x.c.kind === 'rate' })));
      });
      notes.push(tr('an.n.mix'));
    } else {
      var box = document.createElement('div'); box.className = 'chart'; host.appendChild(box);
      var ss = []; list.forEach(function (x) { ss = ss.concat(series(x)); });
      A.charts.push(C.lineChart(box, Object.assign({}, base, { series: ss, fmt: fmtFor(em, list), ref: em === 'b100' ? 100 : em === 'cum' ? 0 : null, zero: em === 'cum' || list[0].c.kind === 'rate' })));
      if (em === 'b100') notes.push(tr('an.n.b100'));
      if (em === 'cum') notes.push(tr('an.n.cum'));
    }
    if (A.ma) notes.push(list.map(function (x) { return tr('an.n.ma', { n: x.maw }); }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(' '));
    if (list.some(function (x) { return x.c.hist; })) notes.push(tr('an.n.hist'));
    if (A.sel.length >= 4) notes.push(tr('an.n.max'));
    if (A.missing.length) notes.push(tr('an.missing', { y: A.missing.join(', ') }));
    if (A.own && A.own.length) notes.push(tr('an.own', { y: A.own.join(', ') }));
    if (!n) notes.unshift(tr('an.err'));
    var note = $('an-note'); note.textContent = notes.join(' '); note.className = 'an-note' + (!n || A.missing.length ? ' warn' : '');
    $('an-legend').innerHTML = em === 'multi' ? '' : list.map(function (x) { return '<span><i style="background:' + x.color + '"></i>' + esc(pick(x.c.name)) + '</span>' + (x.ma ? '<span class="ma"><i style="border-color:' + x.color + '"></i>MM' + x.maw + '</span>' : ''); }).join('');
    $('an-png').disabled = em === 'multi' || !n; $('an-png').title = em === 'multi' ? tr('an.n.pngmix') : '';
    $('an-csv').disabled = !n;
    $('an-stats').innerHTML = list.map(function (x) {
      var st = D.stats(x.id, x.raw), c = x.c, mo = c.freq === 'monthly';
      if (!st) return '<tr><td>' + esc(pick(c.name)) + '</td><td class="r" colspan="6">—</td></tr>';
      return '<tr><td><i style="display:inline-block;width:12px;height:2px;background:' + x.color + ';vertical-align:middle;margin-right:8px"></i>' + esc(pick(c.name)) + '</td>' +
        '<td class="r">' + fmtVal(c, st.first.v) + '<small>' + fdate(st.first.d, mo) + '</small></td><td class="r">' + fmtVal(c, st.last.v) + '<small>' + fdate(st.last.d, mo) + '</small></td>' +
        '<td class="r">' + chgHTML(st.chg) + '</td><td class="r">' + fmtVal(c, st.max.v) + '<small>' + fdate(st.max.d, mo) + '</small></td><td class="r">' + fmtVal(c, st.min.v) + '<small>' + fdate(st.min.d, mo) + '</small></td>' +
        '<td class="r">' + (st.vol != null && !c.hist ? nf(st.vol, 1) + '%' : '—') + '</td></tr>';
    }).join('');
  }
  function srcList(list) { return list.map(function (x) { return x.c.hist ? x.c.src + ' (registro MetisOps Pulse)' : x.c.src + ', vía mindicador.cl'; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join('; '); }
  function exportCSV() {
    var V = view(), dates = {}, cols = V.list;
    cols.forEach(function (x) { x.raw.forEach(function (p) { dates[p.d] = 1; }); });
    var ds = Object.keys(dates).sort(), maps = cols.map(function (x) { var m = {}; x.raw.forEach(function (p) { m[p.d] = p.v; }); return m; });
    var lines = [['fecha'].concat(cols.map(function (x) { return x.id + ' (' + pick(x.c.u) + ')'; })).join(';')].concat(ds.map(function (d) { return [d].concat(maps.map(function (m) { return m[d] != null ? String(m[d]).replace('.', ',') : ''; })).join(';'); }));
    lines.push('', '# Fuente: ' + srcList(cols), '# Elaboración: MetisOps Pulse · www.metisops.cl · descargado ' + D.today());
    download('metisops-pulse_' + A.sel.join('-') + '_' + V.r[0] + '_' + V.r[1] + '.csv', new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  }
  function exportPNG() {
    var ch = A.charts[0]; if (!ch) return;
    var V = view(), mode = { b100: ' · ' + tr('m.b100'), cum: ' · ' + tr('m.cum') }[V.em] || '';
    C.exportPNG(ch, { title: $('an-title').textContent + mode, subtitle: $('an-sub').textContent, legend: V.list.map(function (x) { return { label: pick(x.c.name), color: x.color }; }), source: tr('png.src', { s: srcList(V.list) }), logo: '../logo-mark-96.png' },
      function (b) { download('metisops-pulse_' + A.sel.join('-') + '_' + V.r[0] + '_' + V.r[1] + '.png', b); });
  }

  // ---------------- Globo ----------------
  function initGlobe() {
    var cv = $('globe'), btn = $('globe-btn'); if (!cv || !window.PulseGlobe) return;
    var small = Math.min(screen.width, screen.height) < 700;
    var g = new window.PulseGlobe(cv, {
      src: 'data/tierra-' + (small ? '2048' : '4096') + '.png', bg: '#F5EFE4',
      onstate: function (paused, still) {
        if (still) { btn.style.display = 'none'; return; }
        btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
        var sp = btn.querySelector('span'); sp.setAttribute('data-i18n', paused ? 'hero.play' : 'hero.pause'); sp.textContent = tr(paused ? 'hero.play' : 'hero.pause');
        btn.querySelector('svg').innerHTML = paused ? '<path d="M2 1 L9 5 L2 9 Z" fill="currentColor"/>' : '<rect x="1" y="1" width="3" height="8" fill="currentColor"/><rect x="6" y="1" width="3" height="8" fill="currentColor"/>';
      }
    });
    btn.addEventListener('click', function () { g.toggle(); });
  }

  function renderAll() {
    renderEdition(); renderSections(); renderMonitor(); renderFront(); renderSideKpis(); renderFeatured(); renderOverlay();
    renderKpis(); renderTables(); renderImpact(); renderReports(); renderWorld();
    if (A.data && Object.keys(A.data).length) { buildControls(); drawAnalytics(); }
  }

  // ---------------- Inicio ----------------
  initLang(); initSecnav(); initGlobe(); wireControls();
  setLang(lang, false);
  var q = '?d=' + D.today();
  D.fetchJSON('../data.json' + q, 8000).then(function (j) { data = j; }).catch(function () {}).then(function () {
    return D.histAll().then(function (h) { hjson = h || {}; });
  }).then(function () { renderAll(); });
  D.fetchJSON('data/mercados.json' + q, 8000).then(function (j) { mercados = j; renderMonitor(); }).catch(function () {});
  D.fetchJSON('reportes/index.json' + q, 8000).then(function (j) { reports = j; renderReports(); }).catch(function () { renderReports(); });
  loadKpis();
  runAnalytics();
})();
