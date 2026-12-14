import postgres from "npm:postgres@3.4.7";
import {createAuthenticator} from "../../../oauth/auth.mjs";
import {scopedDb} from "../../../oauth/db.mjs";
import {createMediaHandler} from "../../../oauth/media-handler.mjs";
const origin="https://azesp.github.io";
const env=(name:string)=>Deno.env.get(name);
let handler: ((req:Request)=>Promise<Response>)|undefined;
Deno.serve(async(req)=>{
 const headers={"Access-Control-Allow-Origin":origin,"Vary":"Origin","Cache-Control":"no-store","Content-Type":"application/json"};
 if(req.headers.get("Origin")!==origin)return new Response(null,{status:403});
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{...headers,"Access-Control-Allow-Methods":"POST","Access-Control-Allow-Headers":"authorization,apikey,content-type"}});
 if(req.method!=="POST")return new Response(null,{status:405,headers});
 try{
 if(env("MEDIA_CONFIG_ENABLED")!=="true")throw Error();
 if(!handler){
 const owner=env("YT_OWNER_ID"),url=env("SUPABASE_URL"),apiKey=env("SUPABASE_ANON_KEY"),dsn=env("YT_DATABASE_URL"),encoded=env("MEDIA_ENCRYPTION_KEY");
 if(!owner||!url||!apiKey||!dsn||!encoded)throw Error();
 const raw=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));if(raw.length!==32)throw Error();
 const key=await crypto.subtle.importKey("raw",raw,"AES-GCM",false,["encrypt","decrypt"]);raw.fill(0);
 const sql=postgres(dsn,{prepare:false,max:1,ssl:"verify-full",connect_timeout:10,idle_timeout:20});
 handler=createMediaHandler({authenticate:createAuthenticator({owner,url,apiKey}),db:scopedDb(sql,owner),key,ownerId:owner,origin,enabled:true});
 }
 return await handler(req);
 }catch{return new Response(JSON.stringify({error:"Media configuration unavailable"}),{status:503,headers});}
});
