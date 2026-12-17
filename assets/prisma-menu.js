(()=>{
'use strict';
if(document.getElementById('mp-menu')||document.getElementById('mobileNavDialog'))return;
const shell=document.querySelector('.prisma-nav') || document.querySelector('header > .nav') || document.querySelector('header.masthead');
if(!shell)return;
const brand=shell.querySelector('.prisma-brand,.brand'),oldNav=shell.querySelector('.prisma-links,.navlinks,.universe-nav');
if(!brand||!oldNav)return;
const oldLang=shell.querySelector('.prisma-lang,.langs')||document.querySelector('.utility .langs');
const pulseRight=shell.querySelector('.rightnav'),oldApp=shell.querySelector('.global-app-link');
const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href='/assets/prisma-menu.css';document.head.append(sheet);
const texts={
es:['Abrir menú','Cerrar','Buscar secciones','Navegación','Mercados','Investigación','Análisis','Revista','Consultoría','App Android','Idioma','Contacto','No encontramos una sección.'],
en:['Open menu','Close','Find a section','Navigation','Markets','Research','Analysis','Magazine','Consulting','Android app','Language','Contact','No sections found.'],
zh:['打开菜单','关闭','搜索栏目','导航','市场','研究','分析','期刊','咨询','安卓应用','语言','联系','没有找到栏目。'],
fr:['Ouvrir le menu','Fermer','Trouver une rubrique','Navigation','Marchés','Recherche','Analyses','Magazine','Conseil','Application Android','Langue','Contact','Aucune rubrique trouvée.']
};
const labels=['Pulse','Research','Insights','Quarterly','Advisory','Mobile'];
const routes=['/pulse/','/research/es/','/#insights','/quarterly/','/advisory/','/descargar/'];
const tags=['mercado bolsa economía finance market 市场','investigación estudio industrial research 研究','análisis publicación artículos noticias 分析','revista pdf edición magazine 期刊','consultoría servicios asesoría consulting 咨询','android apk app aplicación descarga 下载'];
function locale(){const l=(document.documentElement.lang||'es').toLowerCase().split('-')[0];return texts[l]?l:'es'}
shell.classList.add('mp-shell','mp-ready');brand.classList.add('mp-original-brand');oldNav.classList.add('mp-original-nav');if(oldLang)oldLang.classList.add('mp-original-lang');if(pulseRight){pulseRight.classList.add('mp-pulse-right');brand.querySelector('b+span')?.classList.add('mp-hide-word')}if(oldApp)oldApp.classList.add('mp-old-app');if(shell.matches('.masthead'))document.querySelector('.utility')?.classList.add('mp-old-utility');
const trigger=document.createElement('button');trigger.type='button';trigger.className='mp-trigger';trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls','mp-menu');trigger.innerHTML='<span></span><span></span><span></span>';shell.prepend(trigger);
const app=document.createElement('a');app.className='mp-header-app';app.href='/descargar/';app.textContent='App';shell.append(app);
const modal=document.createElement('dialog');modal.id='mp-menu';modal.className='mp-menu';modal.setAttribute('aria-label',texts[locale()][3]);
modal.innerHTML='<div class="mp-top"><a class="mp-brand" href="/"><img src="/assets/logo.png" alt=""><span>Metis<i>Ops</i></span></a><button class="mp-close" type="button"><span></span><b aria-hidden="true">×</b></button></div><div class="mp-scroll"><form class="mp-search" role="search"><span class="mp-search-icon" aria-hidden="true"></span><input type="search" autocomplete="off"></form><nav class="mp-links"></nav><p class="mp-empty" role="status" hidden></p><div class="mp-local"></div></div><div class="mp-footer"><div class="mp-language"><span></span><div class="mp-langs"></div></div><a class="mp-contact" href="/#contacto"></a></div>';
document.body.append(modal);
const list=modal.querySelector('.mp-links'),input=modal.querySelector('input'),close=modal.querySelector('.mp-close'),empty=modal.querySelector('.mp-empty'),langs=modal.querySelector('.mp-langs'),local=modal.querySelector('.mp-local'),footer=modal.querySelector('.mp-contact');
const links=labels.map((label,i)=>{const a=document.createElement('a'),name=document.createElement('span'),brief=document.createElement('span');name.textContent=label;brief.className='mp-brief';a.append(name,brief);a.dataset.menuIndex=i;list.append(a);return a});
const existingLangs=Array.from(oldLang?.querySelectorAll('[data-prisma-lang],[data-lang]')||[]);
existingLangs.forEach(source=>{const k=source.dataset.prismaLang||source.dataset.lang,ctrl=document.createElement(source.tagName==='A'?'a':'button');ctrl.textContent=source.textContent;ctrl.dataset.locale=k;if(source.tagName==='A'){ctrl.href=source.href;ctrl.addEventListener('click',()=>{try{localStorage.setItem('metis-language',k==='fr'?'en':k)}catch{}})}else{ctrl.type='button';ctrl.addEventListener('click',()=>{source.click();render()})}langs.append(ctrl)});
function normalized(t){return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()}
function filter(){let n=0,q=normalized(input.value);links.forEach((a,i)=>{a.hidden=!!q&&!normalized(a.textContent+' '+tags[i]).includes(q);if(!a.hidden)n++});empty.hidden=n!==0}
function render(){
 const l=locale(),t=texts[l];trigger.setAttribute('aria-label',t[0]);close.firstElementChild.textContent=t[1];input.placeholder=t[2];input.setAttribute('aria-label',t[2]);modal.setAttribute('aria-label',t[3]);list.setAttribute('aria-label',t[3]);modal.querySelector('.mp-language>span').textContent=t[10];footer.textContent=t[11];empty.textContent=t[12];links.forEach((a,i)=>{a.href=i===1?({es:'/research/es/',en:'/research/',zh:'/research/zh/',fr:'/research/fr/'}[l]):routes[i];a.lastElementChild.textContent=t[4+i]});
 langs.querySelectorAll('[data-locale]').forEach(b=>b.setAttribute('aria-current',String(b.dataset.locale===l)));
 local.replaceChildren();
 if(pulseRight){[...oldNav.querySelectorAll('a[href^="#"]'),...pulseRight.querySelectorAll('a[href]')].forEach(src=>{const a=document.createElement('a');a.href=src.href;a.textContent=src.textContent;local.append(a)})}
 filter()
}
function hide(){if(modal.open)modal.close();document.body.classList.remove('mp-locked');trigger.setAttribute('aria-expanded','false')}
trigger.addEventListener('click',()=>{render();input.value='';filter();modal.showModal();document.body.classList.add('mp-locked');trigger.setAttribute('aria-expanded','true');close.focus({preventScroll:true})});
close.addEventListener('click',hide);modal.addEventListener('close',()=>{document.body.classList.remove('mp-locked');trigger.setAttribute('aria-expanded','false');if(matchMedia('(max-width:790px)').matches)trigger.focus({preventScroll:true})});modal.addEventListener('cancel',e=>{e.preventDefault();hide()});
modal.addEventListener('click',e=>{if(e.target.closest('a'))hide()});
input.addEventListener('input',filter);modal.querySelector('form').addEventListener('submit',e=>{e.preventDefault();links.find(a=>!a.hidden)?.click()});
matchMedia('(max-width:790px)').addEventListener('change',e=>{if(!e.matches)hide()});
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});render()
})();
