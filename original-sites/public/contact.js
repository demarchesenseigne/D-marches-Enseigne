'use strict';
(()=>{
const {c,services,counter}=JSON.parse(one('#data').textContent)
const form=one('#request'), modes=form.elements.mode, extra=form.elements.other
const projects=all('[name=project]'), packages=projects.filter(i=>i.dataset.parts)
const find=v=>projects.find(el=>el.value===v)
const params=new URLSearchParams(location.search)
const route=params.get('projet')||''
const initial=find(route)
const quantity=one('.facade-count input')
const multi=Number(params.get('facades'))
if(/^s[012]$/.test(route)&&Number.isInteger(multi)&&multi>1&&multi<10000){
  quantity.value=multi
  quantity.name='faces-'+route
  one('.facade-count span').textContent=services[Number(route[1])]+' · '+counter[0]
}
function update(changed){
  let selected=packages.find(x=>x.checked)
  if(changed?.dataset.parts && changed.checked){
    packages.forEach(el=>{el.checked=el===changed})
    selected=changed
  }
  if(changed===modes[0]&&selected){
    selected.dataset.parts.split(',').forEach(i=>{find('s'+i).checked=true})
    selected.checked=false
    selected=null
  }
  projects.forEach(el=>{
    const included=selected?.dataset.parts.split(',').some(i=>'s'+i===el.value)
    if(included)el.checked=false
    el.disabled=!!included
  })
  const chosen=projects.filter(x=>x.checked)
  const justDrawings=chosen.length>0&&chosen.every(i=>i.value.startsWith('plan-'))
  modes[1].disabled=justDrawings
  if(justDrawings)modes.value='plans'
  if(selected)modes.value='depot'
  const other=find('other').checked
  extra.disabled=!other;extra.required=other;extra.closest('label').hidden=!other
  if(other&&changed===find('other'))extra.focus()
  one('#project-error').hidden=true
  quantity.disabled=!(quantity.name && initial?.checked)
  quantity.closest('div').hidden=quantity.disabled
  for(const g of all('.more')){
    const checked=all('input:checked',g)
    one('.selection',g).textContent=checked.length||''
    if(!changed&&checked.length)g.open=true
  }
  // Language links carry the selection only. Contact details and files never enter URLs.
  const query=new URLSearchParams()
  chosen.forEach(i=>query.append('projet',i.value))
  if(modes.value)query.set('mode',modes.value)
  if(!quantity.disabled){query.delete('projet');query.append('projet',route);chosen.filter(i=>i!==initial).forEach(i=>query.append('projet',i.value));query.set('facades',quantity.value)}
  all('#langs a').forEach(a=>a.search=query.toString())
}
for(const v of params.getAll('projet'))if(find(v))find(v).checked=true
if(params.get('mode')==='depot'||params.get('mode')==='plans')modes.value=params.get('mode')
for(const x of [...projects,...modes,quantity])x.addEventListener('change',()=>update(x))
update()
const files={photo:[],docs:[]}
const error=one('#file-error')
function draw(kind){
 const ul=one('ul',one('#'+kind).closest('.upload'))
 ul.replaceChildren()
 files[kind].forEach((file,n)=>{
   const li=document.createElement('li'), remove=document.createElement('button'), title=document.createElement('span')
   title.textContent=file.name
   remove.type='button';remove.textContent='×';remove.setAttribute('aria-label',c.remove+' '+file.name)
   remove.onclick=()=>{files[kind].splice(n,1);draw(kind);error.hidden=true;one('#'+kind).focus()}
   li.append(title,remove);ul.append(li)
 })
}
for(const kind of ['photo','docs']){
 const el=one('#'+kind)
 el.addEventListener('change',()=>{
   const added=Array.from(el.files)
   if(!added.length)return
   el.value=''
   const next=kind==='docs'?[...files.docs,...added]:added
   const other=kind==='docs'?files.photo:files.docs
   const bad=next.some(file=>!file.size||!(/\.(jpe?g|png|heic|heif|webp)$/i.test(file.name)||kind==='docs'&&/\.pdf$/i.test(file.name)))
   if(bad||next.length>(kind==='docs'?5:1)||[...next,...other].reduce((n,f)=>n+f.size,0)>20971520){
     error.hidden=false;return
   }
   error.hidden=true;files[kind]=next;draw(kind)
 })
}
const send=one('button[type=submit]',form)
form.addEventListener('submit',async e=>{
 e.preventDefault()
 if(send.disabled)return
 if(!projects.some(el=>el.checked)){
   one('#project-error').hidden=false;projects[0].focus();return
 }
 const payload=new FormData(form)
 for(const [k,list] of Object.entries(files))for(const f of list)payload.append(k,f,f.name)
 one('#api-error').hidden=error.hidden=true
 send.disabled=true;send.textContent=c.sending
 form.inert=true
 try{
   const res=await fetch('/api/demande',{method:'POST',headers:{'X-Demande':'1'},body:payload})
   if(res.status===413||(res.status===400&&(files.docs.length||files.photo.length))){error.hidden=false;error.scrollIntoView({block:'center'});return}
   const data=await res.json()
   if(!res.ok||!data.ok||!data.reference)throw Error()
   const received=one('#received')
   one('strong',received).textContent='N° '+data.reference
   form.reset();files.docs=[];files.photo=[]
   draw('photo');draw('docs')
   form.hidden=true;received.hidden=false;received.focus({preventScroll:true})
   received.scrollIntoView({block:'center'})
 }catch{one('#api-error').hidden=false}
 finally{send.disabled=false;send.textContent=c.send;form.inert=false}
})
})()
