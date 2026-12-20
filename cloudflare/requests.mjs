import {rates,bundles,singles} from '../original-sites/src/catalogue.mjs'
import lang from '../original-sites/src/fr.mjs'
import fr from '../original-sites/src/pricing-fr.mjs'
const headers={'cache-control':'private, no-store','x-content-type-options':'nosniff'}
const json=(data,status=200)=>Response.json(data,{headers,status})
const fail=(status)=>json({ok:false},status)
function requireInput(ok){if(!ok)throw new TypeError('form')}
const max=20*1024*1024
async function detect(file,isPhoto){
  requireInput(file.size>0 && file.size<=max)
  const b=new Uint8Array(await file.slice(0,40).arrayBuffer())
  const s=String.fromCharCode(...b)
  const type=s.startsWith('\xff\xd8\xff')?'jpg':s.startsWith('\x89PNG\r\n\x1a\n')?'png':
    /^RIFF[\s\S]{4}WEBP/.test(s)?'webp':/^....ftyp(heic|heix|hevc|hevx|mif1|msf1)/s.test(s)?'heic':
    (!isPhoto&&s.startsWith('%PDF-'))?'pdf':null
  requireInput(type)
  return type
}
async function submit(req,env){
  const origin=req.headers.get('origin')
  if((origin&&origin!==new URL(req.url).origin)||req.headers.get('x-demande')!=='1')return fail(403)
  if(Number(req.headers.get('content-length'))>max+100000)return fail(413)
  let files=[],row
  const id=crypto.randomUUID()
  try{
    const f=await req.formData()
    const field=(k,len,required=true)=>{
      const v=f.get(k)??''
      requireInput(typeof v==='string' && v.length<=len && (!required||v.trim()))
      return v.trim()
    }
    const name=field('name',120),email=field('email',254),address=field('address',300)
    requireInput(/^[^\s@<>,;\x00-\x1f\x7f]+@[^\s@<>,;\x00-\x1f\x7f]+\.[^\s@<>,;\x00-\x1f\x7f]+$/.test(email))
    const mode=field('mode',8)
    requireInput(['plans','depot'].includes(mode))
    const keys=[...new Set(f.getAll('project'))]
    requireInput(keys.length && keys.length<=10)
    const packages=keys.filter(k=>/^pack-[012]$/.test(k))
    requireInput(packages.length<=1 && (!packages.length||mode==='depot'))
    const pack=packages.length?bundles[Number(packages[0].at(-1))]:null
    const selections=keys.map(k=>{
      if(k==='other')return 'Autre demande'
      if(/^plan-[012]$/.test(k))return fr.plans[+k.at(-1)][0]+' · '+singles[+k.at(-1)]+' € TTC'
      if(k===packages[0])return pack.parts.map(i=>lang.services[i]).join(' + ')+' · '+pack.price+' € TTC'
      requireInput(/^s[0-3]$/.test(k))
      const i=+k[1]
      requireInput(!pack?.parts.includes(i))
      const n=Number(f.get('faces-'+k)||1)
      requireInput(Number.isSafeInteger(n)&&n>=1&&n<10000)
      const [a,b,x]=rates[i]
      return lang.services[i]+(x?' · '+fr.faces[+(n!==1)].replace('#',n):'')+' · '+((mode==='depot'?b:a)+(n-1)*x)+' € TTC'
    })
    requireInput(mode==='plans'||keys.some(k=>!k.startsWith('plan-')))
    const extra=keys.includes('other')?field('other',600):''
    const photo=f.getAll('photo'),docs=f.getAll('docs')
    requireInput(photo.length<=1&&docs.length<=5)
    let size=0
    for(const file of [...photo,...docs]){
      size+=file.size
      requireInput(size<=max)
      const type=await detect(file,photo.includes(file))
      const title=file.name.replace(/[^\p{L}\p{N} _.-]/gu,'_').slice(0,110)
      files.push({file,type,title,photo:photo.includes(file)})
    }
    row=[id,Date.now(),name,email,address,fr.modes[+(mode==='depot')],selections.join('\n'),extra,field('message',2000,false),JSON.stringify(files.map(({file,...info})=>info))]
  }catch{return fail(400)}
  const uploaded=[]
  try{
    for(const [i,item] of files.entries()){
      const key=id+'/'+i
      await env.BUCKET.put(key,await item.file.arrayBuffer())
      uploaded.push(key)
    }
    const result=await env.DB.prepare('INSERT INTO demandes(id,created,nom,email,adresse,formule,prestations,autre,message,fichiers) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(...row).run()
    if(!result.success)throw new Error()
  }catch{
    if(uploaded.length)await env.BUCKET.delete(uploaded).catch(()=>{})
    return fail(503)
  }
  // Keep notification failures outside the upload rollback boundary.
  try{ await env.notify?.(row) }catch{ console.error("notification_schedule_failed",id.slice(0,8)) }
  return json({ok:true,reference:id.slice(0,8).toUpperCase()},201)
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
async function inbox(req,env){
 const url=new URL(req.url)
 const email=req.headers.get('oai-authenticated-user-email')
 if(!email||!env.INBOX_OWNER||email.toLowerCase()!==env.INBOX_OWNER.toLowerCase()||!req.headers.get('oai-authenticated-user-id'))return fail(403)
 if(url.pathname==='/api/document'){
   const id=url.searchParams.get('id'),index=url.searchParams.get('n')
   if(!/^[a-f0-9-]{36}$/.test(id)||! /^[0-5]$/.test(index))return fail(404)
   const record=await env.DB.prepare('SELECT fichiers FROM demandes WHERE id=?').bind(id).first()
   const file=record&&JSON.parse(record.fichiers)[Number(index)]
   if(!file)return fail(404)
   const obj=await env.BUCKET.get(id+'/'+index)
   if(!obj)return fail(404)
   return new Response(obj.body,{headers:{...headers,'Content-Type':'application/octet-stream','Content-Disposition':'attachment; filename="dossier-'+index+'.'+file.type+'"','Content-Security-Policy':"sandbox; default-src 'none'"}})
 }
 const page=Math.max(0,parseInt(url.searchParams.get('page'),10)||0)
 const {results}=await env.DB.prepare('SELECT * FROM demandes ORDER BY created DESC LIMIT 26 OFFSET ?').bind(page*25).all()
 const html=`<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Demandes · Démarches Enseigne</title><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/contact.css">
 <main class="inbox"><a href="/">Démarches Enseigne</a><h1>Demandes reçues</h1>
 ${results.length?'':'<p>Aucune demande pour le moment.</p>'}
 ${results.slice(0,25).map(r=>`<article><p>${new Date(r.created).toLocaleString('fr-FR',{timeZone:'Europe/Paris'})} · ${r.id.slice(0,8).toUpperCase()}</p><h3>${esc(r.nom)}</h3><a href="mailto:${encodeURIComponent(r.email).replace('%40','@')}">${esc(r.email)}</a><p>${esc(r.adresse)}</p><b>${esc(r.formule)}</b><p>${esc(r.prestations)}</p><p>${esc(r.autre)}</p><p>${esc(r.message)}</p>
 ${JSON.parse(r.fichiers).map((f,n)=>`<a href="/api/document?id=${r.id}&amp;n=${n}">${f.photo?'Photo':'Document'} · ${esc(f.title)}</a><br>`).join('')}</article>`).join('')}
 ${page?`<a href="?page=${page-1}">Plus récentes</a> `:''}${results.length>25?`<a href="?page=${page+1}">Plus anciennes</a>`:''}</main></html>`
 return new Response(html,{headers:{...headers,'Content-Type':'text/html;charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'self'; font-src 'self'; frame-ancestors 'none'"}})
}
export async function handleRequest(req,env){
 const {pathname}=new URL(req.url)
 if(pathname==='/api/demande'&&req.method==='POST')return submit(req,env)
 if(['/demandes','/api/document'].includes(pathname)&&req.method==='GET')return inbox(req,env)
 return fail(404)
}
