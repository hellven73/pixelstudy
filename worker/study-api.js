const origin='https://hellven73.github.io';
const project='https://lgnlijjtpwkqoavkddhb.supabase.co';
const publicKey='sb_publishable_jZ0usWSUj9FTHBfkAht7TQ_jkFdSkmS';
const duration=7*86400000;
const hash=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))).map(n=>n.toString(16).padStart(2,'0')).join('');
async function matches(a,b){const left=await hash(a),right=await hash(b);let diff=0;for(let i=0;i<left.length;i++)diff|=left.charCodeAt(i)^right.charCodeAt(i);return diff===0}
async function boundedJSON(request){const reader=request.body?.getReader();if(!reader)throw Error('body');let text='',size=0;const decoder=new TextDecoder();try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>2048)throw Error('size');text+=decoder.decode(value,{stream:true})}text+=decoder.decode();return JSON.parse(text)}finally{await reader.cancel().catch(()=>{})}}
export function createStudyAPI(core,fetcher=fetch){
 return {async fetch(request,env,ctx){
  const url=new URL(request.url),allowed=request.headers.get('origin')===origin;
  const headers={'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin',...(allowed?{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization,content-type,x-pixelstudy-session','Access-Control-Allow-Methods':'GET,POST,PATCH,OPTIONS'}:{})};
  const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
  if(url.pathname==='/api/health'&&request.method==='GET')return reply({status:'ok',configured:Boolean(env.DB&&env.PIXELSTUDY_ACCESS_PASSWORD&&(env.GEMINI_API_KEY||env.GROQ_API_KEY))});
  if(!allowed)return reply({error:'Origin not allowed.'},403);
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
  if(!url.pathname.startsWith('/api/'))return reply({error:'Not found.'},404);
  if(!env.DB||!env.PIXELSTUDY_ACCESS_PASSWORD)return reply({error:'The secure Study backend is awaiting its database and access-password configuration.',code:'not_configured'},503);
  const authorization=request.headers.get('authorization');
  if(!authorization?.startsWith('Bearer '))return reply({error:'Sign in with PixelID first.',code:'identity_required'},401);
  let user;
  try{const auth=await fetcher((env.PIXELID_URL||project)+'/auth/v1/user',{headers:{apikey:env.PIXELID_PUBLISHABLE_KEY||publicKey,Authorization:authorization},signal:AbortSignal.timeout(8000)});if(!auth.ok)return reply({error:'Your PixelID session has expired. Sign in again.',code:'identity_required'},401);user=await auth.json();if(typeof user.id!=='string'||!user.email_confirmed_at)return reply({error:'Confirm your PixelID email before unlocking Study.',code:'identity_required'},401)}catch{return reply({error:'PixelID is temporarily unavailable.'},503)}
  const passwordHash=await hash(env.PIXELSTUDY_ACCESS_PASSWORD);
  const access=request.headers.get('x-pixelstudy-session')||'';
  const accessHash=/^[a-f0-9]{64}$/.test(access)?await hash(access):'';
  if(url.pathname==='/api/access/login'&&request.method==='POST'){
   try{
    const bucket=await hash((request.headers.get('cf-connecting-ip')||'unknown')+':'+Math.floor(Date.now()/900000));
    const rate=await env.DB.prepare('INSERT INTO study_api_rate(bucket,attempts,expires_at) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1 WHERE attempts<5 RETURNING attempts').bind(bucket,Date.now()+1800000).first();
    if(!rate)return reply({error:'Too many attempts. Try again in 15 minutes.',code:'rate_limited',retryAfter:900},429);
    let data;try{data=await boundedJSON(request)}catch{return reply({error:'Invalid unlock request.'},400)}
    if(typeof data.password!=='string'||data.password.length>256||!await matches(data.password,env.PIXELSTUDY_ACCESS_PASSWORD))return reply({error:'Incorrect access password.'},401);
    if(accessHash)await env.DB.prepare('DELETE FROM study_api_sessions WHERE token_hash=? AND user_id=?').bind(accessHash,user.id).run();
    const token=Array.from(crypto.getRandomValues(new Uint8Array(32))).map(n=>n.toString(16).padStart(2,'0')).join('');
    await env.DB.prepare('INSERT INTO study_api_sessions(token_hash,user_id,password_hash,expires_at) VALUES(?,?,?,?)').bind(await hash(token),user.id,passwordHash,Date.now()+duration).run();
    await env.DB.batch([env.DB.prepare('DELETE FROM study_api_sessions WHERE expires_at<?').bind(Date.now()),env.DB.prepare('DELETE FROM study_api_rate WHERE expires_at<?').bind(Date.now())]);
    return reply({authenticated:true,token,expiresAt:Date.now()+duration});
   }catch{return reply({error:'Study access storage is temporarily unavailable.'},503)}
  }
  if(url.pathname==='/api/access/logout'&&request.method==='POST'){
   try{if(accessHash)await env.DB.prepare('DELETE FROM study_api_sessions WHERE token_hash=? AND user_id=?').bind(accessHash,user.id).run();return reply({authenticated:false})}catch{return reply({error:'Could not lock the Study session. Try again.'},503)}
  }
  let session;
  try{if(accessHash)session=await env.DB.prepare('SELECT user_id,password_hash FROM study_api_sessions WHERE token_hash=? AND expires_at>?').bind(accessHash,Date.now()).first()}catch{return reply({error:'Study access storage is temporarily unavailable.'},503)}
  if(!session||session.user_id!==user.id||session.password_hash!==passwordHash)return reply({error:'Unlock PixelStudy to continue.',code:'access_required'},401);
  if(url.pathname==='/api/access/session'&&request.method==='GET')return reply({authenticated:true});
  const forwarded=new Headers(request.headers);
  for(const key of [...forwarded.keys()])if(key.startsWith('oai-')||['authorization','x-pixelstudy-session','cookie','x-pixelstudy-admin'].includes(key))forwarded.delete(key);
  forwarded.set('origin',url.origin);forwarded.set('sec-fetch-site','same-origin');
  forwarded.set('oai-authenticated-user-id',user.id);forwarded.set('oai-authenticated-user-email',user.email||'');
  try{
   const response=await core.fetch(new Request(request,{headers:forwarded}),env,ctx),finalHeaders=new Headers(response.headers);
   for(const [name,value]of Object.entries(headers))if(name!=='Content-Type')finalHeaders.set(name,value);
   return new Response(response.body,{status:response.status,statusText:response.statusText,headers:finalHeaders});
  }catch{return reply({error:'The Study service is temporarily unavailable.'},503)}
 }};
}
