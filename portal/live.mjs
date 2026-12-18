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
 if(ownerReady&&token){try{const readiness=await api("readiness");connectionEnabled=readiness.ready===true;status.textContent=connectionEnabled?"Owner verified. Connect your channel.":"Owner verified. Backend activation pending.";}catch{connectionEnabled=false;status.textContent="Owner verified. Backend not ready; check server activation.";}}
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

 const form=document.querySelector("#media-form"),load=document.querySelector("#media-load"),save=document.querySelector("#media-save"),mediaStatus=document.querySelector("#media-status");
 let revision=null,loadedScope=null;
 const scope=()=>({scope:form.elements.scope.value.toLowerCase(),language:({Default:"default",English:"en",Hindi:"hi"})[form.elements.language.value]});
 const mediaEnabled=()=>ownerReady&&!!token&&config.mediaEnabled===true&&typeof config.mediaEndpoint==="string";
 const mediaApi=async(action,fields={})=>{
 if(!mediaEnabled())throw Error("Unavailable");
 const endpoint=new URL(config.mediaEndpoint);
 if(endpoint.protocol!=="https:"||endpoint.origin!==auth.origin)throw Error("Invalid endpoint");
 const response=await fetch(endpoint,{method:"POST",headers:{apikey:config.publicKey,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({resource:"settings",action,...scope(),...fields}),redirect:"error",cache:"no-store"});
 if(!response.ok)throw Error("Request rejected");return response.json();
 };
 const invalidate=()=>{revision=null;loadedScope=null;save.disabled=true;};
 form.elements.scope.addEventListener("change",invalidate);form.elements.language.addEventListener("change",invalidate);
 load.disabled=!mediaEnabled();
 load.addEventListener("click",async()=>{invalidate();load.disabled=true;const selected=JSON.stringify(scope());try{const result=await mediaApi("get");if(!mediaEnabled()||selected!==JSON.stringify(scope()))return;const n=Number(result.revision);if(!Number.isSafeInteger(n)||n<0)throw Error();for(const field of ["voice","model","style","fps","durationSeconds"])form.elements[field].value=result.settings[field]??"";revision=n;loadedScope=selected;save.disabled=false;mediaStatus.textContent="Loaded revision "+n;}catch{mediaStatus.textContent="Unable to load configuration.";}finally{load.disabled=!mediaEnabled();}});
 form.addEventListener("submit",async event=>{event.preventDefault();if(!mediaEnabled()||revision===null||loadedScope!==JSON.stringify(scope()))return;save.disabled=true;try{const settings={};for(const field of ["voice","model","style","fps","durationSeconds"]){const value=form.elements[field].value.trim();if(value)settings[field]=["fps","durationSeconds"].includes(field)?Number(value):value;}const result=await mediaApi("save",{expectedRevision:revision,settings});invalidate();mediaStatus.textContent="Saved revision "+result.revision+". Reload before editing.";}catch{invalidate();mediaStatus.textContent="Save rejected. Reload configuration before retrying.";}});

 const historyButton=document.querySelector("#media-history"),restore=document.querySelector("#media-restore"),revisions=document.querySelector("#media-revision");
 historyButton.disabled=!mediaEnabled();
 historyButton.onclick=async()=>{restore.disabled=true;revisions.replaceChildren();const selected=JSON.stringify(scope());try{const rows=await mediaApi("history");if(selected!==JSON.stringify(scope())||!mediaEnabled())return;for(const row of rows){const option=document.createElement("option");option.value=row.revision;option.textContent="Revision "+row.revision+" — "+row.created_at;revisions.append(option);}restore.disabled=!rows.length||revision===null||loadedScope!==selected;}catch{mediaStatus.textContent="History unavailable.";}};
 restore.onclick=async()=>{if(!mediaEnabled()||revision===null||loadedScope!==JSON.stringify(scope())||!confirm("Restore selected revision as a new revision?"))return;restore.disabled=true;try{await mediaApi("restore",{expectedRevision:revision,revision:Number(revisions.value)});mediaStatus.textContent="Restored. Reload configuration.";}catch{mediaStatus.textContent="Restore rejected.";}finally{invalidate();}};
 for(const name of ["scope","language"])form.elements[name].addEventListener("change",()=>{restore.disabled=true;revisions.replaceChildren();});
 const cf=document.querySelector("#credential-form"),cs=document.querySelector("#credential-status"),cb=document.querySelector("#credential-save"),cr=document.querySelector("#credential-remove");
 const credentialEnabled=()=>mediaEnabled()&&config.credentialsEnabled===true;
 const credentialApi=async(action,fields)=>{if(!credentialEnabled())throw Error();const endpoint=new URL(config.mediaEndpoint);if(endpoint.protocol!=="https:"||endpoint.origin!==auth.origin)throw Error();const response=await fetch(endpoint,{method:"POST",headers:{apikey:config.publicKey,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({resource:"credentials",action,providerId:cf.elements.providerId.value,...fields}),redirect:"error",cache:"no-store"});if(!response.ok)throw Error();};
 cf.elements.secret.disabled=cb.disabled=cr.disabled=!credentialEnabled();
 cf.onsubmit=async e=>{e.preventDefault();if(!credentialEnabled())return;cb.disabled=cr.disabled=true;try{await credentialApi("save",{secret:cf.elements.secret.value});cs.textContent="Credential saved.";}catch{cs.textContent="Credential save rejected.";}finally{cf.elements.secret.value="";cb.disabled=cr.disabled=!credentialEnabled();}};
 cr.onclick=async()=>{if(!credentialEnabled()||!cf.elements.providerId.reportValidity()||!confirm("Remove provider credential?"))return;cb.disabled=cr.disabled=true;try{await credentialApi("remove",{});cs.textContent="Credential removed.";}catch{cs.textContent="Removal rejected.";}finally{cf.elements.secret.value="";cb.disabled=cr.disabled=!credentialEnabled();}};
 logout.addEventListener("click",()=>{cf.elements.secret.value="";cf.elements.secret.disabled=cb.disabled=cr.disabled=load.disabled=save.disabled=restore.disabled=historyButton.disabled=true;});
 render();
 if(callback){if(!ownerReady||!token||!connectionEnabled){status.textContent="Sign in and restart connection.";return;}try{const result=await api("callback",callback);status.textContent="Connected: "+result.title;}catch{status.textContent="Connection failed. Restart authorization.";}}
}
init().catch(()=>{status.textContent="Portal configuration or authorization unavailable.";});
