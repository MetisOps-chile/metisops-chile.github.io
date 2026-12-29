#!/usr/bin/env python3
"""Prepare dated, data-driven report inputs. No generated quotes, claims or forecasts."""
import datetime as dt
import json
import pathlib
import sys
from zoneinfo import ZoneInfo

ROOT=pathlib.Path(__file__).resolve().parents[2]
D=json.loads((ROOT/'data.json').read_text(encoding='utf-8'))
H=json.loads((ROOT/'pulse/data/historial.json').read_text(encoding='utf-8'))['series']
I=json.loads((ROOT/'pulse/reportes/index.json').read_text(encoding='utf-8'))
today=dt.datetime.now(ZoneInfo('America/Santiago')).date()
cut=dt.datetime.now(ZoneInfo('America/Santiago')).isoformat(timespec='seconds')
labels={
'es':{'daily':'Monitor económico y operativo','sub':'Últimos registros disponibles al corte de esta edición. Cada observación conserva su fecha y fuente. Los datos rezagados no son cotizaciones en vivo.','weekly':'Balance de indicadores de la última semana completa','balance':['El informe compara las últimas observaciones disponibles antes de cada corte. Los feriados y los rezagos de publicación pueden impedir que exista un dato nuevo en la fecha de cierre.','Las materias primas, monedas y variables macroeconómicas tienen calendarios distintos. Las fechas de cada registro permiten distinguir una observación nueva de una serie sin actualización.'],'imp':[['Transporte y logística','Revisar las fórmulas de reajuste y el calendario de renovación de contratos con los últimos registros de combustibles, tipo de cambio y fletes.'],['Operaciones industriales','Contrastar las cotizaciones publicadas con los supuestos presupuestarios. No usar automáticamente un dato rezagado para una decisión de compra.'],['Financiamiento','Evaluar sensibilidad a tasas y monedas según la exposición efectiva y los plazos de cada contrato.']],'risk':['La demora de una fuente limita la comparación temporal.','Una variación entre observaciones distantes no equivale a un retorno diario.'],'opp':['Verificar fuentes y renegociar con evidencia fechada.','Utilizar escenarios de sensibilidad en decisiones operativas.'],'agenda':['Próximas publicaciones','Consultar calendarios oficiales del BCCh, INE y proveedores antes de adoptar decisiones.'],'note':'Edición automática de seguimiento basada en datos y noticias atribuidos en la plataforma. No reemplaza un análisis editorial ni una recomendación de inversión. Fechas de observación independientes del corte.'},
'en':{'daily':'Economic and operations monitor','sub':'Latest available observations at the report cutoff. Each observation retains its date and source. Delayed figures are not live quotes.','weekly':'Indicator review of the last complete week','balance':['The report compares the latest available observations at each cutoff. Holidays and publication delays can mean there is no new observation on the closing date.','Commodities, currencies and macroeconomic indicators follow different schedules. Individual observation dates distinguish new records from unchanged series.'],'imp':[['Transport and logistics','Review adjustment formulas and contract renewal schedules against recent fuel, currency and freight observations.'],['Industrial operations','Compare published prices with budget assumptions. Do not automatically use a delayed figure for purchasing decisions.'],['Financing','Assess currency and rate sensitivity in relation to actual exposures and contract terms.']],'risk':['Source delays limit comparisons across time.','A change between distant observations is not a daily return.'],'opp':['Verify sources and renegotiate using dated evidence.','Apply sensitivity scenarios to operational decisions.'],'agenda':['Upcoming releases','Check official central bank, statistics and provider calendars before making decisions.'],'note':'Automated monitoring edition based on attributed data and news on the platform. It is not an editorial opinion or investment advice. Observation dates are independent of the report cutoff.'},
'pt':{'daily':'Monitor econômico e operacional','sub':'Últimas observações disponíveis na data de corte. Cada dado conserva data e fonte. Registros defasados não são cotações em tempo real.','weekly':'Balanço dos indicadores da última semana completa','balance':['O relatório compara as últimas observações disponíveis em cada corte. Feriados e atrasos de publicação podem impedir um novo registro na data de encerramento.','Commodities, moedas e indicadores macroeconômicos seguem calendários distintos. As datas individuais distinguem registros novos de séries sem atualização.'],'imp':[['Transporte e logística','Revisar fórmulas de reajuste e calendários de renovação de contratos com os registros de combustíveis, câmbio e fretes.'],['Operações industriais','Comparar preços publicados com premissas orçamentárias. Não usar automaticamente um dado defasado para compras.'],['Financiamento','Avaliar sensibilidade a câmbio e juros conforme exposição e prazo dos contratos.']],'risk':['Atrasos das fontes limitam as comparações temporais.','A variação entre observações distantes não equivale a um retorno diário.'],'opp':['Verificar fontes e renegociar com evidências datadas.','Aplicar cenários de sensibilidade em decisões operacionais.'],'agenda':['Próximas publicações','Consultar calendários oficiais do banco central, instituto de estatística e provedores.'],'note':'Edição automática de monitoramento com dados e notícias atribuídos na plataforma. Não substitui análise editorial nem recomendação de investimento. As datas dos dados são independentes do corte.'}}
def pick(o,l): return o.get(l) or o.get('es') or o.get('en') or ''
def prior(k,day):
    items=[p for p in H.get(k,[]) if p[0]<=str(day)]
    return max(items,key=lambda p:p[0]) if items else None
def write(code,l,obj):
    suffix='' if l=='es' else '.'+l
    p=ROOT/'pulse/reportes/textos'/f'{code}{suffix}.json'
    p.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def exists(code): return any(e.get('codigo')==code and all(l in e.get('idiomas',{}) for l in labels) for e in I.get('ediciones',[]))
def number(kind): return max((e.get('edicion') or 0 for e in I.get('ediciones',[]) if e.get('tipo')==kind),default=0)+1
for k in ('dolar','libra_cobre'):
    p=D['fallback'][k]
    if not (0<=(today-dt.date.fromisoformat(p['fecha'])).days<=5):
        raise SystemExit('No se publican informes automáticos: falta un dato central reciente: '+k)
daily='PD-'+today.strftime('%Y%m%d')
if not exists(daily):
    for l,v in labels.items():
        entries=sorted([n for n in D.get('prensa_mundial',[]) if not n.get('pendiente') and n.get('fecha','')<=str(today)],key=lambda n:n['fecha'],reverse=True)
        summary=[[pick(n['pais'],l),n['fecha']+' · '+pick(n['titular'],l),n['medio']] for n in entries[:5]]
        write(daily,l,{'codigo':daily,'tipo':'daily','edicion':number('daily'),'fecha':str(today),'corte':cut,'titular':v['daily'],'bajada':v['sub'],'resumen':summary,'implicancias':v['imp'],'nota_redaccion':v['note'],'automatico':True})
    print(daily)
mon=today-dt.timedelta(days=today.weekday()+7)
fri=mon+dt.timedelta(days=4)
base=mon-dt.timedelta(days=3)
yr,w,_=mon.isocalendar()
weekly=f'PW-{yr}-{w:02}'
if not exists(weekly):
    a,b=prior('dolar',base),prior('dolar',fri)
    if a and b and a[0]<b[0]:
        for l,v in labels.items():
            write(weekly,l,{'codigo':weekly,'tipo':'weekly','edicion':number('weekly'),'desde':str(mon),'hasta':str(fri),'base':str(base),'fecha':str(today),'corte':cut,'titular':v['weekly'],'balance':v['balance'],'dolar_observado':{'inicio':a[1],'fecha_inicio':a[0],'fuente_inicio':'BCCh · MetisOps Pulse','fin':b[1],'fecha_fin':b[0],'fuente_fin':'BCCh · MetisOps Pulse'},'sectorial':v['imp'],'riesgos':v['risk'],'oportunidades':v['opp'],'agenda':[v['agenda']],'nota_redaccion':v['note'],'automatico':True})
        print(weekly)
