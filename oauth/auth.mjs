export function createAuthenticator({url,apiKey,owner,sessionActive=async()=>true,request=fetch}) {
 return async req=>{
 const token=req.headers.get('Authorization')?.match(/^Bearer ([A-Za-z0-9_.-]+)$/)?.[1];
 if(!token||token.length>8192)return null;
 const res=await request(new URL('/auth/v1/user',url),{headers:{apikey:apiKey,Authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(10000)});
 if(!res.ok)return null;
 const user=await res.json();
 if(user.id!==owner||user.is_anonymous)return null;
 // Auth server validates the exact token before claims are used.
 const payload=token.split('.')[1];if(!payload)return null;
 let claims;try{claims=JSON.parse(atob(payload.replace(/-/g,'+').replace(/_/g,'/')));}catch{return null;}
 if(claims.sub!==owner||typeof claims.session_id!=='string'||!claims.session_id||!await sessionActive(owner,claims.session_id))return null;
 return {userId:owner,sessionId:claims.session_id};
 };
}
