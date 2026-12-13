import {createConnection,callbackParams,googleAuthorizationUrl} from "./connection.mjs";
const status=document.querySelector("#status"),login=document.querySelector("#login"),connect=document.querySelector("#connect"),logout=document.querySelector("#logout");
const key="yt-studio-access";
let token=sessionStorage.getItem(key);
function render(){login.hidden=!!token;connect.disabled=!token;logout.disabled=!token;}
async function init(){
 const callback=(()=>{try{return callbackParams(location.href);}finally{history.replaceState(null,"",location.pathname);}})();
 const config=await fetch("./config.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error();return r.json();});
 const auth=new URL(config.supabaseUrl);if(auth.protocol!=="https:")throw Error();
 const api=createConnection({endpoint:config.endpoint,apiKey:config.publicKey,accessToken:async()=>token});
 login.addEventListener("submit",async e=>{e.preventDefault();try{const data=new FormData(login);const r=await fetch(new URL("/auth/v1/token?grant_type=password",auth),{method:"POST",headers:{apikey:config.publicKey,"Content-Type":"application/json"},body:JSON.stringify({email:data.get("email"),password:data.get("password")}),redirect:"error"});if(!r.ok)throw Error();const result=await r.json();if(!result.access_token)throw Error();token=result.access_token;sessionStorage.setItem(key,token);status.textContent="Signed in";render();}catch{status.textContent="Sign in failed";}finally{login.reset();}});
 connect.addEventListener("click",async()=>{connect.disabled=true;try{location.assign(googleAuthorizationUrl((await api("start")).url));}catch{status.textContent="Connection failed. Sign in again if needed.";render();}});
 logout.addEventListener("click",async()=>{const old=token;token=null;sessionStorage.removeItem(key);render();try{const r=await fetch(new URL("/auth/v1/logout?scope=local",auth),{method:"POST",headers:{apikey:config.publicKey,Authorization:"Bearer "+old},redirect:"error"});if(!r.ok)throw Error();status.textContent="Signed out";}catch{status.textContent="Local session cleared; server sign-out not confirmed.";}});
 render();
 if(callback){if(!token){status.textContent="Sign in and restart connection.";return;}try{const result=await api("callback",callback);status.textContent="Connected: "+result.title;}catch{status.textContent="Connection failed. Restart authorization.";}}
}
init().catch(()=>{status.textContent="Portal configuration or authorization unavailable.";});
