// Portability adapter. Published page bytes and request-handling business logic
// are retained under original-sites/. Never trust incoming Sites identity headers.
import {handleRequest} from '../original-sites/worker/requests.mjs';
const owner = 'verified-admin@local.invalid';
const noStore = {'cache-control':'private, no-store', 'x-content-type-options':'nosniff'};
const adminResponse=(status,message,extra={})=>new Response(message,{status,headers:{
  ...noStore, 'content-type':'text/plain; charset=utf-8', ...extra
}});
const encoder = new TextEncoder();
async function equal(a,b){
  // Fixed-length constant-work comparison of SHA-256 digests.
  const [x,y] = await Promise.all([a,b].map(async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(s)))));
  let diff=0;
  for(let i=0;i<x.length;i++)diff|=x[i]^y[i];
  return diff===0;
}
async function authenticate(req,env){
  const password = env.ADMIN_PASSWORD;
  if (typeof password!=='string'|| password.length<32) return adminResponse(503,'Configure ADMIN_PASSWORD (32+ random characters).');
  let candidate='';
  const auth=req.headers.get('authorization')||'';
  try {
    if(auth.startsWith('Basic ') && auth.length<4096) candidate=atob(auth.slice(6));
  } catch {}
  if (!(await equal(candidate,'admin:'+password))) return adminResponse(401,'Authentification requise.',{'www-authenticate':'Basic realm="Demandes", charset="UTF-8"'});
  return null;
}
const names=['index','en','zh','tr','ar','contact','contact-en','contact-zh','contact-tr','contact-ar','prestations-et-tarifs','prestations-et-tarifs-en','prestations-et-tarifs-zh','prestations-et-tarifs-tr','prestations-et-tarifs-ar'];
const pages=new Set(names.map(n=>'/'+n));
export default {
  async fetch(req,env){
    const url=new URL(req.url);
    const path=url.pathname;
    if(path==='/demandes'||path==='/api/document'||path.startsWith('/api/')){
      if(path==='/demandes'||path==='/api/document'){
        if(url.protocol!=='https:'&&!['127.0.0.1','localhost','[::1]'].includes(url.hostname))
          return adminResponse(403,'HTTPS requis.');
        const denied=await authenticate(req,env);
        if(denied)return denied;
        // Only this successful authentication can create the internal identity.
        const h=new Headers(req.headers);
        h.delete('authorization');
        h.delete('oai-authenticated-user-email');
        h.delete('oai-authenticated-user-id');
        h.set('oai-authenticated-user-email',owner);
        h.set('oai-authenticated-user-id','cloudflare-admin');
        return handleRequest(new Request(req,{headers:h}),{DB:env.DB,BUCKET:env.BUCKET,INBOX_OWNER:owner});
      }
      return handleRequest(req,{DB:env.DB,BUCKET:env.BUCKET});
    }
    if(path==='/') url.pathname='/index.html';
    else if(pages.has(path))url.pathname=path+'.html';
    return env.ASSETS.fetch(new Request(url,req));
  }
};
