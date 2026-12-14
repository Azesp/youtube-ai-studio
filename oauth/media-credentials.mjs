import {seal} from "./encryption.mjs";
export function mediaCredentials({db,key,ownerId,authenticate}){
 return async(req,body)=>{
 const identity=await authenticate(req);
 if(!identity||identity.userId!==ownerId)throw Error("Unauthorized");
 const {providerId,action}=body;
 if(typeof providerId!=="string"||!/^[a-z0-9-]{1,64}$/.test(providerId))throw Error("Invalid provider");
 if(action==="remove"){await db.query("delete from youtube_studio.media_credentials where owner_id=$1 and provider_id=$2",[ownerId,providerId]);return {configured:false};}
 if(action!=="save"||typeof body.secret!=="string"||!body.secret.trim()||body.secret.length>8192)throw Error("Invalid credential");
 const e=await seal(key,body.secret,JSON.stringify([ownerId,providerId,1]));
 await db.query("insert into youtube_studio.media_credentials(owner_id,provider_id,nonce,ciphertext,key_version) values($1,$2,$3,$4,1) on conflict(owner_id,provider_id) do update set nonce=excluded.nonce,ciphertext=excluded.ciphertext,key_version=excluded.key_version",[ownerId,providerId,e.nonce,e.ciphertext]);
 return {configured:true};
 };
}
