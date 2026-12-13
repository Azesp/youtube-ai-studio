export function createConnection({endpoint,apiKey,accessToken,request=fetch}){
 const url=new URL(endpoint);if(url.protocol!=="https:")throw new Error("HTTPS required");
 return async(action,fields={})=>{
 const token=await accessToken();if(!token)throw new Error("Sign in required");
 const response=await request(url,{method:"POST",headers:{"Content-Type":"application/json",apikey:apiKey,Authorization:"Bearer "+token},body:JSON.stringify({...fields,action}),redirect:"error",cache:"no-store"});
 if(!response.ok)throw new Error("Connection request failed");
 return response.json();
 };
}
export function callbackParams(location){
 const url=new URL(location);const code=url.searchParams.get("code"),state=url.searchParams.get("state");
 if(url.searchParams.has("error"))throw new Error("Google authorization declined");
 if(!code&&!state)return null;
 if(!code||!state)throw new Error("Incomplete authorization callback");
 return {code,state};
}
export function googleAuthorizationUrl(value){
 const url=new URL(value);if(url.origin!=="https://accounts.google.com"||url.pathname!=="/o/oauth2/v2/auth")throw new Error("Unexpected authorization destination");
 return url.href;
}
