// Test the Wrangler-bundled Worker in a fresh local Cloudflare runtime.
// All records and objects are synthetic/local. No external account is contacted.
import {Miniflare} from 'miniflare';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const password=crypto.randomUUID()+crypto.randomUUID();
const headers={authorization:'Basic '+btoa('admin:'+password)};
const scriptPath=resolve(process.argv[2]||'.wrangler/dry-run/worker.js');
const mf=new Miniflare({
 modules:true,script:(await readFile(scriptPath,'utf8')).replace(/\/\/# sourceMappingURL=.*$/m,''),compatibilityDate:'2026-05-15',
 bindings:{ADMIN_PASSWORD:password},d1Databases:['DB'],r2Buckets:['BUCKET'],
 serviceBindings:{ASSETS:async req=>{
  const name=new URL(req.url).pathname;
  try {return new Response(await readFile(resolve('web','.'+name)));}catch{return new Response('Not found',{status:404})}
 }}
});
try{
 const db=await mf.getD1Database('DB');
 await db.exec((await readFile('original-sites/drizzle/0000_dapper_ares.sql','utf8')).replace(/\n/g,' '));
 const request=(path,init)=>mf.dispatchFetch('http://localhost'+path,init);
 const page=await request('/contact.html?projet=pack-0&mode=depot');
 assert.equal(page.status,200);
 assert.equal(await page.text(),await readFile('original-sites/src/contact.html','utf8'));
 const photo=await readFile('original-sites/public/visuels/cafe-bleu.webp');
 const form=new FormData();
 for(const [k,v] of Object.entries({name:'Runtime test',email:'qa@example.test',address:'12 rue Exemple, Paris',project:'pack-0',mode:'depot'}))form.set(k,v);
 form.append('photo',new Blob([photo],{type:'image/webp'}),'test.webp');
 const encoded=new Request('http://localhost/api/demande',{method:'POST',body:form});
 const result=await request('/api/demande',{method:'POST',headers:{'X-Demande':'1','Content-Type':encoded.headers.get('Content-Type')},body:Buffer.from(await encoded.arrayBuffer())});
 assert.equal(result.status,201,await result.clone().text());
 const row=await db.prepare('SELECT * FROM demandes').first();
 assert.match(row.prestations,/780 € TTC/);
 assert.equal(JSON.parse(row.fichiers).length,1);
 const r2=await mf.getR2Bucket('BUCKET');
 const saved=await r2.get(row.id+'/0');
 assert.deepEqual(Buffer.from(await saved.arrayBuffer()),photo);
 assert.equal((await request('/demandes',{headers:{'oai-authenticated-user-id':'forged','oai-authenticated-user-email':'verified-admin@local.invalid'}})).status,401);
 const inbox=await request('/demandes',{headers});
 assert.equal(inbox.status,200);
 assert.match(await inbox.text(),/780 € TTC/);
 const file=await request('/api/document?id='+row.id+'&n=0',{headers});
 assert.equal(file.status,200);
 assert.deepEqual(Buffer.from(await file.arrayBuffer()),photo);
 console.log('Local workerd runtime passed: HTML, D1 migration and insertion, R2 upload/download, admin auth and spoof rejection.');
}finally{await mf.dispose()}
