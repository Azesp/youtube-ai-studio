import postgres from "npm:postgres@3.4.7";
import { buildRuntime } from "../../../oauth/runtime.mjs";
import { boundedRequest } from "../../../oauth/request-limit.mjs";
import { createAuthenticator } from "../../../oauth/auth.mjs";
const origin="https://azesp.github.io";
const required=(name:string):string=>{const v=Deno.env.get(name);if(!v)throw new Error("Missing server configuration");return v;};
let handler: ((req:Request)=>Promise<Response>) | undefined;
const reply=(status:number,data:unknown)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store","Access-Control-Allow-Origin":origin,"Vary":"Origin"}});
Deno.serve(async req=>{
 if(req.headers.get("Origin")!==origin)return reply(403,{error:"Forbidden"});
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"POST","Access-Control-Allow-Headers":"authorization,content-type,apikey","Vary":"Origin"}});
 if(req.method!=="POST")return reply(405,{error:"Method not allowed"});
 try{
 const bounded=await boundedRequest(req);if(!bounded)return reply(413,{error:"Request too large"});
 const config={owner:required("YT_OWNER_ID"),url:required("SUPABASE_URL"),apiKey:required("SUPABASE_ANON_KEY")};
 const identity=await createAuthenticator(config)(bounded);if(!identity)return reply(401,{error:"Unauthorized"});
 const names=["YT_DATABASE_URL","YT_GOOGLE_CLIENT_ID","YT_GOOGLE_CLIENT_SECRET","YT_REDIRECT_URI","YT_PORTAL_ORIGIN","YT_ENCRYPTION_KEY"];
 if(names.some(n=>!Deno.env.get(n)))return reply(503,{error:"Backend configuration pending"});
 const body=await bounded.clone().json();
 if(Deno.env.get("YT_CONNECTION_ENABLED")!=="true")return reply(503,{error:"Backend activation pending"});
 if(body.action==="readiness"){
 const sql=postgres(required("YT_DATABASE_URL"),{prepare:false,max:1,ssl:"verify-full",connect_timeout:10,idle_timeout:20});
 try{const rows=await sql`select owner_id::text as owner from youtube_studio.owner_binding where singleton`;if(rows.length!==1||rows[0].owner!==config.owner)return reply(503,{error:"Backend unavailable"});await buildRuntime({sql,config:{...config,clientId:required("YT_GOOGLE_CLIENT_ID"),clientSecret:required("YT_GOOGLE_CLIENT_SECRET"),redirectUri:required("YT_REDIRECT_URI"),origin:required("YT_PORTAL_ORIGIN"),keyBase64:required("YT_ENCRYPTION_KEY")}});return reply(200,{ready:true});}finally{await sql.end({timeout:1});}
 }
 if(!handler){
 const sql=postgres(required("YT_DATABASE_URL"),{prepare:false,max:1,ssl:"verify-full",connect_timeout:10,idle_timeout:20});
 handler=await buildRuntime({sql,config:{...config,clientId:required("YT_GOOGLE_CLIENT_ID"),clientSecret:required("YT_GOOGLE_CLIENT_SECRET"),redirectUri:required("YT_REDIRECT_URI"),origin:required("YT_PORTAL_ORIGIN"),keyBase64:required("YT_ENCRYPTION_KEY")}});
 }
 return await handler(bounded);
 }catch{return reply(503,{error:"Backend unavailable"});}
});
