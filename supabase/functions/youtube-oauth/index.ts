import postgres from "npm:postgres@3.4.7";
import { buildRuntime } from "../../../oauth/runtime.mjs";
import { boundedRequest } from "../../../oauth/request-limit.mjs";
const required=(name:string):string=>{const v=Deno.env.get(name);if(!v)throw new Error("Missing server configuration");return v;};
const sql=postgres(required("YT_DATABASE_URL"),{prepare:false,max:1,ssl:"verify-full",connect_timeout:10,idle_timeout:20});
const handler=await buildRuntime({sql,config:{
 owner:required("YT_OWNER_ID"),url:required("SUPABASE_URL"),apiKey:required("SUPABASE_ANON_KEY"),
 clientId:required("YT_GOOGLE_CLIENT_ID"),clientSecret:required("YT_GOOGLE_CLIENT_SECRET"),
 redirectUri:required("YT_REDIRECT_URI"),origin:required("YT_PORTAL_ORIGIN"),keyBase64:required("YT_ENCRYPTION_KEY")
}});
Deno.serve(async req=>{
 const bounded=await boundedRequest(req);
 if(!bounded)return new Response(null,{status:413});
 return handler(bounded);
});
