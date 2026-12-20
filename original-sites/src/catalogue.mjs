// One rate card for all languages, including the home page and enquiry form.
// Prices in euros, tax included. Each row is drawings / with filing / extra façade.
export const rates = [[350,490,200],[450,590,250],[350,490,150],[350,490,0]]
export const singles = [190,190,99]
export const bundles = [
  {parts:[0,2], price:780},
  {parts:[0,1], price:880},
  {parts:[0,2,1], price:1050}
]
export const ids = ['enseigne','devanture','store','terrasse','plans','combine']
export const sections = ['dossiers','plans','combine']
export const pricePage = l => 'prestations-et-tarifs'+(l==='fr'?'':'-'+l)+'.html'
export const euros = n => String(n).replace(/(\d)(?=(\d{3})+$)/g,'$1\u202f')+'\u00a0€'
export const contactPage=l=>'contact'+(l==='fr'?'':'-'+l)+'.html'
const planArt = ['plan-facade','vue-en-plan','photomontage']
const packArt = ['enseigne-store','enseigne-devanture','enseigne-store-devanture']

export function catalogue(t,p,icon,c) {
  const taxed = n=>euros(n)+' '+p.tax
  const cost = n=>'<bdi class="amount" dir="ltr"><strong>'+euros(n)+'</strong> <small>'+p.tax+'</small></bdi>'
  const image = key=>'<img alt="" src="visuels/'+key+'.svg" width="360" height="236">'
  const bundleName = parts => parts.map(i=>t.services[i]).join(t.lang==='zh'?'＋':' + ')
  const count = n=>p.faces[+(n!==1)].replace('#',n)
  const from = n=>p.from.replace('%',taxed(n))
  const teaser = [...rates.map(r=>from(r[0])),from(Math.min(...singles)),from(Math.min(...bundles.map(b=>b.price)))]
  const choices = [
    ...rates.flatMap(([a,b,extra],i)=>[a,b].map((n,j)=>[i+'-'+j, t.services[i]+' · '+p.modes[j], [extra?count(1):'',taxed(n)].filter(Boolean).join(' · ')])),
    ...singles.map((n,i)=>['plan-'+i,p.plans[i][0],taxed(n)]),
    ...bundles.map(({parts,price},i)=>['pack-'+i,bundleName(parts),taxed(price)])
  ]
  const action=(key,filled=false)=>{
    const [,title,price]=choices.find(([id])=>id===key)
    const label=title+' · '+price
    const [type,id]=key.split('-')
    const project=type==='pack'||type==='plan'?key:'s'+type
    const text=type==='pack'?c.cta4:type==='plan'?c.cta3:filled?c.cta2:c.cta1
    const mode=filled?'depot':'plans'
    return `<a href="${contactPage(t.lang)}?projet=${project}&amp;mode=${mode}" class="btn rate-btn ${filled?'yellow':'clear'}" aria-label="${text} · ${label}">${text}</a>`
  }
  const offer = (i,j)=>`<div class="offer ${j?'managed':'basic'}">
    <h3>${p.modes[j]}</h3>
    <div class="rate" aria-live="polite">${cost(rates[i][j])}</div>
    <p>${p.who[j]}</p>
    <ul>${(j?p.filing:p.items[i]).map(item=>`<li>${icon('check')}<span>${item}</span></li>`).join('')}</ul>
    ${action(i+'-'+j,!!j)}
  </div>`
  const permit = ([a,b,extra],i)=>`<article id="${ids[i]}" class="permit" data-prices="${a},${b},${extra}" aria-labelledby="name-${i}">
    <div class="service-main">
      <div class="service-art">
        <h2 id="name-${i}">${t.services[i]}</h2>${image(ids[i])}
        <div class="quantity">${extra?`<div class="counter" role="group" aria-label="${p.counter[0]} · ${t.services[i]}">
        <button type="button" data-step="-1" aria-label="${p.counter[1]}" disabled>${icon('minus')}</button>
        <output>${count(1)}</output>
        <button type="button" data-step="1" aria-label="${p.counter[2]}">${icon('plus')}</button>
        </div><p>${p.extra.replace('%','<bdi dir="ltr">+\u00a0'+taxed(extra)+'</bdi>')}</p>`:`<p class="zone">${p.zone}</p>`}</div>
      </div>
      ${offer(i,0)}${offer(i,1)}
    </div>
    <details class="needs"><summary>${icon('papers')}${p.needTitle}${icon('plus')}</summary>
      <div><p>${p.needs[i]}</p><p><strong>${p.modes[1]}</strong> · ${p.mandate}</p></div>
    </details>
  </article>`
  const drawing = (n,i)=>`<article class="drawing">
      ${image(planArt[i])}<h3>${p.plans[i][0].replace(' – ','<br>')}</h3>
      <p>${p.plans[i][1]}</p><div class="purchase">${cost(n)}${action('plan-'+i)}</div>
  </article>`
  const pack = ({parts,price},i)=>{
    const apart=parts.reduce((sum,k)=>sum+rates[k][1],0)
    return `<article class="pack">
      ${image(packArt[i])}
      <div class="package-name"><h3>${bundleName(parts)}</h3><span>${p.saving.replace('%','<bdi dir="ltr">'+euros(apart-price)+'</bdi>')}</span></div>
      <div class="package-price"><span>${p.separate} <s dir="ltr">${taxed(apart)}</s></span>${cost(price)}</div>
      ${action('pack-'+i,true)}
    </article>`
  }
  const faq = [p.scope,...[7,8].map(i=>t.faq[i])]
  const title = t.lang==='fr'?'Prestations <span class="light">et</span> <em>Tarifs</em>':t.nav[1]
  const html=`<section class="pricing-title wrap">
    <div><h1>${title}</h1><p>${p.intro}</p></div>
    <div class="turnaround">${icon('dates')}<div><strong>${t.stats[1]}</strong><p>${p.timing}</p></div></div>
  </section>
  <div class="categories"><div class="wrap jumps" role="navigation" aria-label="${t.nav[1]}">
    ${sections.map((key,i)=>`<a href="#${key}" aria-label="${t.categories[i]}"${i===0?' aria-current="location"':''}>${icon(['folder','sketch','layers'][i])}<span>${t.categories[i]}</span><span>${p.compact[i]}</span></a>`).join('')}
  </div></div>
  <section id="dossiers" aria-label="${t.categories[0]}"><div class="wrap dossiers">${rates.map(permit).join('')}</div></section>
  <section id="plans" class="shop-section"><div class="wrap">
    <h2>${t.categories[1]}</h2><p>${p.planIntro}</p>
    <div class="drawings">${singles.map(drawing).join('')}</div>
  </div></section>
  <section id="combine" class="shop-section"><div class="wrap">
    <h2>${t.categories[2]}</h2><p>${p.packIntro}</p>
    <div class="packages">${bundles.map(pack).join('')}</div>
  </div></section>
  <section class="before"><div class="wrap faq-layout">
    <h2>${p.before}</h2><div class="questions">
      ${faq.map(([q,a])=>`<details><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('')}
      <a class="order-link" href="${t.lang==='fr'?'index':t.lang}.html#commande">${t.process}</a>
    </div></div>
  </section>`
  return {html,teaser}
}
