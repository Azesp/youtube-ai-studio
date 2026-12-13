import {createAuthenticator} from './auth.mjs';
import {createFlow} from './flow.mjs';
import {googleClient} from './google.mjs';
import {createStore} from './store.mjs';
import {scopedDb} from './db.mjs';
import {createHandler} from './handler.mjs';
export async function buildRuntime({sql,config}) {
 for(const name of ['owner','url','apiKey','clientId','clientSecret','redirectUri','origin','keyBase64'])if(!config[name])throw new Error('Missing configuration');
 const raw=Uint8Array.from(atob(config.keyBase64),c=>c.charCodeAt(0));
 if(raw.length!==32)throw new Error('Invalid key length');
 const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);raw.fill(0);
 const db=scopedDb(sql,config.owner);
 const authenticate=createAuthenticator({...config,sessionActive:async(owner,session)=>{const rows=await db.query('select youtube_studio.session_active($1::uuid,$2::uuid) as active',[owner,session]);return rows[0]?.active===true;}});
 const flow=createFlow({...config,store:createStore({db,key,owner:config.owner}),google:googleClient(config)});
 return createHandler({authenticate,flow,origin:config.origin});
}
