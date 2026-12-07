import {createClient} from '@supabase/supabase-js';
const auth=createClient('https://lgnlijjtpwkqoavkddhb.supabase.co','sb_publishable_jZ0usWSUj9FTHBfkAht7TQ_jkFdSkmS',{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,flowType:'pkce',storageKey:'pixelid-session'}});
const $=id=>document.getElementById(id),key='pixelstudy-access-v2';let apiURL='',identity=null,access=null,busy=false;
const stored=()=>{for(const storage of [sessionStorage,localStorage]){try{const data=JSON.parse(storage.getItem(key)||'null');if(data?.expiresAt>Date.now()&&/^[a-f0-9]{64}$/.test(data.token||''))return data}catch{}}return null};
function clearAccess(){sessionStorage.removeItem(key);localStorage.removeItem(key);access=null}
function locked(message=''){if(!$('workspace').hidden)$('study-frame').removeAttribute('src');$('workspace').hidden=true;$('gate').hidden=false;$('feedback').textContent=message}
function renderIdentity(session){identity=session;$('identity-fields').hidden=!!session;$('identity').hidden=!session;$('switch-account').hidden=!session;$('email').required=!session;$('account-password').required=!session;$('identity').textContent=session?'Signed in as '+session.user.email:''}
async function call(path,options={}){
 if(!apiURL)throw Error('The secure backend has not been connected yet.');
 if(!/^\/api\/(?!\/)/.test(path)||path.includes('\\'))throw Error('Invalid Study API path.');
 const {data,error}=await auth.auth.getSession();if(error||!data.session){locked('Sign in with PixelID to continue.');throw Error('Sign in with PixelID to continue.')}
 const headers=new Headers(options.headers);headers.set('Authorization','Bearer '+data.session.access_token);if(access?.token)headers.set('X-PixelStudy-Session',access.token);
 const response=await fetch(apiURL+path,{...options,headers,credentials:'omit',cache:'no-store'});
 if(response.status===401&&!path.endsWith('/login')){clearAccess();locked('Your Study session ended. Unlock to continue.')}return response;
}
function openWorkspace(){const storageKey='pixelstudy-v1:'+identity.user.id;window.pixelStudyAuth={request:call,storageKey};$('account').textContent=identity.user.email||'PixelID';$('gate').hidden=true;$('workspace').hidden=false;$('study-frame').src='./app.html';$('access-password').value='';$('account-password').value=''}
$('visibility').onclick=()=>{const show=$('access-password').type==='password';$('access-password').type=show?'text':'password';$('visibility').textContent=show?'Hide':'Show';$('visibility').setAttribute('aria-label',show?'Hide access password':'Show access password');$('visibility').setAttribute('aria-pressed',String(show))};
$('unlock').onsubmit=async event=>{event.preventDefault();if(busy)return;busy=true;$('submit').disabled=true;$('feedback').textContent='';try{
 if(!apiURL)throw Error('The secure backend has not been connected yet.');
 if(!identity){const {data,error}=await auth.auth.signInWithPassword({email:$('email').value.trim(),password:$('account-password').value});$('account-password').value='';if(error)throw error;renderIdentity(data.session)}
 const password=$('access-password').value;$('access-password').value='';const response=await call('/api/access/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password})});const data=await response.json();if(!response.ok)throw Error(data.error||'Could not unlock Study.');
 clearAccess();access={token:data.token,expiresAt:data.expiresAt,userId:identity.user.id};($('remember').checked?localStorage:sessionStorage).setItem(key,JSON.stringify(access));openWorkspace();
 }catch(error){$('feedback').textContent=error.message||'Could not unlock Study.'}finally{busy=false;$('submit').disabled=false}};
$('lock').onclick=async()=>{$('lock').disabled=true;try{const response=await call('/api/access/logout',{method:'POST'});if(!response.ok)throw Error('Could not lock Study. Try again.');clearAccess();locked()}catch(error){$('lock').textContent='Retry lock';$('feedback').textContent=error.message}finally{$('lock').disabled=false}};
$('switch-account').onclick=async()=>{if(access){try{await call('/api/access/logout',{method:'POST'})}catch{}}clearAccess();await auth.auth.signOut({scope:'local'});renderIdentity(null);locked()};
auth.auth.onAuthStateChange((event,session)=>{renderIdentity(session);if(event==='SIGNED_OUT'){clearAccess();locked()}else if(access&&access.userId!==session?.user.id){clearAccess();locked()}});
addEventListener('storage',event=>{if(event.key===key||event.key===null){const next=stored();if(!next){access=null;locked('Study was locked in another tab.')}}});
async function start(){const {data}=await auth.auth.getSession();renderIdentity(data.session);try{const config=await(await fetch('./config.json',{cache:'no-store'})).json();if(config.apiURL){const parsed=new URL(config.apiURL);if(parsed.protocol!=='https:'||parsed.username||parsed.password||parsed.pathname!=='/'||parsed.search||parsed.hash)throw Error('Invalid backend configuration.');apiURL=parsed.origin}else{$('setup').hidden=false;$('setup').textContent='The GitHub app is ready. Its secure backend URL has not been configured yet.';$('submit').disabled=true;return}
 access=stored();if(access&&identity&&access.userId===identity.user.id){const response=await call('/api/access/session');if(response.ok)openWorkspace();else clearAccess()}
 }catch(error){$('setup').hidden=false;$('setup').textContent=error.message||'Backend configuration is unavailable.';$('submit').disabled=true}}
void start();
