const cookieName='__Host-pixelstudy-access';
const lifetime=7*24*60*60*1000;
const digest=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))).map(n=>n.toString(16).padStart(2,'0')).join('');
const equal=async(a,b)=>{const x=await digest(a),y=await digest(b);let diff=0;for(let i=0;i<x.length;i++)diff|=x.charCodeAt(i)^y.charCodeAt(i);return diff===0};
const jsonAccess=(data,status=200,extra={})=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra}});
export function protectStudy(worker,lockHTML){return {async fetch(request,env,ctx){
 const url=new URL(request.url),path=url.pathname,db=env.DB;
 const mutate=request.method!=='GET'&&request.method!=='HEAD';
 if(mutate&&(request.headers.get('origin')!==url.origin||request.headers.get('sec-fetch-site')==='cross-site'))return jsonAccess({error:'This request is not allowed.'},403);
 if(path==='/api/access/login'&&request.method==='POST'){
  if(!env.PIXELSTUDY_ACCESS_PASSWORD||!db)return jsonAccess({error:'Access service is awaiting secure configuration.'},503);
  if(Number(request.headers.get('content-length')||0)>2048)return jsonAccess({error:'Request too large.'},413);
  const bucket=await digest((request.headers.get('cf-connecting-ip')||'unknown')+':'+Math.floor(Date.now()/900000));
  try{
   const allowed=await db.prepare('INSERT INTO study_access_rate(bucket,attempts,expires_at) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1 WHERE attempts<5 RETURNING attempts').bind(bucket,Date.now()+1800000).first();
   if(!allowed)return jsonAccess({error:'Too many attempts. Try again in 15 minutes.'},429,{'Retry-After':'900'});
   const raw=await request.text();if(raw.length>2048)return jsonAccess({error:'Request too large.'},413);
   let input;try{input=JSON.parse(raw)}catch{return jsonAccess({error:'Invalid request.'},400)}
   if(typeof input.password!=='string'||input.password.length>256||!await equal(input.password,env.PIXELSTUDY_ACCESS_PASSWORD))return jsonAccess({error:'Incorrect password. Try again.'},401);
   const bytes=crypto.getRandomValues(new Uint8Array(32)),token=Array.from(bytes).map(n=>n.toString(16).padStart(2,'0')).join(''),hash=await digest(token);
   const old=request.headers.get('cookie')?.match(/(?:^|;\s*)__Host-pixelstudy-access=([a-f0-9]{64})(?:;|$)/)?.[1];
   if(old)await db.prepare('DELETE FROM study_access_sessions WHERE token_hash=?').bind(await digest(old)).run();
   await db.prepare('INSERT INTO study_access_sessions(token_hash,expires_at,subject) VALUES(?,?,?)').bind(hash,Date.now()+lifetime,request.headers.get('oai-authenticated-user-id')||'').run();
   await db.batch([db.prepare('DELETE FROM study_access_sessions WHERE expires_at<?').bind(Date.now()),db.prepare('DELETE FROM study_access_rate WHERE expires_at<?').bind(Date.now())]);
   return jsonAccess({authenticated:true},200,{'Set-Cookie':`${cookieName}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${lifetime/1000}`});
  }catch{return jsonAccess({error:'Access service is temporarily unavailable.'},503)}
 }
 const token=request.headers.get('cookie')?.match(/(?:^|;\s*)__Host-pixelstudy-access=([a-f0-9]{64})(?:;|$)/)?.[1];
 let authenticated=false,hash='';
 if(token&&db&&env.PIXELSTUDY_ACCESS_PASSWORD){try{hash=await digest(token);const session=await db.prepare('SELECT subject FROM study_access_sessions WHERE token_hash=? AND expires_at>?').bind(hash,Date.now()).first();authenticated=!!session&&session.subject===(request.headers.get('oai-authenticated-user-id')||'')}catch{}}
 if(path==='/api/access/logout'&&request.method==='POST'){
  try{if(hash&&db)await db.prepare('DELETE FROM study_access_sessions WHERE token_hash=?').bind(hash).run()}catch{return jsonAccess({error:'Could not lock this session. Try again.'},503)}
  return jsonAccess({authenticated:false},200,{'Set-Cookie':`${cookieName}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`});
 }
 if(path==='/api/access/session'&&request.method==='GET')return jsonAccess({authenticated},authenticated?200:401);
 if(!authenticated){
  if((request.method==='GET'||request.method==='HEAD')&&(path==='/'||path==='/index.html'))return new Response(request.method==='HEAD'?null:lockHTML,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin'}});
  return jsonAccess({error:'Unlock PixelStudy to continue.',code:'access_required'},401);
 }
 const response=await worker.fetch(request,env,ctx);
 const headers=new Headers(response.headers);headers.set('Cache-Control','no-store');headers.set('Vary','Cookie');
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}}}
