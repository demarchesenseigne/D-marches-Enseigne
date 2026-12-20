import {rates,bundles,singles,euros,contactPage,ids} from './catalogue.mjs'
const email='demarchesenseigne@gmail.com'
export function formMarkup(t,p,c,icon){
 const limits={fr:'1 photo et jusqu’à 5 documents · 20 Mo au total',en:'1 photo and up to 5 documents · 20 MB total',zh:'1 张照片和最多 5 份附件 · 总计不超过 20 MB',tr:'1 fotoğraf ve en fazla 5 belge · Toplam 20 MB',ar:'صورة واحدة و5 مستندات كحد أقصى · المجموع 20 ميغابايت'}
 const price=n=>`<bdi dir="ltr">${euros(n)} ${p.tax}</bdi>`
 const checkbox=(v,title,attr='',cost='')=>`<label class="choice"><input type="checkbox" name="project" value="${v}" ${attr}><span>${title}</span>${cost}</label>`
 const group=(i,body)=>`<details class="more" id="group-${i}"><summary>${icon(i===1?'sketch':'layers')}${t.categories[i]}<span class="selection"></span>${icon('down')}</summary>${body}</details>`
 const upload=(id,title,hint,cta)=>`<div class="upload"><h3>${title}</h3><p>${hint}</p>
 <label class="attach">${icon(id==='photo'?'camera':'clip')}${cta}<input id="${id}" type="file" accept=".jpg,.jpeg,.png,.webp,.heic,.heif${id==='docs'?',.pdf':''}" ${id==='docs'?'multiple':''}></label>
 <ul aria-live="polite"></ul></div>`
 return `<div class="wrap contact-grid">
 <aside><h1>${t.nav[4]}<em>.</em></h1>
 <p>${c.intro}</p>
 <div class="reply">${icon('reply')}<strong>${t.stats[0]}</strong></div>
 <a class="address-link" href="mailto:${email}">${icon('mail')}<span dir="ltr">${email}</span></a>
 <img class="shop-art" src="visuels/enseigne-store-devanture.svg" width="360" height="236" alt="">
 </aside>
 <div class="sheet">
 <form id="request" method="post" action="/api/demande" enctype="multipart/form-data">
 <h2>${c.title}</h2>
 <div class="person"><label>${c.name}<input name="name" autocomplete="name" maxlength="120" required pattern=".*\\S.*"></label>
 <label>${c.email}<input type="email" name="email" dir="ltr" autocomplete="email" maxlength="254" pattern=".+@.+\\..+" required></label></div>
 <label>${c.address}<input name="address" autocomplete="street-address" maxlength="300" required placeholder="${c.addressHint}" pattern=".*\\S.*"></label>
 <fieldset class="modes"><legend>${c.mode}</legend>
 <div>${p.modes.map((m,i)=>`<label class="choice"><input required type="radio" name="mode" value="${i?'depot':'plans'}"><span>${m}</span></label>`).join('')}</div>
 </fieldset>
 <fieldset class="choices"><legend>${c.services}</legend>
 <div class="primary-grid">${rates.map((_,i)=>checkbox('s'+i,t.services[i])).join('')}</div>
 <div class="facade-count" hidden><label><span></span><input type="number" min="1" max="9999" value="1"></label></div>
 ${group(1,singles.map((n,i)=>checkbox('plan-'+i,p.plans[i][0],'',price(n))).join(''))}
 ${group(2,bundles.map(({parts,price:n},i)=>checkbox('pack-'+i,parts.map(k=>t.services[k]).join(t.lang==='zh'?'＋':' + '),'data-parts="'+parts.join(',')+'"',price(n))).join(''))}
 <div class="other">${checkbox('other',c.extra)}<label hidden><span class="visually-hidden">${c.extraHint}</span><input name="other" placeholder="${c.extraHint}" maxlength="600" pattern=".*\\S.*" disabled></label></div>
 <p class="helper">${c.modeNote}</p>
 <p id="project-error" role="alert" hidden>${c.invalid}</p></fieldset>
 <fieldset class="attachments"><legend>${c.files} <small>${c.optional}</small></legend>
 <div class="upload-grid">${upload('photo',c.photo,c.photoHint,c.photoAdd)}${upload('docs',c.docs,c.docHint,c.docsAdd)}</div>
 <p class="helper">JPG, PNG, WebP, HEIC, PDF · ${limits[t.lang]}</p>
 <p id="file-error" role="alert" hidden>${c.size}</p></fieldset>
 <label>${c.notes} <small>${c.optional}</small><textarea name="message" rows="3" maxlength="2000" placeholder="${c.question}"></textarea></label>
 <p role="alert" id="api-error" hidden>${c.fail}</p>
 <div class="final"><button type="submit" class="btn yellow">${c.send}</button><p class="helper">${c.privacy}</p></div>
 </form>
 <div id="received" tabindex="-1" hidden>${icon('check')}<h2>${c.done}</h2><p>${c.reply}</p><p><strong dir="ltr"></strong></p><a class="btn clear" href="${contactPage(t.lang)}">${c.again}</a></div>
 </div></div>`
}
