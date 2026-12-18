import {createMediaConfig} from "./media-config.mjs";
import {mediaCredentials} from "./media-credentials.mjs";
import {mediaStore} from "./media-store.mjs";
export function createMediaHandler({authenticate,db,key,ownerId,origin,enabled=false}){
 const config=createMediaConfig({authenticate,store:mediaStore(db),ownerId});
 const credentials=mediaCredentials({authenticate,db,key,ownerId});
 const headers={"Content-Type":"application/json","Cache-Control":"no-store","Access-Control-Allow-Origin":origin,"Vary":"Origin"};
 const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers});
 return async req=>{
 if(req.headers.get("Origin")!==origin)return reply(403,{error:"Forbidden"});
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{...headers,"Access-Control-Allow-Methods":"POST","Access-Control-Allow-Headers":"authorization,apikey,content-type"}});
 if(req.method!=="POST")return reply(405,{error:"Method not allowed"});
 if(!enabled)return reply(503,{error:"Media configuration unavailable"});
 try{
 const identity=await authenticate(req);if(!identity||identity.userId!==ownerId)return reply(401,{error:"Unauthorized"});
 const reader=req.body?.getReader();if(!reader)return reply(400,{error:"Missing body"});
 const decoder=new TextDecoder("utf-8",{fatal:true});let size=0,raw="";
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>16384){await reader.cancel();return reply(413,{error:"Request too large"});}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();}finally{reader.releaseLock();}
 const body=JSON.parse(raw);
 if(body.resource==="settings")return reply(200,await config(req,body));
 if(body.resource==="credentials")return reply(200,await credentials(req,body));
 return reply(400,{error:"Invalid resource"});
 }catch{return reply(400,{error:"Request rejected"});}
 };
}
