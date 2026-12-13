import {createConnection,callbackParams,googleAuthorizationUrl} from "./connection.mjs";
const status=document.querySelector("#status"),login=document.querySelector("#login"),connect=document.querySelector("#connect"),logout=document.querySelector("#logout");
const key="yt-studio-access";
let token=sessionStorage.getItem(key);
let ownerReady=false,connectionEnabled=false;
function render(){login.hidden=!!token;connect.disabled=!token||!ownerReady||!connectionEnabled;document.querySelector('#dashboard').hidden=!ownerReady;logout.disabled=!token;}
async function init(){
 const incoming=new URL(location.href);history.replaceState(null,"",location.pathname);
 const loginReturn=incoming.searchParams.get("login_return")==="1";
 const callback=loginReturn?null:callbackParams(incoming.href);
 const config=await fetch("./config.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error();return r.json();});
 connectionEnabled=config.connectionEnabled===true;
 const auth=new URL(config.supabaseUrl);if(auth.protocol!=="https:")throw Error();
 const api=createConnection({endpoint:config.endpoint,apiKey:config.publicKey,accessToken:async()=>token});
 const loginKey="yt-studio-pkce";
 const headers={apikey:config.publicKey,"Content-Type":"application/json"};
 const redirect=new URL(location.pathname,location.origin);redirect.searchParams.set("login_return","1");
 if(loginReturn){
  const verifier=sessionStorage.getItem(loginKey);sessionStorage.removeItem(loginKey);
  const code=incoming.searchParams.get("code");if(!verifier||!code)throw Error("Login rejected");
  const response=await fetch(new URL("/auth/v1/token?grant_type=pkce",auth),{method:"POST",headers,body:JSON.stringify({auth_code:code,code_verifier:verifier}),redirect:"error"});
  if(!response.ok)throw Error("Login rejected");
  const result=await response.json();if(!result.access_token)throw Error("Login rejected");token=result.access_token;sessionStorage.setItem(key,token);
 }
 if(token){const response=await fetch(new URL("/auth/v1/user",auth),{headers:{apikey:config.publicKey,Authorization:"Bearer "+token},redirect:"error"});const user=response.ok?await response.json():null;ownerReady=!!config.ownerId&&user?.id===config.ownerId;if(!user||(config.ownerId&&!ownerReady)){token=null;sessionStorage.removeItem(key);status.textContent="Owner account required";}else if(!ownerReady){status.textContent="Google sign-in successful. Owner verification pending; channel access disabled.";}else{status.textContent=connectionEnabled?"Owner verified. Connect your channel.":"Owner verified. YouTube backend deployment pending.";}}
 login.disabled=false;
 login.addEventListener("click",async()=>{try{
  const verifier=Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,"0")).join("");
  const digest=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(verifier)));
  const challenge=btoa(String.fromCharCode(...digest)).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");
  sessionStorage.setItem(loginKey,verifier);
  const target=new URL("/auth/v1/authorize",auth);for(const [k,v] of Object.entries({provider:"google",redirect_to:redirect.href,code_challenge:challenge,code_challenge_method:"s256",prompt:"select_account"}))target.searchParams.set(k,v);
  location.assign(target.href);
 }catch{status.textContent="Google sign-in unavailable";}});
 connect.addEventListener("click",async()=>{if(!ownerReady||!connectionEnabled)return;connect.disabled=true;try{location.assign(googleAuthorizationUrl((await api("start")).url));}catch{status.textContent="Connection failed. Sign in again if needed.";render();}});
 logout.addEventListener("click",async()=>{const old=token;token=null;ownerReady=false;sessionStorage.removeItem(key);render();try{const r=await fetch(new URL("/auth/v1/logout?scope=local",auth),{method:"POST",headers:{apikey:config.publicKey,Authorization:"Bearer "+old},redirect:"error"});if(!r.ok)throw Error();status.textContent="Signed out";}catch{status.textContent="Local session cleared; server sign-out not confirmed.";}});
 render();
 if(callback){if(!ownerReady||!token||!connectionEnabled){status.textContent="Sign in and restart connection.";return;}try{const result=await api("callback",callback);status.textContent="Connected: "+result.title;}catch{status.textContent="Connection failed. Restart authorization.";}}
}
init().catch(()=>{status.textContent="Portal configuration or authorization unavailable.";});
