import {localCopy} from './contact-copy.mjs'
import {formMarkup} from './contact.mjs'
import {catalogue, contactPage, ids, sections, pricePage, rates, euros} from './catalogue.mjs'
import './art.mjs'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../public/',import.meta.url)))
const paths={
 camera:'<path d="M3 6h4l2-3h6l2 3h4q1 0 1 1v12q0 1-1 1H3q-1 0-1-1V7q0-1 1-1Z"/><circle cx="12" cy="13" r="4"/>',
 clip:'<path d="M20 11 11 20a6 6 0 0 1-8-8L13 2a4 4 0 0 1 6 6L9 18a2 2 0 0 1-3-3l10-10"/>',
 minus:'<path d="M4 12h16"/>',
 layers:'<path d="M2 7 12 2l10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5"/>',
 reply:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2.5"/>',
 dates:'<rect x="2.5" y="5" width="19" height="16" rx="2.2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 2.5 2.5L16 13"/>',
 folder:'<path d="M3 7V5a1 1 0 0 1 1-1h5l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm.5 2h17M9 14l2 2 4-4"/>',
 support:'<path d="M4 13v-2a8 8 0 0 1 16 0v5q0 5-6 5H12"/><rect x="2" y="11" width="5" height="7" rx="2"/><rect x="17" y="11" width="5" height="7" rx="2"/>',
 brief:'<path d="M13 20H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h10l4 4v3M2 16l5-5 5 5"/><circle cx="12" cy="8" r="1"/><path d="m13 21 1-3 6-6 2 2-6 6-3 1Zm5-7 2 2"/>',
 approve:'<path d="M13 21H5V3h10l4 4v4M14 3v5h5M8 11h5m-5 4h3m2 2 3 3 6-7"/>',
 sketch:'<path d="M3 21V3l18 18H3Zm4-4v-4l4 4H7ZM12 8l5-5 3 3-5 5-4 1 1-4Zm3-3 3 3"/>',
 globe:'<circle cx="12" cy="12" r="9.75"/><ellipse cx="12" cy="12" rx="4.3" ry="9.75"/><path d="M2.5 12h19"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 mail:'<rect x="2.1" y="4.5" width="19.8" height="15" rx="2.3"/><path d="m3.3 6.2 8.7 6.7 8.7-6.7"/>',
 pen:'<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7"/><path d="m9 15 1-4L19 2l3 3-9 9-4 1Zm8-11 3 3"/>',
 doc:'<path d="M14 2H5v20h14V7ZM14 2v5h5M9 12h6m-6 4h6"/>',
 plus:'<path d="M12 4v16M4 12h16"/>', close:'<path d="m5 5 14 14m0-14L5 19"/>',
 menu:'<path d="M2 7h20M2 16h20"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 split:'<path d="m8 8-4 4 4 4m8-8 4 4-4 4"/>',
 papers:'<path d="M8 3h12v14H8zM4 7v14h12M11 8h6m-6 4h4"/>',
 submit:'<path d="m2 8 10-6 10 6ZM3 21h18M5 18h14M6 11v4m6-4v4m6-4v4"/>',
}
const icon=(key,cls='')=>`<svg aria-hidden="true" focusable="false" class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${paths[key]}</svg>`
const mark='<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><path d="M1 0h22a24 24 0 0 1 0 48H1Z" fill="#3670ff"/><path fill="#fff" d="M10 8h24l3 6.5a5 5 0 0 1-10 0 5 5 0 0 1-10 0 5 5 0 0 1-10 0ZM11 22h22v6H11ZM11 32h25v7H11Z"/><path fill="#f9d601" d="M26 33.5h8.5v4H26Z"/></svg>'
fs.writeFileSync('symbole.svg',mark)
fs.writeFileSync('favicon.svg',mark)
const logo=(txt,url)=>`<a href="${url}" class="logo" aria-label="Démarches Enseigne · ${txt}" dir="ltr">${mark.replace('<svg ','<svg aria-hidden="true" ')}<span>Démarches<br>Enseigne</span></a>`
const anchors=['accueil','prestations','commande','faq','contact']
const langList=[['fr','Français','FR'],['en','English','EN'],['zh','中文','中文'],['tr','Türkçe','TR'],['ar','العربية','AR']]
const page=l=>l==='fr'?'index.html':l+'.html'
for (const [locale,name,code] of langList){
 if(!fs.existsSync('../src/'+locale+'.mjs'))continue
 const t=(await import('./'+locale+'.mjs')).default,c=localCopy(locale)
 const serviceTitle=locale==='fr'?'Prestations <span class="light">et</span> Tarifs':t.nav[1]
 const p=(await import('./pricing-'+locale+'.mjs')).default
 t.faq[2][1]=t.faq[2][1].replace('{solo}',euros(rates[0][0])).replace('{filed}',euros(rates[0][1])).replace('{extra}',euros(rates[0][2]))
 const {html,teaser}=catalogue(t,p,icon,c)
 const pricing=pricePage(locale)
 const jump=(i)=>pricing+'#'+ids[i]
 const picture=i=>`<img width="360" height="236" src="visuels/${ids[i]}.svg" alt="">`
 const contact=contactPage(locale)
 const quote=(txt=t.cta)=>`<a class="btn yellow" href="${contact}">${icon('pen')}${txt}</a>`
 const card=i=>`<a class="service" href="${jump(i)}"><span class="picture">${picture(i)}</span><span class="card-base"><span class="label"><strong>${i<4?t.services[i]:t.shortTitles[i-4]}</strong>${i<4?'':'<span class="mini-copy">'+t.shortDescriptions[i-4]+'</span>'}<span class="home-price">${teaser[i]}</span></span><span class="plus">${icon('plus')}</span></span></a>`
 const homeMain=`<section class="hero">
<div class="intro">
<p class="kicker">${t.kicker[0]}<span>·</span>${t.kicker[1]}</p>
<h1>${t.heading.map(line=>'<span>'+line+'</span>').join(' ')}</h1>
<p class="lead">${locale==='fr'?t.intro.replace('terrasse. Nous', 'terrasse.<br class="lead-break"> Nous'):t.intro}</p>
<div class="actions">${quote()}<a class="btn clear" href="${pricing}">${t.prices}</a></div>
</div>
<figure class="elevation" dir="ltr" style="--pct:52%">
<img src="visuels/elevation.svg" alt="" width="1402" height="1122">
<img class="photo" src="visuels/cafe-bleu.webp" alt="${t.ui[6]}" width="1402" height="1122" fetchpriority="high">
<input type="range" min="0" max="100" step="0.1" value="52" aria-label="${t.compare}" title="${t.compare}">
<span class="line"><span>${icon('split')}</span></span>
</figure>
</section>
<section id="prestations" class="block">
<div class="wrap">
<h2><a href="${pricing}">${serviceTitle}</a></h2>
<div class="catalogue">
${[[0,1,2,3],[4],[5]].map((list,i)=>`<section class="service-section" aria-labelledby="cat-${i}"><h3 id="cat-${i}"><a href="${pricing}#${sections[i]}">${t.categories[i]}</a></h3><div class="panel" id="panel-${i}">${list.map(card).join('')}</div></section>`).join('')}
</div>
</div></section>
<section class="trust block"><div class="wrap">
<h2>${t.trust}</h2>
<div class="stats">${t.stats.map((label,i)=>`<div>${icon(['reply','dates','folder','support'][i])}<strong>${label}</strong></div>`).join('')}</div>
<ul class="benefits">${t.benefits.map(b=>`<li>${icon('check')}${b===t.benefits[0]?`<a href="${pricing}">${b}</a>`:b}</li>`).join('')}</ul>
</div></section>
<section id="commande" class="block"><div class="wrap">
<h2>${t.process}</h2>
<ol class="steps">${t.steps.map(([title,text],i)=>`<li><div class="stage">${icon(['brief','approve','sketch'][i])}<span dir="ltr">${i+1}</span></div><div><h3>${title}</h3><p>${i===2?text.replace(c.duration,'<strong>'+c.duration+'</strong>'):text}</p></div>${i<2?'<div aria-hidden="true" class="connector"></div>':''}</li>`).join('')}</ol>
<div class="results">${t.results.map(([title,text],i)=>`<div>${icon(i?'submit':'papers')}<div><h3><a href="${pricing}#dossiers">${title}</a></h3><p>${text}</p></div></div>`).join('')}</div>
</div></section>
<section id="faq" class="block"><div class="wrap faq-layout"><h2>${t.faqTitle}</h2><div class="questions">
${t.faq.map(([q,a],i)=>`<details name="faq"><summary>${q}${icon('plus')}</summary><p>${a}${[2,5,6].includes(i)?`<br><a href="${i===6?pricing+'#dossiers':jump(i===5?4:0)}">${i===5?t.categories[1]:t.prices}</a>`:''}${i===0?'<br><a href="https://entreprendre.service-public.gouv.fr/vosdroits/F32169" rel="noopener noreferrer" target="_blank">'+t.official+'</a>':''}</p></details>`).join('')}
</div></div></section>
`
 for(const kind of ['home','pricing','inquiry']){
 const isPricing=kind==='pricing',isContact=kind==='inquiry'
 const dest=isContact?contactPage:isPricing?pricePage:page
 const target=i=>i===1?pricing:i===4?contact:kind!=='home'?page(locale)+(i?'#'+anchors[i]:''):'#'+anchors[i]
 const menu=i=>`<a href="${target(i)}" ${i===(isContact?4:Number(isPricing))?'class="current" aria-current="page"':''}>${i===1?serviceTitle:t.nav[i]}</a>`
 const str=`<!DOCTYPE html>
<html lang="${locale}" dir="${locale==='ar'?'rtl':'ltr'}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${isContact?t.nav[4]:isPricing?t.nav[1]:t.title} · Démarches Enseigne</title>
<meta name="description" content="${isContact?c.intro:isPricing?p.intro:t.intro}">
<meta name="theme-color" content="#ffffff">
${langList.map(([l])=>'<link rel="alternate" hreflang="'+l+'" href="'+dest(l)+'">').join('\n')}
<link rel="icon" type="image/svg+xml" href="symbole.svg">
<link rel="preload" href="fonts/dm-sans-700.woff" as="font" type="font/woff" crossorigin>
<link rel="preload" href="fonts/inter-400.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="responsive.css">
<link rel="stylesheet" href="pricing.css">
<link rel="stylesheet" href="contact.css">
<script src="interaction.js" defer></script>
${isContact?'<script src="contact.js" defer></script>':''}
</head>
<body id="accueil" class="${kind}">
<a class="skip" href="#main">${t.ui[3]}</a>
<header><div class="wrap head">
${logo(t.nav[0],target(0))}
<nav id="menu" aria-label="${t.ui[0]}">${[0,1,2,3,4].map(menu).join('')}</nav>
<div class="tools">
<div class="languages" dir="ltr"><button class="locale" type="button" aria-controls="langs" aria-expanded="false" aria-label="${t.ui[1]} · ${name}">${icon("globe")}${code}${icon('down')}</button>
<div id="langs" hidden>${langList.map(([l,n])=>`<a href="${dest(l)}" lang="${l}" hreflang="${l}"${locale===l?' aria-current="page"':''}>${n}${locale===l?icon('check'):''}</a>`).join('')}</div></div>
<a class="btn black" href="${contact}">${icon('mail')}${t.nav[4]}</a>
<button id="menuBtn" aria-label="${t.ui[0]}" aria-controls="menu" aria-expanded="false">${icon('menu')}${icon('close')}</button>
</div></div></header>
<main id="main">
${isContact?formMarkup(t,p,c,icon):isPricing?html:homeMain}
${isContact?'':`<section id="contact"><div class="wrap contact">
<div><h2>${t.contact}</h2><p>${t.contactSub}</p></div>${quote(c.cta5)}</div></section>`}
</main>
<footer><div class="wrap foot">${logo(t.nav[0],target(0))}<div>${[1,2,3,4].map(menu).join('')}</div></div></footer>
<script id="data" type="application/json">${JSON.stringify({faces:p.faces,tax:p.tax,...(isContact?{c,services:t.services,counter:p.counter}: {})})}</script>
</body></html>`
 fs.writeFileSync('../src/'+dest(locale),str)
 }
}

