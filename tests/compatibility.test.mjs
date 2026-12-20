import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {DatabaseSync} from 'node:sqlite';
import worker from '../cloudflare/worker.mjs';

const root=new URL('../',import.meta.url);
const content=path=>readFile(new URL(path,root));
const password=crypto.randomUUID()+crypto.randomUUID();
const headers={authorization:'Basic '+btoa('admin:'+password)};
const URLbase='https://migration.example.test';
const files=new Map();
const sql=new DatabaseSync(':memory:');
sql.exec((await content('original-sites/drizzle/0000_dapper_ares.sql')).toString());
const env={
 DB:{prepare(query){const stmt=sql.prepare(query);return {bind(...args){return{
  run:async()=>({success:stmt.run(...args).changes===1}),
  first:async()=>stmt.get(...args),
  all:async()=>({results:stmt.all(...args)})
 }}}}},
 BUCKET:{put:async(k,v)=>files.set(k,v),get:async k=>files.has(k)?{body:files.get(k)}:null,delete:async keys=>keys.forEach(k=>files.delete(k))},
 ASSETS:{async fetch(req){
  try{return new Response(await content('web'+new URL(req.url).pathname))}catch{return new Response('Not found',{status:404})}
 }},
 ADMIN_PASSWORD:password
};
const request=(path,init={},bindings=env)=>worker.fetch(new Request(URLbase+path,init),bindings);
function payload(){
 const data=new FormData();
 for(const [k,v] of Object.entries({name:'Migration test',email:'qa@example.test',address:'12 rue Exemple, 75001 Paris',mode:'depot',project:'pack-1',message:'Test <b>HTML</b>'}))data.set(k,v);
 return data;
}
const post=(body,extra={})=>request('/api/demande',{method:'POST',headers:{origin:URLbase,'x-demande':'1',...extra},body});
test('all 15 pages served byte-identical; extensionless aliases and homepage work',async()=>{
 const names=(await readdir(new URL('original-sites/src/',root))).filter(x=>x.endsWith('.html'));
 assert.equal(names.length,15);
 for(const n of names){
   const expected=await content('original-sites/src/'+n);
   for(const path of ['/'+n,'/'+n.replace(/\.html$/,'')]){
     const r=await request(path);assert.equal(r.status,200);assert.deepEqual(Buffer.from(await r.arrayBuffer()),expected);
   }
 }
 assert.deepEqual(Buffer.from(await (await request('/')).arrayBuffer()),await content('original-sites/src/index.html'));
});
test('public assets byte-identical',async()=>{
 for(const dir of ['','fonts/','visuels/']){
  for(const entry of await readdir(new URL('original-sites/public/'+dir,root),{withFileTypes:true})){
   if(!entry.isFile())continue;
   const path=dir+entry.name;
   assert.deepEqual(Buffer.from(await (await request('/'+path)).arrayBuffer()),await content('original-sites/public/'+path));
  }
 }
});
test('admin endpoints refuse absent, invalid, spoofed identity, and unconfigured credentials',async()=>{
 for(const path of ['/demandes','/api/document?id=unknown&n=0']){
  for(const h of [{},{authorization:'Basic Zm9v'},{'oai-authenticated-user-id':'forged','oai-authenticated-user-email':'verified-admin@local.invalid'}])
    assert.equal((await request(path,{headers:h})).status,401);
  assert.equal((await request(path,{headers}, {...env,ADMIN_PASSWORD:undefined})).status,503);
 }
});
test('form stores valid real fixture image and synthetic PDF, HTML escaped, owner retrieves both',async()=>{
 const data=payload();
 const photo=await content('original-sites/public/visuels/cafe-bleu.webp');
 const pdf=Buffer.from('%PDF-1.4\n% synthetic format fixture\n%%EOF');
 data.append('photo',new Blob([photo],{type:'image/webp'}),'current.webp');
 data.append('docs',new Blob([pdf],{type:'application/pdf'}),'plan.pdf');
 const result=await post(data);
 assert.equal(result.status,201);
 assert.equal((await result.json()).ok,true);
 const row=sql.prepare('SELECT * FROM demandes').get();
 assert.match(row.prestations,/880 € TTC/);
 assert.equal(JSON.parse(row.fichiers).length,2);
 const inbox=await request('/demandes',{headers});
 assert.equal(inbox.status,200);
 assert.equal(inbox.headers.get('cache-control'),'private, no-store');
 const html=await inbox.text();assert.match(html,/Test &lt;b&gt;HTML&lt;\/b&gt;/);
 for(const [n,bytes] of [photo,pdf].entries()){
  const path='/api/document?id='+row.id+'&n='+n;
  assert.equal((await request(path)).status,401);
  const r=await request(path,{headers});assert.equal(r.status,200);
  assert.deepEqual(Buffer.from(await r.arrayBuffer()),bytes);
  assert.match(r.headers.get('content-disposition'),/^attachment;/);
 }
});
test('invalid file type and cross-origin request rejected; no extra record',async()=>{
 const invalid=payload();invalid.append('photo',new Blob(['not an image']),'fake.png');
 assert.equal((await post(invalid)).status,400);
 assert.equal((await post(payload(),{origin:'https://another.example.test'})).status,403);
 assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM demandes').get().n,1);
});

test('notification follows storage, retries with same key and preserves data on rejection',async t=>{
 const calls=[], logs=[];
 t.mock.method(console,'error',(...args)=>logs.push(args));
 t.mock.method(globalThis,'fetch',async(url,init)=>{
   calls.push({url,...init});
   return new Response(null,{status:[503,200,401][calls.length-1]});
 });
 const submit=async(bindings)=>{
   const data=payload();
   data.append('docs',new File(['%PDF-1.4'],'plan.pdf'));
   const pending=[];
   const res=await worker.fetch(new Request(URLbase+'/api/demande',{
     method:'POST',headers:{origin:URLbase,'x-demande':'1'},body:data
   }),bindings,{waitUntil:task=>pending.push(task)});
   await Promise.all(pending);
   return res;
 };
 const bindings={...env,RESEND_API_KEY:crypto.randomUUID()};
 for(const count of [2,3]){
   const res=await submit(bindings);
   assert.equal(res.status,201);
   const {reference}=await res.json();
   assert.equal(calls.length,count);
   const call=calls.at(-1);
   assert.equal(call.url,'https://api.resend.com/emails');
   assert.equal(call.redirect,'manual');
   const body=JSON.parse(call.body);
   assert.equal(body.reply_to,'qa@example.test');
   assert.deepEqual(body.to,['demarchesenseigne@gmail.com']);
   const row=sql.prepare('SELECT * FROM demandes WHERE upper(substr(id,1,8))=?').get(reference);
   assert.ok(files.has(row.id+'/0'));
   assert.equal(call.headers['Idempotency-Key'],'demande/'+row.id);
   for(const value of [reference,row.nom,row.email,row.adresse,row.prestations,row.message,row.id+'/0','plan.pdf','https://demarchesenseigne.fr/demandes'])assert.ok(body.text.includes(value));
 }
 assert.deepEqual(calls[0].headers,calls[1].headers);
 assert.equal(calls[0].body,calls[1].body);
 assert.equal(logs.length,1);
 assert.equal(logs[0][1].reason,401);
 assert.ok(!JSON.stringify(logs).includes(bindings.RESEND_API_KEY));
 assert.equal((await submit({...bindings,DB:{}})).status,503);
 assert.equal(calls.length,3);
});
